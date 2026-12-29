import {randomInt} from 'node:crypto';
import {nextSeat,playBot} from './public/sete/local.mjs';

function pending(room){
  if(room?.game!=='sete-encantos'||room.phase!=='expedition'||room.practice||room.night)return;
  const id=nextSeat(room);
  return room.players.find(q=>q.id===id&&q.bot)?.id;
}

// A read after a restart can wake the worker. The saved revision, never the
// number of connected browsers, determines which move may be committed.
export function onlineBots({rooms,journal,invalidate,delay}){
  const running=new Set();
  function schedule(room){
    const who=pending(room);
    if(!who||running.has(room.code))return;
    const {code,seven:{serial,fight}}=room;
    running.add(code);
    const timer=setTimeout(async()=>{
      let next;
      try{
        const entry=await rooms.get(code);
        if(!entry)return;
        if(entry.room.seven?.serial!==serial||pending(entry.room)!==who){
          next=entry.room;
          return;
        }
        const records=[];
        const result=playBot({room:entry.room,who},randomInt,(seat,form,kind)=>{
          const profile=entry.room.seteOwners?.[seat];
          if(profile)records.push({profile,form,kind});
        });
        const writer=records.length?await journal.writer(records):undefined;
        if(await rooms.save(result.room,entry.revision,writer)){
          invalidate(code);
          next=result.room;
        }else next=(await rooms.get(code))?.room;
      }catch(err){
        console.error('Falha ao jogar com bot no Sete Encantos',err.message);
      }finally{
        running.delete(code);
        if(next)schedule(next);
      }
    },delay??(fight?1500:730));
    timer.unref();
  }
  return schedule;
}
