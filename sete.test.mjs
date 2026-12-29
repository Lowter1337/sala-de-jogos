import {maps} from './public/sete/mapas.mjs';
import {seteAct} from './public/sete/sete.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {view,act,addPlayer,roomGame,roomCapacity} from './game.mjs';
import {seteData as D} from './public/sete/dados.mjs';
import {serialize,deserialize} from 'node:v8';
function start(n=2,mapId) {
  const room={worldEvents:false,game:roomGame('sete-encantos'),phase:'lobby',code:'TESTE1',players:[],index:0,used:new Set()};
  assert.equal(roomCapacity(room),4);
  for(let i=0;i<n;i++){
    const q=addPlayer(room,'Pessoa '+i);
    if(i)assert.throws(()=>act(room,q,{action:'pick',pawn:0,starter:7,home:1}));
    act(room,q,{action:'pick',pawn:i,starter:[7,4,2,7][i],home:2});
  }
  if(mapId)act(room,room.players[0],{action:'map',mapId});
  act(room,room.players[0],{action:'start'});
  const g=room.seven;
  const current=()=>g.seats[g.index];
  function play(action,extra={},q=current()){
    const f=g.fight;
    act(room,room.players.find(a=>a.id===q.id),{action,turn:g.turn,serial:g.serial,n:f?.n,step:f?.step,...extra});
  }
  const state=q=>view(room,room.players.find(a=>a.id===(q??current()).id));
  return {room,g,current,play,state};
}
function useAll({current,play}){
  const q=current();
  for(let j=0;q.hand.length||q.peek;j++){
    assert.ok(j<100);
    if(q.peek)play('peek',{choice:'keep'});else play('card',{card:q.hand[0],choice:'mv'});
  }
}
test('80 casas conectadas, 7 objetivos secretos, 10 baús, 9 jarros e 96 formas',()=>{
  const {room,g,state}=start(4),v=state();
  assert.equal(D.houses.length,80);assert.equal(D.links.length,123);
  const seen=new Set([2]);for(const x of seen)for(const l of D.links)if([l.a,l.b].includes(x))seen.add(l.a===x?l.b:l.a);
  assert.equal(seen.size,80);
  assert.equal(D.creatures.length,96);assert.equal(v.goals.length,7);assert.equal(v.offer.length,5);
  assert.equal(Object.keys(v.piles).length,19);assert.equal(v.pactAt.length,9);
  assert.deepEqual(g.wild.map(d=>d.length),[51,25,10]);
  assert.deepEqual(Object.values(g.goals).sort(),[0,1,2,3,4,5,6]);
  assert.equal(v.seats.filter(s=>s.hand).length,1);
  assert.ok(!JSON.stringify(v).includes(room.players[0].token));
  assert.deepEqual(deserialize(serialize(room)),room);
});
for(const n of [2,3,4])test('rodízio e descarte com '+n+' jogadores',()=>{
  const table=start(n),{g,play,current}=table;
  for(let i=0;i<n*6;i++){
    const q=current();
    assert.equal(q.hand.length+q.played.length,5);
    assert.throws(()=>play('end'));
    assert.throws(()=>play('peek',{choice:'bottom'}));
    assert.throws(()=>play('card',{card:q.hand[0]},g.seats.find(m=>m!==q)));
    useAll(table);
    assert.equal(q.hand.length,0);
    play('end');assert.equal(q.deck.length+q.discard.length,10);assert.equal(q.pc+q.mv,0);
  }
});
test('compra, evolução, custo de rota, tranca e vencedor na terceira entrega',()=>{
  const t=start(),{g,current,play,state}=t,q=current();
  q.team=[{id:7,hp:4}];q.pe=3;q.pc=90;q.mv=12;q.trail=0;q.tax=0;
  const k=g.offer[0]='AC-04';play('buy',{slot:0});assert.ok(q.discard.includes(k));assert.equal(g.offer.length,5);
  play('evolve',{target:0});assert.equal(q.team[0].id,8);assert.equal(q.pe,0);
  play('walk',{to:3});assert.equal(q.mv,11);
  q.pos=15;assert.throws(()=>play('walk',{to:17}));play('walk',{to:16});
  for(const i of [0,1,2]){
    q.pos=+Object.keys(g.goals)[0];play('take');q.pos=2;play('deliver');
  }
  assert.equal(state().phase,'finished');assert.deepEqual(g.winners,[q.id]);
  assert.equal(state().players.find(a=>a.id===q.id).score,q.delivered.reduce((sum,i)=>sum+Number(D.items[i][1]),0));
});
test('escolhas simultâneas ficam privadas e o desafiante pode roubar',()=>{
  const {g,play,current,state}=start(),p=current(),q=g.seats.find(a=>a!==p);
  p.pos=q.pos=3;p.pc=2;p.team=[{id:70,hp:13}];q.team=[{id:7,hp:1}];q.item=4;
  play('challenge',{target:q.id});play('fight',{choice:'hit'});
  assert.equal(state(q).exchange,undefined);assert.equal(state(q).fight.chosen,false);assert.equal(state(q).fight.moves,undefined);
  assert.throws(()=>play('fight',{choice:'hit'}));
  for(let i=0;g.fight?.step==='fight'&&i<40;i++){
    p.team[0].hp=13;
    if(!g.fight.moves[p.id])play('fight',{choice:'hit'});
    play('fight',{choice:'hit'},q);
    const e=state(p).exchange;
    assert.deepEqual(e,state(q).exchange);
    assert.equal(e.id,g.serial);
    assert.deepEqual(e.units.map(u=>u.id),[70,7]);
    assert.equal(e.rolls[0][1],12);
    assert.ok(e.rolls.some(r=>r[1]===20));
    assert.equal(e.rolls.some(r=>r[1]===4),!e.dodge);
    for(const [,n,v] of e.rolls)assert.ok(v>0&&v<=n);
  }
  assert.equal(g.fight.step,'steal');play('fight',{choice:'yes'});
  assert.equal(p.item,4);assert.equal(q.item,null);assert.equal(q.hp,2);
});
test('batalhas, captura, baús, jarros, descanso e comerciante',()=>{
  const t=start(),{g,play,current}=t,p=current();useAll(t);p.pc=100;p.gold=50;
  const locate=icon=>D.houses.find(h=>h.icon===icon).id;
  p.pos=locate('comerciante');g.pot=['P-01','P-06','P-20'];g.potUsed=[];play('shop');assert.equal(p.shop.length,6);
  play('trade',{card:'P-06'});play('drink',{card:'P-06'});
  for(const icon of ['acampamento-abandonado','altar-garrafa-do-saci']){
    p.pos=locate(icon);play('open',{to:p.pos});assert.equal(g.loot[p.pos].length,2);
    assert.throws(()=>play('open',{to:p.pos}));
  }
  play('pact');assert.equal(p.relics.length,1);p.relics=[];
  const target=locate('batalha-obrigatoria'),link=D.links.find(l=>[l.a,l.b].includes(target)&&l.gate==='sem-bloqueio');
  p.pos=link.a===target?link.b:link.a;p.mv=50;play('walk',{to:target});
  assert.ok(g.fight.wild);g.fight.wild={id:24,hp:1};p.capture=12;
  for(let j=0;g.fight?.step==='fight'&&j<60;j++){p.team[0].hp=20;play('fight',{choice:'hit'});}
  play('fight',{choice:'yes'});
  assert.equal(t.state().exchange.capture,true);
  assert.deepEqual(t.state().exchange.rolls[0].slice(0,2),['Captura',12]);
  assert.equal(p.team.length,2);assert.equal(g.encounters,1);
  p.pos=locate('descanso');useAll(t);play('rest');assert.equal(g.turn,2);
});

test('jarro oferece o pacto só na primeira visita e mantém o prêmio na recusa',()=>{
  const {current,play,state,g}=start(),q=current();
  q.pos=D.houses.find(h=>h.icon==='altar-garrafa-do-saci').id;q.pc=15;
  play('open',{to:q.pos});
  assert.ok(state().pact);
  assert.equal(state(g.seats.find(x=>x!==q)).pact,undefined);
  assert.throws(()=>play('walk',{to:1}));
  play('decline');
  assert.equal(g.loot[q.pos].length,2);
  assert.equal(g.pactAt[q.pos],undefined);
  assert.throws(()=>play('pact'));
});

test('a sétima entrega usa o valor dos itens e não a ordem dos jogadores',()=>{
  const {room,play,g,current,state}=start(4);
  const q=current(),others=g.seats.filter(x=>x!==q);
  g.seats.forEach(s=>s.delivered=[]);
  for(const [i,ids] of [[0,[2,5]],[1,[0,3]],[2,[4,1]]]){
    others[i].delivered=ids;
    room.players.find(v=>v.id===others[i].id).score=ids.reduce((n,k)=>n+Number(D.items[k][1]),0);
  }
  g.goals={};q.item=6;q.pc=1;play('deliver');
  assert.deepEqual(state().winners,[others[0].id]);
});

test('o peão pode evitar encontro obrigatório com o Gorro e o turno segue',()=>{
  const {play,current,g}=start(),q=current();
  const l=D.links.find(l=>l.gate==='sem-bloqueio'&&D.houses.some(h=>h.id===l.b&&h.icon==='batalha-obrigatoria'));
  q.item=1;q.expiry=7;q.pos=l.a;q.mv=4;
  play('walk',{to:l.b});
  assert.equal(g.fight.step,'refuse');
  play('fight',{choice:'no'});
  assert.equal(g.fight,undefined);
  assert.equal(g.encounters,0);
});

test('a animação de fuga sobrevive ao encerramento sem sortear um ataque',()=>{
  const {g,current,state,play}=start(),a=current(),b=g.seats.find(q=>q!==a);
  a.pos=b.pos=3;a.pc=2;
  play('challenge',{target:b.id});g.fight.n=12;
  play('fight',{choice:'run'});play('fight',{choice:'guard'},b);
  assert.equal(state().fight,undefined);
  assert.equal(state().exchange.escape,0);
  assert.equal(state().exchange.rolls.length,1);
  assert.equal(state().exchange.rolls[0][0],'Fuga');
});

import {battle} from './public/sete/duelo-sete.mjs';
const form=id=>({id,hp:D.creatures[id].stats[1]});
test('1.5 · penalidades compradas ficam na mão e descartá-las não cobra taxas',()=>{
  const {current,play}=start(),p=current();
  p.hand=['IN-05','IN-07','OF-11','OF-21'];p.deck=['IN-08','IN-07'];
  play('card',{card:'IN-05',other:'IN-07'});
  play('card',{card:'OF-11'});
  assert.deepEqual(p.hand.slice(-2),['IN-07','IN-08']);
  play('card',{card:'OF-21',other:'IN-08'});assert.equal(p.tax+p.trail,0);
  play('card',{card:'IN-07'});assert.equal(p.trail,1);
  p.hand=['IN-08','IN-03','IN-04'];p.pc=0;
  for(const card of [...p.hand])play('card',{card});
  assert.equal(p.tax,1);assert.equal(p.pc,4);
});
test('uma evolução por turno inclusive com o Uirapuru',()=>{
  const {current,play}=start(),p=current();
  p.team=[form(2),form(4),form(91)];p.pos=3;p.pc=p.pe=30;
  play('evolve',{target:0});assert.equal(p.team[0].id,1);
  p.pos=1;assert.throws(()=>play('evolve',{target:1}));assert.throws(()=>play('evolve',{target:0}));
  assert.equal(p.pc,29);
});
test('Boitatá em todas as formas só ignora o custo do terreno escuro na liderança',()=>{
  const {current,state}=start(),p=current();
  const r=D.links.find(r=>r.type==='rota-escuridao');p.pos=r.a;
  const cost=()=>state().paths.find(x=>x.to===r.b).cost;
  for(const i of [0,1,2]){
    p.team=[form(i)];p.trail=0;assert.equal(cost(),1);p.trail=1;assert.equal(cost(),2);
    p.team.unshift(form(7));assert.equal(cost(),3);
  }
});
test('reação privada do Boitatá persiste sem sortear outro dado',()=>{
  const {current,play,state,g}=start(),p=current(),q=g.seats.find(t=>t!==p);
  p.team=[{...form(0),glow:true}];q.team=[form(70)];p.pos=q.pos=3;p.pc=3;
  play('challenge',{target:q.id});
  g.fight.tape=[12,1,12,1,1,1,1,1];
  play('fight',{choice:'hit'});play('fight',{choice:'hit'},q);
  assert.equal(state().fight.step,'reaction');assert.ok(state().fight.question);assert.equal(state(q).fight.question,undefined);
  assert.throws(()=>play('fight',{choice:0},q));
  g.fight=deserialize(serialize(g.fight));play('fight',{choice:0});
  assert.equal(state().exchange.move,'flare');assert.equal(p.team[0].glow,false);
});
test('efeitos da reserva, recompra, cura e troca de líder',()=>{
  const {current,play,state}=start(),p=current();
  p.team=[form(14),form(94),form(77)];p.team[0].hp=1;p.deck=['IN-01','IN-07'];
  const beforeSwap=p.mv;play('swap',{target:1});assert.equal(p.mv,beforeSwap+2);play('decide',{choice:0});play('decide',{choice:0});
  assert.equal(p.hand.at(-1),'IN-07');assert.equal(p.trail,0);
  const option=state().options.find(o=>o.key.startsWith('sap'));assert.ok(option);
  play('ability',{key:option.key});assert.equal(p.team[1].hp,2);
  assert.throws(()=>play('ability',{key:option.key}));
});
function exchange(x,y,rolls,extra={}){
  const side=(id,types)=>({id,team:types.map(form),relics:[],gold:4,tapped:[],hp:3,skills:{},mv:0});
  let a=side('a',x),b=side('b',y);
  let f={n:1,moves:{a:'hit',b:'hit'},a:'a',b:'b',mirror:{},flees:{},fixed:{},tape:rolls,...extra};
  if(extra.wild){f.b=undefined;f.moves.wild='hit';b.id='wild'}
  for(let i=0;i<20;i++){
    const res=battle(f,a,b,extra.biome||'agua',2,()=>1);
    if(res)return res;
    (f.answers??=[]).push(0);
  }
  throw Error('Loop de reações');
}
test('Anhangá absorve o golpe, Ariranha contra-ataca e o Bicho protege contra sangramento',()=>{
  const r=exchange([24,11],[70],[1,12,1,4],{wild:true});
  assert.equal(r.event.reserve,true);assert.equal(r.a.team[0].hp,4);assert.equal(r.a.team[1].hp,form(11).hp-2);
  const counter=exchange([12],[6],[1,12,20]);assert.equal(counter.b.team[0].hp,form(6).hp-1);
  const seven=exchange([24,15],[64],[1,12,1,1]);assert.equal(seven.a.team[0].b.bleed,undefined);
  assert.equal(seven.a.team[1].b.saved,true);
});
test('96 formas em todos os confrontos com rolagens e reações válidas',()=>{
  for(let x=0;x<96;x++)for(let y=0;y<96;y++){
    const result=exchange([x],[y],[12,1,3,4,1,1],{biome:['agua','sombra','mata-fechada'][y%3],moves:{a:'hit',b:y%2?'guard':'hit'}});
    for(const q of [result.a,result.b])assert.ok(Number.isFinite(q.team[0].hp)&&q.team[0].hp>=0);
    assert.ok(result.event.rolls.length);
  }
});

test('habilidades de exploração só oferecem escolhas ao dono e cobram os custos',()=>{
  const t=start(3),{current,state,g,play}=t,p=current(),other=g.seats.find(q=>q!==p);
  const at=icon=>D.houses.find(h=>h.icon===icon).id;
  const run=key=>play('ability',{key});
  p.pos=at('santuario');p.gold=10;p.team=[form(10),form(90),form(91)];
  run('learn90');run('gold2');assert.equal(p.gold,6);assert.equal(p.pc,2);assert.equal(p.pe,1);
  assert.throws(()=>run('gold2'));
  p.team=[form(46)];p.deck=['IN-03'];p.hand=['IN-07'];run('bottom');
  assert.equal(state(other).decision,undefined);assert.equal(state(other).options.length,0);
  play('decide',{choice:1});assert.deepEqual(p.deck,['IN-07']);assert.deepEqual(p.hand,['IN-03']);
  p.team=[form(62)];p.hand.push('IN-08');p.deck=['IN-01','IN-02'];run('ash0-1');
  assert.deepEqual(p.hand,['IN-02','IN-01']);assert.equal(p.tax,0);
  p.team=[form(78)];run('seed0');assert.equal(p.deck.at(-1),'IN-08');
  p.team=[form(25)];p.hand=['OF-11'];p.deck=['IN-05','IN-08'];
  play('card',{card:'OF-11'});play('decide',{choice:1});assert.deepEqual(p.hand,['IN-05']);assert.deepEqual(p.deck,['IN-08']);
  p.team=[form(22)];p.pos=at('comerciante');play('shop');p.gold=100;
  const v=p.shop[0];play('trade',{card:v});assert.equal(p.gold,101-D.cards[v][1]);
  run('market2');play('decide',{choice:0});assert.equal(p.shop.length,5);
});
test('mais de uma troca com a Cuca, Mula, Rasga-Mortalha e Saci',()=>{
  const t=start(),{current,g,play,state}=t,a=current(),b=g.seats.find(q=>q!==a);
  a.pos=b.pos=3;a.pc=3;a.team=[form(34)];b.team=[form(75)];
  play('challenge',{target:b.id});g.fight.tape=[12,1,1];
  const hit=()=>{play('fight',{choice:'hit'});play('fight',{choice:'hit'},b)};
  hit();assert.match(state().fight.question.title,/Sono/);play('fight',{choice:0});
  assert.equal(g.fight.sleep,a.id);assert.throws(()=>play('fight',{choice:'hit'},b));
  g.fight.tape=[1,1];play('fight',{choice:'nightmare'});assert.equal(state().exchange.rolls[0][1],4);
  if(g.fight.step==='continue')play('fight',{choice:0},b);
  a.team=[form(81)];b.team=[form(85)];g.fight.tape=[12,1,1,1,1];
  hit();assert.equal(state().fight.step,'reaction');play('fight',{choice:0});assert.equal(b.team[0].b.daze,true);
  g.fight.tape=[9,1,20];hit();assert.equal(state(b).fight.step,'reaction');
  assert.equal(state().fight.question,undefined);play('fight',{choice:0},b);assert.equal(g.fight,undefined);
});
test('o mapa oferece habilidades, caminhos e decisões válidas para as 96 formas',()=>{
  const {current,state,g}=start(4),p=current();
  for(let id=0;id<96;id++){
    p.team=[form(id),form(55),form(23)];p.gold=p.mv=p.pc=8;
    for(const h of D.houses){
      p.pos=h.id;const s=state();
      assert.equal(new Set(s.options.map(o=>o.key)).size,s.options.length);
      assert.ok(s.paths.every(r=>r.cost>=0&&Number.isInteger(r.cost)));
    }
  }
});

test('habilidades de passagem, chegada e tesouro respeitam liderança e reserva',()=>{
  const {current,play,state,g}=start(),p=current();
  p.mv=15;p.pc=10;
  const h=D.houses.find(h=>h.icon==='acampamento-abandonado');
  const r=D.links.find(r=>[r.a,r.b].includes(h.id));
  p.pos=r.a===h.id?r.b:r.a;
  p.team=[form(53),form(77),form(55)];p.team[0].hp=1;
  g.loot[h.id]=[0];
  play('ability',{key:'treasure'+h.id});assert.equal(state().decision[0],'2 ouro');
  assert.equal(g.loot[h.id].length,1);play('decide',{choice:0});
  p.pos=h.id;play('open',{to:h.id});assert.equal(p.gold,3);
  for(let i=0;i<3&&p.decision;i++)play('decide',{choice:0});
  assert.equal(p.team[0].hp,Math.min(5,form(53).hp));
  const target=D.houses.find(h=>h.icon==='batalha-obrigatoria');
  const link=D.links.find(l=>[l.a,l.b].includes(target.id)&&l.gate==='sem-bloqueio');
  p.pos=link.a===target.id?link.b:link.a;p.team=[form(69)];
  const cost=state().paths.find(t=>t.to===target.id).cost;
  play('walk',{to:target.id,avoid:true});assert.equal(p.mv,14-cost);
  assert.equal(g.fight,undefined);assert.equal(p.pos,target.id);
});
test('a Vela dos Perdidos não deixa outro jogador escolher a casa',()=>{
  const t=start(),{current,play,g,state}=t,p=current(),q=g.seats.find(t=>t!==p);
  useAll(t);p.item=1;p.expiry=0;q.team=[form(4),form(63)];
  play('end');const v=state().returnChoice;
  assert.equal(v.who,q.id);assert.equal(v.sites.length,2);assert.equal(state(p).returnChoice.sites,undefined);
  assert.throws(()=>play('return-item',{to:v.sites[0]},p));
  play('return-item',{to:v.sites[1]},q);assert.equal(g.goals[v.sites[1]],1);
});
test('Ataque Duplo, Muralha e defesa da reserva são limitados',()=>{
  const r=exchange([52],[35],[12,1,1,1,1],{biome:'sombra'});
  assert.equal(r.f.second,'a');assert.ok(r.a.skills[52]);
  const t=start(),{current,play,state,g}=t,a=current(),b=g.seats.find(t=>t!==a);
  a.pos=b.pos=3;a.pc=2;a.team=[form(56),form(24),form(23)];b.team=[form(0)];
  play('challenge',{target:b.id});assert.equal(state().fight.step,'wall');
  play('fight',{choice:1});assert.equal(a.team[0].id,24);g.fight.tape=[1,12,1,4];
  play('fight',{choice:'hit'});play('fight',{choice:'hit'},b);
  assert.equal(g.exchange.damage,1);assert.equal(a.skills[23],true);assert.equal(a.team[0].b.wall,undefined);
});

import {existsSync} from 'node:fs';
const offers15=Object.keys(D.cards).filter(k=>k.startsWith('OF-'));
test('Oferta 1.5 · 240 exemplares, quantidades e artes das 96 ações',()=>{
  const all=offers15.flatMap(k=>Array(D.cards[k][3]).fill(k));
  assert.equal(offers15.length,96);
  assert.equal(all.length,240);
  assert.equal(offers15.filter(k=>D.cards[k][3]===3).length,48);
  for(const k of offers15){
    assert.ok([2,3].includes(D.cards[k][3]),k);
    assert.ok(existsSync(new URL('./public/sete/'+k+'.webp',import.meta.url)),k);
  }
});
test('Oferta 1.5 · resolver as 96 ações e caminhos de escolha com estado serializável',()=>{
  for(const k of offers15)for(const route of [0,1,2,3]){
    const {current,play,state,g}=start(),p=current();
    p.pos=D.houses.find(h=>h.icon==='comerciante').id;p.pc=5;play('shop');
    p.gold=5;p.mv=4;p.prep=2;p.item=0;p.team=[{id:7,hp:3},{id:4,hp:1}];
    p.hand=[k,'IN-07','IN-08','OF-11'];p.discard=['IN-01','OF-01'];
    p.deck=['IN-03','OF-02','IN-01'];p.played=['IN-02','IN-04','IN-05'];p.steps=1;
    play('card',{card:k});
    for(let i=0;p.decision;i++){
      assert.ok(i<15,k);
      assert.equal(state(g.seats.find(a=>a!==p)).decision,undefined);
      const options=state().decision[1];
      assert.ok(options.length,k);
      p.decision=deserialize(serialize(p.decision));
      play('decide',{choice:Math.min(route,options.length-1)});
    }
    assert.ok(!p.queue,k);
    for(const v of [p.pc,p.mv,p.pe,p.prep,p.gold])assert.ok(Number.isFinite(v)&&v>=0,k);
  }
});
test('Descarte de penalidades, decisões exclusivas, Correio e Pote de Ouro',()=>{
  const {current,play,g}=start(),p=current();
  p.hand=['OF-80','IN-07','IN-08','OF-78','OF-60'];p.deck=['IN-01','IN-02'];p.pc=50;
  play('card',{card:'OF-80'});assert.throws(()=>play('decide',{choice:99}));
  assert.throws(()=>play('buy',{slot:0}));
  for(let i=0;i<3;i++)play('decide',{choice:0});
  assert.equal(p.trail+p.tax,0);assert.equal(p.gold,3);assert.equal(p.pe,2);
  assert.deepEqual(p.discard,['IN-07','IN-08']);
  play('card',{card:'OF-78'});const top=g.offer[0]='AC-14';play('buy',{slot:0,mail:true});
  assert.equal(p.deck.at(-1),top);assert.equal(p.gold,2);
  play('card',{card:'OF-60'});assert.throws(()=>play('buy',{slot:0}));
});


test('Pulso de Brasa repete só o dado baixo e o escudo expira após o primeiro golpe',()=>{
  const {current,g,play,state}=start(),p=current(),b=g.seats.find(q=>q!==p);
  p.pos=b.pos=3;p.pc=4;p.hand=['OF-38','OF-45'];
  p.team=[{id:7,hp:10}];b.team=[{id:7,hp:10}];
  play('card',{card:'OF-38'});play('card',{card:'OF-45'});play('challenge',{target:b.id});
  g.fight.tape=[12,1,1,1,4];
  play('fight',{choice:'hit'});play('fight',{choice:'hit'},b);
  assert.match(state().fight.question.title,/Pulso/);assert.equal(state(b).fight.question,undefined);
  play('fight',{choice:0});
  assert.equal(p.prep,0);assert.equal(b.team[0].hp,6);
  assert.ok(state().exchange.rolls.some(r=>r[0]==='Pulso'&&r[2]===4));
  for(const hp of [8,4]){
    g.fight.tape=[1,12,1,4];play('fight',{choice:'hit'});play('fight',{choice:'hit'},b);
    assert.equal(p.team[0].hp,hp);
  }
});
test('Rastreamento, Fôlego, prêmio e isca aguardam a vitória e a captura',()=>{
  const {current,g,play}=start(),p=current();
  p.hand=['OF-62','OF-64','OF-92','OF-66'];p.prep=3;p.mv=10;
  p.team=[{id:7,hp:5}];g.wild[0].push(24);
  play('card',{card:'OF-62'});play('decide',{choice:0});
  play('card',{card:'OF-64'});play('card',{card:'OF-92'});play('decide',{choice:1});
  play('card',{card:'OF-66'});
  const to=D.houses.find(h=>h.icon==='batalha-obrigatoria').id;
  const l=D.links.find(l=>[l.a,l.b].includes(to)&&l.gate==='sem-bloqueio');
  p.pos=l.a===to?l.b:l.a;play('walk',{to});
  assert.equal(g.fight.wild.id,24);g.fight.wild.hp=1;g.fight.tape=[12,1,1,3,3];
  play('fight',{choice:'hit'});assert.equal(g.fight.step,'hunt');
  const pe=p.pe,gold=p.gold;play('fight',{choice:1});
  assert.throws(()=>play('fight',{choice:'yes',bait:2}));
  p.capture+=12;play('fight',{choice:'yes',bait:1});
  assert.equal(p.prep,1);assert.equal(p.team.length,2);
  assert.equal(p.pe,pe+3);assert.equal(p.gold,gold+2);
});

test('Último coração no turno do rival · apenas a vítima escolhe qual criatura perder',()=>{
  const {current,play,g,state}=start(),p=current(),q=g.seats.find(v=>v!==p);
  p.pos=q.pos=3;p.team=[{id:7,hp:4}];p.pc=6;
  q.hp=1;q.pe=5;q.potions=['P-06'];q.team=[{id:7,hp:1},{id:4,hp:3},{id:2,hp:4}];
  play('challenge',{target:q.id});g.fight.tape=[12,1,1,4];
  play('fight',{choice:'hit'});play('fight',{choice:'hit'},q);
  assert.equal(state().lossChoice,q.id);assert.equal(q.team.length,3);
  assert.equal(q.pos,q.home);assert.equal(q.pe,3);assert.deepEqual(g.drops[3],['P-06']);
  assert.throws(()=>play('lose-creature',{target:1},p));
  assert.throws(()=>play('lose-creature',{target:3},q));
  assert.throws(()=>play('lose-creature',{target:0,serial:g.serial-1},q));
  assert.throws(()=>play('buy',{slot:0}));
  g.losses=deserialize(serialize(g.losses));
  play('lose-creature',{target:1},q);
  assert.deepEqual(q.team.map(t=>t.id),[7,2]);assert.equal(current(),p);
  assert.equal(state().lossChoice,undefined);
  p.hand=[];play('end');assert.equal(current(),q);assert.equal(q.hp,3);
  assert.ok(q.team.every(t=>t.hp===D.creatures[t.id].stats[1]));
});
test('Brasa do Boitatá · espera a escolha antes de avançar, preserva a última criatura',()=>{
  for(const many of [true,false]){
    const {play,current,g,state}=start(),p=current();
    p.hand=[];p.item=2;p.hp=1;p.team=[{id:7,hp:2}];if(many)p.team.push({id:4,hp:3});
    play('end');
    if(many){
      assert.equal(current(),p);assert.equal(state().lossChoice,p.id);
      play('lose-creature',{target:0});
    }
    assert.equal(p.team.length,1);assert.equal(p.team[0].id,many?4:7);
    assert.equal(g.turn,2);assert.notEqual(current(),p);assert.equal(state().lossChoice,undefined);
  }
});

test('Consulta não revela ordem, mão ou zonas do rival durante compra e inspeção',()=>{
  const {g,current,state,play}=start(4),p=current(),other=g.seats.find(q=>q!==p);
  const rival=()=>state(other).seats.find(q=>q.id===p.id);
  const self=()=>state().seats.find(q=>q.id===p.id);
  p.hand=['OF-14','OF-11'];p.deck=['IN-08','IN-02','IN-02'];p.discard=['IN-05'];
  const totals=rival().collection;
  assert.equal(rival().hand,undefined);assert.equal(rival().drawCounts,undefined);
  assert.equal(rival().discardCounts,undefined);
  assert.deepEqual(self().discardCounts,{'IN-05':1});
  const expected=JSON.stringify(self().drawCounts);
  assert.equal(expected,'{"IN-02":2,"IN-08":1}');
  p.deck.reverse();assert.equal(JSON.stringify(self().drawCounts),expected);
  play('card',{card:'OF-11'});assert.deepEqual(rival().collection,totals);
  play('card',{card:'OF-14'});assert.ok(p.decision);
  assert.deepEqual(rival().collection,totals);
  play('decide',{choice:0});assert.deepEqual(rival().collection,totals);
  assert.equal(Object.values(state().stockCounts).reduce((a,b)=>a+b),235);
  p.pc=90;const k=g.offer[0]='OF-10';play('buy',{slot:0});
  assert.equal(rival().collection[k],(totals[k]||0)+1);
  assert.equal(self().discardCounts[k],1);
});

test('Mapa · custos projetados respeitam trancas e não gastam os bônus do jogador',()=>{
  const {g,current,state,play}=start(),p=current();
  p.team=[{id:7,hp:4}];p.pos=15;p.mv=90;p.trail=1;p.effects.bridge=1;
  const before=serialize(g),s=state();
  assert.deepEqual(serialize(g),before);
  assert.equal(s.travel[p.pos].cost,0);
  assert.ok(!s.travel[17]||s.travel[17].route[0]!==17);
  for(const [id,{cost,route}] of Object.entries(s.travel)){
    assert.ok(cost>=0&&Number.isInteger(cost));
    assert.equal(route.at(-1)??p.pos,+id);
    if(route.length)assert.ok(s.paths.some(r=>!r.locked&&r.to===route[0]));
    for(const [i,to] of route.entries()){
      const from=route[i-1]??p.pos;
      const edge=D.links.find(l=>l.a===from&&l.b===to||l.b===from&&l.a===to);
      assert.ok(edge);
      assert.ok(['sem-bloqueio','bloqueio-agua'].includes(edge.gate),edge.gate);
    }
  }
  const destination=Object.values(s.travel).filter(t=>t.route.length>=3&&!t.route.some(i=>D.houses.find(h=>h.id===i).icon==='batalha-obrigatoria')).sort((a,b)=>b.cost-a.cost)[0];
  assert.ok(destination);
  for(const to of destination.route)play('walk',{to});
  assert.equal(90-p.mv,destination.cost);
  assert.equal(p.effects.bridge,0);assert.equal(p.trail,0);
  assert.equal(state().travel[p.pos].cost,0);
});

test('Arraste longo segue a rota indicada, sem gastar nada se faltarem passos',()=>{
  const {play,current,state,g}=start(),p=current();
  p.pos=3;p.team=[{id:7,hp:4}];p.trail=1;p.effects.bridge=1;
  const trip=Object.values(state().travel).find(t=>!t.stop&&t.route.length>=3);
  const to=trip.route.at(-1);
  p.mv=trip.needed-1;
  const before=serialize(g);
  assert.throws(()=>play('travel',{to}));assert.deepEqual(serialize(g),before);
  p.mv++;play('travel',{to});
  assert.equal(p.pos,to);assert.equal(p.mv,0);assert.equal(p.steps,trip.route.length);
  assert.deepEqual(state().journey.legs.map(l=>l.to),trip.route);
  assert.equal(p.effects.bridge,0);assert.equal(p.trail,0);
});
test('Arraste longo termina na primeira batalha, mesmo se houver passos para o restante',()=>{
  for(const extra of [0,25]){
    const {play,current,state,g}=start(),p=current();
    p.pos=3;p.team=[{id:7,hp:4}];
    const trip=Object.values(state().travel).find(t=>t.stop?.fight&&t.stop.count>1&&t.stop.count<t.route.length);
    assert.ok(trip);p.mv=trip.stop.needed+extra;
    const to=trip.route.at(-1);
    assert.throws(()=>play('travel',{to,avoid:true}));
    play('travel',{to,route:[to]});
    assert.equal(p.pos,trip.stop.to);assert.equal(p.mv,extra);assert.ok(g.fight);
    assert.deepEqual(state().journey.legs.map(l=>l.to),trip.route.slice(0,trip.stop.count));
    assert.throws(()=>play('travel',{to}));
  }
});
test('Arraste longo pausa na primeira reação de travessia',()=>{
  const {play,current,state}=start(),p=current();
  p.pos=10;p.team=[{id:59,hp:4}];p.mv=50;
  const trip=Object.values(state().travel).find(t=>t.stop&&!t.stop.fight&&t.stop.count<t.route.length);
  assert.ok(trip);play('travel',{to:trip.route.at(-1)});
  assert.equal(p.pos,trip.stop.to);assert.equal(p.mv,50-trip.stop.cost);
  assert.equal(p.decision.kind,'shell');
});

function interruptedTrip(battles=1){
  const t=start(),{play,current,state,g}=t,p=current();
  p.pos=3;p.team=[{id:7,hp:4}];p.mv=60;
  const fight=i=>D.houses.find(h=>h.id===i).icon==='batalha-obrigatoria';
  const trip=Object.values(state().travel).find(x=>x.route.filter(fight).length===battles&&!fight(x.route.at(-1)));
  assert.ok(trip);
  play('travel',{to:trip.route.at(-1)});
  const win=()=>{
    g.fight.wild={id:24,hp:1};g.fight.tape=[12,1,1,3,3];
    play('fight',{choice:'hit'});assert.equal(g.fight.step,'capture');
  };
  return {...t,p,trip,win};
}
test('Vitória · só o dono decide e a rota original continua depois da captura',()=>{
  const {p,trip,win,play,state,g}=interruptedTrip();
  const q=g.seats.find(v=>v!==p);
  win();assert.equal(state().resume,undefined);
  p.capture=12;play('fight',{choice:'yes'});
  assert.equal(p.team.length,2);assert.equal(state(q).resume,undefined);
  assert.throws(()=>play('decide',{choice:0},q));
  const info=state().resume,mv=p.mv;
  assert.equal(info.to,trip.route.at(-1));
  p.decision=deserialize(serialize(p.decision));
  play('decide',{choice:0,to:42});
  assert.deepEqual(g.journey.legs.map(l=>l.to),trip.route.slice(trip.stop.count));
  assert.equal(p.pos,info.to);assert.equal(p.mv,mv-info.cost);
  assert.equal(state().resume,undefined);
});
test('Vitória · parar não gasta passos e permite seguir outro caminho',()=>{
  const {p,win,play,state}=interruptedTrip();
  win();play('fight',{choice:'stop'});
  const {pos,mv}=p;
  assert.ok(state().resume);play('decide',{choice:1});
  assert.equal(p.pos,pos);assert.equal(p.mv,mv);assert.equal(state().resume,undefined);
  const other=state().paths.find(r=>r.to===p.previous);
  play('walk',{to:other.to});assert.equal(p.pos,other.to);
});
test('Vitória · sem saldo encerra a caminhada, com saldo para na batalha seguinte',()=>{
  for(const enough of [false,true]){
    const {p,trip,win,play,state,g}=interruptedTrip(2);
    win();if(!enough)p.mv=0;
    play('fight',{choice:'stop'});
    if(!enough){assert.equal(state().resume,undefined);assert.equal(p.pos,trip.stop.to);continue}
    const next=state().resume.stop;
    assert.ok(next.fight||next.action);
    play('decide',{choice:0});
    while(p.waypoint)play('route-next');
    assert.ok(g.fight);assert.notEqual(p.pos,trip.route.at(-1));
    win();play('fight',{choice:'stop'});assert.ok(state().resume);
    play('decide',{choice:0});while(p.waypoint)play('route-next');assert.equal(p.pos,trip.route.at(-1));
  }
});

function crossing(from,to,via,setup=()=>{}){
  const t=start(),p=t.current();p.pos=from;p.pc=10;p.mv=30;p.team=[{id:7,hp:4}];
  setup(t.g,p);
  assert.deepEqual(t.state().travel[to].route,[via,to]);
  t.play('travel',{to});
  return {...t,p};
}
test('Baú no caminho · passar é grátis, abrir custa 1 e a visita persiste',()=>{
  for(const open of [false,true]){
    const {p,g,play,state}=crossing(7,26,11,g=>g.loot[11]=[0]);
    assert.equal(p.pos,11);assert.equal(state().waypoint.action,'open');
    assert.equal(state(g.seats.find(q=>q!==p)).waypoint,undefined);
    assert.throws(()=>play('end'));assert.throws(()=>play('open',{to:26}));
    if(open){
      play('open',{to:11});assert.equal(p.gold,2);
      assert.throws(()=>play('open',{to:11}));
    }
    p.waypoint=deserialize(serialize(p.waypoint));
    play('route-next',{to:1});
    assert.equal(p.pc,open?9:10);assert.equal(p.pos,26);assert.equal(p.waypoint,undefined);
    assert.equal(g.loot[11].length,open?0:1);
  }
  assert.equal(crossing(7,26,11,g=>g.loot[11]=[]).p.pos,26);
});
test('Jarro no caminho · resolver o pacto antes de retomar',()=>{
  const {p,play,state}=crossing(11,27,26,g=>g.loot[26]=[6]);
  play('open',{to:26});assert.equal(p.pc,8);assert.ok(state().pact);
  assert.throws(()=>play('route-next'));assert.throws(()=>play('route-stop'));
  play('decline');play('route-next');assert.equal(p.pos,27);
});
test('Comerciante no caminho · conserva a banca até seguir e cobra uma visita',()=>{
  const {p,play}=crossing(34,36,35,(_,p)=>p.gold=100);
  play('shop');assert.equal(p.pc,9);assert.equal(p.shop.length,6);
  const card=p.shop[0];play('trade',{card});assert.ok(p.potions.includes(card));
  assert.throws(()=>play('shop'));play('route-next');assert.equal(p.pos,36);assert.equal(p.shop,null);
});
test('Encanto no caminho · pegar recalcula o trecho e parar conserva os passos',()=>{
  const {p,play,state}=crossing(25,23,24,g=>g.goals[24]=0);
  assert.equal(state().waypoint.action,'take');
  const mv=p.mv;play('take');assert.equal(p.pc,7);assert.equal(p.item,0);
  assert.equal(state().waypoint.plan.cost,state().paths.find(r=>r.to===23).cost);
  play('route-stop');assert.equal(p.pos,24);assert.equal(p.mv,mv);assert.equal(p.waypoint,undefined);
});

test('Rota com rivais · escolhe o alvo, resolve o duelo e pode retomar o caminho',()=>{
  const {current,play,state,g}=start(4),p=current(),[a,b,c]=g.seats.filter(v=>v!==p);
  p.pos=4;p.pc=2;p.mv=10;p.team=[{id:7,hp:4}];a.pos=b.pos=3;c.pos=5;
  b.team=[{id:7,hp:1},{id:4,hp:4}];
  const t=state().travel[2];assert.equal(t.stop.action,'challenge');
  play('travel',{to:2});assert.equal(p.pos,3);
  assert.deepEqual(state().waypoint.rivals,[a.id,b.id]);assert.equal(state(a).waypoint,undefined);
  assert.throws(()=>play('challenge',{target:c.id}));
  assert.throws(()=>play('challenge',{target:p.id}));
  play('challenge',{target:b.id});assert.equal(p.pc,1);assert.equal(g.fight.b,b.id);
  assert.equal(state().waypoint,undefined);
  g.fight.tape=[12,1,1,4];
  play('fight',{choice:'hit'});play('fight',{choice:'hit'},b);
  play('fight',{choice:'stop'},b);
  assert.deepEqual(state().waypoint.rivals,[a.id]);
  assert.throws(()=>play('challenge',{target:b.id}));
  play('route-next');assert.equal(p.pos,2);assert.equal(p.pc,3);
});
test('Rota com rivais · ignora santuários, trégua, recuperação e desafios já feitos',()=>{
  for(const reason of ['santuario','truce','restoring','repeat','skip']){
    const {current,play,state,g}=start(),p=current(),q=g.seats.find(v=>v!==p);
    p.pos=reason==='santuario'?84:4;p.mv=50;p.pc=0;
    q.pos=reason==='santuario'?1:3;
    if(reason==='truce')p.effects.truce=true;
    if(reason==='restoring')q.restoring=true;
    if(reason==='repeat')p.duels.push(q.id);
    if(reason==='santuario'){
      p.pc=5;p.waypoint=[1,77];play('route-next');
      assert.equal(p.pos,77);assert.ok(!state().waypoint);
      p.pos=1;assert.throws(()=>play('challenge',{target:q.id}));assert.equal(p.pc,5);
      continue;
    }
    play('travel',{to:2});
    if(reason==='skip'){
      assert.equal(p.pos,3);assert.throws(()=>play('challenge',{target:q.id}));
      play('route-next');
    }
    assert.equal(p.pos,2);assert.equal(p.pc,0);assert.equal(p.mv,48);
  }
});
test('Rival e baú na mesma casa · pode abrir e desafiar, recusa do Gorro preserva a rota',()=>{
  const {g,play,state,p}=crossing(7,26,11,(g,p)=>{
    g.loot[11]=[0];const q=g.seats.find(v=>v!==p);q.pos=11;q.item=1;
  });
  const q=g.seats.find(v=>v!==p);
  assert.equal(state().waypoint.action,'open');assert.deepEqual(state().waypoint.rivals,[q.id]);
  play('open',{to:11});play('challenge',{target:q.id});
  play('fight',{choice:'no'},q);
  assert.deepEqual(state().waypoint.rivals,[]);play('route-next');
  assert.equal(p.pos,26);assert.equal(p.pc,8);
});
test('Rival em batalha obrigatória · o desafio aparece depois da vitória selvagem',()=>{
  const {p,trip,win,play,state,g}=interruptedTrip(),q=g.seats.find(v=>v!==p);
  q.pos=p.pos;win();play('fight',{choice:'stop'});
  assert.deepEqual(state().waypoint.rivals,[q.id]);
  play('route-next');assert.equal(p.pos,trip.route.at(-1));
});
test('Consulta privada · imagens na ordem das escolhas e destinos corretos',()=>{
  const {current,g,state,play}=start(),p=current(),other=g.seats.find(q=>q!==p);
  p.hand=['IN-04','OF-14','OF-62','OF-12'];p.deck=['IN-01','IN-07','IN-02','IN-04'];
  play('card',{card:'IN-04'});
  assert.equal(state(other).seats.find(q=>q.id===p.id).top,undefined);
  play('peek',{choice:'bottom'});
  play('card',{card:'OF-14'});
  assert.deepEqual(state().reveal.keys,['IN-02','IN-07']);
  assert.equal(state(other).reveal,undefined);
  play('decide',{choice:1});
  assert.ok(p.hand.includes('IN-07'));assert.equal(p.deck[0],'IN-02');
  assert.equal(state().reveal,undefined);
  play('card',{card:'OF-62'});
  assert.deepEqual(state().reveal.wild,[g.wild[0].at(-1)]);
  assert.equal(state(other).reveal,undefined);
  play('decide',{choice:0});
  play('card',{card:'OF-12'});
  assert.deepEqual(state().reveal.keys,[p.deck.at(-1)]);
  assert.equal(state(other).reveal,undefined);
  play('decide',{choice:1});assert.equal(p.deck[0],'IN-04');
});
test('Fio de Memória · escolhas privadas mantêm índices, repetidas e limite de custo',()=>{
  const {current,g,state,play}=start(),p=current(),other=g.seats.find(q=>q!==p);
  p.hand=['OF-27','IN-07','IN-01','IN-07'];
  p.discard=['OF-30','OF-01','IN-02','OF-01'];
  play('card',{card:'OF-27'});
  assert.deepEqual(state().reveal.choices,[{hand:['IN-07']},{hand:['IN-01']},{hand:['IN-07']},null]);
  assert.equal(state(other).reveal,undefined);
  play('decide',{choice:2});
  assert.deepEqual(state().reveal.choices,[{discard:['OF-01']},{discard:['IN-02']},{discard:['OF-01']}]);
  assert.equal(state(other).reveal,undefined);
  play('decide',{choice:2});
  assert.deepEqual(p.hand,['IN-07','IN-01','OF-01']);
  assert.deepEqual(p.discard,['OF-30','OF-01','IN-02','IN-07']);
  assert.equal(state().reveal,undefined);
});
test('Banca do Redemoinho · a segunda escolha conserva as vagas originais e permite passar',()=>{
  const {current,g,state,play}=start(),p=current(),other=g.seats.find(q=>q!==p);
  p.bought=1;p.hand=['OF-74'];g.offer=['OF-01','OF-01','OF-03','OF-04','OF-05'];
  g.stock.push('AC-11');const replacement=g.stock.at(-1);
  play('card',{card:'OF-74'});
  const choices=()=>state().reveal.choices.map(face=>face?.offerSlot??null);
  assert.deepEqual(choices(),[0,1,2,3,4,null]);
  assert.equal(state(other).reveal,undefined);
  play('decide',{choice:1});
  assert.equal(g.offer[1],replacement);assert.equal(g.stock[0],'OF-01');
  assert.deepEqual(choices(),[0,2,3,4,null]);
  play('decide',{choice:1});
  assert.equal(g.offer[1],replacement);assert.equal(g.stock[0],'OF-03');
  assert.equal(state().reveal,undefined);
});
test('Vale do Mercador · pares privados, troca na vaga certa e opção de manter',()=>{
  for(const [kind,pile] of [[0,'pot'],[1,'rel']]){
    const {current,g,state,play}=start(),p=current(),other=g.seats.find(q=>q!==p);
    g.pot=['P-01','P-06','P-20'];g.potUsed=[];
    p.pos=D.houses.find(h=>h.icon==='comerciante').id;p.pc=5;p.gold=3;play('shop');
    if(!kind){
      p.gold=50;play('trade',{card:'P-06'});play('drink',{card:'P-06'});p.gold=3;
    }
    const before=p.shop.slice(),stock=kind?g[pile].slice(-2).reverse():['P-06'],slots=kind?[3,4,5]:[0,1];
    p.hand=['OF-58'];play('card',{card:'OF-58'});play('decide',{choice:0});
    assert.deepEqual(state().reveal.market,[...stock.flatMap(incoming=>slots.map(slot=>({slot,incoming}))),null]);
    assert.equal(state(other).reveal,undefined);
    play('decide',{choice:kind?4:2});
    if(kind)before[4]=stock[1];
    assert.deepEqual(p.shop,before);assert.equal(p.gold,2);
  }
});

test('30 poções · oferta completa, compra, cura, limpeza, recursos e uso único',()=>{
  const {current,g,play}=start(),p=current();
  assert.deepEqual([...g.pot,...g.potUsed].sort(),Array.from({length:30},(_,i)=>'P-'+String(i+1).padStart(2,'0')));
  p.team=[{id:7,hp:1,b:{weak:1}}];p.potions=['P-01','P-02','P-26'];
  play('drink',{card:'P-01',target:0});assert.equal(p.team[0].hp,3);
  play('drink',{card:'P-02',target:0,effect:'weak'});assert.ok(!p.team[0].b.weak);
  p.shop=['P-06'];p.gold=1;play('trade',{card:'P-06',tonic:true});assert.equal(p.gold,0);
  const beforePotions=p.mv;p.potions.push('P-20','P-24');for(const card of [...p.potions])play('drink',{card});
  assert.deepEqual([p.mv-beforePotions,p.pc,p.pe],[2,3,2]);assert.throws(()=>play('drink',{card:'P-06'}));
});
test('Bálsamo da Rede · distribui três pontos sem reanimar derrotadas',()=>{
  const {current,play}=start(),p=current();p.pos=21;p.hand=[];p.potions=['P-04'];
  p.team=[{id:7,hp:1},{id:4,hp:1},{id:2,hp:0}];
  play('end',{balm:true});for(const choice of [0,1,1])play('decide',{choice});
  assert.deepEqual(p.team.map(u=>u.hp),[2,3,0]);assert.notEqual(p,current());
});
test('Veredas · terrenos, retorno gratuito, descontos de objetivo e chegada',()=>{
  for(const [card,type] of [['P-07','rota-escuridao'],['P-08','rota-agua'],['P-09','rota-mata-fechada']]){
    const {current,play,state}=start(),p=current();p.team=[form(type==='rota-agua'?2:7)];
    const r=D.links.find(l=>l.type===type&&l.gate==='sem-bloqueio'&&![l.a,l.b].some(i=>D.houses.find(h=>h.id===i).icon==='batalha-obrigatoria'));
    p.pos=r.a;p.mv=1;p.potions=[card,'P-10'];if(card==='P-07')p.item=4;
    play('drink',{card,to:r.b});assert.equal(p.pos,r.b);
    if(card==='P-07')assert.equal(p.mv,1);
    if(card==='P-08')assert.equal(state().paths.find(t=>t.to===r.a).cost,1);
    p.mv=0;play('drink',{card:'P-10'});assert.equal(p.pos,r.a);assert.equal(p.mv,0);
  }
  const {current,play,state}=start(),p=current();p.potions=['P-29'];p.pos=1;p.team=[form(7)];
  assert.throws(()=>play('drink',{card:'P-29'}));p.item=4;const beforeDrink=p.mv;play('drink',{card:'P-29'});
  assert.equal(p.mv,beforeDrink+2);assert.equal(state().paths.find(r=>r.to===77).cost,1);
  play('walk',{to:77});assert.ok(!p.effects.carrier);
});
test('Poções de baralho · fundo opcional, descarte elegível, troca de mão e duas ofertas',()=>{
  const {current,play,state,g}=start(),p=current();
  p.hand=['IN-07','IN-08'];p.deck=['IN-01','IN-02','IN-03'];p.potions=['P-16','P-17','P-18'];
  play('drink',{card:'P-16'});assert.equal(p.hand.at(-1),'IN-03');play('decide',{choice:0});assert.equal(p.deck[0],'IN-07');
  p.discard=['OF-12','IN-10','OF-30'];p.played=['OF-12'];p.recovered=['IN-10'];
  play('drink',{card:'P-17'});assert.deepEqual(state().reveal.choices,[{discard:['OF-30']}]);play('decide',{choice:0});
  play('drink',{card:'P-18'});play('decide',{choice:0});play('decide',{choice:0});assert.deepEqual(p.hand,['OF-30','IN-02','IN-01']);
  p.potions=['P-19'];const before=g.offer.slice();play('drink',{card:'P-19'});play('decide',{choice:0});play('decide',{choice:0});
  assert.deepEqual(g.stock.slice(0,2),before.slice(0,2).reverse());
});
test('Poções de mapa · baú adjacente, espiada privada e retorno por dois dados',()=>{
  const {current,play,g,state}=start(),p=current(),q=g.seats.find(v=>v!==p);
  p.potions=['P-27','P-28','P-30'];p.pc=1;
  for(const key of ['chests','jars']){
    const site=D.houses.find(h=>{p.pos=h.id;return state().seats.find(v=>v.id===p.id).sites[key].length});
    const to=state().seats.find(v=>v.id===p.id).sites[key][0],n=g.loot[to].length;
    if(key==='chests'){g.loot[to][n-1]=0;play('open',{to,oil:true});assert.equal(g.loot[to].length,n-1);assert.equal(p.pc,0)}
    else{play('drink',{card:'P-28',to});assert.equal(g.loot[to].length,n);assert.ok(!state(q).decision);play('decide',{choice:0})}
    assert.equal(p.pos,site.id);
  }
  p.item=1;p.expiry=0;p.hand=[];play('end');assert.ok(state(p).returnChoice.candle);
  play('return-item',{choice:'use'},p);const sites=state(p).returnChoice.sites;assert.equal(sites.length,2);
  play('return-item',{to:sites[1]},p);assert.equal(g.goals[sites[1]],1);
});

test('Poções reativas · dados preservados, cura, atordoamento, esquiva, bloqueio e fuga',()=>{
  function duel(left,right,tape,run=false){
    const {play,g,current}=start(),a=current(),b=g.seats.find(q=>q!==a);
    a.team=[form(7)];b.team=[form(7)];a.potions=left.slice();b.potions=right.slice();a.pos=b.pos=3;a.pc=1;
    play('challenge',{target:b.id});g.fight.tape=tape;
    play('fight',{choice:run?'run':'hit'});play('fight',{choice:'hit'},b);
    for(let j=0;g.fight?.step==='reaction'&&j<12;j++){
      const q=g.seats.find(q=>q.id===g.fight.who);
      play('fight',{choice:0},q);
    }
    assert.notEqual(g.fight?.step,'reaction');
    return {a,b,g};
  }
  const one=duel(['P-12','P-14','P-15'],['P-03','P-05','P-11'],[1,6,12,1,1]);
  assert.equal(one.a.team[0].hp,3);assert.equal(one.b.team[0].hp,3);
  assert.equal(one.a.potions.length+one.b.potions.length,0);
  assert.ok(!one.b.team[0].b.daze);
  const two=duel(['P-15'],[],[12,1,1,1]);assert.ok(two.b.team[0].b.daze);
  const three=duel(['P-13'],[],[10],true);assert.ok(!three.g.fight);assert.equal(three.a.potions.length,0);
});
test('Essência de Pegadas · consulta privada e escolha da segunda criatura',()=>{
  const {current,play,g,state}=start(),p=current(),other=g.seats.find(q=>q!==p);
  p.pos=3;p.mv=40;p.potions=['P-21'];
  g.wild[0].push(24,15,27,34);const next=24;play('travel',{to:10});assert.equal(g.fight.step,'scout');
  play('fight',{choice:'peek'});assert.equal(state().fight.scout[1],next);assert.equal(state(other).fight.scout,undefined);
  play('fight',{choice:'invert'});assert.equal(g.fight.wild.id,next);
});
test('Captura · bônus de Aroma, repetição única e proteção das míticas',()=>{
  const {p,g,play,win}=interruptedTrip();win();p.potions=['P-22','P-23'];
  g.fight.wild.id=15;assert.throws(()=>play('fight',{choice:'yes',aroma:true}));
  assert.equal(p.potions.length,2);g.fight.wild.id=24;
  p.capture=10;play('fight',{choice:'yes',aroma:true});assert.deepEqual(p.potions,['P-23']);
  const t=interruptedTrip();t.win();t.p.potions=['P-23'];t.p.capture=-20;
  t.play('fight',{choice:'yes'});assert.equal(t.g.fight.step,'tracker');
  t.play('fight',{choice:'potion'});assert.equal(t.p.potions.length,0);assert.ok(!t.g.fight);
});
test('Soro · troca extra entre disputas e respeito ao bloqueio',()=>{
  const {p,g,play}=interruptedTrip();p.potions=['P-25'];p.team.push(form(4));p.changed=true;
  assert.throws(()=>play('fight',{choice:'serum',target:1}));
  g.fight.n=2;p.team[0].b={bound:2};assert.throws(()=>play('fight',{choice:'serum',target:1}));
  delete p.team[0].b;play('fight',{choice:'serum',target:1});assert.equal(p.team[0].id,4);assert.ok(p.changed);
});

test('Sala salva · migra só as 27 poções novas sem duplicar a banca ou o inventário',()=>{
  const {g,play,current}=start(),p=current();
  delete g.potionEdition;g.potUsed=['P-01'];g.pot=[];p.potions=['P-06'];p.shop=['P-20'];p.hand=['IN-03','IN-09'];
  for(const card of [...p.hand])play('card',{card});
  const all=[...g.pot,...g.potUsed,...p.potions,...p.shop];
  assert.equal(all.length,30);assert.equal(new Set(all).size,30);assert.deepEqual(p.shop,['P-20']);
});
test('Garrafa de Respiro · reage à Brasa antes de passar o turno',()=>{
  const {current,play}=start(),p=current();p.hand=[];p.item=2;p.team=[form(7)];p.potions=['P-05'];
  play('end');assert.equal(p.decision.kind,'breath');assert.equal(p.team[0].hp,2);
  play('decide',{choice:0});assert.equal(p.team[0].hp,4);assert.notEqual(p,current());
});

function withRelics(...ids){
  const t=start(),p=t.current(),q=t.g.seats.find(x=>x!==p);
  p.team=[form(7)];p.relics=ids.map(i=>'R-'+String(i).padStart(2,'0'));
  return {...t,p,q,decide:choice=>t.play('decide',{choice}),card:card=>t.play('card',{card})};
}
test('Estoque físico · 60 IDs, migração idempotente, venda e troco',()=>{
  const {g,p,play}=withRelics(38,41);
  assert.equal(new Set(g.relUsed).size,60);
  delete g.relicEdition;g.relUsed=['R-03','R-17','R-37','R-40','R-45','R-47','R-49'];
  p.shop=['P-01','R-03'];p.gold=30;
  play('trade',{card:'P-01'});assert.equal(p.pc,1);
  play('trade',{card:'R-03'});assert.equal(p.pc,1);assert.equal(p.gold,30-3-D.cards['R-03'][1]+1);
  assert.equal(g.rel.length,53);
});
test('Trilhas · primeiro terreno, retorno, objetivo, entrada e entrega',()=>{
  const {p,play,g,state}=withRelics(1,2,5,55,56,57);
  p.mv=12;p.pos=19;play('walk',{to:20});assert.equal(p.mv,11);
  play('walk',{to:21});assert.equal(p.mv,11);play('walk',{to:20});assert.equal(p.mv,9);assert.equal(p.pc,1);
  p.pos=4;play('walk',{to:3});play('walk',{to:2});assert.equal(p.pe,1);
  p.pos=77;p.pc=5;g.goals[77]=4;play('take');assert.equal(state().paths.find(r=>r.to===1).cost,1);
  play('walk',{to:1});play('deliver');assert.equal(p.gold,2);
});
test('Turnos · cofre, mapa, poção marcada, broche e redução da compra',()=>{
  const {p,q,play,state,decide}=withRelics(6,28,42,51,52,60);
  p.relics.push('RJ-01');p.pos=3;p.mv=4;p.gold=5;p.potions=['P-06','P-20'];p.hand=[];p.item=4;
  play('walk',{to:4});play('walk',{to:7});play('end');assert.equal(p.decision.kind,'coffer');decide(1);
  assert.deepEqual(state().reveal.keys,p.potions);decide(0);q.hand=[];play('end');
  assert.equal(p.hand.length,4);assert.equal(p.mv,4+1);assert.equal(p.pc,2);
  decide(1);assert.ok(p.effects.noBuy);play('drink',{card:'P-06'});assert.equal(p.gold,5);assert.equal(p.mv,9+1);
});
test('Ações · preparo, dois ofícios, Figa, atributos da reserva e Roda',()=>{
  const {p,card,play,decide}=withRelics(8,21,27,58,59);
  p.hand=['OF-41','IN-01','OF-31','IN-10'];p.team[0].hp=1;p.team.push({id:4,hp:1});
  card('OF-41');assert.equal(p.prep,2);const pc=p.pc;card('IN-01');assert.equal(p.pc,pc+1);
  play('card',{card:'OF-31',target:1});assert.equal(p.team[0].hp,2);
  play('card',{card:'IN-10',choice:'mv'});assert.equal(p.decision.n,27);decide(1);
  assert.equal(p.decision.kind,'figa');decide(0);assert.equal(p.gold,1);
});
test('Álbum de Varanda · a compra interrompida só continua após escolher o topo',()=>{
  const {p,q,card,decide,state}=withRelics(25,30,34);
  p.hand=['OF-16'];p.deck=['IN-07'];p.discard=['IN-04','IN-09'];card('OF-16');
  assert.equal(p.hand.length,1);assert.equal(p.decision.n,25);assert.ok(!state(q).reveal);
  const top=p.deck.at(-1);decide(1);assert.notEqual(p.hand[1],top);
  assert.equal(p.pc,D.cards['OF-16'][2]+1);decide(0);assert.equal(p.pc,D.cards['OF-16'][2]+2);
  assert.ok(!p.decision);
});
test('Retalhos · descarte de duas fontes, recuperação e remoção permanente',()=>{
  const {p,play,card,decide}=withRelics(31,32,33,35,36);
  p.hand=['IN-05','OF-29','OF-30','OF-21','IN-07','IN-08'];p.deck=['IN-06','IN-03','IN-02'];
  play('card',{card:'IN-05',other:'OF-30'});assert.equal(p.pc,2);
  play('card',{card:'OF-21',other:'IN-07'});assert.equal(p.prep,1);assert.equal(p.decision.n,31);decide(0);
  p.potions=['P-17'];play('drink',{card:'P-17'});const mv=p.mv;decide(0);assert.equal(p.mv,mv+1);
  card('OF-29');decide(0);assert.ok(p.brazier);assert.equal(p.pe,2);
});
test('Poção e recuperação · Algibeira, Pente, descanso, evolução e jarros',()=>{
  const {p,g,play}=withRelics(19,20,22,46,49,50,53);
  p.hand=[];p.potions=['P-01'];p.team[0].hp=1;p.team[0].b={bleed:1};
  const beforeHeal=p.mv;play('drink',{card:'P-01',target:0});assert.equal(p.team[0].hp,4);assert.equal(p.mv,beforeHeal+1);
  p.pc=8;p.pe=20;p.pos=1;play('evolve',{target:0});assert.equal(p.prep,1);
  const pe=p.pe;for(const to of [11,23]){p.pos=to;delete g.pactAt[to];g.loot[to]=[to===23?6:0];play('open',{to})}
  assert.equal(p.pe,pe+1);assert.equal(p.pc,5);assert.equal(p.gold,9);
  p.team[0].hp=2;p.pos=21;play('rest');assert.equal(p.pe,pe+2);
});

test('Relíquias de combate · disputa, proteção, reação privada e fuga',()=>{
  const side=(id,...relics)=>({id,team:[form(7)],hp:3,prep:2,mv:0,gold:2,skills:{},tapped:[],relics});
  const duel=(a,b,tape,moves,extra={})=>{
    const f={n:1,a:'a',b:'b',tape,moves,mirror:{},fixed:{},flees:{},...extra};
    for(let i=0;i<12;i++){
      const result=battle(f,a,b,'normal',1,()=>1);if(result)return result;
      (f.answers??=[]).push(0);
    }
    assert.fail('Reações não concluídas');
  };
  const a=side('a','R-12'),b=side('b','R-11','R-13','R-18');b.item=3;
  const block=duel(a,b,[11,1,15,1],{a:'hit',b:'guard'},{pacifier:true});
  assert.equal(block.b.gold,1);assert.equal(block.b.prep,1);assert.equal(block.b.team[0].hp,4);
  const relay=duel(a,side('b','R-15'),[11,1,19,1],{a:'hit',b:'hit'},{relay:'b'});
  assert.equal(relay.b.team[0].hp,4);
  const run=duel(side('a','R-16','R-17'),b,[10],{a:'run',b:'hit'},{n:2,flees:{a:1}});
  assert.equal(run.event.escape,0);assert.equal(run.a.mv,1);
  a.effects={thunder:1};a.relics.push('R-07','R-09');
  const hit=duel(a,side('b'),[12,1,1,1],{a:'hit',b:'hit'});
  assert.equal(hit.a.prep,1);assert.equal(hit.a.team[0].hp,3);assert.equal(hit.event.damage,6);
});
test('Rastros, persistência, captura e preparo de poção em encontro',()=>{
  const {p,g,play}=withRelics(10,23,43,44,54);p.potions=['P-21'];p.pos=6;p.mv=2;
  g.wild[0].push(24,24);play('walk',{to:8});play('fight',{choice:'peek'});play('fight',{choice:'keep'});
  assert.ok(g.fight.relicPower);assert.equal(p.prep,1);g.fight.tape=[1,12,1,3];
  play('fight',{choice:'hit'});assert.equal(p.prep,2);assert.equal(p.team[0].hp,2);
  g.fight.wild.hp=1;g.fight.tape=[12,1,1,2];play('fight',{choice:'hit'});
  const pe=p.pe;p.capture=20;play('fight',{choice:'yes'});assert.equal(p.pe,pe+1);
  const t=interruptedTrip();t.p.relics=['R-48','R-45'];t.win();t.p.capture=-20;
  const old=t.p.pe;t.play('fight',{choice:'yes'});assert.equal(t.p.pe,old+1);
});
test('Carretel, fita e selo · fundos e custo impresso da reposição',()=>{
  const {p,g,card,decide,play}=withRelics(26,29,39);
  p.hand=['OF-14','OF-22','IN-02'];p.deck=['IN-03','IN-06','IN-04'];
  const beforeCard=p.mv;card('OF-14');decide(0);assert.equal(p.mv,beforeCard+1);
  const pc=p.pc;play('card',{card:'OF-22',other:'IN-04'});assert.equal(p.pc,pc+D.cards['OF-22'][2]+1);
  // Fix all five slots so the variety rule never skips OF-30 as a duplicate.
  g.offer=['OF-01','OF-02','OF-03','OF-04','OF-05'];g.stock.push('OF-30');const before=p.pc;
  play('card',{card:'IN-02',swap:0});assert.equal(g.offer[0],'OF-30');assert.equal(p.pc,before+1);
});

test('arena usa a casa remota do Curupira e mantém o cenário após a fuga',()=>{
  const {g,current,state,play}=start(),a=current(),b=g.seats.find(q=>q!==a);
  a.pos=61;b.pos=15;a.pc=2;a.team=[{id:5,hp:8}];
  play('remote',{target:b.id,to:15});
  assert.equal(state().fight.house,15);
  assert.equal(state(b).fight.house,15);
  g.fight.n=12;
  play('fight',{choice:'run'});play('fight',{choice:'guard'},b);
  assert.equal(state().fight,undefined);
  assert.equal(state().exchange.house,15);
  assert.equal(a.pos,61);
});

test('arena de encontro selvagem usa a casa do encontro à distância',()=>{
  const {current,state,play}=start(),a=current();
  a.pos=61;a.team=[{id:5,hp:8}];
  play('remote',{to:15});
  assert.equal(state().fight.house,15);
  assert.equal(a.pos,61);
});
test('Bênção individual · independe da evolução global, acaba após duas fugas e preserva o topo',()=>{
  const {g,current,play,state}=start(4),p=current();
  g.evolutions=4;p.mv=50;
  g.wild[0]=[24,24,15];g.spent[0]=[];
  for(const left of [2,1,0]){
    if(!left)g.evolutions=0;
    p.pos=6;play('walk',{to:8});
    assert.equal(state().fight.blessing,left);
    assert.equal(g.fight.wild.id,left?24:15);
    assert.equal(p.wildEncounters,3-left);
    assert.ok(g.seats.every(q=>q===p||!q.wildEncounters));
    g.fight.tape=[12];play('fight',{choice:'run'});
    assert.ok(!g.fight);
  }
});
test('Bênção · dano mínimo de um, proteção apenas no primeiro e PvP inalterado',()=>{
  const hit=(blessing,damage,wild=true)=>exchange([7],[24],[1,12,1,damage],{wild,blessing,biome:'normal'}).event.damage;
  assert.equal(hit(2,1),1);
  assert.equal(hit(2,3),2);
  assert.equal(hit(1,3),3);
  assert.equal(hit(2,3,false),hit(0,3,false));
  for(const blessing of [1,2]){
    const e=exchange([7],[24],[6,6,1,3],{wild:true,blessing,biome:'normal'}).event;
    assert.equal(e.attacker,0);
  }
});
test('Captura · limites de 6, 7 e 8, repetição só na falha e míticas sem bônus',()=>{
  for(const [blessing,target,rare] of [[2,6,false],[1,7,false],[0,8,false],[0,11,true]]){
    for(const n of [target-1,target]){
      const {room,g,p,win}=interruptedTrip();win();
      const f=g.fight;f.blessing=blessing;
      if(rare){f.wild.id=15;p.capture=20}
      p.potions=['P-23'];
      seteAct(room,room.players.find(q=>q.id===p.id),{action:'fight',choice:'yes',turn:g.turn,serial:g.serial,n:f.n,step:f.step},
        {requireGame:assert.ok,randomInt:()=>n-1});
      assert.equal(p.team.length,n===target?2:1);
      assert.equal(g.fight?.step==='tracker',!rare&&n<target);
    }
  }
});
test('Mapa · seleção privada do anfitrião compartilhada antes de iniciar',()=>{
  const room={game:roomGame('sete-encantos'),phase:'lobby',code:'LAGO12',players:[],index:0,used:new Set()};
  const host=addPlayer(room,'Um'),guest=addPlayer(room,'Dois');
  assert.equal(view(room,guest).mapId,'mata');
  assert.throws(()=>act(room,guest,{action:'map',mapId:'lua'}));
  assert.throws(()=>act(room,host,{action:'map',mapId:'inexistente'}));
  act(room,host,{action:'map',mapId:'lua'});
  assert.equal(view(room,guest).mapId,'lua');
  act(room,host,{action:'map',mapId:'mata'});
  assert.equal(view(room,guest).mapId,'mata');
});
test('Lago da Lua · 80 casas conectadas sem chaves, loot e santuários próprios',()=>{
  const {room,g,state,play,current}=start(4,'lua');
  assert.equal(state().mapId,'lua');
  assert.throws(()=>play('map',{mapId:'mata'}));
  const board=maps[1],all=new Set([1]);
  for(const id of all)for(const edge of board.links){
    if(edge.gate!=='sem-bloqueio')continue;
    if(edge.a===id)all.add(edge.b);if(edge.b===id)all.add(edge.a);
  }
  assert.equal(all.size,80);assert.equal(board.houses.length,80);
  for(const h of board.houses){
    assert.equal(!!g.loot[h.id],['acampamento-abandonado','altar-garrafa-do-saci'].includes(h.icon));
    if(g.goals[h.id]!=null)assert.match(h.icon,/^retorno/);
  }
  assert.equal(Object.keys(g.goals).length,7);
  const restored=deserialize(serialize(room));
  const p=restored.players.find(q=>q.id===current().id);
  assert.deepEqual(view(restored,p).lake,state().lake);
  assert.equal(start().state().mapId,'mata');
});
test('Lago · ciclo a cada volta completa, custo da canoa e busca compartilhada',()=>{
  for(const n of [2,3,4]){
    const session=start(n,'lua'),{current,play,state,g}=session;
    function end(){useAll(session);play('end')}
    const p=current();p.pos=66;p.pc=1;p.mv=0;
    assert.throws(()=>play('lake',{choice:'canoe'}));assert.equal(p.pc,1);
    p.mv=3;p.pc=3;
    assert.equal(state().paths.some(r=>r.to===77),false);
    play('lake',{choice:'canoe'});
    assert.deepEqual([p.pos,p.mv,p.pc],[73,2,2]);
    assert.throws(()=>play('lake',{choice:'canoe'}));
    for(let i=0;i<n;i++){assert.equal(state().lake.low,false);end()}
    assert.equal(state().lake.low,true);assert.equal(state().lake.round,2);
    p.pc=3;p.mv=2;
    assert.ok(state().paths.some(r=>r.to===79&&r.cost===1));
    assert.throws(()=>play('lake',{choice:'canoe'}));
    play('lake',{choice:'gold'});assert.equal(p.gold,2);assert.equal(p.pc,2);
    end();const q=current();q.pos=73;q.pc=2;
    assert.throws(()=>play('lake',{choice:'pe'}));
    q.pos=68;const before=q.pe;play('lake',{choice:'pe'});assert.equal(q.pe,before+1);
    for(let i=1;i<n;i++)end();
    assert.equal(state().lake.low,false);assert.deepEqual(g.searched,[]);
    assert.equal(state().paths.some(r=>r.to===79),false);
  }
});
test('Mapa original não permite ações de porto',()=>{
  const {current,play,state}=start();const p=current();p.pos=66;p.pc=p.mv=4;
  assert.equal(state().lake,undefined);
  assert.throws(()=>play('lake',{choice:'canoe'}));assert.equal(p.pos,66);
});

function advanceMoon(t){
  t.current().hand=[];
  t.play('end');
}
function moonTable(n=2){
  const t=start(n,'lua');
  t.g.turn=4*n;
  advanceMoon(t);
  const p=t.current();
  p.pos=77;p.pc=5;p.team=[{id:7,hp:4}];
  return {...t,p};
}
function moonRoll(t,tape,choice='hit'){
  t.g.fight.tape=tape;
  t.play('fight',{choice});
}

test('Naiá · despertar, sono e retorno respeitam rodadas completas de 2 a 4 pessoas',()=>{
  for(const n of [2,3,4]){
    const t=moonTable(n);
    t.g.naia.hp=11;
    for(let i=0;i<7*n;i++){
      assert.equal(t.state().lake.guardian.awake,i<3*n);
      advanceMoon(t);
    }
    assert.equal(t.g.naia.hp,24);
    assert.equal(t.g.naia.cycle,12);
  }
  const t=start();
  t.current().pos=77;t.current().pc=5;
  assert.throws(()=>t.play('guardian'));
});

test('Naiá · acesso, Espelho, Florescer, Eclipse e limite após fuga',()=>{
  const t=moonTable(),{p,g,play}=t;
  p.pos=66;assert.throws(()=>play('guardian'));
  p.pos=80;p.pc=1;assert.throws(()=>play('guardian'));
  p.pc=5;g.naia.hp=10;play('guardian');
  assert.equal(p.pc,3);
  assert.throws(()=>play('fight',{choice:'capture'}));
  moonRoll(t,[12,1,1,3]);
  assert.equal(g.naia.hp,7);
  assert.ok(g.naia.eclipse);
  moonRoll(t,[12,1,20]);
  assert.equal(g.naia.hp,8);
  assert.equal(p.team[0].hp,3);
  moonRoll(t,[12,1,1,2]);
  assert.equal(g.naia.hp,9);
  assert.ok(g.naia.eclipse);
  moonRoll(t,[12],'run');
  assert.ok(!g.fight);
  assert.throws(()=>play('guardian'));
});

test('Naiá · vida compartilhada, restauração, apoio, golpe final e Lágrima',()=>{
  const t=moonTable(4),{p,g,play,state,room}=t;
  const decks=structuredClone(g.wild);
  play('guardian');
  moonRoll(t,[12,1,1,3]);
  moonRoll(t,[12,1,1,3]);
  moonRoll(t,[12],'run');
  advanceMoon(t);
  const q=t.current();
  assert.equal(state().lake.guardian.hp,18);
  assert.equal(deserialize(serialize(room)).seven.naia.damage[p.id],6);
  q.pos=78;q.pc=5;q.team=[{id:7,hp:4}];
  g.naia.hp=2;g.naia.eclipse=true;
  const third=g.seats.find(r=>r!==p&&r!==q);
  g.naia.damage[third.id]=4;
  play('guardian');
  assert.equal(g.fight.wild.hp,2);
  moonRoll(t,[12,1,1,4]);
  assert.equal(g.naia.damage[q.id],2);
  assert.equal(g.naia.winner,q.id);
  assert.deepEqual(g.naia.helpers,[p.id]);
  assert.deepEqual([q.gold,q.pe,q.pc,q.tear,p.gold,p.pe,third.gold],[5,3,6,true,2,1,0]);
  assert.deepEqual(g.wild,decks);
  assert.throws(()=>play('guardian'));
  q.pos=66;q.item=0;
  assert.throws(()=>play('tear',{to:75}));
  q.item=null;
  play('tear',{to:75});
  assert.equal(q.pos,75);
  assert.throws(()=>play('tear',{to:66}));
  for(let i=0;i<28;i++)advanceMoon(t);
  assert.equal(state().lake.guardian.awake,false);
  assert.equal(g.naia.winner,q.id);
});

import {deckFor,nextEvent} from './public/sete/eventos-sete.mjs';
function atEvent(id,map='mata',n=2){
  const t=start(n,map);
  t.g.events=true;t.g.turn=2*n;t.g.eventDeck=[id];
  advanceMoon(t);
  return {...t,p:t.current()};
}
test('Eventos · 30 cartas, 24 por cenário, esgotamento sem repetir e artes disponíveis',()=>{
  const seen=new Set();
  for(const mapId of ['mata','lua']){
    const g={mapId,events:true};
    const pool=deckFor(mapId);
    assert.equal(pool.length,24);
    for(const [id,name,art] of pool){
      assert.ok(D.creatures[art],name);seen.add(id);
    }
    const ids=Array.from({length:25},(_,i)=>nextEvent(g,3*(i+1),a=>a).id);
    assert.equal(new Set(ids.slice(0,24)).size,24);assert.notEqual(ids[23],ids[24]);
    assert.equal(g.history.length,6);
  }
  assert.equal(seen.size,30);
});
test('Eventos · anfitrião, privacidade e partida clássica',()=>{
  const room={game:roomGame('sete-encantos'),phase:'lobby',code:'CARTAS',players:[],index:0,used:new Set()};
  const host=addPlayer(room,'Um'),guest=addPlayer(room,'Dois');
  assert.ok(view(room,guest).events);
  assert.throws(()=>act(room,guest,{action:'events',enabled:false}));
  act(room,host,{action:'events',enabled:false});
  assert.equal(view(room,guest).events,false);
  const t=start();for(let i=0;i<6;i++)advanceMoon(t);
  assert.ok(!t.state().events&&!t.state().world);
  assert.throws(()=>t.play('events',{enabled:true}));
});
test('Eventos · para 2 a 4 viajantes dura uma rodada completa, sobrevive ao salvamento e expira',()=>{
  for(const n of [2,3,4]){
    const t=atEvent('vento','lua',n);
    for(let i=0;i<n;i++){
      assert.equal(t.current().mv,2);
      assert.equal(t.state(t.p).world.id,'vento');
      assert.ok(!('eventDeck' in t.state()));
      assert.equal(deserialize(serialize(t.room)).seven.world.round,3);
      advanceMoon(t);
    }
    assert.equal(t.state().world,null);assert.equal(t.current().mv,0);
    assert.ok(t.g.seats.every(q=>!q.weather));
    for(let j=0;j<2*n;j++)advanceMoon(t);
    assert.equal(t.state().world.round,6);
  }
});
test('Eventos · abertura válida para as 30 cartas, nos dois mapas',()=>{
  for(const map of maps)for(const [id] of deckFor(map.id)){
    const {state,p}=atEvent(id,map.id);
    assert.equal(state().world.id,id);
    if(id==='via')assert.equal(p.hand.length,6);
    if(id==='treino')assert.equal(p.prep,2);
    if(id==='festa')assert.equal(p.pc,2);
    if(id==='sorte')assert.equal(p.gold,2);
    if(id==='reflexo'||id==='eco')assert.equal(p.pe,1);
  }
});
test('Eventos · custo de evolução e registro da transição real',()=>{
  const {play,p,state}=atEvent('noite'),from=p.team[0].id,to=D.creatures[from].next;
  const cost=D.creatures[to].up[1]-1;
  p.pc=1;p.pe=cost;play('evolve',{target:0});
  assert.equal(p.pe,0);assert.equal(p.team[0].id,to);
  assert.deepEqual(state().transition,{from,to,who:p.id,serial:state().serial,cost});
});
test('Eventos · porto, trocas no comércio e rotas especiais',()=>{
  const lake=atEvent('remo','lua');lake.p.pos=66;lake.p.mv=1;lake.p.pc=1;
  lake.play('lake',{choice:'canoe'});assert.equal(lake.p.mv,2);assert.equal(lake.state().journey.legs[0].mv,2);
  const t=atEvent('feira');t.p.shop=['P-06'];t.p.gold=20;
  t.play('trade',{card:'P-06'});assert.equal(t.p.gold,20-Math.max(1,D.cards['P-06'][1]-1));
  for(const [id,type,cost] of [['chuva','rota-agua',1],['fogo','rota-mata-fechada',3],['bruma','rota-escuridao',1],['atalho','rota-mata-fechada',1]]){
    const {p,state}=atEvent(id);
    p.team=[{id:24,hp:4}];
    const link=maps[0].links.find(l=>l.type===type);
    p.pos=link.a;
    assert.equal(state().paths.find(l=>l.to===link.b).cost,cost,id);
  }
});

test('Eventos · Lua de sangue e Despertar ancestral preservam a Bênção da Mata',()=>{
  for(const id of ['sangue','mito'])for(const rookie of [true,false]){
    const {g,p,play,state}=atEvent(id);
    p.wildEncounters=rookie?0:2;p.pos=3;p.mv=40;
    g.wild[0]=[15,24];
    play('travel',{to:10});
    assert.equal(state().fight.wild.id,id==='mito'&&!rookie?15:24);
    assert.equal(state().fight.blood,id==='sangue'&&!rookie);
    if(id==='sangue'&&!rookie){
      g.fight.tape=[12,1,1,1];
      play('fight',{choice:'hit'});
      assert.equal(state().exchange.blood,true);
    }
  }
});
test('Eventos · escavação na vazante e primeiros baús',()=>{
  const t=start(2,'lua');t.g.turn=10;t.g.events=true;t.g.eventDeck=['perola'];
  advanceMoon(t);t.current().pos=66;t.current().pc=2;
  t.play('lake',{choice:'pe'});assert.equal(t.current().gold,2);assert.equal(t.current().pe,1);
  assert.throws(()=>t.play('lake',{choice:'gold'}));
  const {p,g,play}=atEvent('ouro');p.pc=5;
  const camps=maps[0].houses.filter(h=>h.icon==='acampamento-abandonado').slice(0,2);
  assert.equal(camps.length,2);
  for(const h of camps){
    p.pos=h.id;g.loot[h.id]=[1];play('open',{to:h.id});
    assert.equal(p.gold,3);
  }
});

import {createJournal,progress} from './bestiario-sete.mjs';
import {createRoomStore} from './room-store.mjs';
test('Bestiário · perfis isolados, experiência por descoberta e títulos autorizados',async()=>{
  const book=createJournal(),rooms=await createRoomStore();
  const room={code:'LIVRO1',game:'sete-encantos'};
  await rooms.create(room);
  const {revision}=await rooms.get(room.code);
  const write=await book.writer([7,8,6].map((form,i)=>({profile:'a',form,kind:i?'evolved':'starter'})));
  const results=await Promise.all([rooms.save(room,revision,write),rooms.save(room,revision,write)]);
  assert.equal(results.filter(Boolean).length,1);
  const data=await book.read('a');
  assert.equal(data.entries[7].starter,1);assert.equal(data.xp,70);
  assert.deepEqual((await book.read('b')).entries,{});
  await assert.rejects(book.equip('b','agua'));
  assert.equal((await book.equip('a','agua')).style.frame,'azure');
  assert.equal((await book.read('a')).style.title,'Voz das Águas');
  assert.equal((await book.equip('a','')).style,null);
  assert.equal(progress({7:{starter:10}}).xp,10);
  assert.equal(progress({96:{assisted:1}},'lua').style.frame,'moon');
});
test('Bestiário · encontro, vitória, captura, evolução e fusão usam somente fatos do servidor',()=>{
  const t=start(),p=t.current(),other=t.g.seats.find(s=>s!==p);
  p.team=[form(7)];p.mv=40;p.pos=3;t.g.wild[0]=[24];
  t.play('travel',{to:10});
  assert.equal(t.state().journal[24].met,1);
  moonRoll(t,[12,1,1,4]);
  assert.equal(t.g.fight.step,'capture');
  // A captura usa o D12 de exploração, independente dos dados da disputa.
  p.capture=8;t.play('fight',{choice:'yes'});
  assert.deepEqual(t.state().journal[24],{met:1,won:1,captured:1});
  assert.equal(t.state(other).journal[24],undefined);
  assert.ok(!t.state(other).seats.some(q=>q.journal));
  if(t.state().resume)t.play('decide',{choice:1});
  p.pos=2;p.pc=3;p.pe=5;t.play('evolve',{target:0});
  assert.equal(t.state().journal[8].evolved,1);
  p.team=[form(27),form(63)];t.play('fuse');assert.equal(t.state().journal[68].fused,1);
});
test('Missões · escolhas privadas, autorização, sorteio estável e início bloqueado até a escolha',()=>{
  const room={game:'sete-encantos',phase:'lobby',code:'MISSAO',players:[],used:new Set()};
  const a=addPlayer(room,'Sol'),b=addPlayer(room,'Lua');
  assert.throws(()=>act(room,b,{action:'quests',enabled:true}));
  act(room,a,{action:'quests',enabled:true});
  const choices=view(room,a).choices;
  assert.equal(new Set(choices.map(c=>c.key)).size,3);
  act(room,a,{action:'quests',enabled:false});
  act(room,a,{action:'quests',enabled:true});assert.deepEqual(view(room,a).choices,choices);
  for(const [i,q] of room.players.entries())act(room,q,{action:'pick',starter:7,home:2,pawn:i});
  assert.throws(()=>act(room,a,{action:'mission',key:'inventada'}));
  act(room,a,{action:'mission',key:choices[0].key});
  assert.equal(view(room,b).chosen,undefined);assert.ok(view(room,b).players[0].questReady);
  assert.throws(()=>act(room,a,{action:'start'}));
  act(room,b,{action:'mission',key:view(room,b).choices[1].key});
  act(room,a,{action:'start'});
  assert.equal(view(room,a).mission.key,choices[0].key);
  assert.notEqual(view(room,b).mission.key,choices[0].key);
  assert.ok(view(room,b).seats.every(q=>!q.mission));
  assert.equal(view(room,b).choices,undefined);
});
test('Missões · baús distintos, pagamento único e privacidade do diário público',()=>{
  const {current,play,state,g}=start(),p=current();
  p.mission={key:'chests',name:'Trilha do tesouro',count:0,target:3,sites:[]};p.pc=8;
  const ids=maps[0].houses.filter(h=>h.icon==='acampamento-abandonado').map(h=>h.id);
  for(const i of [0,0,1,2,3]){
    p.visited=[];p.pos=ids[i];g.loot[p.pos]=[0];play('open',{to:p.pos});
    assert.equal(p.pe,i>=2?2:0);
  }
  assert.ok(state().mission.done);assert.equal(state().mission.count,3);
  assert.ok(!state().log.join(' ').includes('Trilha do tesouro'));
});

test('Sertão · sem rotas duplicadas e todas as casas acessíveis sem chaves',()=>{
  const m=maps.find(x=>x.id==='sertao'),seen=new Set([1]),edges=new Set();
  for(const {a,b} of [...m.links,...m.crossings]){
    const k=[a,b].sort().join(':');
    assert.ok(!edges.has(k),k);edges.add(k);
  }
  for(const i of seen)for(const {a,b,gate} of m.links)if(gate==='sem-bloqueio'&&(a===i||b===i))seen.add(a===i?b:a);
  assert.equal(seen.size,81);
  assert.equal(m.crossings.length,6);
  const g={events:true,mapId:'sertao',eventDeck:[]};
  assert.equal(nextEvent(g,1,x=>x),null);
  assert.equal(new Set(Array.from({length:30},(_,i)=>nextEvent(g,i+2,x=>x).id)).size,30);
});
test('Sertão · seca, noite e chuva com 2 a 4 pessoas',()=>{
  for(const n of [2,3,4]){
    const t=start(n,'sertao');
    for(let i=0;i<7;i++){
      const x=t.state().desert;
      assert.equal(x.night,!!(i%2));
      assert.equal(x.flask,[3,3,2,2,0,0,4][i]);
      assert.equal(x.springs.length,i===4||i===5?4:6);
      for(let j=0;j<n;j++)advanceMoon(t);
    }
  }
});
test('Sertão · custo de reabastecer e limites do cantil e da caravana',()=>{
  const t=start(4,'sertao'),p=t.current(),x=t.state().desert;
  p.pc=1;p.pos=x.springs[0];p.mv=0;
  t.play('refill');assert.equal(p.pc,0);assert.equal(p.flask,4);
  t.play('sip');assert.equal(p.mv,2);assert.equal(p.flask,3);
  p.pc=1;assert.throws(()=>t.play('sip'));assert.throws(()=>t.play('refill'));
  assert.throws(()=>t.play('barter'));p.pos=x.caravan;t.play('barter');
  assert.equal(p.flask,1);assert.equal(p.pe,1);
  p.flask=3;assert.throws(()=>t.play('barter'));
  const original=start(2,'mata');
  assert.throws(()=>original.play('refill'));
});

import {duneRoads} from './public/sete/mapas.mjs';
test('Dunas · todas as 81 casas continuam acessíveis em cada fase, sem usar Vento ou chaves',()=>{
  const map=maps.find(m=>m.id==='sertao');
  for(let phase=0;phase<6;phase++){
    const roads=duneRoads(map,phase),seen=new Set([1]);
    assert.equal(roads.filter(r=>r.buried).length,[0,0,3,3,6,0][phase]);
    assert.equal(new Set(roads.map(r=>[r.a,r.b].sort().join())).size,roads.length);
    for(const i of seen)for(const {a,b,gate,buried} of roads)if(!buried&&gate==='sem-bloqueio'&&(a===i||b===i))seen.add(i===a?b:a);
    assert.equal(seen.size,81);
  }
});
test('Dunas · os doze resultados não gastam as pilhas de baús e jarros',()=>{
  for(let n=1;n<=12;n++){
    const {room,g,current,play,state}=start(2,'sertao'),p=current();
    p.pc=1;p.mv=2;p.flask=0;p.team=[{id:7,hp:4}];
    assert.throws(()=>play('dig'));
    p.pos=25;
    const loot=JSON.stringify(g.loot);
    seteAct(room,room.players.find(q=>q.id===p.id),{action:'dig',serial:g.serial,turn:g.turn},
      {randomInt:m=>m===12?n-1:0,requireGame:assert.ok});
    assert.equal(p.pc,0);assert.equal(JSON.stringify(g.loot),loot);
    assert.equal(p.mv,n<=2?1:2);
    assert.equal(p.flask,n===7||n===8?3:0);
    assert.equal(p.pe,n===9||n===10?1:0);
    assert.equal(p.gold,n===5||n===6||n===11?2:n===12?6:0);
    assert.ok(state().desert.dug);
    p.pc=4;p.pos=35;assert.throws(()=>play('dig'));
  }
});
test('Dunas · travessia de Vento limitada e reabertura na Noite das Almas',()=>{
  const {g,current,state,play}=start(2,'sertao'),p=current();g.turn=9;
  p.pos=25;p.mv=10;p.team=[{id:7,hp:5}];const edge=()=>state().paths.find(r=>r.to===26);
  assert.equal(edge().locked,true);assert.throws(()=>play('walk',{to:26}));
  p.team=[{id:D.creatures.findIndex(c=>c.el==='Vento'),hp:5}];
  assert.equal(edge().locked,false);play('walk',{to:26});assert.equal(p.pos,26);
  assert.equal(state().paths.find(r=>r.to===25).locked,true);
  g.turn=11;assert.equal(state().paths.find(r=>r.to===25).locked,false);
});
test('Dunas · cidade sorteada na seca, guardião exclusivo, Sino e chuva',()=>{
  const t=start(2,'sertao'),{g,state,play,current}=t;
  g.turn=8;advanceMoon(t);
  const p=current();assert.ok(maps[2].dunes[g.city]);
  p.pos=g.city;p.pc=1;p.team=[{id:6,hp:7}];const before=JSON.stringify(g.spent);
  play('city');assert.equal(g.fight.wild.id,97);
  g.fight.wild.hp=1;g.fight.tape=[12,1,1,4,4];
  play('fight',{choice:'hit'});
  assert.equal(p.bell,true);assert.ok(!g.fight);assert.equal(JSON.stringify(g.spent),before);
  p.pc=0;play('dig');assert.equal(state().desert.dug,true);
  p.pc=4;assert.throws(()=>play('city'));
  g.turn=12;advanceMoon(t);assert.equal(state().desert.city,undefined);
});

test('Mata · o passo inicial renova sem acumular e não afeta os outros mapas',()=>{
  for(const map of ['mata','lua','sertao']){
    const t=start(3,map),p=t.current(),bonus=map==='mata'?1:0;
    assert.equal(p.mv,bonus);
    p.mv+=6;
    for(let i=0;i<3;i++)advanceMoon(t);
    assert.equal(t.current(),p);assert.equal(p.mv,bonus);
  }
});
test('Mata · o dano de um ataque comum independe do número da troca',()=>{
  for(const n of [1,3,5,7])assert.equal(exchange([7],[7],[12,1,1,1],{n,mata:true}).b.team[0].hp,3);
});

function rewardDuel(map='mata'){
  const t=start(2,map),{current,g,play}=t,a=current(),b=g.seats.find(q=>q!==a);
  a.pos=b.pos=3;a.pc=3;a.won=true;a.team=[{id:7,hp:4}];b.team=[{id:7,hp:1}];
  const hit=(defender=false)=>{
    g.fight.tape=defender?[1,12,1,4]:[12,1,1,4];
    play('fight',{choice:'hit'});play('fight',{choice:'hit'},b);
  };
  const challenge=()=>play('challenge',{target:b.id});
  return {...t,a,b,challenge,hit};
}
test('Mata · vários nocautes, apenas um prêmio por duelo, custos de desafio e roubo mantidos',()=>{
  const {a,b,g,play,state,hit,challenge}=rewardDuel();
  b.delivered=[1,2];b.item=4;b.team.push({id:7,hp:1});
  challenge();assert.equal(a.pc,2);hit();
  assert.equal(a.gold,1);assert.equal(a.pc,2);assert.equal(g.fight.step,'continue');
  play('fight',{choice:0},b);hit();
  assert.deepEqual([a.gold,a.pc,a.mv,a.pe],[4,4,2,2]);
  assert.equal(g.fight.step,'steal');play('fight',{choice:'yes'});
  assert.equal(a.pc,3);assert.equal(a.item,4);
  const rival=()=>state().seats.find(q=>q.id===b.id).bounty;
  assert.ok(rival().taken&&rival().blocked);
  g.turn+=2;assert.equal(rival().taken,false);
});
test('Mata · defensor vitorioso acumula para o próximo turno e protege o derrotado',()=>{
  const t=rewardDuel(),{a,b,play,hit,challenge,state}=t;
  a.delivered=[1];a.team=[{id:7,hp:1},{id:7,hp:3}];
  challenge();hit(true);play('fight',{choice:'stop'});
  assert.deepEqual(b.banked,{pc:2,mv:1});assert.equal(b.gold,3);
  assert.equal(state(b).seats.find(q=>q.id===b.id).banked.pc,2);
  advanceMoon(t);assert.equal(b.pc,2);assert.equal(b.mv,2);assert.equal(b.banked,undefined);
  assert.throws(()=>play('challenge',{target:a.id}));
  b.team=[{id:5,hp:5}];const to=state().paths.find(r=>!r.locked&&D.houses.find(h=>h.id===r.to).icon!=='santuario').to;
  a.pos=to;assert.throws(()=>play('remote',{target:a.id,to}));
  advanceMoon(t);assert.equal(a.safeFrom,undefined);
});
test('Mata · fuga concede apenas Compra e não paga prêmio por entregas',()=>{
  const {g,a,b,play,challenge}=rewardDuel();
  b.delivered=[1,2];challenge();g.fight.n=12;
  play('fight',{choice:'guard'});play('fight',{choice:'run'},b);
  assert.deepEqual([a.pc,a.pe,a.gold,a.mv],[3,0,0,1]);assert.equal(b.safeFrom,undefined);
});
test('Mata · último coração permite escolher uma relíquia e depois o objetivo, com proteção ao renascer',()=>{
  const t=rewardDuel(),{g,a,b,play,state,hit,challenge}=t;
  b.hp=1;b.item=4;b.delivered=[1,2];b.relics=['R-02','RJ-01'];
  challenge();hit();assert.equal(a.pe,4);assert.equal(g.fight.step,'trophy');
  assert.equal(state(b).fight.prizes,undefined);assert.throws(()=>play('fight',{choice:'R-03'}));
  play('fight',{choice:'RJ-01'});assert.deepEqual(b.relics,['R-02']);assert.deepEqual(a.relics,['RJ-01']);
  assert.equal(g.fight.step,'steal');play('fight',{choice:'yes'});assert.equal(a.item,4);
  advanceMoon(t);assert.ok(b.rebirth);assert.equal(b.hp,3);
  advanceMoon(t);assert.equal(b.rebirth,undefined);
});
test('Mata · bônus das três formas e escolha privada da mítica antes da captura',()=>{
  for(const [id,pc,pe] of [[24,2,0],[10,3,0],[53,1,1],[70,2,0]]){
    const {p,g,state,play}=interruptedTrip();
    p.pc=0;p.pe=0;g.fight.wild={id,hp:1};g.fight.tape=id===70?[12,1,12,1,1,4]:[12,1,1,4,4];
    play('fight',{choice:'hit'});
    assert.deepEqual([p.pc,p.pe],[pc,pe],id+' '+g.fight?.step+' '+g.log.slice(0,3).join('/'));
    if(id===70){
      const prizes=state().fight.prizes;assert.equal(prizes.length,3);
      assert.equal(state(g.seats.find(q=>q!==p)).fight.prizes,undefined);
      assert.throws(()=>play('fight',{choice:'skip'}));
      play('fight',{choice:prizes[1]});assert.ok(p.relics.includes(prizes[1]));
      assert.ok(g.relUsed.includes(prizes[0])&&g.relUsed.includes(prizes[2]));
    }
    assert.equal(g.fight.step,'capture');play('fight',{choice:'stop'});
  }
});
test('Duelos · sem bônus novos fora da Mata',()=>{
  for(const map of ['lua','sertao']){
    const {a,b,challenge,hit,g}=rewardDuel(map);
    b.delivered=[1,2];b.hp=1;b.relics=['R-02'];challenge();hit();
    assert.equal(g.fight,undefined);assert.deepEqual([a.gold,a.pc,a.pe],[0,2,0]);
  }
});

test('Mata · prêmio mítico funciona com a pilha curta ou vazia',()=>{
  for(const n of [0,1,2]){
    const {play,g,p,state}=interruptedTrip();
    g.rel=[];g.relUsed=['R-01','R-02'].slice(0,n);
    g.fight.wild={id:70,hp:1};g.fight.tape=[12,1,12,1,1,4];play('fight',{choice:'hit'});
    if(n){
      const choices=state().fight.prizes;assert.equal(choices.length,n);
      play('fight',{choice:choices[0]});assert.ok(p.relics.includes(choices[0]));
      assert.equal(g.relUsed.length,n-1);
    }
    assert.equal(g.fight.step,'capture');
  }
});
test('Mata · pode dispensar a relíquia mesmo vencendo na defesa',()=>{
  const {g,a,b,play,hit,challenge}=rewardDuel();
  a.hp=1;a.team[0].hp=1;a.relics=['R-02'];
  challenge();hit(true);assert.equal(g.fight.who,b.id);
  assert.throws(()=>play('fight',{choice:'R-02'},a));
  play('fight',{choice:'skip'},b);assert.equal(g.fight,undefined);
  assert.deepEqual(a.relics,['R-02']);assert.equal(b.pe,2);assert.equal(a.hp,0);
  assert.equal(a.rebirth,undefined);
});
test('Mata · duas vitórias sobre o mesmo rival na rodada não repetem o bônus de entregas',()=>{
  const {b,a,hit,challenge}=rewardDuel();
  b.delivered=[1,2];challenge();hit();assert.equal(a.gold,3);
  // Reproduz o segundo encerramento de outra luta sem a proteção entre desafios.
  b.restoring=false;b.pos=a.pos;b.team[0].hp=1;b.safeFrom=[];a.duels=[];
  challenge();hit();assert.equal(a.gold,4);assert.equal(a.pe,2);
});

import {cards as marketCards,art as marketArt,encounters,marketStock,replenish} from './public/sete/feira.mjs';
for(const map of maps)test('Vitrine · '+map.name+' · 240 cartas e 192 modelos sem repetição precoce',()=>{
  const {g,state}=start(4,map.id);
  assert.equal(state().variety,true);
  assert.equal(state().stock,235);assert.equal(state().offer.length,5);
  const all=[...g.offer,...g.stock];
  assert.equal(all.length,240);assert.equal(new Set(all).size,192);
  for(const [prefix,count] of [['AC-',46],['EN-',24],['AL-',26]])assert.equal(new Set(all.filter(k=>k.startsWith(prefix))).size,count);
  assert.equal(Object.keys(marketArt).length,96);
  for(const [id,art] of Object.entries(marketArt)){
    assert.equal(art,id);
    assert.ok(existsSync(new URL('./public/sete/'+art+'.webp',import.meta.url)),id);
  }
  const seen=new Set(g.offer);
  while(g.stock.length){
    if(g.stock.length>=5)assert.equal(new Set(g.offer).size,g.offer.length);
    const slot=g.offer.findIndex(k=>k.startsWith('EN-'));
    const i=slot<0?0:slot;
    replenish(g,i);
    if(seen.size<192)assert.ok(!seen.has(g.offer[i]));
    seen.add(g.offer[i]);
  }
  assert.equal(seen.size,192);
  assert.equal(marketStock(a=>a).length,240);
});
for(const map of maps)test('Vitrine · '+map.name+' · resolver as 46 novas ações e os 26 altares em mãos cheias e vazias',()=>{
  for(const k of Object.keys(marketArt).filter(k=>!encounters[k]))for(const branch of [0,1,2]){
    const {g,state,current,play}=start(2,map.id),p=current(),other=g.seats.find(a=>a!==p);
    p.pc=40;p.gold=6;p.pe=4;p.wildWins=1;p.team=[{id:7,hp:2}];
    p.hand=branch===2?[]:['IN-07','OF-30','IN-01'];
    p.discard=['IN-03','OF-02'];p.played=['IN-02','IN-04','IN-05'];
    if(k.startsWith('AL-')){
      g.offer[0]=k;
      if(k==='AL-05'&&!p.hand.length){assert.throws(()=>play('buy',{slot:0}));continue}
      play('buy',{slot:0});
      assert.deepEqual(g.usedOffers,[k]);assert.ok(!p.discard.includes(k)&&!p.deck.includes(k)&&!p.played.includes(k));
    }else{
      p.hand.push(k);play('card',{card:k});assert.ok(p.played.includes(k));
    }
    for(let i=0;p.decision;i++){
      assert.ok(i<10,k);assert.equal(state(other).decision,undefined);
      const opts=state().decision[1];assert.ok(opts.length,k);
      p.decision=deserialize(serialize(p.decision));play('decide',{choice:Math.min(branch,opts.length-1)});
    }
    assert.ok(!p.queue,k);
    for(const v of [p.pc,p.mv,p.prep,p.pe,p.gold])assert.ok(Number.isFinite(v)&&v>=0,k);
  }
});
test('Mata · ações de relíquia dividem limite e respeitam o estoque físico',()=>{
  const {g,play,current}=start(),p=current();g.rel=['R-02','R-01'];p.hand=['AC-25','AC-27'];p.gold=5;p.pe=3;
  play('card',{card:'AC-25'});play('decide',{choice:0});
  assert.equal(p.gold,0);assert.deepEqual(p.relics,['R-01']);
  play('card',{card:'AC-27'});assert.equal(p.pe,3);assert.deepEqual(g.rel,['R-02']);
  p.pc=10;g.offer[0]='AL-08';play('buy',{slot:0});assert.deepEqual(p.relics,['R-01','R-02']);
  g.relUsed=[];p.pc=10;g.offer[0]='AL-08';assert.throws(()=>play('buy',{slot:0}));assert.equal(p.pc,10);
});
for(const map of maps)test('Vitrine · '+map.name+' · 24 encontros pagos, captura e santuários seguros',()=>{
  for(const [k,id] of Object.entries(encounters)){
    const {current,play,g}=start(2,map.id),p=current(),price=marketCards[k][1];
    g.offer[0]=k;p.pc=price;
    assert.throws(()=>play('buy',{slot:0}));
    p.pos=3;p.pc--;assert.throws(()=>play('buy',{slot:0}));p.pc++;
    assert.throws(()=>play('buy',{slot:0,top:true}));assert.equal(g.offer[0],k);
    play('buy',{slot:0});assert.equal(p.pc,0);assert.equal(g.fight.wild.id,id);
    assert.equal(g.fight.step,'fight');assert.equal(g.offer.length,5);assert.ok(!p.discard.includes(k));
    if(id===24){
      g.fight.wild.hp=1;g.fight.tape=[12,1,1,4,4];play('fight',{choice:'hit'});
      assert.equal(g.fight.step,'capture');play('fight',{choice:'stop'});
      assert.equal(g.spent[0].length,0);assert.equal(p.gold,2);
    }
  }
});
test('Mata · altar não consome Correio e não entra na compra pessoal',()=>{
  const {g,current,play}=start(),p=current();p.effects.mail=true;p.pc=9;g.offer[0]='AL-01';
  const before=p.mv;
  assert.throws(()=>play('buy',{slot:0,mail:true}));
  play('buy',{slot:0});assert.equal(p.mv,before+4);assert.equal(p.pc,5);assert.ok(p.effects.mail);
  assert.equal(p.bought,0);assert.deepEqual(p.discard,[]);
});

test('Vitrine · novas cartas combinam descarte, movimento, preparo e terreno sem repetir efeitos',()=>{
  const {play,current}=start(),p=current();
  p.team=[{id:7,hp:2},{id:4,hp:2}];p.wet=1;
  p.hand=['AC-45','IN-07','AC-34','AC-46','AC-38','AC-43'];p.deck=['IN-04'];
  play('card',{card:'AC-45'});play('decide',{choice:0});
  assert.deepEqual([p.mv,p.pc,p.prep,p.paid],[2,3,1,true]);assert.ok(p.discard.includes('IN-07'));
  play('card',{card:'AC-34'});assert.equal(p.pc,6);assert.deepEqual(p.team.map(t=>t.hp),[3,3]);
  play('card',{card:'AC-46'});assert.equal(p.gold,3);assert.equal(p.pe,2);assert.ok(!p.decision);
  p.effects.mixed=true;play('card',{card:'AC-38'});assert.equal(p.effects.shield,3);
  play('card',{card:'AC-43'});assert.deepEqual(p.hand,['IN-04']);assert.equal(p.mv,4);
});
test('Vitrine · Tempo guarda os passos até o próximo turno e Forja oferece proteção',()=>{
  const t=start(),{g,play,current}=t,p=current();p.pc=12;g.offer[0]='AL-13';g.offer[1]='AL-14';
  play('buy',{slot:0});assert.equal(p.mv,2);
  play('buy',{slot:1});play('decide',{choice:1});
  assert.equal(p.effects.shield,3);assert.equal(p.prep,1);assert.equal(p.pc,3);
  advanceMoon(t);advanceMoon(t);assert.equal(p.mv,4);assert.equal(p.nextMove,0);
  advanceMoon(t);advanceMoon(t);assert.equal(p.mv,1);
});
test('Vitrine · Artífice exige duas relíquias e não contorna o limite de aquisição',()=>{
  const {g,current,play}=start(),p=current();p.gold=10;p.relics=['R-02'];g.rel=['R-04'];p.hand=['AC-42','AC-42','AC-25'];
  play('card',{card:'AC-42'});assert.ok(!p.decision);
  p.relics.push('R-06');play('card',{card:'AC-42'});play('decide',{choice:0});
  assert.equal(p.gold,6);assert.ok(p.relics.includes('R-04'));
  play('card',{card:'AC-25'});assert.ok(!p.decision);assert.equal(p.relics.length,3);
});

test('Altares · cura, travessias e escolhas novas respeitam os custos',()=>{
  const {current,play,g}=start(),p=current();
  p.pc=50;p.team=[{id:7,hp:2,b:{bleed:1}},{id:4,hp:2},{id:2,hp:2}];
  const altar=n=>{g.offer[0]='AL-'+n;play('buy',{slot:0})};
  const choose=choice=>play('decide',{choice});
  altar(17);choose(0);assert.equal(p.team[0].hp,3);assert.ok(!p.team[0].b?.bleed);
  altar(15);assert.equal(p.effects.igapo,2);assert.equal(p.mv,3);
  altar(22);choose(1);assert.deepEqual([p.prep,p.capture],[2,2]);
  altar(23);assert.equal(p.pe,3);assert.equal(p.team[1].hp,3);
  altar(26);choose(1);assert.equal(p.pe,5);assert.equal(p.nextMove,3);
  assert.equal(p.pc,25);assert.equal(g.usedOffers.length,5);
});
test('Altares · Redemoinho devolve ao fundo e Ecos permite trocar o topo antes da compra',()=>{
  const {current,play,g}=start(),p=current();p.pc=8;p.hand=[];
  p.deck=['IN-04','IN-01','IN-02','IN-03','IN-05'];
  g.offer[0]='AL-19';play('buy',{slot:0});play('decide',{choice:1});play('decide',{choice:0});
  assert.deepEqual(p.hand,['IN-03']);assert.equal(p.deck[0],'IN-05');
  g.offer[0]='AL-25';play('buy',{slot:0});play('decide',{choice:1});
  assert.deepEqual(p.hand,['IN-03','IN-01','IN-04']);assert.equal(p.pc,0);
});

for(const map of ['lua','sertao']){
  test('Vitrine · '+map+' · encontro extra não consome guardião nem recursos do cenário',()=>{
    const t=map==='lua'?moonTable():start(2,map);
    const {g,current,play,state}=t;
    if(map==='sertao'){g.turn=8;advanceMoon(t);current().pos=g.city}
    const p=current(),scenario=()=>serialize([g.city,g.cityWon,g.naia,p.flask,g.wild,g.spent]);
    const before=scenario();
    p.pc=30;g.offer=['EN-24','AL-26','AC-39','AL-15','OF-04'];
    play('buy',{slot:2});assert.ok(p.discard.includes('AC-39'));
    play('buy',{slot:1});assert.equal(p.decision.kind,'offer');
    play('decide',{choice:0});
    play('buy',{slot:0});assert.equal(g.fight.wild.id,24);
    g.fight.wild.hp=1;g.fight.tape=[12,1,1,4,4];
    play('fight',{choice:'hit'});play('fight',{choice:'stop'});
    assert.deepEqual(scenario(),before);
    assert.equal(state().offer.length,5);
    play(map==='lua'?'guardian':'city');
    assert.equal(g.fight.wild.id,map==='lua'?96:97);
  });
  test('Vitrine · '+map+' · partida anterior mantém ofertas e reposição ao retomar',()=>{
    const {room,play,current,g,state}=start(2,map);
    g.variety=false;g.stock=['OF-06','OF-07'];g.offer=offers15.slice(0,5);
    current().pc=20;
    const saved=deserialize(serialize(room));
    const resumed=view(saved,saved.players[saved.seven.index]);
    assert.equal(resumed.variety,false);assert.deepEqual(resumed.offer,g.offer);
    play('buy',{slot:0});assert.equal(state().offer[0],'OF-07');assert.equal(g.stock.length,1);
  });
}
