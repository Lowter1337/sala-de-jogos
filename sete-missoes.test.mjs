import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createTable,playLocal,tableView,playBot} from './public/sete/local.mjs'
import {dealStories,story} from './public/sete/promessas.mjs'
import {livro} from './public/sete/lendas.mjs'
import {mapFor} from './public/sete/mapas.mjs'
import {progress,finishRecords,coinsFor} from './public/sete/progresso.mjs'
import {readFileSync} from 'node:fs'
function table(mapId='mata'){
 let t=createTable(['Dora','Caio'])
 for(const d of [{action:'map',mapId},{action:'quests',enabled:true},{action:'pick',pawn:0,home:1,starter:7},{action:'mission'},{action:'seat',target:'local-1'},{action:'pick',pawn:1,home:2,starter:4},{action:'mission'},{action:'start'}]){
  if(d.action==='mission')d.key=tableView(t).choices[0].key
  t=playLocal(t,d)
 }
 return t
}
const player=t=>t.room.seven.seats[t.room.seven.index]
function act(t,action,args={}){
 const {turn,serial}=t.room.seven
 return playLocal(t,{turn,serial,action,...args})
}
function assign(q,id,count=0,data={}){
 q.mission={id,key:'lenda'+id,count,n:0,sites:[],...data}
}
const choice=(t,i=0)=>act(t,'story',{choice:i})
test('Coleção completa, todas as capas, sorteios por cenário e ciclo sem repetição',()=>{
 assert.equal(livro.missoes.length,30)
 assert.equal(livro.artefatos.length,40)
 assert.equal(new Set(livro.missoes.flatMap(m=>[m.artefato,m.extra?.artefato].filter(Boolean))).size,40)
 for(const [map,letter] of Object.entries({lua:'L',mata:'M',sertao:'S'})){
  const seen=[]
  const pool=livro.missoes.filter(m=>m.mapas.includes(letter))
  for(const _ of pool){
   const options=dealStories(map,()=>0,seen)
   assert.equal(new Set(options.map(o=>o.key)).size,3)
   for(const o of options){
    assert.ok(pool.some(m=>m.id===o.id&&m.capitulos.length===3))
    assert.ok(!readFileSync('public/sete/'+o.art+'.webp').includes(Buffer.from('ANMF')))
   }
   const first=options.find(o=>!seen.includes(o.id));assert.ok(first);seen.push(first.id)
  }
 }
})
test('Três capítulos, prêmio opcional, escolhas persistentes e novo sorteio',()=>{
 let t=table(),q=player(t)
 assign(q,2);q.gold=8;q.hand=['IN-01'];q.pc=5
 t=act(t,'card',{card:'IN-01'})
 assert.equal(player(t).mission.count,1);assert.equal(player(t).pc,8)
 const shops=mapFor('mata').houses.filter(h=>h.icon==='comerciante')
 for(const h of shops.slice(0,2)){
  q=player(t);q.pos=h.id;q.shop=null;q.gold=40
  t=act(t,'shop');t=act(t,'trade',{card:player(t).shop[0]})
 }
 assert.equal(player(t).mission.count,2)
 assert.equal(player(t).potions.length,3);player(t).pos=1;player(t).gold=13
 t=choice(t,tableView(t).story.options.findIndex(o=>o.title.includes('Oferecer')))
 assert.equal(player(t).gold,23);assert.deepEqual(player(t).story.bag,[2,32])
 const view=tableView(t);assert.equal(view.story.options.length,3)
 assert.throws(()=>choice(t,22))
 t=choice(JSON.parse(JSON.stringify(t)))
 assert.equal(player(t).relics.length,1)
 assert.equal(tableView(t).story.choices.length,3)
 t=choice(t)
 assert.equal(player(t).mission.count,0)
 assert.deepEqual(player(t).story.done,[2])
 const raw={}
 t.room.seven.winners=[]
 finishRecords(t.room.seven,(id,i,k)=>{if(id===t.who){const r=raw[i]??={};r[k]=(r[k]||0)+1}})
 const career=progress(raw).career
 assert.equal(coinsFor(career),55);assert.equal(career.xp,30)
})
test('Apenas o marcador é público. Garimpo cobra uma vez e bloqueia a entrega gratuita',()=>{
 let t=table(),q=player(t),r=t.room.seven.seats.find(a=>a!==q)
 assign(q,1);assign(r,15,2,{mark:q.pos,secret:'sigilo'})
 q.pc=1
 const v=tableView(t);assert.ok(!JSON.stringify(v).includes('sigilo'))
 const i=v.story.options.findIndex(o=>o.title.includes('Garimpar'))
 assert.ok(i>=0)
 t=choice(t,i);assert.equal(player(t).gold,2);assert.equal(player(t).pc,0)
 assert.equal(tableView(t).story.options.some(o=>o.title.includes('Garimpar')),false)
})
test('Equipamento pessoal limitado a três e bloqueado após a primeira ação',()=>{
 let t=table(),q=player(t);assign(q,1);q.story.bag=[1,2,3,4];q.hand=['IN-01']
 for(let i=0;i<3;i++)t=choice(t,i)
 assert.equal(tableView(t).story.options.length,3)
 t=act(t,'card',{card:'IN-01'});assert.equal(tableView(t).story.options.length,0)
})
for(const map of ['mata','lua','sertao'])test('Mesa automatizada · '+map,()=>{
 let t=table(map)
 for(const q of t.room.players){q.bot=true;q.difficulty='normal';q.personality='balanced'}
 let seed=231
 for(let i=0;i<180&&t.room.phase==='expedition';i++)t=playBot(t,n=>(seed=seed*16807%2147483647)%n)
 assert.ok(t.room.seven.turn>4)
})

for(const m of livro.missoes)test('Conclusão e prêmio · '+m.nome,()=>{
 const map=m.mapas.includes('M')?'mata':m.mapas.includes('L')?'lua':'sertao'
 const t=table(map),g=t.room.seven,q=player(t),r=g.seats.find(v=>v!==q),board=mapFor(map)
 const house=icon=>board.houses.find(h=>h.icon===icon).id
 const at=Object.fromEntries(board.houses.map(h=>[h.id,h]))
 const e={board,at,low:true,items:[],maxHP:()=>20,desert:()=>({night:true,caravan:q.pos,springs:[]}),terrain:()=> 'agua',
  adj:(_,from)=>[{to:q.pos}],shuffle:a=>a,log(){},rnd:()=>0,heal(){},ok:assert.ok,coins:(p,n)=>p.gold+=n,
  draw(){},drawMarket:(k,n)=>Array.from({length:n},(_,j)=>(k==='rel'?'R':'P')+'-0'+(j+1)),closeShop(){},arrival(){},use(){}}
 q.pc=20;q.mv=8;q.gold=25;q.prep=3;q.team[0].hp=20;q.team[0].warded=true
 q.story.turn={kinds:['santuario'],names:['a','b','c']}
 assign(q,m.id,2);const b=q.mission
 const fire=(evt,data)=>story(g,q,e,evt,data)
 const choose=(name='')=>{
  const opts=fire('view').options
  const choice=opts.findIndex(o=>o.title.includes(name));assert.ok(choice>=0,name+' · '+JSON.stringify(opts))
  fire('choose',{choice})
 }
 const walk={from:57,to:q.pos,r:{type:'rota-mata-fechada',forest:true}}
 const win={f:{a:q.id,trial:98,wild:{id:98}}}
 switch(m.id){
  case 1:case 14:fire('end');break
  case 2:choose('Oferecer');break
  case 3:b.n=1;fire('win',{...win,enemy:r});break
  case 4:b.sites=[3];fire('after',{jar:4});break
  case 5:q.pos=board.houses.find(h=>h.terrain==='agua'&&h.icon!=='santuario'&&h.icon!=='batalha-obrigatoria').id;r.pos=board.houses.find(h=>h.icon==='casa-neutra'&&h.id!==q.pos).id;b.n=1;choose('Cantar');break
  case 6:b.fires=[];fire('win',win);break
  case 7:q.shop=[];choose('Consertar');break
  case 8:b.card='IN-04';q.discard.push(b.card);fire('end');break
  case 9:q.pos=66;b.foot=66;b.pair=[75,68];choose('Pagar');break
  case 10:b.mark=q.pos;b.lit=true;choose('Entregar');break
  case 11:q.shop=[];choose('Reparar');break
  case 12:q.pos=house('descanso');choose('Entregar');break
  case 13:q.pos=3-q.home;choose('Acender');break
  case 15:b.mark=q.pos;b.visited=true;fire('walk',walk);break
  case 16:b.mark=q.pos;fire('walk',walk);break
  case 17:b.sites=[33];fire('walk',walk);break
  case 18:b.mark=q.pos;choose('Reunir');break
  case 19:q.pos=66;b.sites=[68];choose('Entregar');break
  case 20:fire('walk',walk);break
  case 21:b.mark=q.pos;choose('Traçar');break
  case 22:fire('win',{f:{a:q.id,trial:100}});break
  case 23:choose('Resgatar');break
  case 24:b.moves=['guard','hit'];fire('win',win);break
  case 25:b.mark=q.pos;b.returned=true;choose('Telha');break
  case 26:b.n=2;choose('Finalizar');break
  case 27:q.pos=house('descanso');fire('end');break
  case 28:fire('round',{a:'hit',prev:'guard',i:0,enemy:r,f:{a:q.id},v:{attacker:0,n:2}});break
  case 29:b.mark=57;b.exit=q.pos;b.from=57;fire('walk',walk);break
  case 30:choose('Ritual');break
 }
 assert.equal(b.count,3)
 assert.ok(q.story.bag.includes(m.artefato))
 assert.equal(q.story.coins,m.moedas)
 for(let i=0;i<12&&q.story.queue[0]?.type!=='next';i++)choose()
 assert.equal(q.story.queue[0]?.choices.length,3)
})


for(const [map,id,trial] of [['mata',6,98],['lua',19,99],['sertao',22,100]])test('Arena e dados da prova · '+trial,()=>{
 let t=table(map)
 const g=t.room.seven,q=player(t)
 q.pc=5;q.pos=id===19?66:mapFor(map).houses.find(h=>h.icon==='casa-neutra').id
 assign(q,id,id===19?1:2,{mark:q.pos,ruin:true,since:-2,fires:[4,7]})
 const i=tableView(t).story.options.findIndex(o=>o.title.includes('Desafiar'))
 assert.ok(i>=0);t=choice(t,i)
 let v=tableView(t)
 assert.equal(v.fight.wild.id,trial)
 assert.ok(v.tactics)
 for(let j=0;j<20&&v.fight&&v.fight.n===1;j++){
  const {step,n}=v.fight
  t=act(t,'fight',{step,n,choice:step==='reaction'?0:'hit'});v=tableView(t)
 }
 assert.ok(!v.fight||v.fight.n>1)
 assert.ok(t.room.seven.wild.every(a=>!a.includes(trial)))
})
