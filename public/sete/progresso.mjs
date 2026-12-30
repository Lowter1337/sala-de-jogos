// Reservamos índices negativos no registro para não alterar os IDs do bestiário.
const regions=[
  ['mata','Mata dos Encantos','Caminhante da Mata','jade'],
  ['lua','Lago da Lua','Navegante do Luar','moon'],
  ['sertao','Sertão das Almas','Alma do Sertão','ember']
];
const xpValues={games:20,wins:20,draws:10,deliveries:5,quests:10};
const score=row=>Object.entries(xpValues).reduce((total,[key,n])=>total+(row[key]||0)*n,0);
export function finishRecords(game,record){
  const index=regions.findIndex(([id])=>id===game.mapId);
  if(index<0||!record)return;
  for(const q of game.seats){
    const result={};
    const add=kind=>{
      record(q.id,-1-index,kind);
      result[kind]=(result[kind]||0)+xpValues[kind];
    };
    add('games');
    if(game.winners.includes(q.id))add(game.winners.length===1?'wins':'draws');
    if(q.story){
      for(const id of q.story.done)add('quests');
      if(q.story.coins)record(q.id,-1-index,'encantos'+q.story.coins);
    }else if(q.mission?.done)add('quests');
    for(const item of q.delivered)add('deliveries');
    q.journeyXP=result;
  }
}
export function levelRank(level){
  return [[25,'Lenda dos Encantos'],[15,'Guardião das Lendas'],[10,'Mestre das Trilhas'],[5,'Desbravador'],[1,'Viajante']].find(([n])=>level>=n)[1];
}
export function progress(raw,selected=''){
  const entries=Object.fromEntries(Object.entries(raw).filter(([id])=>Number(id)>=0));
  const maps=regions.map(([id,name],i)=>{
    const {games=0,wins=0,draws=0,deliveries=0,quests=0}=raw[-1-i]||{};
    const bonus=Object.entries(raw[-1-i]||{}).reduce((n,[k,v])=>n+(/^encantos\d+$/.test(k)?Number(k.slice(8))*v:0),0);
    return {id,name,...(bonus?{bonus}:{}),games,wins,draws,deliveries,quests,xp:score({games,wins,draws,deliveries,quests})};
  });
  const sum=key=>maps.reduce((n,r)=>n+r[key],0);
  const career={maps,...(maps.some(r=>r.bonus)?{bonus:maps.reduce((n,r)=>n+(r.bonus||0),0)}:{}),games:sum('games'),wins:sum('wins'),draws:sum('draws'),deliveries:sum('deliveries'),quests:sum('quests'),xp:sum('xp')};
  const records=Object.values(entries);
  const count=kind=>records.filter(r=>r[kind]).length;
  const xp=career.xp+records.length*10+count('captured')*15+count('evolved')*20+
    count('fused')*30+count('won')*5+count('assisted')*5;
  const level=1+Math.floor(xp/100);
  const rewards=[
    ['trilha','Pé na Trilha','Escolha a primeira criatura inicial.',!!count('starter'),'jade'],
    ['guia','Guia dos Encantos','Descubra 10 formas.',records.length>=10,'amber'],
    ['agua','Voz das Águas','Complete a linhagem da Iara.',[7,8,6].every(i=>entries[i]),'azure'],
    ['mata','Guardião da Mata','Complete a linhagem do Curupira.',[4,3,5].every(i=>entries[i]),'jade'],
    ['fogo','Chama Ancestral','Complete a linhagem do Boitatá.',[2,1,0].every(i=>entries[i]),'ember'],
    ['lenda','Caçador de Mitos','Vença uma mítica selvagem.',[15,18,26,34,70].some(i=>entries[i]?.won),'amber'],
    ['lua','Luar de Naiá','Derrote Naiá ou receba o prêmio de apoio.',!!(entries[96]?.won||entries[96]?.assisted),'moon'],
    ['par','Dois em Um','Realize a fusão do Pastoreio Encantado.',!!entries[68]?.fused,'moon']
  ].map(([key,title,rule,earned,frame])=>({key,title,rule,earned,frame}));
  for(const [i,[id,name,title,frame]] of regions.entries()){
    rewards.push({key:'travel-'+id,title,frame,rule:'Vença 3 partidas em '+name+'.',earned:maps[i].wins>=3});
  }
  for(const [key,title,rule,earned,frame] of [
    ['three','Senhor das Três Terras','Vença nos três mapas.',maps.every(m=>m.wins>0),'amber'],
    ['courier','Mensageiro dos Encantos','Entregue 10 itens de objetivo.',career.deliveries>=10,'azure'],
    ['secret','Confidente da Mata','Conclua 5 missões secretas.',career.quests>=5,'jade'],
    ...[5,10,15,25].map(n=>['rank-'+n,levelRank(n),'Alcance o nível '+n+'.',level>=n,n===25?'amber':'moon'])
  ])rewards.push({key,title,rule,earned,frame});
  const equipped=rewards.find(r=>r.earned&&r.key===selected);
  return {entries,xp,level,rank:levelRank(level),career,rewards,style:equipped?{key:selected,title:equipped.title,frame:equipped.frame}:null};
}

export const catalog=[
  ['rasga','figure','Rasga-Mortalha',120],
  ['boto','figure','Boto-cor-de-rosa',135],
  ['bumba','figure','Boi-Bumbá',150],
  ['cuca','figure','Cuca',165],
  ['vitoria','base','Vitória-régia',45],
  ['sol','base','Sol do Sertão',60],
  ['cristal','base','Cristais do rio',75],
  ['sombra','base','Órbita lunar',90],
  ['cipo','frame','Cipó de jade',30],
  ['coral','frame','Coral da Iara',45],
  ['coroa','frame','Coroa solar',75],
  ['eclipse','frame','Eclipse de Naiá',100],
  ['floresta','banner','Verde da Mata',30],
  ['luar','banner','Luar no lago',50],
  ['agreste','banner','Sol do Sertão',50],
  ['segredo','banner','Lago encantado',80],
  ['lumes','trail','Vaga-lumes',45],
  ['ondas','trail','Espuma de rio',60],
  ['fagulhas','trail','Fagulhas do Boitatá',75],
  ['estrelas','trail','Poeira de estrelas',100]
].map(([id,slot,name,price])=>({id,slot,name,price}));

// Créditos vêm dos resultados já gravados. Cada item guarda o preço pago.
export const coinsFor=({games=0,wins=0,draws=0,bonus=0})=>bonus+30*games+15*wins+5*draws;
export function wallet(book,inventory={}){
  const {paid={},slots={}}=inventory;
  const earned=coinsFor(book.career);
  const equipped={};
  for(const {id,slot} of catalog)if(Object.hasOwn(paid,id)&&slots[slot]===id)equipped[slot]=id;
  return {earned,balance:earned-Object.values(paid).reduce((sum,n)=>sum+n,0),owned:Object.keys(paid),equipped};
}
export function shopChange(book,inventory={},op,id){
  const item=catalog.find(i=>i.id===id);
  if(!item)throw Error('Item visual indisponível.');
  const {balance,owned,equipped}=wallet(book,inventory);
  const paid={...inventory.paid};
  if(op==='buy'){
    if(owned.includes(id))throw Error('Este item já está na sua coleção.');
    if(balance<item.price)throw Error('Saldo insuficiente para esta compra.');
    paid[id]=item.price;
  }else if(!owned.includes(id)||!['wear','remove'].includes(op))throw Error('Item não adquirido.');
  if(op==='remove'){
    if(equipped[item.slot]!==id)throw Error('Este item já foi retirado.');
    delete equipped[item.slot];
  }else equipped[item.slot]=id;
  return {paid,slots:equipped};
}
