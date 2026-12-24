import { activeThemes, drawThemedCard, setGameThemes } from './theme-selection.mjs';
import { timelineDeck } from './timeline-deck.mjs';

const timelineThemes = Object.keys(timelineDeck);
const timelineLaps = [1, 2];
const timelineEvents = Object.entries(timelineDeck).flatMap(([theme, rows]) =>
  rows.trim().split('\n').map(row => {
    const [year, event] = row.trim().split('|');
    return { theme, event, year: Number(year) };
  }));

function timelineDraw(room, randomInt) {
  const selected = activeThemes(room, timelineThemes);
  const onBoard = new Set(room.timelineBoard.map(card => card.event));
  const eligible = timelineEvents.filter(card => selected.includes(card.theme) && !onBoard.has(card.event));
  let available = eligible.filter(card => !room.used.has(card.event));
  if (!available.length) {
    for (const card of eligible) room.used.delete(card.event);
    available = eligible;
  }
  const card = drawThemedCard(room, available, randomInt);
  room.used.add(card.event);
  return card;
}

function startTimelineRound(room, randomInt) {
  room.round = { card: timelineDraw(room, randomInt), turn: room.players[room.index % room.players.length].id };
  room.phase = 'timeline-place';
}

export function timelineView(room) {
  const { round, phase } = room;
  const reveal = phase === 'result';
  return {
    categories: timelineThemes,
    laps: timelineLaps,
    total: room.total,
    board: room.timelineBoard,
    round: round && {
      turn: round.turn,
      event: round.card.event,
      theme: round.card.theme,
      year: reveal ? round.card.year : undefined,
      correct: reveal ? round.correct : undefined,
    },
  };
}

export function timelineAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  const current = data.number === room.index + 1;
  const { round } = room;
  switch (data.action) {
    case 'start':
      requireGame(host && room.phase === 'lobby' && room.players.length >= 2, 'A sala precisa de pelo menos 2 jogadores.');
      requireGame(timelineLaps.includes(data.laps), 'Escolha quantas cartas cada pessoa joga.');
      setGameThemes(room, data, timelineThemes, requireGame);
      room.total = data.laps * room.players.length;
      room.timelineBoard = [];
      room.timelineBoard.push(timelineDraw(room, randomInt));
      startTimelineRound(room, randomInt);
      break;
    case 'timeline-place': {
      requireGame(current && room.phase === 'timeline-place' && player.id === round.turn, 'Aguarde sua vez de posicionar a carta.');
      const board = room.timelineBoard;
      const slot = data.slot;
      requireGame(Number.isInteger(slot) && slot >= 0 && slot <= board.length, 'Escolha um espaço válido na linha.');
      const year = round.card.year;
      round.correct = (slot === 0 || board[slot - 1].year <= year) && (slot === board.length || year <= board[slot].year);
      if (round.correct) player.score++;
      const next = board.findIndex(card => card.year > year);
      board.splice(round.correct ? slot : next === -1 ? board.length : next, 0, round.card);
      room.phase = 'result';
      break;
    }
    case 'next':
      requireGame(host && current && room.phase === 'result', 'A rodada ainda não pode avançar.');
      if (room.index + 1 === room.total) {
        room.round = null;
        room.phase = 'finished';
      } else {
        room.index++;
        startTimelineRound(room, randomInt);
      }
      break;
    case 'reset':
      requireGame(host && room.phase === 'finished', 'A partida ainda não terminou.');
      room.timelineBoard = [];
      room.phase = 'lobby';
      room.index = 0;
      for (const member of room.players) member.score = 0;
      break;
    default:
      requireGame(false, 'Ação inválida.');
  }
}
