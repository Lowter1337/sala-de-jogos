// Load WebGL only once someone actually joins a match.
let duel;
const closeArena = () => duel?.closeArena();
const silence = () => duel?.silence();
import {treasureView} from './tesouros.mjs';
import {music,unlockSound,output} from './musica.js';
let playback;
import {playFinal} from './finale.mjs';
let closeFinal;
function finale(s){
  closeFinal?.();
  closeFinal=playFinal(s,{image,esc,items,C,pawnArt,map:mapFor(s.mapId).name,fx,earnedXP,
    cue:n=>{if(arenaSound)sound(n)},music});
}
import {coinsFor,catalog} from './progresso.mjs';
import {matchOptions,matchDefaults,matchRules,upcomingEvent,maps,mapFor,docks,portNames} from './mapas.mjs';
import { seteData as D } from './dados.mjs';
import {NAIA,approaches,guardianStats,fighters as C} from './naia.mjs';
import {levels as botLevels,personalities,styles} from './bots.mjs';
import {cards,art,encounters,isAltar,isEncounter} from './feira.mjs';
const {items,pacts}=D;
const glyphs={
  life:'M12 21 3 12C-2 5 7 0 12 7 17 0 26 5 21 12Z',
  steps:'M5 20C2 13 6 4 21 3 18 17 13 20 5 16M2 22 16 8M10 14V9M10 14H15',
  buy:'M12 2 22 12 12 22 2 12ZM12 7 17 12 12 17 7 12Z',
  rise:'M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9ZM4 3V6M2.5 4.5H5.5',
  coin:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 5 17 12 12 19 7 12Z',
  blades:'M3 2 6 3 18 15 15 18 3 6ZM13 19 19 13M17 17 22 22M14 8 19 3 22 2 21 6 16 11M3 13 11 21M7 17 2 22M6 15 9 12',
  credit:'M4 4H20V20H4V16Q10 12 4 8ZM10 8H16M10 12H16M10 16H14',
  hand:'M9 4H20V20H9ZM6 6 2 7 6 21M14.5 8 17 12 14.5 16 12 12Z',
  offer:'M3 10 5 4H19L21 10Q18 14 15 10Q12 14 9 10Q6 14 3 10ZM5 12V20H19V12M10 20V15H14V20',
  team:'M12 17C9 22 3 20 6 16L10 11Q12 9 14 11L18 16C21 20 15 22 12 17ZM7 6a2 3 0 1 0 4 0a2 3 0 1 0-4 0M14 6a2 3 0 1 0 4 0a2 3 0 1 0-4 0M2 10l1 2M22 10l-1 2',
  bag:'M4 20V10Q4 5 9 5H15Q20 5 20 10V20Q12 22 4 20ZM9 5V2H15V5M8 19V13H16V19M7 9H17',
  log:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
  route:'M5 20Q1 20 2 16T8 13H16Q22 13 22 9T17 5H12M15 2 12 5 15 8M6 20a2 2 0 1 1 4 0a2 2 0 1 1-4 0',
  compass:'M12 1 15 9 23 12 15 15 12 23 9 15 1 12 9 9ZM5 8Q6 6 8 5M16 5Q18 6 19 8M19 16Q18 18 16 19M8 19Q6 18 5 16M12 9 14 12 12 15 10 12Z'
};
function iconOf(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" class="rune '+k+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+glyphs[k]+'"/></svg>'}
const hearts=n=>'<i class="hearts" aria-label="'+n+' vidas">'+Array.from({length:state?.rules?.hearts??3},(_,i)=>i+1).map(j=>'<i class="'+(j<=n?'whole':'empty')+'">'+iconOf('life')+'</i>').join('')+'</i>';
function eligibleRival(p,q,i){
  return p!==q&&q.pos===i&&!q.restoring&&!q.bounty?.protected&&!q.bounty?.blocked&&!p.effects?.truce&&!p.duels?.includes(q.id);
}
function bountyLabel(q){
  const b=q.bounty;
  if(!b)return '';
  if(b.taken)return 'Bônus já recebido nesta rodada';
  return [b.gold&&'+2 ouro',b.pe&&'+2 evolução'].filter(Boolean).join(' · ')||'Sem bônus por entregas';
}
function duelBoard(){
  const p=mine(),s=state;
  const rows=s.seats.filter(q=>q!==p).sort((a,b)=>b.delivered.length-a.delivered.length).map(q=>{
    const unit=q.team[0],route=s.travel[q.pos],here=q.pos===p.pos;
    const status=q.restoring?'Em recuperação':q.bounty.protected?'Proteção de renascimento':house(q.pos).icon==='santuario'?'Santuário seguro':
      q.bounty.blocked?'Proteção contra você até o próximo turno de '+esc(q.name):p.duels?.includes(q.id)?'Já desafiado neste turno':p.effects?.truce?'Trégua ativa':'';
    return '<article>'+image('c'+unit.id,'duelPortrait')+'<div><h3>'+esc(q.name)+' · '+q.delivered.length+(s.prestige?'':'/'+s.rules.goal)+' entregas</h3>'+
      '<span>'+hearts(q.hp)+' '+q.hp+'/'+s.rules.hearts+' · '+esc(C[unit.id].name)+' · '+unit.hp+' de resistência</span>'+
      '<span>'+(q.item==null?'Sem objetivo em mãos':esc(items[q.item][0]))+'</span>'+
      '<b>'+bountyLabel(q)+'</b>'+(status?'<span class="duelShield">'+status+'</span>':'')+'</div>'+
      '<button data-spot="'+q.pos+'">Ver casa · '+(here?'aqui':route?stepCount(route.cost):'sem rota')+'</button></article>';
  });
  return '<div class="duelBoard"><small>MATA DOS ENCANTOS · RODADA '+Math.ceil(s.turn/s.seats.length)+'</small><h2>Duelos e recompensas</h2>'+
    (p.banked?'<p>Próximo turno · +'+p.banked.pc+' Compra e +'+p.banked.mv+' movimento.</p>':'')+
    (p.bounty.protected?'<p>Você está protegido de desafios até o fim deste turno.</p>':'')+
    '<p>Vitória · +2 Compra e +1 movimento. Cada criatura derrotada rende 1 ouro. O bônus por entregas soma uma vez por rival a cada rodada.</p>'+
    rows.join('')+'<p>Desafiar custa 1 de Compra. Reserve mais 1 para tomar um objetivo se vencer na mesma casa e estiver sem item.</p><button data-guide="regras">Regras de recompensa</button></div>';
}
function pawnArt(player){
  return player.cosmetics?.figure?'mini-'+player.cosmetics.figure:files[player.pawn];
}
function outfit(q){
  const {frame='',banner=''}=q.cosmetics||{};
  return 'data-trim="'+esc(frame)+'" data-land="'+esc(banner)+'"';
}
function travelers(s,self=false){
  return s.seats.map((q,i)=>{
    if((q.id===s.me)!==self)return "";
    const count=q.delivered.length,unit=q.team[0];
    const style=s.players[i].style;
    const pp=s.prestige,score=s.players[i].score
    return '<button title="'+esc(style?.title||q.name)+'" data-frame="'+(style?.frame||'')+'" '+outfit(s.players[i])+' class="player '+(q.id===s.active?'active':'')+(pp&&score>=pp.target?' ascending':'')+'" '+(pp?'data-prestige="'+esc(q.id)+'"':'data-seat="'+i+'"')+'>'+image(pawnArt(s.players[i]))+
      '<div><b>'+esc(q.name)+(q.id===s.me?' · você':'')+'</b><span>'+(q.restoring?'Recuperando':C[unit.id].name)+'</span>'+hearts(q.hp)+'</div>'+
      (q.item!=null?image('item'+q.item):'')+(pp?'<b class="ppMeter">'+(score>=pp.target?'✦ ':'')+score+' PP<progress max="'+(pp.target||Math.max(1,...s.players.map(t=>t.score)))+'" value="'+score+'"></progress></b>':'<b><i class="gems" aria-label="'+count+' de '+s.rules.goal+' encantos">'+Array.from({length:s.rules.goal},(_,i)=>i+1).map(j=>'<i class="'+(j<=count?'found':'')+'"></i>').join('')+'</i><span>'+s.players[i].score+' pts</span></b>')+'</button>';
  }).join('');
}
function portraits(p){
  return p.team.map((u,i)=>{
    const c=C[u.id],max=c.stats[1]+(!i&&p.item===0?2:0);
    return `<button class="portrait" data-unit="${i}">${image('c'+u.id)}<div><small>${i?'Reserva':'✦ Líder'} · ${c.el}</small><strong>${c.name}</strong><label><meter min="0" max="${max}" value="${u.hp}"></meter> ${u.hp}/${max}</label></div></button>`;
  }).join('');
}
function handGain(k,pc){
  const starter={'IN-01':'2 ➤','IN-02':'1 ➤','IN-03':'2 ◈','IN-04':'2 ◈','IN-05':'1 ◈','IN-06':'1 ◈','IN-09':'1 ✧','IN-10':'◈ / ➤'};
  return ['IN-07','IN-08'].includes(k)?'⚠':starter[k]?'+'+starter[k]:pc?'+'+pc+' ◈':'Ação';
}
const key='sete-encantos', $=s=>document.querySelector(s), screen=$('#screen'),modal=$('#modal');
const files=['saci','iara','caipora','boitata'],titles=['Saci','Iara','Caipora','Boitatá'];
const image=(id,cls='')=>{const src=({c98:'missao-06',c99:'missao-19',c100:'missao-22'})[id]||art[id]||id;return `<img class="${cls}" src="/sete/${src}.webp" alt="">`};
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const names={santuario:'Santuário','casa-neutra':'Clareira',agua:'Água',sombra:'Escuridão','mata-fechada':'Mata fechada','batalha-obrigatoria':'Batalha selvagem','acampamento-abandonado':'Baú da mata','altar-garrafa-do-saci':'Jarro do Saci',comerciante:'Comerciante',descanso:'Descanso'};
const terrains={'rota-agua':'Água','rota-normal':'Trilha','rota-mata-fechada':'Mata fechada','rota-escuridao':'Escuridão'};
const terrainMap=()=>mapFor(state?.mapId);
const house=i=>terrainMap().houses.find(h=>h.id===i),place=i=>terrainMap().dunes?.[i]?(state.desert?.city===i?'Cidade Soterrada':'Dunas '+(i===25||i===35?'dos ':'do ')+terrainMap().dunes[i]):terrainMap().wells?.[i]?.name||(state?.desert&&house(i).icon==='casa-neutra'?'Caatinga':state?.lake&&docks[i]?'Porto '+portNames[i]:names[house(i).icon]||'Ponto '+Number(house(i).icon.slice(-2)));
const stats=u=>`${C[u.id].el} · ⚔ ${C[u.id].stats[0]} &nbsp; ♥ ${u.hp} &nbsp; ◇ ${C[u.id].stats[2]}`;
const act=(action,label,data={},disabled=false,cls='')=>`<button class="${cls}" data-do="${action}" data-info="${esc(JSON.stringify(data))}" ${disabled?'disabled':''}>${label}</button>`;
let engine,localTable;
let state,token,board,loading=false,focused,tab='hand',busy=false,msgTimer,prev='',polling=false,revision=0;
let code=(new URLSearchParams(location.search).get('sala')||'').toUpperCase();
let pick={pawn:0,home:2,starter:7},changing=false;
const mine=()=>seat(state.me),seat=id=>state.seats.find(p=>p.id===id),who=id=>esc(state.players.find(p=>p.id===id)?.name);
const myTurn=()=>!isBot()&&state.active===state.me&&!state.fight&&!state.waypoint&&!state.decision&&!state.lossChoice&&!state.returnChoice&&!state.pact&&!mine().peek&&state.phase==='expedition';
const pact=k=>pacts.find(x=>x[0]===k);
function toast(s){clearTimeout(msgTimer);$('#toast').textContent=s;msgTimer=setTimeout(()=>$('#toast').textContent='',4200);}
function show(html){stopDrag();modal.innerHTML='<button class="x" data-close aria-label="Fechar">×</button>'+html;modal.setAttribute('aria-label',modal.querySelector('h2,h3')?.textContent.trim()||'Detalhes da partida');if(!modal.open)modal.showModal();modal.scrollTop=0;}
let fx=localStorage.getItem('sete-fx')!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
function effects(){document.body.classList.toggle('still',!fx);$('#effects').setAttribute('aria-pressed',String(fx));$('#effects').textContent=fx?'Efeitos ligados':'Efeitos desligados';}
effects();
let audio,arenaSound=localStorage.getItem('sete-arena-sound')!=='off';
const battleAudio=()=>fx&&arenaSound?audio:null;
document.addEventListener('click',()=>{audio=unlockSound()},true);
function sound(freq){
  if(!fx||!audio)return;
  for(const [i,pitch] of [freq,freq*1.5].entries()){
    const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+i*.075;
    o.frequency.value=pitch;o.connect(v);v.connect(output(audio));v.gain.setValueAtTime(.045,t);v.gain.exponentialRampToValueAtTime(.0001,t+.33);o.start(t);o.stop(t+.35);
  }
}
async function api(path,data){
  const r=await fetch('/api/'+path,{method:data?'POST':'GET',headers:{...salaLive.headers(path),'Content-Type':'application/json','x-room':code,'x-player':token||''},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(16000)});
  const result=r.status===204?null:await r.json();
  salaLive.read(r);
  if(!r.ok)throw Object.assign(new Error(result.error||'Não foi possível entrar.'),{status:r.status});
  return result;
}
$('header>b').innerHTML=iconOf('compass')+' Sete Encantos';
function home(){
  salaLive.sync(null);
  music('');
  screen.innerHTML=`<section class="intro">
    <div class="story"><small>Folclore brasileiro &nbsp; ✦ &nbsp; 2 a 4 jogadores</small>
    <h1>Sete<br><em>Encantos</em></h1><div class="flourish">${iconOf('compass')}</div><p>Nas trilhas da mata, desperte as lendas do Brasil e leve os encantos ao santuário.</p>
    <div class="heroes">${files.map(f=>image(f)).join('')}</div></div>
    <form class="panel signin" id="login"><small>${iconOf('compass')} Prévia jogável</small><h2>${code?'Entrar na sala':'Reúna sua turma'}</h2>
      <label>Seu nome<input name="name" maxlength="24" required placeholder="Como quer ser chamado?" value="${esc(localStorage.getItem('sete-name'))}"></label>
      <label>Convite <span>· opcional</span><input name="code" maxlength="6" placeholder="Código da sala" value="${esc(code)}"></label>
      <label class="check"><input type="checkbox" name="public" checked> Mostrar sala e meu nome no catálogo</label>
      <button class="gold" type="submit">${code?'Entrar na sala':'Criar sala'} →</button><button type="button" data-local>Jogar neste computador · Amigos e bots</button><button type="button" data-how>Conhecer as regras</button><button type="button" data-journal>✦ Bestiário e títulos</button><button type="button" data-journal="career">Minha jornada · Nível e conquistas</button><button type="button" data-journal="shop">Loja de Encantos</button>
    </form></section>`;
  const form=$('#login');
  salaLive.entry(form);
  const update=()=>{const join=!!form.elements.code.value.trim();form.querySelector('.gold').textContent=(join?'Entrar na sala':'Criar sala')+' →';form.querySelector('.check').hidden=join;};
  form.elements.code.oninput=update;update();
  form.onsubmit=async e=>{
    e.preventDefault();if(busy)return;busy=true;
    const name=form.elements.name.value.trim();code=form.elements.code.value.trim().toUpperCase();
    const btn=form.querySelector('.gold');btn.disabled=true;btn.textContent='Abrindo a trilha…';
    try{
      const r=await api(code?'join':'create',{game:key,code,name,publicRoom:form.elements.public.checked});
      code=r.state.code;token=r.token;localStorage.setItem('sete-name',name);localStorage.setItem('nota-secreta:'+code,token);
      localStorage.setItem('sala:resume-room',JSON.stringify({code,game:key}));
      history.replaceState(null,'','?sala='+code);sync(r.state);
    }catch(e){toast(e.message);}finally{busy=false;btn.disabled=false;update();}
  };
}
async function receive(s){
  const j=s.journey,table=$('#table');
  if(j&&board?.animateRoute&&table&&fx&&!document.hidden&&state?.turn===s.turn&&
     state.serial<j.serial&&seat(j.who)?.pos===j.from){
    const prior=busy;busy=true;table.inert=true;
    $('#center')?.replaceChildren();
    try{
      await board.animateRoute(j,leg=>{
        if(j.who===s.me){
          const count=$('.resources span:nth-child(2) b');
          if(count)count.textContent=leg.mv;
        }
      });
    }catch(err){console.error(err)}
    finally{table.inert=false;busy=prior}
  }
  if(j?.who===s.me)focused=j.legs.at(-1).to;
  sync(s);
}
let botTimer,botPaused=false,botFast=false;
const isBot=()=>!!localTable&&engine.botTurn(localTable);
function scheduleBot(){
  clearTimeout(botTimer);
  if(!isBot()||botPaused)return;
  botTimer=setTimeout(()=>{
    if(!isBot()||botPaused)return;
    if(document.hidden||playback||busy||modal.open)return scheduleBot();
    send('bot',{},true);
  },(state.fight?1050:540)/(botFast?3:1));
}
function showTreasure(index=0){
  if(isBot()||!state.treasures?.[index])return;
  const html=treasureView(state.treasures,index,{esc,image,pact,act,C,cards,decision:state.decision,
    canChoose:!!state.pact&&state.pact===state.treasures[index].pact&&!state.decision&&!state.fight&&state.me===state.active});
  if(html)show(html);
}
async function send(action,data={},automatic=false){
  if(isBot()!==automatic)return;
  if(busy)return;busy=true;revision++;
  try{
    const prior=state.treasures?.[0],actor=state.me;
    const payload={action,...data,serial:state.serial,turn:state.turn,n:state.fight?.n,step:state.fight?.step};
    let s;
    if(localTable){
      const next=automatic?engine.playBot(localTable):engine.playLocal(localTable,payload);
      const switched=next.who!==localTable.who;
      s=engine.tableView(next);engine.saveLocal(next);localTable=next;
      if(switched){
        stopDrag();modal.innerHTML='';clearTimeout(msgTimer);$('#toast').textContent='';
        focused=undefined;tab='hand';changing=false;planning=false;
        if(s.phase==='lobby')window.scrollTo(0,0);
      }
    }else s=await api('action',payload);
    modal.close();if(action==='pick')changing=false;
    if(action==='walk')focused=data.to;
    if(action==='lake'||action==='tear')focused=undefined;
    if(action==='lose-creature')focused=undefined;
    if(action==='shop'&&!s.waypoint)tab='bag';
    if(['end','rest','start','reset'].includes(action))tab='hand';
    if(action==='evolve')sound(660);else if(action!=='fight')sound(320);
    await receive(s);
    const reward=s.treasures?.[0];
    if(!automatic&&s.phase==='expedition'&&s.me===actor&&reward&&reward.serial!==prior?.serial&&!s.fight)showTreasure();
    if(s.seats&&innerWidth<931&&(s.story?.task||s.waypoint||s.decision||s.fight||mine()?.peek))$('#center')?.scrollIntoView({block:'nearest'});
    if(action==='walk'&&innerWidth<700)board?.control('focus');
  }catch(e){
    if(modal.open)modal.close();
    if(automatic){botPaused=true;game();console.error(e)}
    toast(e.message);
  }finally{busy=false;scheduleBot()}
}
async function poll(){
  if(localTable||!token||busy||polling||document.hidden)return;
  const rev=revision;polling=true;
  try{const s=await api('state');if(s&&rev===revision)await receive(s);}
  catch(e){
    if(localTable)return;
    if([401,404].includes(e.status)){token=null;localStorage.removeItem('nota-secreta:'+code);home();toast(e.message);}
    else toast('Reconectando à mesa…');
  }finally{polling=false;}
}
function sync(s){
  salaLive.sync(localTable?null:s);
  const check=JSON.stringify(s);if(prev===check)return;prev=check;
  stopDrag();const last=state;state=s;
  if(s.phase!=='finished'){closeFinal?.();closeFinal=null}
  if(last?.phase!==s.phase||last?.turn!==s.turn){
    if(last)modal.close();focused=undefined;
    if(s.phase==='expedition'&&s.active===s.me){tab='hand';sound(530);toast(localTable?'Vez de '+s.players.find(q=>q.id===s.me).name:s.turn===1?'Sua vez! Arraste o peão até o destino para seguir a rota.':'Sua vez de explorar!');}
  }
  if(s.phase==='lobby'){
    playback=null;closeArena();music('');
    if(board){board.dispose();board=null;}
    if(last?.phase!=='lobby'||last.me!==s.me){
      const me=s.players.find(q=>q.id===s.me);
      pick={pawn:me.pawn??files.findIndex((_,i)=>!s.players.some(q=>q.pawn===i)),home:me.home??2,starter:me.starter??7};
    }
    lobby();return;
  }
  if(last?.seats&&s.exchange&&s.exchange.id!==last.exchange?.id&&s.exchange.id>last.serial&&fx){
    const prevSides=[last.fight?.a,last.fight?.b].map(id=>last.seats.find(q=>q.id===id));
    playback={...s.exchange,units:s.exchange.units.map((t,i)=>{
      const prior=prevSides[i]?.team[0]??last.fight?.wild;
      return arenaUnit({...t,b:prior?.id===t.id?prior.b:t.b},prevSides[i]);
    })};
  }
  if((s.fight&&!last?.fight)||s.fight?.question||s.decision||s.lossChoice||s.returnChoice){modal.close();if(arenaSound)sound(170);}
  if(modal.open&&modal.querySelector('.duelBoard')&&!s.fight&&s.mapId==='mata'){
    const scroll=modal.scrollTop;
    modal.querySelector('.duelBoard').outerHTML=duelBoard();
    modal.scrollTop=scroll;
  }
  if(last?.fight&&!s.fight && s.phase==='expedition'){
    const events=s.log.slice(0,5).filter(v=>!last.log.includes(v));
    if(events.length)toast(events.slice(0,2).join(' · '));
  }
  if(last?.seats&&s.transition?.serial>last.serial&&s.phase==='expedition'&&!s.fight){
    showEvolution(s.transition);
  }
  if(last?.serial!==s.serial&&last?.log?.[0]!==s.log[0]&&last?.turn===s.turn&&!s.fight&&!last?.fight)toast(s.log[0]);
  game();
  if(s.phase==='finished'){
    if(last?.phase!=='finished'){modal.close();clearTimeout(msgTimer);$('#toast').textContent='';finale(s)}
    return;
  }
  if(s.prestige&&last?.prestige){
    if(modal.open&&modal.querySelector('.ppSheet')){
      const scroll=modal.scrollTop
      showPrestige(modal.querySelector('[data-prestige][aria-pressed=true]')?.dataset.prestige)
      modal.scrollTop=scroll
    }
    const ready=!s.rules.roundLimit&&s.prestige.players.find(q=>q.total>=s.prestige.target&&last.prestige.players.some(v=>v.id===q.id&&v.total<s.prestige.target))
    if(ready)toast(s.players.find(p=>p.id===ready.id).name+' pode fazer o Ritual de Ascensão! 5 de Compra em um santuário.')
  }
  announceMoon(s,last);
  if(s.story&&last?.me===s.me&&s.mission.count>last.mission?.count)toast('✓ '+tales[s.mission.id-1].capitulos[s.mission.count-1].titulo+' · abra o diário');
  if(!s.story&&s.mission?.done&&last?.me===s.me&&last?.mission&&!last.mission.done)toast('Missão concluída · '+s.mission.name+' · +2 de evolução');
  if(last?.seats&&s.world&&s.world.round!==last.world?.round&&s.phase==='expedition')announceEvent(s);
  if(modal.open&&modal.querySelector('.moonPanel'))moonPanel();
  const open=modal.open&&modal.querySelector('.book');
  if(open&&last?.serial!==s.serial){
    const scroll=open.querySelector('article').scrollTop;
    const index=+open.dataset.index,page=open.dataset.section;
    const expanded=[...open.querySelectorAll('details[open] summary')].map(n=>n.textContent);
    openBook(index,page);
    for(const el of modal.querySelectorAll('details'))el.open=expanded.includes(el.querySelector('summary').textContent);
    modal.querySelector('article').scrollTop=scroll;
  }
  if(fx&&last?.turn===s.turn&&last.seats&&s.serial!==last.serial){
    const before=last.seats.find(q=>q.id===s.me),now=mine();
    if(before)for(const [i,key] of ['hp','mv','pc','pe','gold','prep','credit'].entries()){
      const amount=now[key]-before[key],slot=$('.tokens').children[i];
      if(!amount||!slot)continue;
      const marker=document.createElement('b');
      marker.className='gain'+(amount<0?' spent':'');
      marker.textContent=(amount>0?'+':'')+amount;
      slot.append(marker);
      setTimeout(()=>marker.remove(),1150);
    }
  }
}
const invite=()=>localTable?`<button data-local-menu class="code">Local · ${who(state.me)} ☰</button>`:`<button data-copy class="code" title="Copiar convite">Sala ${esc(code)} ⧉</button>`;
import {livro} from './lendas.mjs';
const tales=livro.missoes,relicStory=id=>livro.artefatos[id-1]
const storyTitles={gift:'Escolha seu prêmio',replace:'Troque uma poção ou recuse a nova',duplicate:'Escolha um novo artefato',next:'Escolha sua próxima história',prank:'Prepare uma travessura',tele:'Escolha um Encanto para viajar',seed:'Quem leva a semente?',slots:'Marque até duas ofertas',order:'Qual carta fica por cima?',claim:'Qual custo você anuncia?',shield:'Quem recebe a proteção?',return:'Devolva uma carta ao topo',bottom:'Troque pela carta do fundo',mark:'Marque um destino',wildOrder:'Escolha o próximo encontro',split:'Qual carta fica no topo?',recover:'Recupere uma ação',remove:'Remova uma carta',heal:'Distribua a cura',well:'Escolha uma fonte',secret:'Revele um Encanto',reserve:'Escolha a reserva'}
function taleCards(choices,next=false){
 return '<div class="tales">'+choices.map((t,i)=>{
  const m=tales[t.id-1],a=relicStory(m.artefato),active=state.chosen===t.key
  return '<article class="'+(active?'picked':'')+'">'+image(t.art)+'<div><small>'+m.dificuldade+' · '+m.tema+'</small><h3>'+m.nome+'</h3><p>'+m.lore+'</p><details><summary>3 capítulos · '+m.moedas+' moedas</summary>'+m.capitulos.map(c=>'<p><b>'+c.titulo+'</b><br>'+c.objetivo+'</p>').join('')+'<p>'+a.nome+' · '+a.efeito+'</p></details>'+act(next?'story':'mission',active?'✓ Selecionada':'Escolher missão',next?{choice:i}:{key:t.key},next&&!storyTurn(state),active?'gold':'')+'</div></article>'
 }).join('')+'</div>'
}
const storyTurn=s=>!isBot()&&s.active===s.me&&s.phase==='expedition'&&(!s.waypoint||s.story?.task);
const taleFaces=new Map(Object.entries(cards).map(([k,c])=>[c[0],k]))
function storyButtons(s,detailed=false){
 if(detailed&&s.story.task&&s.story.options.length<=6&&s.story.options.some(o=>taleFaces.has(o.title))){
  return s.story.options.map(({title},choice)=>{
   const k=taleFaces.get(title)
   const content=k?image(k)+'<span><b>'+esc(title)+'</b>'+esc(cards[k][4])+'</span>':esc(title)
   return act('story',content,{choice},!storyTurn(s)||!!s.fight||!!s.decision||!!s.pact||!!mine().peek||!!s.returnChoice||!!s.lossChoice,'taleGift')
  }).join('')
 }
 return s.story.options.map(({title,kind},choice)=>act('story',esc(title),{choice},!storyTurn(s)||!!s.fight||!!s.decision||!!s.pact||!!mine().peek||!!s.returnChoice||!!s.lossChoice,kind==='rival'?'danger':kind==='mission'?'gold':'')).join('')
}
function taleBook(s,t){
 const m=tales[t.id-1],a=relicStory(m.artefato),b=s.story,extra=m.extra&&relicStory(m.extra.artefato)
 const meta=[t.mark?'Destino · '+place(t.mark):'',t.rival?'Alvo · '+who(t.rival):'',t.n?'Progresso · '+t.n:'',t.visits?'Marcas · '+t.visits:'',b.house?'Compra para casas · '+b.house:''].filter(Boolean)
 return '<article class="taleBook"><header>'+image(t.art)+'<div><small>DIÁRIO SECRETO &nbsp; / &nbsp; '+m.dificuldade+'</small><h2>'+m.nome+'</h2><p>'+m.lore+'</p></div></header>'+
 (b.task?'<h3>'+(storyTitles[b.task]||'Escolha sua recompensa')+'</h3>':'')+
 (b.task==='next'?taleCards(b.choices,true):'<div class="row">'+storyButtons(s,true)+'</div>')+
 '<b>'+meta.join(' &nbsp; · &nbsp; ')+'</b><div class="taleSteps">'+m.capitulos.map((c,i)=>'<section class="'+(i===t.count?'now':'')+'"><small>'+(i<t.count?'✓ CONCLUÍDO':i===t.count?'EM CURSO':'CAPÍTULO '+(i+1))+'</small><h3>'+c.titulo+'</h3><p>'+c.objetivo+'</p><b>'+c.recompensa+'</b></section>').join('')+'</div>'+
 '<p><b>Rivais</b> · '+m.interferencia+'</p>'+b.marks.map(r=>'<p>'+esc(r.name)+' · '+r.sites.map(id=>place(id)).join(', ')+(r.offers.length?' · Ofertas '+r.offers.join(', '):'')+'</p>').join('')+
 '<section><small>+10 XP &nbsp; / &nbsp; +'+m.moedas+' MOEDAS DE ENCANTO</small><h3>'+a.nome+'</h3>'+a.efeito+(extra?'<p><b>Feito extra · '+extra.nome+'</b> — '+m.extra.feito+' '+extra.efeito+'</p>':'')+'</section>'+
 '<h3>Artefatos · '+b.active.length+'/3 equipados</h3>Troque no início do turno. Os artefatos duram até o fim da partida.'+b.bag.map(id=>'<p><b>'+(b.active.includes(id)?'◆ ':'◇ ')+relicStory(id).nome+'</b> · '+relicStory(id).efeito+'</p>').join('')+
 '<h3>Jornada · '+b.done.length+' missões · '+b.coins+' moedas</h3>'+b.history.map(h=>'<p>'+esc(h)+'</p>').join('')+'</article>'
}
function showMission(){
 if(state.story)return show(taleBook(state,state.mission))
 if(state.choices?.[0]?.id)return show('<article class="taleBook"><small>SETE ENCANTOS &nbsp; / &nbsp; SÓ VOCÊ VÊ</small><h2>Escolha sua história</h2><p>Complete três capítulos para receber um artefato exclusivo. Você pode trocar de missão até a partida começar.</p>'+taleCards(state.choices)+'</article>')
  const s=state,t=s.mission;
  if(t){
    show('<article class="questDetail"><small>MISSÃO SECRETA · SÓ VOCÊ VÊ</small><h2>'+t.name+'</h2>'+image('c'+t.art)+'<p>'+t.rule+'</p><progress max="'+t.target+'" value="'+t.count+'" aria-label="Progresso da missão"></progress><b>'+t.count+' / '+t.target+(t.done?' · Concluída! Você recebeu 2 de evolução.':' · Recompensa de 2 pontos de evolução')+'</b></article>');
    return;
  }
  if(!s.choices?.length)return;
  show('<article class="questDetail"><small>SÓ VOCÊ VÊ</small><h2>Escolha sua missão</h2><p>Ganhe 2 pontos de evolução ao concluir. Você pode mudar a escolha até a partida começar.</p><div class="questCards">'+s.choices.map(t=>
    act('mission',image('c'+t.art)+'<b>'+t.name+'</b><span>'+t.rule+'</span><strong>'+(s.chosen===t.key?'✓ Selecionada':'Escolher')+'</strong>',{key:t.key},false,s.chosen===t.key?'chosenQuest':'')).join('')+'</div></article>');
}
const units=(n,one,many)=>n+' '+(n===1?one:many);
const eventText=n=>!n?'Desligados':n===1?'Toda rodada, desde a 2ª':'A cada '+n+' rodadas';
const mythText=n=>n==='deck'?'Baralho original':n===0?'Sem míticas':n+'% por encontro';
const stepText=n=>n?'+'+units(n,'passo','passos'):'Sem bônus';
import {awards,laurels} from './prestigio.mjs';
function ppRules(target,limit){
 return (limit?'<p>Cada jogador terá <b>'+limit+' turnos</b>. Ao fim da última rodada, vence quem tiver mais Prestígio. Líderes empatados dividem a vitória. Não há ritual.</p>':'<p>Chegue a <b>'+target+' PP</b> e gaste <b>5 de Compra</b> em qualquer santuário para realizar o Ritual de Ascensão. Sem limite de rodadas. Se perder um título e cair abaixo da meta, recupere os pontos antes do ritual.</p>')+
 '<p>Cada Encanto volta oculto a um ponto livre do D12 três rodadas depois da entrega. Missões pontuam quando ativadas na sala.</p>'+
 '<details><summary>Como ganhar e perder Prestígio</summary>'+Object.values(awards).map(([name,v])=>'<div class="ppLine">'+name+'<b>'+(v==null?'Valor do item':(v>0?'+':'')+v+' PP')+'</b></div>').join('')+
 '<p>Nocaute, eliminação e roubo pontuam uma vez por adversário e categoria na rodada. A eliminação do líder isolado rende mais 5 PP. Penalidades reduzem apenas os pontos próprios, até zero.</p></details>'+
 '<details><summary>Seis títulos em disputa</summary><p>O líder isolado de cada categoria recebe o bônus enquanto estiver à frente. Um empate suspende o bônus.</p>'+
 laurels.map(([key,label,v])=>'<div class="ppLine">'+label+' · '+ppCategory[key]+'<b>+'+v+' PP</b></div>').join('')+'</details>'
}
const ppCategory={capture:'capturas',duel:'duelos vencidos',delivery:'entregas',mission:'missões',evolution:'evoluções',myth:'míticas derrotadas'}
function showPrestige(id){
 const s=state,d=s.prestige
 if(!d)return
 const rows=[...d.players].sort((a,b)=>b.total-a.total)
 const row=rows.find(r=>r.id===id)||rows.find(r=>r.id===s.me)
 const round=Math.ceil(s.turn/rows.length)
 show('<article class="ppSheet"><small>PRESTÍGIO · RODADA '+round+'</small><h2>Mestre das Histórias</h2>'+
 (s.rules.roundLimit?'<p>Rodada '+round+' de '+s.rules.roundLimit+' · Vence o maior Prestígio</p>':'<p>Meta de '+d.target+' PP · Ritual por 5 de Compra no santuário</p>')+
 rows.map(r=>'<button data-prestige="'+esc(r.id)+'" aria-pressed="'+(r===row)+'">'+image(pawnArt(s.players.find(p=>p.id===r.id)))+
 '<span><b>'+who(r.id)+'</b><progress max="'+(d.target||Math.max(1,rows[0].total))+'" value="'+r.total+'"></progress></span><strong>'+(r.total>=d.target?'✦ ':'')+r.total+' PP</strong></button>').join('')+
 '<button data-book="'+s.seats.findIndex(q=>q.id===row.id)+'" data-page="all">Ver baralho e itens</button><h3>'+who(row.id)+' · '+row.base+' PP próprios + '+(row.total-row.base)+' de títulos</h3>'+
 (Object.entries(row.sources).map(([k,v])=>'<div class="ppLine">'+awards[k][0]+' × '+v.times+'<b>'+(v.value>0?'+':'')+v.value+' PP</b></div>').join('')||'<p>Nenhuma ação pontuada ainda.</p>')+
 '<h3>Títulos disputados</h3>'+laurels.map(([k,label,v])=>{
   const owner=rows.find(r=>r.titles.includes(k))
   return '<div class="ppLine"><span>'+label+' · +'+v+'<br>'+ppCategory[k]+' de '+who(row.id)+' · '+(row.counts[k]||0)+'</span><b>'+(owner?who(owner.id):'Em disputa')+'</b></div>'
 }).join('')+
 (d.returns.length?'<h3>Retorno dos Encantos</h3><p>'+d.returns.map(r=>'Rodada '+r).join(' · ')+'</p>':'')+
 '<details><summary>Últimas pontuações</summary>'+d.recent.map(v=>'<div class="ppLine">T'+v.turn+' · '+who(v.id)+' · '+v.label+'<b>'+v.delta+' PP</b></div>').join('')+'</details>'+ppRules(d.target,s.rules.roundLimit)+'</article>')
}
function customRules(s,owner){
  const standard=matchRules(s.mapId);
  const stories=s.rules.mode==='stories',target=s.rules.pp||150;
  const fields=[
    ...(stories?[]:[['goal','Objetivos para vencer',n=>units(n,'entrega','entregas')]]),
    ['hearts','Corações iniciais',n=>units(n,'coração','corações')],
    ['steps','Movimento por turno',n=>n==='map'?'Mapa · '+stepText(standard.steps):stepText(n)],
    ['interval','Eventos da jornada',n=>n==='map'?(standard.interval===1?'Mapa · toda rodada':'Mapa · a cada 3 rodadas'):eventText(n)],
    ['myths','Criaturas míticas',mythText]
  ];
  const custom=stories||fields.some(([key])=>s.settings[key]!==matchDefaults[key]);
  return `<section class="matchRules"><div><h3>Regras da partida</h3>
    ${owner?act('setting','Restaurar padrão',{key:'defaults'},!custom):'<small>Definidas pelo anfitrião</small>'}</div>
    <div class="ppModes" aria-label="Modo de jogo">${['Resgate dos Encantos','Mestre das Histórias'].map((title,i)=>act('setting',title,{key:'mode',value:matchOptions.mode[i]},!owner||stories===!!i,stories===!!i?'selectedMode':'')).join('')}</div>
    ${stories?'<h4>Fim da partida</h4><div class="ppModes">'+matchOptions.roundLimit.map(value=>{const selected=value===(s.rules.roundLimit||0);return act('setting',value?value+' rodadas':'Meta de PP',{key:'roundLimit',value},!owner||selected,selected?'selectedMode':'')}).join('')+'</div>':''}
    ${stories&&!s.rules.roundLimit?'<div class="ppGoal"><label>Meta de Prestígio<input aria-label="Meta personalizada em PP" type="number" min="1" max="99999" value="'+target+'" data-setting="pp" '+(!owner?'disabled':'')+'></label><div>'+matchOptions.pp.map(value=>act('setting',value+' PP',{key:'pp',value},!owner||value===target,value===target?'selectedMode':'')).join('')+'</div></div>':''}
    <div class="ruleGrid">${fields.map(([key,label,format])=>`<label>${label}
      <select data-setting="${key}" ${owner?'':'disabled'}>${matchOptions[key].map(v=>`<option value="${v}" ${s.settings[key]===v?'selected':''}>${format(v)}</option>`).join('')}</select></label>`).join('')}</div>
    ${stories?ppRules(target,s.rules.roundLimit):'<p>Se os sete encantos forem entregues sem atingir a meta, vence a maior pontuação.</p>'}
    <details><summary>Como funcionam os ajustes?</summary><p>Os corações também definem o limite de cura e a vida ao retornar. O bônus de passos substitui o do mapa. A opção Mapa acompanha a escolha do tabuleiro.</p>
    <p>Eventos duram uma rodada. O primeiro pode sair a partir da segunda. As marés, a seca e os guardiões mantêm seus ciclos.</p>
    <p>A chance de mítica vale após os dois encontros protegidos de cada viajante, enquanto houver míticas disponíveis. Não afeta a vitrine ou os guardiões. Ao definir uma porcentagem, o evento Despertar ancestral sai do sorteio.</p></details></section>`;
}
screen.addEventListener('change',e=>{
  const key=e.target.dataset.setting;
  if(!key)return;
  if(key==='pp'&&(!e.target.value||!e.target.checkValidity())){e.target.value=state.rules.pp;toast('Escolha entre 1 e 99.999 PP.');return}
  const value=key==='pp'?Number(e.target.value):matchOptions[key].find(v=>String(v)===e.target.value);
  e.target.value=key==='pp'?state.rules.pp:state.settings[key];
  if(!busy&&state.me===state.host)send('setting',{key,value});
});
function boardChoices(s,owner){
  return '<section class="atlasChoice"><small>Tabuleiro da partida</small>'+maps.map(m=>{
    const points=Object.fromEntries(m.houses.map(h=>[h.id,h]));
    const mini='<svg viewBox="0 0 1260 850" aria-hidden="true">'+m.links.map(({a,b})=>'<path d="M'+points[a].x+' '+points[a].y+'L'+points[b].x+' '+points[b].y+'"/>').join('')+
      m.houses.map(h=>'<circle cx="'+h.x+'" cy="'+h.y+'" r="'+(h.id<=2?38:17)+'" fill="'+(h.id<=2?'#ffdc8d':'#a6e9d3')+'"/>').join('')+'</svg>';
    const selected=m.id===mapFor(s.mapId).id;
    return '<button data-board="'+m.id+'" aria-pressed="'+selected+'" '+(!owner||selected?'disabled':'')+'>'+mini+'<span><b>'+m.name+(selected?' ✓':'')+'</b>'+
      (m.id==='sertao'?'Expansão I · Dia e noite, fontes, seca e caravana.':m.id==='lua'?'Cheia e vazante · canoas, buscas nas margens e atalhos.':'Trilhas da floresta e recompensas por duelos.')+'</span></button>';
  }).join('')+'<p>'+(owner?'Sua escolha vale para toda a sala.':'O anfitrião escolhe o mapa.')+'</p>'+
    '<button class="worldToggle" data-quests aria-pressed="'+s.quests+'" '+(!owner?'disabled':'')+'>◇ Missões secretas · '+(s.quests?'Ligadas':'Desligadas')+'</button>'+
    (s.quests?'<p>Cada pessoa escolhe uma missão privada. Cumpra 3 capítulos e ganhe artefatos, XP e Moedas de Encanto.</p>':'')+'</section>';
}
const evolutionPrice=id=>Math.max(1,+C[id].up[1]-Number(state.world?.id==='noite'));
function eventButton(s){
  if(!s.events||s.phase!=='expedition')return '';
  const label=s.world?s.world.name:'Evento · R'+upcomingEvent(s.round,s.rules.interval);
  return '<button data-weather class="'+(s.world?'liveEvent':'')+'" aria-haspopup="dialog" title="Ver evento e histórico">✦ '+label+'</button>';
}
function eventDetails(){
  const {world,round,history}=state;
  const next=upcomingEvent(round,state.rules.interval);
  show('<article class="eventBook"><small>EVENTOS DA JORNADA · RODADA '+round+'</small>'+
    (world?'<h2>'+world.name+'</h2>'+image('c'+world.art)+'<p>'+world.rule+'</p><b>Até o fim da rodada '+round+'.</b>':
      '<h2>Intervalo entre eventos</h2><p>Nenhuma regra temporária nesta rodada.</p>')+
    '<p>Próximo sorteio na rodada <b>'+next+'</b>. A carta vale por um turno de cada viajante. São '+(state.rules.myths==='deck'?18:17)+' eventos comuns e '+(state.desert?12:6)+' exclusivos deste mapa, sem repetição até esgotar a pilha.</p>'+
    '<h3>Últimos eventos</h3>'+(history.length?history.map(c=>'<details><summary>Rodada '+c.round+' · '+c.name+'</summary><p>'+c.rule+'</p></details>').join(''):'<p>O primeiro evento ainda não saiu.</p>')+'</article>');
}
function announceEvent(s){
  const card=s.world;
  if(!fx){toast(card.name+' · '+card.rule);return}
  const banner=document.createElement('aside');
  banner.className='weatherCard';banner.setAttribute('role','status');
  banner.innerHTML=image('c'+card.art)+'<div><small>EVENTO · RODADA '+s.round+'</small><strong>'+card.name+'</strong>'+card.rule+'</div>';
  document.body.append(banner);
  setTimeout(()=>banner.remove(),4500);
}
function showEvolution({from,to,who:id,cost}){
  const old=C[from],next=C[to];
  if(!fx){toast(old.name+' evoluiu para '+next.name);return}
  const el=document.createElement('div');
  el.className='evolution ascension';el.setAttribute('role','status');
  el.dataset.element=next.el;
  el.innerHTML='<small>'+who(id)+' · '+cost+' PE · '+next.el+'</small><div class="shiftArt">'+image('c'+from)+image('c'+to)+'</div>'+
    '<h2>'+old.name+' → '+next.name+'</h2><div class="shiftStats">'+['Poder','Resistência','Esquiva'].map((stat,i)=>
      '<span>'+stat+'<b>'+old.stats[i]+' → '+next.stats[i]+'</b></span>').join('')+'</div>';
  document.body.append(el);setTimeout(()=>el.remove(),3400);
}
function waterOptions(p,off=false){
  const x=state.desert;
  if(!x)return '';
  const here=x.springs.includes(p.pos)||house(p.pos).icon==='santuario';
  return (here?act('refill',x.filled?'Cantil já abastecido':x.flask===4?'Cantil cheio':p.pc<x.refill?'Encher cantil · falta 1 de Compra':'Encher cantil · '+(x.refill?'1 de Compra':'grátis'),{},off||x.filled||x.flask===4||p.pc<x.refill,'gold'):'')+
    (x.caravan===p.pos?act('barter',x.traded?'Troca já feita':x.flask<2?'Caravana · requer 2 águas':'Caravana · 2 águas por '+x.exchange+' PE',{},off||x.traded||x.flask<2,'gold'):'');
}
function duneGuide(){
  const x=state.desert;
  show('<article class="dryGuide"><div><small>RODADA '+x.round+' · '+x.season+'</small><h2>Dunas Errantes</h2></div>'+
    '<p>Na estiagem, três caminhos mudam. Na seca severa, outros três mudam e entrar nas dunas custa +1 passo. O × marca areia soterrada. Na Noite das Almas, as passagens fechadas reabrem até a chuva.</p>'+
    '<div class="dryPlaces">'+Object.keys(terrainMap().dunes).map(Number).map(i=>'<button data-spot="'+i+'">'+place(i)+' · '+(mine().pos===i?'Aqui':state.travel[i]?stepCount(state.travel[i].cost):'Sem rota')+'</button>').join('')+'</div>'+
    '<h3>Escavar · 1 vez por turno</h3><p>1–2 · perca 1 passo<br>3–4 · ossos sem valor<br>5–6 · +2 ouro<br>7–8 · +2 águas<br>9–10 · +1 evolução<br>11 · recompensa de baú<br>12 · recompensa de jarro</p>'+
    '<p>Vento atravessa uma rota soterrada por turno. Fogo evita o passo extra da seca. Planta evita a perda de passo. Água encontra +1 água. Elétrico repete automaticamente um resultado de 1 a 4 e mantém o segundo.</p>'+
    '<h3>Cidade Soterrada</h3>'+image('c97','item')+'<p>Na seca severa, uma duna revela a cidade por duas rodadas. Enfrente o Boi do Areal por 1 de Compra, uma vez por turno. Vento · 6 de Poder, 11 de Resistência, 2 de Esquiva. Não pode ser capturado.</p><p>Quem vencer ganha o Sino do Areal e escava de graça pelo resto da partida. Só há um vencedor por aparição.</p></article>');
}
function duneActions(p,off){
  const x=state.desert;
  if(!x||!terrainMap().dunes[p.pos])return '';
  const city=x.city===p.pos;
  return (city?(x.cityWon?'<p>Sino conquistado por '+esc(x.cityWon)+'.</p>':x.bell?'<p>Você já tem o Sino.</p>':act('city',x.tried?'Já desafiado':'Boi do Areal · 1 ◈',{},off||x.tried||p.pc<1,'gold')):'')+
    (x.dug?'<p>'+esc(x.dig)+'</p>':act('dig',x.bell?'Escavar · grátis':p.pc?'Escavar · 1 ◈':'Escavar · falta 1 de Compra',{},off||!x.bell&&!p.pc,'gold'))+
    '<button data-dunes>Dunas · ver regras e D12</button>';
}
function desertGuide(){
  const x=state.desert,p=mine(),wells=terrainMap().wells;
  const sites=Object.keys(wells).map(Number).sort((a,b)=>(state.travel[a]?.cost??999)-(state.travel[b]?.cost??999));
  show('<article class="dryGuide"><div><small>EXPANSÃO I · RODADA '+x.round+'</small><h2>Sertão das Almas</h2><b>'+(x.night?'☾ Noite':'☀ Dia')+' · '+x.season+' · Cantil '+x.flask+'/4</b></div>'+
    '<p>Beber uma vez por turno dá passos extras. Sem água de dia, o primeiro trecho custa +1 passo. Beber a última dose evita a penalidade deste turno.</p>'+
    act('sip','Beber 1 água · +'+x.boost+' passos',{},!myTurn()||!x.flask||x.drank,'gold')+waterOptions(p,!myTurn())+
    '<button data-dunes>Dunas Errantes · '+(x.city?'Cidade Soterrada':'Escavação e atalhos')+'</button>'+
    '<h3>Fontes e caravana</h3><p>As gotas riscadas indicam fontes secas. Encha o cantil uma vez por turno em uma fonte ativa ou santuário por '+x.refill+' de Compra. A caravana troca 2 águas por '+x.exchange+' PE e muda de comerciante a cada rodada.</p>'+
    '<div class="dryPlaces">'+[...sites,x.caravan].map(i=>'<button data-spot="'+i+'">'+(i===x.caravan?'✦ Caravana':place(i))+' · '+(i!==x.caravan&&!x.springs.includes(i)?'Seca':i===p.pos?'Aqui':state.travel[i]?stepCount(state.travel[i].cost):'Sem rota')+'</button>').join('')+'</div>'+
    '<h3>Ciclo de seis rodadas</h3><p>Rodadas ímpares são dias. Nas pares, seis atalhos turquesa surgem à noite. A água é descontada quando cada viajante começa o turno.</p>'+
    '<p>1–2 · Terra molhada. Comece com 3 águas. A chuva enche o cantil a partir do segundo ciclo.<br>3–4 · Estiagem. Perca 1 água na rodada 3.<br>5–6 · Seca severa. Perca 2 na rodada 5. Duas cacimbas fecham até a chuva.</p></article>');
}
function tideRules(){
  return '<h2>Lago da Lua</h2><p>A água muda depois que todos jogam uma vez. A primeira rodada começa na cheia. Você pode usar uma ação de porto por turno.</p>'+
    '<h3>⚓ Cheia</h3><p>Nos portos azuis, gaste 1 passo e 1 de Compra para cruzar de canoa até a margem oposta. O salto encerra a rota atual. Junco liga-se a Garça, e Vitória-régia a Boto.</p>'+
    '<h3>✦ Vazante</h3><p>Quatro atalhos tracejados ficam disponíveis a pé. Em um porto dourado, gaste 1 de Compra para ganhar 2 moedas ou 1 ponto de evolução. Só o primeiro a explorar cada porto recebe a recompensa. As buscas voltam na próxima vazante.</p>';
}
function tearInfo(){
  return '<section class="tearInfo"><b>◆ Lágrima de Naiá</b><p>No início do seu turno em Água, cada criatura de pé recupera 1 de vida. Uma vez por rodada, viaje de um porto a qualquer outro sem custo, desde que não carregue um encanto.</p></section>';
}
function tearActions(p){
  if(!p.tear||!docks[p.pos])return '';
  if(p.item!=null||p.teleported)return '<p>Lágrima de Naiá · '+(p.item!=null?'entregue o encanto antes de viajar.':'já usada nesta rodada.')+'</p>';
  return '<h3>Lágrima de Naiá</h3>'+Object.keys(docks).map(Number).filter(to=>to!==p.pos).map(to=>act('tear','Viajar até '+portNames[to]+' · grátis',{to},!myTurn())).join('');
}
function moonAccess(p){
  if(!state.lake?.guardian.awake||!approaches.includes(p.pos))return '';
  const done=state.lake.guardian.challenged;
  return act('guardian',done?'Naiá já desafiada neste turno':'Desafiar Naiá · 2 de Compra',{},done||p.pc<2||!myTurn()||!!playback,'gold');
}
function moonPanel(){
  const s=state,n=s.lake.guardian,p=mine();
  const standings=s.seats.map(q=>{
    const hit=n.damage?.[q.id]||0;
    return '<li><span>'+esc(q.name)+'</span><strong>'+hit+' de dano</strong><b>'+(q.id===n.winner?'Golpe final':hit>=5?'Apoio ✓':n.winner?'Sem prêmio':(5-hit)+' para apoio')+'</b></li>';
  }).join('');
  const paths=approaches.filter(id=>s.travel[id]?.route.length).sort((a,b)=>s.travel[a].cost-s.travel[b].cost);
  const access=moonAccess(p)||'<p>Alcance uma das quatro casas na borda da flor para desafiar Naiá por 2 de Compra, uma vez por turno.</p>'+
    paths.map(id=>'<button data-spot="'+id+'">'+place(id)+' · '+stepCount(s.travel[id].cost)+'</button>').join('');
  show(`<article class="moonPanel"><div class="moonArt">${image('c96')}<h2>${n.winner?'Vitória de '+who(n.winner):'Naiá, Guardiã da Lua'}</h2></div>
    ${n.awake?'<p><b>'+n.hp+'/24 de vida compartilhada</b> · até o fim da rodada '+(n.cycle+2)+'. O dano permanece entre desafios. Naiá não pode ser capturada.</p>'+access:n.winner?'':'<p>Desperta na rodada '+n.next+' com 24 de vida.</p>'}
    ${n.awake||n.winner?'<ul>'+standings+'</ul>':''}
    <p><b>Golpe final</b> · 5 moedas, 3 de evolução, 3 de Compra e a Lágrima de Naiá.</p>
    <p><b>Apoio</b> · os demais que causarem pelo menos 5 de dano neste despertar recebem 2 moedas e 1 de evolução quando Naiá cair.</p>
    ${tearInfo()}<details><summary>Habilidades da guardiã</summary><p>${C[NAIA].p}</p><p>${C[NAIA].a}</p></details></article>`);
}
function renderMoon(s){
  const el=$('#moonBar'),n=s.lake?.guardian;
  el.hidden=!n||!!s.fight||!!playback||s.phase!=='expedition'||!!$('#center:not(:empty)');
  if(el.hidden)return;
  el.className=n.awake?'awake':'';
  el.innerHTML=n.awake?image('c96')+'<span><b>Naiá '+(n.eclipse?'· Eclipse':'')+'</b><meter min="0" max="24" value="'+n.hp+'"></meter></span><strong>'+n.hp+'/24</strong>':n.winner?'◆ Ver recompensas':'☾ Naiá · rodada '+n.next;
}
function announceMoon(s,last){
  const n=s.lake?.guardian,prior=last?.lake?.guardian;
  if(!n||!prior||s.phase!=='expedition')return;
  if(n.awake&&!prior.awake){
    const el=document.createElement('div');el.className='moonRise';el.setAttribute('role','status');
    el.innerHTML=image('c96')+'<strong>Naiá despertou</strong><span>As águas agora pertencem à Lua.</span>';
    document.body.append(el);setTimeout(()=>el.remove(),3400);
  }
  if(n.winner&&!prior.winner)toast(who(n.winner)+' venceu Naiá! Consulte as recompensas no mapa.');
  if(!n.awake&&prior.awake&&!n.winner)toast('Naiá adormeceu. Retorno na rodada '+n.next+'.');
}
function battleForm(t){
  const spec=C[t.id],g=(playback||state.fight)?.guardian;
  return t.id===NAIA&&g?{...spec,stats:guardianStats(g)}:spec;
}


function portActions(p,blocked){
  const l=state.lake,to=docks[p.pos];
  if(!l||!to)return '';
  if(l.used)return '<p>Você já usou uma ação de porto neste turno.</p>';
  if(!l.low)return act('lake','Canoa até '+portNames[to]+' · 1 passo e 1 de Compra',{choice:'canoe'},blocked||(!state.story?.canoe&&!state.story?.portCredit&&p.pc+(state.story?.credits||0)<1)||p.mv<1,'gold');
  if(l.searched.includes(p.pos))return '<p>Margem já explorada nesta vazante.</p>';
  return '<p>Buscar na margem · escolha uma recompensa por 1 de Compra.</p>'+
    act('lake','Ganhar 2 moedas',{choice:'gold'},blocked||p.pc<1||p.relics.includes('RJ-06'),'gold')+
    act('lake','Ganhar 1 de evolução',{choice:'pe'},blocked||p.pc<1,'gold');
}


const botOptions=(values,current)=>Object.entries({...values,random:'Sortear'}).map(([key,title])=>
  `<option value="${key}" ${key===current?'selected':''}>${title}</option>`).join('');
function botLabel(q){
  const level=botLevels[q.difficulty]??'Sorteio';
  const trait=personalities[q.personality]??'Surpresa';
  return level+' · '+trait;
}
const traitGuide=()=>`<details class="traitGuide"><summary>Como cada bot joga?</summary>
  ${Object.entries(styles).map(([key,text])=>`<p><b>${personalities[key]??'Sortear'}</b> · ${text}</p>`).join('')}
  <p>O sorteio de dificuldade é independente e o resultado aparece ao começar. Os dois sorteios se repetem a cada nova partida.</p></details>`;
function onlineBotMenu(s,owner){
  if(localTable||!owner)return '';
  const bots=s.players.filter(q=>q.bot),full=s.players.length>=4;
  if(!bots.length&&full)return '';
  return `<section class="onlineBots"><h3>Bots da mesa</h3>
    ${bots.map(q=>`<div class="botRow"><b>${esc(q.name)}</b>${act('bot-remove','Remover',{target:q.id})}
      <label>Dificuldade<select data-bot-id="${esc(q.id)}" aria-label="Dificuldade de ${esc(q.name)}">${botOptions(botLevels,q.difficulty)}</select></label>
      <label>Personalidade<select data-bot-id="${esc(q.id)}" data-trait aria-label="Personalidade de ${esc(q.name)}">${botOptions(personalities,q.personality)}</select></label>
      <small>${styles[q.personality]}</small></div>`).join('')}
    ${bots.length?traitGuide():''}
    ${full?'<p>Mesa cheia. Remova um bot para abrir uma vaga.</p>':`<p>Adicionar um bot com dificuldade</p><div class="botAdd">${Object.entries(botLevels).map(([difficulty,label])=>act('bot-add','+ '+label,{difficulty})).join('')}</div>`}
    </section>`;
}
screen.addEventListener('change',e=>{
  const target=e.target.dataset.botId;
  if(!target||busy||localTable)return;
  const value=e.target.value,trait=e.target.hasAttribute('data-trait');
  e.target.value=state.players.find(q=>q.id===target)?.[trait?'personality':'difficulty'];
  if(trait)send('bot-style',{target,personality:value});
  else send('bot-level',{target,difficulty:value});
});
function lobby(){
  const s=state,me=s.players.find(q=>q.id===s.me),owner=s.host===s.me;
  const taken=i=>s.players.some(q=>q.id!==s.me&&q.pawn===i);
  if(taken(pick.pawn))pick.pawn=files.findIndex((_,i)=>!taken(i));
  const ready=me.pawn!=null&&!changing;
  const next=s.players.find(q=>!q.bot&&(q.pawn==null||s.quests&&!q.questReady));
  screen.innerHTML=`<div class="lobby"><section class="panel"><small>ANTES DA JORNADA${localTable?' · '+who(s.me):''}</small><h2>Escolha seu guardião</h2>
  <div class="choices">${files.map((f,i)=>`<button data-pawn="${i}" aria-pressed="${pick.pawn===i}" ${taken(i)||ready?'disabled':''}>${image(f)}${titles[i]}</button>`).join('')}</div>
  <h3>Seu primeiro vínculo</h3><div class="choices starters">${[7,4,2].map(i=>`<button data-starter="${i}" aria-pressed="${pick.starter===i}" ${ready?'disabled':''}>${image('c'+i)}<b>${C[i].name}</b><span>${C[i].el}</span></button>`).join('')}</div>
  <p class="sub">${esc(pick.starter===4?C[4].a:C[pick.starter].p)}</p>
  <h3>Santuário de partida</h3><div class="row">${[2,1].map(n=>`<button data-home="${n}" aria-pressed="${pick.home===n}" ${ready?'disabled':''}>${terrainMap().homes[n-1]}</button>`).join('')}</div>
  ${customRules(s,owner)}
  ${ready?'<button data-change>Alterar escolhas</button>':act('pick','Confirmar escolhas',pick,false,'gold')}
  ${s.quests&&ready?'<button class="gold" data-objective>'+(s.chosen?'✓ Rever missão secreta':'Escolher missão secreta')+'</button>':''}
  ${localTable&&ready&&next&&next.id!==s.me?act('seat','Passar para '+esc(next.name)+' →',{target:next.id},false,'gold'):''}
  ${localTable&&ready&&!next?act('start','Rolar D12 e começar',{},false,'gold'):''}</section>
  <aside class="panel party"><button data-journal="career">✦ Jornada e bestiário</button>${boardChoices(s,owner)}${invite()}<div class="invite-tools">${localTable?'':salaLive.invite()}</div><h2>Viajantes · ${s.players.length}/4</h2>
  ${s.players.map(q=>`<div class="entry" ${outfit(q)} data-frame="${q.style?.frame||''}">${q.pawn==null?'◇':image(pawnArt(q))}<div><b>${esc(q.name)}</b>${q.id===s.me?' (você)':''}${q.style?'<small>✦ '+esc(q.style.title)+'</small>':''}<span>${q.pawn!=null?(catalog.find(c=>c.id===q.cosmetics?.figure)?.name??titles[q.pawn])+' · '+C[q.starter].name:q.bot?'Aguarda suas escolhas':'Escolhendo…'}</span></div>${q.bot?'<small class="botSummary">'+botLabel(q)+'</small>':localTable?(q.id===s.me?'':act('seat','Assumir',{target:q.id})):`<small data-live-seat="${esc(q.id)}"></small>`}</div>`).join('')}
  ${onlineBotMenu(s,owner)}
  <p>${localTable?'Cada pessoa confirma suas escolhas. Para mudar o mapa, passe o controle para '+esc(s.players[0].name)+'.':s.players.some(q=>q.bot)?'Os bots escolhem peão, criatura e missão depois dos jogadores.':'Copie o convite no botão da sala. Cada viajante confirma suas próprias escolhas.'}</p>
  ${s.quests?'<p>Missões escolhidas · '+s.players.filter(q=>q.questReady).length+' de '+s.players.length+'</p>':''}
  ${localTable?'':owner?act('start','Rolar D12 e começar',{},!ready||s.players.length<2||s.players.some(q=>q.pawn==null||s.quests&&!q.questReady),'gold'):'<p>O anfitrião começa a partida.</p>'}</aside></div>`;
  if(!localTable)salaLive.updateRoster();
}
const circle=['Fogo','Planta','Elétrico','Água','Vento'];
const symbols=['🔥','🌿','⚡','💧','🌀'];
const targets=el=>[1,2].map(n=>circle[(circle.indexOf(el)+n)%5]);
const counter=el=>[3,4].map(n=>circle[(circle.indexOf(el)+n)%5]);
const affinity=el=>el.split('·').map(t=>'<b>'+t+'</b> tem vantagem contra '+targets(t).join(' e ')).join('<br>');
const terms=[
  [/\bPreparo\b/i,'Preparo','máximo de 3. Gaste 1 no Golpe preparado para causar +2 de dano se acertar'],
  [/\bCréditos?\b/i,'Créditos','desconto automático em ofertas de custo 7 ou mais, até 5 acumulados'],
  [/\bAtordoa/i,'Atordoamento','−2 de Poder na próxima disputa de D12, sem acumular'],
  [/\bEsquiva\b/i,'Esquiva','quantidade de faces altas do D20 que evitam o golpe'],
  [/\bPoder de Compra\b/i,'Compra','paga ações da oferta e interações no mapa, expira no fim do turno'],
  [/\bCaptura\b/i,'Captura','após a vitória, alcance 8 no D12 com bônus ou 11 ou 12 naturais contra míticas'],
  [/\bEvolução\b/i,'Evolução','guarde pontos e gaste 1 de Compra no santuário para evoluir uma vez por turno'],
  [/\bMovimentos?\b/i,'Movimento','paga travessias, expira ao terminar o turno']
];
function gloss(text){
  return terms.filter(([re])=>re.test(text)).map(([,word,desc])=>'<div class="gloss"><b>'+word+'</b> ('+desc+')</div>').join('');
}
function manual(section='elementos'){
  const lead=state?.seats?C[mine().team[0].id]:null;
  const pill=t=>'<span class="el el'+circle.indexOf(t)+'">'+symbols[circle.indexOf(t)]+' '+t+'</span>';
  const tabs={elementos:'Vantagens',recursos:'Termos',dicas:'Dicas',regras:'Regras'};
  let body;
  if(section==='elementos'){
    body='<p>Leia da esquerda para a direita. O atacante tem vantagem contra os dois elementos da direita.</p>'+
      '<div class="cycle">'+circle.map(t=>'<div class="'+(lead?.el.split('·').includes(t)?'lit':'')+'">'+pill(t)+'<b>→</b>'+targets(t).map(pill).join('')+'</div>').join('')+'</div>'+
      (lead?'<p class="leadNote">Seu líder · '+esc(lead.name)+'<br>'+affinity(lead.el)+'</p>':'')+
      '<p><b>Com vantagem</b>, role 2D4 e some 1 ao maior dado. Se saírem 2 e 4, o dano base será 5. Sem vantagem, use 1D4.</p><p>O Pastoreio Encantado usa Elétrico e Vento. Basta uma combinação favorável. O bônus vale uma vez por golpe.</p>';
  }else if(section==='recursos'){
    body=terms.map(([,word,desc])=>'<p><b>'+word+'</b> · '+desc+'.</p>').join('')+
      '<p><b>Ouro</b> · guarde entre turnos para comprar poções e relíquias na banca.</p><p><b>Preparo</b> também paga reações e efeitos de cartas. O saldo zera no fim do turno.</p>';
  }else if(section==='dicas'){
    body='<h3>Guarde a penalidade para o descarte</h3><p>Se vierem Bolsa da Cuca e Trilha Embaraçada, jogue a Bolsa e escolha descartar a Trilha. Você compra outra carta e evita o custo extra da rota.</p>'+
      '<h3>Planeje a volta</h3><p>Reserve 3 de Compra para pegar um encanto e 1 para entregá-lo. Nos santuários você está a salvo de duelos.</p>'+
      '<h3>Prepare o próximo golpe</h3><p>O Golpe preparado custa 1 de Preparo mesmo se errar. Se precisar de uma reação ou de ajuda na captura, guarde o recurso.</p>'+
      '<h3>Leia antes de jogar</h3><p>Passe o mouse sobre a carta para ampliar. Arraste da mão até a faixa dourada e solte para jogar. Solte fora para cancelar. No celular, deslize a mão para os lados e arraste para cima para jogar. Também dá para tocar ou usar Enter.</p>';
  }else{
    const r=state?.rules??matchRules('mata');
    body=$('#rules').innerHTML.replace('META_ENTREGAS',units(r.goal,'encanto','encantos')).replace('VIDAS_INICIAIS',units(r.hearts,'coração','corações'));
    if(r.mode==='stories')body=body.replace(/<p>Leve [^<]+<\/p>/,ppRules(r.pp,r.roundLimit));
    body='<h3>'+(state?'Regras desta mesa':'Configuração inicial da Mata')+'</h3><p>'+stepText(r.steps)+' por turno · Eventos · '+eventText(r.interval)+' · Míticas · '+mythText(r.myths)+'</p>'+body;
  }
  if(state?.mapId==='mata'&&(section==='dicas'||section==='regras'))body=
    '<h3>Mata dos Encantos</h3><p>Os passos não usados expiram ao encerrar o turno.</p>'+
    '<h3>Recompensas de duelo</h3><p>Cada criatura rival derrotada rende 1 ouro. Ao vencer o duelo, receba +2 Compra e +1 movimento uma vez. Se seu rival escapar, receba apenas +1 Compra pela fuga. Fora da sua vez, os bônus de Compra e movimento ficam para o seu próximo turno.</p>'+
    '<p>Vença alguém que entregou um objetivo para ganhar mais 2 ouro. Com duas entregas, acrescente também 2 evolução. Vale uma vez por rival a cada rodada. Ao tirar o último coração, ganhe ainda 2 evolução e escolha se quer tomar uma relíquia.</p>'+
    '<p>Quem perde fica protegido de novos desafios do vencedor até começar seu próximo turno. Quem renasce tem proteção contra desafios até o fim do turno de retorno. Santuários continuam seguros.</p>'+
    '<h3>Selvagens</h3><p>Além da recompensa da carta, a 2ª forma rende +1 Compra e a 3ª rende +1 Compra e +1 evolução. Uma mítica dá direito a escolher uma relíquia gratuita entre até três disponíveis no comércio, antes da captura.</p>'+
    '<p>O botão Ritmo alterna a duração das animações neste dispositivo. Ele não muda os dados nem o tempo para decidir.</p>'+body;
  if(state?.variety&&(section==='dicas'||section==='regras'))body=
    '<h3>Vitrine de ofertas · 192 modelos</h3><p>Ações vão para o descarte e entram no seu deck quando ele for embaralhado. ✦ Altares são pagos uma vez e resolvidos na hora. ⚔ Encontros iniciam uma batalha contra a criatura exibida, fora de santuários. Você paga com Compra mesmo se perder ou fugir. Só uma captura coloca a criatura na equipe.</p>'+
    '<p>Os encontros da vitrine são extras. Não retiram cartas da pilha selvagem do mapa. A Bênção da Mata também vale para esses encontros.</p><p>O Correio e a missão de adquirir ações valem apenas para cartas que entram no baralho. Na banca do comerciante, poções e relíquias continuam custando ouro.</p>'+body;
  show('<div class="guide"><small>SETE ENCANTOS</small><h2>Manual rápido</h2><nav>'+Object.entries(tabs).map(([k,v])=>'<button data-guide="'+k+'" aria-pressed="'+(k===section)+'">'+v+'</button>').join('')+'</nav>'+body+'</div>');
}
function offerPrice(cost,p,slot){
  const m=state.mission,marked=m?.id===8&&m.count===1&&!m.expired&&m.slots.some(r=>r.slot===slot&&r.v===state.offer[slot]);
  const total=Math.max(1,cost+p.tax-Number(!!marked));
  return total-(cost>=7?Math.min(p.credit,total):0);
}
function shopPrice(cost,p,k){
  return Math.max(1,cost-Number(state.world?.id==='feira')-Number(p.team[0].id===22)-(p.effects.discount||0)-(state.story?.rebate||0)-(k?.startsWith('P')?state.story?.tradeIn||0:0));
}
function cardFace(k,kind,caption){
  const [name,cost,pc,,rule]=cards[k],p=mine();
  const price=kind==='offer'?offerPrice(cost,p,state.offer.indexOf(k)):shopPrice(cost,p,k);
  const creature=C[encounters[k]];
  const type=creature?'⚔ ENCONTRO':isAltar(k)?'✦ ALTAR · USO IMEDIATO':k.startsWith('IN-')?'AÇÃO INICIAL':/^(AC|OF)-/.test(k)?'AÇÃO':'';
  const face=type?'<div class="facePlate" aria-hidden="true">'+image(k)+'<span>'+(kind==='hand'?handGain(k,pc):(kind==='offer'?price:cost)+' ◈')+'</span><b>'+esc(name)+'</b></div>':image(k);
  const extra=creature?'<p><b>'+creature.el+' · Poder '+creature.stats[0]+' · Resistência '+creature.stats[1]+' · Esquiva '+creature.stats[2]+'</b></p>'+(creature.p&&creature.p!=='Nenhuma'?'<p><b>Passiva</b> · '+esc(creature.p)+'</p>':'')+(creature.a&&creature.a!=='Nenhuma'?'<p><b>Ativa</b> · '+esc(creature.a)+'</p>':''):
    isAltar(k)?'<p>Resolve agora e sai da vitrine. Não entra no seu baralho.</p>':'';
  const role=kind==='bag'&&k.startsWith('R-')?'RELÍQUIA · '+cost+' OURO'+(p.spentRelics?.includes(k)?' · JÁ USADA':''):kind==='bag'&&k.startsWith('P-')?'POÇÃO · '+cost+' OURO':kind==='offer'?'OFERTA · '+price+' ◈':kind==='shop'?'COMÉRCIO · '+price+' OURO':kind==='hand'?'NA MÃO':'MOCHILA';
  return '<div class="detail'+(type?' marketDetail':'')+'">'+face+'<div><small>'+(type?type+' · ':'')+(caption||role)+'</small><h2>'+esc(name)+'</h2>'+(pc?'<b>+'+pc+' de Compra ao jogar</b>':'')+'<p>'+esc(rule)+'</p>'+extra+'</div></div>'+gloss(rule);
}


const effectsNames={charge:'Cargas',weak:'Desequilibrado',mute:'Ativa bloqueada',daze:'Atordoado',bleed:'Sangramento',bound:'Preso',blind:'Ofuscado',root:'Enraizado',curse:'Agouro',wall:'Muralha',shell:'Couraça',ember:'Revide'};
const badges=u=>Object.entries(effectsNames).filter(([k])=>u.b?.[k]).map(([k,v])=>v+(k==='charge'?' '+u.b[k]:'')).join(' · ');
function creatureCard(u){
  const c=C[u.id];
  return `${image('c'+u.id,'land')}<small>${c.el} · ${u.hp?'EM PÉ':'DERROTADA'}</small><h2>${c.name}</h2>
    <p>Poder ${c.stats[0]} · Resistência ${u.hp} · Esquiva ${c.stats[2]}</p>
    <p><b>Passiva</b> · ${esc(c.p)}</p><p><b>Ativa</b> · ${esc(c.a)}</p><p>${badges(u)}</p><p class="affinity">${affinity(c.el)}</p>${gloss(c.a+" "+c.p)}
    ${c.next!=null?`<p>Próxima forma · ${C[c.next].name} por ${evolutionPrice(c.next)} de Evolução e 1 de Compra no santuário.</p>`:''}`;
}
const itemInfo=i=>`${image('item'+i,'item')}<small>ENCANTO · ${items[i][1]} PONTOS</small><h2>${items[i][0]}</h2><p>${items[i][2]}</p><p class="warn">${items[i][3]}</p>`;
function activeOffers(p){
  const labels={igapo:'Próxima Água sem adicional',carrier:'Próxima travessia −1',river:'Água −1',forest:'Mata −1',waterTerrain:'Terreno de Água −1',capture:'Bônus de captura',def:'Defender · Esquiva +1',bridge:'Terreno livre',back:'Retorno',shortcuts:'Atalho',truce:'Sem duelos',noBuy:'Compras de ações bloqueadas',mail:'Correio',discount:'Desconto em ouro',tracks:'Rastreamento',capybara:'Prêmio selvagem',hunt:'Fôlego da Caçada',bait:'Preparo na captura',tracker:'Nova rolagem de captura',learn:'Cura ao evoluir',power:'Poder',wildPower:'Poder contra selvagens',watch:'Esquiva',shield:'Escudo',spark:'Atordoar ao esquivar',recoil:'Recuo',straw:'Defesa reforçada',lastGuard:'Reduzir dano a 1',oil:'Óleo',pulse:'Repetir dano',iron:'Ferro',lastHit:'Atordoar ao acertar',thunder:'Trovão',chorus:'Repetir disputa',flee:'Bônus de fuga'};
  const values={...p.effects,river:p.river,forest:p.forest,capture:p.capture,def:p.def};
  const tags=Object.entries(labels).flatMap(([key,label])=>{
    const n=Array.isArray(values[key])?values[key].length:values[key];
    return n?[label+(n>1?' ×'+n:'')]:[];
  });
  return tags.length?'<small>Em vigor · '+tags.join(' · ')+'</small>':'';
}
function card(k,kind,index=0){
  const [name,cost,pc,,rule]=cards[k];
  return `<button aria-description="${esc(rule||'')}" class="card ${['IN-07','IN-08'].includes(k)?'penalty':''}" draggable="false" data-card="${k}" data-kind="${kind}" data-index="${index}">${image(k)}<span>${kind==='hand'?handGain(k,pc):kind==='offer'?(isEncounter(k)?'⚔ ':isAltar(k)?'✦ ':'')+offerPrice(cost,mine(),index)+' ◈':kind==='shop'?shopPrice(cost,mine(),k)+' ouro':kind==='bag'&&mine().spentRelics?.includes(k)?'Já usada':kind==='bag'&&mine().markedPotion===k?'Marcada · +1 ouro':pc?'+'+pc+' ◈':k.startsWith('P')?'Poção':k.startsWith('R')?'Relíquia':['IN-07','IN-08'].includes(k)?'Penalidade':'Ação'}</span><b>${name}</b></button>`;
}
function offerChoice(slot,control){
  const k=state.offer[slot],base=cards[k][1],price=offerPrice(base,mine(),slot);
  const caption='Oferta '+(slot+1)+' · Custo '+base+' ◈'+(price===base?'':' · Agora '+price+' ◈');
  return '<div class="revealPanel choiceFace"><article>'+cardFace(k,'offer',caption)+control+'</article></div>';
}
function shopFace(k,where){
  const base=cards[k][1],price=shopPrice(base,mine(),k);
  return cardFace(k,'shop',where+' · '+(k.startsWith('P')?'Poção':'Relíquia')+' · '+price+' ouro'+(base===price?'':' (de '+base+')'));
}
function cardChoice(faces,control){
  if(!faces)return control;
  const group=(keys,source)=>(keys||[]).map(k=>cardFace(k,'choice',source+(cards[k][1]?' · Custo '+cards[k][1]:' · Inicial'))).join('');
  if(faces.shopSlot!=null)return '<div class="revealPanel choiceFace"><article>'+shopFace(mine().shop[faces.shopSlot],'Na banca')+control+'</article></div>';
  return '<div class="revealPanel choiceFace"><article>'+group(faces.hand,'Na mão')+group(faces.discard,'No descarte')+control+'</article></div>';
}
function potionActions(k,p,no){
  const drink=(label,data={},disabled=false)=>act('drink',label,{card:k,...data},no||disabled,'gold');
  const absent='<p>Nenhum alvo disponível aqui.</p>';
  if(k==='P-01'||k==='P-02')return p.team.map((u,target)=>{
    if(!u.hp)return '';
    const name=esc(C[u.id].name);
    return drink('Curar '+name+' · '+u.hp+' ♥',{target},u.hp>=C[u.id].stats[1]+(target===0&&p.item===0?2:0)&&!u.b?.bleed)+
      (k==='P-02'?Object.keys(effectsNames).filter(e=>!['charge','wall','shell','ember'].includes(e)&&u.b?.[e]).map(effect=>drink(name+' · remover '+effectsNames[effect],{target,effect})).join(''):'');
  }).join('');
  if(k==='P-04')return act('end','Distribuir cura e encerrar turno',{balm:true},no||house(p.pos).icon!=='descanso'||!!p.remaining,'gold');
  if(['P-07','P-08','P-09','P-10'].includes(k)){
    const route={'P-07':'rota-escuridao','P-08':'rota-agua','P-09':'rota-mata-fechada'}[k];
    return state.paths.filter(r=>!r.locked&&(route?r.type===route:r.to===p.previous)).map(r=>drink((route?'Atravessar para ':'Voltar para ')+place(r.to)+' · casa '+r.to,{to:r.to})).join('')||absent;
  }
  if(k==='P-27')return p.sites.chests.map(to=>act('open','Abrir baú · casa '+to+' · 1 de Compra',{to,oil:true},no||!p.pc)).join('')||absent;
  if(k==='P-28')return p.sites.jars.map(to=>drink('Espiar jarro · casa '+to,{to})).join('')||absent;
  if(k==='P-26')return '<p>Escolha o item na banca e use o botão de compra com desconto.</p>';
  if(['P-06','P-16','P-17','P-18','P-19','P-20','P-24','P-29'].includes(k))
    return drink('Beber poção',{},k==='P-29'&&p.item==null||k==='P-18'&&!p.remaining);
  return '<p>O jogo oferecerá esta poção quando chegar o momento de usá-la.</p>';
}
function detail(k,kind,index){
  const p=mine(),cost=cards[k][1],no=!myTurn()&&!(kind==='shop'&&state.waypoint&&p.shop);
  let html=cardFace(k,kind);
  if(kind==='offer'){
    if(p.effects.noBuy)return show(html+'<p>A compra de ações está bloqueada neste turno.</p>');
    const price=offerPrice(cost,p,index);
    if(isAltar(k)||isEncounter(k)){
      const safe=isEncounter(k)&&house(p.pos).icon==='santuario';
      const why=safe?'Saia do santuário para iniciar este encontro.':k==='AL-05'&&!p.hand.length?'É preciso ter uma carta na mão.':
        k==='AL-08'&&!state.marketRelics?'Não há relíquias disponíveis.':k==='AL-11'&&!state.canRecall?'Nenhuma ação elegível no descarte.':p.pc<price?'Faltam '+(price-p.pc)+' de Compra.':'';
      return show(html+(why?'<p class="warn">'+why+'</p>':'')+act('buy',(isAltar(k)?'Ativar altar':'Enfrentar agora')+' · '+price+' de Compra',{slot:index},no||!!why,'gold'));
    }
    html+=act('buy','Adquirir · '+price+' de Compra',{slot:index},no||p.pc<price,'gold');
    if(p.effects.mail)html+=act('buy','Correio · enviar ao topo'+(p.bought?' sem custo extra':' por +1 ouro'),{slot:index,mail:true},no||p.pc<price||(!p.bought&&!p.gold));
    if(p.team[0].id===74&&!p.skills.first)html+=act('buy','Primeira da Fila · comprar e enviar ao topo por +1 ouro',{slot:index,top:true},no||p.pc<price||!p.gold);
  }else if(kind==='shop'){
    const price=shopPrice(cost,p,k);
    html+=act('trade','Comprar · '+price+' ouro',{card:k},no||p.gold<price,'gold');
    if(p.potions.includes('P-26')&&price>1){
      const reduced=Math.max(1,price-2);
      html+=act('trade','Gole do Troco · comprar por '+reduced+' ouro',{card:k,tonic:true},no||p.gold<reduced);
      if(p.team[0].id===89&&!p.skills.discount&&reduced>1)html+=act('trade','Combinar os descontos · '+Math.max(1,price-4)+' ouro',{card:k,discount:true,tonic:true},no||p.gold<Math.max(1,price-4));
    }
    if(p.team[0].id===89&&!p.skills.discount)html+=act('trade','Faro de Carvoaria · '+Math.max(1,price-2)+' ouro',{card:k,discount:true},no||p.gold<Math.max(1,price-2));
  }
  else if(kind==='bag'&&k.startsWith('P')){
    html+=potionActions(k,p,no);
  }else if(kind==='hand'){
    function play(label,extra={}){return act('card',label,{card:k,...extra},no,'gold');}
    if(k==='IN-10')html+=play('+1 passo',{choice:'mv'})+play('+1 de Compra',{choice:'pc'})+(p.team[0].id===32&&!p.skills.double?play('Trança de Dois Fios · ganhar ambos',{choice:'both'}):'');
    else if(k==='OF-31')html+=p.team.map((u,i)=>u.hp?play('Curar '+C[u.id].name,{target:i}):'').join('');
    else{
      html+=play(['IN-07','IN-08'].includes(k)?'Aplicar penalidade':'Jogar carta');
      if(k==='IN-02'&&state.offer.length&&state.stock)html+='<p>Ou troque uma oferta sem pagar o custo de compra</p>'+state.offer.map((x,i)=>offerChoice(i,play('Enviar ao fundo · '+esc(cards[x][0]),{swap:i}))).join('');
      if(k==='IN-05'&&p.hand.length>1)html+='<p>Ou descarte uma carta para comprar outra</p>'+p.hand.map((x,i)=>i===index?'':cardChoice({hand:[x]},play('Descartar '+esc(cards[x][0]),{other:x}))).join('');
      if(k==='OF-58'&&!p.shop)html+='<p>Para renovar o estoque, abra a banca antes de jogar.</p>';
    }
  }
  show(html);
}
const stepCount=n=>n+(n===1?' passo':' passos');
function houseInfo(i,highlighted=false,actionsOnly=false){
  const s=state,p=mine(),h=house(i),local=p.pos===i,r=s.paths.find(l=>l.to===i),trip=s.travel?.[i];
  const steps=stepCount;
  const route=trip?.route||[],cost=trip?.cost;
  const lines=[],actions=[];
  const action=(label,n)=>actions.push('<div><span>'+label+'</span><b class="'+(n>p.pc?'short':'')+'">'+(n?n+' Compra':'Grátis')+'</b></div>');
  if(local)lines.push('Seu peão está aqui.');
  if(s.desert&&terrainMap().dunes[i]){
    const x=s.desert;
    lines.push(x.phase===5?'Noite das Almas · passagens reabertas.':'Dunas mudam em '+[2,1,2,1,1][x.phase]+' rodada(s).');
    if(!x.dug)action('Escavar · D12',x.bell?0:1);
    if(x.city===i&&!x.cityWon&&!x.bell)action('Enfrentar o Boi do Areal',1);
    if(r?.buried)lines.push(r.locked?'Rota soterrada.':'Vento · travessia especial.');
  }
  if(r?.locked&&!r.buried)lines.push('Passagem direta trancada. Exige '+r.gate+'.');
  if(r&&!r.locked)lines.push(terrains[r.type]+' · travessia direta de '+steps(r.cost)+'.');
  if(route.length>1)lines.push(route.length+' travessias'+(highlighted?' pela rota destacada':'')+', com os efeitos atuais.');
  const needed=(trip?.stop??trip)?.needed??cost;
  if(trip?.stop&&trip.stop.to!==i)lines.push('Parada após '+steps(trip.stop.cost)+(trip.stop.action==='challenge'?' para decidir se deseja desafiar outro viajante.':trip.stop.action?' · '+place(trip.stop.to):trip.stop.fight?' para batalha.':' para escolher uma habilidade.'));
  if(needed<(trip?.stop??trip)?.cost)lines.push('Com o bônus de Água, bastam '+steps(needed)+' para começar.');
  if(r?.cable&&!r.locked)lines.push('Linha de Terra · '+steps(r.cost-1)+' e 1 de Compra.');
  if(p.flight.includes(i))lines.push('Voo direto disponível por 2 passos.');
  const enabled=p.team.filter(u=>u.hp),isJar=h.icon==='altar-garrafa-do-saci';
  if(h.icon==='santuario'){
    lines.push('Área segura, sem batalhas.');
    action('Entregar um encanto',1);if(s.prestige&&!s.rules.roundLimit)action('Ritual de Ascensão',5);
    if(enabled.some(u=>u.id===27)&&enabled.some(u=>u.id===63))action('Fusão do Pastoreio',0);
  }
  if(h.icon==='santuario'||enabled.some(u=>u.id===91)){
    const upgrades=enabled.filter(u=>C[u.id].next!=null).map(u=>C[u.id].name+' · '+evolutionPrice(C[u.id].next)+' PE');
    action('Evoluir uma criatura',1);
    lines.push(p.evolved?'Você já evoluiu neste turno.':upgrades.length?upgrades.join(' / '):'Exige pontos de evolução e uma criatura apta.');
  }
  if(s.desert){
    const x=s.desert;
    if(terrainMap().wells[i]&&!x.springs.includes(i))lines.push('Cacimba seca. Aguarde a chuva.');
    if(x.springs.includes(i)||h.icon==='santuario')action(x.filled?'Já abasteceu neste turno':x.flask===4?'Cantil cheio':'Encher cantil',x.refill);
    if(i===x.caravan)lines.push('Caravana · troque 2 águas por '+x.exchange+' PE.');
  }
  if(s.lake?.guardian.awake&&approaches.includes(i))action('Desafiar Naiá',2);
  if(s.lake&&docks[i]){
    const l=s.lake;
    if(l.used)lines.push('Ação de porto já usada neste turno.');
    else if(!l.low)action('Canoa até '+portNames[docks[i]]+' · 1 passo',1);
    else if(l.searched.includes(i))lines.push('Margem já explorada.');
    else action('Buscar 2 moedas ou 1 de evolução',1);
  }
  if(h.icon==='descanso'){
    action('Descansar',1);lines.push('Cura a equipe, recupera até 1 coração e encerra o turno. Resolva a mão antes.');
  }
  if(h.icon==='comerciante'){
    action(local&&p.shop?'Rever a banca':'Visitar o comerciante',local&&p.shop?0:1);
    lines.push('Compre poções e relíquias com ouro.');
  }
  if(h.icon==='batalha-obrigatoria'){
    action('Encontro selvagem',0);lines.push('Ao entrar, enfrente uma criatura. Vença para tentar capturá-la.');
    if(p.team[0].id===69&&!p.skills.avoid)lines.push('Rastro permite evitar o encontro por +1 passo.');
  }
  if(s.piles[i]!=null){
    if(!s.piles[i])lines.push('As recompensas deste local acabaram.');
    else{
      action(isJar?'Abrir o jarro':'Abrir o baú',isJar?2:1);
      lines.push(s.visited.includes(i)?'Você já abriu neste turno.':'Retire 1 recompensa. Restam '+s.piles[i]+'.');
      if(s.pactAt.includes(i))lines.push('Ainda há uma relíquia de jarro aqui.');
      const reach=s.reach.find(v=>v.to===i);
      if(!local&&reach&&!s.visited.includes(i))lines.push('Mão de Cipó · abrir à distância por 1 de Compra'+(reach.cost?' e 1 passo.':'.'));
    }
  }
  if(s.goals.includes(i)){
    action('Recolher o encanto',3);
    if(p.item!=null)lines.push('Você já carrega um encanto.');
  }else if(h.icon.startsWith('retorno'))lines.push('Ponto de retorno sem encanto no momento.');
  if(s.drops[i]?.length){action('Recolher uma poção',1);if(p.potions.length>=3)lines.push('Sua mochila está cheia.')}
  if(h.icon!=='santuario'){
    if(p.team[0].id===26&&!p.used)action('Chamar selvagem',0);
    for(const q of s.seats)if(eligibleRival(p,q,i))action('Desafiar '+esc(q.name),1);
  }
  if(!actions.length&&s.piles[i]==null&&!h.icon.startsWith('retorno'))lines.push('Passagem livre, sem interação própria.');
  if(actionsOnly)return '<div class="houseActions">'+actions.join('')+'</div>';
  const shortage=needed-p.mv;
  return '<div class="houseSummary"><div class="spot">'+image(h.icon)+'<div><small>'+(!trip?'Sem rota aberta':steps(cost)+' até aqui')+'</small><h3>'+place(i)+'</h3></div></div>'+
    (shortage>0&&s.active===s.me?'<strong class="short">'+(shortage===1?'Falta 1 passo':'Faltam '+steps(shortage))+'</strong>':'')+
    '<div class="houseActions">'+actions.join('')+'</div>'+lines.map(t=>'<p>'+t+'</p>').join('')+'</div>';
}
function destinations(filter='all'){
  const p=mine(),s=state;
  const groups={all:'Todas as casas',goal:'Encantos',safe:'Santuários e descanso',gifts:'Baús e jarros',shop:'Comerciantes',battle:'Batalhas'};
  const results=terrainMap().houses.filter(({id,icon})=>{
    if(id===p.pos)return false;
    switch(filter){
      case 'goal':return s.goals.includes(id);
      case 'safe':return ['santuario','descanso'].includes(icon);
      case 'gifts':return ['acampamento-abandonado','altar-garrafa-do-saci'].includes(icon)&&s.piles[id]&&!s.visited.includes(id);
      case 'shop':return icon==='comerciante';
      case 'battle':return icon==='batalha-obrigatoria';
      default:return true;
    }
  }).map(h=>({...h,trip:s.travel?.[h.id]}))
    .sort((a,b)=>(a.trip?.cost??Infinity)-(b.trip?.cost??Infinity)||a.id-b.id);
  const rows=results.map(({id,icon,trip,x,y})=>{
    const stop=trip?.stop;
    const cost=trip?.cost;
    const distance=trip?cost+(cost===1?' passo':' passos'):'Sem rota aberta';
    const from=house(p.pos);
    const bearing=Math.round(Math.atan2(y-from.y,x-from.x)*4/Math.PI);
    const direction=['Leste','Sudeste','Sul','Sudoeste','Oeste','Noroeste','Norte','Nordeste'][(bearing+8)%8];
    const pause=stop&&stop.to!==id?' · parada em '+place(stop.to):'';
    const fly=p.flight.includes(id)?' · voo por 2':'';
    return '<button data-destination="'+id+'" data-group="'+filter+'">'+image(icon)+
      '<span><b>'+place(id)+(s.goals.includes(id)?' · Encanto':'')+'</b><small>'+direction+' · '+distance+pause+fly+'</small></span></button>';
  }).join('');
  show('<section class="journeys"><h2>Destinos</h2><p>Você tem '+stepCount(p.mv)+'. Confira o percurso antes de andar.</p>'+
    '<label>Procurar no mapa<select id="route-kind">'+Object.entries(groups).map(([id,label])=>'<option value="'+id+'" '+(filter===id?'selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
    '<p role="status">'+results.length+(results.length===1?' destino':' destinos')+'</p>'+
    (rows||'<p>Nenhum destino desse tipo disponível agora. Escolha outra categoria.</p>')+'</section>');
  const picker=$('#route-kind');
  picker.onchange=()=>destinations(picker.value);
  picker.focus({preventScroll:true});
}
function locationPanel(compact=false){
  const s=state,p=mine(),i=compact?p.pos:(focused??p.pos),on=i===p.pos,h=house(i),icon=h.icon,r=s.paths.find(l=>l.to===i);
  const action=(a,label,cost,data={},off=false)=>{
    if(on&&s.story&&['open','shop','deliver','evolve','dig','take','refill','city','rest'].includes(a)){
      cost=Math.max(0,cost-s.story.credits);
      if(a==='open'&&icon==='acampamento-abandonado'&&s.story.chest||a==='dig'&&s.story.dig||a==='city'&&s.mission.free)cost=0
    }
    const reason=typeof off==='string'?off:p.pc<cost?'Falta '+(cost-p.pc)+' de Compra':'';
    return act(a,label+(cost?' · '+cost+' ◈':'')+(reason&&myTurn()?'<small>'+reason+'</small>':''),data,!myTurn()||p.pc<cost||!!off,'gold');
  };
  let out=`<div class="spot">${image(icon)}<div><small>${on?'VOCÊ ESTÁ AQUI':r?'ROTA VIZINHA':'NO MAPA'}</small><h3>${place(i)}</h3></div></div>`;
  if(!on){
    out+=tripDetails(i);
    out+=r?`<p>${terrains[r.type]} · ${stepCount(r.cost)}${r.gate?' · '+(r.locked?'Exige ':'Liberada por ')+r.gate:''}</p>
      ${action('walk',r.locked?'Rota bloqueada':p.mv<r.cost?'Faltam passos':'Confirmar · '+stepCount(r.cost),0,{to:i},r.locked||p.mv<r.cost)}`:'';
    if(s.options.length)out+=s.options.filter(o=>o.key==='treasure'+i).map(o=>action('ability',o.label,0,{key:o.key})).join('');
    const trip=s.travel?.[i],segment=trip?.stop??trip;
    if(trip?.route.length>1)out+=action('travel',(trip.stop&&trip.stop.to!==i?'Confirmar até a parada':'Confirmar rota')+' · '+stepCount(segment.cost),0,{to:i},p.mv<segment.needed);
    if(p.flight.includes(i))out+=action('fly','Voar até aqui · 2 passos',0,{to:i},p.mv<2);
    if(r&&!r.locked){
      if(r.cable&&r.cost>1)out+=action('walk','Linha de Terra · '+stepCount(r.cost-1),1,{to:i,cable:true},p.mv<r.cost-1);
      if(icon==='batalha-obrigatoria'&&p.team[0].id===69&&!p.skills.avoid)out+=action('walk','Evitar batalha · '+(r.cost+1)+' passos',0,{to:i,avoid:true},p.mv<=r.cost);
      if(p.team[0].id===5&&!p.grab&&house(p.pos).icon!=='santuario'&&icon!=='santuario'){
        if(icon==='batalha-obrigatoria')out+=action('remote','Encontro à distância',0,{to:i});
        for(const q of s.seats)if(eligibleRival(p,q,i))out+=action('remote','Desafiar '+esc(q.name)+' à distância',1,{to:i,target:q.id});
      }
    }
    const reach=s.reach.find(t=>t.to===i);
    if(reach&&s.piles[i]&&!s.visited.includes(i))out+=action('open','Mão de Cipó'+(reach.cost?' · 1 passo':''),1,{to:i},reach.cost>p.mv);
    out+='<button data-close>Cancelar</button><button data-spot="'+p.pos+'">Voltar à minha casa</button>';
  }
  if(compact)out='';
  if(on&&s.goals.includes(i))out+=action('take',p.item==null?'Recolher encanto':'Você já leva um encanto',3,{},p.item!=null);
  if(!compact&&on&&icon==='batalha-obrigatoria')out+='<p>Ao entrar, enfrente uma criatura selvagem.</p>';
  if(on&&s.piles[i]!=null)out+='<p>'+(!s.piles[i]?'Tesouro esgotado.':s.visited.includes(i)?'Já aberto neste turno.':'Restam '+s.piles[i]+' de 3 recompensas.')+'</p>';
  if(!on)return out;
  out+=moonAccess(p)+tearActions(p)+portActions(p,!myTurn());
  if(icon==='santuario'){
    if(s.prestige&&!s.rules.roundLimit){
      const missing=s.prestige.target-s.players.find(t=>t.id===p.id).score;
      out+=action('ascend','Ritual de Ascensão',5,{},missing>0?'Faltam '+missing+' PP':false)
    }
    if(p.item!=null)out+=action('deliver','Entregar '+esc(items[p.item][0]),1);
    else out+=compact?act('deliver','Entregar encanto<small>Você não carrega um encanto</small>',{},true):'<p>Local seguro para evoluir e entregar encantos.</p>';
  }
  if(icon==='santuario'||p.team.some(u=>u.hp&&u.id===91)){
    if(p.evolved)out+='<p>Evolução já usada neste turno.</p>';
    else for(const [j,u] of p.team.entries()){
      const c=C[u.id];if(!u.hp||c.next==null)continue;
      const pe=evolutionPrice(c.next);
      out+=action('evolve','Evoluir '+c.name+' → '+C[c.next].name+' · '+pe+' PE',1,{target:j},p.pe<pe?'Faltam '+(pe-p.pe)+' PE':false);
    }
    if(compact&&icon==='santuario'&&!p.evolved&&!p.team.some(u=>u.hp&&C[u.id].next!=null))out+='<p>Sem criaturas aptas a evoluir.</p>';
    if(icon==='santuario'&&[27,63].every(k=>p.team.some(u=>u.id===k&&u.hp)))out+=action('fuse','Pastoreio Encantado',0);
  }
  out+=duneActions(p,!myTurn())+waterOptions(p,!myTurn());
  if(compact&&s.desert&&terrainMap().wells[i]&&!s.desert.springs.includes(i))out+='<p>Fonte seca. Procure uma fonte ativa ou um santuário.</p>';
  if(icon==='descanso')out+=action('rest','Descansar e encerrar',1,{},p.remaining?'Jogue as cartas da mão':false);
  if(icon==='comerciante')out+=p.shop?'<button data-tab="bag">Ver banca</button>':action('shop','Ver mercadorias',1);
  if(s.piles[i]&&!s.visited.includes(i))out+=action('open',icon==='acampamento-abandonado'?'Abrir baú':'Abrir jarro do Saci',icon==='acampamento-abandonado'?1:2,{to:i});
  if(s.pact)out+='<p>Decida o pacto no mapa.</p>';
  if(s.drops[i]?.length)out+=action('recover','Recolher poção',1,{},p.potions.length>=3?'Mochila cheia':false);
  if(icon!=='santuario'){
    for(const q of s.seats)if(eligibleRival(p,q,i))out+=action('challenge','Desafiar '+esc(q.name),1,{target:q.id});
    if(p.team[0].id===26&&!p.used)out+=action('call','Chamar selvagem',0);
  }
  if(p.team[0].id===68&&!p.used)out+=action('open-path','Abrir caminhos',0);
  return out;
}
function houseMenu(s,p){
  if(s.phase!=='expedition'||s.fight||playback)return '';
  const blocked=s.active!==p.id?'Aguarde seu turno.':!myTurn()?'Conclua a escolha no mapa.':'';
  const onRoute=s.active===p.id&&s.waypoint&&!s.pact&&!s.decision&&!s.lossChoice&&!s.returnChoice&&!p.peek;
  const buttons=onRoute?waypointPanel(s,p,true):blocked?'<p>'+blocked+'</p>':locationPanel(true);
  return '<section class="houseMenu" aria-label="Ações da casa atual">'+
    '<button class="houseTitle" data-here title="Ver detalhes e rotas próximas">'+image(house(p.pos).icon)+
    '<span><small>AÇÕES DA CASA</small><b>'+esc(place(p.pos))+'</b></span><strong>›</strong></button>'+
    '<div class="localActions">'+(buttons||'<p>Sem interação aqui.</p><button data-here>Ver rotas próximas</button>')+'</div></section>';
}
function jarDecision(k){
  const [,,n,a,z]=pact(k);
  return '<section class="arena"><small>PRIMEIRA VISITA · RELÍQUIA DO JARRO</small><h2>'+n+'</h2><p>'+a+'</p><p class="warn">'+z+'</p>'+act('pact','Aceitar o pacto',{},false,'gold')+act('decline','Recusar e manter a recompensa')+'</section>';
}
function battleCard(index){
  const f=state.fight;
  const u=playback?.units[index]??(index===0?seat(f.a).team[0]:f.b?seat(f.b).team[0]:f.wild);
  const c=battleForm(u),panel=document.querySelectorAll('.duelHeads>div')[index];
  const hp=panel?.querySelector('meter')?.value??u.hp;
  const effects=badges(u);
  return '<div class="battleSheet">'+image('c'+u.id,'land')+'<small>'+esc(c.el)+' · EM BATALHA</small><h2>'+esc(c.name)+'</h2>'+
    '<div class="battleStats"><b>Poder '+c.stats[0]+'</b><b>Resistência '+hp+'</b><b>Esquiva '+c.stats[2]+'</b></div>'+
    (effects?'<p class="warn">'+esc(effects)+'</p>':'')+
    '<p><b>Passiva</b> · '+esc(c.p)+'</p><p><b>Ativa</b> · '+esc(c.a)+'</p><p class="affinity">'+affinity(c.el)+'</p></div>';
}
function arenaUnit(t,player){
  return {...t,maxHP:C[t.id].stats[1]+(player?.item===0?2:0)};
}
function matchup(unit,other){
  const versus=C[other.id].el.split('·');
  for(const element of C[unit.id].el.split('·')){
    const target=versus.find(el=>targets(element).includes(el));
    if(target)return element+' supera '+target;
  }
}
function combatEffects(t){
  return Object.entries(effectsNames).filter(([key])=>t.b?.[key]).map(([key,label])=>{
    const positive=['wall','shell','ember','charge'].includes(key);
    return `<span class="${positive?'boost':'ailment'}">${positive?'↑':'↓'} ${label}${key==='charge'?' ×'+t.b[key]:''}</span>`;
  }).join('')||'<em>Sem efeitos</em>';
}
const quickForest=()=>state.mapId==='mata'&&localStorage.getItem('sete-mata-speed')!=='normal';
const rate=n=>(100*n).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';
const statSum=parts=>parts.reduce((v,[,n])=>v+n,0);
const partsText=parts=>parts.map(([name,n],i)=>esc(name)+' '+(i&&n>0?'+':'')+n).join(' · ');
const legendary=id=>[15,18,26,34,70].includes(id);
function catchOdds(f,bonus){
  const target=legendary(f.wild.id)?11:Math.max(1,8-bonus);
  return rate((13-target)/12)+' · '+(target===1?'garantida':target+' no D12 ou mais');
}
function planPanel(defense=false){
  const t=state.tactics;
  if(!t)return;
  const choices={hit:['Atacar','+1 de Poder'],guard:['Defender','+2 de Esquiva e redução de dano como base'],burst:['Golpe preparado','Gasta 1 Preparo · +2 de dano se acertar'],fixed:['Fivela','Ataca com 12 na primeira rolagem']};
  const rival=state.fight.a===state.me?state.fight.b:state.fight.a;
  const other=rival?seat(rival).team[0]:state.fight.wild;
  const me=mine().team[0];
  show(`<section class="duelBook"><small>ESTRATÉGIA · TROCA ${state.fight.n}</small>
    <h2>Plano de combate</h2>
    <div class="planFaces">${image('c'+me.id)}<b>${esc(C[me.id].name)} × ${esc(C[other.id].name)}</b>${image('c'+other.id)}</div>
    ${t.projection!=null?`<div class="duelEstimate"><strong>${rate(t.projection)}</strong><span>Vitória estimada se ambos repetirem Ataque</span></div>
    <p>Projeção até a primeira queda. Mantém o Poder atual, a esquiva base e o dano elemental. Não simula curas, reações, novos efeitos ou trocas de líder.</p>`:''}
    <h3>Próxima disputa de Poder</h3>
    ${t.rows[0].against.length>1?`<p>Simule a ação do rival. A escolha dele permanece oculta.</p>
      <div class="row"><button data-plan="attack" aria-pressed="${!defense}">Se atacar</button><button data-plan="guard" aria-pressed="${defense}">Se defender</button></div>`:'<p>Cenário com ataque adversário.</p>'}
    ${t.rows.map(({action,against})=>{
      const {own,rival,chance}=against[Number(defense)]??against[0];
      return `<article><div class="planLine"><strong>${choices[action][0]}</strong><b>${rate(chance)}</b></div>
        <meter min="0" max="1" value="${chance}" aria-label="Chance de vencer a disputa"></meter>
        <span>${choices[action][1]}</span>
        <details><summary>Poder · ${statSum(own)} × ${statSum(rival)}</summary>
        <p>Você · ${partsText(own)}</p><p>Rival · ${partsText(rival)}</p></details></article>`
    }).join('')}
    ${t.flee!=null?'<p>Fuga antes do golpe · '+rate(t.flee/12)+' ('+t.flee+'/12), antes de gastos opcionais.</p>':''}
    ${t.charm!=null?'<p>Canto · '+rate(t.charm/12)+' de passar no teste antes de proteções.</p>':''}
    <p>As barras mostram quem vence o D12 de Poder, antes da esquiva. Empates são rolados de novo. Reações, inversões e novas rolagens de habilidades podem mudar o resultado.</p>
    <button data-close class="gold">Voltar à arena</button></section>`);
}
function combatLog(){
  const list=state.battleHistory??[];
  show(`<section class="duelBook"><small>DIÁRIO DA MESA · ÚLTIMAS 10 TROCAS</small><h2>Dados e efeitos</h2>
    ${list.map((e,i)=>{
      const name=j=>esc(C[e.units[j].id].name);
      const v=e.evasion;
      const result=e.capture!=null?(e.capture?'Captura':'Escapou da captura'):e.escape!=null?'Fuga':e.dodge?'Esquiva':e.damage!=null?e.damage+' de dano':'Efeito';
      return `<details class="record" ${i?'':'open'}><summary>${name(0)} × ${name(1)} · ${result}</summary>
        <small>Turno ${e.turn??'–'} · Troca ${e.n}</small>
        ${e.power?.map((parts,j)=>`<article><div class="planLine"><b>${name(j)}</b><strong>${e.finalDice[j]} + ${statSum(parts)} = ${e.totals[j]}</strong></div>
          <span>${partsText(parts)}</span></article>`).join('')??''}
        ${v?'<p>'+name(v.side)+' · '+(v.denied?'esquiva bloqueada':'Esquiva · D20 '+v.roll+' + '+v.bonus+' '+(e.dodge?'&gt;':'≤')+' 20')+'</p>':''}
        ${(e.escapes??[]).map(x=>'<p>'+name(x.side)+' · Fuga · D12 '+x.roll+' + '+x.bonus+' '+(x.roll+x.bonus>12?'&gt;':'≤')+' 12</p>').join('')}
        ${e.capture!=null?'<p>D12 '+e.rolls.at(-1)[2]+' + '+e.captureBonus+' · meta '+e.captureTarget+'</p>':''}
        ${e.adv?'<b>Vantagem elemental · maior de 2D4 + 1</b>':''}
        ${e.after?'<p>'+e.units.map((u,j)=>name(j)+' '+u.hp+' → '+e.after[j]).join(' · ')+'</p>':''}
        <div class="rollTags">${e.rolls.map(([title,n,x,y,...rest])=>{
          const pair=['Poder','Nova disputa','Desempate','Dano'].includes(title);
          const values=pair?[x,y,...rest].filter(v=>v!=null):[x];
          return '<span>'+(!pair&&[0,1].includes(y)?name(y)+' · ':'')+esc(title)+' D'+n+' · '+values.join(' / ')+'</span>'
        }).join('')}</div>
        ${(e.triggered??[]).map(([side,title])=>'<p class="skillHit">✦ '+name(side)+' · '+esc(title)+'</p>').join('')}
        ${(e.notes??[]).map(n=>'<p>'+esc(n)+'</p>').join('')}</details>`
    }).join('')||'<p>Os dados aparecem após a primeira troca resolvida.</p>'}</section>`);
}
function arenaPanel(units,title,controls,desc){
  const side=(t,i)=>{
    const c=battleForm(t),max=Math.max(t.hp,t.maxHP??c.stats[1]);
    const edge=matchup(t,units[1-i]),risk=matchup(units[1-i],t);
    return `<div class="fighter ${legendary(t.id)?'mythAura':''}" data-element="${c.el.split('·')[0]}">
      <button data-battle="${i}" data-profile="${t.id}" aria-label="Habilidades de ${esc(c.name)}">${image('c'+t.id)}</button>
      <div class="identity"><small>${esc(t.name)}</small><h3>${esc(c.name)}</h3></div>
      <div class="lifeLine"><meter aria-label="Vida de ${esc(c.name)}" min="0" max="${max}" value="${t.hp}" low="${max*.34}" high="${max*.66}" optimum="${max}"></meter>
      <b>${iconOf('life')} <span class="health">${t.hp}</span>/${max}</b></div>
      <div class="attributes"><strong>${esc(c.el)}</strong><span>Poder ${c.stats[0]}${i===0&&blessing?' + 1':i===1&&(playback||state.fight)?.blood?' + 2':''}</span><span>Esquiva ${c.stats[2]}</span></div>
      <div class="conditions">${combatEffects(t)}</div>
      <div class="edge ${edge?'favored':risk?'exposed':''}">${edge?'▲ Vantagem':risk?'▼ Desvantagem':'◆ Neutro'}</div>
    </div>`;
  };
  const boss=(playback||state.fight)?.guardian;
  const blessing=(playback||state.fight)?.blessing;
  const edges=units.map((t,i)=>matchup(t,units[1-i])).filter(Boolean);
  return `<section class="arena combat ${boss?'moonDuel':''}"><div class="combatTop"><small>${title} <span data-biome></span></small>
    ${!playback&&state.tactics?`<button title="Chance na disputa de Poder se ambos atacarem" class="duelStyle tacticsKey" data-plan="attack">Plano de combate · D12 ${rate(state.tactics.rows[0].against[0].chance)}</button>`:''}
    ${state.battleHistory?.length?'<button class="duelStyle" data-combat-log>Dados e efeitos</button>':''}
    ${fx?'<button class="duelStyle" data-battle-audio aria-pressed="'+arenaSound+'">'+(arenaSound?'Silenciar arena':'Ativar som')+'</button>':''}
    ${!playback&&state.mapId==='mata'?'<button class="duelStyle" data-speed aria-pressed="'+quickForest()+'" title="Alternar duração das animações">Ritmo '+(quickForest()?'rápido':'normal')+'</button>':''}
    ${playback||boss?'':'<button class="duelStyle" data-duel>Mostrar '+(localStorage.getItem('sete-duel')==='figure'?'cartas':'miniaturas')+'</button>'}</div>
    <div class="duelHeads">${units.map(side).join('')}</div>
    ${(playback||state.fight)?.blood?'<div class="bloomRule">Lua de sangue · +2 de Poder para a selvagem</div>':''}
    ${blessing?`<div class="forestGrace">${iconOf('steps')}<b>Bênção da Mata · ${blessing===2?'1º de 2 encontros':'2º de 2 encontros'}</b><span>+1 Poder ${blessing===2?'· −1 dano recebido por golpe ':''}· +${blessing} Captura</span></div>`:''}
    ${boss?`<div class="bloomRule">${boss.low?'Vazante · +3 Esquiva':'Cheia · +2 Poder'}${boss.eclipse?' · Eclipse (+1 dano e −2 Esquiva)':''} &nbsp; ✦ &nbsp; Florescer em ${3-boss.exchanges%3} ${boss.exchanges%3===2?'troca':'trocas'} · cura 3</div>`:''}
    <div class="matchRule">${edges.length?'<b>'+edges.join(' · ')+'</b> &nbsp; Dano com vantagem · maior de 2D4 + 1':'Sem vantagem elemental · dano de 1D4'}</div>
    <div class="ring3d"></div>
    <p class="blow" aria-live="polite">${esc(desc)}</p><div class="row">${controls}</div></section>`;
}

function replayPanel(e){
  return arenaPanel(e.units,'TROCA '+e.n,'<button data-skip>Pular animação</button>','Resolvendo a jogada…');
}
function combat(){
  const f=state.fight,p=mine(),a=seat(f.a),b=seat(f.b),u=a.team[0],v=b?.team[0]??f.wild;
  const side=(q,t)=>`<div>${t?image('c'+t.id,'land'):image('batalha-obrigatoria','land')}<small>${q?esc(q.name):'SELVAGEM'}</small><h3>${t?C[t.id].name:'Encontro'}</h3>${t?stats(t):''}</div>`;
  const choose=(choice,label,disabled=false)=>act('fight',label,{choice},disabled);
  let controls='';
  if(f.step==='fight'&&f.sleep){
    controls=f.sleep===p.id?choose('nightmare','Pesadelo · dano direto')+choose('mist','Sumir na Névoa',p.item!=null&&p.team[0].hp>6):'Aguardando a Cuca…';
  }else if(f.step==='fight'){
    if(![f.a,f.b].includes(p.id)||f.chosen||f.forced)controls='<p>'+(f.forced?'Sob encanto. ':'')+'Aguardando as escolhas de combate…</p>';
    else{
      controls=choose('hit','Atacar · +1 Poder')+choose('guard','Defender · +2 Esquiva',p.relics.includes('RJ-05')&&state.story?.clean!=='RJ-05')+
        choose('run','Fugir · '+(state.tactics?.flee!=null?rate(state.tactics.flee/12):Math.min(12,f.n)+'/12'),!f.canFlee||p.relics.includes('RJ-05')&&state.story?.clean!=='RJ-05');
      if(f.n>1&&!f.enchanted&&p.potions.includes('P-25')&&!p.team[0].b?.bound&&!(p.item===3&&p.lock))
        controls+=p.team.map((t,target)=>target&&t.hp?act('fight','Soro · trocar por '+esc(C[t.id].name),{choice:'serum',target}):'').join('');
      if(p.team[0].id===76&&!p.skills.clean&&!f.blocked&&p.hand.length&&f.clean.length)controls+='<button data-clean>Descartar carta para remover efeito</button>';
      if(!f.blocked&&!f.enchanted&&[6,8].includes(p.team[0].id))controls+=choose('charm','Enfeitiçar'+(state.tactics?.charm?' · '+rate(state.tactics.charm/12):''));
      if(f.ribbon)controls+=choose('announce','Fita do amo · anunciar ataque');
      if(p.prep||f.rhythm)controls+=choose('burst',f.rhythm?'Golpe preparado grátis':'Golpe preparado (1 Preparo, +2 dano)');
      if(!f.fixed&&p.relics.includes('RJ-05'))controls+=choose('fixed','Fivela · atacar com 12');
    }
  }else if(f.who!==p.id)controls='Aguardando '+who(f.who)+'…';
  else if(f.step==='breath')controls=choose('use','Garrafa de Respiro · curar 2')+choose('pass','Passar');
  else if(f.step==='scout')controls=choose('peek','Essência de Pegadas · olhar o topo')+choose('skip','Iniciar sem usar');
  else if(f.step==='arrange')return '<section class="arena revealPanel"><h3>'+(f.iara?'Canto da Iara · escolha um encontro':'Essência de Pegadas')+'</h3>'+f.scout.map((id,i)=>'<article><small>'+(['Topo','Segunda carta','Terceira carta'][i])+'</small>'+creatureCard({id,hp:C[id].stats[1]})+'</article>').join('')+choose('keep',f.iara?'Primeira':'Manter ordem')+(f.scout.length>1?choose('invert',f.iara?'Segunda':'Inverter ordem'):'')+(f.scout.length>2?choose('third','Terceira'):'')+'</section>';
  else if(f.step==='reaction')controls='<p>'+esc(f.question.title)+'</p>'+f.question.options.map((t,i)=>choose(i,esc(t))).join('');
  else if(f.step==='double')controls=choose('roll','Rolar Ataque Duplo');
  else if(f.step==='wall')controls='<p>Muralha da Sumaúma · escolha quem inicia com proteção.</p>'+p.team.map((t,i)=>t.hp?choose(i,C[t.id].name):'').join('')+choose('stop','Passar');
  else if(f.step==='push')controls=f.push.map(t=>choose(t,'Empurrar para a clareira '+t)).join('')+choose('stop','Passar');
  else if(f.step==='hunt')controls='<p>Fôlego da Caçada · converta Preparo em Evolução</p>'+Array.from({length:f.hunt+1},(_,i)=>choose(i,i?'Converter '+i:'Guardar Preparo')).join('');
  else if(f.step==='tracker')controls='<p>Captura falhou · D12 '+f.attempt.n+' + '+f.attempt.bonus+'</p>'+(f.attempt.tracker!==false?choose('reroll','Rolar de novo · 2 moedas · '+catchOdds(f,f.attempt.bonus)):'')+(p.potions.includes('P-23')?choose('potion','Gota de Segunda Chance · '+catchOdds(f,f.attempt.bonus)):'')+choose('keep','Seguir viagem');
  else if(f.step==='capture'){
    const rare=[15,18,26,34,70].includes(v.id);
    controls='<p>Vitória! Tentar captura · '+(rare?'11 ou 12 naturais':'8+ no D12 com bônus'+(f.blessing?' (Bênção +'+f.blessing+')':''))+'</p>'+
      Array.from({length:1+(rare?0:Math.min(p.prep,p.effects.bait||0))},(_,bait)=>{
        const extra=bait?' · gastar '+bait+' Preparo (+'+bait+')':'';
        return (!rare&&p.potions.includes('P-22')?[false,true]:[false]).map(aroma=>{
          const label=extra+(aroma?' · Aroma do Laço +2':'')+' · '+catchOdds(f,(state.captureBase??0)+bait+(aroma?2:0));
          return p.team.length<3?act('fight','Rolar D12'+label,{choice:'yes',bait,aroma}):p.team.map((t,i)=>act('fight','Se capturar, liberar '+C[t.id].name+label,{choice:i,bait,aroma})).join('');
        }).join('');
      }).join('')+choose('stop','Seguir viagem');
  }
  else if(f.step==='refuse')controls=choose('no','Evitar com o Gorro')+choose('yes','Enfrentar');
  else if(f.step==='tier')controls='<p>Você escolhe a forma da selvagem.</p>'+[1,2,3].slice(0,state.evolutions>=4?3:2).map(i=>choose(i,'Forma '+i)).join('');
  else if(f.step==='continue')controls=p.team.map((t,i)=>t.hp?choose(i,'Continuar com '+C[t.id].name):'').join('')+choose('stop','Encerrar luta');
  else if(f.step==='trophy'||f.step==='mythic'){
    const trophy=f.step==='trophy';
    return '<section class="arena prizeShelf"><small>'+(trophy?'ÚLTIMO CORAÇÃO · +2 EVOLUÇÃO':'VITÓRIA MÍTICA · ANTES DA CAPTURA')+'</small><h2>'+(trophy?'Tomar uma relíquia do rival?':'Escolha uma relíquia grátis')+'</h2><div>'+
      f.prizes.map(k=>{
        const jar=pact(k),name=jar?.[2]??cards[k][0];
        return '<article>'+image(jar?'tesouro-'+k:k)+'<div><h3>'+esc(name)+'</h3><p>'+esc(jar?.[3]??cards[k][4])+'</p>'+
          (jar?'<p class="warn">'+esc(jar[4])+'</p>':'')+'</div>'+choose(k,trophy?'Tomar':'Escolher')+'</article>';
      }).join('')+'</div>'+(trophy?choose('skip','Deixar com o rival'):'')+'</section>';
  }
  else if(f.step==='steal')controls=choose('yes','Roubar encanto · 1 ◈')+choose('no','Deixar com o rival');
  if(v)return arenaPanel([arenaUnit({...u,name:a.name},a),arenaUnit({...v,name:f.guardian?'Guardiã ancestral':b?.name||'Selvagem'},b)],(v.id===97?'CIDADE SOTERRADA':f.guardian?'LAGO DA LUA':b?'DUELO':'ENCONTRO SELVAGEM')+' · TROCA '+f.n,controls,f.question?.detail||f.last||'O maior Poder com D12 define quem golpeia.');
  return `<section class="arena"><small>${b?'DUELO':'ENCONTRO SELVAGEM'} · TROCA ${f.n}</small>
  <div class="fighters">${side(a,u)}<b>⚔</b>${side(b,v)}</div><p class="blow">${esc(f.last||'O maior Poder com D12 define quem golpeia.')}</p><div class="row">${controls}</div></section>`;
}
const sumCards=counts=>Object.values(counts).reduce((total,n)=>total+n,0);
function cardList(counts,empty){
  const label=k=>cards[k]?.[0]??pact(k)[2];
  const keys=Object.keys(counts).sort((a,b)=>label(a).localeCompare(label(b),'pt-BR'));
  if(!keys.length)return '<p class="blank">'+empty+'</p>';
  return '<div class="archiveCards">'+keys.map(k=>{
    const jar=k.startsWith('RJ-'),item=jar||/^[PR]-/.test(k);
    const [name,cost,pc,,rule]=cards[k]??[label(k),0,0,0,pact(k)[3]];
    const note=isAltar(k)?'Altar · '+cost+' ◈':isEncounter(k)?'Encontro · '+cost+' ◈':jar?'Relíquia do jarro':item?(k[0]==='P'?'Poção':'Relíquia')+' · '+cost+' ouro':(cost?'Custo '+cost+' ◈':'Inicial')+(pc?' · +'+pc+' Compra':'');
    return '<details><summary>'+(jar?image('altar-garrafa-do-saci'):image(k))+'<div><b>'+esc(name)+'</b><span>'+note+'</span></div><strong>×'+counts[k]+'</strong></summary>'+
      '<div class="bookRule">'+(jar?'':image(k))+'<p>'+esc(rule)+'</p>'+(jar?'<p class="warn">'+esc(pact(k)[4])+'</p>':'')+gloss(rule)+'</div></details>';
  }).join('')+'</div>';
}
function inventory(p){
  const group=list=>list.reduce((all,k)=>{all[k]=(all[k]||0)+1;return all},{});
  return '<h3>Encanto em transporte</h3>'+(p.item==null?'<p>Nenhum encanto em transporte.</p>':'<details><summary>'+esc(items[p.item][0])+'</summary>'+itemInfo(p.item)+'</details>')+
    '<h3>Poções · '+p.potions.length+'/3</h3>'+cardList(group(p.potions),'Nenhuma poção.')+
    (p.tear?tearInfo():'')+'<h3>Relíquias · '+(p.relics.length+Number(!!p.tear))+'</h3>'+cardList(group(p.relics),'Nenhuma relíquia.')+
    '<h3>Entregas · '+p.delivered.length+(state.prestige?'':'/'+state.rules.goal)+'</h3>'+p.delivered.map(i=>'<details><summary>'+esc(items[i][0])+' · '+items[i][1]+' pts</summary>'+itemInfo(i)+'</details>').join('');
}
function earnedXP(row,bonus=0){
  if(!row)return '';
  const labels={games:'Conclusão',wins:'Vitória',draws:'Empate',deliveries:'Entregas',quests:'Missão'};
  const total=Object.values(row).reduce((a,b)=>a+b,0);
  const coins=coinsFor({bonus,games:1,wins:Number(!!row.wins),draws:Number(!!row.draws)});
  return '<details class="earnedXP"><summary>+'+total+' XP · +'+coins+' Moedas de Encanto</summary>'+
    Object.entries(row).map(([key,n])=>labels[key]+' +'+n).join(' · ')+'</details>';
}
function openBook(index,tab){
  const s=state,q=s.seats[index],self=q.id===s.me;
  const pages={...(self?{draw:'Compra · '+q.deck,discard:'Descarte · '+q.discard}:{}),all:'Baralho · '+sumCards(q.collection),items:'Itens',team:'Equipe',...(self?{market:'Estoque · '+s.stock}:{})};
  if(!pages[tab])tab=self?'draw':'all';
  const nav=s.seats.map((u,i)=>'<button data-book="'+i+'" data-page="'+tab+'" aria-pressed="'+(i===index)+'">'+image(pawnArt(s.players[i]))+'<b>'+esc(u.id===s.me?'Você':u.name)+'</b></button>').join('');
  const tabs=Object.entries(pages).map(([key,label])=>'<button data-book="'+index+'" data-page="'+key+'" aria-pressed="'+(key===tab)+'">'+label+'</button>').join('');
  let body;
  if(tab==='team')body=q.team.map((u,i)=>'<details><summary>'+(i?'Reserva':'Líder')+' · '+esc(C[u.id].name)+' · '+u.hp+' ♥</summary>'+creatureCard(u)+'</details>').join('');
  else if(tab==='items')body=inventory(q);
  else{
    const [counts,note,empty]={
      draw:[q.drawCounts,'Cartas que ainda estão na sua pilha de compra, em ordem alfabética.','A pilha será reposta com o descarte quando você precisar comprar.'],
      discard:[q.discardCounts,'Cartas descartadas. As ações jogadas neste turno vão para cá ao encerrar.','O descarte está vazio.'],
      all:[q.collection,'Todas as ações de '+(self?'seu baralho':'quem você selecionou')+', sem revelar a mão ou a ordem de compra.','Sem cartas.'],
      market:[s.stockCounts,'Cartas que ainda podem entrar na oferta. As cartas expostas na mesa ficam fora desta lista.','Estoque esgotado.']
    }[tab];
    body='<p>'+note+'</p>'+cardList(counts,empty);
  }
  show('<section class="book" data-index="'+index+'" data-section="'+tab+'"><small>Consulta da mesa</small><h2>Baralhos e itens</h2><nav class="readers">'+nav+'</nav>'+
    '<p><b>'+esc(q.name)+'</b>'+(s.players[index].style?' · ✦ '+esc(s.players[index].style.title):'')+' · '+place(q.pos)+' · '+q.hp+' ♥ · '+q.gold+' ouro · '+q.pe+' PE</p><nav class="shelves">'+tabs+'</nav><article>'+body+'</article></section>');
}
function marketPanel(market,p){
  const pairs=market.filter(Boolean),skip=market.indexOf(null);
  const slots=[...new Set(pairs.map(x=>x.slot))],stock=[...new Set(pairs.map(x=>x.incoming))];
  const column=(name,title,values)=>'<div><h4>'+title+'</h4>'+values.map(v=>{
    const out=name==='outgoing',k=out?p.shop[v]:v;
    return '<label><input type="radio" name="'+name+'" value="'+esc(String(v))+'" '+(values.length===1?'checked':'')+'>'+
      shopFace(k,out?'Vaga '+(v+1):'Estoque')+'</label>';
  }).join('')+'</div>';
  return '<section class="arena marketPanel"><h3>'+(skip<0?'Feira a Contravento':'Vale do Mercador')+'</h3>'+
    '<p>Compare os preços de compra. A troca só renova a banca.</p><div class="marketGrid">'+
    column('outgoing','Sai da banca',slots)+column('incoming','Entra na banca',stock)+'</div>'+
    '<div class="marketFooter"><button class="gold" data-exchange disabled>Confirmar troca</button>'+
    (skip<0?'':act('decide','Manter vitrine',{choice:skip}))+'</div></section>';
}
function updateExchange(panel){
  const slot=panel.querySelector('[name=outgoing]:checked')?.value;
  const incoming=panel.querySelector('[name=incoming]:checked')?.value;
  const choice=state.reveal.market.findIndex(x=>x&&x.slot===Number(slot)&&x.incoming===incoming);
  const button=panel.querySelector('[data-exchange]');
  button.disabled=choice<0;
  button.dataset.exchange=choice;
  button.textContent=choice<0?'Confirmar troca':'Trocar '+cards[mine().shop[slot]][0]+' por '+cards[incoming][0];
}
document.addEventListener('change',e=>{
  const panel=e.target.closest('.marketPanel');
  if(panel)updateExchange(panel);
});
function revealPanel(s,p){
  if(s.reveal?.market)return marketPanel(s.reveal.market,p);
  const [title,labels]=s.decision||['Manter a carta ou mandar para o fundo?',[]];
  const {keys=[],wild=[],select,bottom,choices}=s.decision?s.reveal||{}:{keys:[p.top]};
  const button=(text,choice)=>{
    const face=choices?.[choice];
    if(face?.offerSlot!=null)return offerChoice(face.offerSlot,act('decide','Enviar ao fundo · '+esc(text),{choice}));
    return cardChoice(face,act('decide',esc(text),{choice}));
  };
  const position=i=>s.reveal?.inventory?'Na mochila':bottom?'Fundo do baralho':i? (i+1)+'ª carta':'Topo do baralho';
  const faces=keys.map((k,i)=>'<article>'+cardFace(k,'revealed',position(i))+
    (select?button(labels[i],i):'')+'</article>').join('');
  const beasts=wild.map((id,i)=>{
    const c=C[id],[power,hp,dodge]=c.stats;
    return '<article><div class="detail">'+image('c'+id)+'<div><small>'+position(i)+' · '+esc(c.el)+'</small><h2>'+esc(c.name)+'</h2>'+
      '<b>Poder '+power+' · Resistência '+hp+' · Esquiva '+dodge+'</b>'+
      '<p>Passiva · '+esc(c.p)+'</p><p>Ativa · '+esc(c.a)+'</p></div></div>'+gloss(c.p+' '+c.a)+'</article>';
  }).join('');
  const controls=s.decision?(select?'':labels.map(button).join('')):
    act('peek','Manter no topo')+act('peek','Colocar no fundo',{choice:'bottom'});
  return '<section class="arena'+(faces||beasts?' revealPanel':'')+'"><h3>'+esc(title)+'</h3>'+faces+beasts+controls+'</section>';
}
function waypointPanel(s,p,compact=false){
  const {action,plan,to}=s.waypoint,h=house(p.pos),jar=h.icon==='altar-garrafa-do-saci';
  const rivals=(s.waypoint.rivals||[]).map(id=>seat(id));
  const challenges=rivals.map(q=>{
    const lead=q.team[0],c=C[lead.id];
    const cargo=q.item==null?'<span>Sem item de objetivo</span>':
      '<span class="carrying">'+image('item'+q.item)+'Objetivo · '+esc(items[q.item][0])+'</span>';
    return '<div class="routeRival"><button class="rivalProfile" data-seat="'+s.seats.indexOf(q)+'" title="Ver equipe e inventário">'+
      image('c'+lead.id,'rivalPortrait')+'<span class="rivalDetails"><strong>'+esc(q.name)+' '+hearts(q.hp)+' '+q.hp+'/'+state.rules.hearts+'</strong>'+
      '<span>Líder · '+esc(c.name)+' ('+esc(c.el)+')</span>'+cargo+(q.bounty?'<span>'+bountyLabel(q)+'</span>':'')+'</span></button>'+
      act('challenge','Desafiar '+esc(q.name)+' · 1 de Compra',{target:q.id},p.pc<1)+'</div>';
  }).join('');
  const cost=action==='take'?3:jar?2:1;
  const title=action==='take'?'Encanto escondido':place(p.pos);
  const label=action==='take'?'Recolher encanto':action==='shop'?'Visitar comerciante':jar?'Abrir jarro':'Abrir baú';
  const disabled=!plan||p.mv<plan.needed;
  const next=plan?.stop&&plan.stop.to!==to?'até '+place(plan.stop.to):'até o destino';
  const info=plan?stepCount(plan.cost)+' '+esc(next)+' · Saldo de '+stepCount(p.mv):'A próxima passagem está bloqueada.';
  const notice=action||rivals.length&&!p.shop?(action==='open'?s.piles[p.pos]+' recompensa(s) disponíveis. ':'')+'Você tem '+p.pc+' de Compra.':
    p.shop?'Sua banca · '+p.gold+' de ouro':esc(s.log[0]||'');
  const interaction=action==='refill'?waterOptions(p):action==='lake'?portActions(p,false):action?act(action,label+' · '+cost+' de Compra',action==='open'?{to:p.pos}:{},p.pc<cost,'gold'):'';
  if(compact)return interaction+rivals.map(q=>act('challenge','Desafiar '+esc(q.name)+' · 1 ◈',{target:q.id},p.pc<1)).join('')+
    act('route-next','Continuar rota',{},disabled)+act('route-stop','Parar aqui');
  const stocks=p.shop?'<div class="cards">'+(p.shop.map(k=>card(k,'shop')).join('')||'<p>Banca esgotada.</p>')+'</div>':'';
  return '<section class="arena resumePanel waypoint"><small>Rota para '+esc(place(to))+'</small>'+
    '<div class="spot">'+image(h.icon)+'<div><h3>'+esc(title)+'</h3><p>'+notice+'</p></div></div>'+stocks+
    interaction+
    (challenges?'<div class="rivals">'+challenges+'</div>'+(p.pc<1?'<p class="warn">Falta 1 de Compra para desafiar.</p>':''):'')+
    '<p class="'+(disabled?'warn':'')+'">'+info+'</p><div class="row">'+act('route-next','Continuar rota',{},disabled,action?'':'gold')+act('route-stop','Parar aqui')+'</div></section>';
}
function resumePanel(s,p){
  const {to,cost,needed,stop,victory}=s.resume;
  const steps=stepCount;
  const pause=stop&&stop.to!==to?(stop.action?'até '+place(stop.to):stop.fight?'até a próxima batalha':'até a próxima decisão'):'até o destino';
  return '<section class="arena resumePanel"><small>'+(victory?'Vitória · ':'')+'Rota interrompida</small>'+
    '<h3>Continuar até '+esc(place(to))+'?</h3>'+
    '<p>'+steps(cost)+' '+pause+' · Você tem '+steps(p.mv)+'.</p>'+
    (needed<cost?'<p>Com o bônus de travessia, bastam '+steps(needed)+' para partir.</p>':'')+
    '<div class="row">'+act('decide','Continuar rota',{choice:0},false,'gold')+act('decide','Parar aqui',{choice:1})+'</div></section>';
}
function lossPanel(s,p){
  const owner=s.lossChoice===s.me;
  if(!owner)return '<section class="arena"><small>Retorno ao santuário</small><h3>'+who(s.lossChoice)+' está escolhendo qual criatura perder.</h3></section>';
  return '<section class="arena lossPanel"><small>Retorno ao santuário</small><h3>Qual criatura você vai perder?</h3>'+
    '<p>Você perdeu o último coração. Escolha uma criatura para sair da equipe. As demais voltam recuperadas no seu próximo turno.</p>'+
    '<div class="lossList">'+p.team.map((u,i)=>'<button data-loss="'+i+'">'+image('c'+u.id)+'<b>'+esc(C[u.id].name)+'</b><span>'+(i?'Reserva':'Líder')+' · '+(u.hp?u.hp+' ♥':'Derrotada')+'</span></button>').join('')+'</div></section>';
}
let planning=false;
function roadKind(id){
  const p=mine(),icon=house(id).icon;
  if(icon==='batalha-obrigatoria')return 'fight';
  if(terrainMap().dunes?.[id])return 'action';
  if(state.desert?.springs.includes(id))return 'action';
  if(state.lake?.guardian.awake&&approaches.includes(id))return 'action';
  if((state.lake&&docks[id]&&!state.lake.used&&(!state.lake.low||!state.lake.searched.includes(id)))||['santuario','descanso','comerciante'].includes(icon)||
    (state.piles[id]&&!state.visited.includes(id))||state.drops[id]?.length||
    (state.goals.includes(id)&&p.item==null)||
    state.seats.some(q=>eligibleRival(p,q,id)))return 'action';
  return 'free';
}
function roadMarks(force=false){
  if(!planning&&!force)return null;
  const marks={},p=mine();
  for(const {id} of terrainMap().houses){
    if(id===p.pos)continue;
    const trip=state.travel?.[id],r=state.paths.find(path=>path.to===id);
    const cable=r&&!r.locked&&r.cable&&p.pc>0&&r.cost>1&&r.cost-1<=p.mv;
    const fly=p.flight.includes(id)&&p.mv>=2;
    if(trip&&trip.needed<=p.mv)marks[id]={kind:roadKind(id),cost:trip.cost};
    else if(cable||fly)marks[id]={kind:roadKind(id),cost:cable?r.cost-1:2,special:true};
  }
  return marks;
}
function toggleRoads(enable=!planning){
  if(!myTurn()||playback||state.resume)return;
  planning=enable;
  const btn=$('[data-roads]');
  btn?.setAttribute('aria-pressed',String(planning));
  $('#roadKey').hidden=!planning;
  board?.update(state,focused,roadMarks());
}
function tripDetails(i){
  const p=mine(),trip=state.travel?.[i];
  if(!trip)return '<p>Sem rota aberta a pé.</p>'+houseInfo(i,false,true);
  const stop=trip.stop,leg=stop??trip;
  const reason=stop?.fight?'Batalha obrigatória':stop?.action==='challenge'?'Possível duelo':stop?.action?'Interação opcional':'Decisão de habilidade';
  const steps=trip.route.map((id,index)=>{
    const kind=roadKind(id),name=place(id);
    return `<li class="${kind} ${stop&&index>=stop.count?'later':''}">${image(house(id).icon)}<span>${index+1}. ${name}</span>${stop?.to===id?'<b>Parada</b>':''}</li>`;
  });
  return `<section class="tripCard">
    <div class="tripTotals"><div>Rota completa<strong>${stepCount(trip.cost)}</strong></div><div>Disponíveis<strong>${stepCount(p.mv)}</strong></div></div>
    ${trip.needed<trip.cost?'<p>Com os bônus do caminho, bastam '+stepCount(trip.needed)+' para a rota completa.</p>':''}
    ${stop?'<p class="stopNotice '+(stop.fight?'fight':'action')+'"><b>'+reason+'</b>'+(stop.fight?'':' · '+place(stop.to))+' após '+stepCount(stop.cost)+'.'+(stop.to!==i?' O peão para aqui antes de continuar.':'')+'</p>':''}
    ${p.mv<leg.needed?'<p class="short">Faltam '+stepCount(leg.needed-p.mv)+' para começar a rota.</p>':trip.needed>p.mv?'<p class="short">Você pode iniciar, mas faltam '+stepCount(trip.needed-p.mv)+' para completar a rota.</p>':''}
    <ol>${steps.join('')}</ol>
    ${'<div class="houseSummary">'+houseInfo(i,false,true)+'</div>'}
  </section>`;
}
function dropPawn(to){
  if(!myTurn()||busy||playback||modal.open)return;
  focused=to;game();show(locationPanel());
}

new ResizeObserver(([entry])=>document.documentElement.style.setProperty('--header-h',entry.target.offsetHeight+'px')).observe(document.querySelector('header'));
function game(){
  stopDrag();
  const s=state,p=mine(),turn=myTurn(),final=s.phase==='finished';
  if(!turn||playback||s.resume)planning=false;
  music(final?'':playback||s.fight||s.prestige?.players.some(row=>row.total>=s.prestige.target)?'duelo':'mata');
  if(!$('#table')){
    screen.innerHTML=`<section id="table"><div id="bar"></div><aside id="crew" class="rail panel"></aside><div id="wallet"></div><div id="piles" class="panel"></div><div id="finish" class="panel"></div>
      <section class="surface"><button class="mapRose" type="button" aria-label="Ampliar a área do mapa" aria-pressed="false" data-map-wide>${iconOf('compass')}<span>Expandir</span></button><div id="map" role="region" aria-label="Mapa da jornada. Use Destinos para explorar pelo teclado.">Abrindo a mata…</div>
      <div class="tools"><button data-cam="+" aria-label="Ampliar">＋</button><button data-cam="-" aria-label="Reduzir">−</button><button data-cam="focus" title="Arraste o peão até o destino para seguir a rota">Meu peão</button><button data-cam="home">Mapa</button><button data-cam="tilt" aria-pressed="false">Vista aérea</button><button data-legend>Legenda</button></div>
      <div id="atmosphere" aria-hidden="true"></div><button id="moonBar" data-naia hidden></button><button id="tide" data-tide hidden></button><div id="roadKey" hidden></div><div id="center"></div></section><aside class="panel rail" id="rail"></aside>
      <section class="tray panel" id="tray"></section></section>`;
    if(!loading){loading=true;
      const map=$('#map');
      import('./mesa.js').then(m=>m.mountMap(map,i=>{focused=i;game();if(!state.fight&&!playback&&!modal.open)show(locationPanel()+(i===mine().pos?houseInfo(i):''));},()=>myTurn()&&!busy&&!playback&&!modal.open,dropPawn,houseInfo,toggleRoads,roadMarks,terrainMap())).then(m=>{
        loading=false;
        if(!map.isConnected){m.dispose();if($('#table')){$('#table').remove();game()}return;}
        board=m;board.update(state,focused,roadMarks());if(innerWidth<700)m.control('focus');
        if(m.flat){$('[data-cam=tilt]').hidden=true;toast('Vista plana ativa · WebGL indisponível');}
      }).catch(e=>{loading=false;console.error(e);map.textContent='Não foi possível abrir o mapa. Recarregue a página.';});
    }
  }
  const sky=$('#atmosphere');
  $('#table').classList.toggle('ascension',!final&&!!s.prestige?.players.some(row=>row.total>=s.prestige.target));
  sky.dataset.theme=s.world&&!s.fight&&!playback&&!final?s.world.theme:'';
  $('#tide').hidden=!s.lake&&!s.desert;
  if(s.desert){
    const x=s.desert;
    if(x.city&&!x.cityWon)$('#tide').setAttribute('aria-label','Cidade Soterrada aberta · clima e fontes');
    else $('#tide').removeAttribute('aria-label');
    $('#table').dataset.sert=x.night?'night':'day';
    $('#tide').textContent=(x.night?'☾ ':'☀ ')+(x.city&&!x.cityWon?'Cidade aberta':x.season)+' · '+x.flask+'/4 💧';
    $('#tide').title='Cantil, fontes e caravana · Rodada '+x.round;
  }else delete $('#table').dataset.sert;
  if(s.lake){
    $('#table').dataset.lunar=s.lake.low?'low':'high';
    $('#tide').textContent=(s.lake.low?'✦ Vazante':'⚓ Cheia')+' · Rodada '+s.lake.round;
    $('#tide').title=s.lake.low?'Atalhos abertos e busca nos portos':'Travessias de canoa disponíveis';
  }else delete $('#table').dataset.lunar;
  const legend=$('#roadKey');
  legend.hidden=!planning;
  legend.innerHTML='<b>Passos · '+p.mv+'</b><span class="free">● Livre</span><span class="action">◆ Interação</span><span class="fight">▲ Batalha</span>';
  board?.update(s,focused,roadMarks());
  $('#bar').innerHTML=`${invite()}<strong class="turnBadge">${iconOf('compass')} ${final?'Fim da jornada':'Turno '+s.turn+' · '+(localTable?(s.fight?'Decisão de ':'Vez de ')+who(s.me):s.active===p.id?'Sua vez':who(s.active))}</strong>
    ${isBot()&&!playback?`<button data-bot-pause>${botPaused?'Retomar bot':'Pausar bot'}</button><button data-bot-speed aria-pressed="${botFast}">${botFast?'Ritmo 3×':'Ritmo 1×'}</button>`:''}
    ${!isBot()&&!final&&!s.fight&&!s.decision&&!s.pact&&!playback&&!s.lossChoice&&!s.returnChoice&&!s.waypoint&&!s.resume&&!p.peek?'<button class="browseRoutes" data-trails="all">Destinos</button>':''}
    ${isBot()?'':turn&&!s.resume&&!playback?'<button data-roads aria-pressed="'+planning+'">Rotas</button>':'<button data-here>Minha casa</button>'}`;
  $('#wallet').innerHTML=`<div class="resources tokens">${[['♥','Vidas',p.hp],['➤','Passos',p.mv],['◈','Compra',p.pc],['✧','Evolução',p.pe],['●','Ouro',p.gold],['⚔','Preparo',p.prep],['◇','Créditos',p.credit]].map(([i,name,value],j)=>`<span title="${terms.find(t=>t[1]===name)?.[2]||name}${j===1?' · '+stepText(s.rules.steps)+' no início do turno':''}">${iconOf(['life','steps','buy','rise','coin','blades','credit'][j])} <b>${value}</b> ${name}</span>`).join('')}</div>`;
  const taleChoice=storyTurn(s)&&!final&&s.story?.task&&!s.decision&&!s.fight&&!s.pact&&!p.peek&&!s.lossChoice&&!s.returnChoice;
  const decision=taleChoice?'<section class="arena storyPick"><small>DIÁRIO · '+esc(s.mission.name)+'</small><h3>'+(storyTitles[s.story.task]||'Escolha sua recompensa')+'</h3><div class="row">'+storyButtons(s)+'</div><button data-objective>Ver detalhes no diário</button></section>':s.waypoint&&!s.pact&&!s.decision?waypointPanel(s,p):s.resume?resumePanel(s,p):s.lossChoice?lossPanel(s,p):s.returnChoice?'<section class="arena"><h3>Vela dos Perdidos</h3>'+(s.returnChoice.sites?s.returnChoice.candle?act('return-item','Essência de Vela Acesa · rolar 2 dados',{choice:'use'})+act('return-item','Não usar',{choice:'pass'}):s.returnChoice.sites.map(to=>act('return-item',place(to),{to})).join(''):'Aguardando '+who(s.returnChoice.who))+'</section>':s.decision?revealPanel(s,p):'';
  $('#center').innerHTML=playback?replayPanel(playback):decision?decision:final?`<section class="arena"><small>FIM DA JORNADA</small><button data-final-show>✦ Rever o final</button><button data-journal="career">✦ Ver progressão</button><button data-journal="shop">Loja de Encantos</button><h2>${s.winners.length>1?'Empate entre ':'Vitória de '}${s.winners.map(who).join(' e ')}</h2>${s.seats.map((q,i)=>`<p>${esc(q.name)}${s.players[i].bot?' · '+botLabel(s.players[i]):''} · ${q.delivered.length} entregues · ${s.players[i].score} ${s.prestige?'PP':'pontos'}</p>${earnedXP(q.journeyXP,q.storyCoins)}`).join('')}${s.me===s.host?act('reset','Voltar à sala',{},false,'gold'):'Aguardando o anfitrião'}</section>`:s.fight?combat():s.pact?jarDecision(s.pact):p.peek?revealPanel(s,p):'';
  renderMoon(s);
  const market=$('#center .marketPanel');if(market)updateExchange(market);
  const ring=$('.ring3d'),event=playback;
  const finish=()=>{if(event&&playback===event&&$('#table')){playback=null;game()}};
  if((s.resume||s.lossChoice===s.me)&&!event&&innerWidth<931)$('#center').scrollIntoView({block:'nearest'});
  if(event)$('[data-skip]').onclick=finish;
  const units=event?.units||(ring?[seat(s.fight.a).team[0],seat(s.fight.b)?.team[0]??s.fight.wild]:[]);
  if(!ring)closeArena();
  else {
    const failed=err=>{
      if(!ring.isConnected)return;
      console.error(err);closeArena();ring.hidden=true;
      if(event)setTimeout(finish,250);
    };
    const draw=module=>{
      if(!ring.isConnected)return;
      duel=module;
      try{
        duel.arena(ring,units,event,finish,battleAudio,event?.house??s.fight?.house,terrainMap().houses,quickForest());
        if(!fx&&s.exchange&&s.exchange.id===s.serial&&$('.combat .blow')){
          $('.combat .blow').textContent=s.exchange.rolls.map(r=>duel.rollText(r,s.exchange)).join(' · ')+' · '+duel.outcome(s.exchange);
        }
      }catch(error){failed(error)}
    };
    if(duel)draw(duel);
    else import('./arena.js').then(draw).catch(failed);
  }
  $('#crew').innerHTML=`${travelers(s,true)}<h3>Minha equipe</h3>${portraits(p)}
    ${p.item!=null?`<button data-item="${p.item}">${items[p.item][0]} · ${p.item===1?Math.min(8,p.expiry)+' turnos':items[p.item][1]+' pts'}</button>`:''}
    <button data-tab="bag">Mochila</button>`;
  $('#rail').innerHTML=`<button data-visitors class="rosterCompact">Viajantes · ${s.players.length}</button><h3>Viajantes</h3>${travelers(s)}${s.mapId==='mata'&&!s.fight&&!playback&&!final?'<button class="bountyOpen" data-bounties>Duelos e recompensas</button>':''}<h3>Ofertas</h3>
    <div class="shelf">${s.offer.map((k,i)=>card(k,'offer',i)).join('')}</div>
    <button data-tab="offer">Ver ofertas · ${s.stock}</button>${houseMenu(s,p)}`;
  $('#piles').innerHTML=`<button data-book="${s.seats.indexOf(p)}" data-page="draw">Baralho <b>${p.deck}</b></button>
    <button data-book="${s.seats.indexOf(p)}" data-page="discard">Descarte <b>${p.discard}</b></button>`;
  $('#finish').innerHTML=`<button data-here>${s.desert&&terrainMap().wells[p.pos]?'Fonte':s.lake&&docks[p.pos]?'⚓ Porto':'Minha casa'}</button>
    ${turn&&s.options.length?'<button data-powers>Habilidades · '+s.options.length+'</button>':''}
    ${turn&&p.remaining===1&&[32,88].includes(p.team[0].id)?act('hold','Guardar '+cards[p.hand[0]][0]+' e encerrar'):''}
    ${turn?activeOffers(p):''}
    ${turn&&p.team[0].id===67&&!p.remaining&&p.mv&&[house(p.pos).terrain,house(p.pos).icon].includes('sombra')?act('end','Encerrar sem guardar passo',{leave:true}):''}
    ${turn&&p.potions.includes('P-04')&&house(p.pos).icon==='descanso'&&!p.remaining?act('end','Bálsamo · curar e encerrar',{balm:true}):''}
    ${turn?act('end',p.remaining?'Restam '+p.remaining+' carta'+(p.remaining===1?'':'s'):'Encerrar turno',{},!!p.remaining,'gold'):''}`;
  let body='';
  if(tab==='hand')body=(turn&&p.hand.length&&!playback?'<div id="playZone"><span>Arraste uma carta para o mapa</span></div>':'')+`<div class="cards fan ${p.hand.length>5?'long':''}">${p.hand.map((k,i)=>card(k,'hand',i)).join('')||`<p>${turn?'Mão resolvida. Use os recursos restantes ou encerre o turno.':'Suas cartas chegam no início do seu turno.'}</p>`}</div>`;
  if(tab==='offer')body='<div class="cards">'+s.offer.map((k,i)=>card(k,'offer',i)).join('')+'</div>';
  if(tab==='team')body='<div class="cards">'+p.team.map((u,i)=>`<button class="unit" data-unit="${i}">${image('c'+u.id,'land')}<b>${i===0?'✦ ':''}${C[u.id].name}</b><span>${stats(u)}</span></button>`).join('')+'</div>';
  if(tab==='bag')body=`${p.tear?tearInfo():''}${p.shop?'<h3>Na banca · pague em ouro</h3><div class="cards">'+p.shop.map(k=>card(k,'shop')).join('')+'</div>':''}
    <div class="row">${[...p.potions,...p.relics].map(k=>k.startsWith('RJ')?`<button data-pact="${k}">${pact(k)[2]}</button>`:card(k,'bag')).join('')||'<p>Encontre poções e relíquias com o comerciante.</p>'}</div>`;
  if(tab==='log')body='<ol>'+s.log.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ol>';
  $('#tray').classList.toggle('inHand',tab==='hand');
  $('#tray').innerHTML=`<div class="tabs">${s.treasures?.length&&!isBot()?'<button data-treasure="0">Tesouros</button>':''}${s.prestige?'<button class="ppTab" data-prestige="'+esc(s.me)+'">✦ Prestígio · '+s.players.find(q=>q.id===s.me).score+(s.rules.roundLimit?' PP · Rodada '+Math.ceil(s.turn/s.seats.length)+'/'+s.rules.roundLimit:'/'+s.prestige.target)+'</button>':''}${s.mission?'<button data-objective>◇ '+(s.story?.options.length?'✦ ':'')+'Missão '+(s.mission.done?'✓':s.mission.count+'/'+s.mission.target)+'</button>':''}${eventButton(s)}${s.battleHistory?.length?'<button data-combat-log>Dados e efeitos</button>':''}${Object.entries({hand:'Mão · '+p.remaining,offer:'Ofertas · '+s.stock,team:'Equipe',bag:'Mochila',log:'Diário'}).map(([t,n])=>`<button data-tab="${t}" aria-pressed="${tab===t}">${iconOf(t)} ${n}</button>`).join('')}<button class="bookOpen" data-book="${s.seats.indexOf(p)}" data-page="draw">${iconOf('hand')} Baralhos e itens</button><button data-journal="career">✦ Jornada e bestiário</button><button data-visitors>Viajantes</button></div>
    ${p.tax||p.trail?`<small>${p.tax?'Oferta +'+p.tax+' ◈ ':''}${p.trail?'Rota +'+p.trail+' passo':''}</small>`:''}${body}`;
  if(isBot()){
    for(const button of document.querySelectorAll('#table [data-do]'))button.disabled=true;
    $('#finish').innerHTML='<strong role="status">'+who(s.me)+(botPaused?' · em pausa':' está jogando…')+'</strong>';
  }
  const hand=[...document.querySelectorAll('.fan .card')];
  hand.forEach((b,i)=>b.style.setProperty('--tilt',hand.length>5?0:i-(hand.length-1)/2));
}

document.addEventListener('click',async e=>{
  const b=e.target.closest('button,.flatDuel img[data-battle]');if(!b)return;

  if(b.hasAttribute('data-final-show')&&state.phase==='finished'){finale(state);return}
  if(b.hasAttribute('data-battle-audio')){
    arenaSound=!arenaSound;localStorage.setItem('sete-arena-sound',arenaSound?'on':'off');
    if(!arenaSound)silence();
    b.textContent=arenaSound?'Silenciar arena':'Ativar som';
    b.setAttribute('aria-pressed',String(arenaSound));return;
  }
  const d=b.dataset;
  if(d.treasure!=null)return showTreasure(Number(d.treasure));
  if('combatLog'in d)return combatLog();
  if(d.prestige!=null)return showPrestige(d.prestige);
  if(d.plan)return planPanel(d.plan==='guard');
  if('local'in d)return setupLocal();
  if('botPause'in d||'botSpeed'in d){
    if('botPause'in d)botPaused=!botPaused;else botFast=!botFast;
    game();scheduleBot();return;
  }
  if('localMenu'in d)return show(`<section class="localPanel"><small>Mesa local</small><h2>${who(state.me)}</h2>${state.players.filter(q=>q.bot).map(q=>'<p>'+esc(q.name)+' · '+botLabel(q)+'</p>').join('')}<p>Partida salva neste navegador. Para continuar depois, escolha Jogar neste computador.</p><button class="gold" data-close>Voltar ao jogo</button><button data-local-exit>Salvar e sair</button></section>`);
  if('localExit'in d)return location.assign(location.href.split('?')[0]);
  if('exchange'in d)return send('decide',{choice:Number(d.exchange)});
  if('speed'in d){
    localStorage.setItem('sete-mata-speed',quickForest()?'normal':'fast');
    b.textContent='Ritmo '+(quickForest()?'rápido':'normal');b.setAttribute('aria-pressed',String(quickForest()));return;
  }
  if('duel'in d){localStorage.setItem('sete-duel',localStorage.getItem('sete-duel')==='figure'?'card':'figure');game();return}
  if('effects'===b.id){fx=!fx;localStorage.setItem('sete-fx',fx?'on':'off');effects();if(!fx){silence();playback=null;}if($('#table'))game();}
  if('journal'in d){
    try{
      const {openJournal}=await import('./bestiario.js');
      const table=localTable;
      const local=table&&{
        people:table.room.players.filter(q=>!q.bot),
        read:(id,choice,op)=>{
          if(table!==localTable)throw Error('A mesa mudou. Abra a jornada novamente.');
          const result=engine.localBook(table,id,choice,op);
          if(choice!==undefined){
            state.players=engine.tableView(table).players;
            if(state.phase==='lobby')lobby();else game();
          }
          return result;
        }
      };
      return openJournal({show,modal,api,C,esc,state,local,initial:d.journal});
    }catch{toast('Não foi possível abrir o bestiário. Tente novamente.')}
    return;
  }
  if('how'in d)manual();
  if(d.guide)manual(d.guide);
  if('close'in d)modal.close();
  if('copy'in d){try{await navigator.clipboard.writeText(location.href);toast('Link de convite copiado!');}catch{show('<p>'+esc(location.href)+'</p>');}}
  if(d.loss!=null&&state.lossChoice===state.me){
    const target=Number(d.loss),u=mine().team[target],c=C[u.id];
    show('<small>Confirmar escolha</small><h2>Perder '+esc(c.name)+'?</h2>'+image('c'+u.id,'land')+'<p>Você seguirá com '+mine().team.filter((_,i)=>i!==target).map(t=>esc(C[t.id].name)).join(' e ')+'.</p>'+act('lose-creature','Confirmar perda de '+esc(c.name),{target},false,'gold')+'<button data-close>Escolher outra</button>');
    return;
  }
  if('quests'in d)return send('quests',{enabled:!state.quests});
  if('objective'in d)return showMission();
  if('weather'in d)return eventDetails();
  if(d.board)return send('map',{mapId:d.board});
  if('naia'in d)return moonPanel();
  if('dunes'in d)return duneGuide();
  if('tide'in d)return state.desert?desertGuide():show(tideRules());
  if(d.do)send(d.do,JSON.parse(d.info));
  if('change'in d){changing=true;lobby();}
  for(const attr of ['pawn','home','starter'])if(attr in d){pick[attr]=+d[attr];lobby();}
  if('mapWide' in d){
    const wide=$('#table').classList.toggle('wideMap');
    b.setAttribute('aria-pressed',String(wide));
    b.setAttribute('aria-label',wide?'Restaurar tamanho do mapa':'Ampliar a área do mapa');
    b.querySelector('span').textContent=wide?'Restaurar':'Expandir';
    b.closest('.surface').scrollIntoView({block:'nearest'});
  }
  if(d.cam)board?.control(d.cam);
  if('clean'in d){
    const cleans=state.fight.clean;
    show('<h2>Descartar para remover efeito</h2>'+[...new Set(mine().hand)].map(card=>
      cardChoice({hand:[card]},cleans.map(([effect,label])=>act('fight','Remover '+esc(label)+' · descartar '+esc(cards[card][0]),{choice:'clean',effect,card})).join(''))).join(''));
  }
  if('powers'in d)show('<h2>Habilidades da equipe</h2><div class="row">'+state.options.map(o=>cardChoice(o.faces,act('ability',esc(o.label),{key:o.key}))).join('')+'</div>');
  if('roads'in d)toggleRoads();
  if(d.trails)destinations(d.trails);
  if(d.destination!=null){
    focused=Number(d.destination);
    board?.control('visit',focused);
    game();
    show('<button class="routeBack" data-trails="'+d.group+'">‹ Destinos</button>'+locationPanel());
    modal.querySelector('[data-trails]').focus();
  }
  if('legend'in d)show((state.desert?'<button data-tide>Sertão · Água e clima</button><p>Gota azul · fonte ativa. Gota riscada · cacimba seca. Traços turquesa · passagens noturnas.</p>':'')+(state.lake?tideRules():'')+'<h2>Trilhas e casas</h2><p>Toque no seu peão ou em Rotas para ver as casas ao alcance. Os números indicam o custo total em passos. Verde indica passagem livre, amarelo indica interação e vermelho indica batalha obrigatória. Um asterisco indica voo ou Linha de Terra. Confira as paradas e os custos de Compra antes de confirmar.</p><p>Use a roda do mouse ou dois dedos para aproximar a área que você quer explorar. Arraste o cenário para olhar em volta. Toque em Meu peão para voltar.</p><p>As setas mostram o sentido da rota. O losango dourado com interrogação marca um encanto oculto.</p><p>Dourada · 1 passo. Azul, verde e roxa · 2 passos. As casas vizinhas mostram o custo para sua equipe. Toque em uma delas para confirmar.</p><div class="legend">'+Object.entries(names).map(([k,n])=>`<div>${image(k)}${n}</div>`).join('')+'</div><p>Nas casas vizinhas, o custo já considera as habilidades da sua equipe.</p>');
  if('bounties'in d)show(duelBoard());
  if('visitors'in d)show(state.players.filter(q=>q.bot).map(q=>'<p>'+esc(q.name)+' · '+botLabel(q)+'</p>').join('')+(state.mapId==='mata'&&!state.fight&&!playback?'<button class="bountyOpen" data-bounties>Duelos e recompensas</button>':'')+'<section class="rail">'+travelers(state,true)+travelers(state)+'</section>');
  if('here'in d){
    focused=mine().pos;board?.control('focus');game();
    show(locationPanel()+'<h3>Rotas próximas</h3><div class="routes">'+state.paths.map(r=>`<button data-spot="${r.to}">${image(house(r.to).icon)}<div>${place(r.to)}<span>${terrains[r.type]}${r.gate?' · '+r.gate:''}</span></div><strong>${r.locked?'🔒':r.cost+' ➤'}</strong></button>`).join('')+'</div>');
  }
  if(d.spot){focused=+d.spot;board?.control('visit',focused);game();show(locationPanel());}
  if(d.tab){if(modal.open)modal.close();tab=d.tab;game();}
  if(d.card)detail(d.card,d.kind,+d.index);
  if(d.item)show(itemInfo(+d.item));
  if(d.pact){const [,,n,a,z]=pact(d.pact);show(`<h2>${n}</h2><p>${a}</p><p class="warn">${z}</p>${state.pact===d.pact?act('pact','Aceitar para sempre',{},!myTurn(),'gold'):''}`);}
  if(d.battle!=null)show(battleCard(Number(d.battle)));
  if(d.unit){const u=mine().team[+d.unit];show(creatureCard(u)+(myTurn()&&state.options.length?'<button data-powers>Habilidades da equipe</button>':'')+(+d.unit?act('swap','Assumir liderança',{target:+d.unit},!myTurn()||mine().changed||!u.hp,'gold'):''));}
  if(d.seat!=null)openBook(+d.seat,'all');
  if(d.book!=null)openBook(+d.book,d.page);
});
const preview=document.createElement('aside'),ghost=document.createElement('div');
preview.id='cardPreview';preview.hidden=true;preview.setAttribute('aria-hidden','true');
ghost.id='carried';ghost.hidden=true;
document.body.append(preview,ghost);
let drag,hoverTimer,hovered,blockedClick;
function hideCard(){
  clearTimeout(hoverTimer);hovered=null;preview.hidden=true;
}
function inspectCard(b){
  hideCard();
  if(!b||drag||modal.open||!state?.seats)return;
  hovered=b;
  hoverTimer=setTimeout(()=>{
    if(!b.isConnected||modal.open||drag)return;
    const d=b.dataset;
    if(d.battle!=null)preview.innerHTML=battleCard(Number(d.battle));
    else if(d.card)preview.innerHTML=cardFace(d.card,d.kind);
    else if(d.unit!=null)preview.innerHTML=creatureCard(mine().team[+d.unit]);
    else if(d.item!=null)preview.innerHTML=itemInfo(+d.item);
    else if(d.pact){const [,,name,good,bad]=pact(d.pact);preview.innerHTML='<h2>'+esc(name)+'</h2><p>'+esc(good)+'</p><p class="warn">'+esc(bad)+'</p>'+gloss(good+' '+bad)}
    else return;
    preview.hidden=false;
    preview.classList.remove('compact');
    if(preview.scrollHeight>preview.clientHeight)preview.classList.add('compact');
    const r=b.getBoundingClientRect(),w=preview.offsetWidth,h=preview.offsetHeight;
    const clamp=(n,max)=>Math.max(8,Math.min(n,max-8));
    let x=clamp(r.left+r.width/2-w/2,innerWidth-w),y=r.top-h-10;
    if(y<8){
      x=r.right+w+18<=innerWidth?r.right+10:clamp(r.left-w-10,innerWidth-w);
      y=clamp(r.bottom-h,innerHeight-h);
    }
    preview.style.left=x+'px';preview.style.top=y+'px';
  },160);
}
const previewSelector='.waypoint [data-card],.combat [data-battle],#tray [data-card],#table [data-unit],#tray [data-pact],#crew [data-item],.shelf [data-card]';
document.addEventListener('pointerover',e=>{
  const b=e.target.closest(previewSelector);
  if(e.pointerType==='mouse'&&b&&hovered!==b)inspectCard(b);
});
document.addEventListener('pointerout',e=>{if(hovered&&!hovered.contains(e.relatedTarget))hideCard()});
document.addEventListener('focusin',e=>{if(e.target.matches(previewSelector)&&e.target.matches(':focus-visible'))inspectCard(e.target)});
document.addEventListener('focusout',hideCard);
function repositionPreview(){
  const b=hovered;
  hideCard();
  if(b?.isConnected&&b.matches(':hover'))inspectCard(b);
}
document.addEventListener('scroll',repositionPreview,true);
function stopDrag(){
  hideCard();
  if(!drag)return;
  const {b,id,zone,active}=drag;drag=null;
  if(active){blockedClick=b;setTimeout(()=>{if(blockedClick===b)blockedClick=null},400)}
  b.classList.remove('carrying');zone.classList.remove('aim','ready');
  ghost.hidden=true;
  if(b.hasPointerCapture(id))b.releasePointerCapture(id);
}
function overZone(e){
  const map=$('#map').getBoundingClientRect();
  if(e.clientX>=map.left&&e.clientX<=map.right&&e.clientY>=map.top&&e.clientY<=map.bottom)return true;
  const r=drag.zone.getBoundingClientRect();
  return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top-65&&e.clientY<=r.bottom;
}
document.addEventListener('pointerdown',e=>{
  blockedClick=null;hideCard();
  const b=e.target.closest('#tray [data-kind="hand"]'),zone=$('#playZone');
  if(isBot()||!b||!zone||drag||e.button!==0||!e.isPrimary||!myTurn()||busy)return;
  drag={b,id:e.pointerId,x:e.clientX,y:e.clientY,serial:state.serial,zone};
  b.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const {x,y,b,zone}=drag;
  if(!drag.active){
    if(Math.hypot(x-e.clientX,y-e.clientY)<9)return;
    if(e.pointerType==='touch'&&Math.abs(e.clientX-x)>Math.abs(e.clientY-y)){stopDrag();return}
    drag.active=true;
    b.classList.add('carrying');zone.classList.add('aim');
    ghost.innerHTML=image(b.dataset.card);ghost.hidden=false;
  }
  ghost.style.transform='translate('+(e.clientX-36)+'px,'+(e.clientY-58)+'px) rotate(-7deg)';
  zone.classList.toggle('ready',overZone(e));
});
document.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {active,serial,b}=drag,{card:k,index}=b.dataset;
  const play=active&&overZone(e)&&b.isConnected&&myTurn()&&!busy&&state.serial===serial&&mine().hand[index]===k;
  stopDrag();
  if(!play)return;
  audio=unlockSound();
  if(k==='IN-10'||k==='OF-31'||(k==='IN-02'&&state.offer.length&&state.stock)||(k==='IN-05'&&mine().hand.length>1))detail(k,'hand',+index);
  else send('card',{card:k});
});
document.addEventListener('click',e=>{
  if(blockedClick?.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();blockedClick=null}
},true);
for(const t of ['pointercancel','lostpointercapture'])document.addEventListener(t,e=>{if(drag?.id===e.pointerId)stopDrag()});
window.addEventListener('blur',stopDrag);
window.addEventListener('resize',()=>drag?stopDrag():repositionPreview());
document.addEventListener('keydown',e=>{if(e.key==='Escape')stopDrag()});


async function setupLocal(resume=false){
  try{
    engine??=await import('./local.mjs');
    const saved=engine.readLocal(),botNames=['','Bot Jaci','Bot Tupã','Bot Guará'];
    if(saved&&resume)return enterLocal(saved);
    show(`<section class="localPanel"><small>Multijogador local · 2 a 4 lugares</small><h2>Um computador, uma aventura</h2>
      <p>Escolha a dificuldade e o estilo de cada bot. Sorteie um deles ou os dois. A personalidade sorteada fica em segredo até o fim.</p>
      ${saved?`<button id="resumeLocal" class="gold">Continuar · ${saved.room.phase==='lobby'?'Preparação':saved.room.phase==='finished'?'Resultado':'Turno '+saved.room.seven.turn}<br>${saved.room.players.map(q=>esc(q.name)).join(' · ')}</button>`:''}
      <form id="localNames"><h3>Nova partida</h3><div class="row">${[2,3,4].map(n=>`<button type="button" data-count="${n}" aria-pressed="${n===2}">${n} lugares</button>`).join('')}</div>
      ${[1,2,3,4].map(i=>`<div class="localSeat" ${i>2?'hidden':''}>
        <label>Lugar ${i}<select aria-label="Controle do lugar ${i}" ${i===1?'disabled':''}><option value="human">Pessoa</option><option value="bot">Bot</option></select></label>
        <input name="player" aria-label="Nome do jogador ${i}" placeholder="Nome do jogador ${i}" maxlength="24" required ${i>2?'disabled':''}>
        <label class="botLevel" hidden>${botNames[i-1]} · dificuldade<select aria-label="Dificuldade do lugar ${i}" disabled>${botOptions(botLevels,'normal')}</select></label>
        <label class="botTrait" hidden>Personalidade<select aria-label="Personalidade do lugar ${i}" disabled>${botOptions(personalities,'balanced')}</select></label>
        <span class="traitHint" hidden></span></div>`).join('')}
      <p role="alert"></p><button class="gold" type="submit">Preparar a mesa</button>
      <div id="levelHelp" hidden>${traitGuide()}<p><b>Fácil</b> evita disputas e compra cartas baratas. <b>Normal</b> disputa objetivos e usa Preparo. <b>Difícil</b> reserva recursos e caça rivais que estão perto de vencer.</p></div>
      </form>
      <p>Uma partida salva automaticamente neste navegador. O progresso local fica separado do perfil online.</p></section>`);
    const form=$('#localNames'),buttons=form.querySelectorAll('[data-count]');
    const seats=[...form.querySelectorAll('.localSeat')];
    function updateSeat(row,i){
      const input=row.querySelector('input'),bot=row.querySelector('select').value==='bot';
      input.disabled=row.hidden||bot;
      input.hidden=bot;
      row.classList.toggle('withBot',bot);
      row.querySelector('.botLevel').hidden=!bot;
      row.querySelector('.botTrait').hidden=!bot;
      const select=row.querySelector('.botTrait select'),hint=row.querySelector('.traitHint');
      select.disabled=!bot||row.hidden;
      hint.hidden=!bot;
      select.onchange=()=>{hint.textContent=styles[select.value]};
      select.onchange();
      row.querySelector('.botLevel select').disabled=!bot||row.hidden;
      $('#levelHelp').hidden=!seats.some(r=>!r.hidden&&r.querySelector('select').value==='bot');
      input.placeholder=bot?botNames[i]:'Nome do jogador '+(i+1);
      if(bot&&input.value){input.dataset.name=input.value;input.value=''}
      if(!bot&&input.dataset.name){input.value=input.dataset.name;delete input.dataset.name}
    }
    seats.forEach((row,i)=>row.querySelector('select').onchange=()=>updateSeat(row,i));
    for(const b of buttons)b.onclick=()=>{
      buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
      seats.forEach((row,i)=>{row.hidden=i>=Number(b.dataset.count);updateSeat(row,i)});
    };
    if(saved)$('#resumeLocal').onclick=()=>enterLocal(engine.readLocal());
    form.onsubmit=e=>{
      e.preventDefault();
      try{
        const inputs=seats.filter(row=>!row.hidden).map(row=>row.querySelector('input'));
        const table=engine.createTable(inputs.map(el=>el.disabled?el.placeholder:el.value),inputs.map(el=>el.disabled),inputs.map(el=>el.closest('.localSeat').querySelector('.botLevel select').value),inputs.map(el=>el.closest('.localSeat').querySelector('.botTrait select').value));
        if(engine.readLocal()&&!confirm('Substituir a partida local salva? A partida anterior será perdida.'))return;
        engine.saveLocal(table);enterLocal(table);
      }catch(err){form.querySelector('[role=alert]').textContent=err.message}
    };
  }catch(err){toast(err.message)}
}
function enterLocal(table){
  const s=engine.tableView(table);
  localTable=table;token=null;code='';revision++;
  document.body.classList.add('localPlay');
  if(location.protocol!=='file:')history.replaceState(null,'','?local=1');
  modal.close();modal.innerHTML='';
  sync(s);scheduleBot();
}

if(/^[A-Z0-9]{6}$/.test(code))token=localStorage.getItem('nota-secreta:'+code);
home();if(token)poll();else if(!code&&new URLSearchParams(location.search).has('local'))setupLocal(true);setInterval(poll,1350);document.addEventListener('visibilitychange',poll);
