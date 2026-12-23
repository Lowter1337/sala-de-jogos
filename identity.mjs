import { extraIdentityAliases, extraIdentityDeck } from './identity-expansion.mjs';
import { artworkUrl, identityArtwork, themeArtwork } from './artwork.mjs';

const identityDeck = {
  'Animais': [
    'Capivara', 'Lontra', 'Pinguim', 'Ornitorrinco', 'Girafa', 'Cavalo-marinho',
    'Quati', 'Tucano', 'Camaleão', 'Tamanduá', 'Coruja', 'Jacaré',
  ],
  'Comidas': [
    'Pão de queijo', 'Brigadeiro', 'Açaí', 'Tapioca', 'Pastel', 'Feijoada',
    'Pudim', 'Churros', 'Pipoca', 'Esfiha', 'Coxinha', 'Paçoca',
  ],
  'Profissões': [
    'Bombeiro', 'Dentista', 'Astronauta', 'Jardineiro', 'Cozinheiro', 'Fotógrafo',
    'Capitão de navio', 'Dublador', 'Maquinista', 'Bibliotecário', 'Carteiro', 'Padeiro',
  ],
  'Objetos': [
    'Guarda-chuva', 'Ampulheta', 'Binóculo', 'Microfone', 'Bússola', 'Mochila',
    'Abajur', 'Ventilador', 'Cadeado', 'Espelho', 'Grampeador', 'Prancha de surfe',
  ],
  'Personagens': [
    'Shrek', 'Asterix', 'Link', 'Bob Esponja', 'Homem-Aranha', 'Mulher-Maravilha',
    'Darth Vader', 'Scooby-Doo', 'Harry Potter', 'Tintim', 'Mario', 'Princesa Leia',
  ],
  'Esportes': [
    'Basquete', 'Badminton', 'Tênis de mesa', 'Judô', 'Surfe', 'Curling',
    'Esgrima', 'Vôlei de praia', 'Futebol', 'Ginástica artística', 'Remo', 'Handebol',
  ],
  ...extraIdentityDeck,
};
const identityAliases = {
  'Bombeiro': ['Bombeira'],
  'Jardineiro': ['Jardineira'],
  'Cozinheiro': ['Cozinheira', 'Chef de cozinha'],
  'Fotógrafo': ['Fotógrafa'],
  'Capitão de navio': ['Capitã de navio', 'Capitão do navio'],
  'Dublador': ['Dubladora'],
  'Bibliotecário': ['Bibliotecária'],
  'Carteiro': ['Carteira'],
  'Padeiro': ['Padeira'],
  'Prancha de surfe': ['Prancha de surf'],
  'Surfe': ['Surf'],
  'Tênis de mesa': ['Pingue-pongue', 'Ping pong'],
  'Homem-Aranha': ['Spider-Man', 'Peter Parker'],
  'Mulher-Maravilha': ['Wonder Woman', 'Diana Prince'],
  'Darth Vader': ['Anakin Skywalker'],
  'Princesa Leia': ['Leia', 'Leia Organa'],
  'Mario': ['Super Mario'],
  'Tintim': ['Tintin'],
  ...extraIdentityAliases,
};
const identityCategories = Object.keys(identityDeck);
const identityAnswers = ['sim', 'nao', 'nao-sei'];

function identityKey(text) {
  return text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '')
    .trim().replace(/^(o|a|um|uma)\s+/, '').replace(/[^\p{L}\p{N}]/gu, '');
}

const guessImages = new Map(Object.entries(identityArtwork).flatMap(([name, id]) =>
  [name, ...(identityAliases[name] ?? [])].map(label => [identityKey(label), artworkUrl(id)])));

function startIdentityRound(room, randomInt) {
  const categories = room.categories ?? (identityCategories.includes(room.category) ? [room.category] : identityCategories);
  const deck = categories.flatMap(theme => identityDeck[theme].map(secret => ({ theme, secret })));
  let available = deck.filter(card => !room.used.has(card.secret));
  if (!available.length) {
    for (const card of deck) room.used.delete(card.secret);
    available = deck.filter(card => card.secret !== room.round?.secret);
  }
  const card = available[randomInt(available.length)];
  room.used.add(card.secret);
  room.round = { ...card, guesser: room.players[room.index % room.players.length].id, questions: [], guesses: [], hints: [] };
  room.phase = 'identity';
}

function finishIdentityRound(room, player, matched) {
  room.round.matched = matched;
  room.round.points = matched ? Math.max(1, 4 - room.round.guesses.length) : 0;
  player.score += room.round.points;
  room.phase = 'result';
}

export function identityView(room, player) {
  const { phase, round } = room;
  const showCard = round && (phase === 'result' || round.guesser !== player.id);
  const exactArt = showCard && identityArtwork[round.secret];
  return {
    categories: identityCategories,
    round: round && {
      theme: round.theme,
      guesser: round.guesser,
      secret: showCard ? round.secret : undefined,
      artwork: showCard ? { url: artworkUrl(exactArt ?? themeArtwork[round.theme]), exact: Boolean(exactArt) } : undefined,
      points: round.points,
      matched: round.matched,
      guesses: round.guesses,
      guessImages: round.guesses.map(guess => guessImages.get(identityKey(guess)) ?? null),
      hints: round.hints ?? [],
      questions: round.questions.map(({ text, reply, votes }) => ({
        text, reply, received: Object.keys(votes).length, ownAnswer: votes[player.id],
      })),
    },
  };
}

export function identityAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  const { round } = room;
  const current = data.number === room.index + 1;
  const playing = current && room.phase === 'identity';
  const guessing = playing && player.id === round.guesser;
  const question = round?.questions.at(-1);
  switch (data.action) {
    case 'start': {
      requireGame(host && room.phase === 'lobby' && room.players.length >= 2, 'A sala precisa de pelo menos 2 jogadores.');
      const categories = Array.isArray(data.categories) ? data.categories
        : data.category === 'Misturar temas' ? identityCategories : [data.category];
      requireGame(categories.length && categories.length <= identityCategories.length &&
        categories.every(category => identityCategories.includes(category)), 'Escolha pelo menos um tema.');
      room.categories = [...new Set(categories)];
      startIdentityRound(room, randomInt);
      break;
    }
    case 'ask': {
      requireGame(guessing && (!question || question.reply),
        'Aguarde a resposta do grupo ou mande um palpite.');
      const text = typeof data.clue === 'string' ? data.clue.trim() : '';
      requireGame(text.length && text.length <= 160, 'Escreva uma pergunta de até 160 caracteres.');
      round.questions.push({ text, votes: {} });
      break;
    }
    case 'answer': {
      requireGame(playing && !guessing && question && !question.reply && data.questionNumber === round.questions.length,
        'Essa pergunta não está mais aceitando respostas.');
      requireGame(!question.votes[player.id] && identityAnswers.includes(data.answer), 'Escolha uma resposta válida uma única vez.');
      question.votes[player.id] = data.answer;
      const votes = Object.values(question.votes);
      if (votes.length === room.players.length - 1) {
        const yes = votes.filter(vote => vote === 'sim').length;
        const no = votes.filter(vote => vote === 'nao').length;
        question.reply = yes > votes.length / 2 ? 'sim' : no > votes.length / 2 ? 'nao' : 'nao-sei';
      }
      break;
    }
    case 'hint': {
      requireGame(playing && !guessing, 'Só quem vê a carta pode mandar dicas nesta rodada.');
      const text = typeof data.clue === 'string' ? data.clue.trim() : '';
      requireGame(text.length && text.length <= 160, 'Escreva uma dica de até 160 caracteres.');
      round.hints ??= [];
      round.hints.push({ author: player.id, text });
      break;
    }
    case 'identify': {
      requireGame(guessing, 'Ainda não é sua vez de palpitar.');
      const text = typeof data.clue === 'string' ? data.clue.trim() : '';
      const key = identityKey(text);
      requireGame(key && text.length <= 160, 'Escreva um palpite de até 160 caracteres.');
      requireGame(!round.guesses.some(guess => identityKey(guess) === key), 'Você já deu esse palpite.');
      round.guesses.push(text);
      const matched = [round.secret, ...(identityAliases[round.secret] ?? [])].some(answer => identityKey(answer) === key);
      if (matched) finishIdentityRound(room, player, true);
      break;
    }
    case 'skip':
      requireGame(guessing, 'Ainda não é sua vez de passar.');
      finishIdentityRound(room, player, false);
      break;
    case 'next':
      requireGame(host && current && room.phase === 'result', 'A rodada ainda não pode avançar.');
      room.index++;
      startIdentityRound(room, randomInt);
      break;
    case 'finish':
      requireGame(host && current && ['identity', 'result'].includes(room.phase), 'Só o anfitrião pode encerrar esta partida.');
      room.round = null;
      room.phase = 'finished';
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
