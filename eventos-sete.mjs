// O servidor sorteia a carta. Apenas a carta revelada e o histórico vão para a mesa.
const common=[
  ['chuva','Tempestade tropical',86,'Rotas de água não cobram o passo adicional do terreno.','rain'],
  ['fogo','Queimada na mata',62,'Travessias de mata fechada custam 1 passo extra se houver penalidade de terreno.','ember'],
  ['sangue','Lua de sangue',52,'Selvagens ganham +2 de Poder. A Bênção da Mata protege os iniciantes. Naiá não é afetada.','ember'],
  ['noite','Noite dos encantados',91,'Evoluir custa 1 ponto de evolução a menos, até o mínimo de 1.','star'],
  ['feira','Feira itinerante',22,'Cada item do comerciante custa 1 ouro a menos, até o mínimo de 1.','gold'],
  ['bruma','Névoa encantada',29,'A escuridão não cobra o passo adicional do terreno.','mist'],
  ['mito','Despertar ancestral',15,'O primeiro encontro sem Bênção de cada viajante prioriza uma mítica disponível na pilha de primeira forma.','star'],
  ['vento','Vento de cauda',10,'Cada viajante começa com 2 passos extras.','mist'],
  ['festa','Festa no terreiro',85,'Comece com +2 de Compra. Use em ofertas ou interações.','gold'],
  ['canto','Canto do uirapuru',90,'No começo do turno, cure 2 de vida da criatura líder de pé.','star'],
  ['trilha','Rastro da Caipora',26,'Ganhe +2 na primeira tentativa de captura comum deste turno.','leaf'],
  ['treino','Roda de capoeira',84,'Comece com 2 de Preparo para gastar em batalha.','ember'],
  ['sorte','Chuva de moedas',53,'No início do turno, receba 2 moedas se puder ganhar ouro.','gold'],
  ['via','Mensageiro do vento',42,'Compre uma carta de ação extra na abertura do turno.','mist'],
  ['caminho','Caminho de volta',63,'Quem começa o turno carregando um encanto recebe 2 passos.','star'],
  ['bau','Baú de fundo falso',89,'O primeiro baú pequeno aberto neste turno concede também 2 de Compra.','gold'],
  ['cacada','Caçada de Anhangá',11,'Ao derrotar sua primeira selvagem neste turno, ganhe 1 ponto de evolução.','leaf'],
  ['eco','Eco dos ancestrais',43,'Quem começa no santuário recebe 1 ponto de evolução.','star']
];
const forest=[
  ['atalho','Pegadas ao contrário',5,'A mata fechada não cobra o passo adicional do terreno.','leaf'],
  ['ouro','Veio da Mãe-do-Ouro',53,'O primeiro baú pequeno rende mais 3 moedas se puder ganhar ouro.','gold'],
  ['guarana','Colheita de guaraná',44,'Comece com 1 de Preparo e 1 passo extra.','leaf'],
  ['jarro','Redemoinho do Saci',85,'Abrir o primeiro jarro do turno devolve 2 de Compra.','mist'],
  ['seiva','Seiva da floresta',78,'No início do turno, cada criatura de pé recupera 1 de vida.','leaf'],
  ['bando','Bando de gralhas',42,'Cada criatura de reserva de pé concede 1 de Compra no início do turno.','leaf']
];
const lake=[
  ['porto','Procissão das canoas',24,'Comece o turno num porto para ganhar 2 de Compra e 1 passo.','rain'],
  ['perola','Pérolas do fundo',92,'Usar a ação de um porto rende também 2 moedas se puder ganhar ouro.','gold'],
  ['corrente','Correnteza do boto',19,'Com uma líder de Água, comece com 2 passos e 1 de Preparo extras.','rain'],
  ['reflexo','Reflexo de Naiá',92,'Comece com 1 ponto de evolução na cheia ou 2 de Compra na vazante.','star'],
  ['igarape','Banho de igarapé',12,'Se começar em água ou num porto, cure 3 de vida de cada criatura de pé.','rain'],
  ['remo','Remada ao luar',45,'Usar a ação de um porto concede também 2 passos.','mist']
];
export const deckFor=map=>[...common,...(map==='lua'?lake:forest)];
export function nextEvent(g,round,shuffle){
  if(!g.events||round%3)return null;
  const pool=deckFor(g.mapId);
  if(!g.eventDeck?.length){
    g.eventDeck=shuffle(pool.map(([id])=>id));
    if(g.eventDeck.at(-1)===g.history?.[0]?.id)g.eventDeck.reverse();
  }
  const id=g.eventDeck.pop();
  const [,name,art,rule,theme]=pool.find(row=>row[0]===id);
  const card={id,name,art,rule,theme,round};
  g.history=[card,...(g.history||[]).slice(0,5)];
  return card;
}
export function openingEvent(q,id,{heal,coins,port,wet,water,sanctuary,low}){
  const [lead,...reserves]=q.team;
  switch(id){
    case 'vento':q.mv+=2;break;
    case 'festa':q.pc+=2;break;
    case 'canto':heal(q,lead,2);break;
    case 'treino':q.prep=2;break;
    case 'sorte':coins(q,2);break;
    case 'caminho':if(q.item!=null)q.mv+=2;break;
    case 'eco':if(sanctuary)q.pe++;break;
    case 'guarana':q.mv++;q.prep++;break;
    case 'seiva':for(const u of q.team)heal(q,u,1);break;
    case 'bando':q.pc+=reserves.filter(u=>u.hp).length;break;
    case 'porto':if(port){q.pc+=2;q.mv++}break;
    case 'corrente':if(water){q.mv+=2;q.prep++}break;
    case 'reflexo':if(low)q.pc+=2;else q.pe++;break;
    case 'igarape':if(port||wet)for(const u of q.team)heal(q,u,3);break;
  }
}
