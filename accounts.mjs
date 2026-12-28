import {createHash, randomBytes, scrypt, timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {requireGame} from './game.mjs';

const derive=promisify(scrypt);
const hex=n=>randomBytes(n).toString('hex');
const digest=value=>createHash('sha256').update(value).digest('hex');
const lifetime=30*86400000;
const validSecret=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);

export function createAccounts(db,now=Date.now){
  const accounts=new Map(),names=new Map(),sessions=new Map(),limits=new Map();
  const generations=new Map();
  let running=0;
  async function load(){
    if(!db)return;
    await db.query(`CREATE TABLE IF NOT EXISTS sala_accounts (
      profile text PRIMARY KEY REFERENCES sala_friend_profiles(id),
      username text UNIQUE NOT NULL, salt text NOT NULL, verifier text NOT NULL,
      recovery text NOT NULL, generation integer NOT NULL DEFAULT 1)`);
    await db.query(`CREATE TABLE IF NOT EXISTS sala_account_sessions (
      fingerprint text PRIMARY KEY, profile text NOT NULL REFERENCES sala_accounts(profile),
      generation integer NOT NULL, expires bigint NOT NULL)`);
    const rows=await db.query('SELECT profile,username,generation FROM sala_accounts');
    for(const a of rows.rows){generations.set(a.profile,a.generation);accounts.set(a.profile,a.username);names.set(a.username,a.profile)}
    const live=await db.query(`SELECT fingerprint,s.profile,expires FROM sala_account_sessions s
      JOIN sala_accounts a ON s.profile=a.profile AND s.generation=a.generation WHERE expires>$1`,[now()]);
    for(const s of live.rows)sessions.set(s.fingerprint,s);
    await db.query('DELETE FROM sala_account_sessions WHERE expires<=$1',[now()]);
  }
  const memory=new Map();
  function prune(){
    for(const [k,v] of limits)if(v.until<=now())limits.delete(k);
    for(const [k,v] of sessions)if(v.expires<=now())sessions.delete(k);
  }
  function resolve(token){
    if(!validSecret(token))return;
    const s=sessions.get(digest(token));
    if(s&&s.expires>now())return s.profile;
  }
  function throttle(key,limit){
    let bucket=limits.get(key);
    if(!bucket||bucket.until<=now())limits.set(key,bucket={count:0,until:now()+60000});
    requireGame(++bucket.count<=limit,'Muitas tentativas. Tente novamente em um minuto.');
  }
  async function hash(password,salt){
    requireGame(running<2,'Servidor ocupado. Tente novamente em alguns segundos.');
    running++;
    try{
      return await derive(password,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024});
    }finally{running--}
  }
  async function issue(profile,generation){
    const token=hex(32),fingerprint=digest(token),expires=now()+lifetime;
    if(db)await db.query('INSERT INTO sala_account_sessions(fingerprint,profile,generation,expires) VALUES ($1,$2,$3,$4)',[fingerprint,profile,generation,expires]);
    // A concurrent recovery may have revoked this login while scrypt was running.
    requireGame(generations.get(profile)===generation,'Senha alterada. Entre novamente.');
    sessions.set(fingerprint,{profile,expires});
    return token;
  }
  async function run(data,guest,session,address){
    const {op,password}=data;
    if(op==='logout'){
      if(validSecret(session)){
        const key=digest(session);
        if(db)await db.query('DELETE FROM sala_account_sessions WHERE fingerprint=$1',[key]);
        sessions.delete(key);
      }
      return {};
    }
    requireGame(['bind','login','recover'].includes(op),'Ação inválida.');
    const username=typeof data.username==='string'?data.username.trim().toLowerCase():'';
    requireGame(/^[a-z0-9_]{3,24}$/.test(username),'Use de 3 a 24 letras sem acento, números ou sublinhado.');
    requireGame(typeof password==='string'&&password.length>=12&&password.length<=128&&password.trim().length>=12,'Escolha uma senha de 12 a 128 caracteres.');
    throttle('ip:'+address,30);
    throttle('user:'+username,8);
    if(op==='bind'){
      requireGame(guest&&!accounts.has(guest),'Abra o perfil original para ativar o login.');
      const salt=hex(16),recovery=hex(16);
      const verifier=(await hash(password,salt)).toString('hex');
      requireGame(!names.has(username)&&!accounts.has(guest),'Usuário indisponível ou perfil já vinculado.');
      if(db){
        const r=await db.query(`INSERT INTO sala_accounts(profile,username,salt,verifier,recovery)
          VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING`,[guest,username,salt,verifier,digest(recovery)]);
        requireGame(r.rowCount===1,'Usuário indisponível ou perfil já vinculado.');
      }else memory.set(username,{profile:guest,salt,verifier,recovery:digest(recovery),generation:1});
      generations.set(guest,1);
      accounts.set(guest,username);names.set(username,guest);
      return {token:await issue(guest,1),recovery};
    }
    const row=db?(await db.query('SELECT profile,salt,verifier,recovery,generation FROM sala_accounts WHERE username=$1',[username])).rows[0]:memory.get(username);
    if(op==='login'){
      const check=await hash(password,row?.salt||hex(16));
      requireGame(row&&timingSafeEqual(check,Buffer.from(row.verifier,'hex')),'Usuário ou senha incorretos.');
      return {token:await issue(row.profile,row.generation)};
    }
    const provided=String(data.recovery||'').replace(/[\s-]/g,'').toLowerCase();
    const error='Usuário ou chave de recuperação incorretos.';
    requireGame(row&&timingSafeEqual(Buffer.from(row.recovery,'hex'),Buffer.from(digest(provided),'hex')),error);
    const recovery=hex(16),salt=hex(16),verifier=(await hash(password,salt)).toString('hex');
    if(db){
      const r=await db.query(`UPDATE sala_accounts SET salt=$1,verifier=$2,recovery=$3,generation=generation+1
        WHERE profile=$4 AND generation=$5`,[salt,verifier,digest(recovery),row.profile,row.generation]);
      requireGame(r.rowCount===1,error);
    }else{
      requireGame(memory.get(username)===row,error);
      memory.set(username,{...row,salt,verifier,recovery:digest(recovery),generation:row.generation+1});
    }
    generations.set(row.profile,row.generation+1);
    for(const [k,v] of sessions)if(v.profile===row.profile)sessions.delete(k);
    return {token:await issue(row.profile,row.generation+1),recovery};
  }
  return {load,prune,resolve,run,username:id=>accounts.get(id)};
}

export function sessionToken(req){
  return req.headers.cookie?.match(/(?:^|;\s*)sala_session=([a-f0-9]{64})(?:;|$)/)?.[1];
}
export function setSession(res,token,secure){
  res.setHeader('Set-Cookie','sala_session='+(token||'')+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+(token?lifetime/1000:0)+(secure?'; Secure':''));
}
