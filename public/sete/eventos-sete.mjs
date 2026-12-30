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
const sertao=[
  ['garoa','Chuva de São José',92,'Ao começar o turno, receba 2 águas. Até as cacimbas secas voltam a correr.','rain'],
  ['couro','Gibão de couro',54,'A sede não aumenta o custo do primeiro trecho. Ganhe 1 de Preparo.','gold'],
  ['romaria','Romaria das lanternas',67,'Ganhe 2 passos se começar no santuário ou 1 passo nos outros locais.','star'],
  ['barro','Barro de cacimba',49,'Ao encher o cantil, cure 2 de vida de cada criatura de pé.','rain'],
  ['canga','Caravana dos tropeiros',27,'A caravana concede 2 pontos de evolução em vez de 1.','gold'],
  ['redemoinho','Poeira vermelha',85,'A primeira travessia por trilha normal custa +1 passo se for seu primeiro movimento.','ember'],
  ['sombra','Sombra do juazeiro',43,'Encher o cantil é grátis. A água continua limitada a 4.','leaf'],
  ['repente','Desafio de repentistas',90,'O primeiro item comprado no comerciante rende 2 de Compra.','gold'],
  ['vigilia','Vigília das almas',39,'Comece com 2 de Preparo à noite ou 1 durante o dia.','mist'],
  ['umbuzeiro','Frutos do umbuzeiro',40,'Ganhe 1 água e cure 1 de vida da líder de pé no início do turno.','leaf'],
  ['lampiao','Lampião de estrada',38,'A escuridão não cobra o passo de terreno. Receba 1 de Compra.','ember'],
  ['bento','Bênção dos vaqueiros',18,'Beber do cantil concede 3 passos em vez de 2.','star']
];
export const deckFor=map=>[...common,...(map==='sertao'?sertao:map==='lua'?lake:forest)];
export function nextEvent(g,round,shuffle){
  const interval=g.rules?.interval??(g.mapId==='sertao'?1:3);
  if(!g.events||!interval||round<2||round%interval)return null;
  const pool=deckFor(g.mapId).filter(([id])=>id!=='mito'||(g.rules?.myths??'deck')==='deck');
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
export function openingEvent(q,id,{heal,coins,port,wet,water,sanctuary,low,night}){
  const [lead,...reserves]=q.team;
  switch(id){
    case 'garoa':q.flask=Math.min(4,q.flask+2);break;
    case 'couro':q.prep++;break;
    case 'romaria':q.mv+=sanctuary?2:1;break;
    case 'vigilia':q.prep+=night?2:1;break;
    case 'umbuzeiro':q.flask=Math.min(4,q.flask+1);heal(q,lead,1);break;
    case 'lampiao':q.pc++;break;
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
