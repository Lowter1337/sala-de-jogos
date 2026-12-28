import { actEightPractice, eightPracticeView, startEightPractice } from './oito-naipes.mjs';
import { advanceAtlasFreeBots } from './atlas-bots.mjs';
import { atlasCards } from './atlas.mjs';
import { act, addPlayer, view, requireGame } from './game.mjs';

const practiceCounts = {
  'resposta-falsa': 3, duvido: 3, impostor: 4, 'top-5': 4,
  'quem-mente-melhor': 3, 'cidade-dorme': 10, 'desenha-e-distorce': 4, 'operacao-gambiarra': 3, 'feira-da-madrugada': 3, 'arquivo-de-alibis': 4,
};

const practiceDo = (room, player, action, data = {}) =>
  act(room, player, { ...data, action, number: room.index + 1 });

export function startPractice(room, human, options = {}) {
  room.practice = { done: false };
  room.publicRoom = false;
  const relicFree = room.game === 'atlas-dos-vinculos' && options.atlasScenario === 'relic-free';
  const relicLesson = room.game === 'atlas-dos-vinculos' && (options.atlasScenario === 'relic' || relicFree);
  if (relicFree) room.practice.atlasFree = true;
  if (room.game === 'atlas-dos-vinculos' && !relicLesson) {
    room.practice.atlasExpanded = true;
    room.practice.atlasStarterLesson = true;
  }
  const seats = relicLesson ? 4 : practiceCounts[room.game] ?? 2;
  const bots = ['Bia', 'Caio', 'Duda', 'Lia', 'Rafa', 'Nina', 'Ivo', 'Júlia', 'Leo'].slice(0, seats - 1)
    .map(name => addPlayer(room, name + ' (bot)'));
  const [bot] = bots;
  if (relicLesson) {
    practiceDo(room, human, 'group-mode', { mode: 'equipes' });
    practiceDo(room, human, 'group-method', { method: 'manual' });
    for (const [index, member] of room.players.entries()) {
      practiceDo(room, human, 'group-assign', { member: member.id, group: Math.floor(index / 2) });
    }
  }
  const trainingLevel = options.alibiDifficulty ?? 'beginner';
  if (room.game === 'arquivo-de-alibis') {
    requireGame(['beginner', 'intermediate', 'advanced'].includes(trainingLevel), 'Escolha uma dificuldade para o treino.');
    room.practice.alibiHints = 0;
    room.practice.alibiDiscussion = { seen: [], focus: null };
  }
  if (room.game === 'cidade-dorme') {
    requireGame(cityPracticeRoles.includes(options.cityRole ?? 'doctor'), 'Escolha um papel válido para o treino.');
    for (const role of ['witch', 'cupid', 'jester']) {
      practiceDo(room, human, 'city-role-setting', { role, enabled: true });
    }
  }
  practiceDo(room, human, 'start', {
    category: 'Misturar temas', total: 6, roundTime: 60, goal: 15, laps: 1,
    rankingMode: 'casa', cycles: 2, assist: true, atlasDuration: 40, atlasScenario: relicLesson ? 'relic' : undefined, feiraRounds: 4, alibiDifficulty: room.game === 'arquivo-de-alibis' ? trainingLevel : undefined,
  });
  if (room.game === 'mesa-dos-oito-naipes') return startEightPractice(room);
  const round = room.round;
  switch (room.game) {
    case 'nota-secreta':
      Object.assign(round, { theme: 'Uma comida de festa', note: 8, holder: bot.id, asker: human.id });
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
      if (relicFree) {
        const { options: starters } = view(room, human).atlas.starter;
        for (const [index, rival] of bots.entries()) practiceDo(room, rival, 'atlas-starter', { card: starters[index % starters.length] });
      }
      else if (relicLesson) startAtlasRelicLesson(room, human);
      else {
        const { options: starters } = view(room, human).atlas.starter;
        practiceDo(room, bot, 'atlas-starter', { card: starters[1] });
      }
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
    case 'alibi-active': {
      const snapshot = view(room, human).alibi;
      const teammate = alibiPracticePartner(room, human);
      const memory = room.practice.alibiDiscussion ??= { seen: [], focus: null };
      const nextClue = snapshot.clues.find(clue => !memory.seen.includes(clue.id));
      if (nextClue) {
        memory.seen.push(nextClue.id);
        alibiBotBoard(room, teammate, snapshot, nextClue);
        return play(teammate, 'alibi-note', { text: alibiDiscussClue(snapshot, nextClue, memory) });
      }
      const rival = bots.find(member => view(room, member).alibi.team !== snapshot.team);
      const other = view(room, rival).alibi;
      if (other.clues.length >= Math.min(4, snapshot.clues.length - 1)) return false;
      const dest = other.rooms[other.position].links.find(id => !other.clues.some(clue => clue.id === id));
      return dest !== undefined && play(rival, 'alibi-move', { from: other.position, destination: dest });
    }
    case 'feira-active': {
      const active = room.players[room.index % room.players.length];
      const snapshot = view(room, active).feira;
      const pending = snapshot.offers.find(offer => offer.from === human.id && offer.to === active.id);
      if (active === human) {
        const offer = room.feira.offers.find(item => item.from === human.id);
        if (offer) {
          const bot = room.players.find(member => member.id === offer.to);
          const { coins, stock } = view(room, bot).feira.mine;
          const price = asset => asset.quantity * (asset.good === 'coins' ? 1 : snapshot.stalls.find(stall => stall.id === asset.good).buy);
          const available = (offer.want.good === 'coins' ? coins : stock[offer.want.good]) >= offer.want.quantity;
          return play(bot, available && price(offer.give) >= price(offer.want) ? 'feira-accept' : 'feira-decline', { offer: offer.id });
        }
        if (room.index === 0 && room.feira.nextOffer === 0) {
          const botStock = view(room, bot).feira.mine.stock;
          const good = Object.keys(botStock).find(key => botStock[key]);
          return play(bot, 'feira-offer', { to: human.id, give: { good, quantity: 1 }, want: { good: 'coins', quantity: 2 } });
        }
        return false;
      }
      if (pending) return play(active, 'feira-decline', { offer: pending.id });
      const order = snapshot.mine.orders[0];
      if (order && snapshot.actions) {
        const needed = Object.entries(order.needs).find(([good, count]) => snapshot.mine.stock[good] < count);
        if (!needed) return play(active, 'feira-deliver', { order: order.id });
        const stall = snapshot.stalls.find(item => item.id === needed[0]);
        if (stall.stock > 0 && snapshot.mine.coins >= stall.buy) return play(active, 'feira-buy', { good: stall.id });
      }
      return play(active, 'feira-end');
    }
    case 'ops-active': {
      const player = room.players.slice(1).find(member => !room.ops.chat.some(line => line.player === member.id && line.step === room.index + 1));
      if (!player) return false;
      return play(player, 'ops-talk', { text: view(room, player).ops.clues.join(' ') });
    }
    case 'distort-turn': {
      const bots = room.players.slice(1);
      const player = bots.find(member => !view(room, member).distort.submitted);
      if (!player) return false;
      const state = view(room, player).distort;
      const sketches = [
        '1170207050205020502090909070207020.119070b0b0d0709070.11a090a0b0c0b0c090',
        '1120908050e0902090.11209020d0e0d0e090.1170d070a090a090d0',
        '3160409070a0a080c050a0407040406040.3170a0b0a0c0c0',
      ];
      const captions = ['Uma casa com telhado e porta', 'Um peixe indo para a esquerda', 'Um foguete meio torto'];
      const value = room.index % 2 ? sketches[bots.indexOf(player)] : room.index ? captions[bots.indexOf(player)] : state.suggestion;
      return play(player, 'distort-submit', { value });
    }
    case 'note-questions': {
      const author = bots.find(member => round.holder ? member.id === round.asker : !round.questions.has(member.id));
      return author && play(author, 'note-question', { question: 'Um doce de aniversário' });
    }
    case 'clues': {
      if (room.game === 'nota-secreta' && round.questions) {
        const author = bots.find(member => round.holder ? member.id === round.holder : !round.clues.has(member.id));
        if (!author) return false;
        const question = (round.questions.get(human.id) ?? '').toLowerCase();
        const examples = [
          [/ps2|videogame|jogo/, 'Gran Turismo 4'], [/vasco/, 'Juninho Pernambucano'],
          [/gamer|computador/, 'Um controle sem fio'], [/doce|sobremesa/, 'Brigadeiro'],
          [/salgado|comida/, 'Pão de queijo quentinho'], [/filme/, 'O Auto da Compadecida'],
          [/animal/, 'Capivara'], [/anime/, 'Fullmetal Alchemist'],
        ];
        const peerClue = examples.find(([pattern]) => pattern.test(question))?.[1] ?? 'Uma escolha popular entre amigos';
        return play(author, 'clue', { clue: 'Coxinha quentinha', peerClue });
      }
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

const lessonGear = atlasCards.find(card => card.name === 'Estandarte de Desafio');
const lessonSecondLeader = atlasCards.find(card => card.name === 'Ramalho');
const lessonGuardians = ['Lumináutilo', 'Ferravento', 'Nebulince']
  .map(name => atlasCards.find(card => card.name === name).id);
const atlasExpansionActions = [
  ['atlas-play-all'], ['atlas-buy', { slot: 0, card: lessonGear.id }], ['atlas-rotate'], ['atlas-end'],
  ['atlas-play', { card: lessonGear.id }], ['atlas-play-all'], ['atlas-move', { to: 20 }], ['atlas-move', { to: 21 }],
  ['atlas-hunt'], ['atlas-move', { to: 20 }], ['atlas-duel'],
];

function startAtlasExpansionLesson(room, human, bot) {
  room.practice.step = 0;
  const match = room.atlas;
  match.limit = 3;
  match.fixedWeather = 0;
  match.timing = { label: 'Treino guiado', seconds: 30 * 60 };
  match.until = Date.now() + match.timing.seconds * 1000;
  if (match.active === bot.id) practiceDo(room, bot, 'atlas-end');
  const member = match.members[human.id];
  const rival = match.members[bot.id];
  Object.assign(member, { place: 4, visits: [0, 4] });
  Object.assign(rival, { place: 20, visits: [0, 20], lead: lessonRival.id });
  match.wild[21] = { card: lessonGuardians[atlasCards[member.lead].era] };
  match.gearMarket[0] = lessonGear.id;
  match.market[0] = lessonSecondLeader.id;
  setLessonHand(member, [1, 1, 1, 3, 0]);
}

function actAtlasExpansionLesson(room, human, data) {
  const bot = room.players[1];
  if (room.phase === 'atlas-starter') {
    act(room, human, data);
    startAtlasExpansionLesson(room, human, bot);
    return;
  }
  const [action, details = {}] = room.practice.atlasStarterLesson && room.practice.step === 2
    ? ['atlas-recruit', { slot: 0, card: lessonSecondLeader.id }]
    : atlasExpansionActions[room.practice.step];
  requireGame(data.action === action && Object.entries(details).every(([key, value]) => data[key] === value) &&
    (action !== 'atlas-duel' || data.target === bot.id), 'Siga a ação destacada para avançar no treino.');
  act(room, human, data);
  if (action === 'atlas-end') {
    practiceDo(room, bot, 'atlas-end');
    const member = room.atlas.members[human.id];
    setLessonHand(member, [lessonGear.id, 2, 2, 0, 0]);
  }
  room.practice.step++;
  room.practice.done = room.practice.step === atlasExpansionActions.length;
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

const atlasRelicSteps = [
  ['atlas-play-all'], ['atlas-move', 11], ['atlas-move', 12], ['atlas-duel', 2], ['atlas-relic-take'],
  ['atlas-move', 11], ['atlas-relic-pass', 1], ['atlas-end'],
  ['atlas-play-all'], ['atlas-move', 6], ['atlas-duel', 3], ['atlas-end'],
];

function atlasRelicLessonHand(member, combat = false) {
  setLessonHand(member, combat ? [0, 0, 2, 2, 1] : [0, 0, 1, 1, 1]);
}

function atlasRelicLessonBots(room, human, phase) {
  const match = room.atlas;
  const [, ally, carrier, interceptor] = room.players;
  while (match.active && match.active !== human.id) {
    const bot = room.players.find(member => member.id === match.active);
    const piece = match.members[bot.id];
    if (bot === carrier && phase === 'setup' && !match.relic.carrier) {
      atlasRelicLessonHand(piece);
      practiceDo(room, bot, 'atlas-relic-take');
      practiceDo(room, bot, 'atlas-play-all');
      practiceDo(room, bot, 'atlas-move', { to: 12 });
    } else if (bot === ally && phase !== 'setup') {
      atlasRelicLessonHand(piece);
      practiceDo(room, bot, 'atlas-play-all');
      for (const to of (phase === 'threat' ? [6] : [5, 0])) practiceDo(room, bot, 'atlas-move', { to });
      if (room.phase === 'finished') return;
    } else if (bot === interceptor && phase === 'threat') {
      setLessonHand(piece, [0, 0, lessonCreature.id, 1, 1]);
      practiceDo(room, bot, 'atlas-play-all');
      practiceDo(room, bot, 'atlas-move', { to: 6 });
      practiceDo(room, bot, 'atlas-duel', { target: ally.id });
    }
    practiceDo(room, bot, 'atlas-end');
  }
  if (room.phase === 'atlas-play') atlasRelicLessonHand(match.members[human.id], true);
}

function startAtlasRelicLesson(room, human) {
  room.practice.step = 0;
  const match = room.atlas;
  const [, ally, carrier, interceptor] = room.players;
  match.limit = 6;
  match.fixedWeather = 0;
  match.timing = { label: 'Treino da Relíquia', seconds: 30 * 60 };
  match.until = Date.now() + match.timing.seconds * 1000;
  Object.assign(match.members[human.id], { place: 16, visits: [0, 16] });
  Object.assign(match.members[ally.id], { place: 11, visits: [0, 11] });
  Object.assign(match.members[carrier.id], { place: 17, visits: [0, 17], life: 2 });
  Object.assign(match.members[interceptor.id], { place: 7, visits: [0, 7], life: 2 });
  match.members[interceptor.id].deck.push(lessonCreature.id);
  const sequence = [carrier.id, human.id, ally.id, interceptor.id];
  const activeIndex = sequence.indexOf(match.active);
  match.order = [...sequence.slice(activeIndex), ...sequence.slice(0, activeIndex)];
  if (match.active === human.id) practiceDo(room, human, 'atlas-end');
  atlasRelicLessonBots(room, human, 'setup');
}

function actAtlasRelicLesson(room, human, data) {
  const step = room.practice.step;
  const [action, value] = atlasRelicSteps[step];
  requireGame(data.action === action, 'Siga a ação destacada para avançar no treino.');
  if (action === 'atlas-move') requireGame(data.to === value, 'Mova para a casa destacada.');
  if (action === 'atlas-relic-pass' || action === 'atlas-duel') {
    requireGame(data.target === room.players[value].id, 'Escolha o jogador indicado na dica.');
  }
  act(room, human, data);
  if (action === 'atlas-end') atlasRelicLessonBots(room, human, step === 7 ? 'threat' : 'escape');
  room.practice.step++;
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

const cityBotAlibis = [
  'Eu fiquei na padaria contando as bandejas.',
  'Passei a noite tentando consertar o rádio.',
  'Eu estava no correio separando as cartas.',
  'Fiquei na oficina procurando uma chave que sumiu.',
  'Eu estava no mercado fechando o caixa.',
  'Fiquei em casa vendo a novela atrasada.',
  'Eu estava na praça recolhendo as cadeiras da festa.',
  'Passei a noite arrumando as caixas no depósito.',
  'Eu fiquei na portaria esperando a chuva passar.',
];

const cityBotName = player => player.name.replace(/ \(bot\)$/, '');

function cityBotNotes(room) {
  return room.practice.cityNotes ??= { statements: [], ballots: [], replies: 0 };
}

function cityBotSay(room, player, text) {
  practiceDo(room, player, 'city-talk', { text: text.slice(0, 180) });
}

function cityBotSuspects(room, human, bot) {
  const { city } = room;
  const notes = cityBotNotes(room);
  const snapshot = view(room, bot).city;
  const mafia = snapshot.mafia.includes(bot.id);
  const previousBallot = notes.ballots.at(-1);
  const lastVote = city.log.find(event => event.kind === 'vote');
  const lastNight = city.log.find(event => event.kind === 'night');
  const botIndex = room.players.indexOf(bot);
  const candidates = room.players.filter(player => city.alive.includes(player.id) && player !== bot &&
    !snapshot.mafia.includes(player.id));
  return candidates.map(player => {
    const lastClaim = notes.statements.findLast(claim => claim.author === player.id && claim.day < city.day);
    const accusation = notes.statements.findLast(claim => claim.author === player.id && claim.day === city.day);
    const reported = snapshot.reports.find(report => report.target === player.id);
    const recent = notes.statements.filter(claim => claim.day === city.day && claim.target === player.id && claim.author !== bot.id);
    const voters = [...new Set(recent.map(claim => claim.author))].length;
    let score = ((room.players.indexOf(player) * 11 + botIndex * 7 + city.day * 3) % 13) / 10;
    let reason;
    const consider = (points, text) => {
      score += points;
      if (points > 0 && (!reason || points > reason.points)) reason = { points, text };
    };
    if (lastVote?.tally?.[player.id]) consider(Math.min(1.4, lastVote.tally[player.id] * .4), 'recebeu votos ontem');
    if (previousBallot?.votes[bot.id] === player.id) consider(.65, 'foi meu voto ontem');
    if (lastVote?.eliminated && lastClaim?.target === lastVote.eliminated) {
      const expelled = snapshot.roster[lastVote.eliminated];
      if (expelled === 'Máfia') consider(-2.6, '');
      else if (expelled === 'Morador' || expelled === 'Médico' || expelled === 'Detetive' || expelled === 'Cupido' || expelled === 'Bruxa') {
        consider(2.1, 'defendeu a eliminação de alguém da cidade ontem');
      }
    }
    if (lastNight?.eliminated && notes.statements.some(claim => claim.author === lastNight.eliminated &&
      claim.target === player.id && claim.day === city.day - 1)) {
      consider(1.8, 'foi citado por quem saiu durante a noite');
    }
    if (accusation?.target === bot.id) consider(mafia ? 1.7 : .25, 'levantou suspeita sobre mim');
    if (voters) consider(Math.min(2.7, voters * (mafia ? 1.1 : .8)), 'teve o nome levantado na discussão');
    if (reported) consider(reported.mafia ? 9 : -8, 'é minha principal suspeita depois do que apurei');
    if (player === human && city.day === 1 && !accusation && !reported?.mafia) score -= 1.2;
    return { player, score, reason: reason?.text };
  }).sort((a, b) => b.score - a.score);
}

function cityBotAccuse(room, bot, target, text) {
  cityBotNotes(room).statements.push({ author: bot.id, target: target.player.id, day: room.city.day });
  cityBotSay(room, bot, text);
}

function cityBotDefend(room, bot, accuser) {
  const snapshot = view(room, bot).city;
  const previous = cityBotNotes(room).ballots.at(-1);
  const previousTarget = room.players.find(player => player.id === previous?.votes[bot.id]);
  if (snapshot.roleId === 'mafia' || (!previousTarget && (room.players.indexOf(bot) + snapshot.day) % 2 === 0)) {
    const alibi = cityBotAlibis[(room.players.indexOf(bot) + snapshot.day) % cityBotAlibis.length];
    cityBotSay(room, bot, cityBotName(accuser) + ', ' + alibi + ' Sei que é só a minha palavra. Qual é sua suspeita concreta?');
  } else if (previousTarget) {
    cityBotSay(room, bot, 'Ontem eu votei em ' + cityBotName(previousTarget) + '. Posso ter errado, mas quero comparar aquele voto com o que vimos hoje.');
  } else {
    cityBotSay(room, bot, cityBotName(accuser) + ', entendo a desconfiança. O que pesa mais para você: a votação ou o que foi dito aqui?');
  }
}

function cityPracticeDiscuss(room, human) {
  const { city } = room;
  const notes = cityBotNotes(room);
  notes.replies = 0;
  const bots = room.players.slice(1).filter(player => city.alive.includes(player.id));
  if (!bots.length) return;
  const recent = city.log[0];
  const opener = bots[(city.day - 1) % bots.length];
  const lost = room.players.find(player => player.id === recent?.eliminated);
  cityBotSay(room, opener, lost
    ? cityBotName(lost) + ' saiu à noite. Alguém lembra quem essa pessoa colocou sob suspeita?'
    : 'Ninguém saiu esta noite. Pode ter havido proteção ou a máfia pode ter dividido o voto.');
  const previous = notes.ballots.at(-1);
  const speakers = [opener, ...bots.filter(player => player !== opener)].slice(0, 4);
  for (const [index, speaker] of speakers.entries()) {
    const suspects = cityBotSuspects(room, human, speaker);
    const target = suspects[index === 2 && suspects.length > 1 ? 1 : 0];
    if (!target) continue;
    const name = cityBotName(target.player);
    const oldTarget = room.players.find(player => player.id === previous?.votes[speaker.id]);
    const argument = target.reason?.startsWith('é minha') ? name + ' ' + target.reason + '.'
      : target.reason ? 'Eu desconfio de ' + name + ': ' + target.reason + '.'
      : index % 2 ? 'Quero ouvir ' + name + ' antes de decidir meu voto.' : 'Por enquanto, minha suspeita é ' + name + '. Ainda quero ouvir a defesa.';
    const shift = oldTarget && oldTarget !== target.player
      ? 'Ontem votei em ' + cityBotName(oldTarget) + ', mas hoje estou revendo isso. ' : '';
    cityBotAccuse(room, speaker, target, shift + argument);
    if (index === 0 && target.player !== human) cityBotDefend(room, target.player, speaker);
  }
  const lastSpeaker = bots[(city.day + 1) % bots.length];
  if (!city.chat.some(line => line.day === city.day && line.id === lastSpeaker.id &&
    cityBotAlibis.some(alibi => line.text.includes(alibi)))) {
    const alibi = cityBotAlibis[(room.players.indexOf(lastSpeaker) + city.day) % cityBotAlibis.length];
    cityBotSay(room, lastSpeaker, alibi + ' Isso é só a minha versão. Prefiro comparar os votos e as falas.');
  }
}

function cityRespondToPlayer(room, human, text) {
  const notes = cityBotNotes(room);
  const words = value => (value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(' ');
  const message = words(text);
  const bots = room.players.slice(1).filter(player => room.city.alive.includes(player.id));
  const named = bots.find(player => (' ' + message + ' ').includes(' ' + words(cityBotName(player)) + ' '));
  const accusation = named && /\b(suspeit\w*|mafia|culpad\w*|vot\w*|desconfi\w*)\b/.test(message) &&
    !/\b(nao suspeito|nao e da mafia|inocente|confio em|nao vou votar)\b/.test(message);
  if (notes.replies >= 3 || !bots.length) return;
  notes.replies++;
  if (accusation) {
    notes.statements = notes.statements.filter(claim => claim.author !== human.id || claim.day !== room.city.day);
    notes.statements.push({ author: human.id, target: named.id, day: room.city.day });
    cityBotDefend(room, named, human);
    const witnesses = bots.filter(player => player !== named);
    const witness = witnesses[(room.city.day + notes.replies) % witnesses.length];
    const target = witness && cityBotSuspects(room, human, witness)[0];
    if (target?.player === named) {
      cityBotAccuse(room, witness, target, 'Também estou olhando para ' + cityBotName(named) + '. Quero pesar essa defesa antes de fechar meu voto.');
    } else if (witness && target) {
      cityBotAccuse(room, witness, target, 'Ouvi a acusação. Ainda quero comparar com o caso de ' + cityBotName(target.player) + ' antes de mudar meu voto.');
    }
  } else {
    const witness = bots[(room.city.day + notes.replies) % bots.length];
    cityBotSay(room, witness, named
      ? 'Ouvi o que você disse sobre ' + cityBotName(named) + '. Qual voto ou fala da rodada ajuda a explicar sua leitura?'
      : 'Entendi. Se tiver uma suspeita, diga o nome e o que aconteceu para a gente comparar com as outras versões.');
  }
}

function cityPracticeVote(room, human) {
  const { city } = room;
  const bots = room.players.slice(1).filter(player => city.alive.includes(player.id));
  const notes = cityBotNotes(room);
  const votes = { ...city.votes };
  const day = city.day;
  // Cada bot decide sem consultar o voto secreto da pessoa nem os votos dos outros bots.
  for (const bot of bots) {
    if (room.phase !== 'city-vote') break;
    const [first, second] = cityBotSuspects(room, human, bot);
    const cautious = room.players.indexOf(bot) % 4 === 0;
    const target = first && (!cautious || first.score > 1.3 || !second || first.score - second.score > .6)
      ? first.player.id : 'abstain';
    votes[bot.id] = target;
    practiceDo(room, bot, 'city-vote', { target });
  }
  notes.ballots.push({ day, votes });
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
  if (data.action === 'city-talk') cityRespondToPlayer(room, human, data.text);
  if (phase === 'city-vote') cityPracticeVote(room, human);
}


const alibiPracticeHints = [
  'Resuma cada depoimento em três campos: pessoa, local e horário. Assim fica mais fácil comparar versões e documentos.',
  'Antes de confiar num bilhete ou numa foto, confira a origem, a data e o contexto. Quem fez o registro e o que ele realmente mostra?',
  'Leia duas pistas lado a lado. Pergunte o que cada uma confirma sozinha e qual conclusão só aparece quando você junta as duas.',
  'Teste sua hipótese contra os outros depoimentos. Uma pista que apenas parece suspeita vale menos que um registro que contradiz uma afirmação específica.',
  'Antes do veredito, tente explicar a contradição em voz alta. Se faltar um elo entre o depoimento e as evidências, consulte mais uma sala.',
];

function alibiPracticePartner(room, human) {
  const team = view(room, human).alibi.team;
  return room.players.find(player => player !== human && view(room, player).alibi.team === team);
}

function alibiWords(text) {
  return (text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(' ');
}

function alibiMentions(text, label) {
  return (' ' + text + ' ').includes(' ' + alibiWords(label) + ' ');
}

function alibiSource(clue) {
  const text = alibiWords(clue.title + ' ' + clue.text);
  if (/\b(anonim\w*|reenviad\w*|improvisad\w*|sem assinatura|sem carimbo|nao informa|nao confirma|nao indica)\b/.test(text)) return 'uncertain';
  if (/\b(gravacao|transmissao|video|filmagem|registro|recibo|s[uú]mula|protocolo|canhoto)\b/.test(text)) return 'record';
  return 'document';
}

function alibiCorroborated(clues, name, statement) {
  const time = statement.match(/\b\d{1,2}h\d{2}\b/)?.[0];
  if (!time) return false;
  return clues.some(clue => {
    const text = alibiWords(clue.text);
    const span = text.match(/\b(?:das|entre|de) (\d{1,2}h\d{2}) (?:as|e|a) (\d{1,2}h\d{2})\b/);
    const minutes = value => { const [hours, mins] = value.split('h').map(Number); return hours * 60 + mins; };
    const within = span && /\b(continua|continuo|transmissao)\b/.test(text) &&
      minutes(span[1]) <= minutes(time) && minutes(time) <= minutes(span[2]);
    return alibiSource(clue) === 'record' && alibiMentions(text, name) && (alibiMentions(text, time) || within) &&
      !/\b(adiantad\w*|atrasad\w*|so a data|horario local|relogio da camera)\b/.test(text);
  });
}

// O parceiro recebe somente o dossiê que a equipe já pode ler.
function alibiDiscussClue(snapshot, clue, memory) {
  if (snapshot.clues.length === 1) {
    return 'Anote o que cada pessoa diz que fazia na hora do sumiço. Depois compare essas versões com os registros do mapa.';
  }
  const source = alibiSource(clue);
  const clearance = snapshot.suspects.find(([name, statement]) => alibiCorroborated([clue], name, statement));
  const previous = snapshot.suspects[memory.focus];
  if (previous && clearance?.[0] === previous[0]) {
    const replacement = snapshot.suspects.findIndex(([name, statement]) =>
      name !== previous[0] && !alibiCorroborated(snapshot.clues, name, statement));
    memory.focus = replacement < 0 ? null : replacement;
    return replacement < 0
      ? previous[0] + ' perdeu força como suspeita. Vou conferir os horários de novo antes de defender outra hipótese.'
      : previous[0] + ' perdeu força como suspeita. Agora eu investigaria ' + snapshot.suspects[replacement][0] + ', como hipótese, enquanto comparamos os outros relatos.';
  }
  if (memory.focus === null && snapshot.clues.length === 2) {
    const focus = snapshot.suspects.findIndex(([name, statement]) => !alibiCorroborated(snapshot.clues, name, statement));
    if (focus >= 0) {
      memory.focus = focus;
      return 'Podemos começar testando o relato de ' + snapshot.suspects[focus][0] + '. Ainda é só uma hipótese. O que essa pista confirma de fato?';
    }
  }
  if (source === 'uncertain') return 'Eu deixaria “' + clue.title + '” em aberto. Vale conferir quem registrou isso e se outro documento confirma a mesma versão.';
  if (source === 'record') return 'Em “' + clue.title + '”, confira quem aparece, em qual local e em que horário. Veja se os três dados batem com algum depoimento.';
  return 'Leia “' + clue.title + '” junto de outra pista. Uma pode estabelecer o que ocorreu enquanto a outra esclarece o horário, o local ou a pessoa.';
}

function alibiReply(snapshot, note, memory) {
  const text = alibiWords(note);
  const candidate = snapshot.suspects.findIndex(([name]) => alibiMentions(text, name));
  const clue = snapshot.clues.find(item => alibiMentions(text, item.title) || alibiMentions(text, item.room));
  if (candidate !== -1) {
    const [name, statement] = snapshot.suspects[candidate];
    const corroborated = alibiCorroborated(snapshot.clues, name, statement);
    if (corroborated) return 'Há um registro que parece sustentar parte do relato de ' + name + '. Ele confirma a presença no lugar certo, ou apenas repete o horário?';
    const prior = snapshot.suspects[memory.focus]?.[0];
    if (/\b(suspeit\w*|menti\w*|desconfi\w*|culpad\w*)\b/.test(text) && !/\b(nao suspeito|nao desconfio|nao mentiu|inocente)\b/.test(text)) {
      memory.focus = candidate;
      const opening = prior && prior !== name ? 'Eu olhava para ' + prior + ', mas vamos testar a hipótese sobre ' + name + '.' : 'Vamos testar o relato de ' + name + '.';
      return opening + ' Qual afirmação conseguimos verificar com uma pista que já temos?';
    }
    return 'Sobre ' + name + ', qual parte do depoimento você quer conferir primeiro: a pessoa, o lugar ou o horário?';
  }
  if (clue) return alibiSource(clue) === 'uncertain'
    ? 'Também olhei “' + clue.title + '”. Que outro registro encontrado ajuda a confirmar ou contestar essa versão?'
    : 'Em “' + clue.title + '”, separe o que o documento registra do que ainda estamos supondo. Qual relato você quer comparar com ele?';
  if (/\b(hora\w*|relogio|minuto\w*|data\w*)\b/.test(text)) return 'Vamos conferir se os horários usam o mesmo relógio e se as datas coincidem. Um registro do ensaio não prova onde alguém estava no dia do sumiço.';
  return 'Diga o nome de uma pessoa ou de uma pista que já encontramos. Assim podemos testar uma hipótese de cada vez.';
}

function alibiBotReview(room, teammate, snapshot, link) {
  const [name, statement] = snapshot.suspects[link.suspect];
  const source = snapshot.clues.find(clue => clue.id === link.clue);
  const other = snapshot.clues.find(clue => clue.id !== link.clue && alibiCorroborated([clue], name, statement));
  const text = other ? 'Reveja esta marcação: surgiu um registro que sustenta parte do depoimento. Compare local, horário e origem.'
    : alibiSource(source) === 'uncertain' ? 'Esta fonte precisa de confirmação antes de tratarmos o conflito como prova.'
    : 'Compare a afirmação exata do depoimento com o que a pista registra. Falta algum elo entre as duas?';
  if (link.review?.text !== text) practiceDo(room, teammate, 'alibi-board-review', { entry: link.id, text });
}

function alibiBotBoard(room, teammate, snapshot, clue) {
  const source = alibiSource(clue);
  const words = alibiWords(clue.text);
  for (const [suspect, [name, statement]] of snapshot.suspects.entries()) {
    if (!alibiMentions(words, name) || snapshot.board.links.some(link => link.suspect === suspect && link.clue === clue.id)) continue;
    const support = alibiCorroborated([clue], name, statement);
    practiceDo(room, teammate, 'alibi-link', {
      suspect, clue: clue.id, relation: support ? 'supports' : 'question',
      text: support ? 'Registro compatível com parte do relato. Confira o local também.'
        : 'A pista menciona esta pessoa. Ainda vale verificar o contexto.',
    });
  }
  const times = [...new Set(Array.from(clue.text.matchAll(/\b([01]?\d|2[0-3])h([0-5]\d)\b/g), match =>
    match[1].padStart(2, '0') + ':' + match[2]))];
  for (const time of times.slice(0, Math.min(2, 30 - snapshot.board.timeline.length))) {
    if (snapshot.board.timeline.some(event => event.time === time && event.clue === clue.id)) continue;
    practiceDo(room, teammate, 'alibi-event', {
      time, clue: clue.id,
      text: source === 'uncertain' ? 'Horário citado em ' + clue.title + ' · a verificar'
        : 'Horário registrado em ' + clue.title + ' · confira a referência',
    });
  }
  for (const link of snapshot.board.links) if (link.relation === 'contradicts') alibiBotReview(room, teammate, snapshot, link);
}

export function actPractice(room, human, data) {
  const state = view(room, human);
  requireGame(!room.practice.done && !practiceFinished(room, state), 'Este treino terminou. Inicie outro para jogar de novo.');
  if (room.game === 'mesa-dos-oito-naipes') return actEightPractice(room, human, data, act, requireGame);
  requireGame(data.action !== 'next' && data.action !== 'reset', 'Inicie outro treino para jogar de novo.');
  if (room.game === 'arquivo-de-alibis' && data.action === 'alibi-hint') {
    const text = alibiPracticeHints[room.practice.alibiHints];
    requireGame(text, 'Você já recebeu todas as dicas do parceiro.');
    practiceDo(room, alibiPracticePartner(room, human), 'alibi-note', { text });
    room.practice.alibiHints++;
    return;
  }
  if (room.game === 'cidade-dorme') return actCityPractice(room, human, data);
  if (room.game === 'atlas-dos-vinculos') {
    if (room.practice.atlasFree) {
      act(room, human, data);
      advanceAtlasFreeBots(room, human);
      return;
    }
    if (room.atlas.relic) return actAtlasRelicLesson(room, human, data);
    return room.practice.atlasExpanded ? actAtlasExpansionLesson(room, human, data) : actAtlasLesson(room, human, data);
  }
  if (room.game === 'expedicao-ao-arquivo') return actArchiveLesson(room, human, data);
  act(room, human, data);
  if (room.game === 'arquivo-de-alibis' && data.action === 'alibi-link' && data.relation === 'contradicts') {
    const snapshot = view(room, human).alibi;
    const link = snapshot.board.links.find(item => item.clue === data.clue && item.suspect === data.suspect);
    alibiBotReview(room, alibiPracticePartner(room, human), snapshot, link);
  }
  if (room.game === 'arquivo-de-alibis' && data.action === 'alibi-note') {
    const memory = room.practice.alibiDiscussion ??= { seen: [], focus: null };
    const snapshot = view(room, human).alibi;
    practiceDo(room, alibiPracticePartner(room, human), 'alibi-note', { text: alibiReply(snapshot, data.text, memory) });
  }
  advancePractice(room, human);
}

function practiceFinished(room, state) {
  return room.practice.done || ['result', 'finished'].includes(state.phase);
}

export function viewPractice(room, human) {
  const state = view(room, human);
  return { ...state, practice: { done: Boolean(practiceFinished(room, state)), step: room.practice.step, cityCycles: room.practice.cityCycles, atlasFree: room.practice.atlasFree,
    atlasStarterLesson: room.practice.atlasStarterLesson,
    eight: room.game === 'mesa-dos-oito-naipes' ? eightPracticeView(room) : undefined,
    alibiHintsLeft: room.practice.alibiHints === undefined ? undefined : alibiPracticeHints.length - room.practice.alibiHints } };
}
