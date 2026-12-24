import { activeThemes, drawThemedCard, setGameThemes } from './theme-selection.mjs';
import { archiveDeck } from './archive-deck.mjs';

const archiveThemes = Object.keys(archiveDeck);
const archiveRooms = [
  { name: 'Recepção', links: [1, 3] },
  { name: 'Galeria', links: [0, 2, 4] },
  { name: 'Mirante', links: [1, 5] },
  { name: 'Oficina', links: [0, 4] },
  { name: 'Biblioteca', links: [1, 3, 5] },
  { name: 'Cofre', links: [2, 4] },
];
const archiveMissionList = [
  { title: 'Portas abertas', description: 'Reúna 3 documentos. Eles precisam vir de 3 salas diferentes.',
    count: documents => new Set(documents.map(card => card.room)).size, target: 3, label: 'salas diferentes' },
  { title: 'Instinto de arquivista', description: 'Reúna 3 documentos, incluindo 2 conquistados sem investigação pessoal nem consulta pública na carta.',
    count: documents => documents.filter(card => !card.investigated && !card.consulted).length, target: 2, label: 'sem consulta nem investigação' },
  { title: 'Dossiê reservado', description: 'Reúna 3 documentos, incluindo 1 de uma carta que você investigou em segredo.',
    count: documents => documents.filter(card => card.investigated).length, target: 1, label: 'com investigação' },
  { title: 'Arquivo aberto', description: 'Reúna 3 documentos, incluindo 1 de uma carta que recebeu consulta pública.',
    count: documents => documents.filter(card => card.consulted).length, target: 1, label: 'com consulta pública' },
  { title: 'Acervo eclético', description: 'Reúna 3 documentos de pelo menos 2 temas diferentes.',
    count: documents => new Set(documents.map(card => card.theme)).size, target: 2, label: 'temas diferentes' },
];
const archiveCollectionTarget = 3;
const archiveMaxTokens = 3;

function archiveShuffle(items, randomInt) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function archiveNumericalOptions({ answer, year, unit }, randomInt) {
  const decimalPlaces = Math.min(3, String(answer).split('.')[1]?.length ?? 0);
  const factor = 10 ** decimalPlaces;
  const value = Math.round(answer * factor);
  const step = year ? 1 : Math.max(1, Math.round(value * .085));
  const factors = archiveShuffle([1, 2, 3, 4], randomInt);
  const candidates = factors.map(multiplier => {
    const offset = (year ? 1 + randomInt(3) : step) * multiplier;
    return offset;
  });
  const answers = new Set([value]);
  for (const offset of candidates) {
    if (answers.size === 4) break;
    const smaller = value - offset;
    const larger = value + offset;
    const possible = (smaller > 0 && randomInt(2) === 0) ? [smaller, larger] : [larger, smaller];
    const next = possible.find(number => number > 0 && !answers.has(number));
    if (next !== undefined) answers.add(next);
  }
  // Two nearby offsets can be identical in year questions.
  for (let offset = 1; answers.size < 4; offset++) answers.add(value + offset);
  const formatter = new Intl.NumberFormat('pt-BR', { useGrouping: !year, maximumFractionDigits: decimalPlaces });
  const label = number => formatter.format(number / factor) + (year || unit === 'número' ? '' : ' ' + unit);
  return { choices: [...answers].map(label), solution: label(value) };
}

function newArchiveCard(room, randomInt) {
  const categories = activeThemes(room, archiveThemes);
  const pool = categories.flatMap(theme => archiveDeck[theme].map((card, index) => ({
    ...card, theme, key: theme + ':' + index,
  })));
  const inPlay = new Set(room.archive.rooms.map(card => card.key));
  const unused = pool.filter(card => !inPlay.has(card.key));
  let available = unused.filter(card => !room.used.has(card.key));
  if (!available.length) {
    for (const card of unused) room.used.delete(card.key);
    available = unused;
  }
  const selected = drawThemedCard(room, available, randomInt);
  room.used.add(selected.key);
  const { choices, solution } = selected.alternatives
    ? { choices: [selected.answer, ...archiveShuffle([...selected.alternatives], randomInt).slice(0, 3)], solution: selected.answer }
    : archiveNumericalOptions(selected, randomInt);
  archiveShuffle(choices, randomInt);
  return {
    key: selected.key, theme: selected.theme, prompt: selected.prompt, detail: selected.detail, hint: selected.hint,
    choices, solution: choices.indexOf(solution), eliminated: [], publicHint: null, privateHints: {},
  };
}

function archiveMission(progress) {
  const mission = archiveMissionList[progress.mission];
  return {
    title: mission.title, description: mission.description, label: mission.label, target: mission.target,
    value: mission.count(progress.collection), documents: progress.collection.length, documentTarget: archiveCollectionTarget,
  };
}

function archiveEvent(room, player, kind, label) {
  room.archive.log.push({ player: player.id, kind, label });
  if (room.archive.log.length > 6) room.archive.log.shift();
}

function advanceArchiveTurn(room) {
  room.index++;
  room.archive.moved = false;
}

function archiveClue(card, randomInt, exclude) {
  const candidates = card.choices.map((_, index) => index).filter(index =>
    index !== card.solution && index !== exclude && !card.eliminated.includes(index));
  return candidates.length ? candidates[randomInt(candidates.length)] : null;
}

export function archiveView(room, player) {
  const game = room.archive;
  if (room.phase === 'lobby' || !game) return { categories: archiveThemes };
  const progress = game.progress[player.id];
  const card = game.rooms[progress.room];
  const privateHint = Object.hasOwn(card.privateHints, player.id) ? {
    eliminated: card.privateHints[player.id], text: card.hint,
  } : null;
  const turn = room.players[room.index % room.players.length].id;
  const canMove = room.phase === 'archive-turn' && turn === player.id && !game.moved;
  const possible = archiveClue(card, () => 0);
  return {
    categories: archiveThemes,
    archive: {
      turn, winner: game.winner, tokens: progress.tokens, room: progress.room, mission: archiveMission(progress),
      collection: progress.collection, log: game.log,
      rooms: game.rooms.map(({ theme }, index) => ({
        name: archiveRooms[index].name, theme,
        players: room.players.filter(member => game.progress[member.id].room === index).map(member => member.id),
        reachable: canMove && archiveRooms[progress.room].links.includes(index),
      })),
      card: {
        theme: card.theme, prompt: card.prompt, detail: card.detail, choices: card.choices,
        eliminated: card.eliminated, publicHint: card.publicHint, privateHint,
        canInvestigate: !privateHint && (possible !== null || Boolean(card.hint)),
        canConsult: progress.tokens > 0 && card.publicHint === null && archiveClue(card, () => 0, card.privateHints[player.id]) !== null,
      },
    },
  };
}

export function archiveAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  if (data.action === 'start') {
    requireGame(host && room.phase === 'lobby' && room.players.length >= 2, 'A sala precisa de pelo menos 2 jogadores.');
    setGameThemes(room, data, archiveThemes, requireGame);
    const missions = archiveShuffle(room.categories.length === 1 ? [0, 1, 2, 3] : [0, 1, 2, 3, 4], randomInt);
    const startingRooms = archiveShuffle([0, 1, 2, 3, 4, 5], randomInt);
    room.archive = {
      rooms: [], moved: false, log: [],
      progress: Object.fromEntries(room.players.map((member, index) => [member.id, {
        room: startingRooms[index % startingRooms.length], mission: missions[index % missions.length], tokens: 2, collection: [],
      }])),
    };
    for (const _ of archiveRooms) room.archive.rooms.push(newArchiveCard(room, randomInt));
    room.phase = 'archive-turn';
    return;
  }
  if (data.action === 'reset') {
    requireGame(host && room.phase === 'finished', 'A expedição ainda não terminou.');
    room.archive = null;
    room.index = 0;
    room.phase = 'lobby';
    for (const member of room.players) member.score = 0;
    return;
  }
  requireGame(room.phase === 'archive-turn' && data.number === room.index + 1 &&
    player === room.players[room.index % room.players.length], 'Aguarde sua vez na expedição.');
  const game = room.archive;
  const progress = game.progress[player.id];
  const card = game.rooms[progress.room];
  switch (data.action) {
    case 'archive-move':
      requireGame(!game.moved && archiveRooms[progress.room].links.includes(data.destination), 'Escolha uma sala vizinha. Você pode se mover uma vez por turno.');
      progress.room = data.destination;
      game.moved = true;
      return;
    case 'archive-investigate': {
      requireGame(!Object.hasOwn(card.privateHints, player.id), 'Você já investigou esse documento.');
      const wrong = archiveClue(card, randomInt);
      requireGame(wrong !== null || card.hint, 'Não há mais pistas nessa sala.');
      card.privateHints[player.id] = wrong;
      archiveEvent(room, player, 'investigate', archiveRooms[progress.room].name);
      break;
    }
    case 'archive-consult': {
      requireGame(progress.tokens > 0 && card.publicHint === null, 'A consulta pública não está disponível.');
      const wrong = archiveClue(card, randomInt, card.privateHints[player.id]);
      requireGame(wrong !== null, 'Não há mais alternativas para descartar.');
      progress.tokens--;
      card.publicHint = wrong;
      card.eliminated.push(wrong);
      archiveEvent(room, player, 'consult', card.choices[wrong]);
      break;
    }
    case 'archive-claim': {
      const choice = data.guess;
      requireGame(Number.isInteger(choice) && choice >= 0 && choice < card.choices.length &&
        !card.eliminated.includes(choice) && card.privateHints[player.id] !== choice, 'Escolha uma alternativa disponível.');
      if (choice !== card.solution) {
        card.eliminated.push(choice);
        archiveEvent(room, player, 'miss', card.choices[choice]);
        break;
      }
      progress.collection.push({
        theme: card.theme, room: progress.room, roomName: archiveRooms[progress.room].name,
        answer: card.choices[card.solution], investigated: Object.hasOwn(card.privateHints, player.id),
        consulted: card.publicHint !== null,
      });
      progress.tokens = Math.min(archiveMaxTokens, progress.tokens + 1);
      player.score++;
      archiveEvent(room, player, 'claim', card.choices[card.solution]);
      const mission = archiveMission(progress);
      if (mission.documents >= mission.documentTarget && mission.value >= mission.target) {
        game.winner = player.id;
        room.phase = 'finished';
        return;
      }
      game.rooms[progress.room] = newArchiveCard(room, randomInt);
      break;
    }
    case 'archive-pass':
      archiveEvent(room, player, 'pass');
      break;
    default:
      requireGame(false, 'Ação inválida.');
  }
  advanceArchiveTurn(room);
}
