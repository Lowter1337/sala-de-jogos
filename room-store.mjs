import { randomUUID } from 'node:crypto';
import { serialize, deserialize } from 'node:v8';
import { publicRoomSummary, roomHeartbeatInterval } from './game.mjs';

const memoryLifetime = 6 * 60 * 60_000;
const savedLifetime = 7 * 24 * 60 * 60_000;
const capacity = 1000;
const roomCacheSize = 64;
const validCode = code => typeof code === 'string' && /^[A-Z0-9]{6}$/.test(code);

function memoryStore() {
  const rooms = new Map();
  const removeExpired = () => {
    for (const [code, entry] of rooms) {
      if (entry.seenAt <= Date.now() - memoryLifetime) rooms.delete(code);
    }
  };
  setInterval(removeExpired, 60_000).unref();

  return {
    async get(code) {
      const entry = rooms.get(code);
      if (entry?.seenAt > Date.now() - memoryLifetime) {
        return { room: structuredClone(entry.room), revision: entry.revision, seenAt: entry.seenAt, listedAt: entry.listedAt };
      }
    },
    async create(room) {
      removeExpired();
      if (rooms.size >= capacity || rooms.has(room.code)) return false;
      const now = Date.now();
      rooms.set(room.code, { room, revision: randomUUID(), seenAt: now, listedAt: now });
      return true;
    },
    async save(room, revision, writeJournal) {
      const current = rooms.get(room.code);
      if (current?.revision !== revision || current.seenAt <= Date.now() - memoryLifetime) return false;
      const now = Date.now();
      rooms.set(room.code, { room, revision: randomUUID(), seenAt: now, listedAt: now });
      if(writeJournal)await writeJournal();
      return true;
    },
    async touch(entry, list) {
      const current = rooms.get(entry.room.code);
      if (current?.revision !== entry.revision) return;
      current.seenAt = Date.now();
      if (list) current.listedAt = current.seenAt;
    },
    async list(recent) {
      return [...rooms.values()]
        .filter(entry => entry.listedAt >= recent)
        .sort((a, b) => b.listedAt - a.listedAt)
        .map(entry => publicRoomSummary(entry.room))
        .filter(Boolean)
        .slice(0, 50);
    },
  };
}

export function postgresRoomStore(db) {
  const cache = new Map();
  let schema;
  let cleanup;

  async function query(sql, params = []) {
    schema ??= db.query(`
      CREATE TABLE IF NOT EXISTS sala_saved_rooms (
        code text PRIMARY KEY,
        revision uuid NOT NULL,
        state bytea NOT NULL,
        seen_at bigint NOT NULL,
        listed_at bigint NOT NULL,
        public_summary jsonb
      )
    `).catch(error => {
      schema = undefined;
      throw error;
    });
    await schema;
    return db.query(sql, params);
  }

  return {
    async get(code) {
      if (!validCode(code)) return;
      const cached = cache.get(code);
      const { rows: [row] } = await query(`
        SELECT revision, seen_at, listed_at, CASE WHEN revision <> $3::uuid OR $3 IS NULL THEN state END AS state
        FROM sala_saved_rooms WHERE code = $1 AND seen_at > $2
      `, [code, Date.now() - savedLifetime, cached?.revision ?? null]);
      if (!row) {
        cache.delete(code);
        return;
      }
      const state = row.state ? Buffer.from(row.state) : cached.state;
      cache.delete(code);
      cache.set(code, { revision: row.revision, state });
      if (cache.size > roomCacheSize) cache.delete(cache.keys().next().value);
      return { room: deserialize(state), revision: row.revision, seenAt: Number(row.seen_at), listedAt: Number(row.listed_at) };
    },
    async create(room) {
      const now = Date.now();
      const recent = now - savedLifetime;
      if (!cleanup) {
        cleanup = query('DELETE FROM sala_saved_rooms WHERE seen_at <= $1', [recent])
          .then(() => { setTimeout(() => { cleanup = undefined; }, 60_000).unref(); })
          .catch(error => { cleanup = undefined; throw error; });
      }
      await cleanup;
      const { rowCount } = await query(`
        INSERT INTO sala_saved_rooms (code, revision, state, seen_at, listed_at, public_summary)
        SELECT $1, $2, $3, $4, $4, $5
        WHERE (SELECT count(*) FROM sala_saved_rooms WHERE seen_at > $6) < $7
        ON CONFLICT (code) DO NOTHING
      `, [room.code, randomUUID(), serialize(room), now, publicRoomSummary(room), recent, capacity]);
      return rowCount === 1;
    },
    async save(room, revision, writeJournal) {
      const now = Date.now();
      const sql=`
        UPDATE sala_saved_rooms
        SET revision = $2, state = $3, seen_at = $4, listed_at = $4, public_summary = $5
        WHERE code = $1 AND revision = $6 AND seen_at > $7
      `;
      const args=[room.code,randomUUID(),serialize(room),now,publicRoomSummary(room),revision,now-savedLifetime];
      if(!writeJournal)return (await query(sql,args)).rowCount===1;
      // A sala já foi lida. Somente a revisão vencedora pode pontuar no bestiário.
      const client=await db.connect();
      try{
        await client.query('BEGIN');
        const {rowCount}=await client.query(sql,args);
        if(rowCount===1)await writeJournal(client);
        await client.query('COMMIT');
        return rowCount===1;
      }catch(err){
        await client.query('ROLLBACK');
        throw err;
      }finally{client.release()}
    },
    async touch(entry, list) {
      const now = Date.now();
      await query(`
        UPDATE sala_saved_rooms
        SET seen_at = $3, listed_at = CASE WHEN $4 THEN $3 ELSE listed_at END
        WHERE code = $1 AND revision = $2 AND (seen_at <= $5 OR ($4 AND listed_at <= $5)) AND seen_at > $6
      `, [entry.room.code, entry.revision, now, list, now - roomHeartbeatInterval, now - savedLifetime]);
    },
    async list(recent) {
      const { rows } = await query(`
        SELECT public_summary FROM sala_saved_rooms
        WHERE public_summary IS NOT NULL AND listed_at >= $1
        ORDER BY listed_at DESC LIMIT 50
      `, [recent]);
      return rows.map(row => row.public_summary);
    },
  };
}

export async function createRoomStore(databaseUrl) {
  if (!databaseUrl) return memoryStore();
  const { Pool } = await import('pg');
  const pool = new Pool({
    connectionString: databaseUrl,
    connectionTimeoutMillis: 5000,
    statement_timeout: 5000,
    max: 5,
  });
  pool.on('error', error => console.error('Conexão com o banco interrompida.', error.code ?? 'PG'));
  return { ...postgresRoomStore(pool), db: pool };
}
