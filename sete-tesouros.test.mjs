import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createTable,playLocal,tableView } from './public/sete/local.mjs';
import { seteData as D } from './public/sete/dados.mjs';
import { treasureView } from './public/sete/tesouros.mjs';

function play(t,action,data={}){
  const g=t.room.seven;
  return playLocal(t,{action,turn:g?.turn,serial:g?.serial,...data});
}
function open(n,blocked=false){
  let t=play(createTable(['Ana','Bia']),'map',{mapId:'mata'});
  for(let i=0;i<2;i++){
    t=play(t,'seat',{target:t.room.players[i].id});
    t=play(t,'pick',{pawn:i,starter:[7,4][i],home:2});
  }
  t=play(t,'start');
  const g=t.room.seven,p=g.seats[g.index];
  const to=Number(Object.keys(g.loot).find(k=>!!g.pactAt[k]===(n>=6)));
  p.pos=to;p.pc=9;p.team[0].hp=1;
  if(blocked)p.relics.push('RJ-06');
  if(n>=6)g.pactAt[to]='RJ-01';
  g.loot[to]=[99,n];
  return play(t,'open',{to});
}
function render(s){
  return treasureView(s.treasures,0,{esc:String,image:k=>k,pact:k=>D.pacts.find(x=>x[0]===k),
    act:k=>'button-'+k,C:D.creatures,cards:D.cards,canChoose:!!s.pact});
}
for(let n=0;n<12;n++)test('Tesouro privado e ilustração · '+n,()=>{
  const t=open(n),s=tableView(t),[drop]=s.treasures;
  assert.equal(drop.n,n);
  assert.equal(s.phase,'expedition');
  assert.equal(s.treasures.length,1);
  const other=t.room.players.find(x=>x.id!==s.me);
  assert.deepEqual(tableView({...t,who:other.id}).treasures,[]);
  const html=render(s);
  assert.match(html,n<6?/Baú pequeno/:/Jarro do Saci/);
  const images=html.match(/tesouro-[A-Z]+-\d+/g);
  assert.equal(images.length,n<6?1:2);
  for(const art of images)assert.ok(existsSync('public/sete/'+art+'.webp'));
  if(n%6===4)assert.ok(drop.healing[0].hp>0);
  if(n%6===5)assert.equal(drop.actions.length,n===5?1:2);
  if(n>=6){
    assert.match(html,/button-pact/);
    const accept=n%2===0;
    const after=tableView(play(t,accept?'pact':'decline'));
    assert.equal(after.treasures[0].accepted,accept);
    assert.doesNotMatch(render(after),/button-pact/);
  }
});
test('Moeda do Avesso mostra ganho real',()=>{
  assert.match(render(tableView(open(0,true))),/0 de ouro/);
});
import {assets} from './assets.mjs';
import {readdirSync} from 'node:fs';
test('Servidor publica o módulo e as artes de tesouro',()=>{
  for(const file of readdirSync('public/sete').filter(f=>f.startsWith('tesouro'))){
    assert.ok(assets.some(([url,path,mime])=>url==='/sete/'+file&&path==='sete/'+file&&
      mime===(file.endsWith('.mjs')?'text/javascript':'image/webp')),file);
  }
});
