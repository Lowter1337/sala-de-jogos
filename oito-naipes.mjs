const eightSuits = ['olho', 'dente', 'faca', 'cadeado', 'cova', 'sangue', 'osso', 'pendulo'];
const eightRanks = ['a', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'j', 'q', 'k'];
const eightAbilities = {
  olho: ['2', '3', '6', '7'], dente: ['2', '3', '4', '5'], faca: ['2', '3', '5', '6'],
  cadeado: ['5', '6', '7', '8'], cova: ['2', '3', '4', '5'], sangue: ['4', '6', '8', '10'],
  pendulo: ['7', '8', '9', '10'],
};
export const eightDeck = eightSuits.flatMap(suit => eightRanks.map(rank => suit + '-' + rank));

function card(id) {
  const [suit,rank]=id.split('-'), jester=id==='osso-a';
  const skill=suit==='osso'&&!jester?'osso':eightAbilities[suit]?.includes(rank)?suit:null;
  const value=rank==='a'?(jester?2:11):Number(rank)||10;
  return {id,skill,value,ace:rank==='a'&&!jester,values:skill==='sangue'?[value,value/2]:null};
}
function shuffle(deck,rnd){
  for(let i=deck.length-1;i>0;i--){
    const j=rnd(i+1);
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return deck;
}
const slots=()=>Array.from({length:5},()=>[]);
const full=s=>s.slots.every(l=>l.length);
const protectedBone=c=>card(c.id).skill==='osso'&&!c.stolen;
const flexible=id=>id==='osso-a'?[2,3,4]:card(id).ace?[1,11]:[card(id).value];
const exempt=id=>protectedBone({id})||/-[ajqk]$/.test(id);
const link=c=>c&&!c.stolen&&card(c.parts?.at(-1)?.id??c.id).skill==='dente'&&card(c.id).skill==='dente';
const parts=c=>[c,...(c.parts||[])];
const potential=s=>s.deck.length+s.discard.length;

// A cut divides the whole fusion as it existed when the knife hit.
function values(c){
  if(c.stolen)return values(c.stolen);
  let totals=[0];
  parts(c).forEach((p,i)=>{
    const v=p.declared!=null?[p.declared]:flexible(p.id);
    totals=totals.flatMap(n=>v.map(x=>n+x));
    if(c.cutAt===i+1)totals=totals.map(n=>Math.ceil(n/2));
  });
  if(c.lock)totals=totals.map(n=>Math.min(7,n));
  return [...new Set(totals)];
}
function valid(s,i,id){
  if(!Number.isInteger(i)||i<0||i>=5||full(s)||s.forced)return false;
  const c=s.slots[i][0];
  if(!c)return i<3||s.coins>=1;
  if(!link(c))return false;
  if(!c.lock)return true;
  const min=card(id).values?.at(-1)??Math.min(...flexible(id));
  return Math.min(...values(c))+min<=7;
}
const targets=(s,id)=>s.slots.map((_,i)=>valid(s,i,id));
function score(s){
  const laneCards=s.slots.flat();
  let options=[{total:0,chosen:[]}];
  for(const c of laneCards)options=options.flatMap(o=>values(c).map(value=>({
    total:o.total+value,chosen:[...o.chosen,value]
  })));
  const rank=o=>o.total>21?-o.total:o.total;
  const {total,chosen}=options.sort((a,b)=>rank(b)-rank(a)||Math.max(...b.chosen)-Math.max(...a.chosen))[0];
  let n=0;
  const lanes=s.slots.map(l=>l.map(c=>({...c,value:chosen[n++],canFuse:!!link(c)})));
  const blackjack=total===21&&laneCards.length===2&&laneCards.every(c=>!c.stolen&&!c.parts?.length&&!c.id.startsWith('osso-'))&&
    laneCards.some((c,i)=>card(c.id).ace&&chosen[i]===11&&chosen[1-i]===10);
  return {slots:lanes,total,blackjack,largest:Math.max(0,...chosen)};
}
function round(room){
  const t=room.eight,bet=Math.min(2,...t.seats.map(s=>s.coins));
  t.starter=t.result?.winner==null?(t.starter??0):1-t.starter;
  t.turn=t.starter;t.result=null;t.effect=null;t.events=[];t.rev++;
  t.seats.forEach(s=>{
    s.coins-=bet;
    Object.assign(s,{bet,stopped:false,slots:slots(),locks:[],compensated:false,drawn:false,forced:false});
  });
  t.events.push({type:'bet',amount:bet});
  room.phase='eight-play';
}
function settle(room){
  const t=room.eight,ss=t.seats,[left,right]=ss.map(score);
  const a=left.total,b=right.total,both=a>21&&b>21;
  const natural=left.blackjack||right.blackjack;
  const diff=a===b?(natural?Number(left.blackjack)-Number(right.blackjack):left.largest-right.largest):a>21?-1:b>21?1:a-b;
  const winner=both||!diff?null:diff>0?0:1;
  const bets=ss.map(s=>s.bet),gain=winner===null?0:Math.ceil(bets[1-winner]/2);
  const paid=ss.map((s,i)=>winner===null?s.bet:winner===i?s.bet+gain:0);
  t.result={winner,both,bets,paid,totals:[a,b],blackjack:[left.blackjack,right.blackjack],largest:[left.largest,right.largest],
    tiebreak:a===b&&!both&&!natural,burned:bets[0]+bets[1]-paid[0]-paid[1]};
  const sweep=[];
  ss.forEach((s,i)=>{
    s.coins+=paid[i];s.bet=0;
    s.slots.forEach((l,lane)=>{
      for(const c of l)for(const group of [c,c.stolen].filter(Boolean)){
        for(const {id,origin} of parts(group)){
          const deck=!!group.returnBottom;
          if(deck)ss[origin].deck.unshift(id);
          else ss[origin].discard.push(id);
          sweep.push({id,origin,lane,from:i,deck});
        }
      }
    });
    s.slots=slots();s.locks=[];room.players[i].score=s.coins;
  });
  t.events.push({type:'settle',sweep});
  room.phase=ss.some(s=>!s.coins)?'finished':'result';
}
function finish(room){
  const t=room.eight,ss=t.seats,i=t.turn;
  ss[i].drawn=false;
  const totals=ss.map(s=>score(s).total);
  for(const [j,s] of ss.entries()){
    if(full(s))s.forced=true;
    if(s.forced||totals[j]>21)s.stopped=true;
    else if(s.stopped&&t.before[j]!==totals[j])s.stopped=false;
  }
  if(ss.every(s=>s.stopped)||totals[1-i]>21)return settle(room);
  if(!ss[1-i].stopped)t.turn=1-i;
}
function take(t,i,count,rnd){
  const s=t.seats[i],cards=[];
  while(cards.length<count&&potential(s)){
    if(!s.deck.length){
      s.deck=shuffle(s.discard.splice(0),rnd);
      for(const c of t.seats[1-i].slots.flat())if(c.stolen?.origin===i)c.stolen.returnBottom=true;
      t.events.push({type:'shuffle',owner:i});
    }
    cards.push(s.deck.pop());
  }
  return cards;
}
function trigger(room,i,lane,id,rnd){
  const t=room.eight,s=t.seats[i],other=t.seats[1-i],target=other.slots[lane][0];
  const spec=card(id),c={id,origin:i},base=s.slots[lane][0];
  const ask=(kind,extra={})=>{t.effect={kind,owner:i,lane,...extra}};
  if(base){
    (base.parts??=[]).push(c);
    t.events.push({type:'fuse',owner:i,lane});
  }else{
    s.slots[lane].push(c);
    if(s.locks.includes(lane)){
      if(exempt(id)){
        s.locks=s.locks.filter(k=>k!==lane);
        if(protectedBone(c))t.events.push({type:'shield',owner:i,lane});
      }
      else c.lock=true;
    }
  }
  if(spec.values){
    const valuesLeft=base?.lock?spec.values.filter(v=>Math.min(...values({...base,lock:false,parts:base.parts.slice(0,-1)}))+v<=7):
      spec.values.map(v=>c.lock?Math.min(7,v):v);
    if(valuesLeft.length>1)return ask('value',{values:valuesLeft});
    c.declared=valuesLeft[0];
  }
  if(!base){
    if(spec.skill==='olho'&&s.deck.length)return ask('olho',{cards:take(t,i,Math.min(s.deck.length,3),rnd)});
    if(spec.skill==='cova'&&s.discard.length)return ask('cova');
    if(spec.skill==='cadeado')return ask('cadeado');
    if(target&&(spec.skill==='pendulo'||spec.skill==='faca'&&!target.cutAt))return ask(spec.skill);
  }
  finish(room);
}
function resolve(room,data,{requireGame:ok,randomInt:rnd}){
  const t=room.eight,e=t.effect,{owner:i,lane,kind}=e;
  const s=t.seats[i],other=t.seats[1-i],c=s.slots[lane][0],opposite=other.slots[lane],target=opposite[0];
  const choice=data.choice;
  if(kind==='value'){
    ok(e.values.includes(choice),'Escolha um dos valores da carta.');
    parts(c).at(-1).declared=choice;t.events.push({type:'stamp',owner:i,lane});
  }else if(kind==='olho'){
    const {top,bottom}=data;
    ok(Array.isArray(top)&&Array.isArray(bottom)&&top.length+bottom.length===e.cards.length&&
      e.cards.every((_,j)=>[...top,...bottom].includes(j)),'Confira a ordem das cartas.');
    s.deck.unshift(...bottom.map(j=>e.cards[j]).reverse());
    s.deck.push(...top.map(j=>e.cards[j]).reverse());
  }else if(kind==='cova'){
    if(choice!==null){
      ok(Number.isInteger(choice)&&s.discard[choice],'Escolha uma carta do seu descarte.');
      const [id]=s.discard.splice(choice,1);
      c.parts=[{id,origin:i}];
      t.events.push({type:'revive',owner:i,lane,id});
    }
  }else if(kind==='replace'){
    if(choice===null){
      s.deck.push(...e.cards.slice().reverse());
    }else{
      ok(e.allowed.includes(choice)&&['deck','discard'].includes(data.destination),'Escolha uma carta válida e o destino da outra.');
      if(e.cards.length===2)s[data.destination][data.destination==='deck'?'unshift':'push'](e.cards[1-choice]);
      s.hand.push(e.cards[choice]);
      t.events.push({type:'replace',owner:i,lane});
    }
    t.effect=null;
    finish(room);
    if(!t.result&&t.turn===i){
      if(choice===null){
        if(score(other).total>21)return settle(room);
        if(!other.stopped)t.turn=1-i;
      }else{
        s.drawn=true;s.compensated=true;
      }
    }
    return;
  }else{
    ok(typeof choice==='boolean','Confirme a habilidade.');
    if(choice){
      if(target&&protectedBone(target))t.events.push({type:'shield',owner:1-i,lane});
      else if(kind==='cadeado'){
        if(!target||(!exempt(target.id)&&!(card(target.id).skill==='dente'&&target.parts?.length))){
          other.locks.push(lane);
          if(target)target.lock=true;
          t.events.push({type:'lock',owner:1-i,lane});
        }
      }else if(kind==='faca'){
        target.cutAt=parts(target).length;
        t.events.push({type:'cut',owner:1-i,lane});
      }else{
        c.declared=0;c.stolen=opposite.pop();
        const cards=take(t,1-i,2,rnd);
        t.events.push({type:'steal',owner:i,lane});
        if(cards.length){
          const allowed=cards.map((_,k)=>k).filter(k=>other.hand.length<2||
            [...other.hand,cards[k]].some(id=>targets(other,id).some(Boolean)));
          t.effect={kind:'replace',owner:1-i,lane,cards,allowed};return;
        }
      }
    }
  }
  t.effect=null;finish(room);
}
function available(s){
  const lanes=s.slots.map((_,i)=>s.hand.some(id=>valid(s,i,id)));
  return {lanes,canDraw:!s.compensated&&!!potential(s)&&s.hand.length<3&&(s.hand.length<2||lanes.some(Boolean)),
    canPlay:s.drawn||!potential(s),canStop:s.hand.length<3,canDiscard:!s.compensated&&s.hand.length<3&&s.coins>0};
}
function draftFor(room){
  const d=room.eightDraft;
  if(d&&d.ids.length===room.players.length&&room.players.every((p,i)=>p.id===d.ids[i]))return d;
}
function picking(d){
  return d&&[d.first,1-d.first,1-d.first,d.first][d.picks.length];
}
export function eightView(room,player){
  if(room.phase==='lobby'){
    const d=draftFor(room);
    const choices=room.players.map((p,i)=>({id:p.id,suits:d?.picks.filter(x=>x.player===i).map(x=>x.suit)??[]}));
    return {eightLobby:{options:eightSuits,choices,first:d?.first,picker:picking(d),ready:d?.picks.length===4}};
  }
  const t=room.eight,me=room.players.indexOf(player);
  if(t?.v!==3)return {eight:{legacy:true,seats:room.players.map(p=>({id:p.id,coins:0})),turn:0}};
  const s=t.seats[me],e=t.effect;
  const seats=t.seats.map((q,i)=>({id:room.players[i].id,coins:q.coins,bet:q.bet,stopped:q.stopped,
    count:q.hand.length,stock:q.deck.length,discard:q.discard,suits:q.suits,locks:q.locks,compensated:q.compensated,...score(q)}));
  return {eight:{seats,me,turn:t.turn,rev:t.rev,events:t.events,result:t.result,hand:s.hand.map(id=>({...card(id),lanes:targets(s,id)})),
    ...available(s),effect:e&& (e.owner===me?e:{owner:e.owner,kind:e.kind,lane:e.lane})}};
}
function seat(suits,rnd){
  return {suits,deck:shuffle(eightDeck.filter(id=>suits.includes(id.split('-')[0])),rnd),coins:15,hand:[],discard:[]};
}
export function eightAct(room,player,d,tools){
  const {requireGame:ok,randomInt:rnd}=tools;
  const i=room.players.indexOf(player),host=i===0;
  ok(i===0||i===1,'Você não está nessa mesa.');
  if(d.action==='eight-toss'){
    ok(host&&room.phase==='lobby'&&!room.practice&&room.players.length===2&&!draftFor(room),'Aguarde a dupla para sortear uma vez.');
    room.eightDraft={ids:room.players.map(p=>p.id),first:rnd(2),picks:[]};return;
  }
  if(d.action==='eight-pick'){
    const draft=draftFor(room);
    ok(room.phase==='lobby'&&!room.practice&&picking(draft)===i,'Aguarde sua vez de escolher.');
    ok(eightSuits.includes(d.suit)&&!draft.picks.some(p=>p.suit===d.suit),'Naipe indisponível.');
    draft.picks.push({player:i,suit:d.suit});return;
  }
  if(d.action==='start'){
    ok(host&&room.phase==='lobby'&&room.players.length===2,'Aguarde os dois jogadores.');
    const choices=eightView(room,player).eightLobby.choices.map(c=>c.suits);
    ok(room.practice||choices.every(a=>a.length===2),'Cada jogador deve escolher dois naipes.');
    room.eightMatch=(room.eightMatch||0)+1;
    room.index=0;room.players.forEach(p=>p.score=15);
    room.eight={v:3,rev:0,seats:choices.map(a=>seat(a,rnd))};
    round(room);return;
  }
  const t=room.eight;
  if(d.action==='reset'){
    ok(host&&(room.phase==='finished'||t?.v!==3),'A partida está em andamento.');
    room.phase='lobby';delete room.eight;delete room.eightDraft;room.index=0;return;
  }
  ok(t?.v===3&&d.number===room.index+1&&d.rev===t.rev,'A mesa mudou. Confira a jogada.');
  if(d.action==='next'){
    ok(host&&room.phase==='result','Aguarde o fim da rodada.');
    room.index++;round(room);return;
  }
  ok(room.phase==='eight-play'&&(t.effect?.owner??t.turn)===i,'Aguarde sua vez.');
  const s=t.seats[i],other=t.seats[1-i],options=available(s);
  const update=()=>{t.rev++;t.events=[]};
  if(t.effect){
    ok(d.action==='eight-resolve','Resolva primeiro a carta.');
    const prev=t.events;update();
    try{return resolve(room,d,tools)}catch(err){t.rev--;t.events=prev;throw err}
  }
  if(d.action==='eight-draw'){
    ok(options.canDraw,'Não é possível comprar outra carta.');update();
    s.hand.push(...take(t,i,1,rnd));s.drawn=true;
    t.events.push({type:'draw',owner:i});return;
  }
  const index=s.hand.indexOf(d.card);
  if(d.action==='eight-discard'){
    ok(index>=0&&options.canDiscard&&d.confirm===true,'Descarte indisponível.');update();
    s.coins--;s.discard.push(s.hand.splice(index,1)[0]);
    t.events.push({type:'discard',owner:i,index});return;
  }
  if(d.action==='eight-pass'){
    ok(s.compensated&&s.hand.length<3&&!s.stopped,'Jogue uma carta.');
    update();s.compensated=false;t.before=t.seats.map(q=>score(q).total);return finish(room);
  }
  const stop=d.action==='eight-stop';
  if(stop)ok(options.canStop,'Jogue uma das três cartas.');
  else{
    ok(d.action==='eight-play'&&index>=0&&options.canPlay&&valid(s,d.slot,d.card),'Compre antes de jogar em uma reta disponível.');
    if(d.slot>=3&&!s.slots[d.slot].length)ok(d.confirm===true,'Confirme a aposta extra.');
  }
  update();t.before=t.seats.map(q=>score(q).total);s.compensated=false;
  if(stop){s.stopped=true;t.events.push({type:'stop',owner:i});return finish(room)}
  const lane=d.slot;
  if(lane>=3&&!s.slots[lane].length){
    for(const q of [s,other])if(q.coins){q.coins--;q.bet++}
    t.events.push({type:'bet',owner:i});
  }
  s.hand.splice(index,1);
  t.events.push({type:'play',owner:i,lane,index,id:d.card});
  trigger(room,i,lane,d.card,rnd);
}

const lessons=[
  ['Olho · Vigia','olho-2',0,'Reordene as cartas ou arraste uma para o fundo e confirme.'],
  ['Dente · Sobrepor','dente-7',0,'Funda o 7 com o Dente 2. O 9 resultante não tem Sobrepor.'],
  ['Faca · Corte','faca-2',0,'Corte o 9 da mesma reta. A metade arredondada é 5.'],
  ['Cadeado · Trancafiado','cadeado-5',0,'Ative o Cadeado. O 9 fica em 7 até o fim da rodada.'],
  ['Cova · Reviver','cova-3',0,'Escolha no descarte o valor que quer somar.'],
  ['Sangue · Valor duplo','sangue-10',0,'Escolha 10 ou 5 depois de soltar.'],
  ['Osso · Defesa absoluta','osso-6',0,'Observe a defesa contra a Faca do bot.'],
  ['Osso · Bobo da corte','osso-a',0,'O valor se ajusta sozinho entre 2, 3 e 4. O bobo não tem defesa.'],
  ['Pêndulo · Troca justa','pendulo-8',0,'Roube o 9. O bot guarda uma das duas cartas na mão.'],
  ['Espaço extra','cova-8',4,'Confirme o custo de uma moeda para cada jogador.']
];
export function startEightPractice(room,step=0){
  room.practice.step=step;room.practice.eightPassed=false;
  const [,id]=lessons[step],suit=id.split('-')[0];
  const fixed=(a,b)=>seat([a,b],n=>n-1);
  const t=room.eight={v:3,rev:(room.eight?.rev||0)+1,seats:[fixed(suit,suit==='olho'?'dente':'olho'),fixed(suit==='faca'?'sangue':'faca',suit==='cova'?'cadeado':'cova')]};
  room.index=0;round(room);
  const [s,b]=t.seats;
  const pull=(q,k)=>q.deck.splice(q.deck.indexOf(k),1)[0];
  if(step===1)s.slots[0].push({id:pull(s,'dente-2'),origin:0});
  if([2,3,8].includes(step))b.slots[0].push({id:pull(b,'cova-9'),origin:1});
  if(step===4)s.discard.push(pull(s,'cova-7'),pull(s,'cova-9'));
  if(step===6)b.deck.push(pull(b,'faca-2'));
  s.deck.push(pull(s,id));
}
export function eightPracticeView(room){
  const [name,,slot,tip]=lessons[room.practice.step];
  const passed=room.practice.eightPassed;
  return {name,tip:passed?'Etapa concluída. Confira o resultado na mesa.':
    (room.eight.seats[0].hand.length||room.eight.effect?'':'Compre no deck. ')+
    (room.eight.effect?'':'Arraste para a reta '+(slot+1)+'. ')+tip,slot,passed,total:lessons.length};
}
export function actEightPractice(room,human,d,act,ok){
  const {step,eightPassed}=room.practice,t=room.eight;
  ok(d.rev===t.rev&&room.index+1===d.number,'A etapa mudou.');
  if(eightPassed){
    ok(d.action==='eight-lesson-next','Avance para a próxima etapa.');
    if(step===lessons.length-1)room.practice.done=true;
    else startEightPractice(room,step+1);
    return;
  }
  if(!t.effect){
    if(!t.seats[0].drawn){
      ok(d.action==='eight-draw','Compre uma carta.');return act(room,human,d);
    }
    ok(d.action==='eight-play'&&d.slot===lessons[step][2],'Use a reta indicada no treino.');
  }
  act(room,human,d);
  const bot=(action,extras={})=>act(room,room.players[1],{action,number:1,rev:t.rev,...extras});
  if(t.effect?.owner===1)bot('eight-resolve',{choice:0,destination:'discard'});
  if(t.effect)return;
  if(step===6){
    bot('eight-draw');bot('eight-play',{card:'faca-2',slot:0});bot('eight-resolve',{choice:true});
  }
  room.practice.eightPassed=true;
}
