import { activeThemes, applyLobbyThemeAction, drawThemedCard, setGameThemes } from './theme-selection.mjs';
import { timelineDeck } from './timeline-deck.mjs';

const timelineThemes = Object.keys(timelineDeck);
const timelineLaps = Array.from({ length: 10 }, (_, index) => index + 1);
const timelineEvents = Object.fromEntries(Object.entries(timelineDeck).map(([theme, rows]) => [
  theme, rows.trim().split('\n').map(row => {
    const [year, event] = row.trim().split('|');
    return { theme, event, year: Number(year) };
  }),
]));
const timelineMaxReserve = Math.max(...Object.values(timelineEvents).map(deck => deck.length));

function timelineRemaining(room, theme) {
  const seen = room.timelineSeen ? room.timelineSeen[theme] : room.used;
  return timelineEvents[theme].filter(card => !seen?.has(card.event));
}

function timelineDraw(room, randomInt) {
  const selected = activeThemes(room, timelineThemes);
  const history = room.timelineSeen ??= Object.fromEntries(timelineThemes.map(theme => [
    theme, new Set(timelineEvents[theme].filter(card => room.used.has(card.event)).map(card => card.event)),
  ]));
  const remainingByTheme = selected.map(theme => {
    const deck = timelineEvents[theme];
    history[theme] ??= new Set();
    const remaining = timelineRemaining(room, theme);
    return remaining.length ? remaining : deck;
  });
  const availableForBoard = () => {
    const onBoard = new Set(room.timelineBoard.map(card => card.event));
    return remainingByTheme.flat().filter(card => !onBoard.has(card.event));
  };
  let available = availableForBoard();
  if (!available.length) {
    // Keep the last reveal as the anchor when the next cards are already on the board.
    const anchor = room.round.card;
    room.timelineBoard = [anchor];
    room.timelinePage = (room.timelinePage ?? 1) + 1;
    available = availableForBoard();
  }
  const card = drawThemedCard(room, available, randomInt);
  const seen = history[card.theme];
  if (seen.has(card.event)) seen.clear();
  seen.add(card.event);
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
    timelineDeckStatus: phase === 'lobby' ? timelineThemes.map(theme => ({
      theme, total: timelineEvents[theme].length, remaining: timelineRemaining(room, theme).length,
    })) : undefined,
    timelineLobbyLaps: room.timelineLobbyLaps ?? 2,
    timelineLobbyReserve: room.timelineLobbyReserve ?? 0,
    laps: timelineLaps,
    total: room.total,
    board: room.timelineBoard,
    timelinePage: room.timelinePage ?? 1,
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
  const validReserve = data.reserve === undefined ||
    Number.isInteger(data.reserve) && data.reserve >= 0 && data.reserve <= timelineMaxReserve;
  switch (data.action) {
    case 'timeline-plan-setting':
    case 'timeline-laps-setting':
      requireGame(host && room.phase === 'lobby' && timelineLaps.includes(data.laps), 'Escolha uma quantidade de cartas na sala de espera.');
      requireGame(validReserve, 'Escolha uma meta de cartas restantes válida.');
      if (data.action === 'timeline-plan-setting') {
        requireGame(Array.isArray(data.themes) && data.themes.length > 0, 'Escolha pelo menos um tema.');
        applyLobbyThemeAction(room, timelineThemes, player, { action: 'theme-select', themes: data.themes }, requireGame);
      }
      room.timelineLobbyLaps = data.laps;
      if (data.reserve !== undefined) room.timelineLobbyReserve = data.reserve;
      break;
    case 'start':
      requireGame(host && room.phase === 'lobby' && room.players.length >= 2, 'A sala precisa de pelo menos 2 jogadores.');
      requireGame(timelineLaps.includes(data.laps), 'Escolha quantas cartas cada pessoa joga.');
      requireGame(validReserve, 'Escolha uma meta de cartas restantes válida.');
      setGameThemes(room, data, timelineThemes, requireGame);
      room.timelineLobbyLaps = data.laps;
      if (data.reserve !== undefined) room.timelineLobbyReserve = data.reserve;
      room.total = data.laps * room.players.length;
      room.timelineBoard = [];
      room.timelinePage = 1;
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
