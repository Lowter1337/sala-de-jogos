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
    act(room,a,{action:'eight-toss'});
    const {first}=view(room,a).eightLobby;
    const draft=['olho','osso','faca','dente'];
    for(const j of [first,1-first,1-first,first]){
      assert.equal(view(room,a).eightLobby.picker,j);
      const suit=draft.shift();
      assert.throws(()=>act(room,room.players[1-j],{action:'eight-pick',suit}));
      act(room,room.players[j],{action:'eight-pick',suit});
    }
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
  assert.equal(room.eight.result.paid[0],5);b.coins=1;
  act(room,room.players[0],{action:'next',number:1,rev:room.eight.rev});
  assert.equal(s.bet,1);assert.equal(b.bet,1);
  place('osso-3');place('olho-8',3);assert.equal(s.bet,2);assert.equal(b.bet,1);
  play('stop');play('stop');assert.equal(room.phase,'finished');
});
test('Oito · fusão contínua, corte inteiro e fim da cadeia',()=>{
  const {s,b,state,place,answer,play}=setup();
  place('dente-2');play('stop');
  for(const n of [4,5,3])place('dente-'+n);
  assert.equal(state().eight.seats[0].total,14);
  place('olho-5');
  assert.equal(state().eight.seats[0].total,19);
  assert.equal(state().eight.seats[0].slots[0][0].canFuse,false);
  b.stopped=false;play('stop');
  place('faca-2');answer(true);
  assert.equal(state().eight.seats[0].total,10);
  assert.equal(s.stopped,false);
  play('stop');play('stop');assert.equal(s.discard.length,5);
});
test('Oito · Osso protege, Bobo flexível e vulnerável',()=>{
  const {state,place,answer,room}=setup();
  place('osso-9');place('pendulo-8');answer(true);
  assert.equal(room.eight.events[0].type,'shield');
  place('osso-a',1);assert.equal(state().eight.seats[0].total,13);
  place('faca-6',1);answer(true);
  assert.equal(state().eight.seats[0].total,11);
});
test('Oito · Pêndulo guarda sem disparar e devolve fusão ao dono',()=>{
  const {s,b,state,place,answer,play,room}=setup();
  b.slots[0]=[{id:'dente-2',origin:1,parts:[{id:'dente-5',origin:1}]}];
  b.deck.push('olho-9','pendulo-7');
  place('pendulo-8');answer(true);
  assert.equal(state().eight.effect.cards,undefined);
  answer(0,{destination:'discard'});
  assert.deepEqual(b.hand,['pendulo-7']);assert.equal(b.discard.at(-1),'olho-9');
  assert.equal(state().eight.seats[0].total,7);
  assert.equal(state().eight.seats[0].slots[0][0].canFuse,false);
  play('pass');play('stop');play('stop');
  assert.deepEqual(s.discard,['pendulo-8']);assert.deepEqual(b.discard.slice(-2),['dente-2','dente-5']);
  assert.equal(room.phase,'result');
});
test('Oito · Cadeado dura a rodada e Cova remove do descarte',()=>{
  const {b,state,place,answer,play}=setup();b.slots[0]=[{id:'olho-9',origin:1}];
  place('cadeado-6');answer(true);assert.equal(state().eight.seats[1].total,7);
  b.discard=['faca-2'];place('cova-2',1);answer(0);
  assert.equal(state().eight.seats[1].total,11);assert.equal(b.discard.length,0);
  play('stop');play('stop');assert.ok(b.discard.includes('faca-2'));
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

test('Oito · maior valor da mesa, blackjack, empates e ordem',()=>{
  for(const [x,y,winner] of [
    [['olho-10','faca-8'],['olho-9','dente-9'],0],
    [['olho-a','faca-k'],['olho-10','faca-8','olho-3'],0],
    [['olho-a','osso-10'],['faca-a','faca-q'],1],
    [['olho-a','olho-j'],['faca-a','faca-10'],null],
    [['olho-10'],['osso-k'],null]
  ]){
    const {s,b,play,room}=setup();
    b.hand=['olho-a'];
    [x,y].forEach((ids,origin)=>ids.forEach((id,k)=>room.eight.seats[origin].slots[k].push({origin,id})));
    play('stop');play('stop');
    assert.equal(room.eight.result.winner,winner);
    if(winner===null)assert.deepEqual([s.coins,b.coins],[15,15]);
    act(room,room.players[0],{action:'next',number:1,rev:room.eight.rev});
    assert.equal(room.eight.turn,winner==null?0:1);
  }
});
test('Oito · estouro concede última jogada e duplo devolve potes',()=>{
  const {place,room}=setup();
  place('olho-10');place('faca-10');place('olho-9',1);place('faca-9',1);
  place('osso-6',2);assert.equal(room.phase,'eight-play');
  place('dente-7',2);assert.deepEqual(room.eight.result.paid,[2,2]);
});
test('Oito · estouro duplo, esgotamento do deck e bloqueio de compra sem reta',()=>{
  const {s,b,play,state,room}=setup();
  s.slots[0]=[{id:'olho-k',origin:0}];s.slots[1]=[{id:'olho-10',origin:0}];s.slots[2]=[{id:'osso-a',declared:2,origin:0}];
  b.slots[0]=[{id:'olho-10',origin:1},{id:'dente-3',origin:1},{id:'osso-9',origin:1}];
  s.coins=0;s.hand=['olho-5','osso-2'];assert.equal(state().eight.canDraw,false);
  assert.throws(()=>play('draw'));play('stop');assert.equal(room.eight.result.both,true);
  assert.deepEqual(room.eight.result.paid,[2,2]);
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

test('Oito · revanche exige novo sorteio e naipes exclusivos',()=>{
  const {room}=setup(),[a,b]=room.players;
  room.phase='finished';
  act(room,a,{action:'reset'});
  assert.equal(view(room,b).eightLobby.first,undefined);
  assert.throws(()=>act(room,a,{action:'start'}));
  assert.throws(()=>act(room,b,{action:'eight-toss'}));
  act(room,a,{action:'eight-toss'});
  assert.throws(()=>act(room,a,{action:'eight-toss'}));
  const first=view(room,b).eightLobby.first;
  act(room,room.players[first],{action:'eight-pick',suit:'olho'});
  assert.throws(()=>act(room,room.players[1-first],{action:'eight-pick',suit:'olho'}));
});
test('Oito · Cadeado em reta livre, figuras, Osso e Sangue',()=>{
  for(const [id,n] of [['olho-9',7],['olho-a',11],['olho-k',10],['osso-9',9],['sangue-10',7]]){
    const {state,place,answer}=setup();
    place('cadeado-7');answer(true);
    assert.deepEqual(state().eight.seats[1].locks,[0]);
    place(id);
    if(id==='sangue-10'){
      assert.deepEqual(state(1).eight.effect.values,[7,5]);
      assert.throws(()=>answer(10));answer(7);
    }
    assert.equal(state().eight.seats[1].total,n);
  }
});
test('Oito · Cadeado prévio impede ultrapassar 7, posterior preserva a fusão',()=>{
  const {b,place,answer,play,state}=setup();
  place('cadeado-8');answer(true);place('dente-3');play('stop');
  b.deck.push('dente-5');play('draw');
  assert.throws(()=>play('play',{slot:0,card:'dente-5'}));
  b.deck.push('dente-4');play('draw');play('play',{slot:0,card:'dente-4'});
  assert.equal(state().eight.seats[1].total,7);
  const t=setup();
  t.b.slots[0]=[{origin:1,id:'dente-2',parts:[{id:'olho-8',origin:1}]}];
  t.place('cadeado-7');t.answer(true);assert.equal(t.state().eight.seats[1].total,10);
});
test('Oito · Pêndulo com duas na mão exige jogar, recusa preserva ordem, reembaralhamento devolve ao fundo',()=>{
  for(const skip of [true,false]){
    const {b,place,answer,play,room}=setup();
    b.hand=['faca-9','faca-10'];b.deck=[];b.discard=['olho-2','olho-7'];
    b.slots[0]=[{id:'olho-8',origin:1}];
    place('pendulo-10');answer(true);
    const top=room.eight.effect.cards.slice();
    if(skip){
      answer(null);assert.deepEqual(b.deck,top.reverse());assert.equal(room.eight.turn,0);
    }else{
      answer(0,{destination:'deck'});
      assert.equal(b.hand.length,3);
      for(const action of ['pass','draw','stop'])assert.throws(()=>play(action));
      play('play',{card:'faca-9',slot:1});
    }
    play('stop');play('stop');
    assert.equal(b.deck[0],'olho-8');
  }
});
test('Oito · Cova opcional, Vigia não reembaralha, corte de Ás flexível',()=>{
  const t=setup();
  t.s.discard=['faca-3'];t.s.deck=['olho-5'];t.place('olho-2');
  assert.deepEqual(t.state().eight.effect.cards,['olho-5']);
  t.answer(null,{top:[0],bottom:[]});t.play('stop');t.place('cova-3',1);
  t.answer(null);assert.deepEqual(t.s.discard,['faca-3']);
  const u=setup();u.place('olho-a');u.place('faca-6');u.answer(true);
  assert.equal(u.state().eight.seats[0].total,6);
  u.place('olho-10',1);u.play('stop');u.place('olho-8',2);
  assert.equal(u.state().eight.seats[0].total,19);
});
test('Oito · aposta mínima transfere as duas moedas',()=>{
  const {room,s,b,play,place}=setup();
  play('stop');play('stop');b.coins=1;
  act(room,room.players[0],{action:'next',number:1,rev:room.eight.rev});
  place('olho-9');play('stop');play('stop');
  assert.equal(s.coins,16);assert.equal(b.coins,0);
  assert.equal(room.eight.result.burned,0);
});
