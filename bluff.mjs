import { answerLabels, duelItemKey, knownAnswerAliases, knownAnswerKeys, matchSpelledAnswer } from './auction-spelling.mjs';
import { extraIdentityAliases } from './identity-expansion.mjs';
import { correctCreativeQuestion, creativeDecoyQuestions } from './creative-revisions.mjs';
import { activeThemes, drawThemedCard, setGameThemes } from './theme-selection.mjs';
import { additionalSportsQuestions, expansionQuestions } from './bluff-expansion.mjs';
import { answerPrompts } from './answer-prompts.mjs';
import { addThemedCards, themedBluff, themedCards, themedCreative } from './thematic-decks.mjs';

const questionBank = addThemedCards({
  'Bichos e natureza': [
    ['Qual animal é o maior mamífero do planeta?', 'Baleia-azul'],
    ['Qual é a maior ave viva do mundo em altura?', 'Avestruz'],
    ['Quantos corações tem um polvo?', 'Três'],
    ['Qual é o nome da fase aquática jovem da maioria dos sapos?', 'Girino'],
    ['Que mamífero tem o corpo coberto por escamas de queratina e costuma se enrolar para se proteger?', 'Pangolim'],
    ['Que animal marsupial australiano se alimenta principalmente de folhas de eucalipto?', 'Coala'],
    ['Que parte da flor produz o pólen?', 'Antera'],
    ['Qual é o único grupo de mamíferos capaz de voo ativo?', 'Morcegos'],
    ['Que felino é conhecido como o animal terrestre mais rápido em corridas curtas?', 'Guepardo'],
    ['De qual árvore vem a seiva usada no xarope conhecido em inglês como maple syrup?', 'Bordo'],
    ['Quantas pernas tem uma aranha adulta?', 'Oito'],
    ['Qual é o nome da transformação de uma lagarta em borboleta?', 'Metamorfose'],
  ],
  'Comidas e bebidas': [
    ['Qual leguminosa é a base do homus tradicional?', 'Grão-de-bico'],
    ['De qual país vem o queijo halloumi?', 'Chipre'],
    ['Que fruta é a base do guacamole?', 'Abacate'],
    ['Qual ingrediente fermentado costuma ser feito de soja e dá nome a uma sopa japonesa?', 'Missô'],
    ['De qual parte da planta do açafrão verdadeiro vem a especiaria?', 'Estigmas da flor'],
    ['Qual é a fonte de amido tradicional da tapioca brasileira?', 'Mandioca'],
    ['Que fruta roxa de casca grossa costuma ser usada para fazer geleia e dá nome a uma árvore que frutifica no tronco?', 'Jabuticaba'],
    ['Qual grão é usado para fazer o saquê tradicional?', 'Arroz'],
    ['Qual massa italiana tem formato de pequenos grãos de arroz e também é chamada de risoni?', 'Orzo'],
    ['Em qual país surgiram o prato bibimbap e o acompanhamento kimchi?', 'Coreia'],
    ['Qual é a principal matéria-prima do tofu?', 'Soja'],
    ['O que significa a expressão italiana al dente na textura de uma massa?', 'Firme ao morder'],
  ],
  'Esportes em geral': [
    ['Em que esporte a disputa começa com o golpe chamado saque e usa uma peteca?', 'Badminton'],
    ['Quantos jogadores de um time de basquete ficam em quadra ao mesmo tempo?', 'Cinco'],
    ['Qual é o nome de um buraco concluído com uma tacada abaixo do par no golfe?', 'Birdie'],
    ['Em qual esporte o competidor desliza pedras no gelo em direção a um alvo?', 'Curling'],
    ['Como se chama o jogador de vôlei especializado em recepção e defesa que usa uniforme de cor diferente?', 'Líbero'],
    ['Qual aparelho da ginástica artística masculina consiste em dois aros suspensos?', 'Argolas'],
    ['Em qual modalidade olímpica se usam florete, espada e sabre?', 'Esgrima'],
    ['Quantos pontos vale normalmente um lance livre convertido no basquete?', 'Um'],
    ['Qual bandeira sinaliza o fim de uma corrida de Fórmula 1?', 'Bandeira quadriculada'],
    ['Qual estilo de natação exige que os dois braços saiam da água ao mesmo tempo em um movimento circular para a frente?', 'Borboleta'],
    ['Em que país nasceu o judô?', 'Japão'],
    ['Quantos jogadores por equipe ficam em quadra no vôlei de praia tradicional?', 'Dois'],
    ...additionalSportsQuestions,
  ],
  'Ciência e espaço': [
    ['Qual metal tem o símbolo químico Sn?', 'Estanho'],
    ['Qual planeta do Sistema Solar tem o dia mais curto por rotação?', 'Júpiter'],
    ['Como se chama a passagem direta do estado sólido para o gasoso?', 'Sublimação'],
    ['Qual gás é o mais abundante na atmosfera terrestre?', 'Nitrogênio'],
    ['De qual planeta são as luas Fobos e Deimos?', 'Marte'],
    ['Que unidade mede a frequência de um fenômeno periódico?', 'Hertz'],
    ['Que pigmento dá a cor verde típica às folhas?', 'Clorofila'],
    ['Como se chama o ponto da órbita da Terra mais próximo do Sol?', 'Periélio'],
    ['Qual é o nome da galáxia onde fica o Sistema Solar?', 'Via Láctea'],
    ['Qual metal tem o símbolo químico W?', 'Tungstênio'],
    ['Qual órgão do corpo humano produz a bile?', 'Fígado'],
    ['Qual planeta tem um hexágono persistente de nuvens ao redor do polo norte?', 'Saturno'],
  ],
  'Brasil e mundo': [
    ['Qual país tem a cidade de Ushuaia?', 'Argentina'],
    ['Qual é a capital do estado brasileiro do Tocantins?', 'Palmas'],
    ['Qual país africano tem a cidade de Casablanca?', 'Marrocos'],
    ['Em qual estado fica o Parque Nacional dos Lençóis Maranhenses?', 'Maranhão'],
    ['Qual é a capital da Nova Zelândia?', 'Wellington'],
    ['Qual estado brasileiro tem a sigla RO?', 'Rondônia'],
    ['Qual é a capital administrativa dos Países Baixos onde fica a sede do governo?', 'Haia'],
    ['Qual país tem a antiga cidade inca de Machu Picchu?', 'Peru'],
    ['Qual é a capital do estado brasileiro de Roraima?', 'Boa Vista'],
    ['Qual estreito separa o sul da Europa do norte da África na entrada do Mediterrâneo?', 'Gibraltar'],
    ['Qual país europeu é atravessado pelo Círculo Polar Ártico e tem Reykjavík como capital?', 'Islândia'],
    ['Qual é o nome do menor estado brasileiro em área?', 'Sergipe'],
  ],
  'Palavras e artes': [
    ['Como se chama uma frase que pode ser lida da mesma forma nos dois sentidos, desconsiderando espaços e acentos?', 'Palíndromo'],
    ['Qual técnica produz imagens pela composição de pequenas peças de pedra, vidro ou cerâmica?', 'Mosaico'],
    ['O que a palavra inglesa aglet designa em um par de tênis?', 'A ponta rígida do cadarço'],
    ['Qual instrumento de teclas e cordas produz som por meio de pequenos martelos?', 'Piano'],
    ['Qual estilo poético japonês é associado a uma estrutura de 5, 7 e 5 unidades sonoras?', 'Haicai'],
    ['Como se chama a arte japonesa de dobrar papel para formar figuras?', 'Origami'],
    ['Qual é o nome do texto teatral falado por uma única personagem?', 'Monólogo'],
    ['Qual técnica de pintura utiliza pigmentos sobre reboco ainda úmido?', 'Afresco'],
    ['Qual nome recebe uma palavra criada rearranjando as letras de outra?', 'Anagrama'],
    ['Qual instrumento grave de cordas com arco costuma ser tocado apoiado no chão e entre as pernas?', 'Violoncelo'],
    ['Qual técnica de gravura usa uma matriz de madeira entalhada?', 'Xilogravura'],
    ['Como se chama a pessoa contratada para escrever um livro que será creditado a outra?', 'Escritor-fantasma'],
  ],
  ...expansionQuestions,
}, themedBluff);
const creativeBank = addThemedCards(answerPrompts, themedCreative);

export const bluffCategories = ['Misturar temas', ...Object.keys(questionBank)];
export const bluffLengths = [4, 6, 8];
const answerCategories = ['Misturar temas', ...Object.keys(creativeBank)];

function creativeRound(room) {
  return room.game === 'respostas-sem-perguntas';
}

function normalize(text) {
  return text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]/gu, '');
}

const bluffNamesByTheme = new Map(Object.entries(questionBank).map(([theme, questions]) => {
  const catalog = knownAnswerKeys(theme);
  const themedAliases = new Map((themedCards[theme] ?? []).map(({ answer, aliases }) => [answer, aliases]));
  return [theme, answerLabels(questions.map(([, answer]) => {
    const matches = catalog?.get(duelItemKey(answer));
    const canonical = matches?.size === 1 ? matches.values().next().value : answer;
    const identityAliases = Object.hasOwn(extraIdentityAliases, answer) ? extraIdentityAliases[answer] : [];
    return [canonical, answer, ...identityAliases, ...(themedAliases.get(answer) ?? []), ...knownAnswerAliases(theme, answer)];
  }))];
}));

function bluffAnswerIdentity(theme, key) {
  const names = bluffNamesByTheme.get(theme);
  const catalog = knownAnswerKeys(theme);
  const match = (names && matchSpelledAnswer(names, key, catalog)) ??
    (catalog && matchSpelledAnswer(catalog, key, names));
  return match && duelItemKey(match);
}

function similarBluffKey(key, previous) {
  return Boolean(matchSpelledAnswer(new Map([[previous, new Set([previous])]]), key));
}

function repeatsCreativeQuestion(question, existing) {
  const key = normalize(question);
  return existing.some(text => similarBluffKey(key, normalize(text)));
}

function repeatsBluffAnswer(round, clue, existing) {
  const key = duelItemKey(clue);
  const guess = bluffAnswerIdentity(round.theme, key);
  return [round.answer, ...existing].some(text => {
    const previous = duelItemKey(text);
    if (previous === key) return true;
    const original = bluffAnswerIdentity(round.theme, previous);
    if (guess && original) return guess === original;
    return similarBluffKey(key, previous);
  });
}

function startBluffRound(room, randomInt) {
  const creative = creativeRound(room);
  const choices = creative ? answerCategories : bluffCategories;
  const categories = activeThemes(room, choices).map(theme => theme === 'Esportes' ? 'Esportes em geral' : theme);
  const pool = categories.flatMap(theme => creative
    ? creativeBank[theme].map(question => ({ theme, question }))
    : questionBank[theme].map(([question, answer]) => ({ theme, question, answer })));
  let available = pool.filter(card => !room.used.has(card.question) && !room.matchQuestions.includes(card.question));
  if (!available.length) {
    for (const card of pool) room.used.delete(card.question);
    available = pool.filter(card => !room.matchQuestions.includes(card.question));
  }
  const card = drawThemedCard(room, available, randomInt);
  room.used.add(card.question);
  room.matchQuestions.push(card.question);
  room.round = { ...card, clues: new Map(), votes: {} };
  room.phase = 'clues';
}

const duoQuestionBank = [
  'O que você respondeu quando perguntaram por que o plano deu errado?',
  'Qual foi sua desculpa oficial na coletiva?',
  'O que você escreveu como observação no formulário?',
  'O que disseram no anúncio que ninguém entendeu?',
  'Como você resumiu a situação no grupo da família?',
  'Qual explicação fez todo mundo ficar em silêncio?',
  'O que você falou quando pediram uma ideia genial?',
  'Que mensagem você mandou para cancelar a reunião?',
  'O que responderam quando você pediu para repetir as instruções?',
  'Qual frase ficou anotada no quadro depois da reunião?',
  'Qual era a única condição para aceitar o desafio?',
  'O que você disse para convencer alguém a entrar no time?',
  'Qual foi o conselho recebido antes da partida?',
  'O que você respondeu quando pediram um plano B?',
  'O que dizia o bilhete encontrado na sua mochila?',
  'O que você gritou quando alguém pediu ajuda?',
  'Qual resposta apareceu no fim da transmissão?',
  'O que você contou para explicar o atraso?',
  'Qual era o segredo para a surpresa funcionar?',
  'Qual foi sua reação ao ouvir a previsão para amanhã?',
  'O que a equipe achou que seria fácil explicar?',
  'O que você ia dizer antes de acabar o tempo?',
];

function duoCreative(room) {
  return creativeRound(room) && room.players.length === 2;
}

function shuffleAnswers(room, randomInt) {
  const { round } = room;
  const options = round.answer === undefined ? [] : [{ text: round.answer }];
  for (const [author, text] of round.clues) options.push({ text, author });
  if (duoCreative(room)) {
    const preferred = creativeDecoyQuestions(round.question, round.theme);
    room.duoQuestions ??= [];
    const taken = options.map(({ text }) => text);
    for (let i = 0; i < 2; i++) {
      const unused = text => !room.duoQuestions.includes(text) && !repeatsCreativeQuestion(text, taken);
      let choices = preferred.filter(unused);
      if (!choices.length) choices = duoQuestionBank.filter(unused);
      const text = choices[randomInt(choices.length)];
      room.duoQuestions.push(text);
      taken.push(text);
      options.push({ text });
    }
  }
  for (let i = options.length - 1; i > 0; i--) {
    const pick = randomInt(i + 1);
    [options[i], options[pick]] = [options[pick], options[i]];
  }
  return options;
}

export function bluffView(room, player) {
  const { round, phase } = room;
  return {
    duo: duoCreative(room),
    categories: creativeRound(room) ? answerCategories : bluffCategories, lengths: bluffLengths, total: room.total,
    round: round && {
      theme: round.theme,
      question: round.question,
      clues: Array.from(round.clues, ([id, clue]) => ({ id, clue: id === player.id ? clue : undefined })),
      voted: Object.keys(round.votes).length,
      ownVote: round.votes[player.id],
      options: round.options?.map(({ text, author }, index) => phase === 'result'
        ? { text, author, voters: Object.entries(round.votes).filter(([, vote]) => vote === index).map(([id]) => id) }
        : { text, own: author === player.id }),
    },
  };
}

export function bluffAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  const round = room.round;
  const current = data.number === room.index + 1;
  const creative = creativeRound(room);
  const minimum = creative ? 2 : 3;
  switch (data.action) {
    case 'start':
      requireGame(host && room.phase === 'lobby' && room.players.length >= minimum, `A sala precisa de pelo menos ${minimum} jogadores.`);
      requireGame(bluffLengths.includes(data.total), 'Escolha a quantidade de rodadas.');
      setGameThemes(room, data, creative ? answerCategories : bluffCategories, requireGame);
      room.total = data.total;
      room.matchQuestions = [];
      if (duoCreative(room)) room.duoQuestions = [];
      startBluffRound(room, randomInt);
      break;
    case 'clue': {
      requireGame(current && room.phase === 'clues', 'A rodada não está aceitando respostas.');
      let clue = typeof data.clue === 'string' ? data.clue.trim() : '';
      if (creative && clue) clue = correctCreativeQuestion(clue);
      requireGame(clue.length <= 160 && normalize(clue), creative ? 'Escreva uma pergunta de até 160 caracteres.' : 'Escreva uma resposta de até 160 caracteres.');
      const existing = Array.from(round.clues).filter(([id]) => id !== player.id).map(([, text]) => text);
      if (creative) {
        requireGame(!repeatsCreativeQuestion(clue, existing), 'Essa pergunta já está na rodada. Invente outra.');
      } else {
        requireGame(!repeatsBluffAnswer(round, clue, existing), 'Essa opção já está na rodada. Invente outra resposta.');
      }
      round.clues.set(player.id, clue);
      if (round.clues.size === room.players.length) {
        round.options = shuffleAnswers(room, randomInt);
        room.phase = 'vote';
      }
      break;
    }
    case 'vote': {
      requireGame(current && room.phase === 'vote' && round.votes[player.id] === undefined, 'Seu voto já foi registrado ou a votação acabou.');
      const option = Number.isInteger(data.guess) && round.options[data.guess];
      requireGame(option && option.author !== player.id, creative
        ? 'Escolha uma das outras perguntas.' : 'Escolha uma resposta de outra pessoa ou a verdadeira.');
      round.votes[player.id] = data.guess;
      if (Object.keys(round.votes).length === room.players.length) {
        for (const [voter, choice] of Object.entries(round.votes)) {
          const author = round.options[choice].author;
          if (duoCreative(room)) {
            if (author) room.players.find(member => member.id === voter).score++;
          } else {
            room.players.find(member => member.id === (author ?? voter)).score += author ? 1 : 2;
          }
        }
        room.phase = 'result';
      }
      break;
    }
    case 'next':
      requireGame(host && current && room.phase === 'result', 'A rodada ainda não pode avançar.');
      if (room.index + 1 === room.total) {
        room.round = null;
        room.phase = 'finished';
      } else {
        room.index++;
        startBluffRound(room, randomInt);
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
