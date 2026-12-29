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
  return {id,skill,value,ace:rank==='a'&&!jester,values:jester?[2,3,4]:skill==='sangue'?[value,value/2]:null};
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
const valid=(s,i)=>Number.isInteger(i)&&i>=0&&i<5&&!full(s)&&
  (s.slots[i].length?s.slots[i].some(c=>card(c.id).skill==='dente'):i<3||s.coins>=1);
const targets=s=>s.slots.map((_,i)=>valid(s,i));
const potential=s=>s.deck.length+s.discard.length;
const largest=s=>Math.max(0,...s.hand.map(id=>card(id).value));

// Track effective values separately from permanent cuts and declarations.
// An ace can be capped or cut, so switching it to 11 is not always a +10.
function score(s){
  const lanes=s.slots.map(l=>l.map(c=>{
    const spec=card(c.id);
    const base=c.declared??spec.value;
    const calc=v=>Math.min(c.lock?7:Infinity,Math.ceil((v+(c.bonus||0))/2**(c.cuts||0)));
    const low=calc(spec.ace?1:base);
    return {...c,value:low,raise:spec.ace?calc(11)-low:0};
  }));
  const all=lanes.flat();
  let total=all.reduce((n,c)=>n+c.value,0);
  const options=new Map([[0,[]]]);
  for(const c of all)if(c.raise)for(const [v,list] of [...options]){
    const next=v+c.raise;
    if(total+next<=21&&!options.has(next))options.set(next,[...list,c]);
  }
  const add=Math.max(...options.keys());
  for(const c of options.get(add))c.value+=c.raise;
  return {slots:lanes,total:total+add};
}
function round(room){
  const t=room.eight,bet=Math.min(2,...t.seats.map(s=>s.coins));
  t.turn=room.index%2;t.result=null;t.effect=null;t.events=[];t.rev++;
  t.seats.forEach(s=>{
    s.coins-=bet;
    Object.assign(s,{bet,stopped:false,slots:slots(),drawn:false,forced:false});
  });
  t.events.push({type:'bet',amount:bet});
  room.phase='eight-play';
}
function settle(room){
  const t=room.eight,ss=t.seats,[a,b]=ss.map(s=>score(s).total),both=a>21&&b>21;
  const diff=a===b?largest(ss[0])-largest(ss[1]):a>21?-1:b>21?1:a-b;
  const winner=both||!diff?null:diff>0?0:1;
  const bets=ss.map(s=>s.bet);
  const gain=winner===null?0:Math.floor(bets[1-winner]/2);
  const paid=ss.map((s,i)=>both?0:winner===null?s.bet:winner===i?s.bet+gain:0);
  t.result={winner,both,bets,paid,totals:[a,b],tiebreak:a===b&&!both,burned:bets[0]+bets[1]-paid[0]-paid[1]};
  ss.forEach((s,i)=>{
    s.coins+=paid[i];s.bet=0;
    for(const c of s.slots.flat())ss[c.origin].discard.push(c.id);
    s.slots=slots();room.players[i].score=s.coins;
  });
  t.events.push({type:'settle'});
  room.phase=ss.some(s=>!s.coins)?'finished':'result';
}
function finish(room){
  const t=room.eight,ss=t.seats,i=t.turn;
  for(const c of ss[i].slots.flat())if(c.lock<t.expire)delete c.lock;
  ss[i].drawn=false;
  for(const [j,s] of ss.entries()){
    const total=score(s).total;
    if(full(s))s.forced=true;
    if(s.forced||total>21)s.stopped=true;
    else if(s.stopped&&t.before[j]!==total)s.stopped=false;
  }
  const bust=ss.findIndex(s=>score(s).total>21);
  if(ss.every(s=>s.stopped)||bust>=0&&ss[1-bust].slots.some(l=>l.length))return settle(room);
  if(!ss[1-i].stopped)t.turn=1-i;
}
function take(t,i,count,rnd){
  const s=t.seats[i],cards=[];
  while(cards.length<count&&potential(s)){
    if(!s.deck.length){
      s.deck=shuffle(s.discard.splice(0),rnd);
      t.events.push({type:'shuffle',owner:i});
    }
    cards.push(s.deck.pop());
  }
  return cards;
}
function trigger(room,i,lane,id,rnd){
  const t=room.eight,s=t.seats[i],other=t.seats[1-i],target=other.slots[lane].at(-1);
  const spec=card(id),c={id,origin:i};
  s.slots[lane].push(c);
  const ask=(kind,extra={})=>{t.effect={kind,owner:i,lane,...extra}};
  if(spec.values)return ask('value',{values:spec.values});
  if(spec.skill==='olho'&&potential(s))return ask('olho',{cards:take(t,i,3,rnd)});
  if(spec.skill==='cova'&&s.discard.length)return ask('cova');
  if(target){
    if(spec.skill==='pendulo'||spec.skill==='faca')return ask(spec.skill);
    if(spec.skill==='cadeado'){
      const shield=card(target.id).skill==='osso';
      if(!shield)target.lock=t.rev;
      t.events.push({type:shield?'shield':'lock',owner:1-i,lane});
    }
  }
  finish(room);
}
function resolve(room,data,{requireGame:ok,randomInt:rnd}){
  const t=room.eight,e=t.effect,{owner:i,lane,kind}=e;
  const s=t.seats[i],other=t.seats[1-i],l=s.slots[lane],c=l.at(-1),opposite=other.slots[lane],target=opposite.at(-1);
  const choice=data.choice;
  if(kind==='value'){
    ok(e.values.includes(choice),'Escolha um dos valores da carta.');
    c.declared=choice;t.events.push({type:'stamp',owner:i,lane});
  }else if(kind==='olho'){
    const {top,bottom}=data;
    ok(Array.isArray(top)&&Array.isArray(bottom)&&top.length+bottom.length===e.cards.length&&
      e.cards.every((_,j)=>[...top,...bottom].includes(j)),'Confira a ordem das cartas.');
    s.deck.unshift(...bottom.map(j=>e.cards[j]).reverse());
    s.deck.push(...top.map(j=>e.cards[j]).reverse());
  }else if(kind==='cova'){
    ok(Number.isInteger(choice)&&s.discard[choice],'Escolha uma carta do seu descarte.');
    c.bonus=card(s.discard[choice]).value;
    t.events.push({type:'revive',owner:i,lane,value:c.bonus});
  }else if(kind==='replace'){
    ok(Number.isInteger(choice)&&e.cards[choice]&&['deck','discard'].includes(data.destination),'Escolha o destino da outra carta.');
    if(e.cards.length===2)s[data.destination][data.destination==='deck'?'unshift':'push'](e.cards[1-choice]);
    t.effect=null;t.events.push({type:'replace',owner:i,lane});
    return trigger(room,i,lane,e.cards[choice],rnd);
  }else{
    ok(typeof choice==='boolean','Confirme a habilidade.');
    if(choice){
      if(card(target.id).skill==='osso')t.events.push({type:'shield',owner:1-i,lane});
      else if(kind==='faca'){
        target.cuts=(target.cuts||0)+1;
        t.events.push({type:'cut',owner:1-i,lane});
      }else{
        c.declared=0;l.push(opposite.pop());
        const cards=take(t,1-i,2,rnd);
        t.events.push({type:'steal',owner:i,lane});
        if(cards.length){t.effect={kind:'replace',owner:1-i,lane,cards};return}
      }
    }
  }
  t.effect=null;finish(room);
}


function available(s){
  const lanes=targets(s);
  return {lanes,canDraw:!!potential(s)&&s.hand.length<3&&(s.hand.length<2||lanes.some(Boolean)),
    canPlay:s.drawn||!potential(s),canStop:s.hand.length<3,canDiscard:s.hand.length<3&&s.coins>0};
}
export function eightView(room,player){
  if(room.phase==='lobby'){
    const choices=room.players.map(p=>({id:p.id,suits:room.eightChoices?.[p.id]??[]}));
    return {eightLobby:{options:eightSuits,choices,ready:choices.length===2&&choices.every(p=>p.suits.length===2)}};
  }
  const t=room.eight,me=room.players.indexOf(player);
  if(!t?.v)return {eight:{legacy:true,seats:room.players.map(p=>({id:p.id,coins:0})),turn:0}};
  const s=t.seats[me],e=t.effect;
  const seats=t.seats.map((q,i)=>({id:room.players[i].id,coins:q.coins,bet:q.bet,stopped:q.stopped,
    count:q.hand.length,stock:q.deck.length,discard:q.discard,suits:q.suits,...score(q)}));
  return {eight:{seats,me,turn:t.turn,rev:t.rev,events:t.events,result:t.result,hand:s.hand.map(card),
    ...available(s),effect:e&& (e.owner===me?e:{owner:e.owner,kind:e.kind,lane:e.lane})}};
}
function seat(suits,rnd){
  return {suits,deck:shuffle(eightDeck.filter(id=>suits.includes(id.split('-')[0])),rnd),coins:15,hand:[],discard:[]};
}
export function eightAct(room,player,d,tools){
  const {requireGame:ok,randomInt:rnd}=tools;
  const i=room.players.indexOf(player),host=i===0;
  ok(i===0||i===1,'Você não está nessa mesa.');
  if(d.action==='eight-choose-suits'){
    ok(room.phase==='lobby'&&!room.practice,'Escolha antes de começar.');
    ok(Array.isArray(d.suits)&&d.suits.length===2&&new Set(d.suits).size===2&&d.suits.every(n=>eightSuits.includes(n)),'Marque dois naipes diferentes.');
    (room.eightChoices??={})[player.id]=d.suits.slice();return;
  }
  if(d.action==='start'){
    ok(host&&room.phase==='lobby'&&room.players.length===2,'Aguarde os dois jogadores.');
    const choices=room.players.map(p=>room.eightChoices?.[p.id]??[]);
    ok(room.practice||choices.every(a=>a.length===2),'Cada jogador deve escolher dois naipes.');
    room.eightMatch=(room.eightMatch||0)+1;
    room.index=0;room.players.forEach(p=>p.score=15);
    room.eight={v:2,rev:0,seats:choices.map(a=>seat(a,rnd))};
    round(room);return;
  }
  const t=room.eight;
  if(d.action==='reset'){
    ok(host&&(room.phase==='finished'||!t?.v),'A partida está em andamento.');
    room.phase='lobby';delete room.eight;room.index=0;return;
  }
  ok(t?.v&&d.number===room.index+1&&d.rev===t.rev,'A mesa mudou. Confira a jogada.');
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
  const stop=d.action==='eight-stop';
  if(stop)ok(options.canStop,'Jogue uma das três cartas.');
  else{
    ok(d.action==='eight-play'&&index>=0&&options.canPlay&&valid(s,d.slot),'Compre antes de jogar em uma reta disponível.');
    if(d.slot>=3&&!s.slots[d.slot].length)ok(d.confirm===true,'Confirme a aposta extra.');
  }
  update();t.before=t.seats.map(q=>score(q).total);t.expire=t.rev;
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
  ['Dente · Sobrepor','dente-7',0,'Empilhe sobre o Dente de valor 2.'],
  ['Faca · Corte','faca-2',0,'Corte o 9 da mesma reta. A metade arredondada é 5.'],
  ['Cadeado · Trancafiado','cadeado-5',0,'O 9 fica limitado a 7 até o fim do próximo turno do rival.'],
  ['Cova · Reviver','cova-3',0,'Escolha no descarte o valor que quer somar.'],
  ['Sangue · Valor duplo','sangue-10',0,'Escolha 10 ou 5 depois de soltar.'],
  ['Osso · Defesa absoluta','osso-6',0,'Observe a defesa contra a Faca do bot.'],
  ['Osso · Bobo da corte','osso-a',0,'Declare 2, 3 ou 4. O bobo não tem defesa.'],
  ['Pêndulo · Troca justa','pendulo-8',0,'Roube o 9 e veja a reposição do bot.'],
  ['Espaço extra','cova-8',4,'Confirme o custo de uma moeda para cada jogador.']
];
export function startEightPractice(room,step=0){
  room.practice.step=step;room.practice.eightPassed=false;
  const [,id]=lessons[step],suit=id.split('-')[0];
  const fixed=(a,b)=>seat([a,b],n=>n-1);
  const t=room.eight={v:2,rev:(room.eight?.rev||0)+1,seats:[fixed(suit,suit==='olho'?'dente':'olho'),fixed('faca','cova')]};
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
