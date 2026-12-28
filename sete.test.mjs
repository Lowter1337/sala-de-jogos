import {test} from 'node:test';
import assert from 'node:assert/strict';
import {view,act,addPlayer,roomGame,roomCapacity} from './game.mjs';
import {seteData as D} from './public/sete/dados.mjs';
import {serialize,deserialize} from 'node:v8';
function start(n=2) {
  const room={game:roomGame('sete-encantos'),phase:'lobby',code:'TESTE1',players:[],index:0,used:new Set()};
  assert.equal(roomCapacity(room),4);
  for(let i=0;i<n;i++){
    const q=addPlayer(room,'Pessoa '+i);
    if(i)assert.throws(()=>act(room,q,{action:'pick',pawn:0,starter:7,home:1}));
    act(room,q,{action:'pick',pawn:i,starter:[7,4,2,7][i],home:2});
  }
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
  const k=g.offer[0];play('buy',{slot:0});assert.ok(q.discard.includes(k));assert.equal(g.offer.length,5);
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
  p.pos=locate('comerciante');play('shop');assert.equal(p.shop.length,6);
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
