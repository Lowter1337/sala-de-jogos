import { limitQuestions } from './limit-questions.mjs';
import { addThemedCards, themedLimits } from './thematic-decks.mjs';

const limitDeck = addThemedCards(limitQuestions, themedLimits);

const limitCategories = ['Misturar temas', ...Object.keys(limitDeck)];
const limitLengths = [4, 6, 8];
const scale = 1000;

function startLimitRound(room, randomInt) {
  const mixed = room.category === limitCategories[0];
  const categories = mixed ? limitCategories.slice(1) : [room.category];
  const pool = categories.flatMap(theme => limitDeck[theme].map(([question, answer, unit, source]) =>
    ({ theme, question, target: Math.round(answer * scale), decimal: !Number.isInteger(answer), unit, source })));
  let available = pool.filter(card => !room.used.has(card.question) && !room.limitCards.includes(card.question));
  if (!available.length) {
    for (const { question } of pool) room.used.delete(question);
    available = pool.filter(card => !room.limitCards.includes(card.question));
  }
  if (mixed) {
    const counts = new Map();
    for (const card of pool) {
      if (room.limitCards.includes(card.question)) counts.set(card.theme, (counts.get(card.theme) ?? 0) + 1);
    }
    const lowest = Math.min(...available.map(card => counts.get(card.theme) ?? 0));
    available = available.filter(card => (counts.get(card.theme) ?? 0) === lowest);
  }
  const card = available[randomInt(available.length)];
  room.used.add(card.question);
  room.limitCards.push(card.question);
  room.round = { ...card, guesses: {} };
  room.phase = 'limit-guess';
}

function parseLimitGuess(text, decimal) {
  if (typeof text !== 'string') return null;
  const value = text.trim();
  const valid = decimal ? /^\d{1,12}(?:[.,]\d{1,3})?$/ : /^\d{1,12}$/;
  if (!valid.test(value)) return null;
  const [whole, fraction = ''] = value.split(/[.,]/);
  return Number(whole) * scale + Number(fraction.padEnd(3, '0'));
}

function finishLimitRound(room) {
  const { round } = room;
  const eligible = Object.values(round.guesses).filter(guess => guess <= round.target);
  round.best = eligible.length ? Math.max(...eligible) : null;
  if (round.best !== null) {
    for (const player of room.players) {
      if (round.guesses[player.id] === round.best) player.score++;
    }
  }
  room.phase = 'result';
}

export function limitView(room, player) {
  const { round, phase } = room;
  const revealed = phase === 'result';
  return {
    categories: limitCategories, lengths: limitLengths, total: room.total,
    round: round && {
      question: round.question, theme: round.theme, unit: round.unit, decimal: round.decimal,
      target: revealed ? round.target / scale : undefined,
      source: revealed ? round.source : undefined,
      guesses: Object.entries(round.guesses).map(([id, guess]) => ({
        id,
        ...(revealed || id === player.id ? { value: guess / scale } : {}),
        ...(revealed ? { bust: guess > round.target, winner: guess === round.best } : {}),
      })),
    },
  };
}

export function limitAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  const round = room.round;
  const current = data.number === room.index + 1;
  switch (data.action) {
    case 'start':
      requireGame(host && room.phase === 'lobby' && room.players.length >= 2, 'A sala precisa de pelo menos 2 jogadores.');
      requireGame(limitCategories.includes(data.category) && limitLengths.includes(data.total), 'Escolha o tema e a quantidade de rodadas.');
      room.category = data.category;
      room.total = data.total;
      room.limitCards = [];
      startLimitRound(room, randomInt);
      break;
    case 'limit-guess': {
      requireGame(current && room.phase === 'limit-guess', 'A rodada não está aceitando palpites.');
      const guess = parseLimitGuess(data.clue, round.decimal);
      requireGame(guess !== null, round.decimal
        ? 'Digite um número positivo ou zero, com até três casas decimais e sem separador de milhar.'
        : 'Digite um número inteiro positivo ou zero, sem pontos ou vírgulas.');
      round.guesses[player.id] = guess;
      if (Object.keys(round.guesses).length === room.players.length) finishLimitRound(room);
      break;
    }
    case 'next':
      requireGame(host && current && room.phase === 'result', 'A rodada ainda não pode avançar.');
      if (room.index + 1 === room.total) {
        room.phase = 'finished';
        room.round = null;
      } else {
        room.index++;
        startLimitRound(room, randomInt);
      }
      break;
    case 'reset':
      requireGame(host && room.phase === 'finished', 'A partida ainda não terminou.');
      room.phase = 'lobby';
      room.index = 0;
      for (const member of room.players) member.score = 0;
      break;
    default:
      requireGame(false, 'Ação inválida.');
  }
}
