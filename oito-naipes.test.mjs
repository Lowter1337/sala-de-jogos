import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,view,addPlayer} from './game.mjs';
import {startPractice,actPractice,viewPractice} from './training.mjs';
import {eightDeck} from './oito-naipes.mjs';

function setup(training=false) {
  const room={game:'mesa-dos-oito-naipes',players:[],code:'OITO01',phase:'lobby',index:0,used:new Set()};
  const a=addPlayer(room,'Lia');
  if(training)startPractice(room,a);
  else {
    addPlayer(room,'Júlio');
    assert.throws(()=>act(room,a,{action:'eight-choose-suits',suits:['osso']}));
    for(const q of room.players)act(room,q,{action:'eight-choose-suits',suits:['olho','osso']});
    act(room,a,{action:'start'});delete room.openingAt;
  }
  const state=(j=0)=>(training?viewPractice:view)(room,room.players[j]);
  const play=(action,extra={},j=room.eight.effect?.owner??room.eight.turn)=>
    (training?actPractice:act)(room,room.players[j],{action:'eight-'+action,rev:room.eight.rev,number:room.index+1,...extra});
  const [s,b]=room.eight.seats;
  const place=(id,slot=0)=>{
    room.eight.seats[room.eight.turn].deck.push(id);
    play('draw');play('play',{slot,card:id,confirm:true});
  };
  return {room,state,s,b,play,place,answer:(choice,extra)=>play('resolve',{choice,...extra})};
}
test('Oito · decks pessoais, terceira carta, custos e privacidade',()=>{
  const {room,state,s,b,play}=setup();
  assert.equal(eightDeck.length,104);assert.equal(s.deck.length,26);assert.notEqual(s.deck,b.deck);
  assert.equal(s.coins,13);assert.equal(s.bet,2);assert.equal(s.hand.length,0);
  play('draw');play('discard',{card:s.hand[0],confirm:true});assert.equal(s.coins,12);
  play('draw');play('draw');play('draw');
  assert.equal(state(1).eight.seats[0].count,3);
  assert.ok(!JSON.stringify(state(1)).includes(s.hand[0]));
  for(const action of ['stop','draw','discard'])assert.throws(()=>play(action,{card:s.hand[0],confirm:true}));
  assert.throws(()=>play('play',{card:s.hand[0],slot:4}));
  assert.equal(room.eight.turn,0);
});
test('Oito · divisão de 4 contra 4, preserva mão, alterna início',()=>{
  const {room,s,b,play,place}=setup();
  play('draw');place('osso-10',3);place('osso-9');place('olho-a',4);
  play('stop');play('stop');
  assert.deepEqual(room.eight.result.paid,[6,0]);assert.equal(s.coins,17);assert.equal(b.coins,11);
  assert.equal(s.hand.length,1);assert.equal(s.discard.length,2);
  act(room,room.players[0],{action:'next',number:1,rev:room.eight.rev});
  assert.equal(room.eight.turn,1);assert.equal(s.hand.length,1);
});
test('Oito · aposta curta, arredondamento e extra unilateral',()=>{
  const {room,s,b,play,place}=setup();
  place('osso-10',4);place('osso-9');play('stop');play('stop');
  assert.equal(room.eight.result.paid[0],4);b.coins=1;
  act(room,room.players[0],{action:'next',number:1,rev:room.eight.rev});
  assert.equal(s.bet,1);assert.equal(b.bet,1);
  place('osso-3');place('olho-8',3);assert.equal(s.bet,2);assert.equal(b.bet,1);
  play('stop');play('stop');assert.equal(room.phase,'finished');
});
test('Oito · reta, corte no topo, imunidade, bobo e reativação',()=>{
  const {s,b,state,place,answer,room}=setup();
  b.slots[1]=[{id:'dente-3',origin:1},{id:'faca-7',origin:1}];b.stopped=true;
  place('faca-2',1);answer(true);
  assert.equal(state().eight.seats[1].total,7);assert.equal(room.eight.turn,1);
  place('osso-9',2);place('pendulo-8',2);answer(true);
  assert.equal(s.slots[2].length,1);assert.equal(room.eight.events[0].type,'shield');
  place('osso-a',3);answer(3);place('faca-6',3);answer(true);
  assert.equal(state().eight.seats[1].slots[3][0].value,2);
});
test('Oito · reposição encadeia Pêndulo, Sangue e devolução ao dono',()=>{
  const {s,b,state,place,answer,play,room}=setup();
  b.slots[0]=[{id:'osso-a',origin:1,declared:3}];b.deck.push('olho-9','pendulo-7');
  s.deck.push('dente-9','sangue-10');
  place('pendulo-8');answer(true);
  assert.equal(state().eight.effect.cards,undefined);assert.equal(state(1).eight.effect.owner,1);
  answer(0,{destination:'discard'});answer(true);answer(0,{destination:'deck'});answer(5);
  assert.equal(state().eight.seats[0].total,5);
  assert.equal(b.discard.at(-1),'olho-9');assert.equal(s.deck[0],'dente-9');
  play('stop');play('stop');assert.ok(s.discard.includes('pendulo-8'));assert.ok(b.discard.includes('osso-a'));
  assert.equal(room.phase,'result');
});
test('Oito · limite do Cadeado termina ao fim do turno afetado, Cova não remove carta',()=>{
  const {s,b,state,place,answer}=setup();b.slots[0]=[{id:'olho-9',origin:1}];
  place('cadeado-6');assert.equal(state().eight.seats[1].total,7);
  b.discard=['faca-2'];place('cova-2',1);answer(0);
  assert.equal(state().eight.seats[1].total,13);assert.equal(b.discard.length,1);assert.equal(s.slots[0][0].cuts,undefined);
});
test('Oito · Olho privado e reordenação com fundo',()=>{
  const {s,state,place,answer}=setup();s.deck.push('faca-2','olho-6','olho-7');
  place('olho-3');assert.equal(state(1).eight.effect.cards,undefined);
  assert.throws(()=>answer(0,{top:[0,0],bottom:[1]}));
  answer(null,{top:[2,1],bottom:[0]});
  assert.equal(s.deck.at(-1),'faca-2');assert.equal(s.deck[0],'olho-7');
});
test('Oito · as dez etapas do treino passam pelas regras da mesa',()=>{
  const {room,state,play}=setup(true);
  for(let n=0;n<10;n++){
    play('draw');const v=state();play('play',{card:v.eight.hand[0].id,slot:v.practice.eight.slot,confirm:true});
    const e=room.eight.effect;
    if(e)play('resolve',{choice:e.kind==='value'?e.values[0]:e.kind==='cova'?0:true,top:[0,1,2],bottom:[]});
    assert.ok(state().practice.eight.passed);play('lesson-next',{},0);
  }
  assert.equal(state().practice.done,true);
});

test('Oito · desempate pela mão guardada e empate total',()=>{
  for(const [a,b,winner] of [['osso-8','olho-9',1],['osso-8','olho-8',null]]){
    const {s,b:rival,play,place,room}=setup();
    s.hand=[a];rival.hand=[b];place('osso-10');place('olho-k');play('stop');play('stop');
    assert.equal(room.eight.result.winner,winner);
    if(winner===null)assert.deepEqual([s.coins,rival.coins],[15,15]);
  }
});
test('Oito · estouro duplo, esgotamento do deck e bloqueio de compra sem reta',()=>{
  const {s,b,play,state,room}=setup();
  s.slots[0]=[{id:'olho-k',origin:0}];s.slots[1]=[{id:'olho-10',origin:0}];s.slots[2]=[{id:'osso-a',declared:2,origin:0}];
  b.slots[0]=[{id:'olho-10',origin:1},{id:'dente-3',origin:1},{id:'osso-9',origin:1}];
  s.coins=0;s.hand=['olho-5','osso-2'];assert.equal(state().eight.canDraw,false);
  assert.throws(()=>play('draw'));play('stop');assert.equal(room.eight.result.both,true);
  assert.deepEqual(room.eight.result.paid,[0,0]);
  const next=setup();next.s.deck=[];next.s.discard=['faca-2'];next.play('draw');
  assert.deepEqual(next.s.hand,['faca-2']);assert.deepEqual(next.s.discard,[]);
});
test('Oito · cinco retas obrigam a parar, inclusive com Dente',()=>{
  const {s,b,place,play,room}=setup();
  for(let i=0;i<4;i++)s.slots[i].push({id:'dente-'+(i+2),origin:0});
  place('osso-3',4);assert.ok(s.forced&&s.stopped);
  place('faca-2',0);play('resolve',{choice:true});
  assert.equal(room.eight.turn,1);assert.ok(!b.stopped);
});
