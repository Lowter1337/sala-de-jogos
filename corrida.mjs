import { answerLabels, duelItemKey, knownAnswerAliases, knownAnswerKeys, matchSpelledAnswer } from './auction-spelling.mjs';
import { activeThemes, drawThemedCard, setGameThemes } from './theme-selection.mjs';
import { raceDeck } from './race-deck.mjs';
import { addThemedCards, themedRace } from './thematic-decks.mjs';

const raceBank = addThemedCards(raceDeck, themedRace);

const raceCategories = ['Misturar temas', ...Object.keys(raceBank)];
const raceGoals = [15, 25];
const raceOptionStage = 3;
const raceCards = Object.entries(raceBank).flatMap(([theme, cards]) =>
  cards.map(([answers, ...clues]) => ({ theme, answers: answers.split('|'), clues })));

const raceNamesByTheme = new Map(Object.entries(raceBank).map(([theme, cards]) => [theme,
  answerLabels(cards.map(([labels]) => {
    const [canonical, ...aliases] = labels.split('|');
    return [canonical, ...aliases, ...knownAnswerAliases(theme, canonical)];
  })),
]));

function raceOptions(card, randomInt) {
  const others = raceCards.filter(candidate => candidate.theme === card.theme && candidate !== card &&
    !candidate.answers.some(answer => card.answers.some(label => duelItemKey(label) === duelItemKey(answer))));
  const options = [];
  while (options.length < 3) {
    const index = randomInt(others.length);
    options.push(others.splice(index, 1)[0].answers[0]);
  }
  options.splice(randomInt(4), 0, card.answers[0]);
  return options;
}

function startRaceCard(room, randomInt) {
  const categories = activeThemes(room, raceCategories);
  const available = raceCards.filter(card =>
    categories.includes(card.theme) && !room.used.has(card.theme + ':' + card.answers[0]));
  if (!available.length) {
    room.phase = 'finished';
    room.round = null;
    return;
  }
  const card = drawThemedCard(room, available, randomInt);
  room.used.add(card.theme + ':' + card.answers[0]);
  room.round = { card, stage: 1, replies: {}, attempts: {},
    options: room.raceAssist ? raceOptions(card, randomInt) : undefined };
  room.phase = 'race-clue';
}

export function raceView(room, player) {
  const { round, phase } = room;
  const revealed = phase === 'result';
  return {
    categories: raceCategories, goals: raceGoals, goal: room.raceGoal,
    round: round && {
      theme: round.card.theme,
      clues: round.card.clues.slice(0, round.stage),
      clueCount: round.card.clues.length,
      stage: round.stage,
      waiting: room.players.filter(member => !round.attempts[member.id] && !round.replies[member.id]).length,
      replied: Boolean(round.replies[player.id]),
      attempt: round.attempts[player.id],
      answer: revealed ? round.card.answers[0] : undefined,
      options: round.stage >= raceOptionStage ? round.options : undefined,
      attempts: revealed ? round.attempts : undefined,
      complete: revealed && raceComplete(room),
    },
  };
}

function raceComplete(room) {
  return room.players.some(member => member.score >= room.raceGoal) || room.used.size === room.raceDeckSize;
}

function settleRaceStage(room) {
  const { round } = room;
  for (const player of room.players) {
    const reply = round.replies[player.id];
    if (reply?.guess) {
      const { theme, answers } = round.card;
      const match = matchSpelledAnswer(raceNamesByTheme.get(theme), duelItemKey(reply.guess), knownAnswerKeys(theme));
      const correct = match === answers[0];
      const points = correct ? round.card.clues.length - round.stage + 1 : 0;
      round.attempts[player.id] = { guess: reply.guess, points, stage: round.stage };
      player.score += points;
    }
  }
  if (round.stage === round.card.clues.length || Object.keys(round.attempts).length === room.players.length) {
    room.phase = 'result';
  } else {
    round.stage++;
    round.replies = {};
  }
}

export function raceAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  const { phase, round } = room;
  const current = data.number === room.index + 1;
  switch (data.action) {
    case 'start':
      requireGame(host && phase === 'lobby' && room.players.length >= 2, 'A sala precisa de pelo menos 2 jogadores.');
      requireGame(raceGoals.includes(data.goal), 'Escolha a distância da corrida.');
      setGameThemes(room, data, raceCategories, requireGame);
      room.raceGoal = data.goal;
      room.raceAssist = data.assist !== false;
      room.raceDeckSize = room.categories.reduce((total, theme) => total + raceBank[theme].length, 0);
      startRaceCard(room, randomInt);
      break;
    case 'race-pass':
    case 'race-guess': {
      requireGame(phase === 'race-clue' && current && data.stage === round.stage, 'Essa pista já passou.');
      requireGame(!round.attempts[player.id] && !round.replies[player.id], 'Você já decidiu nesta pista.');
      const guess = data.action === 'race-guess' && typeof data.clue === 'string' ? data.clue.trim() : '';
      requireGame(data.action === 'race-pass' || (guess.length <= 100 && duelItemKey(guess)), 'Escreva um palpite de até 100 caracteres.');
      round.replies[player.id] = { guess };
      if (room.players.every(member => round.attempts[member.id] || round.replies[member.id])) settleRaceStage(room);
      break;
    }
    case 'next':
      requireGame(host && current && phase === 'result', 'A rodada ainda não pode avançar.');
      if (raceComplete(room)) {
        room.phase = 'finished';
        room.round = null;
      } else {
        room.index++;
        startRaceCard(room, randomInt);
      }
      break;
    case 'reset':
      requireGame(host && phase === 'finished', 'A corrida ainda não terminou.');
      room.phase = 'lobby';
      room.index = 0;
      room.used.clear();
      for (const member of room.players) member.score = 0;
      break;
    default:
      requireGame(false, 'Ação inválida.');
  }
}
