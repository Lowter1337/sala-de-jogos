import { answerLabels, knownAnswerAliases, knownAnswerKeys, matchSpelledAnswer } from './auction-spelling.mjs';
import { activeThemes, drawThemedCard, setGameThemes } from './theme-selection.mjs';
import { top5Questions } from './top5-questions.mjs';
import { addThemedCards, themedTop5 } from './thematic-decks.mjs';

const top5Deck = addThemedCards(top5Questions, themedTop5);

const top5Categories = ['Misturar temas', ...Object.keys(top5Deck)];
const top5Modes = ['casa', 'votacao'];
const top5Cycles = [1, 2, 3];
const targetCount = 5;

function top5Key(text) {
  return text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '')
    .trim().replace(/^(o|a|os|as|um|uma)\s+/, '').replace(/[^\p{L}\p{N}]/gu, '');
}

function top5Resolver(round) {
  const names = answerLabels(round.options.map(([label, ...aliases]) =>
    [label, ...aliases, ...knownAnswerAliases(round.theme, label)]), top5Key);
  const known = knownAnswerKeys(round.theme);
  return key => {
    const label = matchSpelledAnswer(names, key, known);
    return round.options.findIndex(option => option[0] === label);
  };
}

function shuffleTop5(items, randomInt) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const pick = randomInt(i + 1);
    [shuffled[i], shuffled[pick]] = [shuffled[pick], shuffled[i]];
  }
  return shuffled;
}

function top5TeamIds(room) {
  const order = room.teamOrder ?? [];
  const players = [...order, ...room.players.map(player => player.id).filter(id => !order.includes(id))];
  return Array.from({ length: Math.ceil(players.length / 2) }, (_, i) => players.slice(i * 2, i * 2 + 2));
}

function startTop5Round(room, randomInt) {
  const categories = activeThemes(room, top5Categories);
  const pool = categories.flatMap(theme => top5Deck[theme].map(([question, options]) => ({ theme, question, options })));
  let available = pool.filter(card => !room.used.has(card.question) && !room.top5Cards.includes(card.question));
  if (!available.length) {
    for (const { question } of pool) room.used.delete(question);
    available = pool.filter(card => !room.top5Cards.includes(card.question));
  }
  const card = drawThemedCard(room, available, randomInt);
  room.used.add(card.question);
  room.top5Cards.push(card.question);
  const options = card.options.split(';').map(option => option.split('/'));
  const indexes = options.map((_, i) => i);
  room.round = {
    question: card.question, theme: card.theme, options, surveyOrder: shuffleTop5(indexes, randomInt),
    suggestionOrder: room.top5Assist ? shuffleTop5(indexes, randomInt) : undefined,
    team: room.index % top5TeamIds(room).length, votes: {}, hits: [], attempts: [], misses: 0,
  };
  if (room.top5Mode === 'votacao') {
    room.phase = 'top5-poll';
  } else {
    room.round.ranking = indexes.slice(0, targetCount);
    room.phase = 'top5-play';
  }
}

function rankTop5(round) {
  const counts = Array(round.options.length).fill(0);
  for (const ballot of Object.values(round.votes)) {
    for (const index of ballot) counts[index]++;
  }
  round.counts = counts;
  round.ranking = [...round.surveyOrder].sort((a, b) => counts[b] - counts[a]).slice(0, targetCount);
}

export function top5View(room, player) {
  const { round, phase } = room;
  const teamIds = top5TeamIds(room);
  const plays = round && teamIds[round.team].includes(player.id);
  const reveal = phase === 'result';
  const polling = phase === 'top5-poll' && !plays;
  let suggestions;
  if (plays && phase === 'top5-play' && round.suggestionOrder) {
    const resolve = top5Resolver(round);
    const tried = new Set(round.attempts.map(({ text }) => resolve(top5Key(text))));
    suggestions = round.suggestionOrder.filter(index => !tried.has(index)).map(index => round.options[index][0]);
  }
  return {
    categories: top5Categories, modes: top5Modes, cycles: top5Cycles, total: room.total,
    teams: teamIds.map((members, i) => ({ members, score: room.teamScores?.[i] ?? 0 })),
    rankingMode: room.top5Mode,
    round: round && {
      question: round.question, theme: round.theme, team: round.team, plays, misses: round.misses,
      voters: room.players.length - teamIds[round.team].length,
      voted: Object.keys(round.votes).length, ownVote: round.votes[player.id],
      options: polling ? round.surveyOrder.map(index => ({ index, label: round.options[index][0] })) : undefined,
      suggestions,
      attempts: round.attempts,
      rows: Array.from({ length: targetCount }, (_, place) => {
        const index = round.ranking?.[place];
        const guessed = round.hits.includes(place);
        return {
          place: place + 1, guessed,
          label: guessed || reveal ? round.options[index][0] : undefined,
          votes: reveal ? round.counts?.[index] : undefined,
        };
      }),
    },
  };
}

export function top5Act(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  const current = data.number === room.index + 1;
  const { round } = room;
  const teams = top5TeamIds(room);
  const plays = round && teams[round.team].includes(player.id);
  switch (data.action) {
    case 'top5-shuffle':
      requireGame(host && room.phase === 'lobby' && room.players.length >= 4, 'O anfitrião pode embaralhar as duplas na sala de espera.');
      room.teamOrder = shuffleTop5(room.players.map(member => member.id), randomInt);
      break;
    case 'start':
      requireGame(host && room.phase === 'lobby' && room.players.length >= 4 && room.players.length % 2 === 0,
        'Forme duplas completas com 4, 6 ou 8 jogadores.');
      requireGame(top5Modes.includes(data.rankingMode) && top5Cycles.includes(data.cycles),
        'Escolha o tipo de ranking e as rodadas por dupla.');
      setGameThemes(room, data, top5Categories, requireGame);
      room.teamOrder = data.groupMembers.flat();
      room.top5Mode = data.rankingMode;
      room.top5Assist = data.assist !== false;
      room.total = teams.length * data.cycles;
      room.top5Cards = [];
      room.teamScores = teams.map(() => 0);
      startTop5Round(room, randomInt);
      break;
    case 'top5-poll': {
      requireGame(current && room.phase === 'top5-poll' && !plays && !round.votes[player.id], 'Esta rodada não está aceitando seu voto.');
      const ballot = data.ballot;
      requireGame(Array.isArray(ballot) && ballot.length === targetCount && new Set(ballot).size === targetCount &&
        ballot.every(index => Number.isInteger(index) && index >= 0 && index < round.options.length), 'Escolha exatamente cinco respostas diferentes.');
      round.votes[player.id] = ballot;
      if (Object.keys(round.votes).length === room.players.length - teams[round.team].length) {
        rankTop5(round);
        room.phase = 'top5-play';
      }
      break;
    }
    case 'top5-guess': {
      requireGame(current && room.phase === 'top5-play' && plays, 'Só a dupla da vez pode palpitar.');
      const text = typeof data.clue === 'string' ? data.clue.trim() : '';
      const key = top5Key(text);
      requireGame(key && text.length <= 100, 'Digite uma resposta de até 100 caracteres.');
      const resolve = top5Resolver(round);
      const option = resolve(key);
      requireGame(!round.attempts.some(attempt => {
        const tried = top5Key(attempt.text);
        return tried === key || (option !== -1 && resolve(tried) === option);
      }), 'A dupla já tentou essa resposta.');
      const place = round.ranking.indexOf(option);
      requireGame(place === -1 || !round.hits.includes(place), 'Essa resposta já foi descoberta.');
      round.attempts.push({ player: player.id, text, hit: place !== -1 });
      if (place === -1) {
        round.misses++;
      } else {
        round.hits.push(place);
        room.teamScores[round.team]++;
      }
      if (round.misses === 2 || round.hits.length === targetCount) room.phase = 'result';
      break;
    }
    case 'next':
      requireGame(host && current && room.phase === 'result', 'A rodada ainda não pode avançar.');
      if (room.index + 1 === room.total) {
        room.phase = 'finished';
        room.round = null;
      } else {
        room.index++;
        startTop5Round(room, randomInt);
      }
      break;
    case 'reset':
      requireGame(host && room.phase === 'finished', 'A partida ainda não terminou.');
      room.phase = 'lobby';
      room.index = 0;
      room.teamScores = [];
      break;
    default:
      requireGame(false, 'Ação inválida.');
  }
}
