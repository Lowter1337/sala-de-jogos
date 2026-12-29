import {mapFor} from './mapas.mjs';
import {fighters} from './naia.mjs';
import {cards,isEncounter} from './feira.mjs';

const penalty=k=>['IN-07','IN-08'].includes(k);
const strength=u=>fighters[u.id].stats[0]+u.hp;
const bestReserve=p=>p.team.map((u,i)=>({i,u})).filter(({i,u})=>i&&u.hp).sort((a,b)=>strength(b.u)-strength(a.u))[0];

function combat(s,p){
  const f=s.fight;
  if(f.step==='fight'){
    if(f.sleep)return ['nightmare'];
    const enemy=f.wild??s.seats.find(q=>q.id===(p.id===f.a?f.b:f.a)).team[0];
    const lead=p.team[0];
    if(f.canFlee&&f.n>=2&&lead.hp<=2&&enemy.hp>3&&(p.item!=null||p.hp===1))return ['run','hit'];
    return [p.prep?'burst':'hit','hit'];
  }
  switch(f.step){
    case 'continue':return p.hp>1&&bestReserve(p)?[bestReserve(p).i,'stop']:['stop'];
    case 'capture':return p.team.length<3?['yes','stop']:['stop'];
    case 'tracker':return p.gold>=2&&f.attempt.tracker!==false?['reroll','keep']:['keep'];
    case 'mythic':case 'trophy':return [...f.prizes,'skip'];
    case 'hunt':return [0];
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
  if(s.lossChoice)return p.team.map((u,target)=>({action:'lose-creature',target})).sort((a,b)=>strength(p.team[a.target])-strength(p.team[b.target]));
  if(s.returnChoice)return [{action:'return-item',choice:'pass',to:s.returnChoice.sites?.[0]}];
  if(s.fight)return combat(s,p).map(choice=>({action:'fight',choice}));
  if(s.decision){
    const options=s.decision[1].map((label,choice)=>({action:'decide',choice,label}));
    return options.sort((a,b)=>Number(/passar|cancelar|não usar/i.test(a.label))-Number(/passar|cancelar|não usar/i.test(b.label)));
  }
  if(p.peek)return [{action:'peek',choice:penalty(p.top)?'bottom':'keep'}];
  if(s.pact)return [{action:'decline'}];
  if(s.waypoint)return [{action:'route-stop'}];
  const actions=[],add=(action,extra={})=>actions.push({action,...extra});
  const houses=mapFor(s.mapId).houses,icon=houses.find(h=>h.id===p.pos).icon;
  const home=icon==='santuario',carrying=p.item!=null,goal=s.goals.includes(p.pos);
  if(home&&carrying&&p.pc)add('deliver');
  if(goal&&!carrying&&p.pc>=3)add('take');
  const junk=p.hand.find(penalty);
  if(junk&&p.hand.includes('IN-05'))add('card',{card:'IN-05',other:junk});
  for(const card of [...p.hand].sort((a,b)=>Number(penalty(a))-Number(penalty(b)))){
    add('card',{card,choice:card==='IN-10'?(p.pc<3?'pc':'mv'):undefined});
  }
  if(p.hand.length)return actions;
  if(home&&p.pc&&!p.evolved)p.team.forEach((u,target)=>{
    const next=fighters[u.id].next;
    if(u.hp&&next!=null&&p.pe>=Number(fighters[next].up[1])-1)add('evolve',{target});
  });
  const reserve=bestReserve(p);
  if(!p.changed&&reserve&&strength(reserve.u)>strength(p.team[0])+1)add('swap',{target:reserve.i});
  if(s.desert){
    const d=s.desert;
    if(!d.filled&&d.flask<3&&(home||d.springs.includes(p.pos))&&p.pc>=d.refill)add('refill');
    if(!d.drank&&d.flask&&!goal&&p.mv<2)add('sip');
  }
  if(!home&&!carrying&&p.pc>=2){
    for(const q of s.seats)if(q.id!==p.id&&q.pos===p.pos&&q.item!=null&&!p.duels.includes(q.id)&&!q.restoring&&p.team[0].hp>=3)add('challenge',{target:q.id});
  }
  if(p.pc&&s.piles[p.pos]&&!s.visited.includes(p.pos))add('open',{to:p.pos});
  if(icon==='comerciante'&&p.gold>=4){
    if(!p.shop&&p.pc)add('shop');
    for(const card of p.shop??[])if(card.startsWith('R-'))add('trade',{card});
  }
  if(icon==='descanso'&&p.pc&&(p.hp<3||p.team[0].hp<=2))add('rest');
  const cost=id=>s.travel[id]?.cost??Infinity;
  const targets=carrying?houses.filter(h=>h.icon==='santuario').map(h=>h.id):s.goals.slice();
  if(!carrying&&p.hp>=2)for(const q of s.seats)if(q.item!=null&&!q.restoring&&!p.duels.includes(q.id)&&q.pos!==p.pos)targets.push(q.pos);
  const target=targets.filter(id=>Number.isFinite(cost(id))).sort((a,b)=>cost(a)-cost(b))[0];
  if(target!=null&&target!==p.pos){
    const to=s.travel[target].route[0],path=s.paths.find(r=>r.to===to&&!r.locked);
    if(path&&p.mv>=path.cost)add('walk',{to});
  }
  if(!p.effects.noBuy&&p.bought<2){
    const offers=s.offer.map((card,slot)=>({card,slot,cost:cards[card][1]})).sort((a,b)=>b.cost-a.cost);
    for(const o of offers)if(!isEncounter(o.card)&&o.cost+p.tax<=p.pc+(o.cost>=7?p.credit:0))add('buy',{slot:o.slot});
  }
  add('end');
  return actions;
}
