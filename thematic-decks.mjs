import { themedEntries } from './thematic-entries.mjs';

export const themedCards = Object.fromEntries(Object.entries(themedEntries).map(([theme, rows]) => [
  theme, rows.trim().split('\n').map(row => {
    const [name, first, second, third, blocked] = row.trim().split(';');
    const [answer, ...aliases] = name.split('|');
    return { answer, aliases, clues: [first, second, third], blocked: blocked.split(',') };
  }),
]));

export function addThemedCards(original, extra) {
  const deck = { ...original };
  for (const [theme, cards] of Object.entries(extra)) {
    const current = deck[theme] ?? [];
    const seen = new Set(current.map(card => Array.isArray(card) ? card[0] : card));
    deck[theme] = [...current, ...cards.filter(card => {
      const label = Array.isArray(card) ? card[0] : card;
      if (seen.has(label)) return false;
      seen.add(label);
      return true;
    })];
  }
  return deck;
}

function makeThemedDeck(toCards) {
  return Object.fromEntries(Object.entries(themedCards).map(([theme, cards]) => [theme, toCards(cards, theme)]));
}

const themedSettings = {
  'Pokémon': ['uma batalha de ginásio', 'uma captura de Pokémon', 'um torneio entre treinadores', 'Poké Bolas'],
  'Futebol': ['um clássico internacional', 'uma disputa de pênaltis', 'uma coletiva pós-jogo', 'ingressos'],
  'Futebol brasileiro': ['uma rodada do Brasileirão', 'uma viagem de torcida', 'uma decisão no Maracanã', 'camisas da torcida'],
  'Animes': ['um torneio de anime', 'uma convenção de anime', 'o treinamento de um herói', 'volumes de mangá'],
  'Desenhos clássicos': ['um sábado de desenhos', 'um crossover de desenhos dos anos 2000', 'uma maratona de desenhos', 'cartas de personagens'],
  'Basquete': ['uma decisão na quadra', 'um concurso de enterradas', 'um treino de arremessos', 'bolas de treino'],
  'Séries': ['uma maratona de séries', 'o último episódio da temporada', 'a gravação de uma série', 'episódios'],
  'Filmes': ['uma sessão de cinema', 'um teste para o elenco', 'uma estreia de filme', 'ingressos de cinema'],
  'ARK: Survival Evolved': ['uma expedição em The Island', 'uma tentativa de domesticação em ARK', 'a construção da primeira base em ARK', 'unidades de madeira'],
  'SMITE': ['uma partida de Conquista em SMITE', 'uma partida na Arena em SMITE', 'a escolha de divindades em SMITE', 'fichas de um torneio de SMITE'],
  'Mitologia': ['uma missão para os deuses', 'um banquete mitológico', 'um encontro com um monstro lendário', 'moedas do tesouro'],
  'Jogos de videogame': ['uma sessão de videogame', 'um campeonato de videogame', 'o primeiro dia de um novo jogador', 'controles de videogame'],
  'Jogos de sobrevivência': ['a primeira noite de sobrevivência', 'a construção de um abrigo', 'uma expedição de coleta', 'provisões'],
  'Cultura geek e quadrinhos': ['uma convenção de quadrinhos', 'uma missão de super-heróis', 'um concurso de cosplay', 'revistas em quadrinhos'],
};

export const themedNote = makeThemedDeck((_, theme) => {
  const [first, second, third] = themedSettings[theme];
  return [first, second, third].flatMap(setting => [
    'Algo que você levaria para ' + setting,
    'Um plano para dar certo em ' + setting,
    'Uma habilidade útil para ' + setting,
    'Algo que poderia dar errado em ' + setting,
  ]);
});

export const themedCreative = makeThemedDeck((cards, theme) => {
  const [first, second, third] = themedSettings[theme];
  return [
    'Em ' + first + ', guardar o melhor para depois foi um erro.',
    'Em ' + second + ', eu sobrevivi de teimosia.',
    'Em ' + third + ', disseram que era só apertar um botão.',
    'Eu só percebi que era ' + first + ' quando começou a torcida.',
    'Eu entrei em ' + second + ' por engano e resolvi ficar.',
    'O plano para ' + third + ' dependia de alguém lembrar a senha.',
    'Ninguém me avisou que ' + first + ' rendia uma revanche.',
    'Minha estratégia para ' + second + ' era fingir confiança.',
    'Na minha defesa, era a primeira vez que eu participava de ' + third + '.',
    'Eu pedi conselhos a ' + cards[0].answer + ' e agora tudo faz sentido.',
    cards[4].answer + ' jurou que isso funcionava.',
    'Eu até levei um presente para ' + cards[8].answer + ', mas esqueci o próprio nome.',
  ];
});

export const themedBluff = makeThemedDeck(cards => cards.map(({ answer, clues }) =>
  ['Qual resposta combina com a pista? “' + clues[2] + '.”', answer]));

export const themedForbidden = makeThemedDeck(cards => cards.map(({ answer, blocked }) => [answer, ...blocked]));

export const themedSpy = makeThemedDeck(cards => cards.map(({ answer, aliases }) => [answer, ...aliases].join('|')));

export const themedIdentityAliases = Object.fromEntries(Object.values(themedCards).flatMap(cards =>
  cards.filter(card => card.aliases.length).map(({ answer, aliases }) => [answer, aliases])));

export const themedRace = makeThemedDeck(cards => cards.map(({ answer, aliases, clues }) => [
  [answer, ...aliases].join('|'),
  clues[0] + '.',
  clues[1] + '.',
  'O nome que vale no tabuleiro começa com “' + answer[0] + '”.',
  clues[2] + '.',
  'O começo do nome é “' + answer.slice(0, Math.min(4, Math.max(2, Math.floor(answer.length / 2)))) + '…”.',
]));

export const themedTruth = makeThemedDeck((cards, theme) => cards.map(({ answer, clues }, index) => [
  theme + ' · ' + (index + 1),
  answer + ' corresponde à descrição “' + clues[2] + '”.',
  cards[(index + 4) % cards.length].answer + ' corresponde à descrição “' + clues[2] + '”.',
  cards[(index + 7) % cards.length].answer + ' corresponde à descrição “' + clues[2] + '”.',
]));

const themedTopQuestions = [
  'Qual opção você escolheria para abrir uma conversa sobre',
  'Qual opção você defenderia como a mais marcante em',
  'Qual opção você colocaria na capa de uma revista sobre',
  'Qual opção você usaria para apresentar a um amigo o tema',
  'Qual opção mais rende conversa numa mesa que gosta de',
  'Qual opção você colocaria em destaque numa exposição sobre',
  'Qual opção você gostaria de ver em um quiz sobre',
  'Qual opção você escolheria para estampar uma camiseta sobre',
  'Qual opção você reservaria para o grande final de um evento sobre',
  'Qual opção você colocaria num mural de lembranças sobre',
  'Qual opção seria sua aposta para representar',
  'Qual opção você indicaria primeiro num guia de',
];

export const themedTop5 = makeThemedDeck((cards, theme) => themedTopQuestions.map((question, index) => [
  question + ' ' + theme + '?',
  Array.from({ length: 8 }, (_, offset) => {
    const card = cards[(index + offset * 5) % cards.length];
    return [card.answer, ...card.aliases].join('/');
  }).join(';'),
]));

export const themedLimits = makeThemedDeck((_, theme) => {
  const [first, second, third, items] = themedSettings[theme];
  const offset = Object.keys(themedSettings).indexOf(theme);
  const boxes = 9 + offset;
  const stock = 120 + 12 * offset;
  const groups = 7 + offset;
  const initial = 64 + 9 * offset;
  const kits = 117 + 11 * offset;
  const percent = 25 + 5 * offset;
  const returned = 96 + 16 * offset;
  const rows = 6 + offset;
  const evenly = 172 + 20 * offset;
  const lots = 40 + 4 * offset;
  return [
    ['Para ' + first + ', foram separadas ' + boxes + ' caixas com 14 ' + items + ' em cada. Quantos itens foram separados?', boxes * 14, 'itens'],
    ['Antes de ' + second + ', havia ' + stock + ' ' + items + '. Um quarto foi reservado. Quantos ficaram disponíveis?', stock * 3 / 4, 'itens'],
    ['Em ' + third + ', ' + groups + ' grupos receberam 12 ' + items + ' cada, e sobraram 3. Quantos itens havia ao todo?', groups * 12 + 3, 'itens'],
    ['Para ' + first + ', havia ' + stock + ' ' + items + '. Duas equipes usaram 28 cada. Quantos sobraram?', stock - 56, 'itens'],
    ['Em ' + second + ', 3 caixas têm ' + groups + ' ' + items + ' cada e 5 caixas têm 11 cada. Quantos itens há no total?', 3 * groups + 55, 'itens'],
    ['Antes de ' + third + ', a organização tinha ' + initial + ' ' + items + '. O estoque dobrou e depois 17 foram usados. Quantos sobraram?', initial * 2 - 17, 'itens'],
    ['Para ' + first + ', foram reunidos ' + kits + ' itens do tipo ' + items + '. Quantos kits completos de 8 itens dá para montar?', Math.floor(kits / 8), 'kits'],
    ['Em ' + second + ', o total de ' + items + ' subiu de 100 para ' + (100 + percent) + '. Qual foi o aumento em porcentagem?', percent, '%'],
    ['Depois de ' + third + ', três quartos dos ' + returned + ' itens do tipo ' + items + ' foram devolvidos. Quantos foram devolvidos?', returned * 3 / 4, 'itens'],
    ['Para ' + first + ', foram organizadas ' + rows + ' fileiras de 13 ' + items + ' e 4 avulsos. Quantos itens ficaram disponíveis?', rows * 13 + 4, 'itens'],
    ['Em ' + second + ', ' + evenly + ' itens do tipo ' + items + ' foram repartidos igualmente entre quatro grupos. Quantos cada grupo recebeu?', evenly / 4, 'itens'],
    ['Antes de ' + third + ', havia ' + lots + ' ' + items + ' em cada um de três lotes. Um lote perdeu 15 itens. Quantos restaram no total?', lots * 3 - 15, 'itens'],
  ];
});
