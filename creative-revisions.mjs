import { themedSettings } from './thematic-decks.mjs';

const creativeSpelling = {
  voce: 'você', voces: 'vocês', tambem: 'também', nao: 'não', alguem: 'alguém', ninguem: 'ninguém',
  dificil: 'difícil', facil: 'fácil', ate: 'até', apos: 'após', onibus: 'ônibus', proximo: 'próximo',
  proxima: 'próxima', qualque: 'qualquer', cual: 'qual', concerteza: 'com certeza', compricou: 'complicou',
  perguntra: 'pergunta', pergunata: 'pergunta', aconteçeu: 'aconteceu', acontecu: 'aconteceu',
  porquue: 'porque', respota: 'resposta', responsta: 'resposta', escrevel: 'escreveu',
};

export function correctCreativeQuestion(text) {
  const clean = text.trim().replace(/\s+/g, ' ').replace(/\s+([,.;?!])/g, '$1')
    .replace(/\p{L}+/gu, word => {
      const correction = creativeSpelling[word.toLocaleLowerCase('pt-BR')];
      if (!correction) return word;
      if (word === word.toLocaleUpperCase('pt-BR')) return correction.toLocaleUpperCase('pt-BR');
      return word[0] === word[0].toLocaleUpperCase('pt-BR')
        ? correction[0].toLocaleUpperCase('pt-BR') + correction.slice(1) : correction;
    }).replace(/\p{L}/u, letter => letter.toLocaleUpperCase('pt-BR'));
  return clean && clean.replace(/[.!?]+$/, '') + '?';
}

const defaultCreativeScenes = {
  'Dia a dia': ['uma mudança de planos', 'uma visita inesperada', 'uma reunião de família'],
  'Comida': ['um almoço de família', 'um teste de receita', 'o último pedido da noite'],
  'Futebol e esportes': ['uma final com a turma', 'um treino importante', 'uma coletiva depois do jogo'],
};
const generalCreativeScenes = ['uma aposta entre amigos', 'uma missão em grupo', 'um encontro com a turma'];

const creativeTemplates = {
  quantity: [
    'Quantas tentativas você precisou fazer em ', 'Quanto você gastou para salvar ',
    'Qual era o número mínimo de pessoas para ', 'Quantas vezes você mudou de ideia durante ',
    'Com quanto você topava começar ', 'A que distância a turma ficou durante ',
  ],
  time: [
    'Quando você percebeu que já era hora de sair de ', 'Em que momento você resolveu voltar para ',
    'Quando o plano começou a desandar em ', 'A partir de quando você podia contar o que aconteceu em ',
    'Em que hora alguém finalmente pediu ajuda em ', 'Até quando fazia sentido esperar por ',
  ],
  cause: [
    'Por que você ficou encarregado de ', 'Por que ninguém levou a sério seu aviso durante ',
    'Por que seu primeiro plano não funcionou em ', 'Por que resolveram mudar as regras de ',
    'Qual foi a desculpa para adiar ', 'Por que você recebeu uma segunda chance em ',
  ],
  condition: [
    'Em que condições você aceitaria repetir ', 'Qual foi sua exigência para participar de ',
    'Qual regra você acrescentaria antes de ', 'O que precisava acontecer antes de você voltar para ',
    'Em que situação você mudaria de ideia sobre ', 'O que faltava resolver para dar início a ',
  ],
  place: [
    'Em que lugar você procuraria ajuda durante ', 'Onde você combinou de encontrar a turma antes de ',
    'Onde foi parar o que você precisava para ', 'Em que lugar você resolveu ficar durante ',
    'Onde deixaram o aviso que valia para ', 'Em que lugar você contou o que aconteceu em ',
  ],
  general: [
    'Qual foi a parte mais estranha de ', 'O que você disse quando pediram uma explicação durante ',
    'Que frase poderia servir de legenda para a foto de ', 'O que deu mais trabalho do que você esperava em ',
    'Qual foi o plano B para ', 'O que a turma anotou para lembrar depois de ',
    'Que conselho você daria a quem vai participar de ', 'Qual foi a última recomendação antes de ',
    'O que virou piada entre seus amigos depois de ', 'O que ninguém achou que ouviria em ',
    'Qual era o detalhe que faltava para entender ', 'O que você tentou explicar no meio de ',
  ],
};

export function creativeDecoyQuestions(answer, theme) {
  const first = answer.toLocaleLowerCase('pt-BR').trim();
  let form = 'general';
  if (/^(?:\d|um[a]? |dois |duas |três |quatro |cinco |meia |metade |nada menos)/u.test(first)) form = 'quantity';
  else if (/^(?:só se |apenas se |desde que |depende)/u.test(first)) form = 'condition';
  else if (/^(?:só depois |depois |antes |hoje |amanhã |às |de manhã)/u.test(first)) form = 'time';
  else if (/^(?:porque |por causa |para |já que )/u.test(first)) form = 'cause';
  else if (/^(?:na |no |em |dentro |atrás |debaixo |lá )/u.test(first)) form = 'place';
  const scenes = (themedSettings[theme] ?? defaultCreativeScenes[theme] ?? generalCreativeScenes).slice(0, 3);
  return creativeTemplates[form].flatMap(prefix => scenes.map(scene => (prefix + scene)
    .replace(/\bde a /g, 'da ').replace(/\bde o /g, 'do ').replace(/\bem a /g, 'na ')
    .replace(/\bem o /g, 'no ').replace(/\ba o /g, 'ao ') + '?'));
}
