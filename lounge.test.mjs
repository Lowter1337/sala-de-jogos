import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createPresence } from './presence.mjs';
import { byteRange } from './static-http.mjs';
import { assets } from './assets.mjs';

test('presence expires, never lists private seats or practice, and only identifies consenting guests', () => {
  const {seen,directory}=createPresence(45000);
  const a={name:'Lia',id:'id1',token:'secret',role:'x'},b={name:'Lu',id:'id2',token:'secret2'};
  const room={code:'ABC123',publicRoom:true,game:'cidade-dorme',phase:'lobby',players:[a,b]};
  const open=[{code:room.code,game:room.game}];
  seen({...room,practice:true},a,{listed:true},0);
  assert.equal(directory(open,0).count,0);
  seen(room,a,{},100);
  assert.deepEqual(seen(room,b,{},300),['id1','id2']);
  assert.deepEqual(directory(open,300),{count:2,players:[{game:room.game,name:'Lia',waiting:true,code:room.code}]});
  seen(room,b,{listed:true},500);
  assert.equal(directory(open,500).players.length,2);
  room.phase='night';
  seen(room,a,{},600);
  assert.deepEqual(directory(open,600),{count:2,players:[{name:'Lu',game:room.game,waiting:false}]});
  room.publicRoom=false;
  seen(room,a,{listed:true},800);
  assert.deepEqual(directory(open,800),{count:0,players:[]});
  room.publicRoom=true;
  seen(room,b,{visible:false},45000);
  assert.equal(directory([],45500).count,1);
  assert.equal(directory([],45800).count,0);
});

test('range accepts suffixes and clamps the end, rejects malformed or unsatisfiable media requests',()=>{
  assert.deepEqual(byteRange('bytes=-4',10),{start:6,end:9});
  assert.deepEqual(byteRange('bytes=4-15',10),{start:4,end:9});
  assert.deepEqual(byteRange('bytes=8-',10),{start:8,end:9});
  for(const range of ['bytes=10-','bytes=3-2','bytes=-0','bytes=-','bytes=0-1,5-6','aaa'])assert.equal(byteRange(range,10),null);
});

test('catalog contains one reachable game path and a cover for every entry',async()=>{
  const html=await readFile('public/catalogo.html','utf8');
  const paths=new Set(assets.map(([path])=>path));
  const games=[...html.matchAll(/data-game-card="(.*?)">\s*<img class="game-cover" src="(.*?)"/g)];
  assert.equal(games.length,23);
  assert.equal(new Set(games.map(m=>m[1])).size,23);
  for(const [,key,src] of games){
    assert(paths.has('/'+key),key);
    assert(paths.has(src),src);
  }
});

test('real HTTP transport, media, privacy, and per-player polling', {timeout:20000},async t=>{
  const proc=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0',DATABASE_URL:''},stdio:['ignore','pipe','inherit']});
  t.after(()=>proc.kill());
  const [line]=await once(proc.stdout,'data');
  const root='http://127.0.0.1:'+String(line).trim().split(':').at(-1);
  const get=(path,headers={})=>fetch(root+path,{headers});
  const post=async(path,data,headers={})=>{
    const res=await fetch(root+'/api/'+path,{method:'POST',headers,body:JSON.stringify(data)});
    const json=await res.json();assert.equal(res.status,200,JSON.stringify(json.error));return json;
  };
  const css=await get('/clube.css',{'Accept-Encoding':'br, gzip;q=0.5'});
  assert.equal(css.headers.get('content-encoding'),'br');
  assert.match(await css.text(),/catalog-hero/);
  const app=await get('/app.js',{'Accept-Encoding':'gzip'});
  assert.equal(app.headers.get('content-encoding'),'gzip');
  assert.match(await app.text(),/salaLive/);
  const tag=app.headers.get('etag');
  assert.equal((await get('/app.js',{'If-None-Match':tag,'Accept-Encoding':'gzip'})).status,304);
  const mp3=await get('/sete/duelo.mp3',{Range:'bytes=4-15'});
  assert.equal(mp3.status,206);
  assert.equal((await mp3.arrayBuffer()).byteLength,12);
  assert.equal((await get('/sete/duelo.mp3',{Range:'bytes=-0'})).status,416);
  const head=await fetch(root+'/midia/jogos/mesa-sala.webp',{method:'HEAD'});
  assert.equal(head.status,200);assert.equal((await head.text()).length,0);
  const game='nota-secreta';
  const first=await post('create',{name:'Ana',publicRoom:true,game});
  const code=first.state.code;
  const auth={'x-room':code,'x-player':first.token};
  assert.equal((await get('/api/state',{...auth,'x-player':'wrong'})).status,401);
  const one=await get('/api/state',auth);
  const headers={...auth,'x-sala-view':one.headers.get('x-sala-view')};
  assert.equal((await get('/api/state',headers)).status,204);
  const second=await post('join',{name:'Vic',game,code});
  const changed=await get('/api/state',headers);
  assert.equal(changed.status,200);
  assert.equal(changed.headers.get('x-sala-present').split(',').length,2);
  const again={...auth,'x-sala-view':changed.headers.get('x-sala-view')};
  const other=await get('/api/state',{...again,'x-player':second.token,'x-sala-list':'yes'});
  assert.equal(other.status,200);
  assert.equal((await other.json()).me,second.state.me);
  const online=async()=> (await (await get('/api/rooms')).json()).online;
  assert.equal((await online()).players.length,2);
  await post('action',{action:'visibility',publicRoom:false},auth);
  assert.deepEqual(await online(),{count:0,players:[]});
});
