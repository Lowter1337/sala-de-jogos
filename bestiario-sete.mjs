import {requireGame} from './game.mjs';

import {progress,wallet,shopChange} from './public/sete/progresso.mjs';
export {progress};

export function createJournal(db){
  const local=new Map(),choices=new Map(),shops=new Map();
  let schema;
  async function ready(){
    if(!db)return;
    schema??=db.query(`CREATE TABLE IF NOT EXISTS sala_sete_records (
      profile text NOT NULL, form integer NOT NULL, kind text NOT NULL, total integer NOT NULL,
      PRIMARY KEY(profile,form,kind))`).then(()=>db.query(
      'CREATE TABLE IF NOT EXISTS sala_sete_styles (profile text PRIMARY KEY, chosen text NOT NULL)'
    )).then(()=>db.query("CREATE TABLE IF NOT EXISTS sala_sete_shop (profile text PRIMARY KEY, inventory jsonb NOT NULL DEFAULT '{}'::jsonb)")).catch(error=>{schema=undefined;throw error});
    await schema;
  }
  async function snapshot(profile){
    if(!profile)return {book:progress({})};
    if(!db)return {book:progress(structuredClone(local.get(profile)||{}),choices.get(profile)),inventory:shops.get(profile)};
    await ready();
    const {rows}=await db.query(`SELECT form,kind,total,chosen,inventory FROM
      (SELECT $1::text AS profile) p LEFT JOIN sala_sete_styles USING(profile)
      LEFT JOIN sala_sete_shop USING(profile) LEFT JOIN sala_sete_records USING(profile)`,[profile]);
    const entries={};
    for(const row of rows)if(row.form!=null)(entries[row.form]??={})[row.kind]=row.total;
    return {book:progress(entries,rows[0]?.chosen),inventory:rows[0]?.inventory??undefined};
  }
  async function read(profile){
    const {book,inventory}=await snapshot(profile);
    return {...book,shop:wallet(book,inventory)};
  }
  async function shop(profile,op,id){
    requireGame(profile,'Entre com um perfil para usar a loja.');
    const {book,inventory}=await snapshot(profile);
    let next;
    try{next=shopChange(book,inventory,op,id)}catch(error){requireGame(false,error.message)}
    // Compare o inventário lido antes de debitar. Outra aba pode ter gasto o saldo.
    const retry='A coleção mudou. Reabra a loja para atualizar seu saldo.';
    if(db){
      const result=inventory===undefined?
        await db.query('INSERT INTO sala_sete_shop(profile,inventory) VALUES($1,$2::jsonb) ON CONFLICT DO NOTHING RETURNING profile',[profile,JSON.stringify(next)]):
        await db.query('UPDATE sala_sete_shop SET inventory=$2::jsonb WHERE profile=$1 AND inventory=$3::jsonb RETURNING profile',[profile,JSON.stringify(next),JSON.stringify(inventory)]);
      requireGame(result.rows.length===1,retry);
    }else{
      requireGame(shops.get(profile)===inventory,retry);
      shops.set(profile,next);
    }
    return read(profile);
  }
  async function equip(profile,key){
    requireGame(profile,'Abra Amigos e crie um perfil para guardar títulos.');
    const data=await read(profile);
    requireGame(key===''||data.rewards.some(r=>r.earned&&r.key===key),'Título indisponível.');
    if(db)await db.query(`INSERT INTO sala_sete_styles(profile,chosen) VALUES($1,$2)
      ON CONFLICT(profile) DO UPDATE SET chosen=excluded.chosen`,[profile,key]);
    else choices.set(profile,key);
    const reward=data.rewards.find(r=>r.key===key);
    return {...data,style:reward?{key,title:reward.title,frame:reward.frame}:null};
  }
  async function writer(rows){
    if(!rows.length)return;
    await ready();
    return async client=>{
      if(db){
        await client.query(`INSERT INTO sala_sete_records(profile,form,kind,total)
          SELECT profile,form,kind,count(*)::int FROM jsonb_to_recordset($1::jsonb)
          AS r(profile text,form int,kind text) GROUP BY profile,form,kind ORDER BY profile,form,kind
          ON CONFLICT(profile,form,kind) DO UPDATE SET total=sala_sete_records.total+excluded.total`,
          [JSON.stringify(rows)]);
      }else for(const {profile,form,kind} of rows){
        if(!local.has(profile))local.set(profile,{});
        const r=local.get(profile)[form]??={};
        r[kind]=(r[kind]||0)+1;
      }
    };
  }
  return {read,equip,writer,shop};
}
