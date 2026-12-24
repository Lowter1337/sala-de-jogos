import { activeThemes, drawThemedCard, setGameThemes } from './theme-selection.mjs';
import { intruderDeck } from './intruder-deck.mjs';

const intruderThemes = Object.keys(intruderDeck);
const intruderLengths = [4, 6, 8];

function shuffleIntruder(items, randomInt) {
  for (let index = items.length - 1; index > 0; index--) {
    const other = randomInt(index + 1);
    [items[index], items[other]] = [items[other], items[index]];
  }
  return items;
}

function startIntruderRound(room, randomInt) {
  const pool = activeThemes(room, intruderThemes).flatMap(theme => intruderDeck[theme]
    .map(([rule, ...members]) => ({ theme, rule, members })));
  const unused = pool.filter(card => !room.intruderRules.includes(card.rule));
  let available = unused.filter(card => !room.used.has(card.rule));
  if (!available.length) {
    for (const card of unused) room.used.delete(card.rule);
    available = unused;
  }
  const { theme, rule, members } = drawThemedCard(room, available, randomInt);
  const alternatives = intruderDeck[theme].filter(([candidate]) => candidate !== rule);
  const [outsider, decoy] = shuffleIntruder(alternatives, randomInt);
  const oddOne = outsider[randomInt(outsider.length - 1) + 1];
  const options = shuffleIntruder([...members, oddOne], randomInt);
  const rules = shuffleIntruder([rule, outsider[0], decoy[0]], randomInt);
  room.used.add(rule);
  room.intruderRules.push(rule);
  room.round = { theme, options, rules, odd: options.indexOf(oddOne), rule: rules.indexOf(rule), guesses: {}, explanations: {} };
  room.phase = 'intruder-vote';
}

export function intruderView(room, player) {
  const { round, phase } = room;
  const solved = phase === 'result';
  const bonus = phase === 'intruder-bonus';
  return {
    categories: intruderThemes,
    lengths: intruderLengths,
    total: room.total,
    round: round && {
      theme: round.theme,
      options: round.options,
      ownGuess: round.guesses[player.id],
      guessCount: Object.keys(round.guesses).length,
      odd: bonus || solved ? round.odd : undefined,
      rules: bonus || solved ? round.rules : undefined,
      rule: solved ? round.rule : undefined,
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
    case 'start':
      requireGame(host && room.phase === 'lobby' && room.players.length >= 2, 'A sala precisa de pelo menos 2 jogadores.');
      requireGame(intruderLengths.includes(data.total), 'Escolha a quantidade de rodadas.');
      setGameThemes(room, data, intruderThemes, requireGame);
      room.total = data.total;
      room.intruderRules = [];
      startIntruderRound(room, randomInt);
      break;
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
