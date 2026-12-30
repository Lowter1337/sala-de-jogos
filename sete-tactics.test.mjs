import test from 'node:test';
import assert from 'node:assert/strict';
import {powerOdds,knockoutOdds} from './public/sete/duelo-sete.mjs';
import {createTable,playLocal,tableView} from './public/sete/local.mjs';

function play(t,action,extra={}){
  const {turn,serial,fight}=t.room.seven;
  return playLocal(t,{action,turn,serial,n:fight?.n,step:fight?.step,...extra});
}
function setup(){
  let t=createTable(['Lucas','Bia']);
  for(const move of [{action:'pick',pawn:0,home:1,starter:7},{action:'seat',target:'local-1'},
    {action:'pick',pawn:1,home:2,starter:4},{action:'start'}])t=playLocal(t,move);
  const g=t.room.seven,a=g.seats[g.index],b=g.seats.find(q=>q!==a);
  a.pos=b.pos=3;a.pc=3;a.prep=1;a.team=[{id:7,hp:80}];b.team=[{id:4,hp:80}];
  return {t,a,b,g};
}
test('Poder considera desempates e 12 fixo apenas no primeiro lançamento',()=>{
  assert.equal(powerOdds(2,2),.5);
  assert.equal(powerOdds(3,2),78/133);
  assert.equal(powerOdds(2,2,true),11.5/12);
  assert.equal(powerOdds(0,12),0);
  assert.equal(powerOdds(12,0),1);
  assert.equal(knockoutOdds(1,1,.7,[1],[1]),.7);
  assert.equal(knockoutOdds(2,1,.5,[1],[1]),.75);
});
test('A projeção não entrega o comando pendente do rival e o histórico só registra disputas resolvidas',()=>{
  const {t,b}=setup();
  const duel=play(t,'challenge',{target:b.id});
  const plan=tableView(duel).tactics;
  assert.equal(plan.rows[0].against[0].chance,.5);
  const attack=play(structuredClone(duel),'fight',{choice:'hit'});
  const defend=play(duel,'fight',{choice:'guard'});
  assert.deepEqual(tableView(attack).tactics,tableView(defend).tactics);
  assert.deepEqual(tableView(attack).battleHistory,[]);
  const resolved=play(attack,'fight',{choice:'guard'});
  const [e]=tableView(JSON.parse(JSON.stringify(resolved))).battleHistory;
  const {own,rival}=plan.rows[0].against[1];
  assert.deepEqual(e.power,[own,rival]);
  assert.deepEqual(e.totals,e.finalDice.map((d,i)=>e.power[i].reduce((v,p)=>v+p[1],d)));
});
test('Histórico mantém apenas as dez últimas trocas',()=>{
  const {t,b}=setup();
  let game=play(t,'challenge',{target:b.id});
  for(let i=0;i<24;i++)game=play(game,'fight',{choice:'hit'});
  assert.equal(tableView(game).battleHistory.length,10);
});
test('Bônus de captura só aparecem para quem captura e não mudam a chance mítica',()=>{
  const {t,a,b,g}=setup();
  a.capture=2;a.item=3;a.weather=null;
  g.fight={a:a.id,who:a.id,step:'capture',wild:{id:24,hp:0},moves:{},fixed:{},flees:{},blessing:1,n:1};
  assert.equal(tableView({...t,who:a.id}).captureBase,4);
  assert.equal(tableView({...t,who:b.id}).captureBase,undefined);
  g.fight.wild.id=15;
  assert.equal(tableView({...t,who:a.id}).captureBase,0);
});
