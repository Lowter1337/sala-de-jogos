import {seteAct,seteView} from './sete.mjs';

export const localKey='sete-encantos:mesa-local:1';
const rules={
  requireGame(ok,message){if(!ok)throw Error(message)},
  randomInt:n=>Math.floor(Math.random()*n)
};
export function createTable(names){
  names=names.map(n=>n.trim());
  if(names.length<2||names.length>4||names.some(n=>!n||n.length>24))throw Error('Informe de 2 a 4 nomes de até 24 caracteres.');
  if(new Set(names.map(n=>n.toLocaleLowerCase('pt-BR'))).size!==names.length)throw Error('Use um nome diferente para cada pessoa.');
  const players=names.map((name,i)=>({id:'local-'+i,name,score:0}));
  return {room:{game:'sete-encantos',phase:'lobby',publicRoom:false,players},who:players[0].id};
}

// Keep control with the person who owes the next input, even outside their turn.
export function nextSeat(room){
  if(room.phase==='finished')return room.players[0].id;
  const g=room.seven,f=g.fight;
  if(g.losses?.length)return g.losses[0];
  if(g.lost?.length)return g.lost[0].who;
  if(!f)return g.seats[g.index].id;
  if(f.step!=='fight')return f.who;
  if(f.sleep)return f.sleep;
  return [f.a,f.b].find(id=>id&&id!==f.stun&&!f.moves[id])??f.a;
}
export function tableView(table){
  const {room,who}=table;
  const player=room.players.find(p=>p.id===who);
  if(!player)throw Error('O perfil desta mesa não está disponível.');
  return structuredClone(seteView(room,player));
}
export function playLocal(table,data){
  // A failed action must not partially mutate the saved room or an earlier view.
  const {room,who}=structuredClone(table),host=room.players[0];
  const player=room.players.find(p=>p.id===who);
  if(data.action==='seat'){
    rules.requireGame(room.phase==='lobby'&&room.players.some(p=>p.id===data.target),'Troca de jogador indisponível.');
    return {room,who:data.target,version:table.version};
  }
  if(room.phase==='expedition')rules.requireGame(who===nextSeat(room),'Passe a vez à pessoa indicada.');
  seteAct(room,data.action==='start'?host:player,data,rules);
  return {room,version:table.version,who:room.phase==='lobby'?who:nextSeat(room)};
}
export function readLocal(){
  const table=JSON.parse(localStorage.getItem(localKey)||'null');
  if(!table)return null;
  if(table.room?.game!=='sete-encantos'||!table.room.players.some(q=>q.id===table.who))throw Error('Não foi possível recuperar a mesa local.');
  return table;
}
export function saveLocal(table){
  if(table.version&&readLocal()?.version!==table.version)throw Error('Outra aba atualizou esta mesa. Recarregue a página para continuar.');
  const version=Date.now()+'-'+Math.random();
  localStorage.setItem(localKey,JSON.stringify({...table,version}));
  table.version=version;
}
