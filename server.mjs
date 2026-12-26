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
import { createRoomStore } from './room-store.mjs';

const files = new Map(await Promise.all(assets.map(async ([path, file, type]) =>
  [path, { type, body: await readFile(new URL('./public/' + file, import.meta.url)) }])));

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
      return json(res, 200, { rooms: await rooms.list(Date.now() - roomListLifetime) });
    }
    if (req.method === 'GET' && path === '/api/state') {
      const entry = await rooms.get(req.headers['x-room']);
      if (!entry) return json(res, 404, { error: 'Sala não encontrada ou expirada.' });
      const { room } = entry;
      const player = room.players.find(member => member.token === req.headers['x-player']);
      if (!player) return json(res, 401, { error: 'Entre na sala novamente.' });
      const now = Date.now();
      const list = player === room.players[0] && Boolean(publicRoomSummary(room));
      if (now - entry.seenAt >= roomHeartbeatInterval || (list && now - entry.listedAt >= roomHeartbeatInterval)) {
        await rooms.touch(entry, list);
      }
      return json(res, 200, roomState(room, player));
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
        const player = room.players.find(member => member.token === req.headers['x-player']);
        if (!player) return json(res, 401, { error: 'Entre na sala novamente.' });
        if (room.night) actNight(room, player, data);
        else if (room.practice) actPractice(room, player, data);
        else act(room, player, data);
        const snapshot = roomState(room, player);
        if (await rooms.save(room, entry.revision)) return json(res, 200, snapshot);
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
        if (await rooms.create(room)) return json(res, 200, { token: player.token, state: snapshot });
      }
      return json(res, 503, { error: 'O servidor está cheio. Tente mais tarde.' });
    }
    const code = typeof data.code === 'string' ? data.code.trim().toUpperCase() : '';
    for (let attempt = 0; attempt < 5; attempt++) {
      const entry = await rooms.get(code);
      requireGame(entry, 'Confira o código. Essa sala não foi encontrada.');
      const { room } = entry;
      requireGame(roomGame(room.game) === roomGame(data.game), 'Use o link do convite para entrar no jogo certo.');
      requireGame(!room.practice, 'O treino é individual.');
      requireGame(room.phase === 'lobby', 'A partida já começou.');
      requireGame(room.players.length < roomCapacity(room), 'A sala está cheia.');
      requireGame(!room.players.some(player => player.name.toLocaleLowerCase('pt-BR') === name.toLocaleLowerCase('pt-BR')),
        'Esse apelido já está na sala.');
      const player = addPlayer(room, name);
      const snapshot = roomState(room, player);
      if (await rooms.save(room, entry.revision)) return json(res, 200, { token: player.token, state: snapshot });
    }
    return json(res, 409, { error: 'A sala mudou. Tente entrar novamente.' });
  } catch (error) {
    if (error instanceof GameError) return json(res, 400, { error: error.message });
    console.error('Falha ao processar a partida.', error.code ?? error.name);
    return json(res, 503, { error: 'Servidor temporariamente indisponível. Tente novamente.' });
  }
});

server.listen(Number(process.env.PORT ?? 3000), '0.0.0.0', () => {
  console.log('Nota Secreta em http://localhost:' + server.address().port);
});
