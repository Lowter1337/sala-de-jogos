import { answerLabels, knownAnswerAliases, knownAnswerKeys, matchSpelledAnswer } from './auction-spelling.mjs';
import { expandForbiddenCards } from './forbidden-pairs.mjs';
import { activeThemes, drawThemedCard, setGameThemes } from './theme-selection.mjs';
import { addThemedCards, themedCards, themedForbidden } from './thematic-decks.mjs';

const forbiddenDeck = addThemedCards(expandForbiddenCards({
  'Comidas e bebidas': [
    ['Pizza', 'queijo', 'forno', 'fatia'], ['Brigadeiro', 'chocolate', 'doce', 'granulado'],
    ['Pão de queijo', 'mineiro', 'polvilho', 'forno'], ['Sushi', 'arroz', 'japonês', 'peixe'],
    ['Pipoca', 'cinema', 'milho', 'estourar'], ['Café', 'cafeína', 'xícara', 'manhã'],
    ['Sorvete', 'frio', 'casquinha', 'gelado'], ['Feijoada', 'feijão', 'carne', 'preto'],
    ['Coxinha', 'frango', 'salgado', 'frita'], ['Tapioca', 'mandioca', 'goma', 'frigideira'],
    ['Panqueca', 'massa', 'frigideira', 'recheio'], ['Melancia', 'fruta', 'vermelha', 'semente'],
  ],
  'Animais e natureza': [
    ['Capivara', 'roedor', 'água', 'grupo'], ['Pinguim', 'gelo', 'preto', 'ave'],
    ['Girafa', 'pescoço', 'alta', 'manchas'], ['Polvo', 'tentáculos', 'mar', 'oito'],
    ['Coruja', 'noite', 'olhos', 'ave'], ['Camaleão', 'cor', 'lagarto', 'camuflagem'],
    ['Arco-íris', 'chuva', 'cores', 'céu'], ['Vulcão', 'lava', 'erupção', 'montanha'],
    ['Tucano', 'bico', 'ave', 'colorido'], ['Cachoeira', 'água', 'queda', 'rio'],
    ['Abelha', 'mel', 'colmeia', 'picada'], ['Jacaré', 'réptil', 'dentes', 'pântano'],
  ],
  'Objetos do dia a dia': [
    ['Guarda-chuva', 'molhado', 'chuva', 'abrir'], ['Ampulheta', 'areia', 'tempo', 'vidro'],
    ['Espelho', 'reflexo', 'rosto', 'vidro'], ['Fone de ouvido', 'música', 'escutar', 'orelha'],
    ['Bússola', 'norte', 'direção', 'mapa'], ['Chave', 'porta', 'fechadura', 'abrir'],
    ['Cadeado', 'chave', 'trancar', 'segredo'], ['Mochila', 'costas', 'escola', 'bolsa'],
    ['Ventilador', 'vento', 'calor', 'hélice'], ['Escova de dentes', 'boca', 'pasta', 'higiene'],
    ['Almofada', 'sofá', 'macia', 'travesseiro'], ['Controle remoto', 'televisão', 'botão', 'canal'],
  ],
  'Esportes': [
    ['Basquete', 'cesta', 'bola', 'quadra'], ['Futebol', 'gol', 'bola', 'campo'],
    ['Vôlei', 'rede', 'saque', 'bola'], ['Judô', 'tatame', 'quimono', 'faixa'],
    ['Surf', 'onda', 'prancha', 'mar'], ['Tênis de mesa', 'raquete', 'bolinha', 'pingue-pongue'],
    ['Esgrima', 'espada', 'florete', 'máscara'], ['Maratona', 'corrida', 'quilômetros', 'atletismo'],
    ['Curling', 'gelo', 'pedra', 'vassoura'], ['Badminton', 'peteca', 'raquete', 'rede'],
    ['Natação', 'piscina', 'água', 'braçada'], ['Caneta', 'futebol', 'pernas', 'drible'],
  ],
  'Tecnologia e internet': [
    ['Wi-Fi', 'internet', 'rede', 'sem fio'], ['Senha', 'acesso', 'login', 'segredo'],
    ['Meme', 'internet', 'viral', 'piada'], ['Emoji', 'mensagem', 'carinha', 'símbolo'],
    ['Teclado', 'digitar', 'letras', 'computador'], ['Robô', 'máquina', 'automático', 'metal'],
    ['Impressora', 'papel', 'tinta', 'folha'], ['Código QR', 'câmera', 'escaneamento', 'quadrado'],
    ['Podcast', 'áudio', 'episódio', 'microfone'], ['Selfie', 'foto', 'câmera', 'rosto'],
    ['Carregador', 'bateria', 'tomada', 'cabo'], ['Lista de reprodução', 'música', 'playlist', 'faixas'],
  ],
  'Profissões': [
    ['Bombeiro', 'fogo', 'incêndio', 'mangueira'], ['Dentista', 'dente', 'boca', 'aparelho'],
    ['Astronauta', 'espaço', 'foguete', 'capacete'], ['Bibliotecário', 'livros', 'biblioteca', 'estante'],
    ['Carteiro', 'carta', 'correios', 'entrega'], ['Fotógrafo', 'foto', 'câmera', 'imagem'],
    ['Padeiro', 'pão', 'padaria', 'forno'], ['Maquinista', 'trem', 'trilhos', 'locomotiva'],
    ['Cozinheiro', 'comida', 'cozinha', 'panela'], ['Dublador', 'voz', 'personagem', 'microfone'],
    ['Jardineiro', 'plantas', 'jardim', 'grama'], ['Carpinteiro', 'madeira', 'serra', 'móvel'],
  ],
  'Lugares e viagem': [
    ['Aeroporto', 'avião', 'embarque', 'bagagem'], ['Praia', 'areia', 'mar', 'onda'],
    ['Museu', 'arte', 'obra', 'exposição'], ['Biblioteca', 'livro', 'silêncio', 'empréstimo'],
    ['Estádio', 'torcida', 'jogo', 'arquibancada'], ['Parque de diversões', 'brinquedo', 'montanha-russa', 'ingresso'],
    ['Aquário', 'peixe', 'vidro', 'água'], ['Hotel', 'quarto', 'hóspede', 'recepção'],
    ['Acampamento', 'barraca', 'fogueira', 'natureza'], ['Metrô', 'estação', 'subterrâneo', 'trem'],
    ['Fazenda', 'campo', 'animais', 'plantação'], ['Farol', 'luz', 'navio', 'costa'],
  ],
  'Festas e cultura': [
    ['Aniversário', 'bolo', 'vela', 'parabéns'], ['Carnaval', 'fantasia', 'samba', 'bloco'],
    ['Festa junina', 'quadrilha', 'fogueira', 'junho'], ['Cinema', 'filme', 'pipoca', 'tela'],
    ['Karaokê', 'cantar', 'microfone', 'letra'], ['Teatro', 'palco', 'ator', 'peça'],
    ['Cosplay', 'fantasia', 'personagem', 'evento'], ['História em quadrinhos', 'balão', 'desenho', 'revista'],
    ['Mágica', 'truque', 'mágico', 'cartola'], ['Festa surpresa', 'aniversário', 'esconder', 'convidado'],
    ['Passatempo', 'hobby', 'tempo', 'lazer'], ['Fotografia', 'câmera', 'foto', 'imagem'],
  ],
}), expandForbiddenCards(themedForbidden));

const forbiddenCategories = ['Misturar temas', ...Object.keys(forbiddenDeck)];
const forbiddenTimes = [45, 60, 90, 120];
const forbiddenLengths = [4, 6, 8, 10, 12];

const forbiddenAliases = new Map(Object.entries(forbiddenDeck).map(([theme, cards]) => {
  const themeAliases = new Map((themedCards[theme] ?? []).map(({ answer, aliases }) => [answer, aliases]));
  return [theme, new Map(cards.map(([word]) =>
    [word, [...(themeAliases.get(word) ?? []), ...knownAnswerAliases(theme, word)]]))];
}));
const forbiddenNames = new Map([...forbiddenAliases].map(([theme, entries]) =>
  [theme, answerLabels([...entries].map(([word, aliases]) => [word, ...aliases]), wordKey)]));

function wordPhrase(text) {
  return text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function wordKey(text) {
  return wordPhrase(text).replaceAll(' ', '');
}

function forbiddenWordInHint(hint, word) {
  const phrase = wordPhrase(word);
  const compact = wordKey(word);
  return [phrase, compact].some(form => hint.includes(' ' + form + ' ') || hint.includes(' ' + form + 's '));
}

function startForbiddenRound(room, randomInt) {
  const categories = activeThemes(room, forbiddenCategories);
  const pool = categories.flatMap(theme => forbiddenDeck[theme].map(([word, ...forbidden]) => ({ theme, word, forbidden })));
  let available = pool.filter(card => !room.used.has(card.word) && !room.matchWords.includes(card.word));
  if (!available.length) {
    for (const card of pool) room.used.delete(card.word);
    available = pool.filter(card => !room.matchWords.includes(card.word));
  }
  const card = drawThemedCard(room, available, randomInt);
  room.used.add(card.word);
  room.matchWords.push(card.word);
  room.round = {
    ...card, giver: room.players[room.index % room.players.length].id, deadline: Date.now() + room.roundTime * 1000, hints: [], guesses: [], winners: [],
  };
  room.phase = 'word-live';
}

export function forbiddenView(room, player) {
  const round = room.round;
  const expired = room.phase === 'word-live' && Date.now() >= round.deadline;
  const phase = expired ? 'result' : room.phase;
  return {
    phase, categories: forbiddenCategories, times: forbiddenTimes, lengths: forbiddenLengths, total: room.total ?? room.players.length,
    round: round && {
      theme: round.theme, giver: round.giver, deadline: round.deadline, hints: round.hints,
      guesses: round.guesses.filter(guess => guess.player === player.id),
      individual: !room.matchGroups, winners: round.winners ?? (round.winner ? [round.winner] : []),
      word: phase === 'result' || round.giver === player.id ? round.word : undefined,
      forbidden: phase === 'result' || round.giver === player.id ? round.forbidden : undefined,
      outcome: expired ? 'timeout' : round.outcome, winner: round.winner,
    },
  };
}

function forbiddenText(data, requireGame) {
  const text = typeof data.clue === 'string' ? data.clue.trim() : '';
  requireGame(text.length && text.length <= 160 && wordPhrase(text), 'Escreva uma mensagem de até 160 caracteres.');
  return text;
}

export function forbiddenAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  const round = room.round;
  const current = data.number === room.index + 1;
  if (room.phase === 'word-live' && Date.now() >= round.deadline) {
    room.phase = 'result';
    round.outcome = 'timeout';
  }
  const active = current && room.phase === 'word-live';
  switch (data.action) {
    case 'start':
      requireGame(host && room.phase === 'lobby' && room.players.length >= 2, 'A sala precisa de pelo menos 2 jogadores.');
      requireGame(forbiddenTimes.includes(data.roundTime) && (data.total === undefined || forbiddenLengths.includes(data.total)),
        'Escolha o tempo e a quantidade de rodadas.');
      setGameThemes(room, data, forbiddenCategories, requireGame);
      room.roundTime = data.roundTime;
      room.total = data.total ?? room.players.length;
      room.matchWords = [];
      startForbiddenRound(room, randomInt);
      break;
    case 'word-hint': {
      requireGame(active && player.id === round.giver, 'Ainda não é sua vez de mandar pistas.');
      const text = forbiddenText(data, requireGame);
      const clue = ' ' + wordPhrase(text) + ' ';
      const aliases = forbiddenAliases.get(round.theme).get(round.word) ?? [];
      requireGame(![round.word, ...aliases, ...round.forbidden].some(word => forbiddenWordInHint(clue, word)),
        'A pista contém a palavra secreta ou um termo proibido. Tente outra.');
      round.hints.push(text);
      break;
    }
    case 'word-guess': {
      requireGame(active && player.id !== round.giver, 'A rodada não está aceitando seus palpites.');
      requireGame(!round.winners?.includes(player.id), 'Você já acertou nesta rodada.');
      requireGame(round.hints.length, 'Aguarde pelo menos uma pista para palpitar.');
      const text = forbiddenText(data, requireGame);
      const key = wordKey(text);
      requireGame(!round.guesses.some(guess => guess.player === player.id && wordKey(guess.text) === key), 'Você já deu esse palpite.');
      round.guesses.push({ player: player.id, text });
      const answer = matchSpelledAnswer(forbiddenNames.get(round.theme), key, knownAnswerKeys(round.theme));
      if (answer === round.word) {
        player.score += 2;
        round.winners ??= [];
        round.winners.push(player.id);
        if (round.winners.length === 1) {
          room.players.find(member => member.id === round.giver).score += 1;
          round.winner = player.id;
        }
        if (room.matchGroups || round.winners.length === room.players.length - 1) {
          round.outcome = 'solved';
          room.phase = 'result';
        }
      }
      break;
    }
    case 'word-skip':
      requireGame(active && player.id === round.giver, 'Só quem dá pistas pode passar.');
      requireGame(!round.winners?.length, 'Depois do primeiro acerto, deixe os demais tentarem até o fim do tempo.');
      round.outcome = 'skip';
      room.phase = 'result';
      break;
    case 'next':
      requireGame(host && current && room.phase === 'result', 'A rodada ainda não pode avançar.');
      if (room.index + 1 === (room.total ?? room.players.length)) {
        room.phase = 'finished';
        room.round = null;
      } else {
        room.index++;
        startForbiddenRound(room, randomInt);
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
