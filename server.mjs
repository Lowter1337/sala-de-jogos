import {
  GameError, requireGame, addPlayer, view, act, roomGame, roomCapacity,
  publicRoomSummary, roomHeartbeatInterval, roomListLifetime,
} from './game.mjs';
import { createServer } from 'node:http';
import { randomInt } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { startPractice, actPractice, viewPractice } from './training.mjs';
import { initializeNight, viewNight, actNight } from './noite.mjs';
import { assets } from './assets.mjs';

const files = new Map(await Promise.all(assets.map(async ([path, file, type]) =>
  [path, { type, body: await readFile(new URL('./public/' + file, import.meta.url)) }])));

const rooms = new Map();
const roomState = (room, player) => room.night ? viewNight(room, player)
  : room.practice ? viewPractice(room, player) : view(room, player);
const expiry = 6 * 60 * 60 * 1000;
setInterval(() => {
  for (const [code, room] of rooms) {
    if (Date.now() - Math.max(room.touched, room.lastSeen ?? 0) > expiry) rooms.delete(code);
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

function serveVideo(req, res, file) {
  const size = file.body.length;
  const headers = { 'Content-Type': file.type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
  const range = req.headers.range;
  if (range && req.method === 'GET') {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    const start = match?.[1] ? Number(match[1]) : Math.max(0, size - Number(match?.[2]));
    const end = match?.[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
    if (!match || !Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end) {
      res.writeHead(416, { ...headers, 'Content-Range': 'bytes */' + size });
      return res.end();
    }
    res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
    return res.end(file.body.subarray(start, end + 1));
  }
  res.writeHead(200, { ...headers, 'Content-Length': size });
  return res.end(req.method === 'HEAD' ? undefined : file.body);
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
  if (file?.type === 'video/mp4' && (req.method === 'GET' || req.method === 'HEAD')) return serveVideo(req, res, file);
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
      room.lastSeen = Date.now();
      if (player === room.players[0] && publicRoomSummary(room) && Date.now() - room.touched >= roomHeartbeatInterval) {
        room.touched = Date.now();
      }
      return json(res, 200, roomState(room, player));
    }
    if (req.method !== 'POST' || !['/api/create', '/api/join', '/api/action', '/api/practice'].includes(path)) {
      return json(res, 404, { error: 'Página não encontrada.' });
    }
    const data = await readBody(req);
    if (path === '/api/action') {
      const room = rooms.get(req.headers['x-room']);
      if (!room) return json(res, 404, { error: 'Sala não encontrada ou expirada.' });
      const player = room.players.find(member => member.token === req.headers['x-player']);
      if (!player) return json(res, 401, { error: 'Entre na sala novamente.' });
      if (room.night) actNight(room, player, data);
      else if (room.practice) actPractice(room, player, data);
      else act(room, player, data);
      room.touched = Date.now();
      return json(res, 200, roomState(room, player));
    }
    const name = typeof data.name === 'string' ? data.name.trim() : '';
    requireGame(name.length && name.length <= 24, 'Digite um apelido de até 24 caracteres.');
    let room;
    if (path === '/api/create' || path === '/api/practice') {
      requireGame(rooms.size < 1000, 'O servidor está cheio. Tente mais tarde.');
      let code;
      do { code = randomInt(36 ** 6).toString(36).padStart(6, '0').toUpperCase(); } while (rooms.has(code));
      room = { code, game: roomGame(data.game), publicRoom: data.publicRoom === true, phase: 'lobby', index: 0, players: [], used: new Set() };

    } else {
      room = rooms.get(typeof data.code === 'string' ? data.code.trim().toUpperCase() : '');
      requireGame(room, 'Confira o código. Essa sala não foi encontrada.');
      requireGame(roomGame(room.game) === roomGame(data.game), 'Use o link do convite para entrar no jogo certo.');
      requireGame(!room.practice, 'O treino é individual.');
      requireGame(room.phase === 'lobby', 'A partida já começou.');
      requireGame(room.players.length < roomCapacity(room), 'A sala está cheia.');
      requireGame(!room.players.some(player => player.name.toLocaleLowerCase('pt-BR') === name.toLocaleLowerCase('pt-BR')),
        'Esse apelido já está na sala.');
    }
    const player = addPlayer(room, name);
    if (room.game === 'noite-de-jogos') {
      requireGame(path !== '/api/practice', 'Crie uma sala para organizar a Noite de Jogos.');
      if (!room.night) initializeNight(room);
    }
    if (path === '/api/practice') startPractice(room, player, data);
    rooms.set(room.code, room);
    room.touched = Date.now();
    return json(res, 200, { token: player.token, state: roomState(room, player) });
  } catch (error) {
    if (error instanceof GameError) return json(res, 400, { error: error.message });
    console.error(error);
    return json(res, 500, { error: 'O servidor encontrou um problema.' });
  }
});

server.listen(Number(process.env.PORT ?? 3000), '0.0.0.0', () => {
  console.log('Nota Secreta em http://localhost:' + server.address().port);
});
