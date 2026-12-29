import {createAccounts} from './accounts.mjs';
import {createHash,randomBytes,randomUUID} from 'node:crypto';
import {requireGame,roomCapacity} from './game.mjs';

// Persistent profiles and mutual consent. Presence and invitations live only
// on the running game server. Never include a room credential in a directory.
export function createFriends({db,rooms,join,now=Date.now}) {
  const profiles=new Map(), keys=new Map(), pairs=new Map(), seen=new Map(), invites=new Map();
  const seats=new Map();
  const digest=secret=>createHash('sha256').update(secret).digest('hex');
  const accounts=createAccounts(db,now);
  function identify(secret,session){
    if(secret==='session')return accounts.resolve(session);
    const id=typeof secret==='string'&&keys.get(digest(secret));
    return id&&!accounts.username(id)?id:undefined;
  }
  function noteSeat(room,player,secret,session){
    if(!secret||room.practice)return;
    const id=identify(secret,session);
    if(id)seats.set(room.code+':'+id,{seat:player.id,last:now()});
  }
  function alreadyIn(room,id){
    const member=seats.get(room.code+':'+id);
    return member&&room.players.some(p=>p.id===member.seat);
  }
  let loading;
  async function load(){
    if(!db)return;
    loading??=(async()=>{
      await db.query(`CREATE TABLE IF NOT EXISTS sala_friend_profiles (
        id text PRIMARY KEY, credential text UNIQUE NOT NULL, nickname text NOT NULL
      )`);
      await db.query(`CREATE TABLE IF NOT EXISTS sala_friend_pairs (
        pair text PRIMARY KEY, sender text NOT NULL, recipient text NOT NULL, accepted boolean NOT NULL
      )`);
      await accounts.load();
      const people=await db.query('SELECT id,credential,nickname FROM sala_friend_profiles');
      const links=await db.query('SELECT pair,sender,recipient,accepted FROM sala_friend_pairs');
      for(const row of people.rows){
        profiles.set(row.id,row.nickname);
        keys.set(row.credential,row.id);
      }
      for(const row of links.rows)pairs.set(row.pair,row);
    })().catch(err=>{loading=undefined;throw err});
    await loading;
  }
  const pairKey=(a,b)=>[a,b].sort().join(':');
  const online=id=>seen.has(id)&&now()-seen.get(id)<45000;
  const person=id=>({id,name:profiles.get(id)});
  function prune(){
    accounts.prune();
    for(const [id,i] of invites)if(i.until<=now())invites.delete(id);
    for(const [id,s] of seats)if(now()-s.last>86400000)seats.delete(id);
    for(const id of seen.keys())if(!online(id))seen.delete(id);
  }
  function snapshot(id){
    const friends=[],incoming=[],outgoing=[],received=[],sent=[];
    for(const p of pairs.values()){
      if(p.sender!==id&&p.recipient!==id)continue;
      const other=p.sender===id?p.recipient:p.sender;
      if(p.accepted)friends.push({...person(other),online:online(other)});
      else (p.sender===id?outgoing:incoming).push(person(other));
    }
    for(const i of invites.values()){
      if(i.until<=now())continue;
      const info={ticket:i.ticket,game:i.game,until:i.until};
      if(i.to===id)received.push({...info,from:person(i.from)});
      if(i.from===id)sent.push({...info,to:i.to,code:i.code});
    }
    return {me:{...person(id),username:accounts.username(id)},friends,incoming,outgoing,received,sent};
  }
  async function change(data,secret,session){
    const {op}=data;
    let id=identify(secret,session);
    if(op==='register')requireGame(secret!=='session'&&!accounts.username(keys.get(digest(secret))),'Esse perfil já tem login. Entre com sua senha.');
    if(!id&&op==='register'){
      const credential=digest(secret);
      const name=typeof data.name==='string'?data.name.trim():'';
      requireGame(name&&name.length<=24,'Digite um apelido de até 24 caracteres.');
      id=randomBytes(5).toString('hex').toUpperCase();
      if(db)await db.query('INSERT INTO sala_friend_profiles (id,credential,nickname) VALUES ($1,$2,$3)',[id,credential,name]);
      profiles.set(id,name);keys.set(credential,id);
    }
    requireGame(id,'Perfil indisponível. Abra Amigos novamente.');
    seen.set(id,now());
    if(op==='register'||op==='sync')return snapshot(id);
    prune();
    if(['accept','decline','cancel'].includes(op)){
      const i=invites.get(data.ticket);
      requireGame(i && (op==='cancel'?i.from:i.to)===id,'Convite expirado ou indisponível.');
      if(op!=='accept'){invites.delete(i.ticket);return snapshot(id)}
      requireGame(pairs.get(pairKey(id,i.from))?.accepted,'Amizade indisponível.');
      const name=typeof data.name==='string'?data.name.trim():profiles.get(id);
      requireGame(name&&name.length<=24,'Use um apelido de até 24 caracteres.');
      const result=await join(i.code,i.game,name,room=>{
        requireGame(!alreadyIn(room,id),'Você já está nessa sala.');
        requireGame(i.until>now()&&room.players.some(p=>p.id===i.seat),'Convite expirado.');
      });
      seats.set(i.code+':'+id,{seat:result.player.id,last:now()});
      for(const [key,v] of invites)if(v.to===id&&v.code===i.code)invites.delete(key);
      return {joined:result};
    }
    const other=String(data.other||'').trim().toUpperCase();
    requireGame(other!==id&&profiles.has(other),'Confira o código de amizade de outra pessoa.');
    const key=pairKey(id,other),old=pairs.get(key);
    if(op==='invite'){
      requireGame(old?.accepted,'Aceite a amizade antes de convidar.');
      requireGame(online(other),'Esse amigo está offline.');
      const room=(await rooms.get(data.code))?.room;
      const seat=room?.players.find(p=>p.token===data.token);
      requireGame(seat&&!room.practice&&room.phase==='lobby','Entre na sala de espera para convidar.');
      requireGame(!alreadyIn(room,other),'Esse amigo já está na sala.');
      requireGame(room.players.length<roomCapacity(room),'Sala cheia.');
      requireGame(![...invites.values()].some(i=>i.to===other&&i.code===room.code),'Já existe um convite para essa sala.');
      const ticket=randomUUID();
      invites.set(ticket,{ticket,from:id,to:other,game:room.game,seat:seat.id,code:room.code,until:now()+300000});
    }else if(op==='request'){
      requireGame(!old,'Já existe uma amizade ou um pedido entre vocês.');
      const pending=[...pairs.values()].filter(p=>p.sender===id&&!p.accepted);
      requireGame(pending.length<30,'Você já tem 30 pedidos pendentes.');
      if(db)await db.query('INSERT INTO sala_friend_pairs (pair,sender,recipient,accepted) VALUES ($1,$2,$3,false)',[key,id,other]);
      pairs.set(key,{sender:id,recipient:other,accepted:false});
    }else if(op==='approve'){
      requireGame(old&&!old.accepted&&old.recipient===id,'Pedido indisponível.');
      if(db)await db.query('UPDATE sala_friend_pairs SET accepted=true WHERE pair=$1',[key]);
      old.accepted=true;
    }else{
      requireGame(op==='remove'&&old,'Pedido indisponível.');
      if(db)await db.query('DELETE FROM sala_friend_pairs WHERE pair=$1',[key]);
      pairs.delete(key);
      for(const [ticket,i] of invites)if(pairKey(i.from,i.to)===key)invites.delete(ticket);
    }
    return snapshot(id);
  }
  // Serialize writes to prevent double acceptance. Routine heartbeats never queue.
  let writes=Promise.resolve();
  async function handle(data,secret,session){
    requireGame(secret==='session'||(typeof secret==='string'&&/^[a-f0-9]{64}$/.test(secret)),'Perfil inválido.');
    await load();
    if(data.op==='sync')return change(data,secret,session);
    const task=writes.then(()=>change(data,secret,session));
    writes=task.catch(()=>{});
    return task;
  }
  async function account(data,secret,session,address){
    await load();
    return accounts.run(data,identify(secret),session,address);
  }
  async function profile(secret,session){
    if(!secret)return;
    await load();
    return identify(secret,session);
  }
  return {handle,prune,noteSeat,account,profile};
}
