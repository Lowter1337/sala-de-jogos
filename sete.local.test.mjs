import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTable,playLocal,tableView,nextSeat} from './public/sete/local.mjs';

function play(t,action,data={}){
  const g=t.room.seven,f=g?.fight;
  return playLocal(t,{action,turn:g?.turn,serial:g?.serial,n:f?.n,step:f?.step,...data});
}
function start(n,mapId){
  let t=createTable(['Ana','Bia','Leo','Lia'].slice(0,n));
  t=play(t,'map',{mapId});
  t=play(t,'quests',{enabled:true});
  for(let i=0;i<n;i++){
    t=play(t,'seat',{target:t.room.players[i].id});
    t=play(t,'pick',{pawn:i,starter:[7,4,2,7][i],home:2});
    t=play(t,'mission',{key:tableView(t).choices[0].key});
  }
  return play(t,'start');
}
for(const [i,map] of ['mata','lua','sertao'].entries()){
  test('Mesa local · '+map+' · missões, troca de turno e retomada',()=>{
    let t=start(i+2,map);
    assert.equal(tableView(t).mapId,map);
    const ids=new Set();
    for(let j=0;j<i+2;j++){
      t=JSON.parse(JSON.stringify(t));
      const g=t.room.seven,s=tableView(t);
      assert.equal(s.active,s.me);
      assert.equal(s.mission.key,t.room.questChoice[s.me]);
      ids.add(s.me);
      assert.throws(()=>play(t,'seat',{target:t.who}));
      g.seats[g.index].hand=[];
      t=play(t,'end');
    }
    assert.equal(ids.size,i+2);
  });
}
test('Mesa local · escolhas secretas no duelo sobrevivem à retomada',()=>{
  let t=start(2,'mata');
  const g=t.room.seven,p=g.seats[g.index],q=g.seats.find(x=>x!==p);
  p.pos=q.pos=3;p.pc=2;
  t=play(t,'challenge',{target:q.id});
  t=play(t,'fight',{choice:'hit'});
  t=JSON.parse(JSON.stringify(t));
  assert.equal(t.who,q.id);
  assert.equal(tableView(t).fight.moves,undefined);
  assert.equal(tableView(t).fight.chosen,false);
  assert.throws(()=>play({...t,who:p.id},'fight',{choice:'guard'}));
  t=play(t,'fight',{choice:'guard'});
  assert.ok(tableView(t).exchange);
});
test('Mesa local · nomes distintos e prioridades de decisão',()=>{
  assert.throws(()=>createTable(['Ana',' ana ']));
  const room={seven:{fight:{step:'fight',a:'a',b:'b',moves:{},stun:'a'}}};
  assert.equal(nextSeat(room),'b');
  room.seven.fight={step:'refuse',who:'b'};
  assert.equal(nextSeat(room),'b');
  room.seven.lost=[{who:'a'}];room.seven.losses=['b'];
  assert.equal(nextSeat(room),'b');
  room.seven.losses=[];
  assert.equal(nextSeat(room),'a');
});

import {playBot,botTurn} from './public/sete/local.mjs';

test('Mesa mista · humanos escolhem antes dos bots e os bots recebem missões',()=>{
  let t=createTable(['A','Bot Jaci','B','Bot Guará'],[false,true,false,true]);
  assert.throws(()=>play(t,'seat',{target:'local-1'}));
  t=play(t,'quests',{enabled:true});
  t=play(t,'pick',{pawn:3,starter:2,home:1});
  assert.equal(tableView(t).players[1].pawn,undefined);
  t=play(t,'mission',{key:tableView(t).choices[0].key});
  t=play(t,'seat',{target:'local-2'});
  t=play(t,'pick',{pawn:1,starter:4,home:1});
  t=play(t,'mission',{key:tableView(t).choices[0].key});
  const s=tableView(t);
  assert.ok(s.players.every(q=>q.questReady));
  assert.equal(new Set(s.players.map(q=>q.pawn)).size,4);
  assert.equal(play(t,'start').room.phase,'expedition');
});
for(const mapId of ['mata','lua','sertao']){
  test('Bot · entrega e devolve o controle em '+mapId,()=>{
    let t=start(2,mapId);
    const g=t.room.seven,p=g.seats[g.index];
    t.room.players.find(q=>q.id===p.id).bot=true;
    p.hand=['IN-03','IN-10'];p.item=0;p.pos=1;
    assert.ok(botTurn(t));
    for(let n=0;botTurn(t)&&n<40;n++)t=playBot(JSON.parse(JSON.stringify(t)));
    assert.ok(!botTurn(t));
    assert.ok(t.room.seven.seats.find(q=>q.id===p.id).delivered.includes(0));
    assert.throws(()=>playBot(t));
  });
}
test('Bot · o defensor escolhe em duelo e respeita a próxima decisão humana',()=>{
  let t=start(2,'mata');
  const g=t.room.seven,p=g.seats[g.index],q=g.seats.find(a=>a!==p);
  p.pos=q.pos=3;p.pc=2;p.team=[{id:7,hp:20}];q.team=[{id:7,hp:20}];
  t.room.players.find(a=>a.id===q.id).bot=true;
  t=play(t,'challenge',{target:q.id});
  assert.ok(!botTurn(t));
  t=play(t,'fight',{choice:'hit'});
  assert.ok(botTurn(t));
  t=playBot(t);
  assert.ok(!botTurn(t));
  assert.equal(t.who,p.id);
  assert.ok(tableView(t).exchange);
});

import {intentions} from './public/sete/bots.mjs';
test('Níveis independentes · persistência, partida antiga e validação',()=>{
  const players=['Ana','Jaci','Tupã','Guará'],bots=[false,true,true,true];
  const t=createTable(players,bots,[undefined,'easy','normal','hard']);
  const saved=JSON.parse(JSON.stringify(t));
  assert.deepEqual(tableView(saved).players.map(q=>q.difficulty),[undefined,'easy','normal','hard']);
  delete saved.room.players[1].difficulty;
  assert.equal(tableView(saved).players[1].difficulty,'normal');
  assert.throws(()=>createTable(players,bots,[undefined,'invalid']));
});
test('Níveis · mesma oferta, estratégias diferentes sem alterar recursos',()=>{
  const s=tableView(start(2,'mata')),q=s.players.find(q=>q.id===s.me),p=s.seats.find(q=>q.id===s.me);
  Object.assign(p,{hand:[],pc:6,credit:0,tax:0,effects:{},bought:0});
  s.offer=['OF-01','OF-30','OF-13'];
  for(const [i,difficulty] of ['easy','normal','hard'].entries()){
    q.difficulty=difficulty;
    assert.equal(intentions(s).find(a=>a.action==='buy').slot,i);
    assert.equal(p.pc,6);
  }
});
test('Níveis · fácil ataca, normal usa Preparo, difícil poupa contra alvo com 1 de resistência',()=>{
  const s=tableView(start(2,'mata')),q=s.players.find(q=>q.id===s.me),p=s.seats.find(q=>q.id===s.me);
  p.prep=1;
  s.fight={step:'fight',wild:{id:7,hp:1},n:1};
  assert.deepEqual(['easy','normal','hard'].map(level=>{
    q.difficulty=level;
    return intentions(s)[0].choice;
  }),['hit','burst','hit']);
});
