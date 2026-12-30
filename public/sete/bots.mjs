import {mapFor} from './mapas.mjs';
import {fighters} from './naia.mjs';
import {cards,isEncounter} from './feira.mjs';

export const levels=Object.freeze({easy:'Fácil',normal:'Normal',hard:'Difícil'});
export const personalities=Object.freeze({
  balanced:'Equilibrado',hunter:'Caçador',explorer:'Explorador',collector:'Colecionador',
  strategist:'Estrategista',adventurer:'Aventureiro'
});
export const styles=Object.freeze({
  balanced:'Alterna entre objetivos, compras e combates.',
  hunter:'Persegue portadores e reserva Compra para roubar encantos.',
  explorer:'Desvia para baús e jarros do Saci próximos.',
  collector:'Busca encontros, capturas e evoluções.',
  strategist:'Investe em relíquias e combina cartas de compra e descarte.',
  adventurer:'Prioriza movimento e entregas no santuário.',
  random:'Sorteia um dos cinco estilos especializados. Revelado no fim da partida.'
});
export function botSettings(bot,phase){
  const difficulty=bot.difficulty??'normal',personality=bot.personality??'balanced';
  return {bot:true,difficulty:phase==='lobby'?difficulty:bot.rolledLevel??difficulty,
    personality:phase==='finished'?bot.rolledStyle??personality:personality};
}
export function rollBots(room,randomInt){
  const draw=keys=>keys[randomInt(keys.length)];
  for(const q of room.players.filter(q=>q.bot)){
    delete q.rolledStyle;delete q.rolledLevel;
    if(room.phase!=='expedition')continue;
    if(q.difficulty==='random')q.rolledLevel=draw(Object.keys(levels));
    if(q.personality==='random')q.rolledStyle=draw(Object.keys(personalities).filter(k=>k!=='balanced'));
  }
}
const penalty=k=>['IN-07','IN-08'].includes(k);
const strength=u=>fighters[u.id].stats[0]+u.hp;
const bestReserve=p=>p.team.map((u,i)=>({i,u})).filter(({i,u})=>i&&u.hp).sort((a,b)=>strength(b.u)-strength(a.u))[0];

function combat(s,p,level,style){
  const f=s.fight;
  if(f.step==='fight'){
    if(f.sleep)return ['nightmare'];
    const enemy=f.wild??s.seats.find(q=>q.id===(p.id===f.a?f.b:f.a)).team[0];
    const lead=p.team[0];
    if(style==='adventurer'&&p.item!=null&&f.canFlee&&f.n>=2&&enemy.hp>2)return ['run','hit'];
    if(level==='easy')return ['hit'];
    if(level==='hard'){
      const critical=p.item!=null||p.hp===1;
      if(critical&&f.canFlee&&lead.hp<=2&&enemy.hp>3&&strength(enemy)>strength(lead)+2)return ['run','hit'];
      if(enemy.hp===1)return ['hit'];
      if(!p.prep&&!f.blocked&&!f.enchanted&&[6,8].includes(lead.id)&&enemy.hp>=5&&f.n===1)return ['charm','hit'];
    }
    if(f.canFlee&&f.n>=2&&lead.hp<=2&&enemy.hp>3&&(p.item!=null||p.hp===1))return ['run','hit'];
    return [p.prep?'burst':'hit','hit'];
  }
  switch(f.step){
    case 'continue':return level!=='easy'&&p.hp>1&&bestReserve(p)?[bestReserve(p).i,'stop']:['stop'];
    case 'capture':return p.team.length<3?['yes','stop']:['stop'];
    case 'tracker':return p.gold>=2&&f.attempt.tracker!==false?['reroll','keep']:['keep'];
    case 'mythic':case 'trophy':return [...f.prizes,'skip'];
    case 'hunt':return [style==='collector'?f.hunt:0];
    case 'steal':return p.pc?['yes','no']:['no'];
    case 'wall':return [0,'stop'];
    case 'reaction':return f.question.options.map((_,i)=>i);
    default:return [{push:'stop',arrange:'keep',breath:'use',double:'roll',scout:'skip',refuse:'no',tier:1}[f.step]];
  }
}

// Rank legal intentions from the same public map and personal hand a human sees.
// Replan after every step: terrain costs, goals and the leader can all change.
export function intentions(s){
  const p=s.seats.find(q=>q.id===s.me);
  const bot=s.players.find(q=>q.id===s.me);
  const level=bot?.difficulty??'normal',style=bot?.personality??'balanced';
  const hunter=style==='hunter',adventure=style==='adventurer',collector=style==='collector';
  const explorer=style==='explorer',strategist=style==='strategist';
  const easy=level==='easy',hard=level==='hard';
  if(s.lossChoice)return p.team.map((u,target)=>({action:'lose-creature',target})).sort((a,b)=>strength(p.team[a.target])-strength(p.team[b.target]));
  if(s.returnChoice)return [{action:'return-item',choice:'pass',to:s.returnChoice.sites?.[0]}];
  if(s.fight)return combat(s,p,level,style).map(choice=>({action:'fight',choice}));
  if(s.decision){
    const options=s.decision[1].map((label,choice)=>({action:'decide',choice,label}));
    return options.sort((a,b)=>Number(/passar|cancelar|não usar/i.test(a.label))-Number(/passar|cancelar|não usar/i.test(b.label)));
  }
  if(p.peek)return [{action:'peek',choice:penalty(p.top)?'bottom':'keep'}];
  if(s.pact)return [{action:'decline'}];
  const ascend=!s.rules?.roundLimit&&s.prestige?.players.some(row=>row.id===p.id&&row.total>=s.prestige.target);
  const shelter=ascend&&mapFor(s.mapId).houses.some(h=>h.id===p.pos&&h.icon==='santuario')
  if(s.story?.task)return [{action:'story',choice:0}];
  if(shelter&&p.pc>=5&&!s.waypoint)return [{action:'ascend'}];
  if(!ascend&&s.story?.options.some(o=>['mission','rival'].includes(o.kind)))return s.story.options.flatMap((o,choice)=>['mission','rival'].includes(o.kind)?[{action:'story',choice}]:[]);
  if(s.waypoint)return [{action:'route-stop'}];
  const actions=[],add=(action,extra={})=>actions.push({action,...extra});
  const houses=mapFor(s.mapId).houses,icon=houses.find(h=>h.id===p.pos).icon;
  const home=icon==='santuario',carrying=p.item!=null,goal=s.goals.includes(p.pos);
  if(home&&carrying&&p.pc&&!ascend)add('deliver');
  if(!ascend&&goal&&!carrying&&p.pc>=3)add('take');
  const cost=id=>s.travel[id]?.cost??Infinity;
  const goals=ascend||carrying?houses.filter(h=>h.icon==='santuario').map(h=>h.id):s.goals.slice();
  const price=ascend?5:carrying?1:3;
  const close=shelter||goals.some(id=>cost(id)<=p.mv);
  const rivals=s.seats.filter(q=>q.id!==p.id&&q.item!=null&&!q.restoring&&!p.duels.includes(q.id));
  const hunting=hunter&&!carrying&&rivals.some(q=>cost(q.pos)<=p.mv);
  const reservePC=ascend?5:(hard||adventure)&&close?price:0;
  const budget=Math.max(reservePC,hunting?2:0);
  const junk=p.hand.find(penalty);
  if((!easy||strategist)&&junk&&p.hand.includes('IN-05'))add('card',{card:'IN-05',other:junk});
  const order=k=>penalty(k)?2:hard&&k==='IN-10'?1:0;
  for(const card of [...p.hand].sort((a,b)=>order(a)-order(b))){
    const needPC=ascend?p.pc<5:hunting?p.pc<2:(hard||adventure)?p.pc<price&&close:p.pc<3;
    add('card',{card,choice:card==='IN-10'?(needPC?'pc':'mv'):undefined});
  }
  if(p.hand.length)return actions;
  if(shelter)return [{action:'end'}];
  if(home&&p.pc>reservePC&&!p.evolved)p.team.forEach((u,target)=>{
    const next=fighters[u.id].next;
    if(u.hp&&next!=null&&p.pe>=Number(fighters[next].up[1])-1)add('evolve',{target});
  });
  const reserve=bestReserve(p);
  if(!p.changed&&reserve&&strength(reserve.u)>strength(p.team[0])+1)add('swap',{target:reserve.i});
  if(s.desert){
    const d=s.desert;
    if(!d.filled&&d.flask<3&&(home||d.springs.includes(p.pos))&&p.pc>=d.refill+reservePC)add('refill');
    if(!d.drank&&d.flask&&!goal&&p.mv<2)add('sip');
  }
  if(!home&&!carrying&&p.pc>=2+reservePC&&(hunter||!easy&&!adventure||!s.goals.length)){
    for(const q of s.seats)if(q.id!==p.id&&q.pos===p.pos&&q.item!=null&&!p.duels.includes(q.id)&&!q.restoring&&p.team[0].hp>=(hunter?2:3))add('challenge',{target:q.id});
  }
  if(p.pc>=budget+(icon==='altar-garrafa-do-saci'?2:1)&&s.piles[p.pos]&&!s.visited.includes(p.pos))add('open',{to:p.pos});
  if(icon==='comerciante'&&p.gold>=4){
    if(!p.shop&&p.pc>budget)add('shop');
    for(const card of p.shop??[])if(card.startsWith('R-'))add('trade',{card});
  }
  if(icon==='descanso'&&p.pc&&!reservePC&&(p.hp<(s.rules?.hearts??3)||p.team[0].hp<=2))add('rest');
  // One short diversion at most, while no objective is within reach.
  if(!carrying&&!close&&p.previous==null&&p.mv>1&&(explorer||collector||strategist)){
    const options=s.paths.filter(r=>!r.locked&&r.cost<p.mv).map(r=>houses.find(h=>h.id===r.to));
    const stop=options.find(h=>{
      if(explorer)return s.piles[h.id]&&!s.visited.includes(h.id)&&p.pc>=(h.icon==='altar-garrafa-do-saci'?2:1);
      if(collector)return h.icon==='batalha-obrigatoria'&&p.team.length<3&&p.team[0].hp>=3&&p.hp>1;
      return h.icon==='comerciante'&&p.gold>=5&&p.pc>0&&!p.effects.boughtItem;
    });
    if(stop)add('walk',{to:stop.id});
  }
  const targets=goals.slice(),priority=new Map();
  if(!ascend&&!carrying&&p.hp>=2&&(hunter||!easy&&!adventure||!goals.some(id=>Number.isFinite(cost(id))))){
    for(const q of s.seats){
      if(q.item==null||q.restoring||p.duels.includes(q.id)||q.pos===p.pos)continue;
      targets.push(q.pos);
      if(hunter&&p.team[0].hp>=2&&p.pc>=2)priority.set(q.pos,4);
      if(hard&&p.team[0].hp>=3&&p.pc>=2){
        const bonus=q.delivered.length>=(s.rules?.goal??3)-1?4:strength(p.team[0])>=strength(q.team[0])?1:0;
        priority.set(q.pos,Math.max(bonus,priority.get(q.pos)??0));
      }
    }
  }
  const rank=id=>{
    if((!hard&&!hunter)||id===p.pos)return cost(id);
    const risk=hard&&p.team[0].hp<=2&&s.travel[id].route.some(i=>houses.some(h=>h.id===i&&h.icon==='batalha-obrigatoria'));
    return Math.max(0.5,cost(id)-(priority.get(id)??0)+(risk?2:0));
  };
  const target=targets.filter(id=>Number.isFinite(cost(id))).sort((a,b)=>rank(a)-rank(b))[0];
  if(target!=null&&target!==p.pos){
    const to=s.travel[target].route[0],path=s.paths.find(r=>r.to===to&&!r.locked);
    if(path&&p.mv>=path.cost)add('walk',{to});
  }
  if(!p.effects.noBuy&&p.bought<(easy?1:2)){
    const offers=s.offer.map((card,slot)=>{
      const [,cost,income,,effect]=cards[card];
      const mobility=/movimento|passos/i.test(effect);
      const draw=/compre [12] carta/i.test(effect);
      const score=easy?-cost:hard?cost+income*2+(mobility?(carrying?5:3):0)+(draw?3:0):cost;
      const discard=/descart/i.test(effect),synergy=draw||discard;
      const bonus=adventure&&mobility?7:strategist&&synergy?7:collector&&/captura|evolução/i.test(effect)?7:
        hunter&&/combate|batalha|preparo/i.test(effect)?6:explorer&&/baú|jarro|ouro/i.test(effect)?6:0;
      return {card,slot,cost,score:score+bonus};
    }).sort((a,b)=>b.score-a.score);
    if(collector&&!home&&!carrying&&p.team.length<3&&p.hp>1&&p.team[0].hp>=3&&!close){
      for(const o of offers)if(isEncounter(o.card)&&o.cost+p.tax<=p.pc)add('buy',{slot:o.slot});
    }
    for(const o of offers)if(!isEncounter(o.card)&&o.cost+p.tax<=p.pc+(o.cost>=7?p.credit:0))add('buy',{slot:o.slot});
  }
  add('end');
  return actions;
}
