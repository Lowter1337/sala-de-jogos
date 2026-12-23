import { activeThemes, drawThemedCard, setGameThemes } from './theme-selection.mjs';
import { personalTruthPrompts, truthCards } from './truth-cards.mjs';
import { addThemedCards, themedTruth } from './thematic-decks.mjs';

const truthDeck = addThemedCards(truthCards, themedTruth);

const truthCategories = ['Misturar temas', ...Object.keys(truthDeck)];
const houseTruthCards = Object.entries(truthDeck).flatMap(([theme, cards]) =>
  cards.map(([title, fact, lie1, lie2, source]) => ({ theme, title, statements: [fact, lie1, lie2], source })));

function truthDraw(pool, seen, randomInt) {
  const available = pool.filter(item => !seen.includes(item));
  if (!available.length) seen.length = 0;
  const choices = available.length ? available : pool;
  const item = choices[randomInt(choices.length)];
  seen.push(item);
  return item;
}

function startTruthRound(room, randomInt) {
  room.round = {
    presenter: room.players[room.index].id,
    prompt: truthDraw(personalTruthPrompts, room.truthPrompts, randomInt),
    interviews: [],
    votes: {},
  };
  room.phase = 'truth-prepare';
}

function setTruthStatements(room, statements, truth, randomInt) {
  const order = [0, 1, 2];
  for (let index = order.length - 1; index > 0; index--) {
    const other = randomInt(index + 1);
    [order[index], order[other]] = [order[other], order[index]];
  }
  room.round.statements = order.map(index => statements[index]);
  room.round.truth = order.indexOf(truth);
  room.phase = 'truth-interview';
}

export function truthView(room, player) {
  const { round, phase } = room;
  const presenter = round?.presenter === player.id;
  const revealed = phase === 'result';
  return {
    categories: truthCategories,
    total: room.players.length,
    round: round && {
      presenter: round.presenter,
      prompt: presenter && phase === 'truth-prepare' ? round.prompt : undefined,
      title: round.title,
      theme: round.theme,
      statements: round.statements,
      truth: presenter || revealed ? round.truth : undefined,
      source: revealed ? round.source : undefined,
      interviews: round.interviews,
      voted: Object.keys(round.votes).length,
      ownVote: round.votes[player.id],
      votes: revealed ? round.votes : undefined,
    },
  };
}

export function truthAct(room, player, data, { requireGame, randomInt }) {
  const { round, phase } = room;
  const host = player === room.players[0];
  const presenter = round?.presenter === player.id;
  const current = data.number === room.index + 1;
  const clean = value => typeof value === 'string' ? value.trim() : '';
  switch (data.action) {
    case 'start':
      requireGame(host && phase === 'lobby' && room.players.length >= 3, 'A sala precisa de pelo menos 3 jogadores.');
      setGameThemes(room, data, truthCategories, requireGame);
      room.truthSeen ??= [];
      room.truthMatch = [];
      room.truthPrompts ??= [];
      startTruthRound(room, randomInt);
      break;
    case 'truth-draw': {
      requireGame(current && presenter && phase === 'truth-prepare', 'Só a pessoa da vez pode sortear.');
      const categories = activeThemes(room, truthCategories);
      const pool = houseTruthCards.filter(card => categories.includes(card.theme));
      const unused = pool.filter(card => !room.truthMatch.includes(card.title));
      let choices = unused.filter(card => !room.truthSeen.includes(card.title));
      if (!choices.length) {
        room.truthSeen = room.truthSeen.filter(title => !unused.some(card => card.title === title));
        choices = unused;
      }
      const card = drawThemedCard(room, choices, randomInt);
      room.truthSeen.push(card.title);
      room.truthMatch.push(card.title);
      Object.assign(round, { title: card.title, theme: card.theme, source: card.source });
      setTruthStatements(room, card.statements, 0, randomInt);
      break;
    }
    case 'truth-write': {
      requireGame(current && presenter && phase === 'truth-prepare', 'Só a pessoa da vez pode preparar as afirmações.');
      const statements = Array.isArray(data.statements) && data.statements.length === 3 ? data.statements.map(clean) : [];
      requireGame(statements.length === 3 && statements.every(item => item.length > 0 && item.length <= 160),
        'Escreva três afirmações de até 160 caracteres cada.');
      requireGame(new Set(statements.map(item => item.toLocaleLowerCase('pt-BR'))).size === 3, 'Escreva três afirmações diferentes.');
      requireGame(Number.isInteger(data.truth) && data.truth >= 0 && data.truth < 3, 'Marque a única verdadeira.');
      setTruthStatements(room, statements, data.truth, randomInt);
      break;
    }
    case 'truth-question': {
      requireGame(current && !presenter && phase === 'truth-interview', 'O interrogatório precisa estar aberto.');
      const question = clean(data.clue);
      requireGame(question.length && question.length <= 200, 'Escreva uma pergunta de até 200 caracteres.');
      requireGame(round.interviews.length < 40, 'O interrogatório chegou a 40 perguntas.');
      round.interviews.push({ player: player.id, question });
      break;
    }
    case 'truth-reply': {
      requireGame(current && presenter && phase === 'truth-interview', 'Só a pessoa da vez pode responder.');
      const entry = Number.isInteger(data.question) ? round.interviews[data.question] : undefined;
      const reply = clean(data.clue);
      requireGame(entry && !entry.reply, 'Escolha uma pergunta que ainda esteja sem resposta.');
      requireGame(reply.length && reply.length <= 200, 'Escreva uma resposta de até 200 caracteres.');
      entry.reply = reply;
      break;
    }
    case 'truth-open':
      requireGame(current && presenter && phase === 'truth-interview', 'Só a pessoa da vez pode abrir a votação.');
      room.phase = 'truth-vote';
      break;
    case 'truth-vote':
      requireGame(current && !presenter && phase === 'truth-vote', 'A rodada não está aceitando seu voto.');
      requireGame(round.votes[player.id] === undefined, 'Você já votou nesta rodada.');
      requireGame(Number.isInteger(data.guess) && data.guess >= 0 && data.guess < 3, 'Escolha uma das três afirmações.');
      round.votes[player.id] = data.guess;
      if (Object.keys(round.votes).length === room.players.length - 1) {
        const speaker = room.players[room.index];
        for (const member of room.players) {
          if (member === speaker) continue;
          if (round.votes[member.id] === round.truth) member.score += 2;
          else speaker.score++;
        }
        room.phase = 'result';
      }
      break;
    case 'next':
      requireGame(host && current && phase === 'result', 'A rodada ainda não pode avançar.');
      if (room.index + 1 === room.players.length) {
        room.round = null;
        room.phase = 'finished';
      } else {
        room.index++;
        startTruthRound(room, randomInt);
      }
      break;
    case 'reset':
      requireGame(host && phase === 'finished', 'A partida ainda não terminou.');
      room.phase = 'lobby';
      room.index = 0;
      for (const member of room.players) member.score = 0;
      break;
    default:
      requireGame(false, 'Ação inválida.');
  }
}
