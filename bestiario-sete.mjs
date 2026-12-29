import {requireGame} from './game.mjs';

// XP por descoberta e primeira conquista. Repetir o mesmo encontro só altera estatísticas.
export function progress(entries,selected=''){
  const records=Object.values(entries);
  const count=kind=>records.filter(r=>r[kind]).length;
  const xp=records.length*10+count('captured')*15+count('evolved')*20+
    count('fused')*30+count('won')*5+count('assisted')*5;
  const level=1+Math.floor(xp/100);
  const rewards=[
    ['trilha','Pé na Trilha','Escolha a primeira criatura inicial.',!!count('starter'),'jade'],
    ['guia','Guia dos Encantos','Descubra 10 formas.',records.length>=10,'amber'],
    ['agua','Voz das Águas','Complete a linhagem da Iara.',[7,8,6].every(i=>entries[i]),'azure'],
    ['mata','Guardião da Mata','Complete a linhagem do Curupira.',[4,3,5].every(i=>entries[i]),'jade'],
    ['fogo','Chama Ancestral','Complete a linhagem do Boitatá.',[2,1,0].every(i=>entries[i]),'ember'],
    ['lenda','Caçador de Mitos','Vença uma mítica selvagem.',[15,18,26,34,70].some(i=>entries[i]?.won),'amber'],
    ['lua','Luar de Naiá','Derrote Naiá ou receba o prêmio de apoio.',!!(entries[96]?.won||entries[96]?.assisted),'moon'],
    ['par','Dois em Um','Realize a fusão do Pastoreio Encantado.',!!entries[68]?.fused,'moon']
  ].map(([key,title,rule,earned,frame])=>({key,title,rule,earned,frame}));
  const equipped=rewards.find(r=>r.earned&&r.key===selected);
  return {entries,xp,level,rewards,style:equipped?{key:selected,title:equipped.title,frame:equipped.frame}:null};
}

export function createJournal(db){
  const local=new Map(),choices=new Map();
  let schema;
  async function ready(){
    if(!db)return;
    schema??=db.query(`CREATE TABLE IF NOT EXISTS sala_sete_records (
      profile text NOT NULL, form integer NOT NULL, kind text NOT NULL, total integer NOT NULL,
      PRIMARY KEY(profile,form,kind))`).then(()=>db.query(
      'CREATE TABLE IF NOT EXISTS sala_sete_styles (profile text PRIMARY KEY, chosen text NOT NULL)'
    )).catch(error=>{schema=undefined;throw error});
    await schema;
  }
  async function read(profile){
    if(!profile)return progress({});
    if(!db)return progress(structuredClone(local.get(profile)||{}),choices.get(profile));
    await ready();
    const {rows}=await db.query(`SELECT form,kind,total,chosen FROM
      (SELECT $1::text AS profile) p LEFT JOIN sala_sete_styles USING(profile)
      LEFT JOIN sala_sete_records USING(profile)`,[profile]);
    const entries={};
    for(const row of rows)if(row.form!=null)(entries[row.form]??={})[row.kind]=row.total;
    return progress(entries,rows[0]?.chosen);
  }
  async function equip(profile,key){
    requireGame(profile,'Abra Amigos e crie um perfil para guardar títulos.');
    const data=await read(profile);
    requireGame(key===''||data.rewards.some(r=>r.earned&&r.key===key),'Título indisponível.');
    if(db)await db.query(`INSERT INTO sala_sete_styles(profile,chosen) VALUES($1,$2)
      ON CONFLICT(profile) DO UPDATE SET chosen=excluded.chosen`,[profile,key]);
    else choices.set(profile,key);
    return progress(data.entries,key);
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
  return {read,equip,writer};
}
