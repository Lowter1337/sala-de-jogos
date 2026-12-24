import { atlasCards } from './atlas.mjs';
import { act, addPlayer, view, requireGame } from './game.mjs';

const practiceCounts = {
  'resposta-falsa': 3, duvido: 3, impostor: 4, 'top-5': 4,
  'quem-mente-melhor': 3, 'cidade-dorme': 10,
};

const practiceDo = (room, player, action, data = {}) =>
  act(room, player, { ...data, action, number: room.index + 1 });

export function startPractice(room, human, options = {}) {
  room.practice = { done: false };
  room.publicRoom = false;
  const bots = ['Bia', 'Caio', 'Duda', 'Lia', 'Rafa', 'Nina', 'Ivo', 'Júlia', 'Leo'].slice(0, (practiceCounts[room.game] ?? 2) - 1)
    .map(name => addPlayer(room, name + ' (bot)'));
  const [bot] = bots;
  if (room.game === 'cidade-dorme') {
    requireGame(cityPracticeRoles.includes(options.cityRole ?? 'doctor'), 'Escolha um papel válido para o treino.');
    for (const role of ['witch', 'cupid', 'jester']) {
      practiceDo(room, human, 'city-role-setting', { role, enabled: true });
    }
  }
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
      startAtlasLesson(room, human, bot);
      break;
    case 'expedicao-ao-arquivo':
      startArchiveLesson(room, human, bot);
      break;
    case 'cidade-dorme': {
      const role = options.cityRole ?? 'doctor';
      const roles = room.city.roles;
      const actor = room.players.find(member => roles[member.id] === role);
      [roles[actor.id], roles[human.id]] = [roles[human.id], roles[actor.id]];
      room.practice.cityCycles = 3;
      return;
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
    default:
      return false;
  }
}

const lessonCreature = atlasCards.find(card => card.name === 'Triscasca');
const lessonRival = atlasCards.find(card => card.name === 'Arraialuz');
const lessonStation = 5;
const atlasLessonActions = [
  'atlas-play-all', 'atlas-recruit', 'atlas-end',
  'atlas-play-all', 'atlas-evolve', 'atlas-end',
  'atlas-play-all', 'atlas-move', 'atlas-duel',
];

function setLessonHand(member, ids) {
  const available = [...member.deck, ...member.discard, ...member.hand];
  member.hand = ids.map(id => {
    const index = available.indexOf(id);
    requireGame(index !== -1, 'A carta necessária para o treino não está disponível.');
    return available.splice(index, 1)[0];
  });
  member.deck = available;
  member.discard = [];
}

function playAtlasLessonBot(room, bot) {
  if (room.atlas.active !== bot.id) return;
  const member = room.atlas.members[bot.id];
  if (member.place === 0) {
    setLessonHand(member, [lessonRival.id, 0, 0, 1, 1]);
    practiceDo(room, bot, 'atlas-play-all');
    practiceDo(room, bot, 'atlas-move', { to: lessonStation });
  }
  practiceDo(room, bot, 'atlas-end');
}

function startAtlasLesson(room, human, bot) {
  room.practice.step = 0;
  const match = room.atlas;
  // Keep the real turn engine, with a stocked market and rehearsed draws in this room.
  match.limit = 3;
  match.timing = { label: 'Treino guiado', seconds: 30 * 60 };
  match.until = Date.now() + match.timing.seconds * 1000;
  match.market[0] = lessonCreature.id;
  match.members[bot.id].deck.push(lessonRival.id);
  playAtlasLessonBot(room, bot);
  setLessonHand(match.members[human.id], [1, 1, 1, 0, 0]);
}

function actAtlasLesson(room, human, data) {
  const step = room.practice.step;
  const bot = room.players[1];
  const action = atlasLessonActions[step];
  requireGame(data.action === action, 'Siga a ação destacada para avançar no treino.');
  if (action === 'atlas-recruit') requireGame(data.card === lessonCreature.id, 'Recrute Triscasca na oferta destacada.');
  if (action === 'atlas-move') requireGame(data.to === lessonStation, 'Siga para a Estação das Marés.');
  act(room, human, data);
  if (action === 'atlas-end') {
    playAtlasLessonBot(room, bot);
    const member = room.atlas.members[human.id];
    const hand = step === 2 ? [lessonCreature.id, 1, 1, 0, 0] : [lessonCreature.evolution.id, 2, 0, 0, 1];
    setLessonHand(member, hand);
  }
  room.practice.step++;
  room.practice.done = room.practice.step === atlasLessonActions.length;
}

const archiveLessonSteps = [
  ['practice-mission'], ['archive-move', 1], ['archive-investigate'], ['archive-claim'],
  ['archive-move', 2], ['archive-claim'], ['archive-move', 5], ['archive-claim'],
];

function startArchiveLesson(room, human, bot) {
  room.practice.step = 0;
  Object.assign(room.archive.progress[human.id], { room: 0, mission: 2 });
  room.archive.progress[bot.id].room = 3;
  const cards = [
    [1, 'Pokémon', 'Qual Pokémon acompanha Ash desde o começo do anime?', ['Eevee', 'Pikachu', 'Meowth', 'Psyduck'], 1, 'Procure o Pokémon amarelo das bochechas elétricas.'],
    [2, 'Futebol', 'Quantos jogadores por equipe começam em campo numa partida oficial de futebol?', ['7', '9', '11', '12'], 2, 'Conte um goleiro e dez jogadores de linha.'],
    [5, 'Mitologia', 'Na mitologia grega, quem é o deus dos mares?', ['Poseidon', 'Apolo', 'Hermes', 'Ares'], 0, 'Seu símbolo é o tridente.'],
  ];
  for (const [index, theme, prompt, choices, solution, hint] of cards) {
    Object.assign(room.archive.rooms[index], { theme, prompt, choices, solution, hint, detail: undefined });
  }
}

function actArchiveLesson(room, human, data) {
  const step = room.practice.step;
  const [action, destination] = archiveLessonSteps[step];
  requireGame(data.action === action, 'Siga a ação destacada para avançar no treino.');
  if (action === 'practice-mission') {
    requireGame(data.number === room.index + 1, 'Este turno já terminou.');
    room.practice.step++;
    return;
  }
  if (destination !== undefined) requireGame(data.destination === destination, 'Escolha a sala destacada no mapa.');
  const documents = room.archive.progress[human.id].collection;
  const previousCount = documents.length;
  const turn = room.index;
  act(room, human, data);
  if (room.index !== turn && room.phase === 'archive-turn') {
    const bot = room.players[1];
    const card = view(room, bot).archive.card;
    practiceDo(room, bot, card.canInvestigate ? 'archive-investigate' : 'archive-pass');
  }
  if (action !== 'archive-claim' || documents.length > previousCount) room.practice.step++;
}


const cityPracticeRoles = ['citizen', 'mafia', 'doctor', 'detective', 'witch', 'cupid', 'jester'];

function cityPracticeAdvance(room, human) {
  room.city.until = Date.now() - 1;
  practiceDo(room, human, 'city-advance');
}

function cityPracticeNightBots(room, human, role) {
  const { city } = room;
  const bots = room.players.slice(1);
  for (const [index, player] of bots.entries()) {
    if (city.roles[player.id] !== role || !city.alive.includes(player.id) || city.night[player.id]) continue;
    const snapshot = view(room, player).city;
    const targets = snapshot.targets.filter(id => id !== human.id || city.day > 2);
    if (role === 'cupid') {
      if (targets.length >= 2) practiceDo(room, player, 'city-night-action', { target: targets[0], other: targets[1] });
    } else if (role === 'witch') {
      if (snapshot.witch.victim && city.day === 2) {
        practiceDo(room, player, 'city-night-action', { target: snapshot.witch.victim, potion: 'save' });
      }
    } else if (targets.length) {
      const offset = role === 'mafia' ? city.day - 1 : city.day + index;
      practiceDo(room, player, 'city-night-action', { target: targets[offset % targets.length] });
    }
  }
}

function cityPracticeDiscuss(room, human) {
  const { city } = room;
  const bots = room.players.slice(1).filter(player => city.alive.includes(player.id));
  const recent = city.log[0];
  const voices = [
    recent.eliminated ? 'Olhem o papel de quem saiu antes de votar.' : 'Ninguém saiu à noite. Vou esperar para ouvir as suspeitas.',
    city.day === 1 ? 'Na primeira rodada, ainda temos pouca informação.' : 'Vale comparar os votos de ontem com as suspeitas de hoje.',
    'Se estiver em dúvida, a abstenção também é uma opção.',
  ];
  for (const [index, bot] of bots.slice(0, 3).entries()) {
    practiceDo(room, bot, 'city-talk', { text: voices[index] });
  }
}

function cityPracticeVote(room, human) {
  const { city } = room;
  const bots = room.players.slice(1).filter(player => city.alive.includes(player.id));
  const live = room.players.filter(player => city.alive.includes(player.id));
  const humanSpoke = city.chat.some(line => line.day === city.day && line.id === human.id);
  for (const [index, bot] of bots.entries()) {
    if (room.phase !== 'city-vote') break;
    const legal = live.filter(player => player !== bot &&
      (player !== human || city.day > 2 || humanSpoke) &&
      (city.roles[bot.id] !== 'mafia' || city.roles[player.id] !== 'mafia'));
    const target = legal[(index + city.day) % legal.length]?.id;
    practiceDo(room, bot, 'city-vote', { target: index % 5 === 4 ? 'abstain' : target ?? 'abstain' });
  }
  if (room.phase === 'city-vote') cityPracticeAdvance(room, human);
  if (room.phase === 'city-night' && city.day > room.practice.cityCycles) {
    city.day = room.practice.cityCycles;
    city.until = null;
    room.phase = 'finished';
  }
}

function actCityPractice(room, human, data) {
  const { city, phase } = room;
  const snapshot = view(room, human).city;
  requireGame(data.number === room.index + 1, 'Esta fase já terminou.');
  requireGame(['city-advance', 'city-night-action', 'city-talk', 'city-vote'].includes(data.action),
    'Use os controles destacados para avançar no treino.');
  city.until = Date.now() + 30 * 60_000;
  if (phase === 'city-night' && data.action === 'city-advance') {
    requireGame(snapshot.nightRole === 'opening' || snapshot.chosen || snapshot.roleId === 'witch',
      'Escolha sua ação antes de avançar.');
    cityPracticeNightBots(room, human, snapshot.nightRole);
    cityPracticeAdvance(room, human);
    while (room.phase === 'city-night') {
      const current = view(room, human).city;
      if (current.targets.length && (current.roleId !== 'cupid' || current.targets.length > 1)) break;
      cityPracticeNightBots(room, human, current.nightRole);
      cityPracticeAdvance(room, human);
    }
    if (room.phase === 'city-discuss') cityPracticeDiscuss(room, human);
    return;
  }
  if (phase === 'city-vote' && data.action === 'city-advance') {
    requireGame(!city.alive.includes(human.id), 'Registre seu voto ou escolha se abster.');
    cityPracticeVote(room, human);
    return;
  }
  requireGame(data.action !== 'city-advance' || phase === 'city-discuss', 'Aguarde a próxima fase.');
  act(room, human, data);
  if (phase === 'city-vote') cityPracticeVote(room, human);
}


export function actPractice(room, human, data) {
  const state = view(room, human);
  requireGame(!room.practice.done && !practiceFinished(room, state), 'Este treino terminou. Inicie outro para jogar de novo.');
  requireGame(data.action !== 'next' && data.action !== 'reset', 'Inicie outro treino para jogar de novo.');
  if (room.game === 'cidade-dorme') return actCityPractice(room, human, data);
  if (room.game === 'atlas-dos-vinculos') return actAtlasLesson(room, human, data);
  if (room.game === 'expedicao-ao-arquivo') return actArchiveLesson(room, human, data);
  act(room, human, data);
  advancePractice(room, human);
}

function practiceFinished(room, state) {
  return room.practice.done || ['result', 'finished'].includes(state.phase);
}

export function viewPractice(room, human) {
  const state = view(room, human);
  return { ...state, practice: { done: Boolean(practiceFinished(room, state)), step: room.practice.step, cityCycles: room.practice.cityCycles } };
}
