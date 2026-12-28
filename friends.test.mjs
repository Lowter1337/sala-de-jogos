import test from 'node:test';
import assert from 'node:assert/strict';
import {createFriends} from './friends.mjs';

function setup(){
  let time=1000;
  const room={game:'nota-secreta',code:'ABCDE2',publicRoom:false,phase:'lobby',players:[{id:'abc',token:'seat-key'}]};
  const service=createFriends({
    rooms:{get:async code=>code===room.code?{room}:undefined},now:()=>time,
    async join(code,game,name,validate){
      validate(room);
      const player={id:'guest',name};
      room.players.push(player);
      return {room,player};
    }
  });
  const client=k=>(op,data={})=>service.handle({op,...data},k.repeat(64));
  const a=client('a'),b=client('b'),c=client('c');
  const connect=async()=>{
    const x=(await a('register',{name:'Lua'})).me.id;
    const y=(await b('register',{name:'Lua'})).me.id;
    await c('register',{name:'Terceiro'});
    await a('request',{other:y});
    await b('approve',{other:x});
    return {x,y,invite:()=>a('invite',{other:y,token:'seat-key',code:room.code})};
  };
  return {a,b,c,room,connect,advance:n=>{time+=n}};
}
test('consent required, duplicate nicknames supported, credentials not disclosed',async()=>{
  const {a,b}=setup();
  const x=(await a('register',{name:'Sol'})).me.id;
  const y=(await b('register',{name:'Sol'})).me.id;
  assert.notEqual(x,y);
  await assert.rejects(a('request',{other:x}));
  await a('request',{other:y});
  await assert.rejects(a('approve',{other:y}));
  await assert.rejects(a('invite',{other:y,code:'ABCDE2',token:'seat-key'}));
  const state=await b('sync');
  assert.deepEqual(state.incoming,[{id:x,name:'Sol'}]);
  assert.deepEqual(state.friends,[]);
  await b('remove',{other:x});
  assert.equal((await a('sync')).outgoing.length,0);
});
test('only accepted friends can see presence and removal revokes outstanding invitations',async()=>{
  const {a,b,c,advance,connect}=setup();
  const {y,invite}=await connect();
  assert((await a('sync')).friends[0].online);
  assert.deepEqual((await c('sync')).friends,[]);
  advance(45000);
  assert.equal((await a('sync')).friends[0].online,false);
  await assert.rejects(invite());
  await b('sync');
  await invite();
  await a('remove',{other:y});
  assert.deepEqual((await b('sync')).received,[]);
  assert.deepEqual((await b('sync')).friends,[]);
});
test('only room participants invite, private code never in pending ticket, only recipient responds once',async()=>{
  const {a,b,c,connect,room}=setup();
  const {invite,y}=await connect();
  await assert.rejects(a('invite',{other:y,token:'wrong',code:room.code}));
  await invite();
  await assert.rejects(invite());
  const state=await b('sync');
  assert(!JSON.stringify(state).includes(room.code));
  const {ticket}=state.received[0];
  await assert.rejects(c('accept',{ticket}));
  await assert.rejects(a('accept',{ticket}));
  await assert.rejects(b('cancel',{ticket}));
  const results=await Promise.allSettled([b('accept',{ticket}),b('accept',{ticket})]);
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
  assert.equal(room.players.length,2);
  await assert.rejects(invite());
});
test('expiration, cancellation and refusal do not occupy places',async()=>{
  const {a,b,connect,advance,room}=setup();
  const {invite}=await connect();
  const ticket=async()=>({ticket:(await invite()).sent[0].ticket});
  await b('decline',await ticket());
  await a('cancel',await ticket());
  const stale=await ticket();
  advance(300001);
  await assert.rejects(b('accept',stale));
  assert.equal(room.players.length,1);
  assert.deepEqual((await b('sync')).received,[]);
});
