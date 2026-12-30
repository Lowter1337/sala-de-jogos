// Prestige belongs to the match. Cosmetic currency and account XP are separate.
export const laurels=[
 ['capture','Mestre das Feras',8],['duel','Campeão da Mata',10],
 ['delivery','Guardião dos Encantos',12],['mission','Senhor das Lendas',10],
 ['evolution','Mestre da Evolução',8],['myth','Caçador de Míticos',10]
]
export const awards={
 capture:['Captura comum',3,'capture'],rare:['Captura mítica',10,'capture'],
 second:['Evolução para a segunda forma',4,'evolution'],third:['Evolução para a terceira forma',7,'evolution'],
 wild1:['Vitória selvagem · primeira forma',1],wild2:['Vitória selvagem · segunda forma',2],
 wild3:['Vitória selvagem · terceira forma',4],myth:['Vitória sobre mítica',8,'myth'],
 duel:['Nocaute em duelo',5],kill:['Eliminação de rival',12],leader:['Eliminação do líder',5],
 steal:['Roubo de Encanto',8],chapter:['Capítulo concluído',3],mission:['Missão completa',10,'mission'],
 chest:['Baú',1],jar:['Jarro do Saci',3],boss:['Guardião do mapa',15],
 delivery:['Encanto entregue',null,'delivery'],wildDeath:['Último coração contra selvagem',-5],
 death:['Último coração em duelo',-8],loaded:['Eliminação com Encanto',-5]
}
export function initPrestige(g){
 if(g.rules.mode!=='stories')return
 g.prestige={target:g.rules.pp,cooling:[],titles:{},recent:[],players:g.seats.map(q=>({
  id:q.id,base:0,total:0,counts:{},sources:{},titles:[],rounds:{}
 }))}
}
export function points(g,q,key,amount,rival){
 const data=g.prestige
 if(!data)return
 const row=data.players.find(p=>p.id===q.id)
 const [label,value,count]=awards[key]
 if(rival){
  const round=Math.ceil(g.turn/g.seats.length),slot=key+'_'+rival.id
  if(row.rounds[slot]===round)return
  row.rounds[slot]=round
 }
 const delta=Math.max(-row.base,amount??value)
 row.base+=delta
 if(count)row.counts[count]=(row.counts[count]||0)+1
 const source=row.sources[key]??={value:0,times:0}
 source.value+=delta;source.times++
 data.recent.unshift({turn:g.turn,id:q.id,label,delta})
 data.recent.length=Math.min(18,data.recent.length)
}
export function duelTitle(g,winner,loser){
 if(!g.prestige)return
 const row=g.prestige.players.find(p=>p.id===winner.id)
 const round=Math.ceil(g.turn/g.seats.length),key='won_'+loser.id
 if(row.rounds[key]===round)return
 row.rounds[key]=round
 row.counts.duel=(row.counts.duel||0)+1
}
export function settle(room,log){
 const g=room.seven,data=g.prestige
 for(const seat of g.seats){
  const chapters=seat.story?.chapters||0,done=seat.story?.done.length||0
  while((seat.paidChapters||0)<chapters){points(g,seat,'chapter');seat.paidChapters=(seat.paidChapters||0)+1}
  while((seat.paidMissions||0)<done){points(g,seat,'mission');seat.paidMissions=(seat.paidMissions||0)+1}
 }
 const {players}=data
 for(const p of players)p.titles=[]
 for(const [key,label] of laurels){
  const max=Math.max(...players.map(p=>p.counts[key]||0))
  const leaders=players.filter(p=>max&&p.counts[key]===max)
  const owner=leaders.length===1?leaders[0]:null
  const prev=data.titles[key]
  if(owner)owner.titles.push(key)
  if(owner?.id!==prev){
   if(owner)log(g,room.players.find(p=>p.id===owner.id).name+' conquistou o título '+label+'.')
   else if(prev)log(g,label+' em disputa. Bônus suspenso por empate.')
   data.titles[key]=owner?.id
  }
 }
 for(const p of players){
  const player=room.players.find(q=>q.id===p.id)
  const ready=p.total>=data.target
  p.total=p.base+laurels.reduce((sum,[key,,value])=>sum+(p.titles.includes(key)?value:0),0)
  player.score=p.total
  if(g.rules.roundLimit)continue
  if(!ready&&p.total>=data.target)log(g,player.name+' pode realizar o Ritual de Ascensão em um santuário!')
  if(ready&&p.total<data.target)log(g,player.name+' caiu abaixo da meta de Prestígio.')
 }
}
export function returnEncantos(g,sites,rnd,log){
 if(!g.prestige)return
 const round=Math.ceil(g.turn/g.seats.length)
 const free=sites.filter(i=>g.goals[i]==null&&!g.lost?.some(x=>x.sites.includes(i)))
 g.prestige.cooling=g.prestige.cooling.filter(({item,due})=>{
  if(round<due||!free.length)return true
  const [site]=free.splice(rnd(free.length),1)
  g.goals[site]=item
  log(g,'Um Encanto voltou ao ponto '+(sites.indexOf(site)+1)+' do D12.')
  return false
 })
}
export function publicPrestige(g){
 const d=g.prestige
 if(!d)return
 return {target:d.target,players:d.players.map(({rounds,...row})=>row),recent:d.recent,
  returns:d.cooling.map(c=>c.due).sort((a,b)=>a-b)}
}
