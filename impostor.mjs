import { answerLabels, knownAnswerAliases, knownAnswerKeys, matchSpelledAnswer } from './auction-spelling.mjs';
import { activeThemes, drawThemedCard, setGameThemes } from './theme-selection.mjs';
import { addThemedCards, themedSpy } from './thematic-decks.mjs';

const spyDeck = addThemedCards({
  'Futebol brasileiro': [
    'Flamengo', 'Corinthians', 'Palmeiras', 'Vasco da Gama|Vasco', 'Maracanã', 'Vila Belmiro',
    'Mineirão', 'Brasileirão|Campeonato Brasileiro', 'Copa do Brasil', 'Fla-Flu|Flaflu', 'Grêmio', 'Bahia',
  ],
  'Jogadores de futebol': [
    'Pelé', 'Marta', 'Neymar', 'Lionel Messi|Messi', 'Cristiano Ronaldo|CR7', 'Romário',
    'Ronaldinho Gaúcho|Ronaldinho|R10', 'Ronaldo Fenômeno|Ronaldo|R9', 'Diego Maradona|Maradona', 'Formiga',
    'Kylian Mbappé|Mbappé', 'Vinícius Júnior|Vini Jr|Vinícius Jr',
  ],
  'Filmes e séries': [
    'Titanic', 'Jurassic Park|Parque dos Dinossauros', 'De Volta para o Futuro|Back to the Future',
    'O Rei Leão|Rei Leão|The Lion King', 'Matrix|The Matrix', 'Shrek',
    'Stranger Things', 'Friends', 'Breaking Bad', 'The Office', 'Round 6|Round Six|Squid Game', 'Chaves|El Chavo',
  ],
  'Jogos e cultura geek': [
    'Minecraft', 'Pokémon GO', 'Fortnite', 'Tetris', 'Super Mario Bros.|Super Mario Bros', 'Sonic',
    'The Legend of Zelda|Zelda', 'Pac-Man|Pacman', 'Portal', 'Among Us', 'League of Legends|LoL', 'Stardew Valley',
  ],
  'Comidas e bebidas': [
    'Brigadeiro', 'Pão de queijo', 'Pizza', 'Feijoada', 'Açaí', 'Tapioca',
    'Pastel', 'Sorvete', 'Coxinha', 'Café', 'Churros', 'Pipoca',
  ],
  'Animais': [
    'Capivara', 'Pinguim', 'Tucano', 'Camaleão', 'Polvo', 'Jacaré',
    'Tartaruga', 'Lontra', 'Golfinho', 'Girafa', 'Coruja', 'Ornitorrinco',
  ],
  'Lugares': [
    'Aeroporto', 'Praia', 'Biblioteca', 'Museu', 'Estádio', 'Feira livre',
    'Metrô', 'Restaurante', 'Aquário', 'Fazenda', 'Cinema', 'Parque de diversões',
  ],
  'Objetos e tecnologia': [
    'Guarda-chuva|Sombrinha', 'Bússola', 'Ampulheta', 'Mochila', 'Cadeado', 'Ventilador',
    'Espelho', 'Fone de ouvido', 'Televisão|TV', 'Videogame|Console', 'Celular|Smartphone', 'Máquina de escrever',
  ],
}, themedSpy);

const spyCategories = ['Misturar temas', ...Object.keys(spyDeck)];
const spyLengths = [4, 6, 8];
const spyWaves = 3;
const spyNames = new Map(Object.entries(spyDeck).map(([theme, cards]) => [theme,
  answerLabels(cards.map(card => {
    const [word, ...aliases] = card.split('|');
    return [word, ...aliases, ...knownAnswerAliases(theme, word)];
  }), spyKey),
]));

function spyKey(text) {
  return text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function spyCardLabel(card) {
  return card.split('|', 1)[0];
}

function startSpyRound(room, randomInt) {
  const categories = activeThemes(room, spyCategories);
  const pool = categories.flatMap(theme => spyDeck[theme].map(card => ({ theme, card })));
  let available = pool.filter(({ card }) => !room.used.has(card) && !room.spyCards.includes(card));
  if (!available.length) {
    for (const { card } of pool) room.used.delete(card);
    available = pool.filter(({ card }) => !room.spyCards.includes(card));
  }
  const { card, theme } = drawThemedCard(room, available, randomInt);
  room.used.add(card);
  room.spyCards.push(card);

  if (!room.spyPool.length) room.spyPool = room.players.map(player => player.id);
  const candidates = room.spyPool.length === room.players.length
    ? room.spyPool.filter(id => id !== room.lastSpy) : room.spyPool;
  const spy = candidates[randomInt(candidates.length)];
  room.spyPool = room.spyPool.filter(id => id !== spy);
  room.lastSpy = spy;
  room.round = { card, theme, spy, clues: new Map(), batches: [], votes: {} };
  room.phase = 'spy-clues';
}

function finishSpyRound(room, guess) {
  const round = room.round;
  const votes = Object.entries(round.votes).filter(([id]) => id !== round.spy);
  const counts = new Map();
  for (const [, target] of votes) counts.set(target, (counts.get(target) ?? 0) + 1);
  const spyVotes = counts.get(round.spy) ?? 0;
  const caught = spyVotes > 0 && [...counts].every(([id, count]) => id === round.spy || count < spyVotes);
  const answer = guess && matchSpelledAnswer(spyNames.get(round.theme), spyKey(guess), knownAnswerKeys(round.theme));
  const guessed = answer === spyCardLabel(round.card);
  for (const player of room.players) {
    if (player.id === round.spy) player.score += (caught ? 0 : 2) + (guessed ? 2 : 0);
    else if (caught && round.votes[player.id] === round.spy) player.score += 2;
  }
  Object.assign(round, { guess, caught, guessed });
  room.phase = 'result';
}

export function spyView(room, player) {
  const { round, phase } = room;
  const reveal = phase === 'result';
  const spy = round && round.spy === player.id;
  const seesCard = round && (reveal || !spy);
  return {
    categories: spyCategories, lengths: spyLengths, total: room.total,
    round: round && {
      isSpy: spy,
      spy: reveal ? round.spy : undefined,
      word: seesCard ? spyCardLabel(round.card) : undefined,
      theme: seesCard ? round.theme : undefined,
      wave: (round.batches?.length ?? 0) + (phase === 'spy-clues' ? 1 : 0),
      waveCount: spyWaves,
      batches: round.batches ?? [],
      clues: Array.from(round.clues, ([id, text]) => ({ id, text: phase !== 'spy-clues' || id === player.id ? text : undefined })),
      voted: Object.keys(round.votes).length,
      ownVote: round.votes[player.id],
      votes: reveal ? Object.fromEntries(Object.entries(round.votes).filter(([id]) => id !== round.spy)) : undefined,
      guess: reveal ? round.guess : undefined,
      caught: reveal ? round.caught : undefined,
      guessed: reveal ? round.guessed : undefined,
    },
  };
}

export function spyAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  const round = room.round;
  const current = data.number === room.index + 1;
  switch (data.action) {
    case 'start':
      requireGame(host && room.phase === 'lobby' && room.players.length >= 4, 'A sala precisa de pelo menos 4 jogadores.');
      requireGame(spyLengths.includes(data.total), 'Escolha a quantidade de rodadas.');
      setGameThemes(room, data, spyCategories, requireGame);
      room.total = data.total;
      room.spyCards = [];
      room.spyPool = [];
      startSpyRound(room, randomInt);
      break;
    case 'spy-clue': {
      requireGame(current && room.phase === 'spy-clues', 'A rodada já passou da etapa de dicas.');
      requireGame(data.wave === undefined || data.wave === (round.batches?.length ?? 0) + 1, 'Essa etapa de dicas já passou.');
      const clue = typeof data.clue === 'string' ? data.clue.trim() : '';
      requireGame(clue.length <= 40 && /\p{L}/u.test(clue) && /^[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*$/u.test(clue),
        'Escreva uma única palavra, sem espaços.');
      if (player.id !== round.spy) {
        requireGame(!round.card.split('|').some(word => spyKey(word) === spyKey(clue)), 'Escolha uma dica sem repetir a palavra secreta.');
      }
      round.batches ??= [];
      requireGame(!round.batches.some(batch => batch.some(([id, text]) => id === player.id && spyKey(text) === spyKey(clue))),
        'Dê uma dica diferente da anterior.');
      round.clues.set(player.id, clue);
      if (round.clues.size === room.players.length) {
        round.batches.push([...round.clues]);
        if (round.batches.length === spyWaves) room.phase = 'spy-vote';
        else round.clues.clear();
      }
      break;
    }
    case 'spy-vote':
      requireGame(current && room.phase === 'spy-vote' && !round.votes[player.id], 'Você já votou ou a votação acabou.');
      requireGame(data.target !== player.id && room.players.some(member => member.id === data.target), 'Vote em outra pessoa da sala.');
      round.votes[player.id] = data.target;
      if (Object.keys(round.votes).length === room.players.length) room.phase = 'spy-guess';
      break;
    case 'spy-guess': {
      requireGame(current && room.phase === 'spy-guess' && player.id === round.spy, 'Aguarde a jogada do impostor.');
      const guess = typeof data.clue === 'string' ? data.clue.trim() : '';
      requireGame(spyKey(guess) && guess.length <= 72, 'Digite seu palpite de até 72 caracteres.');
      finishSpyRound(room, guess);
      break;
    }
    case 'spy-skip':
      requireGame(current && room.phase === 'spy-guess' && player.id === round.spy, 'Só o impostor pode passar o palpite.');
      finishSpyRound(room);
      break;
    case 'next':
      requireGame(host && current && room.phase === 'result', 'A rodada ainda não pode avançar.');
      if (room.index + 1 === room.total) {
        room.phase = 'finished';
        room.round = null;
      } else {
        room.index++;
        startSpyRound(room, randomInt);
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
