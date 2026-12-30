import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,view,addPlayer} from './game.mjs';
import {maps,matchRules,upcomingEvent} from './public/sete/mapas.mjs';
import {nextEvent} from './public/sete/eventos-sete.mjs';
import {createTable,playLocal,tableView} from './public/sete/local.mjs';

function setup(settings={},mapId='mata'){
  const room={game:'sete-encantos',code:'REGRAS',players:[],phase:'lobby'};
  const host=addPlayer(room,'Ana'),guest=addPlayer(room,'Bia');
  const set=(key,value,who=host)=>act(room,who,{action:'setting',key,value});
  act(room,host,{action:'map',mapId});
  for(const [key,value] of Object.entries(settings))set(key,value);
  const start=()=>{
    room.players.forEach((q,pawn)=>act(room,q,{action:'pick',pawn,starter:7,home:2}));
    act(room,host,{action:'start'});
    const g=room.seven,p=g.seats[g.index],player=room.players.find(q=>q.id===p.id);
    const play=(action,extra={})=>act(room,player,{action,serial:g.serial,turn:g.turn,n:g.fight?.n,step:g.fight?.step,...extra});
    return {g,p,play,state:()=>view(room,player)};
  };
  return {room,host,guest,set,start};
}
test('Regras · anfitrião, validação, restauração e bloqueio após início',()=>{
  const {room,host,guest,set,start}=setup({steps:3,interval:0,goal:6});
  assert.throws(()=>set('goal',1,guest));
  for(const [key,value] of [['interval',-1],['steps',4],['hearts',0],['goal',8],['myths',99],['goal','2'],['map','lua']])assert.throws(()=>set(key,value));
  assert.equal(view(room,guest).events,false);
  act(room,host,{action:'map',mapId:'sertao'});
  assert.equal(view(room,guest).rules.steps,3);
  set('defaults');
  assert.deepEqual(view(room,guest).rules,matchRules('sertao'));
  const {state}=start();
  assert.equal(state().events,true);
  assert.throws(()=>set('goal',1));
});
for(const map of maps)test('Regras · local, online e cura em '+map.id,()=>{
  const opts={steps:3,interval:2,hearts:5,goal:4,myths:30};
  const {start,room}=setup(opts,map.id);
  const {g,p,state,play}=start();
  assert.deepEqual(state().rules,opts);
  assert.equal(p.mv,3);assert.ok(g.seats.every(q=>q.hp===5));
  const next=g.seats.find(q=>q!==p);
  next.hp=0;next.restoring=true;
  p.hp=4;p.pc=1;p.hand=[];p.pos=map.houses.find(h=>h.icon==='descanso').id;
  play('rest');assert.equal(p.hp,5);assert.equal(next.hp,5);assert.equal(next.mv,3);
  let t=createTable(['Lucas','Bot'],[false,true]);
  t=playLocal(t,{action:'map',mapId:map.id});
  for(const [key,value] of Object.entries(opts))t=playLocal(t,{action:'setting',key,value});
  t=playLocal(t,{action:'pick',home:1,pawn:0,starter:4});
  t=playLocal(t,{action:'start'});
  assert.deepEqual(tableView(JSON.parse(JSON.stringify(t))).rules,view(room,room.players[0]).rules);
});
test('Regras · metas de 1 e 5 e último encanto resolvido por pontuação',()=>{
  for(const goal of [1,5,7]){
    const {g,p,play,state}=setup({goal,steps:0,hearts:1}).start();
    assert.equal(p.mv,0);assert.equal(p.hp,1);
    const other=g.seats.find(q=>q!==p);
    if(goal===7)other.delivered=[1,2,3,4,5,6];
    p.pc=10;
    for(let i=0;i<(goal===7?1:goal);i++){
      assert.equal(state().phase,'expedition');p.item=i;play('deliver');
    }
    assert.equal(state().phase,'finished');assert.deepEqual(g.winners,[p.id]);
  }
});
test('Regras · previsão, intervalo e evento ancestral',()=>{
  for(const interval of [0,1,2,3,4,5]){
    const g={mapId:'sertao',events:true,rules:{interval,myths:0}};
    for(let i=1;i<=40;i++){
      const card=nextEvent(g,i,a=>a);
      assert.equal(!!card,!!interval&&i>=2&&i%interval===0);
      assert.notEqual(card?.id,'mito');
      if(i>1&&interval)assert.equal(upcomingEvent(i-1,interval)===i,!!card);
    }
  }
});
test('Regras · proteção inicial, míticas desligadas ou garantidas, poção e pilha vazia',()=>{
  const ids=[15,18,26,34,70];
  for(const scenario of ['first','none','always','scout','empty']){
    const {g,p,play,state}=setup({myths:scenario==='none'?0:100}).start();
    p.wildEncounters=scenario==='first'?1:2;p.pos=3;p.mv=40;
    if(scenario==='empty')g.wild[3]=[];
    if(scenario==='scout')p.potions=['P-21'];
    play('travel',{to:10});
    if(scenario==='scout'){
      play('fight',{choice:'peek'});
      assert.ok(state().fight.scout.every(k=>ids.includes(k)));
      play('fight',{choice:'keep'});
    }
    assert.equal(ids.includes(state().fight.wild.id),['always','scout'].includes(scenario));
  }
});
