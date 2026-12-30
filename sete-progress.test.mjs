import test from 'node:test';
import assert from 'node:assert/strict';
import {createJournal,progress} from './bestiario-sete.mjs';
import {finishRecords} from './public/sete/progresso.mjs';
import {createTable,playLocal,saveLocal,readLocal,localBook,tableView} from './public/sete/local.mjs';

test('Jornada · vitórias nos três mapas somam XP sem inflar a coleção',async()=>{
  const journal=createJournal(),rows=[{profile:'a',form:7,kind:'starter'}];
  for(const mapId of ['mata','lua','sertao']){
    finishRecords({mapId,seats:[{id:'a',delivered:[0],mission:{done:true}},{id:'b',delivered:[]}],winners:['a']},
      (profile,form,kind)=>rows.push({profile,form,kind}));
  }
  await (await journal.writer(rows))();
  const a=await journal.equip('a','three'),b=await journal.read('b');
  assert.equal(a.xp,175);
  assert.deepEqual(a.entries,{7:{starter:1}});
  assert.equal(a.career.wins,3);
  assert.equal(a.career.quests,3);
  assert.equal(a.style.key,'three');
  assert.deepEqual(a,await journal.read('a'));
  assert.equal(b.xp,60);
  assert.deepEqual(b.entries,{});
  await assert.rejects(journal.equip('b','three'));
});
test('Jornada · empate não conta como vitória, patente não concede poder',()=>{
  const a=progress({'-2':{games:15,wins:2,draws:1,deliveries:10}});
  assert.equal(a.xp,400);
  assert.equal(a.level,5);
  assert.equal(a.rank,'Desbravador');
  assert.equal(a.rewards.find(r=>r.key==='travel-lua').earned,false);
  assert.equal(a.rewards.find(r=>r.key==='rank-5').earned,true);
});
test('Jornada local · concluir, retomar e trocar de mesa preserva os perfis por nome',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),store=new Map();
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
  t.after(()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage});
  let table=createTable(['Lia','Bia']);
  saveLocal(table);
  for(const move of [{action:'pick',pawn:0,home:1,starter:7},{action:'seat',target:'local-1'},
    {action:'pick',pawn:1,home:2,starter:4},{action:'start'}])table=playLocal(table,move);
  const g=table.room.seven,p=g.seats[g.index];
  p.item=0;p.pc=4;p.delivered=[1,2];
  table=playLocal(table,{action:'deliver',turn:g.turn,serial:g.serial});
  assert.equal(table.room.phase,'finished');
  assert.deepEqual(tableView(table).seats.find(q=>q.id===p.id).journeyXP,{games:20,wins:20,deliveries:15});
  saveLocal(table);
  const resume=readLocal(),winner=localBook(resume,p.id,'trilha');
  assert.equal(winner.career.wins,1);
  assert.equal(winner.career.deliveries,3);
  assert.equal(winner.career.games,1);
  assert.throws(()=>saveLocal(table));
  const next=createTable(['BIA','lia']);
  saveLocal(next);
  const id=p.id==='local-1'?'local-0':'local-1';
  assert.equal(localBook(readLocal(),id).style.key,'trilha');
  assert.equal(localBook(next,id).xp,winner.xp);
  assert.equal(tableView(next).profiles,undefined);
});
test('Jornada local · bots não geram perfis humanos',()=>{
  let t=createTable(['Lia','Bot'],[false,true]);
  t=playLocal(t,{action:'pick',pawn:0,home:1,starter:7});
  t=playLocal(t,{action:'start'});
  assert.deepEqual(Object.keys(t.profiles),['player:lia']);
  assert.throws(()=>localBook(t,'local-1'));
});

test('Loja · saldo, concorrência, validação e titularidade no servidor',async()=>{
  const j=createJournal();
  const pay=await j.writer([{profile:'a',form:-1,kind:'games'}]);
  await pay();
  assert.equal((await j.read('a')).shop.balance,30);
  await assert.rejects(j.shop(null,'buy','cipo'));
  await assert.rejects(j.shop('a','wear','cipo'));
  await assert.rejects(j.shop('a','buy','inexistente'));
  await assert.rejects(j.shop('a','buy','coroa'));
  const buys=await Promise.allSettled(['cipo','floresta'].map(id=>j.shop('a','buy',id)));
  assert.equal(buys.filter(r=>r.status==='fulfilled').length,1);
  const {shop}=await j.read('a');
  assert.equal(shop.balance,0);
  assert.equal(shop.owned.length,1);
  const id=shop.owned[0];
  assert.deepEqual((await j.shop('a','remove',id)).shop.equipped,{});
  await pay();
  await assert.rejects(j.shop('a','buy',id));
  assert.equal((await j.shop('a','wear',id)).shop.balance,30);
  await assert.rejects(j.shop('b','wear',id));
  assert.equal((await j.read('b')).shop.balance,0);
});
test('Loja local · perfis separados, compras permanentes e uma peça por categoria',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),store=new Map();
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
  t.after(()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage});
  const table=createTable(['Lia','Bia']);
  table.profiles={'player:lia':{records:{'-1':{games:5,wins:1,draws:1}}}};
  saveLocal(table);
  const shop=(item,op='buy')=>localBook(table,'local-0',item,op).shop;
  assert.equal(shop('cipo').balance,140);
  assert.equal(shop('coral').balance,95);
  assert.equal(shop('ondas').balance,35);
  assert.equal(shop('floresta').balance,5);
  assert.throws(()=>shop('coral'));
  assert.equal(shop('cipo','wear').balance,5);
  assert.equal(localBook(readLocal(),'local-1').shop.owned.length,0);
  const next=createTable(['Bia','Lia']);saveLocal(next);
  assert.deepEqual(localBook(next,'local-1').shop.equipped,{frame:'cipo',trail:'ondas',banner:'floresta'});
});

test('Loja · peão e base são independentes, preservam o lugar e podem ser retirados',async()=>{
  const journal=createJournal();
  const rows=Array.from({length:12},()=>({profile:'a',form:-2,kind:'games'}));
  await (await journal.writer(rows))();
  const initial=await journal.read('a');
  await journal.shop('a','buy','cuca');
  await journal.shop('a','buy','vitoria');
  const equipped=await journal.shop('a','buy','bumba');
  assert.equal(equipped.shop.balance,0);
  assert.deepEqual(equipped.shop.equipped,{figure:'bumba',base:'vitoria'});
  assert.equal(equipped.xp,initial.xp);
  assert.deepEqual((await journal.shop('a','remove','bumba')).shop.equipped,{base:'vitoria'});
  const restored=await journal.shop('a','wear','cuca');
  assert.equal(restored.shop.balance,0);
  assert.deepEqual(restored.shop.equipped,{figure:'cuca',base:'vitoria'});
  const table=createTable(['Lia','Maria']);
  table.profiles={'player:lia':{records:{},inventory:{slots:restored.shop.equipped,paid:{cuca:165,vitoria:45}}}};
  const view=tableView(playLocal(table,{action:'pick',pawn:3,home:1,starter:7}));
  assert.equal(view.players[0].pawn,3);
  assert.deepEqual(view.players[0].cosmetics,restored.shop.equipped);
});
