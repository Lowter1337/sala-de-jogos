import {
  GameError, requireGame, addPlayer, view, act, roomGame, roomCapacity,
  publicRoomSummary, roomHeartbeatInterval, roomListLifetime,
} from './game.mjs';
import { createServer } from 'node:http';
import { randomInt } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { assets } from './assets.mjs';

const files = new Map(await Promise.all(assets.map(async ([path, file, type]) =>
  [path, { type, body: await readFile(new URL('./public/' + file, import.meta.url)) }])));

const rooms = new Map();
const expiry = 6 * 60 * 60 * 1000;
setInterval(() => {
  for (const [code, room] of rooms) {
    if (Date.now() - room.touched > expiry) rooms.delete(code);
  }
}, 60_000).unref();

async function readBody(req) {
  let size = 0;
  const parts = [];
  for await (const part of req.iterator({ destroyOnReturn: false })) {
    size += part.length;
    if (size > 4096) {
      req.resume();
      throw new GameError('Pedido muito grande.');
    }
    parts.push(part);
  }
  try {
    const data = JSON.parse(Buffer.concat(parts));
    requireGame(data && typeof data === 'object' && !Array.isArray(data), 'Pedido inválido.');
    return data;
  } catch {
    throw new GameError('Pedido inválido.');
  }
}

function json(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
    'X-Game-Time': String(Date.now()),
  });
  res.end(JSON.stringify(data));
}

const server = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;
  if (req.method === 'GET' && path === '/' && url.searchParams.has('sala')) {
    res.writeHead(302, { Location: '/nota-secreta' + url.search });
    return res.end();
  }
  const file = files.get(path);
  if (file && req.method === 'GET') {
    res.writeHead(200, {
      'Content-Type': file.type.startsWith('text/') ? file.type + '; charset=utf-8' : file.type,
      'Cache-Control': file.type.startsWith('image/') ? 'public, max-age=86400' : 'no-cache',
    });
    return res.end(file.body);
  }
  try {
    if (req.method === 'GET' && path === '/api/rooms') {
      const recent = Date.now() - roomListLifetime;
      const visible = Array.from(rooms.values())
        .filter(room => room.touched >= recent)
        .sort((a, b) => b.touched - a.touched)
        .map(publicRoomSummary)
        .filter(Boolean)
        .slice(0, 50);
      return json(res, 200, { rooms: visible });
    }
    if (req.method === 'GET' && path === '/api/state') {
      const room = rooms.get(req.headers['x-room']);
      if (!room) return json(res, 404, { error: 'Sala não encontrada ou expirada.' });
      const player = room.players.find(member => member.token === req.headers['x-player']);
      if (!player) return json(res, 401, { error: 'Entre na sala novamente.' });
      if (player === room.players[0] && publicRoomSummary(room) && Date.now() - room.touched >= roomHeartbeatInterval) {
        room.touched = Date.now();
      }
      return json(res, 200, view(room, player));
    }
    if (req.method !== 'POST' || !['/api/create', '/api/join', '/api/action'].includes(path)) {
      return json(res, 404, { error: 'Página não encontrada.' });
    }
    const data = await readBody(req);
    if (path === '/api/action') {
      const room = rooms.get(req.headers['x-room']);
      if (!room) return json(res, 404, { error: 'Sala não encontrada ou expirada.' });
      const player = room.players.find(member => member.token === req.headers['x-player']);
      if (!player) return json(res, 401, { error: 'Entre na sala novamente.' });
      act(room, player, data);
      room.touched = Date.now();
      return json(res, 200, view(room, player));
    }
    const name = typeof data.name === 'string' ? data.name.trim() : '';
    requireGame(name.length && name.length <= 24, 'Digite um apelido de até 24 caracteres.');
    let room;
    if (path === '/api/create') {
      requireGame(rooms.size < 1000, 'O servidor está cheio. Tente mais tarde.');
      let code;
      do { code = randomInt(36 ** 6).toString(36).padStart(6, '0').toUpperCase(); } while (rooms.has(code));
      room = { code, game: roomGame(data.game), publicRoom: data.publicRoom === true, phase: 'lobby', index: 0, players: [], used: new Set() };
      rooms.set(code, room);
    } else {
      room = rooms.get(typeof data.code === 'string' ? data.code.trim().toUpperCase() : '');
      requireGame(room, 'Confira o código. Essa sala não foi encontrada.');
      requireGame(roomGame(room.game) === roomGame(data.game), 'Use o link do convite para entrar no jogo certo.');
      requireGame(room.phase === 'lobby', 'A partida já começou.');
      requireGame(room.players.length < roomCapacity(room), 'A sala está cheia.');
      requireGame(!room.players.some(player => player.name.toLocaleLowerCase('pt-BR') === name.toLocaleLowerCase('pt-BR')),
        'Esse apelido já está na sala.');
    }
    const player = addPlayer(room, name);
    room.touched = Date.now();
    return json(res, 200, { token: player.token, state: view(room, player) });
  } catch (error) {
    if (error instanceof GameError) return json(res, 400, { error: error.message });
    console.error(error);
    return json(res, 500, { error: 'O servidor encontrou um problema.' });
  }
});

server.listen(Number(process.env.PORT ?? 3000), '0.0.0.0', () => {
  console.log('Nota Secreta em http://localhost:' + server.address().port);
});
