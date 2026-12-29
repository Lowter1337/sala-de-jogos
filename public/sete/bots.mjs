import {mapFor} from './mapas.mjs';
import {fighters} from './naia.mjs';
import {cards,isEncounter} from './feira.mjs';

export const levels=Object.freeze({easy:'Fácil',normal:'Normal',hard:'Difícil'});
const penalty=k=>['IN-07','IN-08'].includes(k);
const strength=u=>fighters[u.id].stats[0]+u.hp;
const bestReserve=p=>p.team.map((u,i)=>({i,u})).filter(({i,u})=>i&&u.hp).sort((a,b)=>strength(b.u)-strength(a.u))[0];

function combat(s,p,level){
  const f=s.fight;
  if(f.step==='fight'){
    if(f.sleep)return ['nightmare'];
    const enemy=f.wild??s.seats.find(q=>q.id===(p.id===f.a?f.b:f.a)).team[0];
    const lead=p.team[0];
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
  const level=s.players.find(q=>q.id===s.me)?.difficulty??'normal';
  const easy=level==='easy',hard=level==='hard';
  if(s.lossChoice)return p.team.map((u,target)=>({action:'lose-creature',target})).sort((a,b)=>strength(p.team[a.target])-strength(p.team[b.target]));
  if(s.returnChoice)return [{action:'return-item',choice:'pass',to:s.returnChoice.sites?.[0]}];
  if(s.fight)return combat(s,p,level).map(choice=>({action:'fight',choice}));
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
  const cost=id=>s.travel[id]?.cost??Infinity;
  const goals=carrying?houses.filter(h=>h.icon==='santuario').map(h=>h.id):s.goals.slice();
  const price=carrying?1:3;
  const close=goals.some(id=>cost(id)<=p.mv);
  const reservePC=hard&&close?price:0;
  const junk=p.hand.find(penalty);
  if(!easy&&junk&&p.hand.includes('IN-05'))add('card',{card:'IN-05',other:junk});
  const order=k=>penalty(k)?2:hard&&k==='IN-10'?1:0;
  for(const card of [...p.hand].sort((a,b)=>order(a)-order(b))){
    const needPC=hard?p.pc<price&&close:p.pc<3;
    add('card',{card,choice:card==='IN-10'?(needPC?'pc':'mv'):undefined});
  }
  if(p.hand.length)return actions;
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
  if(!home&&!carrying&&p.pc>=2+reservePC&&(!easy||!s.goals.length)){
    for(const q of s.seats)if(q.id!==p.id&&q.pos===p.pos&&q.item!=null&&!p.duels.includes(q.id)&&!q.restoring&&p.team[0].hp>=3)add('challenge',{target:q.id});
  }
  if(p.pc>=reservePC+(icon==='altar-garrafa-do-saci'?2:1)&&s.piles[p.pos]&&!s.visited.includes(p.pos))add('open',{to:p.pos});
  if(icon==='comerciante'&&p.gold>=4){
    if(!p.shop&&p.pc>reservePC)add('shop');
    for(const card of p.shop??[])if(card.startsWith('R-'))add('trade',{card});
  }
  if(icon==='descanso'&&p.pc&&!reservePC&&(p.hp<3||p.team[0].hp<=2))add('rest');
  const targets=goals.slice(),priority=new Map();
  if(!carrying&&p.hp>=2&&(!easy||!goals.some(id=>Number.isFinite(cost(id))))){
    for(const q of s.seats){
      if(q.item==null||q.restoring||p.duels.includes(q.id)||q.pos===p.pos)continue;
      targets.push(q.pos);
      if(hard&&p.team[0].hp>=3&&p.pc>=2){
        const bonus=q.delivered.length>=2?4:strength(p.team[0])>=strength(q.team[0])?1:0;
        priority.set(q.pos,Math.max(bonus,priority.get(q.pos)??0));
      }
    }
  }
  const rank=id=>{
    if(!hard||id===p.pos)return cost(id);
    const risk=p.team[0].hp<=2&&s.travel[id].route.some(i=>houses.some(h=>h.id===i&&h.icon==='batalha-obrigatoria'));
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
      return {card,slot,cost,score};
    }).sort((a,b)=>b.score-a.score);
    for(const o of offers)if(!isEncounter(o.card)&&o.cost+p.tax<=p.pc+(o.cost>=7?p.credit:0))add('buy',{slot:o.slot});
  }
  add('end');
  return actions;
}
