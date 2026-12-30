import test from 'node:test'
import assert from 'node:assert/strict'
import {addPlayer,act,view} from './game.mjs'
import {points,settle,duelTitle} from './public/sete/prestigio.mjs'
import {createTable,playLocal,tableView,playBot} from './public/sete/local.mjs'
import {ending} from './public/sete/finale.mjs'

function mesa(mapId='mata',pp=150){
 const room={game:'sete-encantos',players:[],phase:'lobby',code:'LENDAS'}
 const a=addPlayer(room,'Ana'),b=addPlayer(room,'Bia')
 const set=(key,value,p=a)=>act(room,p,{action:'setting',key,value})
 act(room,a,{action:'map',mapId})
 set('mode','stories')
 set('pp',pp)
 function start(){
  room.players.forEach((p,pawn)=>act(room,p,{action:'pick',pawn,home:1,starter:7}))
  act(room,a,{action:'start'})
  const g=room.seven
  const current=()=>g.seats[g.index]
  const play=(action,data={})=>act(room,room.players[g.index],{action,serial:g.serial,turn:g.turn,...data})
  return {g,play,current}
 }
 return {room,a,b,start,set}
}
test('Modalidades · anfitrião e meta personalizada',()=>{
 const {room,a,b,start,set}=mesa()
 for(const x of [0,1.5,Infinity,'100',-1])assert.throws(()=>set('pp',x))
 assert.throws(()=>set('mode','stories',b))
 assert.throws(()=>set('mode','teste'))
 set('pp',187);assert.equal(view(room,b).rules.pp,187)
 set('mode','rescue');assert.equal(view(room,a).rules.pp,undefined)
 const {play}=start();assert.throws(()=>play('ascend'))
 assert.ok(!view(room,b).prestige)
})
for(const map of ['mata','lua','sertao'])test('Ritual, desfecho e nova mesa · '+map,()=>{
 const {room,a,b,start}=mesa(map,20)
 const {g,play,current}=start(),p=current()
 assert.throws(()=>act(room,a,{action:'setting',key:'pp',value:1}))
 p.pc=7;assert.throws(()=>play('ascend'))
 p.item=2;play('deliver');assert.equal(room.phase,'expedition')
 assert.equal(room.players[g.index].score,32)
 assert.deepEqual(view(room,a).prestige,view(room,b).prestige)
 p.pos=5;assert.throws(()=>play('ascend'))
 p.pos=1;p.pc=4;assert.throws(()=>play('ascend'))
 p.pc=5;play('ascend');assert.equal(p.pc,0)
 assert.deepEqual(g.winners,[p.id]);assert.equal(room.phase,'finished')
 assert.equal(ending(view(room,b)).goal,false)
 act(room,a,{action:'reset'})
 assert.equal(view(room,a).rules.pp,20)
 assert.ok(room.players.every(p=>p.score===0))
})
test('Sete entregas não encerram a partida. Retorno oculto em sete pontos distintos',()=>{
 const {room,a,start}=mesa()
 const {g,play,current}=start()
 const p=current();p.pc=20
 g.goals={}
 for(let i=0;i<7;i++){p.item=i;play('deliver')}
 assert.equal(room.phase,'expedition')
 assert.equal(g.prestige.cooling.length,7)
 assert.deepEqual(view(room,a).prestige.returns,Array(7).fill(4))
 for(let i=0;i<6;i++){
  current().hand=[];play('end')
  if(i<5)assert.deepEqual(g.goals,{})
 }
 assert.deepEqual(Object.values(g.goals).sort(),[0,1,2,3,4,5,6])
 assert.equal(view(room,a).goals.length,7)
})
test('Títulos móveis, teto por rival, penalidades e capítulos pagos só uma vez',()=>{
 const {room,start}=mesa('mata',11),{g,current,play}=start()
 const p=current(),other=g.seats.find(t=>t!==p)
 const update=()=>settle(room,()=>{})
 p.pc=10;points(g,p,'capture');update()
 assert.equal(room.players[g.index].score,11)
 points(g,other,'capture');update();assert.throws(()=>play('ascend'))
 for(let i=0;i<4;i++)points(g,p,'duel',null,other)
 update();assert.equal(room.players[g.index].score,8)
 duelTitle(g,p,other);duelTitle(g,p,other)
 update();assert.equal(room.players[g.index].score,18)
 assert.equal(g.prestige.players[g.index].counts.duel,1)
 g.turn+=2;points(g,p,'duel',null,other);update()
 assert.equal(room.players[g.index].score,23)
 p.story={chapters:3,done:[1]};update();update()
 assert.equal(room.players[g.index].score,52)
 points(g,other,'death');points(g,other,'loaded');update()
 assert.equal(room.players.find(t=>t.id===other.id).score,0)
})
test('Mesa local · bot realiza ritual e pode retomar após recarregar',()=>{
 let t=createTable(['Ana','Bot'],[false,true])
 for(const d of [{action:'setting',key:'mode',value:'stories'},{action:'setting',key:'pp',value:5},{action:'pick',pawn:0,starter:7,home:1},{action:'start'}])t=playLocal(t,d)
 const g=t.room.seven
 g.index=1;t.who=g.seats[1].id;g.seats[1].pc=5
 points(g,g.seats[1],'boss');settle(t.room,()=>{})
 const done=playBot(JSON.parse(JSON.stringify(t)))
 assert.deepEqual(tableView(done).winners,[t.who])
})

for(const limit of [25,40,50,65])test('Prestígio por rodadas · '+limit+' turnos por pessoa',()=>{
 const {room,a,b,start,set}=mesa('mata',1)
 assert.throws(()=>set('roundLimit',26))
 assert.throws(()=>set('roundLimit',25,b))
 set('roundLimit',limit)
 assert.equal(view(room,b).rules.roundLimit,limit)
 const {g,play,current}=start()
 const first=current()
 first.pc=8
 points(g,first,'chest');settle(room,()=>{})
 assert.throws(()=>play('ascend'))
 const turns=new Map([[a.id,0],[b.id,0]])
 for(let i=1;i<=limit*2;i++){
  assert.equal(room.phase,'expedition')
  assert.equal(g.turn,i)
  const q=current()
  turns.set(q.id,turns.get(q.id)+1)
  if(i===limit*2)points(g,q,limit===25?'chest':'jar')
  q.hand=[];play('end')
 }
 assert.deepEqual([...turns.values()],[limit,limit])
 assert.equal(room.phase,'finished')
 assert.equal(g.turn,limit*2)
 assert.deepEqual(g.winners,limit===25?[a.id,b.id]:[current().id])
 assert.deepEqual(view(room,a).winners,view(room,b).winners)
})
