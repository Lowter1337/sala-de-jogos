import {seteAct,seteView} from './sete.mjs';

export const localKey='sete-encantos:mesa-local:1';
const rules={
  requireGame(ok,message){if(!ok)throw new InvalidMove(message)},
  randomInt:n=>Math.floor(Math.random()*n)
};
class InvalidMove extends Error {}
export {levels} from './bots.mjs';
import {levels,intentions,personalities,botSettings,rollBots} from './bots.mjs';
export function createTable(names,bots=[],difficulties=[],traits=[]){
  names=names.map(n=>n.trim());
  if(names.length<2||names.length>4||names.some(n=>!n||n.length>24))throw Error('Informe de 2 a 4 nomes de até 24 caracteres.');
  if(new Set(names.map(n=>n.toLocaleLowerCase('pt-BR'))).size!==names.length)throw Error('Use um nome diferente para cada pessoa.');
  rules.requireGame(!bots[0],'O primeiro lugar é de uma pessoa.');
  const players=names.map((name,i)=>{
    const player={id:'local-'+i,name,score:0,bot:!!bots[i]};
    if(player.bot){
      player.difficulty=difficulties[i]??'normal';
      player.personality=traits[i]??'balanced';
      rules.requireGame(player.personality==='random'||Object.hasOwn(personalities,player.personality),'Escolha uma personalidade válida.');
      rules.requireGame(player.difficulty==='random'||Object.hasOwn(levels,player.difficulty),'Escolha uma dificuldade válida.');
    }
    return player;
  });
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
  const view=structuredClone(seteView(room,player));
  view.players.forEach((q,i)=>{
    q.bot=!!room.players[i].bot;
    if(q.bot)Object.assign(q,botSettings(room.players[i],room.phase));
  });
  return view;
}
export function playLocal(table,data,context=rules){
  // A failed action must not partially mutate the saved room or an earlier view.
  const {room,who}=structuredClone(table),host=room.players[0];
  const player=room.players.find(p=>p.id===who);
  if(data.action==='seat'){
    rules.requireGame(room.phase==='lobby'&&room.players.some(p=>p.id===data.target&&!p.bot),'Troca de jogador indisponível.');
    return {room,who:data.target,version:table.version};
  }
  if(room.phase==='expedition')rules.requireGame(who===nextSeat(room),'Passe a vez à pessoa indicada.');
  seteAct(room,data.action==='start'?host:player,data,context);
  if(data.action==='start'||data.action==='reset')rollBots(room,context.randomInt);
  prepareBots(room,context);
  return {room,version:table.version,who:room.phase==='lobby'?who:nextSeat(room)};
}

export function prepareBots(room,rules){
  if(room.phase==='lobby'&&room.players.every(q=>q.bot||room.setePicks?.[q.id])){
    for(const bot of room.players.filter(q=>q.bot)){
      if(!room.setePicks[bot.id]){
        const pawn=[0,1,2,3].find(i=>!Object.values(room.setePicks).some(v=>v.pawn===i));
        seteAct(room,bot,{action:'pick',pawn,starter:[7,4,2][rules.randomInt(3)],home:1+rules.randomInt(2)},rules);
      }
      if(room.quests&&!room.questChoice?.[bot.id]){
        const choices=room.questDraw[bot.id];
        seteAct(room,bot,{action:'mission',key:choices[rules.randomInt(choices.length)].key},rules);
      }
    }
  }
}
export function botTurn(t){
  return t?.room.phase==='expedition'&&t.room.players.some(q=>q.id===t.who&&q.bot);
}
export function playBot(table,randomInt=rules.randomInt,record){
  rules.requireGame(botTurn(table),'É a vez de uma pessoa.');
  const s=tableView(table);
  const actor=table.room.players.find(q=>q.id===s.me);
  if(actor.rolledStyle)s.players.find(q=>q.id===s.me).personality=actor.rolledStyle;
  let reason;
  for(const move of intentions(s)){
    try{
      const events=[];
      const result=playLocal(table,{...move,serial:s.serial,turn:s.turn,n:s.fight?.n,step:s.fight?.step},
        {...rules,randomInt,record:(...args)=>events.push(args)});
      for(const args of events)record?.(...args);
      return result;
    }catch(err){
      if(!(err instanceof InvalidMove))throw err;
      reason=err;
    }
  }
  throw reason??Error('Sem jogada disponível para o bot.');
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
