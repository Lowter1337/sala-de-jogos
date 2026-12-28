import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,randomBytes} from 'node:crypto';
import {createFriends} from './friends.mjs';
import {sessionToken,setSession} from './accounts.mjs';

test('vincular preserva amizades, desativa acesso antigo e permite duas sessões independentes',async()=>{
  let time=1;
  const f=createFriends({now:()=>time});
  const old=randomBytes(32).toString('hex'),other=randomBytes(32).toString('hex');
  const a=await f.handle({op:'register',name:'Sol'},old);
  const b=await f.handle({op:'register',name:'Lua'},other);
  await f.handle({op:'request',other:b.me.id},old);
  await f.handle({op:'approve',other:a.me.id},other);
  const info={username:'Conta_1',password:randomUUID()};
  const sync=token=>f.handle({op:'sync'},'session',token);
  const first=await f.account({op:'bind',...info},old);
  await assert.rejects(f.handle({op:'sync'},old));
  await assert.rejects(f.handle({op:'register',name:'Teste'},old));
  await assert.rejects(f.account({op:'bind',...info},other));
  await assert.rejects(f.account({op:'login',...info,password:randomUUID()}));
  const second=await f.account({op:'login',...info,username:'conta_1'});
  assert.notEqual(first.token,second.token);
  assert.deepEqual(await sync(first.token),await sync(second.token));
  assert.equal((await sync(second.token)).me.id,a.me.id);
  assert.equal((await sync(second.token)).friends[0].id,b.me.id);
  assert(!JSON.stringify(await f.handle({op:'sync'},other)).includes('conta_1'));
  await f.account({op:'logout'},null,first.token);
  await assert.rejects(sync(first.token));
  await sync(second.token);
  time+=31*86400000;
  await assert.rejects(sync(second.token));
  await sync((await f.account({op:'login',...info})).token);
});

test('recuperação encerra sessões, troca senha e invalida a chave usada',async()=>{
  const f=createFriends({});
  const old=randomBytes(32).toString('hex');
  const {me}=await f.handle({op:'register',name:'Sol'},old);
  const info={username:'conta2',password:randomUUID()};
  const first=await f.account({op:'bind',...info},old);
  const next={op:'recover',username:info.username,password:randomUUID(),recovery:first.recovery};
  await assert.rejects(f.account({...next,recovery:me.id}));
  const updated=await f.account(next);
  assert.notEqual(updated.recovery,first.recovery);
  await assert.rejects(f.account(next));
  await assert.rejects(f.handle({op:'sync'},'session',first.token));
  await assert.rejects(f.account({op:'login',...info}));
  const login=await f.account({...next,op:'login'});
  assert.equal((await f.handle({op:'sync'},'session',login.token)).me.id,me.id);
});

test('cookie de sessão expira, é HttpOnly e exige HTTPS em produção',()=>{
  const value=randomBytes(32).toString('hex');
  let cookie;
  const response={setHeader(k,v){assert.equal(k,'Set-Cookie');cookie=v}};
  setSession(response,value,true);
  assert.match(cookie,/HttpOnly; SameSite=Strict; Max-Age=2592000; Secure/);
  assert.equal(sessionToken({headers:{cookie:'other=123; '+cookie}}),value);
  setSession(response,null,true);
  assert.match(cookie,/Max-Age=0/);
});
