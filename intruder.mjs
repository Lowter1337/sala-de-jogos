import { activeThemes, drawThemedCard, setGameThemes } from './theme-selection.mjs';
import { intruderChallenges } from './intruder-challenges.mjs';
import { intruderHardChallenges } from './intruder-hard.mjs';

const intruderThemes = Object.keys(intruderChallenges);
const intruderLengths = [4, 6, 8];
const intruderDifficulties = [
  { id: 'easy', label: 'Fácil', description: 'O tema aparece e o intruso é de um grupo bem diferente.' },
  { id: 'normal', label: 'Normal', description: 'O tema aparece e o intruso se parece com as outras opções.' },
  { id: 'hard', label: 'Difícil', description: 'O tema fica oculto durante a votação e o bônus tem quatro regras possíveis.' },
];
const easyIntruders = [
  'Lanterna', 'Chave de fenda', 'Guarda-chuva', 'Tesoura de papel',
  'Mochila', 'Binóculo', 'Estojo escolar', 'Relógio de parede',
  'Lupa', 'Grampeador', 'Borracha escolar', 'Carrinho de mão',
];

function shuffleIntruder(items, randomInt) {
  for (let index = items.length - 1; index > 0; index--) {
    const other = randomInt(index + 1);
    [items[index], items[other]] = [items[other], items[index]];
  }
  return items;
}

function startIntruderRound(room, randomInt) {
  const hard = room.intruderDifficulty === 'hard';
  const easy = room.intruderDifficulty === 'easy';
  const themes = activeThemes(room, intruderThemes);
  const pool = themes.flatMap(theme => {
    const dedicated = hard ? (intruderHardChallenges[theme] ?? []) : [];
    const cards = dedicated.map(card => ({ ...card, theme, dedicated: true }));
    if (dedicated.length >= room.total) return cards;
    return [...cards, ...intruderChallenges[theme].map(card => ({ ...card, theme }))];
  });
  const unused = pool.filter(card => !room.intruderRules.includes(card.rule));
  let available = unused.filter(card => !room.used.has(card.rule));
  if (hard) {
    for (const theme of themes) {
      if (available.some(card => card.theme === theme)) continue;
      const remaining = unused.filter(card => card.theme === theme);
      for (const card of remaining) room.used.delete(card.rule);
      available.push(...remaining);
    }
  }
  if (!available.length) {
    for (const card of unused) room.used.delete(card.rule);
    available = unused;
  }
  if (hard) {
    const dedicatedThemes = new Set(available.filter(card => card.dedicated).map(card => card.theme));
    available = available.filter(card => card.dedicated || !dedicatedThemes.has(card.theme));
    const advancedThemes = new Set(available.filter(card => card.decoys).map(card => card.theme));
    available = available.filter(card => card.decoys || !advancedThemes.has(card.theme));
  }
  const { theme, rule, members, odd, decoys, reason } = drawThemedCard(room, available, randomInt);
  let oddOne = odd;
  if (easy) {
    const candidates = easyIntruders.filter(item => !room.intruderEasyUsed.includes(item) && !members.includes(item));
    oddOne = candidates[randomInt(candidates.length)];
    room.intruderEasyUsed.push(oddOne);
  }
  const alternatives = decoys?.length === 3 ? [] : intruderChallenges[theme]
    .filter(candidate => candidate.rule !== rule).map(card => card.rule);
  const bonusDecoys = [...new Set([...(decoys ?? []), ...shuffleIntruder(alternatives, randomInt)])]
    .filter(candidate => candidate !== rule).slice(0, hard ? 3 : 2);
  const options = shuffleIntruder([...members, oddOne], randomInt);
  const rules = shuffleIntruder([rule, ...bonusDecoys], randomInt);
  room.used.add(rule);
  room.intruderRules.push(rule);
  room.round = { theme, options, rules, reason: easy ? undefined : reason, odd: options.indexOf(oddOne), rule: rules.indexOf(rule), guesses: {}, explanations: {} };
  room.phase = 'intruder-vote';
}

export function intruderView(room, player) {
  const { round, phase } = room;
  const solved = phase === 'result';
  const bonus = phase === 'intruder-bonus';
  return {
    categories: intruderThemes,
    lengths: intruderLengths,
    difficulties: intruderDifficulties,
    difficulty: room.intruderDifficulty ?? 'normal',
    total: room.total,
    round: round && {
      theme: room.intruderDifficulty === 'hard' && phase === 'intruder-vote' ? undefined : round.theme,
      options: round.options,
      ownGuess: round.guesses[player.id],
      guessCount: Object.keys(round.guesses).length,
      odd: bonus || solved ? round.odd : undefined,
      rules: bonus || solved ? round.rules : undefined,
      rule: solved ? round.rule : undefined,
      reason: solved ? round.reason : undefined,
      ownExplanation: round.explanations[player.id],
      bonusCount: bonus || solved ? Object.values(round.guesses).filter(guess => guess === round.odd).length : undefined,
      explanationCount: Object.keys(round.explanations).length,
      guesses: solved ? round.guesses : undefined,
      explanations: solved ? round.explanations : undefined,
    },
  };
}

export function intruderAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  const current = data.number === room.index + 1;
  const { round } = room;
  switch (data.action) {
    case 'start': {
      requireGame(host && room.phase === 'lobby' && room.players.length >= 2, 'A sala precisa de pelo menos 2 jogadores.');
      requireGame(intruderLengths.includes(data.total), 'Escolha a quantidade de rodadas.');
      const difficulty = data.intruderDifficulty === undefined ? 'normal' : data.intruderDifficulty;
      requireGame(intruderDifficulties.some(option => option.id === difficulty), 'Escolha uma dificuldade válida.');
      setGameThemes(room, data, intruderThemes, requireGame);
      room.total = data.total;
      room.intruderDifficulty = difficulty;
      room.intruderRules = [];
      room.intruderEasyUsed = [];
      startIntruderRound(room, randomInt);
      break;
    }
    case 'intruder-guess':
      requireGame(current && room.phase === 'intruder-vote' && round.guesses[player.id] === undefined, 'A rodada não está aceitando seu voto.');
      requireGame(Number.isInteger(data.guess) && data.guess >= 0 && data.guess < round.options.length, 'Escolha uma opção.');
      round.guesses[player.id] = data.guess;
      if (Object.keys(round.guesses).length === room.players.length) {
        const correct = room.players.filter(member => round.guesses[member.id] === round.odd);
        for (const member of correct) member.score++;
        room.phase = correct.length ? 'intruder-bonus' : 'result';
      }
      break;
    case 'intruder-explain':
      requireGame(current && room.phase === 'intruder-bonus' && round.guesses[player.id] === round.odd &&
        round.explanations[player.id] === undefined, 'A rodada não está aceitando sua justificativa.');
      requireGame(Number.isInteger(data.guess) && data.guess >= 0 && data.guess < round.rules.length, 'Escolha uma regra.');
      round.explanations[player.id] = data.guess;
      if (Object.keys(round.explanations).length === Object.values(round.guesses).filter(guess => guess === round.odd).length) {
        for (const member of room.players) if (round.explanations[member.id] === round.rule) member.score++;
        room.phase = 'result';
      }
      break;
    case 'next':
      requireGame(host && current && room.phase === 'result', 'A rodada ainda não pode avançar.');
      if (room.index + 1 === room.total) {
        room.round = null;
        room.phase = 'finished';
      } else {
        room.index++;
        startIntruderRound(room, randomInt);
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
