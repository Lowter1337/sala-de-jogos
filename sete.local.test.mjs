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
