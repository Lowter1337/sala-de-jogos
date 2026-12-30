import {test} from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
import {act,view,addPlayer,publicRoomSummary} from './game.mjs';
import {createRoomStore} from './room-store.mjs';
import {onlineBots} from './sete-online-bots.mjs';

function lobby(){
  const room={game:'sete-encantos',phase:'lobby',publicRoom:true,code:'ONLINE',players:[],used:new Set()};
  const host=addPlayer(room,'Ana');
  const play=(action,data={},player=host)=>act(room,player,{action,...data});
  return {room,host,play};
}
test('Online · só o anfitrião gerencia bots e a vaga volta ao catálogo',()=>{
  const {room,host,play}=lobby(),friend=addPlayer(room,'Bot Jaci');
  assert.throws(()=>play('bot-add',{},friend));
  assert.throws(()=>play('bot-add',{difficulty:'expert'}));
  play('bot-add',{difficulty:'easy'});play('bot-add',{difficulty:'hard'});
  const bot=room.players[2],target=bot.id;
  assert.notEqual(bot.name,friend.name);
  assert.equal(publicRoomSummary(room),null);
  assert.throws(()=>play('bot-add'));
  assert.throws(()=>play('bot-remove',{target:friend.id}));
  assert.throws(()=>play('bot-level',{target,difficulty:'hard'},friend));
  assert.throws(()=>play('bot-remove',{target},friend));
  assert.throws(()=>play('pick',{pawn:0,home:1,starter:7},bot));
  play('bot-level',{target,difficulty:'normal'});
  assert.equal(view(room,friend).players[2].difficulty,'normal');
  assert.ok(view(room,friend).players.every(p=>!p.token));
  play('quests',{enabled:true});
  play('pick',{pawn:1,starter:2,home:1});
  play('pick',{pawn:3,starter:4,home:2},friend);
  assert.equal(view(room,host).players[2].questReady,true);
  play('bot-remove',{target});
  assert.equal(room.questChoice[target],undefined);
  assert.equal(room.questDraw[target],undefined);
  assert.equal(room.setePicks[target],undefined);
  assert.equal(publicRoomSummary(room).players,3);
});
function start(mapId,hostFirst=false){
  const {room,host,play}=lobby();
  play('map',{mapId});
  play('pick',{pawn:0,home:2,starter:7});
  for(const difficulty of ['easy','normal','hard'])play('bot-add',{difficulty});
  // Keep the turn initialized by the D12 roll. Swap only the two seats'
  // identities in the fixture so the intended controller gets that turn.
  play('start');
  const g=room.seven,first=g.seats[g.index];
  if((first.id===host.id)!==hostFirst){
    const other=g.seats.find(q=>(q.id===host.id)===hostFirst);
    [first.id,other.id]=[other.id,first.id];
    [first.name,other.name]=[other.name,first.name];
  }
  assert.throws(()=>play('bot-remove',{target:room.players[1].id}));
  return {room,host};
}
async function run(room,done){
  const rooms=await createRoomStore();
  await rooms.create(room);
  let writes=0;
  const worker={rooms,delay:1,invalidate(){writes++}};
  const schedule=onlineBots(worker);
  // Duplicate polls, plus a second worker resuming the same saved revision.
  schedule(room);schedule(room);onlineBots(worker)(room);
  for(let n=0;n<350;n++){
    await wait(12);
    const current=(await rooms.get(room.code)).room;
    if(done(current)){
      await wait(15);
      assert.equal((await rooms.get(room.code)).room.seven.serial,current.seven.serial);
      return {current,writes};
    }
  }
  assert.fail('O bot não devolveu a vez.');
}
for(const mapId of ['mata','lua','sertao']){
  test('Online · retomada e concorrência em '+mapId,async()=>{
    const {room,host}=start(mapId),g=room.seven;
    const p=g.seats[g.index];
    p.hand=['IN-03'];p.mv=0;p.pos=1;p.pc=0;p.item=0;p.pe=0;
    assert.equal(view(room,host).seats[g.index].hand,undefined);
    const {current}=await run(room,r=>r.seven.seats[r.seven.index].id===host.id);
    assert.deepEqual(current.seven.seats.find(q=>q.id===p.id).delivered,[0]);
  });
}
test('Online · duelo resolve uma vez e espera a próxima decisão humana',async()=>{
  const {room,host}=start('mata',true),g=room.seven;
  const p=g.seats[g.index],q=g.seats.find(s=>s.id!==host.id);
  p.pos=q.pos=3;p.pc=2;p.team=[{id:7,hp:20}];q.team=[{id:7,hp:20}];
  act(room,host,{action:'challenge',target:q.id,turn:g.turn,serial:g.serial});
  act(room,host,{action:'fight',choice:'hit',turn:g.turn,serial:g.serial,n:g.fight.n,step:'fight'});
  const {current,writes}=await run(room,r=>!!r.seven.exchange);
  assert.equal(writes,1);
  assert.equal(current.seven.serial,g.serial+1);
  assert.equal(view(current,current.players[0]).fight.chosen,false);
});

test('Online · sorteios independentes, privados e mantidos na retomada',()=>{
  const {room,host,play}=lobby(),friend=addPlayer(room,'Bia');
  play('bot-add',{difficulty:'hard',personality:'random'});
  play('bot-add',{difficulty:'random',personality:'hunter'});
  const [,,a,b]=room.players;
  assert.throws(()=>play('bot-style',{target:a.id,personality:'explorer'},friend));
  assert.throws(()=>play('bot-style',{target:a.id,personality:'invalid'}));
  play('bot-style',{target:b.id,personality:'strategist'});
  assert.equal(b.difficulty,'random');
  play('pick',{pawn:1,starter:2,home:1});
  play('pick',{pawn:3,starter:4,home:2},friend);
  play('start');
  assert.throws(()=>play('bot-style',{target:a.id,personality:'explorer'}));
  assert.ok(['hunter','explorer','collector','strategist','adventurer'].includes(a.rolledStyle));
  assert.ok(['easy','normal','hard'].includes(b.rolledLevel));
  const saved=structuredClone(room);
  for(const viewer of saved.players.slice(0,2)){
    const [,,x,y]=view(saved,viewer).players;
    assert.equal(x.personality,'random');
    assert.equal(x.rolledStyle,undefined);
    assert.equal(x.difficulty,'hard');
    assert.equal(y.difficulty,b.rolledLevel);
    assert.equal(y.personality,'strategist');
  }
  room.phase='finished';
  assert.equal(view(room,host).players[2].personality,a.rolledStyle);
  play('reset');
  assert.equal(a.rolledStyle,undefined);
  assert.equal(b.rolledLevel,undefined);
  assert.equal(b.difficulty,'random');
  assert.equal(a.personality,'random');
});
