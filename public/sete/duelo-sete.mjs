import {seteData as D} from './dados.mjs';
import {fighters as C,NAIA,guardianStats} from './naia.mjs';
const elements=['Fogo','Planta','Elétrico','Água','Vento'];
const labels={hit:'Atacar',guard:'Defender',run:'Fugir',charm:'Canto',burst:'Preparo',stunned:'Enfeitiçado'};
export const conditions={bleed:'Sangramento',daze:'Atordoado',blind:'Ofuscado',root:'Enraizado',weak:'Desequilibrado',curse:'Agouro',bound:'Preso',mute:'Ativa bloqueada'};
export const status=u=>Object.keys(conditions).filter(k=>u.b?.[k]);
// The turn ledger belongs to the player, including reactions during a rival's turn.
export const owns=(p,n)=>p.relics?.includes('R-'+String(n).padStart(2,'0'));
export function once(p,n){
  if(!owns(p,n))return false;
  const ledger=p.relTurn??={};
  if(ledger[n])return false;
  ledger[n]=true;return true;
}
export function removed(p,active){
  if(!once(p,20))return;
  if(active)p.mv++;else p.nextMove=(p.nextMove||0)+1;
}
export function restored(p,u,n,active=true){
  if(!u.hp)return;
  const before=u.hp;
  u.hp=Math.min(C[u.id].stats[1]+(u===p.team[0]&&p.item===0?2:0),before+n);
  p.healed=(p.healed||0)+u.hp-before;
  if(before+n>u.hp&&p.story?.active.includes(19)&&!p.story.turn[19]){
    const other=p.team.find(v=>v!==u&&v.hp&&v.hp<C[v.id].stats[1]);
    if(other){p.story.turn[19]=true;restored(p,other,Math.min(2,before+n-u.hp),active)}
  }
  if(u.b?.bleed){delete u.b.bleed;removed(p,active)}
}
export function source(p,kind,tag){
  if(!owns(p,58))return;
  const ledger=p.relTurn??={};
  ledger[kind]=tag;
  const other=ledger[kind==='movement'?'preparation':'movement'];
  if(other&&other!==tag&&once(p,58))p.pc++;
}
const reserve=(q,id)=>q.team.slice(1).find(u=>u.hp&&u.id===id);

// Shared by the preview and resolution. Never read the opponent's stored move here.
function powerParts(f,q,r,terrain,action,opposing,first){
  const k=q.team[0].id,j=r.team[0].id,s=q.team[0].b??{},t=r.team[0].b??{};
  const list=[['Base',k===NAIA?guardianStats(f.guardian)[0]:C[k].stats[0]]];
  const add=(title,value)=>{if(value)list.push([title,value])};
  if(f.b&&q.story?.power)add('Caçada do Curupira',q.story.power);
  if(f.trial===98&&!first&&f.n%3===0)add('Focos acesos',Math.min(2,f.fires||0));
  if(f.trial===100&&!first&&f.n===1&&!f.waterPaid)add('Eco do Areal',2);
  if(f.rhythms?.[q.id]===f.n&&action==='hit')add('Contrapé',2);
  if(action==='hit'){add('Ataque',1);if(q.relics.includes('RJ-07'))add('Relíquia de jarro',4)}
  if(q.item===2||q.item===5)add(D.items[q.item][0],q.item===2?2:-1);
  if(terrain==='agua'&&[24,45].includes(k))add('Água',1);
  if(terrain==='mata-fechada'){
    if(action==='guard'&&opposing==='hit'&&k===5&&f.b)add('Defesa da mata',2);
    if(opposing==='guard'&&action==='hit'&&[36,43,56].includes(j))add(C[j].name,-1);
  }
  if([33,41].includes(j)&&action==='hit'&&t.warn===f.n-1&&t.opponent===k&&!t.warned)add('Aviso',-1);
  if(k===47&&opposing==='run')add('Perseguição',2);
  if(s.curse===f.n)add('Agouro',-1);
  if(s.daze)add('Atordoamento',-2);
  if([61,62,75].includes(k)&&s.hurt===f.n-1)add(C[k].name,1);
  if(!f.b&&first&&f.blessing)add('Bênção da Mata',1);
  if(!f.b&&!first&&f.blood)add('Lua de sangue',2);
  if(!f.disputed){
    if(first){
      if(f.relicPower)add('Relíquia',1);
      add('Cartas de ação',f.offers?.power);
      add('Caçada',f.offers?.wildPower);
    }
    for(const n of [23,37])if(reserve(q,n)&&!q.skills?.[n]&&(n===23||!f.b))add('Reserva · '+C[n].name,1);
  }
  return list;
}
const sumPower=parts=>parts.reduce((v,[,n])=>v+n,0);
export function powerOdds(a,b,fixed=false){
  let wins=0,ties=0;
  for(let x=1;x<=12;x++)for(let y=1;y<=12;y++){
    if(x+a>y+b)wins++;
    if(x+a===y+b)ties++;
  }
  const rate=wins/(144-ties);
  if(!fixed)return rate;
  const target=12+a-b;
  return (Math.max(0,Math.min(12,target-1))+(target>=1&&target<=12?rate:0))/12;
}
const advantage=(w,l)=>C[w].el.split('·').some(el=>C[l].el.split('·').some(target=>[1,2].includes((elements.indexOf(target)-elements.indexOf(el)+5)%5)));
// Knockout race under repeat attacks. Condition on a damaging exchange to
// remove self-loops from dodges. The larger of two D4 has weights 1,3,5,7.
export function knockoutOdds(hp,opponent,rate,ours,theirs){
  if(rate<=0)return 0;
  if(rate>=1)return 1;
  const matrix=[Array(opponent+1).fill(0)];
  for(let a=1;a<=hp;a++){
    const row=matrix[a]=[1];
    for(let b=1;b<=opponent;b++){
      const win=ours.reduce((total,d)=>total+row[Math.max(0,b-d)],0)/ours.length;
      const loss=theirs.reduce((total,d)=>total+matrix[Math.max(0,a-d)][b],0)/theirs.length;
      row.push(rate*win+(1-rate)*loss);
    }
  }
  return matrix[hp][opponent];
}
function projection(f,me,enemy,rate){
  const a=me.team[0],b=enemy.team[0];
  const evade=u=>Math.min(20,(u.id===NAIA?guardianStats(f.guardian):C[u.id].stats)[2])/20;
  const damage=(w,l)=>{
    const dice=advantage(w.id,l.id)?[2,3,3,3,4,4,4,4,4,5,5,5,5,5,5,5]:[1,2,3,4];
    return dice.map(n=>Math.max(1,n+Number(w.id===NAIA&&!!f.guardian?.eclipse)-Number(!f.b&&l===a&&f.blessing===2)));
  };
  const hit=rate*(1-evade(b)),counter=(1-rate)*(1-evade(a));
  return hit+counter?knockoutOdds(a.hp,b.hp,hit/(hit+counter),damage(a,b),damage(b,a)):null;
}
function escapeBase(f,q){
  return f.n-Number(!!q.team[0].b?.root)+Number(f.flees?.[q.id]===1&&owns(q,16)&&!q.relTurn?.[16]);
}
export function previewBattle(f,me,enemy,terrain){
  if(f.step!=='fight'||f.stun||f.sleep||f.moves[me.id]||![f.a,f.b].includes(me.id))return;
  const first=f.a===me.id,rows=[];
  const fixed=me.relics.includes('RJ-05'),unit=me.team[0];
  const actions=['hit'];
  if(!fixed)actions.push('guard');
  if(me.prep||me.story?.rhythm)actions.push('burst');
  if(fixed&&!f.fixed[me.id])actions.push('fixed');
  for(const action of actions){
    const mine=action==='fixed'?'hit':action;
    const against=(f.b&&!enemy.relics.includes('RJ-05')?['hit','guard']:['hit']).map(move=>{
      const own=powerParts(f,me,enemy,terrain,mine,move,first);
      const rival=powerParts(f,enemy,me,terrain,move,mine,!first);
      return {own,rival,chance:powerOdds(sumPower(own),sumPower(rival),action==='fixed')};
    });
    rows.push({action,against});
  }
  const flee=fixed||me.item!=null&&f.b&&f.flees[me.id]>=2?null:Math.max(0,Math.min(12,escapeBase(f,me)));
  const charm=[6,8].includes(unit.id)&&!unit.b?.mute?(unit.id===8?3:terrain==='agua'?5:4):null;
  return {rows,flee,charm,projection:projection(f,me,enemy,rows[0].against[0].chance)};
}

// Replay just the unresolved exchange on isolated copies. Rolls and decisions are
// recorded server-side so a reaction or reconnect never rerolls an earlier die.
export function battle(original,left,right,terrain,serial,random){
  const f=structuredClone(original),a=structuredClone(left),b=structuredClone(right);
  const wild=!f.b,players=[a,b],notes=[],event={id:serial+1,n:f.n,units:players.map(q=>({id:q.team[0].id,name:q.name,hp:q.team[0].hp})),rolls:[]};
  const water=terrain==='agua',forest=terrain==='mata-fechada',dark=terrain==='sombra';
  const leader=q=>q.team[0],id=q=>leader(q).id,state=q=>leader(q).b,other=q=>q===a?b:a;
  const index=q=>q===a?0:1,has=(q,k)=>q.story?.clean!==k&&q.relics.includes(k),own=q=>q===a;
  const e=a.effects??={}, buffs=f.offers??={};
  const pending=Symbol(),tape=(original.tape??=[]),answers=original.answers??[];
  let di=0,ai=0;
  function roll(n){
    if(di===tape.length)tape.push(random(n));
    return tape[di++];
  }
  const human=q=>q.id!=='wild';
  function ask(q,title,options=['Usar','Passar'],automatic=0){
    if(!human(q))return automatic;
    if(ai<answers.length)return answers[ai++];
    original.question={who:q.id,title,options,detail:notes.join(' · ')};
    original.step='reaction';original.who=q.id;throw pending;
  }
  const yes=(q,title)=>{
    const used=ask(q,title)===0;
    if(used)(event.triggered??=[]).push([index(q),title.split(' · ')[0]]);
    return used;
  };
  const die=(q,title,n=12)=>{const v=roll(n);event.rolls.push([title,n,v,index(q)]);return v};
  const ready=(q,k)=>!q.skills[k];
  const mark=(q,k)=>{q.skills[k]=true};
  const active=q=>human(q)&&!state(q).mute;
  const move=q=>f.moves[q.id],attack=q=>move(q)==='hit',guard=q=>move(q)==='guard';
  const names=q=>C[id(q)].name;
  const round=f.n;
  const equipped=(q,n)=>q.story?.active.includes(n);
  const available=(q,n)=>equipped(q,n)&&!f.artUsed?.[q.id+'-'+n];
  const consumeArt=(q,n)=>{(f.artUsed??={})[q.id+'-'+n]=true};

  for(const q of players){
    q.skills??={};
    for(const u of q.team)u.b??={};
    if(['track','flare'].includes(move(q)))f.moves[q.id]='hit';
  }
  const used=[],spent=new Set(),evadeBonus=[0,0],urucum=new Set();
  function spendPrep(q,n){
    q.prep-=n;if(n)spent.add(q);
    if(n>=2&&once(q,7))urucum.add(q);
  }
  function payHealth(q,n){
    leader(q).hp-=n;
    if(n&&leader(q).hp&&once(q,9))q.prep=Math.min(3,q.prep+1);
  }
  function sip(q,key,effect){
    if(!human(q)||!q.potions?.includes(key)||!yes(q,D.cards[key][0]+' · '+effect))return false;
    used.push(q.potions.splice(q.potions.indexOf(key),1)[0]);
    if(once(q,54))q.prep=Math.min(3,(q.prep||0)+1);
    if(q.markedPotion===key&&q===a){if(!has(q,'RJ-06'))q.gold++;delete q.markedPotion}
    notes.push(q.name+' usou '+D.cards[key][0]);return true;
  }
  function inflict(q,k,value=true){
    if(leader(q).ward){delete leader(q).ward;notes.push('Frasco de Murta bloqueou '+conditions[k]);return false}
    const seven=reserve(q,15);
    if(seven&&!seven.b.saved){seven.b.saved=true;notes.push('Vigília bloqueou '+conditions[k]);return false}
    if(sip(q,'P-03','ignorar '+conditions[k]+'?'))return false;
    if(k==='root'&&once(q,24)){removed(q,q===a);notes.push('Gargantilha do Fôlego removeu Enraizado');return false}
    state(q)[k]=value;notes.push(names(q)+' · '+conditions[k]);return true;
  }
  function charge(q,n){
    const limit={71:12,80:11,81:10}[id(q)];
    if(n>=limit)state(q).charge=Math.min(id(q)===81?2:1,(state(q).charge||0)+1);
  }
  function hurt(q,u,n,fatal=true){
    if(!n)return;
    if(f.guardian&&q===b&&u.id===NAIA){
      event.guardianDamage=(event.guardianDamage||0)+Math.min(u.hp,n);
      if(!f.guardian.eclipse&&u.hp-n<=8){f.guardian.eclipse=true;notes.push('Eclipse · +1 dano e −2 Esquiva')}
    }
    u.hp=Math.max(0,u.hp-n);
    if(!u.hp&&fatal&&u.id===35&&!u.b.rebirth){
      u.b.rebirth=true;if(die(q,'Chama de Retorno')>=7){u.hp=1;notes.push('Cumacanga resistiu!')}
    }
    if(q===a)f.hurt=true;
    if(u!==leader(q))return;
    if(u.hp&&sip(q,'P-05','curar 2 após sofrer '+n+' de dano?')){
      restored(q,u,2+Number(once(q,19)),q===a);
    }
    u.b.hurt=round;
    if(u.id===18&&u.hp>0&&u.hp<=6&&!u.b.horns)u.b.horns=round+1;
    if(q===a&&wild){
      f.brand=false;
      if([1,2].includes(u.id)&&!u.b.emberUsed){u.b.emberUsed=true;u.b.ember=true}
    }
  }
  function evade(win,lost,margin,contested){
    const w=id(win),l=id(lost),s=state(lost);
    const ignores=w===65&&round===1&&forest&&contested&&attack(win);
    let ev=(l===NAIA?guardianStats(f.guardian)[2]:C[l].stats[2])+(guard(lost)?(ignores?0:2)+(lost.def||0)+Number([19,20,39].includes(l)):0);
    ev+=evadeBonus[index(lost)]+(round===1&&lost.story?.turn.evade?2:0);
    if(!wild&&round===1&&lost===b&&guard(b)&&owns(b,13))ev++;
    if(f.relay===lost.id&&owns(lost,15))ev++;
    if(guard(lost))lost.def=0;
    if([12,13].includes(l)&&water&&round===1)ev++;
    if([84,85].includes(l)&&margin>=1&&margin<=2)ev++;
    if(guard(lost)&&(w===30||w===86&&contested))ev--;
    if(contested&&s.cable)ev+=2;
    if(lost===a&&round===1)ev+=buffs.watch||0;
    if(s.blind){ev-=2;delete s.blind}
    ev=Math.max(0,ev);
    if(contested&&!has(lost,'RJ-03')&&!(has(lost,'RJ-07')&&attack(lost))&&sip(lost,'P-11','+2 de Esquiva neste golpe?'))ev+=2;
    let n=die(lost,'Esquiva',20);
    if(n+ev<=20&&lost.story?.feather&&yes(lost,'Pluma · repetir D20?')){lost.story.feather=false;n=die(lost,'Pluma',20)}
    if(w===34&&forest&&round===1&&contested)n=Math.min(n,die(lost,'Pesadelo',20));
    const denied=has(lost,'RJ-03')||has(lost,'RJ-07')&&attack(lost);
    event.evasion={side:index(lost),roll:n,bonus:ev,denied};
    if(denied)return false;
    if(n+ev===20&&l===71&&s.charge&&active(lost)&&human(lost)&&ready(lost,71)&&yes(lost,'Estalo · gastar a carga para esquivar por 1 ponto?')){
      s.charge--;mark(lost,71);n++;event.evasion.bonus++;
    }
    if(n+ev<=20)return false;
    if(l===NAIA){
      leader(lost).hp=Math.min(24,leader(lost).hp+1);
      hurt(win,leader(win),1,false);notes.push('Espelho Lunar · 1 de dano refletido');
    }
    if(l===99&&!f.reflected){leader(lost).hp=Math.min(9,leader(lost).hp+2);f.reflected=true}
    if(guard(lost)&&available(lost,28)){consumeArt(lost,28);(f.rhythms??={})[lost.id]=round+1}
    event.dodge=true;notes.push(names(lost)+' esquivou!');
    if(lost===a&&buffs.spark&&a.prep&&yes(a,'Faísca de Alerta · gastar 1 Preparo para atordoar?')){
      spendPrep(a,1);buffs.spark--;inflict(win,'daze');
    }
    if([73,87].includes(l)&&!s.tile){s.tile=true;inflict(win,'weak',l)}
    if(!active(lost))return true;
    if(l===43&&forest&&guard(lost)&&!s.vine){s.vine=true;inflict(win,'root')}
    if(l===12&&!s.counter&&yes(lost,'Revide da Correnteza · causar 1 de dano direto?')){
      s.counter=true;hurt(win,leader(win),1,false);notes.push('Revide −1');
    }
    if(l===19&&own(lost)&&ready(lost,19)){mark(lost,19);lost.mv++;notes.push('Rastro Lunar +1 passo')}
    if(l===65&&!s.bound&&!lost.changed&&!(lost.item===3&&lost.lock)){
      const choices=lost.team.filter((u,i)=>i&&u.hp);
      if(choices.length){
        const next=choices[ask(lost,'Cobertura de Folhas · trocar líder?',[...choices.map(u=>C[u.id].name),'Manter'])];
        if(next){lost.changed=true;if(lost.item===3)lost.lock=2;lost.team.splice(lost.team.indexOf(next),1);lost.team.unshift(next);leader(lost).b??={};if(lost.item===0)lost.team[1].hp=Math.min(lost.team[1].hp,C[l].stats[1])}
      }
    }
    if(l===85&&human(lost)&&yes(lost,'Fuga na Fumaça · fugir '+(lost.item==null?'sem teste?':'com 5+ no D12?'))){
      if(lost.item==null||die(lost,'Fumaça')>=5){
        event.escape=index(lost);
        if(wild&&ready(lost,85)&&!has(lost,'RJ-06')){
          mark(lost,85);const n=Number(C[w].reward.match(/(\d+) moeda/i)?.[1]||0);lost.gold+=n;notes.push('Fumaça +'+n+' ouro');
        }
      }
    }
    return true;
  }
  function strike(win,lost,natural,nightmare=false){
    const w=id(win),l=id(lost),s=state(win),t=state(lost),def=guard(lost)&&!nightmare;
    const adv=advantage(w,l);
    const special=active(win)&&!nightmare;
    if(special&&w===34&&human(win)&&!s.sleep&&yes(win,'Sono sem Amanhecer · trocar o dano por sono?')){
      s.sleep=true;
      if(inflict(lost,'mute',round+1)){f.sleep=win.id;event.charm=index(win);delete event.attacker}
      return;
    }
    const dice=[roll(4)];if(adv)dice.push(roll(4));
    if(win.relics.includes('RJ-02')&&!nightmare)dice.push(roll(4));
    event.rolls.push(['Dano',4,...dice]);event.adv=adv;
    if(win===a){
      for(let i=0;i<e.pulse&&a.prep;i++){
        const low=dice.map((v,j)=>v<=2?j:-1).filter(j=>j>=0);
        if(!low.length)break;
        const j=low[ask(a,'Pulso de Brasa · '+dice.join(' e ')+' · 1 Preparo',[...low.map(j=>'Repetir dado '+(j+1)+' ('+dice[j]+')'),'Manter'])];
        if(j==null)break;
        spendPrep(a,1);dice[j]=roll(4);event.rolls.push(['Pulso',4,dice[j]]);
      }
      delete e.pulse;
    }
    if(special&&w===50&&!s.furnace){
      const low=dice.map((v,i)=>v<=2?i:-1).filter(i=>i>=0);
      if(low.length){
        const j=low[ask(win,'Fôlego de Fornalha · dados '+dice.join(', '),[...low.map(i=>'Rolar o dado '+(i+1)+' de novo'),'Manter'])];
        if(j!=null){s.furnace=true;dice[j]=roll(4);event.rolls.push(['Fornalha',4,dice[j]])}
      }
    }
    if(adv&&available(lost,20)&&yes(lost,'Escama da enchente · repetir maior D4?')){
      consumeArt(lost,20);dice[dice[0]>=dice[1]?0:1]=die(lost,'Escama',4)
    }
    let hit=adv?Math.max(...dice.slice(0,2))+1:dice[0];
    if(w===NAIA&&f.guardian.eclipse)hit++;
    if(adv&&l===76&&!t.devour){event.absorbed=true;hit--;t.devour=true;notes.push('Engole-Raio −1')}
    if(!nightmare){
      if(win.relics.includes('RJ-02'))hit+=dice.at(-1);
      if(move(win)==='burst'){hit+=2;notes.push('Golpe preparado +2')}
      if(s.ember){hit++;s.ember=false}
      if(w===18&&s.horns===round)hit+=2;
      if(def&&[30,31,86].includes(w))hit+=w===86?2:1;
      if([50,51].includes(w)&&dice.includes(4)&&!s.fangs){s.fangs=true;hit++}
      if(special&&w===0&&leader(win).glow&&!s.flare){
        const opt=ask(win,'Fogo-Fátuo · gastar Brilho?',['Clarão +2 dano',...(wild?['Rastro +2 captura']:[]),'Guardar']);
        if(!opt||wild&&opt===1){s.flare=true;leader(win).glow=false;if(!opt){hit+=2;event.move='flare'}else{f.track=true;event.move='track'}}
      }
      if(w===1&&wild&&!s.brand&&special&&yes(win,'Marca de Brasa · marcar a selvagem?'))s.brand=f.brand=true;
      if(special&&w===15&&!s.discharge&&leader(win).hp>2&&yes(win,'Descarga · pagar 2 de Resistência por +3 de dano?')){
        leader(win).hp-=2;s.discharge=true;hit+=3;
      }
      if([9,10].includes(w)&&round===1)inflict(lost,'curse',round+1);
      if(w===64&&natural>=10)inflict(lost,'bleed',round+1);
      if(w===58&&guard(win)&&!s.tremor){s.tremor=true;inflict(lost,'daze')}
      if(s.gallop===round)inflict(lost,'blind');
      if(w===33&&special&&!s.bind&&yes(win,'Raízes de Agouro · prender até a próxima troca?')){s.bind=true;inflict(lost,'bound',round+1)}
      if(special&&[80,81].includes(w)&&s.charge&&ready(win,w)){
        const options=['1 carga · Atordoar',...(s.charge===2?['2 cargas · Atordoar e bloquear ativa']:[]),'Guardar'];
        const choice=ask(win,'Rasgo · '+s.charge+' carga(s)',options,s.charge-1);
        if(choice<s.charge){s.charge-=choice+1;mark(win,w);if(inflict(lost,'daze')&&choice)inflict(lost,'mute',round+1)}
      }
    }
    if(win===a){
      for(let i=0;i<e.oil&&a.prep;i++){
        const opts=['1 Preparo · +2 dano'];
        if(dark&&a.prep>=2)opts.push('2 Preparo · +3 dano');
        const j=ask(a,'Óleo da Lamparina',[...opts,'Manter']);
        if(j===opts.length)break;
        spendPrep(a,j+1);hit+=j+2;notes.push('Óleo +'+(j+2));
      }
      delete e.oil;
      for(const [key,title,prep,hp,damage] of [['iron','Ferro de Dois Gumes',1,1,3],['thunder','Trovão Engarrafado',2,2,4],['lastHit','Último Clarão',2,0,3]]){
        for(let i=0;i<e[key]&&a.prep>=prep&&leader(a).hp>hp;i++){
          if(!yes(a,title+' · pagar '+prep+' Preparo'+(hp?' e '+hp+' ♥':'')+' por +'+damage+' de dano'+(hp?'?':' e Atordoar?')))break;
          spendPrep(a,prep);payHealth(a,hp);hit+=damage;notes.push(title+' +'+damage);
          if(!hp)inflict(lost,'daze');
        }
        delete e[key];
      }
    }
    if((spent.has(win)||move(win)==='burst')&&once(win,12)){hit++;notes.push('Espora do Pavio +1')}
    const pepper=!nightmare&&sip(win,'P-12','+2 de dano e perder 1 de Resistência (mínimo 1)?');
    if(pepper)hit+=2;
    if(!nightmare&&!t.daze&&sip(win,'P-15','atordoar o alvo na próxima disputa?'))inflict(lost,'daze');
    if(s.weak){
      if(s.weak===73&&l===73&&active(lost)&&!t.weight&&hit>=3&&yes(lost,'Peso no Peito · reduzir '+hit+' para 2?')){hit=2;t.weight=true}
      else hit=Math.max(1,hit-1);
      delete s.weak;
    }
    if(def&&hit>1)notes.push('Defesa −1');
    hit=Math.max(1,hit-Number(def));
    const reduce=n=>{hit=Math.max(1,hit-n)};
    if(wild&&lost===a&&f.blessing===2&&hit>1){reduce(1);notes.push('Bênção da Mata −1')}
    if(lost===a&&buffs.shield){reduce(buffs.shield);notes.push('Escudo −'+buffs.shield);delete buffs.shield}
    if(lost===a&&buffs.lastGuard&&hit>1&&a.prep>=2&&yes(a,'Último Clarão · 2 Preparo para reduzir '+hit+' de dano a 1?')){
      spendPrep(a,2);hit=1;buffs.lastGuard--;
    }
    if(wild&&lost===a)for(const k of [11,29]){
      const r=reserve(lost,k);if(r&&!r.b.mist){r.b.mist=true;reduce(k===11?2:1)}
    }
    if(l===72&&!t.copper){t.copper=true;reduce(1)}
    if(def&&[44,78].includes(l)&&!t.branch){t.branch=true;reduce(l===44?2:1)}
    if(t.wall){reduce(3);delete t.wall}
    if(wild&&l===59&&t.shell){reduce(2);delete t.shell}
    if(l===17&&!t.hoof){t.hoof=true;hit--}
    if(active(lost)&&l===49&&def&&forest&&ready(lost,49)){mark(lost,49);hit=Math.max(0,hit-2)}
    if(active(lost)&&l===45&&water&&own(lost)&&ready(lost,45)){mark(lost,45);hit=Math.max(0,hit-1)}
    const r=reserve(lost,11);
    let target=leader(lost);
    if(hit&&r&&!r.b.intercept&&yes(lost,'Anhangá · receber '+hit+' de dano no lugar do líder?')){
      r.b.intercept=true;target=r;event.reserve=true;
    }
    if(f.ember?.[win.id]){hit++;delete f.ember[win.id]}
    if(hit&&lost.story){
      const t=lost.story;
      if(f.trial===98&&target.fireShield){const n=Math.min(target.fireShield,hit);hit-=n;target.fireShield-=n}
      if(f.guardian&&t.naia){hit=Math.max(0,hit-t.naia);t.naia=0}
      if(event.reserve&&t.reserveGuard){hit=Math.max(0,hit-2);t.reserveGuard=0}
      if(hit&&t.scale&&yes(lost,'Escama do dilúvio · reduzir até 3 de dano?')){hit=Math.max(0,hit-3);t.scale=false}
      if(hit&&available(lost,6)){consumeArt(lost,6);(f.ember??={})[lost.id]=true}
    }
    event.damage=hit;hurt(lost,target,hit);
    if(pepper)leader(win).hp=Math.max(1,leader(win).hp-1);
    if(event.reserve&& !target.hp)lost.hp=Math.max(0,lost.hp-1);
    if(l===54&&target===leader(lost)&&target.hp&&hit&&def&&!t.thorn){t.thorn=true;hurt(win,leader(win),1,false);notes.push('Espinho −1')}
    if(has(win,'RJ-02')&&!nightmare)hurt(win,leader(win),2,false);
    notes.push((adv?'Vantagem! ':'')+names(win)+' causou '+hit+' de dano'+(event.reserve?' em Anhangá':''));
  }

  function resolve(){
    if(f.sleep){
      const q=players.find(x=>x.id===f.sleep);delete f.sleep;
      if(move(q)==='mist'){event.escape=index(q);return}
      event.attacker=index(q);strike(q,other(q),0,true);return;
    }
    for(const q of players){
      const r=other(q),s=state(q);
      if([16,79].includes(id(q))){
        const opts=[];
        if(round===1&&guard(q))opts.push('Mudar para Atacar');
        if(id(q)===16&&active(q)&&!s.flip&&(attack(q)&&guard(r)||guard(q)&&attack(r)))opts.push('Inverter ações');
        if(opts.length){
          const val=opts[ask(q,labels[move(q)]+' × '+labels[move(r)]+' · Disfarce de Folhas',[...opts,'Manter'])];
          if(val==='Inverter ações'){s.flip=true;[f.moves[q.id],f.moves[r.id]]=[move(r),move(q)]}
          else if(val)f.moves[q.id]='hit';
        }
      }
    }
    notes.push(labels[move(a)]+' × '+labels[move(b)]);
    for(const q of players)if(move(q)==='run'){
      const s=state(q),horse=q.team.find(u=>u.id===27&&u.hp&&!u.b.flee&&!u.b.mute);
      let chance=round-Number(!!s.root);if(wild&&q.story?.flee){chance+=2;q.story.flee=0}delete s.root;
      if(q===a&&e.flee){
        for(let j=0;j<e.flee&&a.prep&&yes(a,'Sinal da Clareira · 1 Preparo por +2 de fuga?');j++){chance+=2;spendPrep(a,1)}
        delete e.flee;
      }
      if(horse&&q.gold&&yes(q,'Retirada da Tropilha · pagar 1 ouro por +2 na fuga?')){
        horse.b.flee=true;q.gold--;q.spentGold=(q.spentGold||0)+1;chance+=2;
      }
      if(f.flees[q.id]===1&&once(q,16))chance++;
      const smoke=q.item==null?3:1;
      if(sip(q,'P-13','+'+smoke+' na fuga?'))chance+=smoke;
      const n=die(q,'Fuga');f.flees[q.id]=(f.flees[q.id]||0)+1;
      (event.escapes??=[]).push({side:index(q),roll:n,bonus:chance});
      if(n+chance>12){
        event.escape=index(q);
        if(q===a&&has(q,'R-17')&&!q.tapped.includes('run')){q.mv++;q.tapped.push('run')}
        return;
      }
    }
    if(!f.stun)for(const q of players)if(move(q)==='charm'){
      if(die(q,'Canto')>=(id(q)===8?10:water?8:9)){
        const r=other(q);
        if(!reserve(r,15)||reserve(r,15).b.saved){
          if(sip(r,'P-03','ignorar o encantamento?'))return;
          f.stun=r.id;event.charm=index(q);notes.push('Enfeitiçou!');
        }else{reserve(r,15).b.saved=true;notes.push('Vigília impediu o encanto')}
        return;
      }
    }
    let win,margin=0,natural=0;
    const contested=!f.stun;
    if(!contested){
      win=f.stun===a.id?b:a;delete f.stun;
      if(!attack(win)&&move(win)!=='burst')return;
    }else{
      const power=players.map(q=>{
        const r=other(q),s=state(q),t=state(r),k=id(q);
        const parts=powerParts(f,q,r,terrain,move(q),move(r),q===a);
        if(leader(q).hp<=2&&available(q,22)){
          const i=ask(q,'Vértebra de marfim',['+2 Poder','+3 Esquiva','Guardar']);
          if(i!==2){consumeArt(q,22);if(i)evadeBonus[index(q)]+=3;else parts.push(['Vértebra',2])}
        }
        (event.power??=[]).push(parts);
        if(parts.some(([name])=>name==='Aviso'))t.warned=true;
        if(s.daze)delete s.daze;
        if(k===61&&s.hurt===round-1&&attack(q)&&active(q)&&!s.gallop&&yes(q,'Ativar Galope de Faíscas?'))s.gallop=round;
        if(!wild&&q===b&&!f.disputed&&f.pacifier&&b.gold&&yes(b,'Lenço do Pacificador · pagar 1 ouro por +1 de Esquiva?')){
          b.gold--;b.spentGold=(b.spentGold||0)+1;evadeBonus[1]++;
        }
        if(guard(q)&&attack(r)&&q.prep&&owns(q,11)&&!q.relTurn?.[11]&&yes(q,'Guizo da Guarda · gastar 1 Preparo por +1 Poder e +1 Esquiva?')){
          once(q,11);spendPrep(q,1);parts.push(['Guizo da Guarda',1]);evadeBonus[index(q)]++;
        }
        if(q===a&&round===1&&guard(q)&&buffs.straw&&!f.second){
          const limit=Math.min(2,a.prep);
          if(limit){
            const used=ask(a,'Guardião de Palha · reforçar a Defesa?',['Manter','1 Preparo · +2 Poder',...(limit===2?['2 Preparo · +4 Poder']:[])]);
            spendPrep(a,used);if(used)parts.push(['Guardião de Palha',2*used]);
          }
        }
        s.cable=false;
        for(const n of [23,37])if(reserve(q,n)&&ready(q,n)&&(!f.disputed)&&(n===23||wild)){
          mark(q,n);if(n===23)s.cable=true;
        }
        return sumPower(parts);
      });
      f.disputed=true;
      for(const q of players)if(attack(other(q))){state(q).warn=round;state(q).opponent=id(other(q))}
      let dice,total,fixed;
      const record=title=>{
        event.rolls.push([title,12,...dice]);total=dice.map((n,i)=>{
          if(title==='Desempate'&&available(players[i],24)){consumeArt(players[i],24);return n+power[i]+1}
          return n+power[i]
        });
        players.forEach((q,i)=>{if(!fixed[i])charge(q,dice[i])});
      };
      for(let j=0;j<30;j++){
        fixed=players.map(q=>!j&&f.fixed[q.id]===round);
        dice=fixed.map(x=>x?12:roll(12));
        for(const [i,q] of players.entries())if(!fixed[i]&&sip(q,'P-14','D12 de Poder '+dice[i]+' · rolar novamente?')){
          event.rolls.push(['D12 anterior',12,dice[i],i]);dice[i]=roll(12);
        }
        record('Poder');
        if(total[0]!==total[1])break;
      }
      if(id(a)===39&&active(a)&&ready(a,39)&&yes(a,'Rajada Imprevista · '+total.join(' × ')+' · rolar seu D12 outra vez?')){
        mark(a,39);dice[0]=die(a,'Rajada');total[0]=dice[0]+power[0];
      }
      if(total[0]!==total[1]){
        const i=Number(total[0]>total[1]),q=players[i];
        if((q.item===5||id(q)===70)&&!f.mirror[q.id]){
          f.mirror[q.id]=true;
          for(const j of [0,1])if(j!==i||id(q)===70){dice[j]=roll(12);fixed[j]=false;charge(players[j],dice[j])}
          event.rolls.push(['Nova disputa',12,...dice]);total=dice.map((n,j)=>n+power[j]);
        }
      }
      const breakTie=()=>{
        for(let j=0;j<30&&total[0]===total[1];j++){
          fixed=[false,false];dice=[roll(12),roll(12)];record('Desempate');
        }
      };
      breakTie();
      if(total[0]<total[1]&&e.chorus){
        delete e.chorus;
        if(a.prep>=2&&leader(a).hp>1&&yes(a,'Coro da Tempestade · '+total.join(' × ')+' · gastar 2 Preparo e 1 ♥ para repetir o D12?')){
          spendPrep(a,2);payHealth(a,1);fixed[0]=false;
          dice[0]=die(a,'Coro');charge(a,dice[0]);total[0]=dice[0]+power[0];breakTie();
        }
      }
      event.totals=total.slice();event.finalDice=dice.slice();
      notes.push('D12 + Poder · '+total.join(' × '));
      margin=Math.abs(total[0]-total[1]);
      if(!margin){notes.push('Empate');return}
      win=total[0]>total[1]?a:b;
      natural=fixed[index(win)]?0:dice[index(win)];
      if(f.second&&f.second!==win.id){notes.push('Ataque Duplo sem acerto');return}
    }
    const lost=other(win);
    event.attacker=index(win);event.move=move(win);
    if(!evade(win,lost,margin,contested))strike(win,lost,natural);
    if(wild&&contested&&lost===a&&once(a,10)&&leader(a).hp)a.prep=Math.min(3,a.prep+1);
  }
  try{
    const bleeding=players.flatMap(q=>q.team.filter(u=>u.b.bleed===round).map(u=>[q,u]));
    if(f.trial===100&&round===1&&a.flask&&yes(a,'Eco do Areal · gastar 1 água para anular o bônus?')){a.flask--;f.waterPaid=true}
    if(f.trial===98&&round%3===0&&a.prep&&a.mission.fires.length&&yes(a,'Apagar um foco por 1 Preparo?')){
      a.mission.fires.pop();f.fires=a.mission.fires.length;spendPrep(a,1)
    }
    resolve();delete f.relay;
    for(const q of players)if(q.story){
      const t=other(q);
      if(!wild&&guard(q)&&move(t)==='burst'&&available(q,35)&&leader(q).hp){consumeArt(q,35);restored(q,leader(q),1)}
      if(!wild&&attack(q)&&guard(t)&&f.announce===q.id)q.prep=Math.min(3,q.prep+2)
      if(f.antler&&q===b&&round===1&&event.attacker===1)restored(q,leader(q),1)
    }
    delete f.announce;
    for(const q of urucum)restored(q,leader(q),1,q===a);
    if(guard(a))a.def=0;
    if(buffs.recoil&&round===1&&leader(a).hp>0&&event.escape==null){
      leader(a).hp=Math.max(1,leader(a).hp-buffs.recoil);notes.push('Recuo · Casca Grossa');delete buffs.recoil;
    }
    if(event.escape!=null)notes.push(players[event.escape].name+' escapou!');
    else{
      for(const [q,u] of bleeding)if(u.b.bleed===round&&u.hp){hurt(q,u,1,false);delete u.b.bleed;notes.push('Sangramento −1')}
      for(const q of players)for(const u of q.team)for(const k of ['curse','mute','bound'])if(u.b[k]<=round)delete u.b[k];
    }
    if(f.guardian&&event.escape==null&&leader(b).hp&&++f.guardian.exchanges%3===0){
      const u=leader(b),before=u.hp;
      u.hp=Math.min(24,u.hp+3);
      for(const key of status(u))delete u.b[key];
      if(f.stun==='wild')delete f.stun;
      notes.push('Florescer das Águas · +'+(u.hp-before)+' de vida');
      event.bloom=true;
    }
    const wolf=players.find(q=>id(q)===52&&attack(q)&&active(q)&&ready(q,52));
    const extra=wolf&&dark&&!f.second&&!f.sleep&&event.escape==null&&players.every(q=>leader(q).hp)&&yes(wolf,'Ataque Duplo · disputar outro D12 sem risco de contra-ataque?');
    f.second=extra?wolf.id:null;if(extra)mark(wolf,52);
    f.last=notes.join(' · ');f.step='fight';if(!extra)f.n++;
    if(!extra)f.moves={};
    delete f.answers;delete f.tape;delete f.question;
    event.notes=notes;
    event.after=players.map((q,i)=>q.team.find(u=>u.id===event.units[i].id)?.hp??0);
    return {a,b,f,event,used};
  }catch(err){if(err!==pending)throw err}
}
