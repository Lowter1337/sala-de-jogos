import {sessionToken,setSession} from './accounts.mjs';
import { createFriends } from './friends.mjs';
import {createJournal} from './bestiario-sete.mjs';
import {
  GameError, requireGame, addPlayer, view, act, roomGame, roomCapacity,
  publicRoomSummary, roomHeartbeatInterval, roomListLifetime,
} from './game.mjs';
import { createServer } from 'node:http';
import { createHash, randomInt } from 'node:crypto';
import { staticFiles } from './static-http.mjs';
import { createPresence } from './presence.mjs';
import { startPractice, actPractice, viewPractice } from './training.mjs';
import { initializeNight, viewNight, actNight } from './noite.mjs';
import { assets } from './assets.mjs';
import {onlineBots} from './sete-online-bots.mjs';
import { createRoomStore } from './room-store.mjs';

const serveStatic = staticFiles(assets);
const presence = createPresence();
setInterval(() => presence.prune(), 60000).unref();
const rooms = await createRoomStore(process.env.DATABASE_URL);
const roomState = (room, player) => room.night ? viewNight(room, player)
  : room.practice ? viewPractice(room, player) : view(room, player);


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

// Coalesce simultaneous polling reads. Never share a mutable room with a writer.
const reads = new Map();
let directory;
function invalidate(code) {
  const pending = reads.get(code);
  if (pending) pending.obsolete = true;
  reads.delete(code);
  directory = null;
}
async function sharedRead(code) {
  if (typeof code !== 'string' || !/^[A-Z0-9]{6}$/.test(code)) return;
  let read = reads.get(code);
  if (!read) {
    read = { result: rooms.get(code).finally(() => {
      if (reads.get(code) === read) reads.delete(code);
    }) };
    reads.set(code, read);
  }
  const entry = await read.result;
  if (read.obsolete) return sharedRead(code);
  return entry;
}
function publicList() {
  if (!directory || Date.now() - directory.at > 1500) {
    directory = { at: Date.now(), result: rooms.list(Date.now() - roomListLifetime) };
  }
  return directory.result;
}
function mark(req, res, room, player, changed=false) {
  if (changed) invalidate(room.code);
  scheduleBots(room);
  friends.noteSeat(room,player,req.headers['x-friend-key'],sessionToken(req));
  const ids = presence.seen(room, player, {
    listed: req.headers['x-sala-list'] === 'yes',
    visible: req.headers['x-sala-visible'] !== 'no',
  });
  if (ids) res.setHeader('X-Sala-Present', ids.join(','));
}
function stateResponse(req, res, state) {
  const body = JSON.stringify(state);
  const tag = createHash('sha256').update(body).digest('base64url');
  const same = req.headers['x-sala-view'] === tag;
  res.writeHead(same ? 204 : 200, {
    'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store',
    'X-Game-Time':String(Date.now()), 'X-Sala-View':tag,
  });
  res.end(same ? undefined : body);
}

async function joinRoom(code,game,name,validate=()=>{}) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const entry = await rooms.get(code);
    requireGame(entry, 'Confira o código. Essa sala não foi encontrada.');
    const { room } = entry;
    requireGame(roomGame(room.game) === roomGame(game), 'Use o link do convite para entrar no jogo certo.');
    requireGame(!room.practice, 'O treino é individual.');
    requireGame(room.phase === 'lobby', 'A partida já começou.');
    requireGame(room.players.length < roomCapacity(room), 'A sala está cheia.');
    requireGame(!room.players.some(player => player.name.toLocaleLowerCase('pt-BR') === name.toLocaleLowerCase('pt-BR')),
      'Esse apelido já está na sala.');
    validate(room);
    const player = addPlayer(room, name);
    const snapshot = roomState(room, player);
    if (await rooms.save(room, entry.revision)) {
      return {room,player,snapshot};
    }
  }
  throw new GameError('A sala mudou. Tente entrar novamente.');
}
const friends=createFriends({db:rooms.db,rooms,join:joinRoom});
const journal=createJournal(rooms.db);
const scheduleBots=onlineBots({rooms,journal,invalidate});
const currentProfile=req=>friends.profile(req.headers['x-friend-key'],sessionToken(req));
setInterval(friends.prune,30000).unref();

const server = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;
  if (req.method === 'GET' && path === '/' && url.searchParams.has('sala')) {
    res.writeHead(302, { Location: '/nota-secreta' + url.search });
    return res.end();
  }
  if (await serveStatic(req, res, path)) return;
  try {
    if(path==='/api/sete-book'&&req.method==='POST'){
      const data=await readBody(req),profile=await currentProfile(req);
      requireGame(!req.headers['sec-fetch-site']||req.headers['sec-fetch-site']==='same-origin','Origem inválida.');
      const book=data.op==='equip'?await journal.equip(profile,data.key):
        ['buy','wear','remove'].includes(data.op)?await journal.shop(profile,data.op,data.key):await journal.read(profile);
      return json(res,200,{...book,linked:!!profile,account:!!profile&&req.headers['x-friend-key']==='session'});
    }
    if(req.method==='POST' && path==='/api/account'){
      requireGame(req.headers['x-sala-account']==='1'&&(!req.headers['sec-fetch-site']||req.headers['sec-fetch-site']==='same-origin'),'Origem inválida.');
      requireGame(!process.env.RENDER||rooms.db,'Banco de perfis indisponível.');
      const address=process.env.RENDER ? req.headers['x-forwarded-for']?.split(',').at(-1).trim() : req.socket.remoteAddress;
      const result=await friends.account(await readBody(req),req.headers['x-friend-key'],sessionToken(req),address);
      setSession(res,result.token,!!process.env.RENDER || !!req.socket.encrypted || req.headers['x-forwarded-proto']==='https');
      return json(res,200,{ok:true,recovery:result.recovery});
    }
    if (req.method === 'POST' && path === '/api/friends') {
      const result=await friends.handle(await readBody(req),req.headers['x-friend-key'],sessionToken(req));
      if(result.joined){
        const {room,player}=result.joined;
        mark(req,res,room,player,true);
        return json(res,200,{joined:{code:room.code,game:room.game,token:player.token}});
      }
      return json(res,200,result);
    }
    if (req.method === 'GET' && path === '/api/rooms') {
      const rooms = await publicList();
      return json(res, 200, { rooms, online: presence.directory(rooms) });
    }
    if (req.method === 'GET' && path === '/api/state') {
      const entry = await sharedRead(req.headers['x-room']);
      if (!entry) return json(res, 404, { error: 'Sala não encontrada ou expirada.' });
      const { room } = entry;
      const player = room.players.find(member => !member.bot && member.token === req.headers['x-player']);
      if (!player) return json(res, 401, { error: 'Entre na sala novamente.' });
      const now = Date.now();
      mark(req, res, room, player);
      const list = player === room.players[0] && Boolean(publicRoomSummary(room));
      if (now - entry.seenAt >= roomHeartbeatInterval || (list && now - entry.listedAt >= roomHeartbeatInterval)) {
        await rooms.touch(entry, list);
      }
      return stateResponse(req, res, roomState(room, player));
    }
    if (req.method !== 'POST' || !['/api/create', '/api/join', '/api/action', '/api/practice'].includes(path)) {
      return json(res, 404, { error: 'Página não encontrada.' });
    }
    const data = await readBody(req);
    if (path === '/api/action') {
      for (let attempt = 0; attempt < 5; attempt++) {
        const entry = await rooms.get(req.headers['x-room']);
        if (!entry) return json(res, 404, { error: 'Sala não encontrada ou expirada.' });
        const { room } = entry;
        const player = room.players.find(member => !member.bot && member.token === req.headers['x-player']);
        if (!player) return json(res, 401, { error: 'Entre na sala novamente.' });
        const records=[];
        if (room.night) actNight(room, player, data);
        else if (room.practice) actPractice(room, player, data);
        else if(room.game==='sete-encantos'){
          act(room,player,data,(seat,form,kind)=>{
            const profile=room.seteOwners?.[seat];
            if(profile)records.push({profile,form,kind});
          });
          if(data.action==='pick'){
            const profile=await currentProfile(req);
            (room.seteOwners??={})[player.id]=profile;
            const book=await journal.read(profile);
            room.setePicks[player.id].style=book.style;
            room.setePicks[player.id].cosmetics=book.shop.equipped;
          }
        }else act(room, player, data);
        const snapshot = roomState(room, player);
        if (await rooms.save(room, entry.revision, records.length?await journal.writer(records):undefined)) {
          mark(req, res, room, player, true);
          return json(res, 200, snapshot);
        }
      }
      return json(res, 409, { error: 'A sala mudou. Aguarde a atualização e tente novamente.' });
    }
    const name = typeof data.name === 'string' ? data.name.trim() : '';
    requireGame(name.length && name.length <= 24, 'Digite um apelido de até 24 caracteres.');
    if (path === '/api/create' || path === '/api/practice') {
      const game = roomGame(data.game);
      requireGame(path !== '/api/practice' || game !== 'noite-de-jogos', 'Crie uma sala para organizar a Noite de Jogos.');
      for (let attempt = 0; attempt < 5; attempt++) {
        const code = randomInt(36 ** 6).toString(36).padStart(6, '0').toUpperCase();
        const room = { code, game, publicRoom: path === '/api/create' && data.publicRoom === true,
          phase: 'lobby', index: 0, players: [], used: new Set() };
        if (path === '/api/create' && typeof data.theme === 'string' && data.theme.length <= 100) room.lobbyThemeHint = data.theme;
        const player = addPlayer(room, name);
        if (game === 'noite-de-jogos') initializeNight(room);
        if (path === '/api/practice') startPractice(room, player, data);
        const snapshot = roomState(room, player);
        if (await rooms.create(room)) {
          mark(req, res, room, player, true);
          return json(res, 200, { token: player.token, state: snapshot });
        }
      }
      return json(res, 503, { error: 'O servidor está cheio. Tente mais tarde.' });
    }
    const code = typeof data.code === 'string' ? data.code.trim().toUpperCase() : '';
    const {room,player,snapshot}=await joinRoom(code,data.game,name);
    mark(req,res,room,player,true);
    return json(res,200,{token:player.token,state:snapshot});
  } catch (error) {
    if (error instanceof GameError) return json(res, 400, { error: error.message });
    console.error('Falha ao processar a partida.', error.code ?? error.name);
    return json(res, 503, { error: 'Servidor temporariamente indisponível. Tente novamente.' });
  }
});

server.listen(Number(process.env.PORT ?? 3000), '0.0.0.0', () => {
  console.log('Nota Secreta em http://localhost:' + server.address().port);
});
