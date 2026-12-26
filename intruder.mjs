import { activeThemes, drawThemedCard, setGameThemes } from './theme-selection.mjs';
import { intruderChallenges } from './intruder-challenges.mjs';
import { intruderHardChallenges } from './intruder-hard.mjs';

const intruderNormalSources = {
  ...intruderChallenges,
  ...Object.fromEntries(Object.entries(intruderHardChallenges).filter(([theme]) => !Object.hasOwn(intruderChallenges, theme))),
};
const intruderThemes = Object.keys(intruderNormalSources);
const intruderLengths = Array.from({ length: 17 }, (_, index) => index + 4);
const intruderDifficulties = [
  { id: 'easy', label: 'Fácil', description: 'O tema aparece e o intruso é de um grupo bem diferente.' },
  { id: 'normal', label: 'Normal', description: 'O tema aparece e o intruso se parece com as outras opções.' },
  { id: 'hard', label: 'Difícil', description: 'O tema fica oculto durante a votação e o bônus tem quatro regras possíveis.' },
];
const easyIntruders = [
  'Lanterna', 'Chave de fenda', 'Guarda-chuva', 'Tesoura de papel',
  'Mochila', 'Binóculo', 'Estojo escolar', 'Relógio de parede',
  'Lupa', 'Grampeador', 'Borracha escolar', 'Carrinho de mão',
  'Cabide', 'Régua', 'Peneira', 'Frigideira',
  'Prendedor de roupa', 'Escorredor de macarrão', 'Trena', 'Saca-rolhas',
  'Chaveiro', 'Escova de dentes', 'Rodo', 'Colher de pau',
];

const intruderNormalDecks = Object.fromEntries(intruderThemes.map(theme => [
  theme, intruderNormalSources[theme].map(card => ({ ...card, theme })),
]));

const intruderHardDecks = Object.fromEntries(intruderThemes.map(theme => {
  const rules = new Set();
  const optionSets = new Set();
  const cards = [
    ...(intruderHardChallenges[theme] ?? []).map(card => ({ ...card, theme, dedicated: true })),
    ...intruderNormalDecks[theme],
  ].filter(card => {
    const options = JSON.stringify([...card.members, card.odd].sort());
    if (rules.has(card.rule) || optionSets.has(options)) return false;
    rules.add(card.rule);
    optionSets.add(options);
    return true;
  });
  return [theme, cards];
}));

const intruderCardCounts = Object.fromEntries(intruderThemes.map(theme => [
  theme, { normal: intruderNormalDecks[theme].length, hard: intruderHardDecks[theme].length },
]));

function shuffleIntruder(items, randomInt) {
  for (let index = items.length - 1; index > 0; index--) {
    const other = randomInt(index + 1);
    [items[index], items[other]] = [items[other], items[index]];
  }
  return items;
}

function intruderHardHistory(room) {
  return room.intruderHardSeen ?? (room.intruderDifficulty === 'hard'
    ? Object.fromEntries(intruderThemes.map(theme => [
      theme, intruderHardDecks[theme].filter(card => room.used.has(card.rule)).map(card => card.rule),
    ]))
    : {});
}

function startIntruderRound(room, randomInt) {
  const hard = room.intruderDifficulty === 'hard';
  const easy = room.intruderDifficulty === 'easy';
  const themes = activeThemes(room, intruderThemes);
  const decks = hard ? intruderHardDecks : intruderNormalDecks;
  const unused = themes.flatMap(theme => decks[theme]).filter(card => !room.intruderRules.includes(card.rule));
  const history = hard ? (room.intruderHardSeen ??= intruderHardHistory(room)) : null;
  let available;
  if (history) {
    available = themes.flatMap(theme => {
      const candidates = unused.filter(card => card.theme === theme);
      const cycle = history[theme] ?? [];
      const fresh = candidates.filter(card => !cycle.includes(card.rule));
      const eligible = fresh.length ? fresh : candidates;
      const dedicated = eligible.filter(card => card.dedicated);
      if (dedicated.length) return dedicated;
      const advanced = eligible.filter(card => card.decoys);
      return advanced.length ? advanced : eligible;
    });
  } else {
    available = unused.filter(card => !room.used.has(card.rule));
    if (!available.length) {
      for (const card of unused) room.used.delete(card.rule);
      available = unused;
    }
  }
  const { theme, rule, members, odd, decoys, reason } = drawThemedCard(room, available, randomInt);
  let oddOne = odd;
  if (easy) {
    const candidates = easyIntruders.filter(item => !room.intruderEasyUsed.includes(item) && !members.includes(item));
    oddOne = candidates[randomInt(candidates.length)];
    room.intruderEasyUsed.push(oddOne);
  }
  const alternatives = decoys?.length === 3 ? [] : intruderNormalDecks[theme]
    .filter(candidate => candidate.rule !== rule).map(card => card.rule);
  const bonusDecoys = [...new Set([...(decoys ?? []), ...shuffleIntruder(alternatives, randomInt)])]
    .filter(candidate => candidate !== rule).slice(0, hard ? 3 : 2);
  const options = shuffleIntruder([...members, oddOne], randomInt);
  const rules = shuffleIntruder([rule, ...bonusDecoys], randomInt);
  if (history) {
    const cycle = history[theme] ?? [];
    // Drawing from an exhausted deck starts a new cycle, even midway through a match.
    history[theme] = cycle.includes(rule) ? [rule] : [...cycle, rule];
  } else {
    room.used.add(rule);
  }
  room.intruderRules.push(rule);
  room.round = { theme, options, rules, reason: easy ? undefined : reason, odd: options.indexOf(oddOne), rule: rules.indexOf(rule), guesses: {}, explanations: {} };
  room.phase = 'intruder-vote';
}

export function intruderView(room, player) {
  const { round, phase } = room;
  const solved = phase === 'result';
  const bonus = phase === 'intruder-bonus';
  const history = phase === 'lobby' ? intruderHardHistory(room) : null;
  return {
    categories: intruderThemes,
    lengths: intruderLengths,
    cardCounts: intruderCardCounts,
    hardRemaining: history ? Object.fromEntries(intruderThemes.map(theme => [
      theme, intruderHardDecks[theme].filter(card => !history[theme]?.includes(card.rule)).length,
    ])) : undefined,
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
      const deckType = difficulty === 'hard' ? 'hard' : 'normal';
      const cardCount = room.categories.reduce((count, theme) => count + intruderCardCounts[theme][deckType], 0);
      requireGame(data.total <= cardCount, `Os temas selecionados têm ${cardCount} cartas. Escolha menos rodadas ou adicione temas.`);
      if (difficulty === 'hard') room.intruderHardSeen ??= intruderHardHistory(room);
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
