import {livro} from './lendas.mjs'
import {fighters as C,roundOf} from './naia.mjs'
import {cards,isEncounter,isAltar,replenish} from './feira.mjs'
import {docks,portNames} from './mapas.mjs'
const {missoes,artefatos}=livro
// Chapter tags are mission ID × 10 + completed chapters. Only the engine
// executes callbacks. Saved decisions contain plain data and are rebuilt on resume.
const spec=id=>missoes[id-1], art=id=>artefatos[id-1], label=k=>cards[k]?.[0]??'—'
const action=k=>k&&!isEncounter(k)&&!isAltar(k)
const penalty=k=>/penalidade/i.test(cards[k][4])&&k.startsWith('IN')
const tag=(q)=>q.mission?.id*10+q.mission?.count
const distinct=(a,k)=>{if(!a.includes(k))a.push(k);return a.length}
const offer=m=>({id:m.id,key:'lenda'+m.id,name:m.nome,rule:m.capitulos[0].objetivo,target:3,art:'missao-'+String(m.id).padStart(2,'0')})
export function dealStories(map,rnd,done=[],g){
 const pool=missoes.filter(m=>m.mapas.includes(({mata:'M',lua:'L',sertao:'S'})[map])&&!(m.id===4&&g&&jars(g)<3))
 const choices=[]
 for(const level of ['Comum','Rara','Épica']){
  const left=pool.filter(m=>!choices.includes(m)&&m.id!==done.at(-1))
  const fresh=left.filter(m=>!done.includes(m.id)),set=fresh.length?fresh:left
  const group=set.filter(m=>m.dificuldade===level||level==='Épica'&&m.dificuldade==='Lendária')
  const bag=group.length?group:set
  choices.push(bag[rnd(bag.length)])
 }
 return choices.map(offer)
}
function jars(g,m){return Object.keys(g.loot).filter(i=>g.jarSites?.includes(+i)||g.pactAt[i]).filter(k=>g.loot[k]?.length&&+k!==m?.first&&!m?.sites.includes(+k)).length}
export function equipped(p,id){return !!p.story?.active.includes(id)}
function path(env,p,start,end,skip=false){
 const seen=new Set([start]),queue=[[start]]
 for(const route of queue){
  const last=route.at(-1)
  if(last===end)return route.slice(1)
  for(const r of env.adj(p,last)){
   if(r.locked||seen.has(r.to)||skip&&['santuario','batalha-obrigatoria'].includes(env.at[r.to].icon))continue
   seen.add(r.to);queue.push([...route,r.to])
  }
 }
}
export function travelStory(g,p,r,env){
 const s=p.story
 if(!s)return
 const closer=to=>to!=null&&(path(env,p,r.to,to)?.length??Infinity)<(path(env,p,p.pos,to)?.length??Infinity)
 const dest=id=>g.seats.find(q=>q.id===id)?.pos
 const dark=r.type==='rota-escuridao'
 if(r.extraTerrain&&(r.water&&[51,52].includes(tag(p))||dark&&s.light))r.cost=Math.max(1,r.cost-1)
 if(s.back&&r.to===p.previous)r.cost=Math.min(r.cost,1)
 if(s.tooth&&p.prep&&r.extraTerrain&&(r.forest||dark)&&r.cost>1){r.cost--;r.tooth=true}
 if(s.freeWater&&r.water){r.cost=0;r.freeWater=true}
 if(s.hunt&&closer(dest(s.hunt))){r.cost=0;r.pursuit=true}
 for(const [key,valid] of [['chase',s.chase&&closer(dest(p.mission.rival))],['riverStep',r.water],['repeatStep',s.seen.includes(r.to)],['returnStep',s.tunnelMarks?.some(closer)]]){
  if(valid&&s[key]&&r.cost){const n=Math.min(s[key],r.cost);r.cost-=n;(r.paidBy??={})[key]=n}
 }
 if(g.seats.some(q=>q.mission?.fires?.includes(r.to)))r.cost++
}
export function setupStory(g,q,t,env){
 q.story??={active:[],bag:[],done:[],queue:[],seen:[q.home],used:{},coins:0,history:[],turn:{}}
 q.mission={...t,count:0,sites:[],n:0}
 if(t.id===6){
  q.mission.fires=env.board.houses.filter(h=>h.icon==='descanso').map(h=>h.id).sort((a,b)=>(path(env,q,q.pos,a)?.length??999)-(path(env,q,q.pos,b)?.length??999)).slice(0,2)
  env.log(g,'Focos de incêndio em '+q.mission.fires.join(' e ')+'.')
 }
}
export function story(g,q,e,event='',x={}){
 const s=q?.story
 if(!s)return
 const m=q.mission,k=tag(q),book=spec(m.id),pos=x.to??q.pos,icon=e.at[pos].icon,rest=icon==='descanso',safe=icon==='santuario',neutral=icon==='casa-neutra',shop=icon==='comerciante',port=e.board.id==='lua'&&docks[pos],sky=e.board.id==='sertao'&&e.desert(g,q)
 const rivals=g.seats.filter(t=>t!==q),lead=q.team[0],ready=q.team.filter(u=>u.hp),turn=s.turn
 const has=n=>equipped(q,n),note=text=>{s.history.unshift(text);s.history.length=Math.min(12,s.history.length)}
 const log=t=>e.log(g,t),heal=(u,n)=>{if(u?.hp)e.heal(q,u,n)},gold=n=>e.coins(q,n)
 const queue=(type,data={})=>s.queue.push({type,...data})
 const prep=n=>q.prep=Math.min(3,q.prep+n)
 const give=(mv=0,pc=0,draw=0,pe=0,pr=0)=>{
  q.pe+=pe
  if(g.seats[g.index]!==q||event==='end'||q.restoring){for(const [key,n] of Object.entries({mv,pc,draw,pr}))s[key]=(s[key]||0)+n}
  else{q.mv+=mv;q.pc+=pc;if(draw)e.draw(q,draw);if(pr)prep(pr)}
 }
 const once=n=>has(n)&&!turn[n]&&(turn[n]=true)

 const pick=(pile='rel',n=3,num=1)=>{
  const list=e.drawMarket(pile,n)
  if(list.length<num)gold(2*(num-list.length))
  if(list.length===1&&pile==='pot'&&q.potions.length<3){q.potions.push(list[0]);note('Poção · '+label(list[0]));return}
  if(list.length)queue('gift',{pile,list,num:Math.min(num,list.length)})
 }
 const pot=(n=1,num=1)=>pick('pot',n,num)
 const award=id=>{
  if(!s.bag.includes(id)){s.bag.push(id);if(s.active.length<3)s.active.push(id);note('Artefato · '+art(id).nome)}
  else if(s.bag.length===40)gold(3)
  else queue('duplicate',{ids:e.shuffle(artefatos.map(a=>a.id).filter(i=>!s.bag.includes(i))).slice(0,3)})
 }
 const vitrine=(limit,mode='discard')=>queue('offer',{limit,mode})
 const peek=(pile,n=1)=>queue('peek',{pile,n})
 const mark=()=>queue('mark')
 const restore=()=>ready.forEach(u=>heal(u,100))
 const set=(key,n=1)=>s[key]=(s[key]||0)+n
 const on=key=>event===key
 const atMark=pos===m.mark
 const sit=(a,n)=>distinct(m.sites,a)>=n
 const tick=n=>++m.n>=n
 function complete(extra=false){
  if(m.done||m.last===g.serial)return
  if(g.prestige)s.chapters=(s.chapters||0)+1
  const chapter=book.capitulos[m.count++]
  m.n=0;m.sites=[];m.last=g.serial;m.since=roundOf(g)
  note(chapter.titulo+' · '+chapter.recompensa)
  switch(k){
   case 10:give(2,0,0,1);s.capture=2;break
   case 11:heal(lead,100);give(0,3,2);log(q.name+' começou uma escolta.');break
   case 12:give(0,0,0,3);pot();pick();break
   case 20:give(2,3);s.discount=2;break
   case 21:gold(4);give(0,0,2);pot();log('Cobiça · derrube uma criatura de '+q.name+' para roubar ouro.');break
   case 22:pick();gold(20);give(0,3);break
   case 30:give(3,0,0,0,2);s.power=2;m.rival=rivals[e.rnd(rivals.length)].id;s.chase=2;log(q.name+' marcou '+rivals.find(t=>t.id===m.rival).name+'.');break
   case 31:restore();give(0,0,3,3);s.chase=0;log('Caçada aberta · interrompam a sequência de '+q.name+'!');break
   case 32:pick();give(0,0,0,5,3);queue('tele');break
   case 40:give(3,3);if(g.loot[m.first]?.length)e.grantLoot(g.loot[m.first].pop(),m.first);break
   case 41:s.clean=m.pact;gold(5);give(0,0,2);log(q.name+' soltou as travessuras do Saci.');break
   case 42:pick();pot(4,2);gold(10);break
   case 50:give(4,0,0,2);break
   case 51:s.evolve='any';give(0,3);log(q.name+' aprendeu o canto da Iara.');break
   case 52:pick();pot(3);q.pe+=4;gold(10);break
   case 60:m.rain=2;break
   case 61:restore();queue('shield');break
   case 62:delete m.fires;queue('guardian');break
   case 70:queue('order',{n:3});break
   case 71:heal(q.team[1],2);set('mv',Math.min(2,q.mv));break
   case 72:vitrine(4,'deck');break
   case 80:m.slots=[];queue('slots');break
   case 81:queue('bottom');break
   case 82:queue('purge');break
   case 90:s.canoe=1;break
   case 91:pot(3);break
   case 92:queue('recover',{limit:6});give(1);break
   case 100:prep(1);queue('reserve');break
   case 101:s.waterPass=true;break
   case 102:queue('market');break
   case 110:queue('bronze');s.dig=true;break
   case 111:queue('metal');mark();break
   case 112:s.bell=true;break
   case 120:s.water=true;break
   case 121:s.nextHouse=2;break
   case 122:queue('brew');break
   case 130:queue('candles');break
   case 131:s.goldGuard=true;break
   case 132:pot(3);queue('remove');break
   case 140:{const i=q.discard.findLastIndex(c=>/movimento/i.test(cards[c][4]));if(i>=0)q.deck.push(...q.discard.splice(i,1));break}
   case 141:{const n=q.hand.length;give(0,0,3);for(let i=1;i<q.hand.length-n;i++)queue('return');mark();break}
   case 142:gold(Math.min(8,turn.kinds.length*2));q.team.slice(1).forEach(u=>heal(u,2));break
   case 150:s.renew=true;break
   case 151:queue('heart');break
   case 152:queue('convert');vitrine(5);break
   case 160:give(1);set('mv');break
   case 161:peek('wild');break
   case 162:s.chest=true;give(0,0,1);break
   case 170:queue('seed');s.catch=1;m.extra=q.team.length>=2;break
   case 171:s.swapNext=true;break
   case 172:queue('garden');break
   case 180:s.riverStep=2;break
   case 181:queue('cure');s.portCredit=1;break
   case 182:s.search=true;gold(3);break
   case 190:s.naia=2;break
   case 191:heal(lead,5);prep(2);break
   case 192:s.moon=true;pick();break
   case 200:if(x.choice==='gold')q.pe++;else if(q.relics.includes('RJ-06'))prep(1);else gold(2);break
   case 201:s.scale=true;mark();break
   case 202:if(s.scale)gold(2);delete s.scale;vitrine(6,'potion');break
   case 210:peek('bird');break
   case 211:s.sip=true;break
   case 212:q.flask=4;queue('well');break
   case 220:m.dig=true;break
   case 221:q.flask=Math.min(4,q.flask+1);prep(2);m.free=true;break
   case 222:queue('bones');break
   case 230:s.song=true;break
   case 231:queue('save');break
   case 232:if(m.pot)queue('gift',{pile:'pot',list:[m.pot],num:1});else gold(2);q.pe+=Math.min(3,q.flask);break
   case 240:peek('sky');break
   case 241:s.feather=true;break
   case 242:vitrine(7,'hand');break
   case 250:set('nextHouse');break
   case 251:heal(lead,2);peek('pot');break
   case 252:s.rest=true;break
   case 260:pot();break
   case 261:q.hand.push(m.ingredient);break
   case 262:vitrine(99,'play');break
   case 270:s.flee=2;break
   case 271:s.reserveGuard=2;break
   case 272:queue('heal',{n:6});break
   case 280:prep(2);peek('look');break
   case 281:s.rhythm=true;break
   case 282:gold(5);queue('recover',{limit:99,swap:true});break
   case 290:queue('seismic');break
   case 291:s.tunnelMarks=[m.mark,m.exit];s.returnStep=2;m.from=pos;break
   case 292:s.tunnel=[m.mark,m.exit];s.returnStep=0;break
   case 300:m.had=q.item!=null;if(Object.keys(g.goals).length)queue('secret');else gold(3);break
   case 301:give(0,0,0,0,2);set('mv');log(q.name+' iniciou o ritual dos sete nomes.');break
   case 302:queue('final');break
  }
  if(m.count<3)return
  m.done=true;s.done.push(m.id);s.coins+=book.moedas
  award(book.artefato)
  if(extra&&book.extra)award(book.extra.artefato)
  log(q.name+' concluiu '+book.nome+'!')
  queue('next',{choices:dealStories(g.mapId,e.rnd,s.done,g)})
 }
 if(on('open')){
  s.turn={start:true,kinds:[],names:[]};s.house=s.nextHouse||0;s.nextHouse=0
  s.repeatStep=s.savedStep||0;s.savedStep=0;s.hunt=s.nextHunt;delete s.nextHunt
  s.swap=s.swapNext;delete s.swapNext
  s.chase=k===31?2:0
  s.silent=s.muted;delete s.muted
  if(s.mv||s.pc||s.draw||s.pr){give(s.mv,s.pc,s.draw,0,s.pr);s.mv=s.pc=s.draw=s.pr=0}
  if(has(11)&&q.team.slice(1).some(u=>u.hp&&u.hp<e.maxHP(q,u)))queue('badalo')
  if(k===41)m.kept=q.relics.find(c=>c.startsWith('RJ'))
  if(k===81)m.expired=true
  if(k===262&&m.guess){if(q.hand.includes(m.guess))complete(!m.bad);else m.n++;delete m.guess}
  if(k===20&&q.gold>=8)complete()
  if(k===171&&!q.team.some(u=>u.seed&&u.hp)&&lead.hp)lead.seed=true
  if(k===301&&m.had==null)m.had=q.item!=null
  return
 }
 if(on('end')){
  if(has(13)&&q.mv)s.savedStep=1
  if(has(37)&&rest&&q.team.every(u=>u.hp===e.maxHP(q,u)))q.pe++
  if(k===12&&safe&&lead.warded&&lead.hp)complete(lead.hp===e.maxHP(q,lead))
  if(k===41){
   if(m.kept&&q.relics.includes(m.kept)){if(m.pact!==m.kept)m.n=0;m.pact=m.kept;if(tick(3))complete()}else m.n=0
  }
  if(k===71&&rest&&!turn.duel&&!rivals.some(t=>t.story?.restSite===pos&&t.story.round===roundOf(g)))complete()
  if(rest){s.restSite=pos;s.round=roundOf(g)}
  if(k===82&&[...q.discard,...q.played].includes(m.card))complete()
  if(k===121&&!sky.night&&neutral){m.mark=pos;complete()}
  if(k===142&&turn.names.length>=3&&turn.kinds.length&&(shop||safe)&&(!m.block||!atMark||q.pc)){
   if(m.block&&atMark)q.pc--;complete(turn.names.some((_,i)=>new Set(turn.names.slice(i,i+3)).size===3))
  }
  if(k===170&&rest)complete()
  if(k===230&&turn.fill&&q.flask>=2)complete()
  if(k===272&&rest&&!turn.kill)complete()
  if(k===222&&!g.city&&m.since+2<=roundOf(g))m.ruin=true
  return
 }
 if(on('walk')){
  const r=x.r
  for(const [key,n] of Object.entries(r.paidBy||{}))s[key]-=n
  if(r.tooth){q.prep--;s.tooth=false}
  if(r.pursuit)delete s.hunt
  if(r.freeWater)s.freeWater=s.waterPass=false
  s.back=s.light=false
  distinct(s.seen,pos);distinct(turn.kinds,icon)
  if(safe&&!q.mv&&once(39))s.sanctuary=1
  if(!safe&&rivals.some(t=>t.pos===pos)&&has(38)&&!turn[38])turn.pass=pos
  if(r.water&&once(5))queue('shell')
  if(r.extraTerrain&&x.cost>1&&once(21)){if(sky)q.flask=Math.min(4,q.flask+1);else q.pc++}
  const edge=[x.from,pos].sort().join('-')
  for(const t of rivals){
   const b=t.mission
   if(!b?.id||b.done)continue
   if(b.mark===pos&&[122,142].includes(tag(t)))b.block=true
   if(tag(t)===131&&b.lights.includes(pos)&&!b.out){b.out=true;gold(1);log(q.name+' apagou uma vela.')}
  }
  if(k===50&&r.water&&sit(edge,5))complete()
  if(k===70&&neutral&&sit(pos,2))complete()
  if(k===92)m.foot=pos
  if(k===101&&m.lit&&r.water&&sit(edge,3))complete()
  if(k===120&&turn.sip)complete()
  if(k===130&&sit(pos,3)){m.lights=m.sites;complete()}
  if(m.out&&!m.lights.includes(pos))m.relit=true
  if(k===152){if(shop)m.visited=true;if(atMark&&m.visited&&!m.block)complete()}
  if(k===160&&r.forest){m.mark=x.from;m.edge=edge;complete()}
  if(k===161){if(atMark)m.sites=[];else if(sit(pos,3))complete()}
  if(k===162&&atMark&&(m.edge!==edge||e.adj(q,pos).length===1)){
   if(m.block&&q.hand.length){
    if(has(8)&&s.used.hide!==roundOf(g)){s.used.hide=roundOf(g);set('draw');log('Carretel da Matinta · carta oculta.')}
    else log(q.name+' revela '+label(q.hand[0]))
   }
   else if(m.block&&q.mv)q.mv--
   else if(m.block)return
   complete()
  }
  if(k===172&&(r.forest||e.terrain(e.at[pos])==='mata-fechada')&&!m.sites.includes(pos)){
   if(!m.sites.length){m.sites.push(pos);lead.fruit=true}else if(!lead.fruit)complete(m.extra)
  }
  if(k===180&&port){m.mark=port;complete()}
  if(k===181&&r.water&&(q.team.slice(1).some(u=>u.hp)||q.prep)){if(!q.team.slice(1).some(u=>u.hp))q.prep--;complete()}
  if(k===190&&port&&sit(Math.min(pos,port),2))complete()
  if(k===202&&safe&&(ready.length>=2||q.team.length===1&&lead.hp===e.maxHP(q,lead)))complete()
  if(k===210&&!sky.night&&sky.springs.includes(pos)){m.mark=pos;complete()}
  if(k===211){if(atMark)m.sites=[];else if(e.board.dunes[pos]&&sit(pos,2))complete()}
  if(k===221&&pos===g.city){m.mark=pos;complete()}
  if(k===251)sit(edge,2)
  if(k===252&&atMark)m.returned=true
  if(k===271&&(r.water||r.forest)&&sit(r.type,2))complete()
  if(k===290&&m.mark)sit(edge,3)
  if(k===292){
   if(r.type!=='rota-normal')m.tough=true
   if([m.mark,m.exit].includes(pos)){
    if(pos!==m.from&&m.from&&m.tough){if(m.closed===pos&&m.round===roundOf(g)&&!q.prep)return;if(m.closed===pos&&m.round===roundOf(g))q.prep--;complete()}
    m.from=pos;m.tough=false
   }
  }
  if(k===301&&q.item!=null&&(m.had===false||tick(2)))complete()
  return
 }
 if(on('capture')){
  const u=q.team.at(-1)
  if(once(1)){if(u.hp===e.maxHP(q,u))prep(1);else heal(u,3)}
  if(has(34)&&!q.lock&&!turn[34])turn.promote=u.id
  if(m.id===1&&!q.team.some(t=>t.warded)){u.warded=true;if(k===10)complete()}
  if(k===51&&C[u.id].el==='Água')complete()
 }
 if(on('duel')){
  turn.duel=true
  if(k===70||k===271)m.sites=[]
 }
 if(on('loss')){
  if(k===32){
   if(m.n&&x.enemy){e.coins(x.enemy,3);x.enemy.pe+=2}
   m.n=0
  }
  if(x.enemy){
   if(k===22&&(m.thieves??={})[x.enemy.id]!==roundOf(g)){
    m.thieves[x.enemy.id]=roundOf(g);const n=Math.min(q.gold,3)
    if(s.goldGuard)delete s.goldGuard;else{q.gold-=n;e.coins(x.enemy,n)}
   }
   if(k===31&&x.enemy.id===m.rival)e.coins(x.enemy,5)
   if(k===52)s.muted=true
   if(m.id===10)m.lit=false
  }
 }
 if(on('round')){
  const {f,v,i,enemy,a,prev}=x,won=v.attacker===i,dodge=v.dodge&&!won,guard=a==='guard',alive=lead.hp>0
  if(!won&&v.damage&&k===92)m.hurt=true
  if(k===202&&!won&&enemy&&v.attacker!=null)s.scale=false
  if(v.escape===1-i&&enemy){if(has(3))s.nextHunt=enemy.id;if(k===282)m.n++}
  if(k===240&&turn.pred!=null){const d=v.rolls.find(r=>r[1]===12&&r.length===4)?.[2+i];if(d&&Number(d>6)===turn.pred)complete();delete turn.pred}
  if(k===241&&guard&&alive&&(won||dodge||v.damage))complete()
  if(k===242){if(v.n===1)m.moves=[];if(a)distinct(m.moves??=[],a);if(enemy&&v.escape===1-i&&v.n>2&&tick(2))complete()}
  if(k===270&&!enemy&&v.n===1)m.guard=guard
  if(k===270&&m.guard&&alive&&v.escape!=null&&v.n>1)complete()
  if(k===280&&['hit','guard'].includes(a)&&sit(a,2))complete()
  if(k===281&&(guard&&won||dodge))complete()
  if(k===282&&won&&(enemy&&f.a===q.id||!enemy&&m.n>=2)&&(prev&&prev!==a||v.n===1&&!v.after[1-i]))complete()
  turn.previous=a
  if(k===291&&v.n>=3&&alive)m.test=true
  if(k===301&&won&&enemy?.item!=null&&!Object.keys(g.goals).length){m.copy=true;complete()}
  if(m.id===19&&(f.guardian||f.trial===99)&&won&&v.damage){
   m.damage=(v.n===1?0:m.damage||0)+v.damage
   if(k===191&&f.guardian)complete()
  }
 }
 if(on('win')){
  if(!x.enemy||x.f.a===q.id)turn.kill=true
  if(k===11&&lead.warded&&lead.hp)complete()
  if(k===30&&!x.enemy&&tick(2))complete()
  if(k===31&&x.enemy?.id===m.rival)complete()
  if(k===32&&x.enemy&&tick(2))complete()
  if(k===61&&!x.enemy&&C[x.f.wild.id].el==='Fogo')complete()
  if(k===62&&x.f.trial===98)complete(m.fires.length<=1)
  if(k===101&&m.lit&&!safe)complete()
  if(k===191&&x.f.trial===99)complete()
  if(k===201&&!e.low&&(port||e.adj(q).some(r=>r.water)))complete()
  if(k===222&&(x.f.city||x.f.trial===100))complete(!m.drank)
  if(k===242&&(m.moves?.length>=2||g.exchange.n===1&&tick(2)))complete()
  if(k===270&&!x.enemy&&m.guard&&lead.hp)complete()
  if(k===291&&!x.enemy)m.test=true
 }
 if(on('after')){
  if(x.action!=='story')turn.start=false
  if(m.id===17&&m.count&&q.team.length<2)m.extra=false
  if(k===20&&q.gold>=8)complete()
  if(k===21&&x.action==='trade'&&sit(pos,2))complete()
  if(k===40&&x.jar){m.first=x.jar;complete()}
  if(k===42&&x.jar&&x.jar!==m.first&&!m.sites.includes(x.jar)){queue('prank');if(sit(x.jar,2))complete()}
  if(k===80&&(turn.peek||q.peek||['order','top','relicPeek'].includes(q.decision?.kind)||/topo/i.test(cards[x.card]?.[4]||'')&&x.action==='card'))complete()
  if(k===81&&!m.slots.length&&g.offer.some(action)&&!s.queue.length)queue('slots')
  if(k===81&&x.buy&&m.slots.some(r=>r.slot===x.slot)){m.card=x.buy;complete()}
  if(k===90&&x.choice==='canoe'){m.pair=[pos,port];complete()}
  if(k===91&&x.action==='lake'&&e.low)complete()
  if(k===110&&x.action==='dig')complete()
  if(k===111&&x.action==='refill'&&!safe){q.flask--;complete()}
  if(x.action==='sip'){turn.sip=true;if(k===222)m.drank=true;if(s.sip){s.sip=false;q.pc++}}
  if(k===131&&(x.recovered||turn.retrieved))complete()
  if(x.action==='card'){
   turn.names.push(x.card)
   if(k===140&&turn.move&&x.pc)complete()
   if(x.mv)turn.move=true
   if(turn.names.length===3&&once(7))queue('split')
  }
  if(k===150&&x.buy&&cards[x.buy][1]>=5)complete()
  if(k===152&&x.action==='trade'&&x.card.startsWith('R'))m.visited=false
  if(k===171&&x.action==='swap'&&q.team.slice(1).some(u=>u.seed))complete()
  if(k===171&&!q.team.some(u=>u.seed&&u.hp)&&lead.hp)lead.seed=true
  if(k===92&&x.action==='lake')m.foot=null
  if(k===200&&x.action==='lake'&&e.low)complete()
  if(k===220&&x.action==='dig'&&sit(pos,2)){m.mark=pos;complete()}
  if(k===221&&pos===g.city)complete()
  if(k===230&&x.action==='refill'&&!safe&&!sky.night)turn.fill=true
  if(x.action==='barter'){if(k===231){m.mark=pos;complete()}for(const t of rivals)if(tag(t)===232)t.mission.late=roundOf(g)}
  if(k===251&&m.sites.length>=2&&x.action==='rest')complete()
  if(k===301&&q.item!=null&&(x.action==='take'||m.had===false))complete()
  if(k===292&&['lake','fly','tear'].includes(x.action))delete m.from
  if(x.discard&&once(25))set('nextHouse')
  if(x.interact)turn.paid=true
  if(x.action==='trade'){
   if(x.card.startsWith('R')&&!q.gold&&has(15)&&!q.visit.refund){gold(2);q.visit.refund=true}
   if(has(2)&&!q.visit.first){turn.reserve=true;q.visit.first=true}else turn.reserve=false
  }
  if(!q.relics.includes(s.clean))delete s.clean
  return
 }
 if(!['view','choose'].includes(event))return
 const list=[],top=s.queue[0],add=(title,run,kind='mission')=>list.push({title,run,kind})
 const skip=()=>add('Continuar',()=>{})
 const pay=(n,run)=>{const h=Math.min(n,s.house||0);q.pc-=n-h;s.house=(s.house||0)-h;run()}
 const can=n=>q.pc+(s.house||0)>=n
 const site=(title,n,run)=>{if(can(n))add(title+(n?' · '+n+' Compra':''),()=>pay(n,run))}
 const each=(keys,fn)=>keys.forEach((v,i)=>fn(v,i))
 const portal=to=>{m.from=null;e.closeShop(q);delete q.waypoint;e.arrival(to)}
 const info=id=>portNames[id]&&e.board.id==='lua'?portNames[id]:'Casa '+id
 const units=(fn,filter=u=>u.hp)=>each(q.team,(u,i)=>{if(filter(u,i))add(C[u.id].name+' · '+u.hp+' PV',()=>fn(u,i))})
 const select=(arr,fn,filter=()=>true)=>each(arr,(v,i)=>{if(filter(v,i))add(label(v),()=>fn(arr.splice(i,1)[0],i))})
 const keep=(type,data)=>s.queue.unshift({type,...data})
 const reroll=()=>{if(m.ingredient&&k===261)q.discard.push(m.ingredient);delete m.fires;queue('next',{choices:dealStories(g.mapId,e.rnd,[...s.done,m.id],g)})}
 const potion=v=>{if(q.potions.length>=3)keep('replace',{v});else q.potions.push(v)}
 const tie=(t,key)=>{const b=t.mission;return b&&tag(t)===key&&b.mark===pos}
 if(top){
  const z=top
  switch(z.type){
   case 'next':each(z.choices,t=>add(t.name,()=>setupStory(g,q,t,e)));break
   case 'duplicate':each(z.ids.filter(i=>!s.bag.includes(i)),i=>add(art(i).nome,()=>award(i)));if(!list.length)add('+3 ouro',()=>gold(3));break
   case 'gift':select(z.list,v=>{
    if(--z.num>0)keep('gift',z);else g[z.pile+'Used'].push(...z.list)
    if(z.pile==='pot')potion(v);else q.relics.push(v)
   });break
   case 'replace':select(q.potions,v=>{g.potUsed.push(v);q.potions.push(z.v)});add('Recusar '+label(z.v),()=>g.potUsed.push(z.v));break
   case 'tele':each(Object.keys(g.goals),id=>add('Encanto · '+info(+id),()=>portal(+id)));break
   case 'prank':for(const t of rivals)each(['−4 ouro','Zerar Preparo','−2 passos','−2 cartas'],(v,i)=>add(t.name+' · '+v,()=>{
    const b=t.story
    if(i===0){if(b.goldGuard)b.goldGuard=false;else t.gold=Math.max(0,t.gold-4)}
    if((i===1||i===2)&&equipped(t,4)&&t.hand.length&&b.used.rolha!==roundOf(g)){
     b.used.rolha=roundOf(g);t.discard.push(t.hand.pop());if(i===1)t.prep=Math.min(2,t.prep)
    }else if(i===1)t.prep=0
    else if(i===2)b.slow=2
    if(i===3)b.less=2
    log('Saci · '+t.name+' · '+v)
   }));break
   case 'shield':units(u=>u.fireShield=2);break
   case 'guardian':add('Evolução gratuita no santuário',()=>s.evolve='home');add('Uma relíquia entre quatro',()=>pick('rel',4));break
   case 'order':select(q.deck,v=>{(z.chosen??=[]).push(v);if(--z.n&&q.deck.length)keep('order',z);else q.deck.push(...z.chosen.reverse())},(_,i)=>i>=q.deck.length-z.n);break
   case 'slots':each(g.offer,(v,i)=>{if(action(v)&&!m.slots.some(r=>r.slot===i))add(label(v),()=>{m.slots.push({slot:i,v});if(m.slots.length<2)keep('slots',z)})});if(m.slots.length)skip();break
   case 'bottom':case 'return':select(q.hand,v=>{q.deck.push(v);if(z.type==='bottom')q.hand.push(q.deck.shift())});break
   case 'purge':select(q.discard,()=>{},penalty);add('+6 ouro',()=>gold(6));break
   case 'recover':select(q.discard,v=>{q[z.deck?'deck':'hand'].push(v);if(z.swap)keep('swapTop',{v})},v=>cards[v][1]<=z.limit);break
   case 'swapTop':if(q.deck.length)add('Trocar por '+label(q.deck.at(-1)),()=>{q.hand.pop();q.hand.push(q.deck.pop());q.deck.push(z.v)});skip();break
   case 'reserve':case 'cure':case 'badalo':units(u=>heal(u,z.type==='badalo'?1:3),(u,i)=>u.hp&&(i||z.type==='cure'));if(z.type==='badalo')add('+1 Preparo',()=>prep(1));break
   case 'market':{
    const pool=g.stock.filter(action).slice(-4)
    each(pool,v=>{const n=Math.max(1,cards[v][1]-4);if(q.pc>=n)add(label(v)+' · '+n+' Compra',()=>{q.pc-=n;q.discard.push(v);pool.splice(pool.indexOf(v),1);g.stock.splice(g.stock.lastIndexOf(v),1);for(const c of pool)g.stock.unshift(...g.stock.splice(g.stock.lastIndexOf(c),1))})});skip();break
   }
   case 'bronze':if(q.flask)add('1 água por 2 Preparo',()=>{q.flask--;prep(2)});skip();break
   case 'metal':add('Cobre · +4 ouro',()=>gold(4));if(q.discard.length)add('Prata · recuperar ação',()=>keep('recover',{limit:99,deck:true}));break
   case 'mark':each(e.board.houses,h=>{if((k===112?['comerciante']:k===202?['santuario']:['santuario','comerciante']).includes(h.icon))add(h.icon+' · '+h.id,()=>{m.mark=h.id;log(q.name+' marcou a casa '+h.id)})});break
   case 'brew':add('+4 ouro',()=>gold(4));select(g.potUsed,potion,(_,i)=>i>=g.potUsed.length-2);break
   case 'candles':each(m.lights,id=>{if(id!==pos&&(path(e,q,pos,id,true)?.length??9)<=2)add(info(id),()=>portal(id))});skip();break
   case 'remove':select(q.discard,()=>{},v=>cards[v][1]<=2);skip();break
   case 'heart':if(q.hp<g.rules.hearts)add('Recuperar um coração',()=>q.hp++);add('+2 evolução',()=>q.pe+=2);break
   case 'convert':for(let n=1;n<=3&&q.gold>=2*n;n++)add(2*n+' ouro por '+n+' evolução',()=>{q.gold-=n*2;q.pe+=n});skip();break
   case 'peek':{
    const pile=z.pile==='sky'?['deck','stock']:[z.pile]
    each(pile,key=>{
     const wild=['bird','wild','look'].includes(key),a=wild?g.wild[0]:key==='deck'?q.deck:g[key],v=a.at(-1)
     if(v==null)return
     const name=wild?C[v].name:label(v)
     if(key!=='look')add('Fundo · '+name,()=>a.unshift(a.pop()))
     if(z.pile!=='sky')add('Manter · '+name,()=>{if(key==='bird')prep(1)})
    });break
   }
   case 'seed':units(u=>{u.seed=true;heal(u,4)});break
   case 'garden':add('+ '+ready.length+' evolução',()=>q.pe+=ready.length);add('Distribuir cura',()=>keep('heal',{n:5,garden:true}));break
   case 'heal':units(u=>{heal(u,1);if(--z.n)keep('heal',z)},u=>u.hp&&u.hp<e.maxHP(q,u));add('Encerrar cura',()=>{if(!z.garden)q.pe+=Math.floor(z.n/2)});break
   case 'well':each(Object.keys(e.board.wells),id=>add(info(id),()=>s.well=+id));break
   case 'bones':select(q.potions,v=>{g.potUsed.push(v);pick('rel',4)});add('Poção e 8 ouro',()=>{pot(3);gold(8)});break
   case 'save':select(q.shop||[],v=>m.pot=v,v=>v.startsWith('P'));if(!list.length)add('Reservar poção',()=>m.pot=e.drawMarket('pot',1)[0]);break
   case 'offer':each(g.offer,(v,i)=>{
    if(action(v)&&cards[v][1]<=z.limit&&(z.mode!=='play'||i<3))add(label(v),()=>{
     const card=replenish(g,i)
     q[z.mode==='deck'?'deck':['hand','play'].includes(z.mode)?'hand':'discard'].push(card)
     if(z.mode==='play')e.use(card)
    })
   });if(z.mode==='potion')add('Poção e 5 ouro',()=>{pot();gold(5)})
   if(z.mode==='hand')add('Duas poções',()=>pot(4,2))
   if(!list.length)add('Sem oferta elegível · +2 ouro',()=>gold(2))
   break
   case 'seismic':each(g.wild,(a,i)=>{if(i<=(g.evolutions>=4?2:g.evolutions?1:0)&&a.length>=2)add('Forma '+(i+1),()=>keep('wildOrder',{i}))});break
   case 'wildOrder':{const a=g.wild[z.i];each(a.slice(-2),v=>add(C[v].name+' no topo',()=>a.push(...a.splice(a.lastIndexOf(v),1))));break}
   case 'secret':each(Object.keys(g.goals),id=>add(info(id),()=>note(info(id)+' · '+e.items[g.goals[id]][0])));break
   case 'final':add('Permanecer · +5 Compra',()=>give(0,5));each(e.board.houses,h=>{if(h.icon==='casa-neutra'&&!g.seats.some(t=>t.pos===h.id))add(info(h.id),()=>portal(h.id))});break
   case 'split':select(q.deck,v=>{if(q.deck.length)q.deck.unshift(q.deck.pop());q.deck.push(v)},(_,i)=>i>=q.deck.length-2);break
   case 'shell':add('+1 passo de Água',()=>set('riverStep'));add('Ver topo · '+label(q.deck.at(-1)),()=>{});break
   case 'sand':each(z.values,n=>add('D12 · '+n,()=>e.excavate(n,n)));break
   case 'sieve':each(z.list,(v,i)=>add(label(v),()=>{if(g.offer[z.slot]===z.list[0]&&i)g.stock.unshift(g.offer.splice(z.slot,1,v)[0]);else g.stock.unshift(z.list[1])}));break
   case 'claim':for(let i=0;i<=9;i++)add('Anunciar custo '+i,()=>{m.claim=i;m.bets={};m.wait=g.turn;log(q.name+' anunciou custo '+i+' na panela da Cuca. Apostem!')});break
  }
  if(!list.length)skip()
 }else{
  if(m.id===4&&!m.done&&jars(g,m)<(k===40?3:2-m.sites.length))add('Jarros esgotados · trocar missão',reroll,'change')
  if(k===22&&safe&&q.gold>=10)add('Oferecer 10 ouro',()=>{q.gold-=10;complete(q.gold>=3)})
  if(k===52&&!s.silent&&!turn.sing&&e.terrain(e.at[pos])==='agua')for(const t of rivals){
   const routes=path(e,t,t.pos,pos,true)
   if(routes?.length&&routes.length<=5&&e.at[t.pos].icon!=='santuario')add('Cantar para '+t.name,()=>{
    turn.sing=true;const n=e.rnd(12)+1
    log('Canto da Iara · '+t.name+' tirou '+n)
    if(n<10){e.closeShop(t);delete t.waypoint;t.pos=routes[Math.min(routes.length,n<=6?3:1)-1];if(tick(2))complete()}
   })
  }
  if(k===60&&!m.fires.length&&rest)site('Restaurar descanso',1,()=>{m.mark=pos;complete()})
  if(m.rain&&m.fires)for(const r of e.adj(q))if(!r.locked&&m.fires.includes(r.to))add('Apagar foco '+r.to,()=>{m.rain--;m.fires.splice(m.fires.indexOf(r.to),1)})
  const trial=(n,c)=>{if(!turn.trial&&!safe)site('Desafiar '+C[n].name,c,()=>{turn.trial=true;turn.start=false;m.free=false;e.trial(n)})}
  if(k===62&&atMark)trial(98,1)
  if(k===72&&q.shop)site('Consertar ponteiro',1,()=>complete())
  if(k===80&&shop)site('Espiar o topo',2,()=>{note(label(q.deck.at(-1)));complete()})
  if(k===92&&port&&!m.pair.includes(pos)&&m.foot===pos&&q.gold>=2)add('Pagar músicos · 2 ouro',()=>{q.gold-=2;complete(!m.hurt)})
  if(k===100&&port)for(const id of Object.keys(docks).map(Number))if(id!==port&&id!==pos)site('Acender lanterna para '+info(id),1,()=>{m.mark=id;m.lit=true;complete()})
  if([101,102].includes(k)&&port&&!m.lit)site('Reacender lanterna',1,()=>m.lit=true)
  if(k===102&&atMark&&m.lit)site('Entregar lanterna',1,()=>complete())
  if(k===112&&q.shop&&(!atMark||!rivals.some(t=>t.pos===pos))&&q.gold>=(atMark?3:4))add('Reparar sino · '+(atMark?3:4)+' ouro',()=>{q.gold-=atMark?3:4;complete()})
  if(k===122&&rest&&(!m.block||q.flask))site('Entregar pólen'+(m.block?' e 1 água':''),1,()=>{if(m.block)q.flask--;complete()})
  if(k===131&&rest&&q.discard.length)site('Recuperar '+label(q.discard.at(-1)),2,()=>{q.hand.push(q.discard.pop());complete()})
  if(k===132&&safe&&pos!==q.home&&(!m.out||m.relit))site('Acender última vela',1,()=>complete())
  if(k===141&&rest&&q.prep&&q.gold>=2)add('Músicos · 1 Preparo e 2 ouro',()=>{q.prep--;q.gold-=2;complete()})
  if(k===151&&neutral&&q.gold>=4)site('Enterrar 4 ouro',1,()=>{q.gold-=4;m.mark=pos;complete()})
  if(k===152&&atMark&&m.visited&&m.block&&q.gold)add('Devolver 1 ouro',()=>{q.gold--;complete()})
  if(k===182&&atMark)site('Reunir irmãs',1,()=>complete())
  if(k===191&&port&&(g.naia?.winner||roundOf(g)>=m.since+2))trial(99,2)
  if(k===192&&port&&e.low&&!m.sites.includes(pos))site('Entregar metade',1,()=>{if(sit(pos,2))complete(m.damage>=5)})
  if(k===212&&sky.night&&(atMark&&!m.block||e.board.wells[pos]?.permanent))site('Traçar mapa',1,()=>complete())
  if(k===221&&atMark&&!g.city&&roundOf(g)>=m.since+2)add('Marcar ruína',()=>{m.ruin=true;complete()})
  if(k===222&&atMark&&(m.ruin||g.cityWon||pos!==g.city||sky.phase<4))trial(100,m.free?0:1)
  if(k===232&&pos===sky.caravan&&!atMark&&q.gold>=2){const n=Number(m.late===roundOf(g));if(q.mv>=n)add('Resgatar fole · 2 ouro'+(n?' e 1 passo':''),()=>{q.mv-=n;q.gold-=2;complete()})}
  if(k===240)for(const i of [0,1])if(turn.pred!==i)add('Prever D12 · '+(i?'7 a 12':'1 a 6'),()=>turn.pred=i,'setup')
  if(k===250&&neutral)site('Marcar ninho',1,()=>{m.mark=pos;complete()})
  if(k===252&&atMark&&m.returned)each(q.hand,(v,i)=>{
   if(!m.block||can(1))site('Telha · '+label(v),Number(!!m.block),()=>{q.discard.push(...q.hand.splice(i,1));complete()})
   if(m.block&&q.hand.length>1)add('Primeira telha · '+label(v),()=>{q.discard.push(...q.hand.splice(i,1));m.block=false})
  })
  if(k===260&&rest)each(q.discard,(v,i)=>{if(cards[v][1]<=4)site('Panela · '+label(v),1,()=>{m.ingredient=q.discard.splice(i,1)[0];m.bad=penalty(v);complete()})})
  if(k===261&&m.claim==null)select(q.hand,v=>{m.secret=v;m.bad||=penalty(v);queue('claim')})
  if(k===261&&m.claim!=null&&(m.wait<g.turn||rivals.every(t=>t.id in m.bets)))add('Revelar panela',()=>{
   for(const t of rivals)if(m.bets[t.id]===(cards[m.secret][1]===m.claim)){e.coins(t,2);m.reveal=true}
   log('A Cuca revelou '+label(m.secret));q.discard.push(m.secret);complete()
  })
  if(k===262&&m.n<2&&!m.guess)for(const v of [...new Set([...q.deck,...q.discard])].sort())add('Prever '+label(v),()=>{m.guess=v;if(m.reveal)log(q.name+' previu '+label(v))})
  if(k===262&&m.n>=2&&q.hand.length)site('Finalizar receita',2,()=>complete(!m.bad))
  if(k===290&&neutral&&!m.mark)site('Marcar entrada',1,()=>m.mark=pos)
  if(k===290&&neutral&&!atMark&&m.sites.length>=3)add('Marcar saída',()=>{m.exit=pos;complete()})
  if(k===291&&m.test&&[m.mark,m.exit].includes(pos)&&q.prep)add('Sondar · 1 Preparo',()=>{q.prep--;complete()})
  if(k===300&&safe&&!m.sites.includes(pos))site('Obter impressão',1,()=>{if(sit(pos,2))complete()})
  if(k===302&&safe){const n=q.item==null&&!m.copy?2:0;if(q.gold>=n)site('Ritual'+(n?' · 2 ouro':''),3,()=>{q.gold-=n;complete(q.hp===g.rules.hearts)})}
  for(const t of g.seats){
   const b=t.mission
   if(!b?.id||b.done)continue
   const interfere=(title,fn,c=0)=>{if(q.pc>=c)add(title+' · '+t.name+(c?' · 1 Compra':''),()=>{q.pc-=c;fn();log(q.name+' · '+title)},'rival')}
   if(b.fires?.includes(pos))interfere('Apagar fogo',()=>{b.fires.splice(b.fires.indexOf(pos),1);if(t!==q)gold(2);else if(k===60){m.mark=pos;complete()}},1)
   if(q===t)continue
   if(tie(t,152)&&!b.block)interfere('Garimpar',()=>{b.block=true;gold(2)},1)
   if(b.id===16&&b.mark===pos&&!b.block)interfere('Inverter placa',()=>b.block=true)
   if(b.id===21&&b.mark===pos&&!b.block)interfere('Levar pena',()=>{b.block=true;q.flask=Math.min(4,q.flask+1)})
   if(tie(t,251)&&!b.block)interfere('Levar barro',()=>{b.block=true;q.pc++})
   if(b.id===29&&b.exit&&[b.mark,b.exit].includes(pos)&&!b.closed)interfere('Fechar saída',()=>{b.closed=pos;b.round=roundOf(g)},1)
   if(tag(t)===261&&b.claim!=null&&!(q.id in b.bets)&&q.gold)for(const bet of [true,false])interfere('Apostar 1 ouro · custo '+b.claim+' · '+(bet?'verdade':'mentira'),()=>{q.gold--;b.bets[q.id]=bet})
   if(b.id===18&&b.mark===pos&&!b.fare)interfere('Cobrar pela canoa',()=>b.fare=q.id)
  }
  const bonus=(title,fn)=>add(title,fn,'bonus')
  if(s.water&&!q.flask)bonus('Água de emergência',()=>{q.flask++;s.water=false})
  if(s.bell&&turn.start)bonus('Tocar sino',()=>{s.bell=false;g.rain=roundOf(g);q.flask=4})
  if(s.moon&&port)bonus('Passagem da Lua',()=>{s.moon=false;portal(port)})
  if(s.tunnel?.includes(pos)&&q.mv)bonus('Passagem · 1 passo',()=>{const to=s.tunnel.find(v=>v!==pos);q.mv--;delete s.tunnel;portal(to)})
  if(s.waterPass&&!s.freeWater)bonus('Próxima rota de Água grátis',()=>s.freeWater=true)
  if(s.renew&&g.stock.length)each(g.offer,(v,i)=>bonus('Renovar '+label(v),()=>{s.renew=false;replenish(g,i,true)}))
  if(s.rest&&neutral&&!q.hand.length)bonus('Descansar ao encerrar',()=>{restore();s.rest=false;e.finish()})
  if(!q.evolved&&(s.evolve==='any'||s.evolve&&safe||has(40)&&neutral&&!s.used[40]&&q.pc>=2))units((u,i)=>{
   const paid=!(s.evolve==='any'||safe)
   if(paid){q.pc-=2;q.pe-=2;s.used[40]=true}else delete s.evolve
   e.evolve(i,paid)
  },u=>u.hp&&C[u.id].next!=null&&(s.evolve==='any'||safe||q.pe>=2+Number(C[C[u.id].next].up[1])))
  if(turn.start)for(const id of s.bag){
   const on=s.active.includes(id)
   if(on||s.active.length<3)add((on?'Guardar ':'Equipar ')+art(id).nome,()=>{if(on)s.active.splice(s.active.indexOf(id),1);else s.active.push(id)},'equip')
  }
  const ability=(id,title,fn,legal=true)=>{if(has(id)&&!turn[id]&&legal)add(art(id).nome+' · '+title,()=>{turn[id]=true;turn.start=false;fn()},'artifact')}
  if(q.shop&&!q.visit?.pot&&has(23)&&!turn.tradeIn&&q.shop.some(k=>k.startsWith('P')))each(q.potions,(v,i)=>bonus('Alforje · devolver '+label(v)+' por desconto de 2 ouro',()=>{g.potUsed.push(...q.potions.splice(i,1));turn.tradeIn=2}))
  if(turn.reserve&&q.shop&&q.gold&&!s.reserved)each(q.shop,(v,i)=>{if(v.startsWith('P'))ability(2,'Reservar '+label(v),()=>{q.gold--;s.reserved=q.shop.splice(i,1)[0]})})
  for(let n=1;n<=2&&n<=q.pc&&turn.paid;n++)ability(9,'Converter '+n+' Compra em ouro',()=>{q.pc-=n;gold(n)})
  ability(10,'Iluminar escuridão',()=>s.light=true)
  ability(10,'Ver selvagem',()=>peek('look'))
  ability(16,'Voltar por 1 passo',()=>s.back=true,q.previous!=null)
  if(!turn.names?.length&&q.deck.length)each(q.hand,(v,i)=>ability(26,'Trocar '+label(v),()=>{q.deck.unshift(q.hand.splice(i,1,q.deck.shift())[0])}))
  ability(29,'Pagar terreno com Preparo',()=>s.tooth=true,q.prep)
  if(turn.start){ability(30,'Sem duelos · +1 passo',()=>{q.mv++;turn.peace=true});ability(30,'Sem ofertas · +2 Compra para casas',()=>{s.house+=2;q.effects.noBuy=true})}
  if(q.gold&&q.shop)each(q.shop,(v,i)=>{if(v.startsWith('R'))ability(32,'Guardar '+label(v)+' · 1 ouro',()=>{q.gold--;g.rel.unshift(...q.shop.splice(i,1));q.mv++})})
  if(turn.promote!=null&&!q.lock)each(q.team,(u,i)=>{if(i&&u.hp&&u.id===turn.promote)ability(34,'Promover '+C[u.id].name,()=>e.promote(q,i))})
  if(turn.pass===pos)ability(38,'Seguir em paz',()=>{turn.peace=true;q.mv++})
 }
 if(on('choose')){
  e.ok(Number.isInteger(x.choice)&&list[x.choice],'Escolha indisponível.')
  if(top)s.queue.shift()
  else if(list[x.choice].kind!=='equip')turn.start=false
  list[x.choice].run()
  return
 }
 return {tradeIn:turn.tradeIn,rebate:s.discount||0,clean:s.clean,credits:(s.house||0)+(safe?s.sanctuary||0:0),chest:s.chest,dig:s.dig,canoe:s.canoe,portCredit:s.portCredit,
  active:s.active,bag:s.bag,done:s.done,coins:s.coins,history:s.history,house:s.house,task:top?.type,choices:top?.choices,
  options:list.map(({title,kind})=>({title,kind})),marks:g.seats.map(t=>({name:t.name,sites:[...(t.mission?.fires||[]),...(t.mission?.lights&&tag(t)===131?t.mission.lights:[]),...([10,11,12,14,15,16,18,20,21,25,29].includes(t.mission?.id)&&!t.mission.done?[t.mission.mark,t.mission.exit]:[])].filter(Boolean),offers:tag(t)===81?t.mission.slots.map(r=>r.slot+1):[]})).filter(r=>r.sites.length||r.offers.length)}
}
