import { act, addPlayer, view, requireGame } from './game.mjs';

const practiceCounts = {
  'resposta-falsa': 3, duvido: 3, impostor: 4, 'top-5': 4,
  'quem-mente-melhor': 3, 'cidade-dorme': 4,
};

const practiceDo = (room, player, action, data = {}) =>
  act(room, player, { ...data, action, number: room.index + 1 });

export function startPractice(room, human) {
  room.practice = { moved: false, played: false, done: false };
  room.publicRoom = false;
  const bots = ['Bia', 'Caio', 'Duda'].slice(0, (practiceCounts[room.game] ?? 2) - 1)
    .map(name => addPlayer(room, name + ' (bot)'));
  const [bot] = bots;
  practiceDo(room, human, 'start', {
    category: 'Misturar temas', total: 6, roundTime: 60, goal: 15, laps: 1,
    rankingMode: 'casa', cycles: 2, assist: true, atlasDuration: 40,
  });
  const round = room.round;
  switch (room.game) {
    case 'nota-secreta':
      Object.assign(round, { theme: 'Uma comida de festa', note: 8 });
      practiceDo(room, bot, 'clue', { clue: 'Coxinha quentinha' });
      break;
    case 'quem-sou-eu':
      Object.assign(round, { theme: 'Animais', secret: 'Capivara' });
      practiceDo(room, bot, 'hint', { clue: 'Sou um mamífero brasileiro que gosta de ficar perto da água.' });
      break;
    case 'duvido':
    case 'leilao-de-conhecimento':
      Object.assign(round, { theme: 'Brasil e mundo', prompt: 'Capitais brasileiras' });
      break;
    case 'palavra-proibida':
      Object.assign(round, { giver: bot.id, theme: 'Comidas e bebidas', word: 'Coxinha', forbidden: ['frango', 'salgado', 'frita', 'massa', 'recheio'] });
      practiceDo(room, bot, 'word-hint', { clue: 'Lanche de festa em formato de gota.' });
      break;
    case 'impostor':
      Object.assign(round, { spy: bot.id, theme: 'Animais', card: 'Capivara' });
      break;
    case 'atlas-dos-vinculos':
      if (room.atlas.order[0] !== human.id) {
        practiceDo(room, bot, 'atlas-play-all');
        practiceDo(room, bot, 'atlas-end');
      }
      break;
    case 'cidade-dorme': {
      const roles = room.city.roles;
      const doctor = room.players.find(member => roles[member.id] === 'doctor');
      [roles[doctor.id], roles[human.id]] = [roles[human.id], roles[doctor.id]];
      break;
    }
  }
  advancePractice(room, human);
}

function advancePractice(room, human) {
  for (let count = 0; count < 16; count++) {
    if (!practiceBotStep(room, human)) return;
  }
}

function practiceBotStep(room, human) {
  const { phase, round } = room;
  const bots = room.players.slice(1);
  const [bot] = bots;
  const play = (player, action, data) => {
    practiceDo(room, player, action, data);
    return true;
  };
  switch (phase) {
    case 'clues': {
      if (!['resposta-falsa', 'respostas-sem-perguntas'].includes(room.game)) return false;
      const player = bots.find(member => !round.clues.has(member.id));
      if (!player) return false;
      const clue = room.game === 'respostas-sem-perguntas'
        ? 'Qual foi a sua reação quando perdeu o ônibus?'
        : ['Um relógio feito de papel', 'Uma jangada de bambu'][bots.indexOf(player)];
      return play(player, 'clue', { clue });
    }
    case 'vote': {
      if (round.votes[human.id] === undefined) return false;
      const player = bots.find(member => round.votes[member.id] === undefined);
      return player && play(player, 'vote', { guess: round.options.findIndex(option => option.author === human.id) });
    }
    case 'identity': {
      const question = round.questions.at(-1);
      if (!question || question.reply) return false;
      const asked = question.text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
      const answer = /\b(voo|voar|carnivor\w*|domestic\w*|peixe)\b/.test(asked) ? 'nao'
        : /\b(animal|mamifero|roedor|agua|brasil|brasileir\w*|nado)\b/.test(asked) ? 'sim' : 'nao-sei';
      return play(bot, 'answer', { questionNumber: round.questions.length, answer });
    }
    case 'duel-bid': {
      const player = room.players[round.turn];
      if (player === human || !round.bids.length) return false;
      return play(player, room.game === 'duvido' ? 'doubt' : 'auction-pass');
    }
    case 'duel-vote': {
      const player = bots.find(member => !round.votes[member.id]);
      return player && play(player, 'duel-vote', { answer: 'valid' });
    }
    case 'spy-clues': {
      const player = bots.find(member => !round.clues.has(member.id));
      if (!player) return false;
      const words = [
        ['tranquila', 'popular', 'simpática'],
        ['margem', 'roedor', 'nado'],
        ['manada', 'grama', 'grande'],
      ];
      return play(player, 'spy-clue', { clue: words[bots.indexOf(player)][round.batches?.length ?? 0] });
    }
    case 'spy-vote': {
      if (!round.votes[human.id]) return false;
      const player = bots.find(member => !round.votes[member.id]);
      return player && play(player, 'spy-vote', { target: player.id === round.spy ? human.id : round.spy });
    }
    case 'spy-guess':
      return play(bot, 'spy-guess', { clue: 'Lontra' });
    case 'limit-guess':
      if (round.guesses[bot.id] !== undefined) return false;
      return play(bot, 'limit-guess', { clue: String(Math.max(0, Math.floor(round.target / 1000 * 0.83))) });
    case 'top5-play': {
      if (round.attempts.length !== 1) return false;
      const answer = round.ranking.findIndex((_, position) => !round.hits.includes(position));
      return play(bot, 'top5-guess', { clue: round.options[round.ranking[answer]][0] });
    }
    case 'truth-interview':
      return !round.interviews.length && play(bot, 'truth-question', { clue: 'Esse fato aconteceu no Brasil?' });
    case 'truth-vote': {
      const player = bots.find(member => round.votes[member.id] === undefined);
      return player && play(player, 'truth-vote', { guess: (round.truth + bots.indexOf(player)) % 3 });
    }
    case 'race-clue': {
      const snapshot = view(room, bot);
      if (round.replies[bot.id] || round.attempts[bot.id] || (!round.replies[human.id] && !round.attempts[human.id])) return false;
      return play(bot, snapshot.round.stage >= 2 ? 'race-guess' : 'race-pass', {
        stage: snapshot.round.stage, clue: round.card.answers[0],
      });
    }
    case 'intruder-vote':
      return round.guesses[bot.id] === undefined &&
        play(bot, 'intruder-guess', { guess: (round.odd + 1) % round.options.length });
    case 'city-night': {
      if (room.city.day > 1) return false;
      const role = view(room, human).city.nightRole;
      if (role === 'doctor' && !room.city.night[human.id]) {
        room.city.until = Date.now() + 10 * 60_000;
        return false;
      }
      const player = bots.find(member => room.city.roles[member.id] === role);
      if (player && !room.city.night[player.id]) {
        const targets = view(room, player).city.targets;
        if (targets.length) return play(player, 'city-night-action', { target: targets.find(id => id !== human.id) ?? targets[0] });
      }
      room.city.until = Date.now() - 1;
      return play(human, 'city-advance');
    }
    case 'city-vote': {
      const player = bots.find(member => room.city.alive.includes(member.id) && !room.city.votes[member.id]);
      const mafia = bots.find(member => room.city.roles[member.id] === 'mafia');
      return player && play(player, 'city-vote', { target: player === mafia ? 'abstain' : mafia.id });
    }
    default:
      return false;
  }
}

export function actPractice(room, human, data) {
  const state = view(room, human);
  requireGame(!room.practice.done && !practiceFinished(room, state), 'Este treino terminou. Inicie outro para jogar de novo.');
  requireGame(data.action !== 'next' && data.action !== 'reset', 'Inicie outro treino para jogar de novo.');
  const turn = room.index;
  act(room, human, data);
  if (data.action === 'atlas-play-all' || data.action === 'atlas-play') room.practice.played = true;
  if (data.action === 'atlas-move' || data.action === 'archive-move') room.practice.moved = true;
  if (room.game === 'atlas-dos-vinculos' && room.index !== turn) {
    practiceDo(room, room.players[1], 'atlas-play-all');
    practiceDo(room, room.players[1], 'atlas-end');
    room.practice.done = true;
  }
  if (room.game === 'expedicao-ao-arquivo' && room.index !== turn) {
    if (room.phase === 'archive-turn') {
      const bot = room.players[1];
      const destination = view(room, bot).archive.rooms.findIndex(place => place.reachable);
      if (destination !== -1) practiceDo(room, bot, 'archive-move', { destination });
      const card = view(room, bot).archive.card;
      const guess = card.choices.findIndex((_, index) => !card.eliminated.includes(index));
      if (guess !== -1) practiceDo(room, bot, 'archive-claim', { guess });
      else practiceDo(room, bot, 'archive-pass');
    }
    room.practice.done = true;
  }
  advancePractice(room, human);
}

function practiceFinished(room, state) {
  return room.practice.done || ['result', 'finished'].includes(state.phase) || room.city?.day > 1;
}

export function viewPractice(room, human) {
  const state = view(room, human);
  return { ...state, practice: { done: Boolean(practiceFinished(room, state)), moved: room.practice.moved, played: room.practice.played } };
}
