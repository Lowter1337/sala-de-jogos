import { forbiddenRegionalGroups } from './forbidden-regional.mjs';
import { answerEditDistance } from './public/text-match.mjs';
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

// Equivalências de pistas, independentes dos critérios de acerto dos palpites.
const hintFamilies = [
  'bonito|bonita|belo|bela|lindo|linda|formoso|formosa', 'feliz|alegre|contente', 'triste|chateado|chateada',
  'rua|via pública', 'carroça|carro de boi', 'escrever|escrevendo|escreve|escrita', 'ler|leitura|lendo',
  'ver|enxergar|avistar', 'olhar|observar|olhando', 'dormir|dormindo|sono', 'acordar|despertar',
  'bola|bolinha|bolão|pelota|esfera', 'gol|gols|golo|tentos',
  'goleiro|goleira|guarda-redes|arqueiro|arqueira|goleirão', 'campo|gramado|relvado',
  'chute|chutar|chuta|chutou|pontapé', 'jogador|jogadora|atleta|player',
  'equipe|time|clube|esquadrão', 'jogo|jogos|jogar|joga|jogando|partida|game',
  'futebol|futebolzinho|fut|soccer|football|pelada', 'basquete|basquetebol|basketball',
  'vôlei|voleibol|volleyball', 'torcida|torcedores|torcedor|torcedora|galera da arquibancada',
  'estádio|arena', 'campeonato|torneio|competição', 'campeão|campeã|vencedor|vencedora',
  'vitória|triunfo|ganhar|vencer', 'adversário|oponente|rival', 'duelo|confronto|embate',
  'luta|combate|batalha|briga', 'saque|serviço', 'cesta|cestinha|cesto', 'arremesso|lançamento',
  'drible|driblar|finta', 'corrida|correr|correndo', 'natação|nadar|nada na água|nadando',
  'quadra|quadra esportiva', 'velocidade|rapidez', 'rápido|rápida|veloz|ligeiro|ligeira',
  'cachorro|cachorra|cão|cães|cadela|dog|canino|canina|cãozinho|cachorrinho|cachorrinha',
  'gato|gata|gatinho|gatinha|felino|felina|bichano|bichana', 'ave|aves|pássaro|pássaros|passarinho',
  'cobra|cobras|serpente|víbora', 'raposa|raposinha', 'peixe|pescado|peixinho',
  'animal|animais|bicho|bichinho|criatura', 'cavalo|égua|equino|cavalinho',
  'touro|boi|bovino', 'cauda|rabo', 'pata|patinha', 'grupo|bando|conjunto',
  'floresta|mata|selva|bosque', 'árvore|árvores|arvoredo', 'pedra|rocha|pedregulho',
  'montanha|monte|morro|serra', 'água|águas|aguinha|h2o|water', 'mar|mares|oceano',
  'lago|lagoa', 'cascata|cachoeira|queda de água|queda d água', 'fogo|chama|chamas|labareda|incêndio|fogaréu',
  'chuva|chuvisco|garoa|temporal|chover|chovendo', 'vento|brisa|ventania',
  'raio|relâmpago|descarga elétrica', 'frio|fria|gelado|gelada|gélido|gélida',
  'quente|aquecido|aquecida|calor', 'céu|firmamento', 'lua|luar', 'colorido|colorida|multicolorido',
  'preto|preta|negro|negra', 'branco|branca', 'roxo|roxa|violeta|púrpura',
  'vermelho|vermelha|rubro|rubra|encarnado', 'amarelo|amarela', 'alto|alta|elevado|elevada',
  'grande|enorme|gigante|imenso|imensa', 'pequeno|pequena|miúdo|miúda|minúsculo|minúscula',
  'casa|lar|moradia|residência|habitação', 'carro|automóvel|automóveis|veículo|carango',
  'avião|aeronave|aeroplano', 'navio|barco|embarcação', 'trem|comboio', 'bagagem|mala',
  'praia|litoral', 'quarto|dormitório|aposento', 'hóspede|visitante', 'ingresso|bilhete',
  'cadeado|tranca', 'trancar|fechar|trancado|trancada', 'espelho|espelhinho',
  'cabo|fio|fiação', 'pilha|bateria', 'roupa|vestimenta|traje|vestuário', 'chave|chavinha',
  'loja|comércio|estabelecimento comercial', 'mercado|supermercado|mercadinho',
  'relógio|relógio de pulso', 'alarme|despertador', 'sofá|estofado', 'macio|macia|fofo|fofa',
  'rosto|face|cara|semblante|fisionomia', 'dente|dentes|dentição', 'olho|olhos|olhinho',
  'cabelo|cabelos|cabeleira', 'sorriso|sorrir', 'risada|gargalhada|riso',
  'criança|menino|menina|garoto|garota|piá|guri|guria', 'amigo|amiga|colega|parceiro|parceira',
  'mãe|mamãe|mainha', 'pai|papai|painho', 'irmão|irmãos|irmã|irmãs|mano|mana',
  'comida|alimento|refeição|alimentação|rango', 'comer|comendo|se alimentar',
  'frango|galinha|galeto|franguinho', 'frito|frita|fritura|fritar|fritinho|fritinha',
  'assado|assada|assar', 'carne|carninha', 'queijo|queijinho|queijão', 'leite|leitinho',
  'chocolate|choco|chocolatinho', 'doce|docinho|guloseima|açucarado|açucarada',
  'salgado|salgada|salgadinho|salgadinha', 'pão|pães|pãozinho|pãezinhos',
  'milho|milhinho', 'fatia|pedaço|porção', 'café|cafezinho', 'sanduíche|lanche|sanduíche natural',
  'mandioca|macaxeira|aipim', 'tapioca|beiju', 'suco|sumo', 'bebida|bebidas|drink',
  'bolo|bolinho', 'leite condensado|leite moça', 'sorvete|gelato|sorvetinho',
  'telefone|celular|smartphone|telemóvel|fone móvel', 'computador|pc|microcomputador|computer',
  'internet|web|net|rede mundial de computadores', 'sem fio|wireless', 'conexão|conectar|conectado',
  'senha|password|código de acesso', 'segredo|secreto|secreta|sigilo', 'aplicativo|app|aplicação',
  'mensagem|recado|msg|mensagenzinha', 'whatsapp|zap|zapzap|wpp', 'digitar|digitação|teclar|digitando',
  'imagem|imagens|figura|ilustração', 'foto|fotografia|retrato|fotografar|fotinho', 'selfie|autorretrato',
  'câmera|máquina fotográfica|filmadora', 'televisão|tv|televisor|tevê|telinha', 'tela|monitor|display',
  'robô|androide|robot', 'áudio|som|sons|sonoro|sonora', 'vídeo|filmagem', 'humor|comédia|graça',
  'piada|anedota|gracejo', 'filme|longa metragem|longa-metragem|movie', 'episódio|capítulo',
  'série|seriado', 'desenho|animação|desenho animado|cartum|cartoon', 'quadrinhos|hq|gibi',
  'música|canção|canções|melodia|faixa musical|músicas', 'cantar|canta|cantando|canto|cantou|entoar',
  'cantor|cantora|vocalista', 'banda|grupo musical', 'dança|dançar|dançando|bailar',
  'sanfona|acordeão|acordeom', 'violão|viola acústica', 'escola|colégio|escola pública',
  'festa|celebração|comemoração|festejo|festinha|balada', 'festa junina|arraial|arraiá',
  'aniversário|niver|aniversariante', 'parabéns|felicitações', 'fantasia|disfarce|fantasiado|fantasiada',
  'ator|atriz|artista de cinema', 'mágica|magia|feitiço|encanto', 'mágico|mago|feiticeiro|bruxo',
  'fantasma|assombração|espectro|aparição', 'vilão|vilã|antagonista', 'herói|heroína|super-herói',
  'deus|deusa|divindade', 'morte|falecimento|morrer', 'rei|rainha|monarca', 'espada|lâmina',
  'dinheiro|grana|din din|bufunfa', 'trabalho|emprego|serviço profissional', 'médico|médica|doutor|doutora',
  'dentista|odontólogo|odontóloga', 'cozinheiro|cozinheira|chef', 'professor|professora|docente',
  'livro|livros|obra literária', 'carta|correspondência', 'silêncio|quietude|silencioso|silenciosa',
];

function hintInflections(term) {
  const forms = term.endsWith('s') ? [term] : [term, term + 's'];
  if (term.length >= 5 && /[aeiou]s$/.test(term)) forms.push(term.slice(0, -1));
  if (term.length < 3 || /\d/.test(term)) return forms;
  if (term.endsWith('ao')) forms.push(term + 's', term.slice(0, -2) + 'oes', term.slice(0, -2) + 'aes');
  else if (term.endsWith('al')) forms.push(term.slice(0, -1) + 'is');
  else if (term.endsWith('m')) forms.push(term.slice(0, -1) + 'ns');
  else if (/[rz]$/.test(term)) forms.push(term + 'es');
  return [...new Set(forms)];
}

const hintDictionary = new Map();
for (const group of hintFamilies) {
  const keys = group.split('|').flatMap(word => hintInflections(wordKey(word)));
  for (const key of keys) hintDictionary.set(key, new Set([...(hintDictionary.get(key) ?? []), ...keys]));
}

// A ligação é local ao tema. Um apelido de clube não muda as cartas de animais.
const regionalHints = new Map(Object.entries(forbiddenRegionalGroups).map(([theme, groups]) => {
  const index = new Map();
  const link = (term, alternatives) => {
    const key = wordKey(term);
    if (!index.has(key)) index.set(key, new Set());
    for (const alternative of alternatives) {
      const normalized = wordKey(alternative);
      if (!normalized) continue;
      for (const form of normalized.length < 4 ? [normalized] : hintInflections(normalized)) {
        index.get(key).add(form);
      }
    }
  };
  for (const group of groups) {
    const [term, ...alternatives] = group.split('|');
    link(term, alternatives);
  }
  // Os apelidos da resposta também valem quando ela é um termo de outra carta.
  for (const [term, aliases] of forbiddenAliases.get(theme)) link(term, aliases);
  return [theme, index];
}));

// Não aplicar distância de edição a termos curtos ou confundir palavras comuns do baralho.
const hintVocabulary = new Set([...hintDictionary.keys(), ...Object.values(forbiddenDeck).flat(2).map(wordKey),
  ...'muito muita comemos pessoa coisa ainda agora quando onde quem tarde sempre outro outra gente quase perto parece parte usado usada serve aquele aquela todos todas pode fazer comida forma tenho dentro deixa existe mundo sobre também beijo vento porta carta ponto ponte cento sorte forte'.split(' ').map(wordKey)]);
function hintSimilar(input, target) {
  const length = Math.min(input.length, target.length);
  if (length < 5 || hintVocabulary.has(input) || /\d/.test(input + target)) return false;
  const limit = length >= 10 ? 2 : 1;
  return Math.abs(input.length - target.length) <= limit && answerEditDistance(input, target) <= limit;
}

function blockedHintTerm(text, terms, theme) {
  const tokens = wordPhrase(text).split(' ');
  const exact = new Set(tokens);
  for (const token of tokens) {
    if (token.length >= 4) {
      exact.add(token.replace(/(.)\1+/gu, '$1'));
      if (/[a-z]/.test(token)) exact.add(token.replace(/[013457]/g, digit => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' })[digit]));
    }
    const small = token.match(/^(.{3,}?)(z?inh)([ao])s?$/);
    if (small) {
      exact.add(small[1]);
      exact.add(small[1] + small[3]);
      exact.add(small[1] + 'e');
    }
  }
  // Recompõe palavras soletradas, expressões e sílabas separadas por sinais.
  for (let i = 0; i < tokens.length; i++) {
    let key = tokens[i];
    for (let j = i + 1; j < tokens.length && key.length < 64; j++) {
      key += tokens[j];
      if (key.length >= 4 || (tokens[i].length === 1 && tokens[j].length === 1)) exact.add(key);
    }
  }
  for (const term of terms) {
    const key = wordKey(term);
    const regional = regionalHints.get(theme)?.get(key);
    if (regional) {
      for (const form of regional) {
        if (exact.has(form) || (form.length >= 6 && tokens.some(token => hintSimilar(token, form)))) return term;
      }
    }
    const forms = hintDictionary.get(key) ?? hintInflections(key);
    for (const form of forms) {
      if (exact.has(form) || tokens.some(token => hintSimilar(token, form))) return term;
    }
  }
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
      const aliases = forbiddenAliases.get(round.theme).get(round.word) ?? [];
      const blocked = blockedHintTerm(text, [round.word, ...aliases, ...round.forbidden], round.theme);
      requireGame(!blocked, 'Evite “' + blocked + '”, seus sinônimos e grafias parecidas. Reformule a pista.');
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
        room.players.find(member => member.id === round.giver).score += 1;
        if (round.winners.length === 1) round.winner = player.id;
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
