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

export const themedSettings = {
  'Dia a dia': ['uma ida ao mercado', 'uma manhã de segunda-feira', 'uma faxina em casa', 'itens da lista de compras'],
  'Música brasileira': ['uma noite de karaokê', 'um show de música brasileira', 'uma roda de samba', 'faixas de um disco'],
  'Sabores e lanches': ['uma feira livre', 'uma visita à padaria', 'uma festa de aniversário', 'porções de lanche'],
  'TV brasileira': ['uma maratona de novelas', 'um programa de auditório', 'uma noite de televisão em família', 'capítulos de novela'],
  'Festas e tradições': ['uma festa junina', 'uma noite de Réveillon', 'uma reunião de amigo secreto', 'enfeites de festa'],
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
    'Um som que você ouviria em ' + setting,
    'Uma frase para dizer antes de ' + setting,
    'Uma cena que você filmaria em ' + setting,
    'Uma reação depois de ' + setting,
    'Uma lembrança que você traria de ' + setting,
    'Uma pessoa que você convidaria para ' + setting,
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

export const themedRace = makeThemedDeck(cards => cards.map(({ answer, aliases, clues, blocked }) => [
  [answer, ...aliases].join('|'),
  clues[0] + '.',
  clues[1] + '.',
  'Uma associação útil é “' + blocked[0] + '”.',
  clues[2] + '.',
  'Duas pistas para fechar: “' + blocked.slice(1).join('” e “') + '”.',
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
