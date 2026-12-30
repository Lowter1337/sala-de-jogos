import {initPrestige,publicPrestige,points,duelTitle,settle,returnEncantos} from './prestigio.mjs';
import {dealStories,story,setupStory,travelStory,equipped} from './promessas.mjs';
import {finishRecords} from './progresso.mjs';
import {nextEvent,openingEvent} from './eventos-sete.mjs';
import {NAIA,OX,approaches,fighters as C,roundOf,awaken,awake} from './naia.mjs';
import { seteData } from './dados.mjs';

import {battle as battleRound,previewBattle,status,conditions,owns,once,restored,removed,source} from './duelo-sete.mjs';
import {cards,encounters,marketStock,isAltar,isEncounter,replenish} from './feira.mjs';
import {offers,takeDiscard,price as marketPrice,spendGold} from './ofertas-sete.mjs';
const terrain=h=>h.terrain==='sem-ambiente'?h.icon:h.terrain;
import {matchOptions,matchDefaults,matchRules,maps,mapFor,docks,portNames,lowWater,sertaoClock,duneRoads} from './mapas.mjs';
function createGame(board,low=false,phase=0){
  const {items,pacts}=seteData;
  const {houses}=board,lake=board.id==='lua',sertao=board.id==='sertao';
  const merchants=houses.filter(h=>h.icon==='comerciante');
  function desert(g,p){
    const clock=sertaoClock(roundOf(g));
    const dry=clock.stage===2&&g.world?.id!=='garoa';
    const springs=Object.keys(board.wells).map(Number).filter(i=>!dry||g.rain===clock.round||p.story?.well===i||board.wells[i].permanent);
    return {...clock,city:g.city,cityWon:g.cityWon,bell:!!p.bell,dug:p.digTurn===g.turn,dig:p.digTurn===g.turn?p.digResult:null,tried:p.cityTurn===g.turn,springs,flask:p.flask,drank:p.drinkTurn===g.turn,filled:p.fillTurn===g.turn,
      caravan:merchants[(clock.round-1)%merchants.length].id,traded:p.barterTurn===g.turn,
      refill:p.weather==='sombra'?0:1,boost:p.weather==='bento'?3:2,exchange:p.weather==='canga'?2:1};
  }
  const links=sertao?duneRoads(board,phase):low?[...board.links,...board.crossings]:board.links;
  const at = Object.fromEntries(houses.map(h => [h.id,h]));
  const elements = ['Fogo','Planta','Elétrico','Água','Vento'];
  const gates = ['fogo','planta','eletrico','agua','vento'];
  const returns = houses.filter(h => h.icon.startsWith('retorno')).map(h => h.id);
  const camp = 'acampamento-abandonado', jar = 'altar-garrafa-do-saci', battle = 'batalha-obrigatoria';
  const creature = id => ({id,hp:C[id].stats[1]});
  const tier = id => C[id].parent == null ? 1 : 1 + tier(C[id].parent);
  const wildIds = C.map((_,i)=>i).filter(i=>C[i].reward);
  const leader = p => p.team[0];
  const alive = p => p.team.some(u=>u.hp>0);
  const has = (p,id) => p.relics.includes(id)&&(!['RJ-04','RJ-06','RJ-09','RJ-05','RJ-08'].includes(id)||p.story?.clean!==id);
  const maxHP = (p,u) => C[u.id].stats[1] + (leader(p)===u && p.item===0 ? 2 : 0);
  const heal=restored;
  function setItem(p,id) {
    const prev=p.item;
    p.item=id;
    if(id===0 && prev!==0) leader(p).hp+=2;
    if(prev===0 && id!==0) leader(p).hp=Math.min(maxHP(p,leader(p)),leader(p).hp);
  }
  function promote(p,i) {
    const old=leader(p);
    p.team.unshift(...p.team.splice(i,1));
    old.hp=Math.min(old.hp,maxHP(p,old));
  }
  function log(g,text) { g.log.unshift(text); g.log.length=Math.min(18,g.log.length); }
  function adj(p,from=p.pos) {
    return links.filter(l=>l.a===from||l.b===from).map(l=>{
      const gate=elements[gates.indexOf(l.gate.slice(9))];
      const buried=l.buried&&(C[leader(p).id].el!=='Vento'||p.skills?.windPass);
      const locked=buried||gate && !p.unlocked && !p.team.some(u=>u.hp && (C[u.id].el===gate || (u.id===68 && ['Elétrico','Vento'].includes(gate))));
      const water=l.type==='rota-agua', forest=l.type==='rota-mata-fechada', id=leader(p).id;
      const free=p.effects?.bridge>0||p.item===2 || p.free || id===26 || (water ? [6,7,8].includes(id)||p.effects?.waterTerrain||p.effects?.igapo : [3,5].includes(id)||[0,1,2].includes(id)&&l.type==='rota-escuridao'||p.effects?.lamp&&l.type==='rota-escuridao');
      const exempt=p.weather==='chuva'&&water||['bruma','lampiao'].includes(p.weather)&&l.type==='rota-escuridao'||p.weather==='atalho'&&forest;
      const extraTerrain=!exempt&&l.type!=='rota-normal'&&!free;
      const heat=sertao&&!p.steps?Number(!low&&!p.flask&&!p.skills?.hydrated&&p.weather!=='couro')+Number(p.weather==='redemoinho'&&l.type==='rota-normal'):0;
      const sand=sertao&&phase>=4&&board.dunes[l.b===from?l.a:l.b]&&!free&&C[id].el!=='Fogo'?1:0;
      const base=sand+heat+(extraTerrain?(forest&&p.weather==='fogo'?3:2):1)+p.trail+Number(p.item===0&&!water)+(!p.steps&&has(p,'RJ-09')?2:0)+Number(has(p,'RJ-04'));
      const cost=Math.max(1,base-Number(!!(water&&p.river||forest&&p.forest)));
      return {to:l.a===from?l.b:l.a,type:l.type,gate:l.buried?"Vento":gate,buried:l.buried,locked:!!locked,cost,water,forest,extraTerrain};
    });
  }
  function potionSites(g,p){
    const near=adj(p).filter(r=>!r.locked).map(r=>r.to);
    const far=near.flatMap(i=>adj(p,i).filter(r=>!r.locked).map(r=>r.to));
    const valid=i=>i!==p.pos&&g.loot[i]?.length&&!p.visited?.includes(i);
    return {chests:near.filter(i=>valid(i)&&at[i].icon===camp),
      jars:[...new Set([...near,...far])].filter(i=>valid(i)&&at[i].icon===jar)};
  }
  function reach(p){
    if(p.grab||![3,4,5].includes(leader(p).id))return [];
    const near=adj(p).filter(r=>!r.locked).map(r=>r.to);
    const far=leader(p).id===4?[]:near.flatMap(i=>adj(p,i).filter(r=>!r.locked).map(r=>r.to));
    return [...new Set([...near,...far])].filter(i=>i!==p.pos&&at[i].icon===camp).map(i=>({to:i,cost:near.includes(i)?0:1}));
  }
  function chaseDistances(g,p) {
    const carrier=g.seats.find(q=>q.item===0);
    const distances={};
    if(carrier && carrier!==p && !p.chased) {
      const queue=[carrier.pos]; distances[carrier.pos]=0;
      for(const v of queue) for(const {to} of adj(p,v)) if(distances[to]==null) {
        distances[to]=distances[v]+1; queue.push(to);
      }
    }
    return distances;
  }
  function paths(g,p,distances=chaseDistances(g,p)) {
    return adj(p).map(r=>{
      const bonus=Number(!p.effects?.returning&&!p.chased&&distances[r.to]<distances[p.pos]);
      const k=leader(p).id,dark=r.type==='rota-escuridao',wet=r.water||dark;
      const discount=r.buried?['windPass']:[];
      const reduce=key=>{if(r.cost>1){r.cost--;discount.push(key)}};
      if(p.unlocked)r.cost=1;
      if(r.forest&&owns(p,2)&&!p.effects?.forestWalk)reduce('sandals');
      if(p.effects?.guide&&p.item!=null&&r.extraTerrain)reduce('guide');
      if(p.effects?.carrier)reduce('carrier');
      if(p.effects?.rootJuice&&r.forest)reduce('rootJuice');
      if(p.effects?.returning===r.to)r.cost=0;
      if(r.to===p.previous&&p.effects?.back){r.cost=Math.max(1,r.cost-1);discount.push('returnTrip')}
      if(r.to===p.shortcut)reduce('shortcut');
      if(wet&&p.gallery)reduce('gallery');
      if((r.water&&[59,60].includes(k)||dark&&k===38)&&!p.skills?.pass)reduce('pass');
      if([66,69].includes(k)&&p.previous===r.to&&!p.skills?.back)reduce('back');
      travelStory(g,p,r,{adj});
      const cable=wet&&r.cost>1&&!p.skills?.ground&&p.team.slice(1).some(u=>u.hp&&u.id===23);
      const waterUse=r.water && p.item===0 ? Math.min(p.waterBonus??2,r.cost-bonus) : 0;
      return {...r,bonus,discount,cable,waterUse,cost:Math.max(0,r.cost-bonus-waterUse)};
    });
  }
  const living=(q,k)=>q.team.some(u=>u.hp&&u.id===k);
  const title=k=>cards[k][0];
  const lootLabel=n=>['2 ouro','1 evolução','2 passos','1 compra','2 cura','1 carta','6 ouro','3 evolução','4 passos e trilha livre','5 compra','3 cura','2 cartas'][n];
  function potionRefund(p,r){
    const compass=owns(p,1)&&p.effects?.firstTerrain&&!p.effects.mixed&&p.effects.firstTerrain!==r.type;
    return Number(!!compass)+Number(!!(p.effects?.lamp&&r.type==='rota-escuridao'&&p.item!=null))+
      Number(!!(p.effects?.rootJuice&&r.forest&&at[r.to].icon==='casa-neutra'));
  }
  function useTravelBonuses(p,r){
    if(r.forest)p.effects.forestWalk=true;
    if(p.effects.guide&&r.extraTerrain)delete p.effects.guide;
    if(p.steps&&p.previous===r.to)p.effects.reversed=true;
    p.effects.routes=(p.effects.routes||0)+1;
    if(!p.effects.firstTerrain)p.effects.firstTerrain=r.type;
    else if(p.effects.firstTerrain!==r.type)p.effects.mixed=true;
    if(r.water&&p.effects.igapo)p.effects.igapo--;
    delete p.effects.returning;delete p.effects.carrier;delete p.effects.rootJuice;delete p.effects.lamp;
    if(p.effects.bridge)p.effects.bridge--;
    for(const tag of r.discount)if(tag==='returnTrip'){
      p.effects.back--;if(r.water||r.forest)p.prep=Math.min(3,p.prep+1);
    }else if(tag==='gallery')p.gallery--;else p.skills[tag]=true;
    p.waterBonus=(p.waterBonus??2)-r.waterUse;p.steps++;p.trail=0;p.previous=p.pos;
    if(r.bonus)p.chased=true;
    if(r.forest&&p.forest)p.forest--;
    if(r.water){
      if(p.river)p.river--;
      if(p.effects.waterTerrain)p.effects.waterTerrain--;
    }
  }
  // A route is a projection of walking only. Do not simulate combat, play
  // cards or spend optional resources. Keep different remaining discounts
  // as distinct states when comparing paths to the same intersection.
  function interaction(g,p,to){
    const icon=at[to].icon;
    if(sertao&&board.wells[to]&&p.flask<4&&p.fillTurn!==g.turn&&desert(g,p).springs.includes(to))return 'refill';
    if(lake&&docks[to]&&p.lakeTurn!==g.turn&&(!low||!g.searched.includes(to)))return 'lake';
    if(icon==='comerciante')return 'shop';
    if((icon===camp||icon===jar)&&g.loot[to]?.length&&!p.visited?.includes(to))return 'open';
    if(g.goals[to]!=null&&p.item==null)return 'take';
  }
  const forest=board.id==='mata';
  function bounty(g,p,q){
    const taken=p.bountyRound?.[q.id]===roundOf(g),n=q.delivered.length;
    return {taken,gold:!taken&&n&&!has(p,'RJ-06')?2:0,pe:!taken&&n>=2?2:0,
      protected:!!q.rebirth,blocked:!!q.safeFrom?.includes(p.id)};
  }
  function canChallenge(p,q,to){
    return !!q&&q.id!==p.id&&q.pos===to&&at[to].icon!=='santuario'&&!q.restoring&&
      !p.effects?.truce&&!p.duels?.includes(q.id)&&(!forest||(!q.rebirth&&!q.safeFrom?.includes(p.id)));
  }
  function stopAction(g,p,to){
    return interaction(g,p,to)||(g.seats.some(q=>canChallenge(p,q,to))?'challenge':undefined);
  }
  function optionalStop(g,p,to,count,cost,needed){
    const action=stopAction(g,p,to);
    if(action)return {to,count,cost,needed,action};
  }
  function projectLeg({unit:u,cost,route,needed,refund,stop},r){
    const unit={...u,skills:{...u.skills},effects:{...u.effects}};
    if(u.story){
      unit.story={...u.story,back:false,light:false};
      for(const [k,n] of Object.entries(r.paidBy||{}))unit.story[k]-=n;
      if(r.freeWater)unit.story.freeWater=false;
      if(r.pursuit)unit.story.hunt=null;
      if(r.tooth)unit.story.tooth=false;
    }
    useTravelBonuses(unit,r);unit.pos=r.to;
    const total=cost+r.cost,required=Math.max(needed,total-refund);
    const waterReward=r.water?(Number(!u.wet&&u.item===6)+Number(u.wet===1&&has(u,'R-03'))):0;
    if(r.water)unit.wet=(u.wet||0)+1;
    const fight=at[r.to].icon===battle;
    const shell=r.water&&leader(u).id===59&&!u.skills?.shell;
    const pause=stop||((fight||shell)?{to:r.to,count:route.length+1,cost:total,needed:required,fight}:undefined);
    return {unit,cost:total,route:[...route,r.to],needed:required,refund:refund+waterReward+potionRefund(u,r),stop:pause};
  }
  // Reprice only the original path up to its next interruption. A capture
  // may change the leader, terrain discounts or access to an elemental gate.
  function remainingTrip(g,p,route){
    const distances=chaseDistances(g,p);
    let plan={unit:p,cost:0,route:[],needed:0,refund:0};
    for(const to of route){
      const r=paths(g,plan.unit,distances).find(v=>v.to===to);
      if(!r||r.locked)return null;
      plan=projectLeg(plan,r);
      if(!plan.stop&&plan.route.length<route.length)plan.stop=optionalStop(g,p,to,plan.route.length,plan.cost,plan.needed);
      if(plan.stop)break;
    }
    return {to:route.at(-1),cost:plan.cost,needed:plan.needed,stop:plan.stop};
  }
  const routeCache=new WeakMap();
  function itinerary(g,p){
    let cache=routeCache.get(g);
    if(cache?.serial!==g.serial){cache={serial:g.serial,bySeat:new Map()};routeCache.set(g,cache)}
    if(cache.bySeat.has(p.id))return cache.bySeat.get(p.id);
    const distances=chaseDistances(g,p),result={},seen=new Set();
    const queue=[{unit:p,cost:0,route:[],needed:0,refund:0}];
    while(queue.length){
      queue.sort((a,b)=>b.cost-a.cost||b.route.length-a.route.length);
      const {unit:u,cost,route,needed,refund,stop}=queue.pop();
      const key=[u.pos,u.steps>0,!!u.chased,u.waterBonus,u.river,u.forest,u.gallery,u.skills?.pass,u.skills?.windPass,
        u.effects?.forestWalk,u.effects?.guide,owns(u,1)?u.effects?.firstTerrain:null,u.effects?.mixed,u.effects?.carrier,u.effects?.igapo,u.effects?.bridge,u.effects?.waterTerrain,route.length?null:u.previous].join('/');
      if(seen.has(key))continue;
      seen.add(key);
      result[u.pos]??={cost,route,needed,stop};
      const pause=stop||(route.length?optionalStop(g,p,u.pos,route.length,cost,needed):undefined);
      for(const r of paths(g,u,distances)){
        if(r.locked||r.to===p.pos||route.includes(r.to))continue;
        queue.push(projectLeg({unit:u,cost,route,needed,refund,stop:pause},r));
      }
    }
    cache.bySeat.set(p.id,result);return result;
  }
  function flight(p){
    const seen=new Set([p.pos]);let layer=[p.pos];
    for(let i=0;i<3;i++){
      layer=layer.flatMap(pos=>adj(p,pos).filter(r=>!r.locked&&!seen.has(r.to)).map(r=>r.to));
      for(const v of layer)seen.add(v);
    }
    return [...seen].slice(1);
  }
  // Only the owner's view receives the available choices. Rebuild and validate
  // the same options on the server when a choice comes back.
  function abilities(g,p,ops){
    const list=[],u=leader(p),k=u.id,h=at[p.pos],s=p.skills||{},hand=p.hand,discard=p.discard;
    const add=(key,label,fn,faces)=>list.push({key,label,fn,faces});
    const pay=(n)=>ops.move(n);
    const hurt=p.team.filter(t=>t.hp&&t.hp<maxHP(p,t));
    const usable=(n)=>living(p,n)&&!s[n];
    const self=n=>k===n&&!s[n];
    const taken=n=>{p.skills[n]=true};
    const each=(arr,fn)=>arr.forEach((v,i)=>fn(v,i));
    const drawTop=(kind,n)=>ops.inspect(kind,n);
    if(self(10))for(const n of [1,2])if(p.gold>=n)add('gold'+n,'Troca Solar · '+n+' ouro → '+n+' compra',()=>{spendGold(p,n);p.pc+=n;taken(10)});
    if(self(22)&&p.shop)each(p.shop,(v,i)=>{
      const pile=v[0]==='P'?'pot':'rel';
      if(g[pile].length||g[pile+'Used'].length)add('market'+i,'Renovar · '+title(v),()=>{
        if(!g[pile].length)g[pile]=ops.shuffle(g[pile+'Used'].splice(0));
        const choices=g[pile].splice(-2).reverse();
        g[pile].unshift(v);taken(22);p.decision={kind:'market',pile,i,choices};
      },{shopSlot:i});
    });
    if(self(58)&&p.pc)add('gallery','Galeria · 1 compra por 2 travessias reduzidas',()=>{p.pc--;p.gallery=2;taken(58)});
    if(self(48)&&p.mv)for(const t of hurt)if(t!==u)add('nest'+p.team.indexOf(t),'Curar '+C[t.id].name+' em 2 · 1 passo',()=>{pay(1);heal(p,t,2);taken(48)});
    if(self(21)&&p.mv)each(p.team,(t,i)=>{
      if(i&&t.hp)for(const effect of status(t))add('relief'+i+effect,'Remover '+conditions[effect]+' de '+C[t.id].name+' · 1 passo',()=>{
        pay(1);delete t.b[effect];heal(p,t,1);taken(21);
      });
    });
    if(usable(77)){
      const root=p.team.find(t=>t.id===77&&t.hp);
      for(const t of hurt)if(t!==root)for(const n of [1,2])if(root.hp>n&&maxHP(p,t)-t.hp>=n)
        add('sap'+p.team.indexOf(t)+n,'Raiz de Mani · transferir '+n+' de vida para '+C[t.id].name,()=>{root.hp-=n;heal(p,t,n);taken(77)});
    }
    if(h.icon==='santuario'&&p.gold>=2)for(const n of [90,91])if(usable(n))add('learn'+n,C[n].name+' · 2 ouro → 1 evolução',()=>{spendGold(p,2);p.pe++;taken(n)});
    if(self(42)&&h.icon==='casa-neutra'&&!p.buried)each(hand,(v,i)=>add('bury'+i,'Enterrar '+title(v),()=>{
      p.buried={pos:p.pos,card:hand.splice(i,1)[0],turn:g.turn};taken(42);
    }));
    if(self(46)&&p.deck.length)add('bottom','Troca no Fundo · olhar a última carta',()=>{
      taken(46);p.decision={kind:'bottom',choices:[p.deck[0]]};
    });
    if(self(62))each(hand,(v,i)=>each(hand,(z,j)=>{
      if(j>i)add('ash'+i+'-'+j,'Cinzas · descartar '+title(v)+' e '+title(z)+' para comprar 2',()=>{
        p.paid=true;for(const idx of [j,i]){const card=hand.splice(idx,1)[0];discardCost(p,card);ops.drop(card)}ops.draw(p,2);taken(62);
      },{hand:[v,z]});
    }));
    if(self(89)&&h.icon==='descanso'&&p.gold)each(hand,(v,i)=>add('burn'+i,'Remover '+title(v)+' da partida · 1 ouro',()=>{
      spendGold(p,1);hand.splice(i,1);taken(89);
    }));
    if(self(54)&&p.moon)each(hand,(v,i)=>add('moon'+i,'Flor da Lua · enviar '+title(v)+' ao fundo e comprar 1',()=>{
      p.deck.unshift(hand.splice(i,1)[0]);p.bottom=true;if(once(p,26))p.pc++;ops.draw(p,1);taken(54);
    }));
    if(!s[k]&&[44,78,83].includes(k))each(discard,(v,i)=>{
      if(k===83&&p.mv)add('recover'+i,'Retomar '+title(v)+' · 1 passo',()=>{pay(1);hand.push(takeDiscard(p,i,true));taken(k)},{discard:[v]});
      if(k===78&&p.recent?.includes(i))add('seed'+i,'Semente · devolver '+title(v)+' ao topo',()=>{p.deck.push(takeDiscard(p,i));taken(k)},{discard:[v]});
      if(k===44)each(hand,(z,j)=>add('graft'+i+'-'+j,'Enxerto · '+title(z)+' ao topo por '+title(v),()=>{
        p.deck.push(z);hand[j]=takeDiscard(p,i,true);taken(k);
      },{hand:[z],discard:[v]}));
    });
    if([53,95].includes(k)&&self(k))for(const r of adj(p)){
      if(g.loot[r.to]?.length)add('treasure'+r.to,'Espiar '+(at[r.to].icon===camp?'baú':'jarro')+' · '+direction(p,r.to),()=>{
        taken(k);if(k===53)p.shortcut=r.to;
        p.decision={kind:'info',text:lootLabel(g.loot[r.to].at(-1))+(g.pactAt[r.to]?' · '+pacts.find(x=>x[0]===g.pactAt[r.to])[2]:'')};
      });
    }
    if([82,93].includes(k)&&self(k)&&adj(p).some(r=>at[r.to].icon===battle)){
      for(let i=0;i<(g.evolutions>=4?3:g.evolutions?2:1);i++){
        if(g.wild[i].length||g.spent[i].length)add('scout'+i,'Faro · espiar selvagem da forma '+(i+1),()=>{
          if(!g.wild[i].length)g.wild[i]=ops.shuffle(g.spent[i].splice(0));
          taken(k);(p.effects.seenWild??=[]).push(g.wild[i].at(-1));p.decision={kind:'scout',pile:i,wild:g.wild[i].slice(-1),text:C[g.wild[i].at(-1)].name,more:k===93&&p.mv>0&&g.wild[i].length>1};
        });
      }
    }
    return list;
  }
  function direction(p,to){
    const a=at[p.pos],b=at[to];
    return ['leste','sudeste','sul','sudoeste','oeste','noroeste','norte','nordeste'][(Math.round(Math.atan2(b.y-a.y,b.x-a.x)*4/Math.PI)+8)%8];
  }
  function revealed(q){
    const m=q.decision;
    if(!m)return;
    if(m.kind==='relicPeek')return {keys:[q.deck.at(-1)]};
    if(m.kind==='buriti')return {keys:q.potions,select:true,inventory:true};
    if(m.kind==='market')return {market:m.choices.map(incoming=>({slot:m.i,incoming}))};
    if(m.kind==='offer'){
      const market=m.opts.map(o=>{
        const step=o.steps.find(([op])=>op==='replace');
        if(!step?.[3])return null;
        const [index,slot]=step[3];
        return {slot,incoming:step[2][index]};
      });
      if(market.some(Boolean))return {market};
      // Keep menu indices even for filtered discards, duplicates and optional skips.
      const choices=m.opts.map(o=>{
        const step=o.steps.find(([op])=>op==='remove'||op==='retrieve'||op==='exchange');
        if(!step)return null;
        const [op,index]=step;
        if(op==='exchange')return {offerSlot:index};
        return op==='remove'?{hand:[q.hand[index]]}:{discard:[q.discard[index]]};
      });
      return choices.some(Boolean)?{...m.reveal,choices}:m.reveal;
    }
    if(['wind','leap','top'].includes(m.kind))return {keys:m.choices,select:true};
    if(m.kind==='bottom')return {keys:m.choices,bottom:true,choices:[null,...q.hand.map(k=>({hand:[k]}))]};
    if(m.kind==='scout'||m.kind==='order')return {wild:m.wild};
  }
  function menu(q){
    const m=q.decision;if(!m)return;
    if(m.kind==='offer')return [(cards[q.potionSource||q.played.at(-1)]?.[0]||'Oferta')+' · '+m.question,m.opts.map(o=>o.label)];
    if(m.kind==='resume')return ['Continuar a rota?',['Continuar rota','Parar aqui']];
    if(m.kind==='learn')return ['Saber da Serra · gastar 1 Preparo para curar 2?',['Curar','Manter']];
    const opts=m.choices?.map(title);
    switch(m.kind){
      case 'shell':return ['Couraça da Correnteza · reduzir o próximo golpe selvagem em 2 neste turno?',['Ativar','Passar']];
      case 'info':return [m.text,['Continuar']];
      case 'scout':return ['Faro · '+m.text,m.more?['Manter','Espiar segunda · 1 passo']:['Manter']];
      case 'order':return [m.text,['Manter ordem','Inverter ordem']];
      case 'market':return ['Escolha a nova mercadoria',opts];
      case 'bottom':return ['No fundo · '+opts[0],['Manter',...q.hand.map(k=>'Trocar por '+title(k))]];
      case 'swap':return [m.unit===94?'Sussurro · gastar 1 passo?':'Conselho ao Vento · olhar o topo?',['Usar','Passar']];
      case 'top':return ['Qual volta ao topo?',opts];
      case 'relicPeek':return [title('R-'+String(m.n).padStart(2,'0'))+' · topo do baralho',['Manter no topo','Enviar ao fundo']];
      case 'figa':return ['Figa da Mão Cheia',['1 Movimento e 1 ouro','2 de Compra']];
      case 'brooch':return ['Broche da Última Vereda',['Seguir normalmente','+2 Movimentos sem comprar ações']];
      case 'coffer':return ['Cofre do Garimpeiro',['Guardar ouro','Pagar 1 ouro por 2 de Compra no próximo turno']];
      case 'buriti':return ['Porta-Frascos de Buriti · marque uma poção para o próximo turno',q.potions.map(title)];
      case 'breath':return ['Garrafa de Respiro · recuperar 2 de Resistência após o dano da Brasa?',['Usar','Passar']];
      case 'herbs':return ['Algibeira de Ervas · cura adicional',m.targets.map(i=>C[q.team[i].id].name)];
      case 'balm':return ['Bálsamo da Rede · '+m.points+' de cura restante(s)',[...m.targets.map(i=>'Curar '+C[q.team[i].id].name+' · '+q.team[i].hp+'/'+maxHP(q,q.team[i])),'Concluir turno']];
      case 'heal':return ['Distribua a cura · '+m.points+' restante(s)',m.targets.map(i=>C[q.team[i].id].name)];
      default:return ['Escolha a carta para sua mão',opts];
    }
  }

  const penalty=k=>k==='IN-07'||k==='IN-08';
  const mythical = [15,18,26,34,70];
  const gentle = id => tier(id)===1 && !mythical.includes(id) && C[id].stats[0]<=3 && C[id].stats[1]<=5;
  // Read from the top, leaving skipped cards in their original positions.
  function encounterSlots(pile,protectedDraw){
    const slots=[];
    for(let i=pile.length-1;i>=0&&slots.length<2;i--){
      if(!protectedDraw||gentle(pile[i]))slots.push(i);
    }
    return slots;
  }
  // Build counts from sorted copies only. Even the order of unique keys must
  // not depend on hand positions, the top card or the shuffle.
  function counts(list){
    const result={};
    for(const k of [...list].sort())result[k]=(result[k]||0)+1;
    return result;
  }
  function collection(p){
    const all=[...p.deck,...p.hand,...p.discard,...p.played];
    if(p.saved)all.push(p.saved);
    if(p.buried)all.push(p.buried.card);
    const m=p.decision;
    if(['leap','wind','top'].includes(m?.kind))all.push(...m.choices);
    // During an inspection the cards have already left the draw pile.
    const step=m?.kind==='offer'&&m.opts[0]?.steps[0];
    if(step&&['pick','bury'].includes(step[0]))all.push(...step[1]);
    return counts(all);
  }
  function captureBase(p,f){
    if(mythical.includes(f.wild.id))return 0;
    return (p.story?.capture||0)+(p.story?.catch||0)+(p.weather==='trilha'&&!p.skills.eventTrail?2:0)+(f.blessing||0)+(p.capture||0)+
      Number(!!f.brand)+2*Number(!!f.track)+Number(p.item===3)+Number(p.team.some(u=>u.hp&&u.id===26))+
      3*p.relics.includes('RJ-08')+Number(!f.hurt&&has(p,'R-45')&&!p.tapped.includes('clean'));
  }
  function view(room,player) {
    const g=room.seven;
    const id=player.id;
    const state={mapId:board.id,variety:!g||!!g.variety,game:room.game,phase:room.phase,code:room.code,publicRoom:room.publicRoom,me:id,host:room.players[0].id,
      players:room.players.map(({id,name,score})=>({id,name,score,...room.setePicks?.[id]}))};
    state.events=g?!!g.events:room.worldEvents!==false;
    if(!g)state.settings={...matchDefaults,...room.seteSettings,...(!state.events?{interval:0}:{})};
    state.rules={...(g?.rules??matchRules(board.id,state.settings))};
    if(!state.events)state.rules.interval=0;
    state.quests=!!room.quests;
    if(!g&&room.quests){
      state.choices=room.questDraw?.[id]||[];
      state.chosen=room.questChoice?.[id];
      for(const q of state.players)q.questReady=!!room.questChoice?.[q.id];
    }
    if(!g) return state;
    if(g.prestige)state.prestige=publicPrestige(g);
    if(g.events){state.world=g.world;state.history=g.history||[];state.round=roundOf(g)}
    if(lake)state.lake={low,round:Math.ceil(g.turn/g.seats.length),searched:g.searched??[],used:g.seats.find(q=>q.id===id).lakeTurn===g.turn};
    if(lake){
      state.lake.guardian={...g.naia,awake:awake(g),next:g.naia?g.naia.cycle+7:5,
        challenged:g.seats.find(q=>q.id===id).challengeTurn===g.turn};
    }
    const f=g.fight,me=g.seats.find(p=>p.id===id);
    if(sertao)state.desert=desert(g,me);
    state.battleHistory=g.battleHistory??[];
    if(f&&[f.a,f.b].includes(id)){
      if(f.step==='capture'&&f.who===id)state.captureBase=captureBase(me,f);
      if(f.step==='fight'){
        const opponent=f.b?g.seats.find(q=>q.id===(id===f.a?f.b:f.a)):{id:'wild',team:[f.wild],relics:[]};
        const place=at[f.target??g.seats.find(q=>q.id===f.a).pos];
        state.tactics=previewBattle(f,me,opponent,f.guardian?'agua':terrain(place));
      }
    }
    if(me.mission){
      const {sites,...mine}=me.mission;
      state.mission=me.story?{...mine,visits:sites.length}:mine;
      if(me.story)state.story=story(g,me,{adj,at,board,terrain,low,desert,maxHP},'view');
    }
    const options=!me.waypoint&&!g.losses?.length&&!f&&me===g.seats[g.index]&&!me.decision?abilities(g,me).map(({key,label,faces})=>({key,label,faces})):[];
    const returnChoice=g.lost?.[0];
    const waypoint=me.waypoint&&!g.losses?.length&&!returnChoice?{
      to:me.waypoint.at(-1),action:me.shop?undefined:interaction(g,me,me.pos),
      rivals:g.seats.filter(q=>canChallenge(me,q,me.pos)).map(q=>q.id),
      plan:remainingTrip(g,me,me.waypoint)
    }:undefined;
    return {...state,options,waypoint,lossChoice:g.losses?.[0],decision:menu(me),reveal:revealed(me),resume:me.decision?.kind==='resume'?me.decision.info:undefined,returnChoice:returnChoice&&{who:returnChoice.who,candle:returnChoice.candle,sites:returnChoice.who===id?returnChoice.sites:undefined},
      journal:me.journal??{},turn:g.turn,serial:g.serial,transition:g.transition,journey:g.journey?.serial===g.serial?g.journey:undefined,exchange:g.exchange,active:g.seats[g.index].id,log:g.log,winners:g.winners,
      finale:room.phase==='finished'?{
        deliveries:g.deliveries||[],highlight:g.highlight,
        feats:g.seats.map(q=>{
          const count=k=>Object.values(q.journal||{}).reduce((n,row)=>n+(row[k]||0),0);
          return {id:q.id,captures:count('captured'),wins:count('won')+(q.oxWin?1:0),evolutions:count('evolved'),duels:q.duelWins||0,missions:q.story?.done.length??Number(!!q.mission?.done)}
        })
      }:undefined,
      goals:Object.keys(g.goals).map(Number),piles:Object.fromEntries(Object.entries(g.loot).map(([k,v])=>[k,v.length])),
      pactAt:Object.keys(g.pactAt).map(Number),pact:me.pendingPact,treasures:me.treasures??[],visited:me.visited??[],offer:g.offer,marketRelics:!!(g.rel.length||g.relUsed.length),
      canRecall:me.discard.some(v=>cards[v][1]<=6&&!me.played.includes(v)&&!me.recovered?.includes(v)),stock:g.stock.length,stockCounts:counts(g.stock),evolutions:g.evolutions,paths:paths(g,me),travel:itinerary(g,me),reach:reach(me),drops:g.drops,
      fight:f && {ribbon:equipped(me,14)&&!!f.b&&!f.fita?.[id],rhythm:!!me.story?.rhythm,iara:!!f.iara,prizes:f.who===id?f.prizes:undefined,blood:f.blood,guardian:f.guardian,blessing:f.blessing,house:f.target??g.seats.find(p=>p.id===f.a)?.pos,scout:f.step==='arrange'&&f.who===id?f.fog??encounterSlots(g.wild[f.pile],f.blessing).map(i=>g.wild[f.pile][i]):undefined,hunt:f.hunt,attempt:f.who===id?f.attempt:undefined,question:f.question?.who===id?f.question:undefined,push:f.push,sleep:f.sleep,blocked:!!leader(me).b?.mute,clean:status(leader(me)).map(k=>[k,conditions[k]]),a:f.a,b:f.b,wild:f.wild,step:f.step,n:f.n,who:f.who,chosen:!!f.moves[id],last:f.last,
        canFlee:me.item==null || !f.b || (f.flees[id]??0)<2,fixed:!!f.fixed[id],forced:f.stun===id,enchanted:f.stun&&f.stun!==id},
      seats:g.seats.map(p=>({
        id:p.id,name:p.name,pawn:p.pawn,pos:p.pos,hp:p.hp,gold:p.gold,pe:p.pe,delivered:p.delivered,
        journeyXP:room.seteOwners?.[p.id]?p.journeyXP:undefined,
        bounty:forest?bounty(g,me,p):undefined,banked:forest&&p===me?p.banked:undefined,
        team:p.story&&id!==p.id?p.team.map(({warded,seed,fruit,fireShield,...u})=>u):p.team,storyCoins:p.story?.coins,tear:!!p.tear,teleported:p.teleportRound===roundOf(g),item:p.item,expiry:p.expiry,pc:p.pc,mv:p.mv,prep:p.prep,credit:p.credit,relics:p.relics,
        collection:collection(p),potions:p.potions,deck:p.deck.length,discard:p.discard.length,remaining:p.hand.length,restoring:p.restoring,
        ...(id===p.id&&{hand:p.hand,wet:p.wet,duels:p.duels??[],drawCounts:counts(p.deck),discardCounts:counts(p.discard),effects:p.effects||{},river:p.river,forest:p.forest,capture:p.capture,def:p.def,bought:p.bought||0,skills:p.skills||{},flight:leader(p).id===18&&!p.skills?.fly?flight(p):[],evolved:!!p.evolved,shop:p.shop,changed:p.changed,used:p.used,tax:p.tax,trail:p.trail,peek:p.peek,
          markedPotion:p.markedPotion,spentRelics:[...(p.brazier?['R-35']:[]),...(p.finalBonus?['R-47']:[])],sites:potionSites(g,p),previous:p.steps?p.previous:null,top:p.peek?p.deck.at(-1):undefined,grab:p.grab,waterBonus:p.waterBonus,lock:p.lock})
      }))};
  }

  function queuePeek(p,n){
    if(p.deck.length)(p.nextDecisions??=[]).push({kind:'relicPeek',n});
  }
  function discardCost(p,k,action){
    if(once(p,32)&&cards[k][1]>=5)p.pc++;
    const e=p.effects;
    e.paidCount=(e.paidCount||0)+1;
    if(e.paidCount===2&&once(p,31))queuePeek(p,31);
    if(action){
      const names=e.costNames??=[];
      if(!names.includes(action))names.push(action);
      if(names.length===2&&once(p,36)){p.pc++;p.prep=Math.min(3,p.prep+1)}
    }
  }
  function act(room,player,d,context){
    const playing=room.phase==='expedition';
    const old=room.seven,active=old?.seats[old.index],mv=active?.mv,prep=active?.prep;
    const tag=active?.resolving||d.card||d.key||d.action;
    const previous=old?.exchange;
    apply(room,player,d,context);
    if(room.seven?.prestige){
      const g=room.seven;
      settle(room,log);
      if(playing&&room.phase==='finished'&&g.rules.roundLimit){
        const best=Math.max(...room.players.map(p=>p.score));
        g.winners=room.players.filter(p=>p.score===best).map(p=>p.id);
        log(g,'Fim das '+g.rules.roundLimit+' rodadas. Maior Prestígio da mesa, '+best+' PP.');
      }
    }
    if(playing&&room.phase==='finished')finishRecords(room.seven,context.record);
    const completed=room.seven?.exchange;
    if(completed&&completed!==previous){
      completed.turn=room.seven.turn;
      room.seven.battleHistory=[completed,...(room.seven.battleHistory??[]).slice(0,9)];
    }
    const g=room.seven;if(!g||room.phase!=='expedition')return;
    const p=g.seats[g.index];
    if(p===active){
      if(p.mv>mv)source(p,'movement',tag);
      if(p.prep>prep)source(p,'preparation',tag);
    }
    if(g.fight||g.losses?.length||g.lost?.length||p.pendingPact||p.peek)return;
    if(p.decision&&p.decision.kind!=='resume')return;
    if(p.resolving&&!p.queue){
      const key=p.resolving;delete p.resolving;
      if(p.played.includes(key)){
        if((key==='IN-10'||p.choiceAction)&&once(p,27))queuePeek(p,27);
        if(new Set(p.played).size===4&&once(p,59))(p.nextDecisions??=[]).push({kind:'figa'});
      }
      delete p.choiceAction;
    }
    if(p.decision?.kind==='resume'&&p.nextDecisions?.length){p.nextDecisions.push(p.decision);delete p.decision}
    while(!p.decision&&p.nextDecisions?.length){
      const m=p.nextDecisions.shift();
      if(m.kind!=='relicPeek'||p.deck.length)p.decision=m;
    }
  }
  function apply(room,player,d,{requireGame:ok,randomInt:rnd,record}) {
    function deal(q){
      (room.questDraw??={})[q.id]??=dealStories(room.seteMap||board.id,rnd);
    }
    function stepQuest(q,key,site){
      const task=q?.mission;
      if(!task||task.key!==key||task.done)return;
      if(site!=null){
        if(task.sites.includes(site))return;
        task.sites.push(site);
      }
      if(++task.count===task.target){
        task.done=true;q.pe+=2;
        log(room.seven,q.name+' concluiu a missão secreta e ganhou 2 pontos de evolução.');
      }
    }
    function discover(q,form,kind){
      if(g.prestige){
        if(kind==='won')points(g,q,form===NAIA?'boss':mythical.includes(form)?'myth':'wild'+tier(form))
        if(kind==='captured')points(g,q,mythical.includes(form)?'rare':'capture')
        if(kind==='evolved')points(g,q,tier(form)===3?'third':'second')
      }
      if(form!==NAIA)stepQuest(q,kind);
      if(kind==='won'&&form===NAIA||kind==='captured'&&!g.highlight?.boss)
        g.highlight={id:q.id,form,turn:g.turn,boss:form===NAIA};
      const entry=(q.journal??={})[form]??={};
      entry[kind]=(entry[kind]||0)+1;
      record?.(q.id,form,kind);
    }
    const roll=n=>rnd(n)+1;
    function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[j],a[i]]=[a[i],a[j]];}return a;}
    const host=player===room.players[0],id=player.id;
    const picks=room.setePicks??={};
    let g=room.seven;
    const rules=g?.rules??matchRules(board.id,room.seteSettings);
    if(d.action==='reset'){
      ok(host&&room.phase==='finished','A partida ainda está em curso.');
      delete room.seven;delete room.questChoice;delete room.questDraw;
      if(room.quests)room.players.forEach(deal);
      room.phase='lobby';for(const q of room.players)q.score=0;
      return;
    }
    if(room.phase==='lobby'){
      if(d.action==='quests'){
        ok(host&&typeof d.enabled==='boolean','Só o anfitrião pode alterar as missões.');
        room.quests=d.enabled;
        if(room.quests)room.players.forEach(deal);
        return;
      }
      if(d.action==='mission'){
        ok(room.quests&&room.questDraw?.[id]?.some(q=>q.key===d.key),'Escolha uma das suas três missões.');
        (room.questChoice??={})[id]=d.key;return;
      }
      if(d.action==='setting'){
        ok(host,'Só o anfitrião pode configurar a partida.');
        if(d.key==='defaults'){
          delete room.seteSettings;room.worldEvents=true;return;
        }
        ok(d.key==='pp'?Number.isSafeInteger(d.value)&&d.value>0&&d.value<=99999:typeof d.key==='string'&&Object.hasOwn(matchOptions,d.key)&&matchOptions[d.key].includes(d.value),'Configuração inválida.');
        (room.seteSettings??={})[d.key]=d.value;
        if(d.key==='interval')room.worldEvents=d.value!==0;
        return;
      }
      if(d.action==='events'){
        ok(host&&typeof d.enabled==='boolean','Só o anfitrião pode alterar os eventos.');
        room.worldEvents=d.enabled;
        if(d.enabled&&room.seteSettings?.interval===0)delete room.seteSettings.interval;
        return;
      }
      if(d.action==='map'){
        ok(host&&maps.some(m=>m.id===d.mapId),'Somente o anfitrião pode escolher um mapa disponível.');
        if(room.seteMap!==d.mapId){
          room.seteMap=d.mapId;delete room.questDraw;delete room.questChoice;
          if(room.quests)room.players.forEach(deal)
        }return;
      }
      if(d.action==='pick'){
        ok([0,1,2,3].includes(d.pawn)&&[2,4,7].includes(d.starter)&&[1,2].includes(d.home),'Escolha peão, criatura e santuário.');
        ok(!Object.entries(picks).some(([k,v])=>k!==id&&v.pawn===d.pawn),'Esse peão já tem dono.');
        if(room.quests)deal(player);
        picks[id]={pawn:d.pawn,starter:d.starter,home:d.home};return;
      }
      ok(d.action==='start'&&host&&room.players.length>=2&&room.players.length<=4&&room.players.every(q=>picks[q.id]),'Aguarde de 2 a 4 viajantes prontos.');
      ok(!room.quests||room.players.every(q=>room.questChoice?.[q.id]),'Aguarde as escolhas das missões secretas.');
      const stock=marketStock(shuffle);
      g=room.seven={rules,events:room.worldEvents!==false,mapId:board.id,seats:room.players.map(q=>({id:q.id,name:q.name,pawn:picks[q.id].pawn,home:picks[q.id].home,pos:picks[q.id].home,
        team:[creature(picks[q.id].starter)],gold:0,hp:rules.hearts,pe:0,credit:0,deck:shuffle(Object.keys(cards).filter(k=>k.startsWith('IN'))),
        discard:[],hand:[],played:[],delivered:[],item:null,pc:0,mv:0,prep:0,trail:0,tax:0,steps:0,waterBonus:0,potions:[],relics:[],lock:0})),
        goals:{},loot:{},pactAt:{},drops:{},turn:0,serial:0,log:[],stock,variety:true,offer:[],evolutions:0,encounters:0,
        wild:[1,2,3].map(n=>shuffle(wildIds.filter(i=>tier(i)===n))),spent:[[],[],[]],
        relicEdition:15,potionEdition:15,pot:[],rel:[],potUsed:Object.keys(cards).filter(k=>k.startsWith('P-')),relUsed:Object.keys(cards).filter(k=>k.startsWith('R-'))};
      if(rules.myths!=='deck'){
        // A separate pile keeps captured cards out of circulation and leaves
        // the regular tiers and the scouting potion in their original order.
        g.wild.push(g.wild[0].filter(id=>mythical.includes(id)));
        g.wild[0]=g.wild[0].filter(id=>!mythical.includes(id));
        g.spent.push([]);
      }
      initPrestige(g);
      const sites=shuffle([...returns]);
      for(let i=0;i<7;i++)g.goals[sites.pop()]=i;
      for(let slot=0;slot<5;slot++)replenish(g,slot);
      const jars=shuffle(pacts.map(x=>x[0]));
      for(const h of houses)if([camp,jar].includes(h.icon)){
        g.loot[h.id]=shuffle(h.icon===camp?[0,1,2,3,4,5]:[6,7,8,9,10,11]).slice(0,3);
        if(h.icon===jar)g.pactAt[h.id]=jars.pop();
      }
      if(room.quests)g.jarSites=Object.keys(g.pactAt).map(Number);
      let tied=g.seats.map((_,i)=>i);
      while(tied.length>1){
        const rolls=tied.map(()=>roll(12)),high=Math.max(...rolls);
        log(g,'D12 inicial · '+tied.map((j,i)=>g.seats[j].name+' '+rolls[i]).join(' · '));
        tied=tied.filter((_,i)=>rolls[i]===high);
      }
      for(const q of g.seats){
        if(sertao)q.flask=3;
        if(room.quests)q.mission={...room.questDraw[q.id].find(t=>t.key===room.questChoice[q.id]),count:0,sites:[]};
        if(q.mission?.id)setupStory(g,q,q.mission,{board,adj,log});
        discover(q,leader(q).id,'starter');
      }
      g.index=tied[0];room.phase='expedition';begin();return;
    }
    ok(g&&room.phase==='expedition'&&d.turn===g.turn,'Aguarde a atualização da mesa.');
    if(!g.relicEdition){
      const old=['R-03','R-17','R-37','R-40','R-45','R-47','R-49'];
      g.rel=shuffle([...g.rel,...Object.keys(cards).filter(k=>k.startsWith('R-')&&!old.includes(k))]);
      g.relicEdition=15;
    }
    if(!g.potionEdition){
      // Old rooms contained exactly three potion IDs. Leave their locations untouched.
      const added=Object.keys(cards).filter(k=>k.startsWith('P-')&&!['P-01','P-06','P-20'].includes(k));
      g.pot=shuffle([...g.pot,...added]);g.potionEdition=15;
    }
    const current=g.seats[g.index],seat=k=>g.seats.find(q=>q.id===k),p=seat(id);
    const before={pc:p.pc,mv:p.mv,discard:p.discard.length,recovered:p.recovered?.length||0,buy:g.offer[d.slot]};
    function emit(q,event,data){
      if(q?.story)return story(g,q,{at,board,adj,terrain,low,desert,maxHP,drawMarket,heal,draw,coins,rnd,log,ok,items,shuffle,grantLoot,arrival,closeShop,promote,finish,use,
        excavate,trial(n){startFight(null,q.pos,false,false,n);g.fight.trial=n;g.fight.fires=q.mission.fires?.length;g.fight.blessing=0;g.fight.blood=false;q.wildEncounters--},
        evolve(i,paid){evolveStory(i,paid)}
      },event,data)
    }
    function after(){
      if(p.story&&p===g.seats[g.index]&&!['ascend','end','rest'].includes(d.action))emit(p,'after',{action:d.action,choice:d.choice,slot:d.slot,card:d.card,
        pc:p.pc>before.pc,mv:p.mv>before.mv,discard:p.discard.length>before.discard&&d.action!=='buy',
        recovered:(p.recovered?.length||0)>before.recovered,jar:d.action==='open'&&at[d.to].icon===jar?d.to:null,
        interact:['open','shop','evolve','deliver','take','lake','dig','refill','city'].includes(d.action),
        buy:d.action==='buy'&&!isAltar(before.buy)&&!isEncounter(before.buy)?before.buy:null})
    }
    function consume(q,k){
      const i=q.potions.indexOf(k);ok(i>=0,'Poção indisponível.');
      g.potUsed.push(q.potions.splice(i,1)[0]);
      if(q===current&&q.markedPotion===k){coins(q,1);delete q.markedPotion}
      if(g.fight){if(once(q,54))q.prep=Math.min(3,q.prep+1)}
      else if(q===current&&once(q,51))q.mv++;
    }
    function coins(q,n){if(!has(q,'RJ-06'))q.gold+=n;}
    function refill(q,more={}){
      if(q.deck.length||!q.discard.length)return false;
      q.deck=shuffle(q.discard.splice(0));q.recent=[];
      if(!once(q,25))return false;
      const prompt={kind:'relicPeek',n:25,...more};
      if(g.fight||q.decision)(q.nextDecisions??=[]).unshift(prompt);
      else q.decision=prompt;
      return true;
    }
    function draw(q,n,ctx={start:q.hand.length,count:n}){
      for(let j=0;j<n;j++){
        if(refill(q,{draw:n-j,context:ctx}))return;
        const k=q.deck.pop();if(!k)break;
        q.hand.push(k);
      }
      const added=q.hand.slice(ctx.start);
      if(!ctx.opening&&added.length>=2&&once(q,30)&&added.some(penalty))q.pc++;
      if(ctx.malote&&added.some(penalty))q.mv+=1+Number(living(q,68));
    }
    function move(n){
      if(n>0&&leader(p).id===52&&terrain(at[p.pos])==='sombra')heal(p,leader(p),n);
      p.mv-=n;
    }
    function drop(k){(p.recent??=[]).push(p.discard.length);p.discard.push(k)}
    function inspect(kind,n,remaining=0){
      if(refill(p,{inspect:[kind,n,remaining]}))return;
      if(p.deck.length){
        const choices=p.deck.splice(-n).reverse();
        p.decision={kind,choices,remaining,three:n===3,ticket:choices.length>=2&&once(p,29)};
      }
    }
    function provision(unit,points){
      const targets=p.team.map((t,i)=>t.id!==unit&&t.hp&&t.hp<maxHP(p,t)?i:-1).filter(i=>i>=0);
      if(targets.length&&points>0)p.decision={kind:'heal',targets,points,unit};
      else if(unit===55&&living(p,77)&&!p.skills.pro77){p.skills.pro77=true;provision(77,2)}
    }
    function runOffers(choice){
      offers(g,p,{hasRelic:()=>g.rel.length+g.relUsed.length>0,grantRelic(){
        const [key]=drawMarket('rel',1);
        if(key){p.relics.push(key);log(g,p.name+' recebeu '+cards[key][0]+'.')}
      },move,draw:actionDraw,coins,drop,refill,discardCost,heal:(q,t,n)=>{const hp=t.hp;heal(q,t,n);if(t!==leader(q)&&t.hp>hp&&once(q,21))heal(q,leader(q),1)},maxHP,shuffle,ok,where:at[p.pos].icon,terrain:terrain(at[p.pos]),log:text=>log(g,text),other:d.other,target:d.target},choice);
      if(!p.queue)delete p.potionSource;
    }
    function decide(i){
      const m=p.decision;
      ok(Number.isInteger(i)&&i>=0&&i<menu(p)[1].length,'Escolha inválida.');
      if(m.kind==='offer'){runOffers(i);return}
      if(m.kind==='resume'){
        if(i===0){
          const plan=remainingTrip(g,p,m.route);
          ok(plan&&p.mv>=plan.needed,'Essa rota não está mais disponível.');
          delete p.decision;travel(m.route);
        }else delete p.decision;
        return;
      }
      delete p.decision;
      switch(m.kind){
        case 'figa':if(i)p.pc+=2;else{p.mv++;coins(p,1)}break;
        case 'brooch':if(i){p.mv+=2;p.effects.noBuy=true;p.effects.brooch=true}break;
        case 'coffer':p.effects.coffer=true;if(i){spendGold(p,1);p.nextCredit=2}finish(m.save);break;
        case 'buriti':p.effects.buriti=true;p.nextPotion=p.potions[i];finish(m.save);break;
        case 'relicPeek':
          if(i){p.deck.unshift(p.deck.pop());p.bottom=true}
          if(m.draw){
            const start=p.hand.length;
            draw(p,m.draw,m.context);
            const drop=p.treasures?.find(x=>x.serial===m.context?.treasure);
            if(drop)drop.actions.push(...p.hand.slice(start));
          }
          if(m.inspect){inspect(...m.inspect);if(m.start!=null)Object.assign(p.decision,{malote:m.malote,start:m.start})}
          if(m.encounter)startFight();
          if(m.tail){if(g.fight)g.fight.tail=m.tail;else suggestRoute(m.tail,false)}
          break;
        case 'breath':
          if(!i){consume(p,'P-05');heal(p,leader(p),2+Number(once(p,19)))}
          nextTurn();break;
        case 'herbs':heal(p,p.team[m.targets[i]],1);finish();break;
        case 'balm':
          if(i===m.targets.length)balm(0);
          else{
            const t=m.targets[i];(p.effects.balmTargets??=[]).push(t);
            heal(p,p.team[t],1);balm(m.points-1);
          }break;
        case 'learn':if(!i){p.prep--;heal(p,p.team[m.target],2)}break;
        case 'shell':
          if(!i){(leader(p).b??={}).shell=true;p.skills.shell=true}
          if(at[p.pos].icon===battle)startFight();
          if(m.tail){
            if(g.fight)g.fight.tail=m.tail;
            else if(stopAction(g,p,p.pos))p.waypoint=m.tail;
            else suggestRoute(m.tail,false);
          }
          break;
        case 'bottom':
          if(i)[p.hand[i-1],p.deck[0]]=[p.deck[0],p.hand[i-1]];
          break;
        case 'market':
          p.shop[m.i]=m.choices.splice(i,1)[0];g[m.pile].unshift(...m.choices);break;
        case 'scout':
          if(i){move(1);(p.effects.seenWild??=[]).push(...g.wild[m.pile].slice(-2));p.decision={kind:'order',pile:m.pile,wild:g.wild[m.pile].slice(-2).reverse(),text:g.wild[m.pile].slice(-2).reverse().map(v=>C[v].name).join(' → ')}}
          break;
        case 'order':{
          const pile=g.wild[m.pile];if(i)pile.push(...pile.splice(-2).reverse());break;
        }
        case 'heal':{
          const t=p.team[m.targets[i]],amount=m.unit===55?2:1;
          heal(p,t,amount);provision(m.unit,m.points-amount);break;
        }
        case 'swap':
          if(!i){if(m.unit===94)move(1);inspect('wind',m.unit===57?3:2)}
          break;
        case 'top':if(m.ticket)p.mv++;p.deck.push(m.choices.splice(i,1)[0]);p.deck.unshift(...m.choices);p.bottom=true;break;
        case 'wind':case 'leap':{
          const k=m.choices.splice(i,1)[0];p.hand.push(k);
          if(m.choices.length===2)p.decision={kind:'top',choices:m.choices,ticket:m.ticket};
          else if(m.choices.length){
            if(m.kind==='wind'&&m.three)p.deck.push(...m.choices);
            else{p.deck.unshift(...m.choices);p.bottom=true;if(m.ticket)p.mv++}
          }
          if(m.kind==='leap'){
            draw(p,m.remaining,{start:m.start??p.hand.length-1,malote:m.malote});
          }
          break;
        }
      }
    }
    function actionDraw(n,malote=false){
      const start=p.hand.length;
      if(leader(p).id===25&&!p.skills.leap&&(p.deck.length||p.discard.length)){
        p.skills.leap=true;inspect('leap',2,n-1);Object.assign(p.decision,{malote,start});
      }else{
        draw(p,n,{start,malote});
      }
    }
    function arrival(pos,avoid=false){
      p.pos=pos;p.effects.arrivedLoaded=p.item!=null;
      if(terrain(at[pos])==='sombra'&&once(p,4))queuePeek(p,4);
      if(at[pos].icon==='santuario'&&p.item==null&&once(p,56)&&p.effects.routes>=2)p.pe++;
      if(p.buried?.pos===pos&&p.buried.turn<g.turn){p.hand.push(p.buried.card);delete p.buried}
      p.moon=terrain(at[pos])==='sombra'&&leader(p).id===54;
      if(at[pos].icon===battle&&!avoid){
        if(p.decision?.kind==='relicPeek')p.decision.encounter=true;
        else if(!p.decision)startFight();
      }
    }

    function grantLoot(n,site=p.pos,origin='mission'){
      const before={gold:p.gold,health:p.team.map(u=>u.hp),hand:p.hand.length};
      const qty=[2,1,2,1,2,1,6,3,4,5,3,2][n];
      switch(n%6){
        case 0:coins(p,qty);break;
        case 1:p.pe+=qty;break;
        case 2:p.mv+=qty;if(n===8)p.free=true;break;
        case 3:p.pc+=qty;break;
        case 4:p.team.forEach(u=>heal(p,u,qty));break;
        case 5:draw(p,qty,{start:p.hand.length,count:qty,treasure:g.serial+1});break;
      }
      // Record only resolved draws, never the remaining pile or its order.
      const drop={n,site,origin,turn:g.turn,serial:g.serial+1};
      if(n%6===0)drop.gold=p.gold-before.gold;
      if(n%6===4)drop.healing=p.team.map((u,i)=>({id:u.id,hp:u.hp-before.health[i]}));
      if(n%6===5)drop.actions=p.hand.slice(before.hand);
      if(origin==='open'&&p.pendingPact)drop.pact=p.pendingPact;
      (p.treasures??=[]).unshift(drop);
      p.treasures.length=Math.min(10,p.treasures.length);
      return qty;
    }
    function begin(){
      const q=g.seats[g.index];g.turn++;
      if((g.turn-1)%g.seats.length===0)returnEncantos(g,returns,rnd,log);
      if(g.events&&(g.turn-1)%g.seats.length===0){
        g.world=nextEvent(g,roundOf(g),shuffle);
        for(const traveler of g.seats)traveler.weather=g.world?.id;
        if(g.world)log(g,'Rodada '+roundOf(g)+' · '+g.world.name+' · '+g.world.rule);
      }
      if(lake&&(g.turn-1)%g.seats.length===0){
        g.searched=[];
        log(g,lowWater(g.turn,g.seats.length)?'Vazante · passagens abertas e margens para explorar.':'Cheia · canoas disponíveis nos quatro portos.');
      }
      if(lake){
        const cycle=g.naia?.cycle;
        awaken(g);
        if(g.naia?.cycle!==cycle)log(g,'Naiá despertou. As águas agora pertencem à Lua.');
        if(!g.naia?.winner&&cycle+3===roundOf(g)&&(g.turn-1)%g.seats.length===0)log(g,'Naiá adormeceu por quatro rodadas.');
      }
      for(const player of g.seats)player.relTurn={};
      q.nextDecisions=[];
      delete q.safeFrom;
      if(forest&&q.restoring&&!q.hp)q.rebirth=true;
      q.markedPotion=q.nextPotion;delete q.nextPotion;
      if(q.restoring){q.restoring=false;if(!q.hp)q.hp=rules.hearts;for(const u of q.team){u.hp=maxHP(q,u);delete u.b}}
      Object.assign(q,{effects:{},spentGold:0,bought:0,attempts:0,jarOpened:false,wildWins:0,healed:0,recovered:[],skills:{},recent:[],evolved:false,gallery:0,shortcut:null,moon:false,pc:q.relics.includes('RJ-06')?4:0,mv:has(q,'RJ-01')?3:0,prep:0,waterBonus:2,used:false,steps:0,wet:0,
        tax:0,trail:0,changed:false,won:false,free:false,grab:false,unlocked:false,capture:0,forest:0,river:0,paid:false,bottom:false,
        chased:false,tapped:[],visited:[],duels:[],shop:null,def:0,peek:false});
      if(sertao){
        const clock=sertaoClock(roundOf(g));
        if((g.turn-1)%g.seats.length===0){
          if(clock.phase===4){
            g.city=Number(Object.keys(board.dunes)[rnd(6)]);delete g.cityWon;
            log(g,'A Cidade Soterrada surgiu nas Dunas do '+board.dunes[g.city]+'.');
          }
          if(clock.rain){delete g.city;delete g.cityWon}
          log(g,(clock.night?'Anoiteceu · seis caminhos das almas abertos':'Amanheceu · '+clock.season)+(clock.rain?' · chuva encheu todos os cantis':''));
        }
        q.flask=clock.rain?4:Math.max(0,q.flask-clock.loss);
        if(!q.flask&&!clock.night&&q.weather!=='couro'&&!['garoa','umbuzeiro'].includes(q.weather))log(g,q.name+' está sem água. Primeiro trecho +1 passo.');
      }
      if(lake&&q.tear&&terrain(at[q.pos])==='agua'){
        for(const u of q.team)if(u.hp&&u.hp<maxHP(q,u))u.hp++;
      }
      if(g.world)openingEvent(q,g.world.id,{heal,coins,night:sertao&&sertaoClock(roundOf(g)).night,port:lake&&!!docks[q.pos],wet:terrain(at[q.pos])==='agua',
        water:C[leader(q).id].el==='Água',sanctuary:at[q.pos].icon==='santuario',low:lowWater(g.turn,g.seats.length)});
      if(q.nextCredit){q.pc+=q.nextCredit;delete q.nextCredit}
      if(q.item!=null&&owns(q,60))q.nextDecisions.push({kind:'brooch'});
      if(q.item===4)q.pe++;
      if(q.relics.includes('RJ-04'))q.pe+=2;
      if(q.item===1)q.expiry--;
      if(q.saved){q.hand.push(q.saved);delete q.saved}
      q.mv+=rules.steps;
      if(q.banked){
        q.pc+=q.banked.pc;q.mv+=q.banked.mv;
        log(g,q.name+' · bônus de defesa recebido: +'+q.banked.pc+' Compra e +'+q.banked.mv+' movimento.');
        delete q.banked;
      }
      q.mv+=(q.nextMove||0)+Number(leader(q).id===40&&terrain(at[q.pos])==='mata-fechada');q.nextMove=0;
      if(q.story){
        if((g.turn-1)%g.seats.length===0)for(const t of g.seats){
          const fires=t.mission?.fires;
          if(!fires?.length||fires.length>=4||g.turn===1)continue;
          const options=fires.flatMap(h=>adj(t,h)).filter(r=>!r.locked&&at[r.to].icon==='casa-neutra'&&!fires.includes(r.to)&&!g.seats.some(z=>z.pos===r.to));
          if(options.length)fires.push(options[rnd(options.length)].to)
        }
        q.mv=Math.max(0,q.mv-(q.story.slow||0));q.story.slow=0;q.story.sanctuary=0;
      }
      const opening=5-(q.story?.less||0)+Number(q.weather==='via')+(q.nest||0)+2*q.relics.includes('RJ-09')-2*Number(has(q,'RJ-01')&&q.story?.clean!=='RJ-01')-Number(!!q.minus)+2*Number(leader(q).id===46);
      draw(q,opening+Number(owns(q,28)&&opening<=3),{opening:true});q.minus=false;q.nest=0;
      if(q.story){q.story.less=0;emit(q,'open')}
      log(g,'Turno '+g.turn+' · '+q.name+(rules.steps?' · +'+rules.steps+(rules.steps===1?' passo':' passos')+' por turno':''));
    }
    function returnItem(q){
      const free=returns.filter(v=>g.goals[v]==null&&!g.lost?.some(x=>x.sites.includes(v)));
      const owner=g.seats.find(t=>living(t,63)&&!t.skills?.candle);
      if(!owner&&q.potions.includes('P-30')){
        const death=!q.hp;
        if(death)q.potions.splice(q.potions.indexOf('P-30'),1);
        (g.lost??=[]).push({who:q.id,item:q.item,sites:[],candle:true,drop:death?q.pos:null});
        setItem(q,null);return;
      }
      const v=free[rnd(free.length)];
      if(owner){
        (owner.skills??={}).candle=true;
        (g.lost??=[]).push({who:owner.id,item:q.item,sites:[v,free[rnd(free.length)]]});
        setItem(q,null);return;
      }
      g.goals[v]=q.item;
      log(g,items[q.item][0]+' voltou ao ponto '+(returns.indexOf(v)+1)+'.');setItem(q,null);
    }
    function closeShop(q){
      for(const k of q.shop??[])g[k.startsWith('P')?'potUsed':'relUsed'].push(k);
      q.shop=null;delete q.visit;
    }
    function balm(points){
      const targets=p.team.flatMap((u,i)=>u.hp&&u.hp<maxHP(p,u)?[i]:[]);
      if(points&&targets.length)p.decision={kind:'balm',points,targets};
      else{
        const eligible=targets.filter(i=>p.effects.balmTargets?.includes(i));
        if(eligible.length&&once(p,19))p.decision={kind:'herbs',targets:eligible};
        else finish();
      }
    }
    function finish(save=true){
      if(!current.restoring){
        if(owns(current,42)&&current.gold>=5&&!current.effects.boughtItem&&!current.effects.coffer){
          current.decision={kind:'coffer',save};return;
        }
        if(owns(current,52)&&current.potions.length>=2&&!current.effects.buriti){
          current.decision={kind:'buriti',save};return;
        }
        if(owns(current,6)&&at[current.pos].icon==='casa-neutra'&&current.effects.routes>=2&&!current.effects.reversed)
          current.nextMove=(current.nextMove||0)+1;
      }
      if(!current.restoring)emit(current,'end');
      closeShop(current);
      const u=leader(current),h=at[current.pos];
      if(!current.restoring){
        if([49,92].includes(u.id)&&terrain(h)==='agua')heal(current,u,1);
        if(terrain(h)==='sombra')current.nextMove=(current.nextMove||0)+(u.id===63?2:u.id===67&&current.mv&&save?1:0);
        if(u.id===48&&h.icon==='descanso')current.nest=1;
      }
      for(const t of current.team)if(t.b)delete t.b.shell;
      current.discard.push(...current.played,...current.hand);current.played=[];current.hand=[];

      for(const u of current.team)delete u.ward;current.effects={};current.def=0;current.capture=0;
      current.mv=current.pc=current.prep=current.trail=current.tax=0;
      current.lock=Math.max(0,current.lock-1);
      current.minus=current.item===6&&!current.wet;
      if(current.item===1 && current.expiry<=0)returnItem(current);
      if(has(current,'RJ-03'))current.team.forEach(u=>heal(current,u,3));
      if(current.item===2&&!current.restoring){
        if(equipped(current,17)&&current.story.used.shell!==roundOf(g))current.story.used.shell=roundOf(g);
        else leader(current).hp=Math.max(0,leader(current).hp-2);
        if(!leader(current).hp){lose(current);recover(current);}
        else if(current.potions.includes('P-05')){current.decision={kind:'breath'};return}
      }
      if(g.losses?.length){g.advanceAfterLoss=true;return}
      nextTurn();
    }
    function nextTurn(){
      delete current.rebirth;
      if(rules.roundLimit&&g.turn>=rules.roundLimit*g.seats.length){
        room.phase='finished';
        return;
      }
      g.index=(g.index+1)%g.seats.length;begin();
    }
    function lose(q){
      emit(q,'loss',{enemy:g.fight?.b?seat(g.fight.a===q.id?g.fight.b:g.fight.a):null});
      q.hp=Math.max(0,q.hp-1);
      log(g,q.name+' perdeu um coração.');
      if(q.hp && alive(q))promote(q,q.team.findIndex(u=>u.hp));
      else q.restoring=true;
    }
    function wildPenalty(q){
      points(g,q,'wildDeath');
      if(q.item!=null)points(g,q,'loaded');
    }
    function recover(q){
      if(!q.restoring)return;
      if(!q.hp){
        if(q.item!=null)returnItem(q);
        if(q.potions.length)(g.drops[q.pos]??=[]).push(...q.potions.splice(0));
        q.credit=0;q.pe=Math.ceil(q.pe/2);
        if(q.team.length>1)(g.losses??=[]).push(q.id);
      }
      if(q.item==null)q.pos=q.home;
    }
    function use(k){
      const hand=p.hand,card=cards[k],m=leader(p),where=at[p.pos].icon;
      const i=hand.indexOf(k);ok(i>=0,'Essa carta não está na mão.');
      const other=d.other==null?-1:hand.findIndex((c,j)=>c===d.other&&j!==i);
      ok(d.other==null||other>=0&&other!==i,'Escolha outra carta da mão.');
      const target=p.team[d.target??0];
      if(k==='OF-31')ok(Number.isInteger(d.target??0)&&target?.hp,'Escolha uma criatura de pé.');
      if(k==='IN-10')ok(['pc','mv'].includes(d.choice)||d.choice==='both'&&m.id===32&&!p.skills.double,'Escolha um recurso.');
      if(k==='IN-02'&&d.swap!=null)ok(Number.isInteger(d.swap)&&g.offer[d.swap]&&g.stock.length,'Oferta indisponível.');
      p.resolving=k;p.played.push(k);hand.splice(i,1);
      log(g,p.name+' jogou '+card[0]+'.');
      if(k.startsWith('OF-')||k.startsWith('AC-')){p.queue=[[k.startsWith('AC-')?'forest':'start',k]];runOffers();return}
      let extra=0;
      if(k==='IN-07')p.trail++;
      if(k==='IN-08')p.tax++;
      if(k==='IN-01')extra=2;
      if(k==='IN-02'){
        extra=1;
        if(d.swap!=null){const old=replenish(g,d.swap,true);if(once(p,39)&&cards[g.offer[d.swap]][1]>cards[old][1])p.pc++;}
      }
      if(['IN-03','IN-04','IN-05','IN-06'].includes(k))p.pc+=['IN-03','IN-04'].includes(k)?2:1;
      if(k==='IN-04'&&p.deck.length)p.peek=true;
      if(k==='IN-05'&&d.other){hand.splice(hand.indexOf(d.other),1);drop(d.other);discardCost(p,d.other,k);p.paid=true;actionDraw(1)}
      if(k==='IN-06'&&p.steps)p.pc++;
      if(k==='IN-09')p.pe++;
      if(k==='IN-10'){if(d.choice!=='pc')extra=1;if(d.choice!=='mv')p.pc++;if(d.choice==='both')p.skills.double=true;}
      if(extra)p.mv+=extra+Number(living(p,68));
    }
    function spend(n){
      if(p.story&&['open','shop','evolve','deliver','take','lake','dig','refill','city','rest','guardian'].includes(d.action)){
        for(const key of ['sanctuary','portCredit','house']){
          if(key==='sanctuary'&&at[p.pos].icon!=='santuario'||key==='portCredit'&&(!lake||!docks[p.pos]))continue;
          const v=Math.min(n,p.story[key]||0);n-=v;if(v)p.story[key]-=v
        }
      }
      ok(p.pc>=n,'Falta Poder de Compra. Jogue uma carta ou volte no próximo turno.');p.pc-=n;}
    function startFight(other,target=p.pos,guardian=false,city=false,invited){
      const f=g.fight={target,a:id,b:other?.id,moves:{},flees:{},n:1,step:'fight',who:id,marked:{},rev:{},fixed:{},mirror:{},hurt:false};
      if(invited!=null){
        f.invited=true;f.wild=creature(invited);
        f.blessing=Math.max(0,2-(p.wildEncounters??0));
        f.blood=p.weather==='sangue'&&!f.blessing;
        p.wildEncounters=(p.wildEncounters??0)+1;
        if(invited<98)discover(p,invited,'met');prepare(f);return;
      }
      if(city){
        f.wild={id:OX,hp:C[OX].stats[1]};f.city=true;prepare(f);return;
      }
      if(guardian){
        f.guardian={eclipse:g.naia.eclipse,low,exchanges:g.naia.exchanges};
        discover(p,NAIA,'met');f.wild={id:NAIA,hp:g.naia.hp};prepare(f);return;
      }
      if(other){
        ok(!p.story?.turn.peace,'Você prometeu evitar duelos.');emit(p,'duel');
        if(equipped(other,27)&&other.item==null){other.prep=Math.min(3,other.prep+1);f.antler=true}
        if(other.item===1){f.step='refuse';f.who=other.id;}
        log(g,p.name+' desafiou '+other.name+'.');
      }else if(p.item===1)f.step='refuse';
      if(f.step!=='refuse')prepare(f);
    }
    function prepare(f){
      for(const k of [f.a,f.b])if(k){
        const q=seat(k);
        if(leader(q).id===56&&!q.skills?.wall&&!(f.asked??=[]).includes(k)){
          f.asked.push(k);f.step='wall';f.who=k;return;
        }
      }
      f.who=f.a;
      if(f.b||f.guardian||f.city||f.invited){bindOffers(f);f.step='fight'}else wildDraw(f);
    }
    function bindOffers(f){
      f.persist=once(current,23);
      if(f.b){
        const foe=seat(f.b);
        f.pacifier=once(foe,18)&&foe.item!=null;
        f.relicPower=once(current,14)&&current.item!=null&&current.pos===foe.pos&&current.effects.arrivedLoaded;
      }else f.relicPower=once(current,43)&&current.effects.seenWild?.includes(f.wild.id);
      f.offers={};
      const effects=current.effects||{};
      for(const key of ['shield','spark','recoil','watch','power','lastGuard',f.b?'straw':'wildPower']){
        if(effects[key]){f.offers[key]=effects[key];delete effects[key]}
      }
    }
    function wildPile(id){
      return rules.myths!=='deck'&&mythical.includes(id)?3:tier(id)-1;
    }
    function wildDraw(f,choice){
      f.blessing??=Math.max(0,2-(current.wildEncounters??0));
      if(!f.blessing&&choice==null&&rules.myths!=='deck'&&rules.myths>0){
        f.mythDraw=!!(g.wild[3].length||g.spent[3].length)&&rnd(100)<rules.myths;
      }
      if(rules.myths==='deck'&&!f.blessing&&!f.scouted&&current.weather==='mito'&&!current.skills.ancestral){
        current.skills.ancestral=true;
        const base=g.wild[0];
        if(!base.length)base.push(...shuffle(g.spent[0].splice(0)));
        const index=base.findLastIndex(k=>mythical.includes(k));
        if(index>=0){base.push(...base.splice(index,1));choice=1}
      }
      f.blood=current.weather==='sangue'&&!f.blessing;
      const max=f.blessing?1:g.evolutions>=4?3:g.evolutions?2:1;
      let t=f.mythDraw?1:choice??(max===1?1:roll(4));
      while(t===3&&max===2)t=roll(4);
      if(t===4){f.step='tier';return;}
      const order=[f.mythDraw?3:t-1,...Array.from({length:max},(_,i)=>i)];
      for(const k of order){
        const pile=g.wild[k];
        if(!pile.length)pile.push(...shuffle(g.spent[k].splice(0)));
        if(f.blessing&&!pile.some(gentle)){
          const eligible=g.spent[k].filter(gentle);
          g.spent[k]=g.spent[k].filter(id=>!gentle(id));
          pile.push(...shuffle(eligible));
        }
        if(current.mission?.id===6&&current.mission.count===1&&!k){
          const j=pile.findIndex(i=>C[i].el==='Fogo')
          if(j>=0){const [v]=pile.splice(j,1);shuffle(pile);pile.push(v);f.blessing=0}
        }
        if(current.mission?.id===5&&current.mission.count===1&&pile.length&&!f.iara){
          f.iara=true;f.pile=k;f.fog=pile.slice(-3).reverse();f.step='arrange';return
        }
        const [slot]=encounterSlots(pile,f.blessing);
        if(slot==null)continue;
        if(!f.scouted&&current.potions.includes('P-21')){f.step='scout';f.pile=k;return}
        f.wild=creature(pile.splice(slot,1)[0]);discover(current,f.wild.id,'met');
        current.wildEncounters=(current.wildEncounters??0)+1;
        bindOffers(f);f.step='fight';
        log(g,'Encontro · '+C[f.wild.id].name+' · '+(k===3?'mítica':'forma '+(k+1)));return;
      }
      delete g.fight;log(g,'Não há selvagens disponíveis.');
    }
    function endFight(f){
      for(const t of [seat(f.a),seat(f.b)].filter(v=>v?.story)){
        t.story.turn.evade=false;
        if(f.b)t.story.power=0;
        if(f.n>1)delete t.story.rhythm;
        const u=t.team.find(u=>u.b?.bleed||u.b?.root)
        if(u&&equipped(t,33)&&leader(t).hp&&t.story.used.ash!==roundOf(g)){delete u.b.bleed;delete u.b.root;t.story.used.ash=roundOf(g)}
      }
      if(f.wild&&!f.guardian&&!f.city){

        if(f.defeated){
          const e=current.effects??{};
          const matches=(e.tracks||[]).filter(k=>k===f.wild.id).length;
          const bonus=matches+(e.capybara||0);
          if(bonus){current.pe+=bonus;coins(current,2*(e.capybara||0));log(g,'Rastreamento · +'+bonus+' evolução')}
          delete e.capybara;e.tracks=e.tracks?.filter(k=>k!==f.wild.id);
        }
        if(!f.invited&&!f.caught)g.spent[wildPile(f.wild.id)].push(f.wild.id);
        if(++g.encounters%10===0)g.wild.forEach((a,i)=>{a.push(...g.spent[i].splice(0));shuffle(a);});
      }
      for(const q of g.seats.filter(q=>[f.a,f.b].includes(q.id)))for(const u of q.team){
        const lingering=u.b?.bleed,shell=u.b?.shell;
        delete u.b;if(lingering||shell)u.b={...(lingering?{bleed:1}:{}),...(shell?{shell:true}:{})};
      }
      delete g.fight;
      for(const k of [f.a,f.b])if(k&&seat(k).restoring)recover(seat(k));
      if(current.restoring)finish();
      else if(f.tail){
        if(f.b){
          if(current.pos===f.routeOrigin)current.waypoint=f.tail;
          else log(g,'O duelo mudou sua posição. Escolha uma nova rota.');
        }else if(f.defeated){
          if(stopAction(g,current,current.pos))current.waypoint=f.tail;
          else suggestRoute(f.tail,true);
        }
      }
    }
    function duelResources(q,pc,mv){
      const target=q===current?q:(q.banked??={pc:0,mv:0});
      target.pc+=pc;target.mv+=mv;
      log(g,q.name+' · +'+pc+' Compra'+(mv?' e +'+mv+' movimento':'')+(q===current?' agora.':' no próximo turno.'));
    }
    function drawMarket(key,count){
      const result=[];
      while(result.length<count){
        if(!g[key].length)g[key]=shuffle(g[key+'Used'].splice(0));
        if(!g[key].length)break;
        result.push(g[key].pop());
      }
      return result;
    }
    function resultFight(f){
      if(f.b)duelTitle(g,seat(f.loser===f.a?f.b:f.a),seat(f.loser));
      if(forest&&f.b){
        const lost=seat(f.loser),winner=seat(f.loser===f.a?f.b:f.a);
        (lost.safeFrom??=[]).push(winner.id);
        duelResources(winner,2,1);
        const bonus=bounty(g,winner,lost);
        if(!bonus.taken&&lost.delivered.length){
          (winner.bountyRound??={})[lost.id]=roundOf(g);
          coins(winner,bonus.gold);winner.pe+=bonus.pe;
          log(g,winner.name+' · recompensa por entregas de '+lost.name+': +'+bonus.gold+' ouro e +'+bonus.pe+' evolução.');
        }
        if(!lost.hp){
          winner.pe+=2;log(g,winner.name+' · último coração, +2 evolução.');
          if(lost.relics.length){
            f.prizes=[...lost.relics];f.step='trophy';f.who=winner.id;return;
          }
        }
      }
      offerSteal(f);
    }
    function offerSteal(f){
      const other=seat(f.b);
      if(other && f.loser===other.id && other.item!=null && current.item==null && current.pc && current.pos===other.pos && alive(current)){
        f.step='steal';f.who=current.id;return;
      }
      endFight(f);
    }
    // Only resolved rolls are public. Keep the last exchange even after endFight.
    function exchange(f,a,b){
      return g.exchange={blessing:f.blessing,id:g.serial+1,n:f.n,house:f.target??a.pos,units:[a,b].map(q=>({id:leader(q).id,hp:leader(q).hp,name:q.name})),rolls:[]};
    }
    function resolve(f){
      const a=seat(f.a),other=seat(f.b),where=at[f.target??a.pos];
      const result=battleRound(f,a,other??{id:'wild',name:C[f.wild.id].name,team:[f.wild],relics:[]},f.guardian?'agua':terrain(where),g.serial,roll);
      if(!result)return;
      const moves=f.moves;
      g.potUsed.push(...result.used);
      Object.assign(a,result.a);
      if(other)Object.assign(other,result.b);
      g.fight=f=result.f;if(!other)f.wild=result.b.team[0];
      g.exchange={...result.event,blood:f.blood,guardian:f.guardian,blessing:f.blessing,house:where.id};log(g,f.last);
      for(const [i,t] of [a,other].entries())if(t)emit(t,'round',{f,v:g.exchange,i,enemy:i?a:other,a:moves[t.id],prev:g.exchange.n>1?t.story?.turn.previous:null});
      if(f.guardian){
        const n=g.naia;
        n.hp=f.wild.hp;n.eclipse=f.guardian.eclipse;n.exchanges=f.guardian.exchanges;
        n.damage[a.id]=(n.damage[a.id]||0)+(result.event.guardianDamage||0);
        if(!n.hp){
          emit(a,'win',{f});n.winner=a.id;discover(a,NAIA,'won');
          a.tear=true;coins(a,5);a.pe+=3;a.pc+=3;
          n.helpers=g.seats.filter(q=>q!==a&&n.damage[q.id]>=5).map(q=>{
            discover(q,NAIA,'assisted');coins(q,2);q.pe++;return q.id;
          });
          log(g,a.name+' venceu Naiá e recebeu a Lágrima de Naiá.');
          if(!leader(a).hp){lose(a);if(!a.hp)wildPenalty(a)}
          endFight(f);return;
        }
      }
      if(result.event.escape!=null){
        if(forest&&other)duelResources(result.event.escape===0?other:a,1,0);
        endFight(f);return
      }
      const fallen=[a,other].filter(q=>q&&(!leader(q).hp||!q.hp));
      if(f.persist&&f.n===2&&!fallen.length&&(!f.wild||f.wild.hp)&&leader(a).hp===1){heal(a,leader(a),1);f.persist=false;result.event.after[0]=leader(a).hp}
      if(!fallen.length&&(!f.wild||f.wild.hp)){
        if(f.second){f.step='double';f.who=f.a;}
        return;
      }
      if(other&&fallen.length===1&&!leader(fallen[0]).hp){
        const victor=fallen[0]===a?other:a;
        points(g,victor,'duel',null,fallen[0]);
        victor.duelWins=(victor.duelWins||0)+1;
        if(!g.highlight?.boss)g.highlight={id:victor.id,foe:fallen[0].id,form:leader(victor).id,turn:g.turn};
        stepQuest(victor,'duel');emit(victor,'win',{enemy:fallen[0],f});
        if(forest&&!has(victor,'RJ-06')){coins(victor,1);log(g,victor.name+' · criatura derrotada, +1 ouro.')}
      }
      for(const q of fallen){
        if(!q.hp)q.restoring=true;else lose(q);
        if(!q.hp&&g.prestige){
          const foe=q===a?other:a;
          points(g,q,other?'death':'wildDeath');
          if(q.item!=null)points(g,q,'loaded');
          if(other&&fallen.length===1){
            points(g,foe,'kill',null,q);
            const scores=g.prestige.players;
            const top=scores.filter(v=>v.total>0&&v.total===Math.max(...scores.map(u=>u.total)));
            if(top.length===1&&top[0].id===q.id)points(g,foe,'leader',null,q)
          }
        }
      }
      if(fallen.length>1||fallen.length&&f.wild&&!f.wild.hp){endFight(f);return}
      const lost=fallen[0],win=lost===a?other:a;
      if(win===a&&!a.won){a.won=true;a.mv+=2;a.credit=Math.min(5,a.credit+3);log(g,'Primeira vitória · +2 passos e +3 créditos.')}
      if(!lost){
        emit(a,'win',{f});if(f.trial){endFight(f);return}
        if(f.city){
          points(g,a,'boss');a.oxWin=true;g.highlight={id:a.id,form:OX,turn:g.turn,boss:true};
          a.bell=true;g.cityWon=a.name;
          log(g,a.name+' venceu o Boi do Areal e ganhou o Sino do Areal. Escavações gratuitas!');
          endFight(f);return;
        }
        const text=C[f.wild.id].reward;
        const num=re=>Number(text.match(re)?.[1]??0);
        const gold=num(/(\d+) moeda/i),pe=num(/(\d+) ponto[s]? de evolu/i),mv=num(/(\d+) (?:de )?movimento/i),pc=num(/(\d+) (?:de )?poder de compra/i);
        coins(a,gold);a.mv+=mv;a.pc+=pc;a.pe+=pe;a.prep=Math.min(3,a.prep+num(/(\d+) de preparo/i));draw(a,num(/compre (\d+) carta/i));
        log(g,'Recompensa · '+gold+' ouro · '+pe+' evolução · '+mv+' passos · '+pc+' compra');
        if(a.weather==='cacada'&&!a.wildWins){a.pe++;log(g,'Caçada de Anhangá · +1 evolução')}
        discover(a,f.wild.id,'won');f.defeated=true;a.wildWins=(a.wildWins||0)+1;
        const hunt=a.effects?.hunt||0;delete a.effects?.hunt;
        if(hunt){a.pe+=hunt;log(g,'Fôlego da Caçada · +'+hunt+' evolução')}
        f.hunt=Math.min(a.prep,hunt);
        f.step=f.hunt?'hunt':'capture';f.who=a.id;if(leader(a).id===0)leader(a).glow=true;
        if(forest){
          const level=tier(f.wild.id);
          if(mythical.includes(f.wild.id)){
            const choices=drawMarket('rel',3);
            if(choices.length){f.prizes=choices;f.step='mythic'}
            else log(g,'Não há relíquias disponíveis no comércio.');
          }else if(level>=2){
            a.pc++;if(level>=3)a.pe++;
            log(g,'Bônus de '+level+'ª forma · +1 Compra'+(level>=3?' e +1 evolução':''));
          }
        }
        return;
      }
      f.loser=lost.id;f.who=lost.id;
      if(other&&win&&leader(win).id===17&&!win.skills?.push&&!lost.restoring){
        const targets=adj(lost).filter(r=>!r.locked&&r.type==='rota-normal'&&at[r.to].icon==='casa-neutra');
        if(targets.length){f.push=targets.map(r=>r.to);f.who=win.id;f.step='push';return}
      }
      if(lost.restoring)resultFight(f);
      else f.step='continue';
    }

    function battleAction(f){
      ok([f.a,f.b].includes(id)&&d.n===f.n&&d.step===f.step,'Confira a etapa do encontro.');
      ok(f.step==='fight'||f.who===id,'A decisão é do outro jogador.');
      const choice=d.choice;
      if(f.step==='reaction'){
        ok(d.serial===g.serial&&Number.isInteger(choice)&&choice>=0&&choice<f.question.options.length,'Decisão expirada.');
        (f.answers??=[]).push(choice);resolve(f);
      }else if(f.step==='double'){
        resolve(f);
      }else if(f.step==='push'){
        if(choice!=='stop'){ok(f.push.includes(choice),'Casa inválida.');seat(f.loser).pos=choice;(p.skills??={}).push=true;resultFight(f)}
        else{f.step='continue';f.who=f.loser}
      }else if(f.step==='wall'){
        if(choice!=='stop'){
          ok(Number.isInteger(choice)&&p.team[choice]?.hp,'Escolha uma criatura de pé.');
          promote(p,choice);(leader(p).b??={}).wall=true;(p.skills??={}).wall=true;
        }
        prepare(f);
      }else if(f.step==='breath'){
        ok(['use','pass'].includes(choice),'Escolha se quer curar.');
        if(choice==='use'){consume(p,'P-05');heal(p,leader(p),2+Number(once(p,19)))}
        endFight(f);
      }else if(f.step==='scout'){
        ok(choice==='peek'||choice==='skip','Escolha como seguir.');
        f.scouted=true;
        if(choice==='peek'){consume(p,'P-21');(p.effects.seenWild??=[]).push(...encounterSlots(g.wild[f.pile],f.blessing).map(i=>g.wild[f.pile][i]));f.step='arrange'}
        else wildDraw(f,f.pile+1);
      }else if(f.step==='arrange'){
        if(f.fog){
          const i=['keep','invert','third'].indexOf(choice);ok(f.fog[i]!=null,'Escolha uma criatura.');
          const pile=g.wild[f.pile];pile.splice(-f.fog.length);f.wild=creature(f.fog.splice(i,1)[0]);pile.unshift(...f.fog);
          delete f.fog;discover(current,f.wild.id,'met');current.wildEncounters=(current.wildEncounters||0)+1;bindOffers(f);f.step='fight';return
        }
        const pile=g.wild[f.pile],[first,second]=encounterSlots(pile,f.blessing);
        ok(choice==='keep'||choice==='invert'&&second!=null,'Ordem inválida.');
        if(choice==='invert')[pile[first],pile[second]]=[pile[second],pile[first]];
        wildDraw(f,f.pile+1);
      }else if(f.step==='tier'){
        ok([1,2,3].includes(choice)&&(choice<3||g.evolutions>=4),'Forma indisponível.');wildDraw(f,choice);
      }else if(f.step==='refuse'){
        if(choice==='no'){log(g,'O Gorro do Saci evitou a luta.');endFight(f);}
        else prepare(f);
      }else if(f.step==='continue'){
        if(choice==='stop'){resultFight(f);return;}
        ok(Number.isInteger(choice)&&p.team[choice]?.hp,'Escolha uma criatura de pé.');
        promote(p,choice);f.relay=id;f.step='fight';f.loser=null;
      }else if(f.step==='mythic'||f.step==='trophy'){
        const trophy=f.step==='trophy';
        ok(d.serial===g.serial&&(f.prizes.includes(choice)||(trophy&&choice==='skip')),'Escolha uma das relíquias disponíveis.');
        if(choice!=='skip'){
          if(trophy){
            const bag=seat(f.loser).relics;
            ok(bag.includes(choice),'Relíquia indisponível.');
            bag.splice(bag.indexOf(choice),1);
          }else g.relUsed.push(...f.prizes.filter(k=>k!==choice));
          p.relics.push(choice);if(choice==='RJ-06')p.gold=0;
          log(g,p.name+' recebeu '+(cards[choice]?.[0]??pacts.find(r=>r[0]===choice)[2])+'.');
        }
        delete f.prizes;
        if(trophy)offerSteal(f);else f.step=f.hunt?'hunt':'capture';
      }else if(f.step==='steal'){
        const other=seat(f.b);
        if(choice==='yes'){
          spend(1);points(g,p,'steal',null,other);setItem(p,other.item);p.expiry=other.expiry;setItem(other,null);log(g,p.name+' tomou '+items[p.item][0]+'!');
        }
        endFight(f);
      }else if(f.step==='hunt'){
        ok(Number.isInteger(choice)&&choice>=0&&choice<=f.hunt,'Preparo indisponível.');
        p.prep-=choice;p.pe+=choice;if(choice>=2&&once(p,7))heal(p,leader(p),1);f.step='capture';
      }else if(f.step==='capture'||f.step==='tracker'){
        if(f.step==='tracker'||choice!=='stop'){ // One reroll at most.
          const rare=mythical.includes(f.wild.id);
          let n,bonus,release;
          if(f.step==='tracker'){
            ok(['keep','potion'].includes(choice)||choice==='reroll'&&f.attempt.tracker!==false,'Escolha o resultado da captura.');
            ({n,bonus,release}=f.attempt);
            if(choice==='potion'){consume(p,'P-23');n=roll(12)}
            if(choice==='reroll'){ok(p.gold>=2,'Faltam moedas.');spendGold(p,2);n=roll(12)}
          }else{
            release=choice;
            ok(p.team.length<3?choice==='yes':Number.isInteger(choice)&&p.team[choice],'Escolha quem liberar.');
            const bait=d.bait??0;
            ok(Number.isInteger(bait)&&bait>=0&&bait<=Math.min(p.prep,p.effects.bait||0)&&(!rare||!bait),'Preparo inválido.');
            if(d.aroma){ok(!rare,'A captura mítica não aceita bônus.');consume(p,'P-22')}
            p.prep-=bait;delete p.effects.bait;if(bait>=2&&once(p,7))heal(p,leader(p),1);
            n=roll(12);
            bonus=captureBase(p,f)+(d.aroma?2:0)+bait;
            if(!rare&&p.weather==='trilha')p.skills.eventTrail=true;
            if(p.story&&!rare)p.story.capture=p.story.catch=0;p.capture=0;if(!rare&&!f.hurt)p.tapped.push('clean');
            p.attempts=(p.attempts||0)+1;
            const tracker=!!p.effects.tracker&&p.attempts===1&&p.gold>=2;
            if((tracker||p.potions.includes('P-23'))&&!rare&&n+bonus<8){
              f.attempt={n,bonus,release,tracker};f.step='tracker';return;
            }
          }
          f.caught=rare?n>=11:n+bonus>=8;
          if(!rare&&!f.caught&&n+bonus===7&&p.prep>=2&&equipped(p,31)&&!p.story.turn[31]){p.story.turn[31]=true;p.prep-=2;f.caught=true}
          const e=exchange(f,p,{name:C[f.wild.id].name,team:[f.wild]});
          e.captureBonus=rare?0:bonus;e.captureTarget=rare?11:8;
          e.capture=f.caught;if(f.attempt&&choice!=='keep')e.rolls.push(['Primeira tentativa',12,f.attempt.n,0]);e.rolls.push(['Captura',12,n,0]);
          if(!f.caught&&once(p,48))p.pe++;
          if(f.caught){
            if(once(p,44)&&p.team.length<3)p.pe++;
            if(p.team.length===3){
              const old=p.team.splice(release,1)[0];if(C[old.id].reward)g.spent[wildPile(old.id)].push(old.id);
            }
            p.team.push(creature(f.wild.id));discover(p,f.wild.id,'captured');emit(p,'capture');
            if(!leader(p).hp)promote(p,p.team.length-1);
          }
          log(g,'Captura · D12 '+n+(rare?'':' + '+bonus)+' · '+(f.caught?'sucesso!':'escapou.'));
          if(!f.caught&&has(p,'RJ-08')){
            leader(p).hp=Math.max(0,leader(p).hp-2);if(!leader(p).hp){lose(p);if(!p.hp)wildPenalty(p)}
            else if(p.potions.includes('P-05')){f.step='breath';return}
          }
        }
        endFight(f);
      }else{
        if(f.sleep){
          ok(id===f.sleep&&(choice==='nightmare'||choice==='mist'&&(p.item==null||leader(p).hp<=6)),'Decisão da Cuca.');
          f.moves[id]=choice;resolve(f);return;
        }
        if(choice==='announce'){
          ok(equipped(p,14)&&f.b&&!f.moves[id]&&!f.fita?.[id],'Anúncio indisponível.');
          (f.fita??={})[id]=true;f.announce=id;log(g,p.name+' anunciou Atacar.');return
        }
        if(choice==='serum'){
          ok(f.n>1&&!f.moves[id]&&!f.stun&&leader(p).hp&&!leader(p).b?.bound&&!(p.item===3&&p.lock)&&Number.isInteger(d.target)&&d.target>0&&p.team[d.target]?.hp,'Troca indisponível.');
          consume(p,'P-25');promote(p,d.target);if(p.item===3)p.lock=2;return;
        }
        if(choice==='clean'){
          const u=leader(p);
          ok(!f.moves[id]&&u.id===76&&!u.b?.mute&&!p.skills?.clean&&status(u).includes(d.effect)&&p.hand.includes(d.card),'Não pode limpar.');
          drop(p.hand.splice(p.hand.indexOf(d.card),1)[0]);p.paid=true;delete u.b[d.effect];removed(p,p===current);discardCost(p,d.card);(p.skills??={}).clean=true;return;
        }
        ok(!f.moves[id] && f.stun!==id && ['hit','guard','run','charm','burst','fixed'].includes(choice),'Escolha já registrada ou inválida.');
        if(choice==='charm')ok(!leader(p).b?.mute&&!f.stun&&[6,8].includes(leader(p).id),'Sem encanto.');
        if(choice==='run'||choice==='guard')ok(!has(p,'RJ-05'),'A Fivela impede essa escolha.');
        if(choice==='run')ok(!f.b||p.item==null||!(f.flees[id]>=2),'Limite de fugas com objetivo.');
        if(choice==='fixed'){ok(p.relics.includes('RJ-05')&&!f.fixed[id],'Fivela indisponível.');f.fixed[id]=f.n;}
        if(choice==='burst'&&p.story?.rhythm)delete p.story.rhythm;
        else if(choice==='burst'){ok(p.prep>0,'Falta Preparo.');p.prep--;}
        f.moves[id]=choice==='fixed'?'hit':choice;
        if(!f.b)f.moves.wild='hit';
        if(f.stun)f.moves[f.stun]='stunned';
        if(f.moves[f.a]&&f.moves[f.b??'wild'])resolve(f);
      }
    }
    p.skills??={};p.effects??={};
    if(g.losses?.length){
      ok(d.action==='lose-creature'&&id===g.losses[0]&&d.serial===g.serial,'Aguarde a escolha de quem perdeu o último coração.');
      ok(p.restoring&&!p.hp&&p.team.length>1&&Number.isInteger(d.target)&&d.target>=0&&d.target<p.team.length,'Escolha uma criatura da sua equipe.');
      const [removed]=p.team.splice(d.target,1);
      log(g,p.name+' perdeu '+C[removed.id].name+' ao voltar ao santuário.');
      g.losses.shift();
      if(!g.losses.length){
        delete g.losses;
        if(g.advanceAfterLoss){delete g.advanceAfterLoss;nextTurn()}
      }
      g.serial++;return;
    }
    if(g.lost?.length){
      const q=g.lost[0];
      if(q.candle){
        ok(q.who===id&&d.action==='return-item'&&d.serial===g.serial&&['use','pass'].includes(d.choice),'Aguarde a Essência de Vela Acesa.');
        const free=returns.filter(v=>g.goals[v]==null&&!g.lost.some(x=>x.sites.includes(v)));
        if(d.choice==='use'){
          if(q.drop!=null)g.potUsed.push('P-30');else consume(p,'P-30');
          q.sites=[free[rnd(free.length)],free[rnd(free.length)]];delete q.candle;
        }else{
          if(q.drop!=null)(g.drops[q.drop]??=[]).push('P-30');
          g.goals[free[rnd(free.length)]]=q.item;g.lost.shift();
        }
        g.serial++;return;
      }
      ok(q.who===id&&d.action==='return-item'&&q.sites.includes(d.to)&&d.serial===g.serial,'Aguarde a Vela dos Perdidos.');
      const v=g.goals[d.to]==null?d.to:returns.find(i=>g.goals[i]==null);
      g.goals[v]=q.item;g.lost.shift();log(g,'Vela dos Perdidos · '+items[q.item][0]+' voltou ao ponto '+(returns.indexOf(v)+1));g.serial++;return;
    }
    if(g.fight){
      ok(d.action==='fight','Resolva o combate antes de continuar.');battleAction(g.fight);g.serial++;return;
    }
    ok(player.id===current.id&&d.serial===g.serial,'Espere sua vez ou atualize a mesa.');
    const icon=at[p.pos].icon;
    if(p.decision){ok(d.action==='decide','Conclua a habilidade.');decide(d.choice);if(p.queue&&!p.decision)runOffers();after();g.serial++;return}
    if(p.peek)ok(d.action==='peek','Decida o topo do baralho.');
    if(p.pendingPact)ok(d.action==='pact'||d.action==='decline','Decida o pacto do jarro.');
    if(p.peek)ok(d.action==='peek','Decida o destino da carta do topo.');
    if(p.story&&!p.pendingPact&&!p.peek){
      if(d.action==='story'){emit(p,'choose',{choice:d.choice});g.serial++;return}
      ok(!p.story.queue.length,'Decida a recompensa no diário de missões.')
      p.story.turn.start=false;
    }
    if(p.waypoint&&!p.pendingPact){
      const allowed=interaction(g,p,p.pos);
      ok(d.action==='route-stop'||d.action==='route-next'||d.action==='challenge'||(p.shop?d.action==='trade':
        d.action===allowed&&!!allowed&&(allowed!=='open'||d.to===p.pos)),'Escolha como seguir a rota.');
    }
    function suggestRoute(route,victory){
      const info=remainingTrip(g,current,route);
      if(!info||current.mv<info.needed){
        log(g,info?'Rota interrompida · faltam '+(info.needed-current.mv)+' passo(s).':'A equipe não pode mais atravessar a próxima tranca.');
        return;
      }
      current.decision={kind:'resume',route,info:{...info,victory}};
    }
    function travel(route){
      const journey={serial:g.serial+1,who:p.id,from:p.pos,legs:[]};
      for(const to of route){
        walk(to);
        journey.legs.push({to,mv:p.mv});
        if(p.story?.queue.length||at[to].icon===battle||g.fight||p.decision||p.pendingPact||p.peek||p.nextDecisions?.length||p.restoring||stopAction(g,p,to))break;
      }
      const tail=route.slice(journey.legs.length);
      if(tail.length){
        if(g.fight)g.fight.tail=tail;
        else if(p.decision?.kind==='shell')p.decision.tail=tail;
        else if(stopAction(g,p,p.pos))p.waypoint=tail;
        else if(p.decision?.kind==='relicPeek')p.decision.tail=tail;
        else if(p.nextDecisions?.length)suggestRoute(tail,false);
      }
      g.journey=journey;
    }
    function walk(to,cable=false,avoid=false){
        const r=paths(g,p).find(x=>x.to===to);
        ok(r&&!r.locked,'Confira a rota.');
        if(cable)ok(r.cable&&p.pc>=1&&r.cost>1,'Linha de Terra indisponível.');
        if(avoid)ok(at[r.to].icon===battle&&leader(p).id===69&&!p.skills.avoid,'Rastro indisponível.');
        const cost=r.cost-Number(!!cable)+Number(!!avoid);
        ok(p.mv>=cost,'Faltam passos.');
        if(cable){spend(1);p.skills.ground=true}
        if(avoid)p.skills.avoid=true;
        const back=p.steps&&p.previous===to;
        if(owns(p,6)){
          const routes=p.effects.traversed??=[];
          if(routes.includes(to+'-'+p.pos))p.effects.reversed=true;
          routes.push(p.pos+'-'+to);
        }
        closeShop(p);move(cost);p.mv+=potionRefund(p,r);useTravelBonuses(p,r);
        if(back&&once(p,5))p.pc++;
        if(r.water&&leader(p).id===59&&!p.skills.shell)p.decision={kind:'shell'};
        if(p.effects.shortcuts)p.effects.shortcuts=p.effects.shortcuts.filter(due=>{if(due===p.steps)coins(p,1);return due>p.steps});
        if(r.water){
          if(!p.wet&&p.item===6){draw(p,1);p.mv++;}
          if(++p.wet===2&&has(p,'R-03'))p.mv++;
        }
        stepQuest(p,'roads',r.to);const from=p.pos;arrival(r.to,!!avoid);emit(p,'walk',{from,r,cost});
    }
    const ready=()=>ok(!p.hand.length,'Jogue todas as cartas da mão primeiro.');
    switch(d.action){
      case 'ability':{
        const option=abilities(g,p,{inspect,move,drop,draw,shuffle}).find(v=>v.key===d.key);
        ok(option,'Habilidade indisponível.');option.fn();log(g,p.name+' usou uma habilidade de equipe.');break;
      }
      case 'hold':
        ok([32,88].includes(leader(p).id)&&p.hand.length===1&&!p.saved,'Resolva as outras cartas primeiro.');
        p.saved=p.hand.pop();finish();break;
      case 'card':use(d.card);break;
      case 'peek':ok(p.peek&&p.deck.length,'Não há carta revelada.');if(d.choice==='bottom'){p.deck.unshift(p.deck.pop());p.bottom=true;}p.peek=false;break;
      case 'end':ready();
        if(d.balm){
          ok(icon==='descanso'&&p.team.some(u=>u.hp&&u.hp<maxHP(p,u)),'Precisa de um local de descanso e uma criatura ferida.');
          consume(p,'P-04');balm(3);
        }else finish(!d.leave);break;
      case 'buy':{
        const k=g.offer[d.slot];ok(Number.isInteger(d.slot)&&k,'Oferta indisponível.');
        const marked=p.mission?.id===8&&p.mission.count===1&&!p.mission.expired&&p.mission.slots.some(r=>r.slot===d.slot&&r.v===k);
        const price=Math.max(1,cards[k][1]+p.tax-Number(!!marked)),credit=cards[k][1]>=7?Math.min(price,p.credit):0;
        ok(!p.effects.noBuy,'A compra de ações está bloqueada neste turno.');
        if(isAltar(k)||isEncounter(k)){
          ok(g.variety&&!d.mail&&!d.top,'Esta oferta não entra no baralho.');
          if(isEncounter(k)){
            ok(icon!=='santuario','Saia do santuário para iniciar um encontro.');
            ok(leader(p).hp>0&&!p.restoring,'Recupere a equipe primeiro.');
          }
          if(k==='AL-05')ok(p.hand.length,'É preciso ter uma carta na mão.');
          if(k==='AL-08')ok(g.rel.length||g.relUsed.length,'Não há relíquias disponíveis.');
          if(k==='AL-11')ok(p.discard.some(v=>cards[v][1]<=6&&!p.played.includes(v)&&!p.recovered?.includes(v)),'Não há ação elegível no descarte.');
          spend(price-credit);p.credit-=credit;p.tax=0;
          replenish(g,d.slot);(g.usedOffers??=[]).push(k);
          log(g,p.name+(isAltar(k)?' ativou ':' enfrentou ')+cards[k][0]+' por '+(price-credit)+' de Compra.');
          if(isEncounter(k))startFight(null,p.pos,false,false,encounters[k]);
          else{p.potionSource=k;p.queue=[['altar',k]];runOffers()}
          break;
        }
        if(d.mail)ok(!d.top&&p.effects.mail&&(p.bought||p.gold),'Correio indisponível.');
        if(d.top)ok(leader(p).id===74&&!p.skills.first&&p.gold,'Não é possível priorizar a carta.');
        spend(price-credit);stepQuest(p,'cards');p.credit-=credit;p.tax=0;
        if(d.top||d.mail){
          if(d.top)p.skills.first=true;
          if(d.top||!p.bought)spendGold(p,1);p.deck.push(k);
        }else if(equipped(p,12)&&cards[k][1]>=5&&!p.story.turn[12]){p.deck.push(k);p.story.turn[12]=true}else drop(k);
        p.bought=(p.bought||0)+1;delete p.effects.mail;
        if(has(p,'R-40')&&cards[k][1]>=8&&!p.tapped.includes('buy')){coins(p,1);p.tapped.push('buy');}
        replenish(g,d.slot);log(g,p.name+' adquiriu '+cards[k][0]+'.');break;
      }
      case 'fly':
        ok(leader(p).id===18&&!p.skills.fly&&p.mv>=2&&flight(p).includes(d.to),'Pouso indisponível.');
        p.skills.fly=true;closeShop(p);move(2);p.previous=null;p.steps++;arrival(d.to);break;
      case 'remote':{
        const path=adj(p).find(r=>r.to===d.to&&!r.locked),q=seat(d.target);
        ok(leader(p).id===5&&!p.grab&&path&&icon!=='santuario'&&at[d.to].icon!=='santuario','Fora do alcance.');
        if(q){
          ok(canChallenge(p,q,d.to),'Desafio indisponível.');spend(1);p.duels.push(q.id);
        }else ok(at[d.to].icon===battle,'Não há encontro nessa casa.');
        p.grab=true;startFight(q,d.to);break;
      }
      case 'route-stop':
        ok(p.waypoint,'Não há rota em andamento.');
        delete p.waypoint;break;
      case 'route-next':{
        const route=p.waypoint,plan=route&&remainingTrip(g,p,route);
        ok(plan&&p.mv>=plan.needed,'Confira o caminho e os passos disponíveis.');
        delete p.waypoint;travel(route);break;
      }
      case 'refill':case 'sip':case 'barter':{
        ok(sertao,'Ação exclusiva do Sertão.');
        const sky=desert(g,p);
        if(d.action==='refill'){
          ok(!sky.filled&&p.flask<4&&(sky.springs.includes(p.pos)||icon==='santuario'),'Encontre uma fonte ativa ou um santuário e reabasteça uma vez por turno.');
          spend(sky.refill);p.flask=4;p.fillTurn=g.turn;
          if(p.weather==='barro')for(const u of p.team)heal(p,u,2);
          log(g,p.name+' encheu o cantil.');
        }else if(d.action==='sip'){
          ok(!sky.drank&&p.flask>0,'É preciso água e só se pode beber uma vez por turno.');
          if(p.story?.song)p.story.song=false;else p.flask--;p.skills.hydrated=true;p.mv+=sky.boost;p.drinkTurn=g.turn;
          log(g,p.name+' bebeu água e ganhou '+sky.boost+' passos.');
        }else{
          ok(!sky.traded&&p.pos===sky.caravan&&p.flask>=2,'Procure a caravana com 2 águas.');
          p.flask-=2;p.pe+=sky.exchange;p.barterTurn=g.turn;
          log(g,p.name+' trocou 2 águas por '+sky.exchange+' de evolução.');
        }
        break;
      }
      case 'guardian':{
        ok(lake&&awake(g)&&approaches.includes(p.pos)&&p.challengeTurn!==g.turn&&leader(p).hp,'Desafio indisponível.');
        spend(2);p.challengeTurn=g.turn;
        log(g,p.name+' desafiou Naiá.');
        startFight(null,p.pos,true);break;
      }
      case 'tear':{
        ok(lake&&p.tear&&p.item==null&&p.teleportRound!==roundOf(g)&&docks[p.pos]&&Number.isInteger(d.to)&&docks[d.to]&&d.to!==p.pos,'Teletransporte indisponível.');
        p.teleportRound=roundOf(g);closeShop(p);p.previous=null;p.steps++;
        const from=p.pos;
        arrival(d.to);
        g.journey={serial:g.serial+1,who:p.id,from,legs:[{to:d.to,mv:p.mv}]};
        log(g,p.name+' usou a Lágrima de Naiá até o porto '+portNames[d.to]+'.');break;
      }
      case 'lake':{
        ok(lake&&docks[p.pos]&&p.lakeTurn!==g.turn,'Ação do lago indisponível.');
        const from=p.pos,to=docks[from];
        if(!low){
          ok(d.choice==='canoe'&&p.mv>=1,'A canoa exige 1 passo.');
          if(p.mission?.fare&&p.mission.mark===to){ok(p.gold>=1,'A canoa custa também 1 ouro.');p.gold--;coins(seat(p.mission.fare),1);delete p.mission.fare}
          if(p.story?.canoe)p.story.canoe=false;else spend(1);delete p.waypoint;closeShop(p);move(1);p.previous=null;p.steps++;arrival(to);
          g.journey={serial:g.serial+1,who:p.id,from,legs:[{to,mv:p.mv}]};
          log(g,p.name+' cruzou de canoa até o porto '+portNames[to]+'.');
        }else{
          ok(!g.searched.includes(from),'Esta margem já foi explorada nesta vazante.');
          ok(d.choice==='pe'||d.choice==='gold'&&!has(p,'RJ-06'),'Escolha uma recompensa disponível.');
          spend(1);if(p.story?.search)p.story.search=false;else g.searched.push(from);
          if(d.choice==='pe')p.pe++;else coins(p,2);
          log(g,p.name+' encontrou '+(d.choice==='pe'?'1 ponto de evolução':'2 moedas')+' no porto '+portNames[from]+'.');
        }
        if(p.weather==='perola')coins(p,2);
        if(p.weather==='remo'){p.mv+=2;if(g.journey?.serial===g.serial+1)g.journey.legs.at(-1).mv=p.mv}
        p.lakeTurn=g.turn;break;
      }
      case 'walk':walk(d.to,d.cable,d.avoid);break;
      case 'travel':{
        const trip=Number.isInteger(d.to)&&itinerary(g,p)[d.to];
        ok(trip?.route.length&&!d.cable&&!d.avoid,'Escolha uma rota aberta.');
        ok(p.mv>=(trip.stop??trip).needed,'Faltam passos para a rota.');
        travel(trip.route);
        break;
      }
      case 'challenge':{
        const q=seat(d.target);
        ok(canChallenge(p,q,p.pos),'Desafio indisponível.');
        spend(1);p.duels.push(q.id);startFight(q);
        if(p.waypoint){
          g.fight.tail=p.waypoint;g.fight.routeOrigin=p.pos;delete p.waypoint;
        }
        break;
      }
      case 'rest':
        ready();ok(icon==='descanso','Procure um descanso.');spend(1);
        if(p.team.some(u=>u.hp&&u.hp<=2)&&once(p,22))p.pe++;
        if(p.team.some(u=>status(u).length))removed(p,true);
        p.hp=Math.min(rules.hearts,p.hp+1);p.team.forEach(u=>{u.hp=maxHP(p,u);delete u.b});log(g,p.name+' descansou.');emit(p,'after',{action:'rest'});finish();break;
      case 'take':
        ok(g.goals[p.pos]!=null&&p.item==null,'Este objetivo não está disponível.');spend(3);
        setItem(p,g.goals[p.pos]);if(owns(p,55))p.effects.guide=true;delete g.goals[p.pos];p.expiry=9;
        log(g,p.name+' encontrou '+items[p.item][0]+'!');break;
      case 'ascend':{
        ok(!rules.roundLimit,'Partidas por rodadas terminam após o último turno.');
        ok(g.prestige&&icon==='santuario'&&p.hp>0&&!p.restoring,'Realize o ritual em um santuário.');
        ok(player.score>=rules.pp,'Você ainda não alcançou a meta de Prestígio.');
        spend(5);
        g.winners=[id];room.phase='finished';
        log(g,p.name+' realizou o Ritual de Ascensão com '+player.score+' PP!');
        break;
      }
      case 'deliver':{
        ok(icon==='santuario'&&p.item!=null,'Entregue em um santuário.');spend(1);
        if(g.prestige){
          points(g,p,'delivery',Number(items[p.item][1]));
          g.prestige.cooling.push({item:p.item,due:roundOf(g)+3});
        }
        (g.deliveries??=[]).push({turn:g.turn,id:p.id,item:p.item});
        const [name,value]=items[p.item];p.delivered.push(p.item);setItem(p,null);delete p.effects.guide;if(once(p,57))coins(p,2);if(!g.prestige)player.score+=Number(value);
        log(g,p.name+' entregou '+name+' · +'+value+' pontos.');
        if(!g.prestige&&(p.delivered.length>=rules.goal||g.seats.flatMap(q=>q.delivered).length===7)){
          room.phase='finished';g.winners=p.delivered.length>=rules.goal?[id]:room.players.filter(q=>q.score===Math.max(...room.players.map(t=>t.score))).map(q=>q.id);
        }
        break;
      }
      case 'swap':
        ok(!p.changed&&!(p.item===3&&p.lock)&&Number.isInteger(d.target)&&d.target>0&&p.team[d.target]?.hp,'Troca de líder indisponível.');
        for(const u of [leader(p),p.team[d.target]])if([14,57,94].includes(u.id)&&!p.skills['swap'+u.id]){
          p.skills['swap'+u.id]=true;p.mv++;
          if(u.id!==14&&(p.deck.length||p.discard.length))p.decision={kind:'swap',unit:u.id};
        }
        if(equipped(p,18)&&C[leader(p).id].el!==C[p.team[d.target].id].el)p.story.turn.evade=true;
        promote(p,d.target);p.changed=!p.story?.swap;if(p.story)p.story.swap=false;if(p.item===3)p.lock=2;break;
      case 'evolve':{
        const u=p.team[d.target];ok(!p.evolved&&(icon==='santuario'||living(p,91))&&Number.isInteger(d.target)&&u?.hp&&C[u.id].next!=null,'Evolua no santuário.');
        const next=C[u.id].next,cost=Math.max(1,Number(C[next].up[1])-Number(p.weather==='noite'));
        ok(p.pe>=cost,'Faltam pontos de evolução.');spend(1);p.pe-=cost;discover(p,next,'evolved');g.transition={serial:g.serial+1,who:p.id,from:u.id,to:next,cost};const lostHP=maxHP(p,u)-u.hp;u.id=next;u.hp=Math.max(1,maxHP(p,u)-lostHP);p.evolved=true;g.evolutions++;if(once(p,46))p.prep=Math.min(3,p.prep+1);
        if(has(p,'R-47')&&!p.finalBonus&&C[next].next==null){coins(p,2);p.finalBonus=true;}
        if(p.effects.learn&&p.prep&&u.hp<maxHP(p,u))p.decision={kind:'learn',target:d.target};
        log(g,p.name+' evoluiu para '+C[next].name+'!');break;
      }
      case 'city':{
        ok(sertao&&p.pos===g.city&&phase>=4&&!g.cityWon&&!p.bell&&p.cityTurn!==g.turn,'A entrada da cidade está fechada.');
        if(p.mission?.id===22&&p.mission.free)p.mission.free=false;else spend(1);p.cityTurn=g.turn;startFight(null,p.pos,false,true);break;
      }
      case 'dig':{
        ok(sertao&&board.dunes[p.pos]&&p.digTurn!==g.turn,'Escave numa duna uma vez por turno.');
        if(p.story?.dig)p.story.dig=false;else if(!p.bell)spend(1);
        p.digTurn=g.turn;
        const el=C[leader(p).id].el,first=roll(12);
        let n=el==='Elétrico'&&first<=4?roll(12):first;
        if(p.mission?.dig&&!p.mission.done){
          const v=roll(12);
          p.mission.dig=false;p.story.queue.push({type:'sand',values:[n,el==='Elétrico'&&v<=4?roll(12):v]})
        }else excavate(n,first);
        break;
      }
      case 'open':{
        const pos=d.to,h=at[pos],remote=p.pos!==pos;
        ok(Number.isInteger(pos)&&g.loot[pos]?.length&&!p.visited.includes(pos),'Tesouro vazio ou já visitado.');
        if(d.oil){
          ok(remote&&potionSites(g,p).chests.includes(pos)&&p.pc>=1,'Escolha um baú adjacente e reserve 1 de Compra.');
          consume(p,'P-27');
        }else if(remote){const path=reach(p).find(r=>r.to===pos);ok(path&&path.cost<=p.mv,'Fora do alcance.');ok(p.pc>=1,'Falta Compra.');move(path.cost);}
        if(h.icon===camp&&p.story?.chest)p.story.chest=false;else spend(h.icon===camp?1:2);p.visited.push(pos);if(remote&&!d.oil)p.grab=true;
        stepQuest(p,h.icon===jar?'jars':'chests',pos);
        if(h.icon===jar&&!p.jarOpened&&p.weather==='jarro')p.pc+=2;
        if(h.icon===camp&&!p.skills.eventChest){
          p.skills.eventChest=true;
          if(p.weather==='bau')p.pc+=2;
          if(p.weather==='ouro')coins(p,3);
        }
        if(h.icon===jar){p.jarOpened=true;if(once(p,50))p.pc++}
        if(h.icon===camp)p.effects.chest=true;
        if(p.jarOpened&&p.effects.chest&&once(p,53))p.pe++;
        if(h.icon===camp&&has(p,'R-49')&&!p.tapped.includes('chest')){coins(p,1);p.tapped.push('chest');}
        const k=leader(p).id;
        if(!p.skills.treasure&&(k===53||k===95||k===28&&h.icon===camp)){
          coins(p,k===53&&h.icon===jar?2:1);p.skills.treasure=true;
        }
        if(g.pactAt[pos])p.pendingPact=g.pactAt[pos];
        const n=g.loot[pos].pop();grantLoot(n,pos,'open');
        points(g,p,h.icon===camp?'chest':'jar');
        const reward=p.treasures[0];

        if(h.icon===camp&&living(p,55)&&!p.skills.pro55){p.skills.pro55=true;provision(55,2)}
        else if(living(p,77)&&!p.skills.pro77){p.skills.pro77=true;provision(77,2)}
        log(g,p.name+' abriu '+(h.icon===camp?'um baú':'um jarro')+' · '+(reward.gold===0?'ouro bloqueado pela Moeda do Avesso':lootLabel(n)));break;
      }
      case 'decline':
        ok(p.pendingPact,'Não há pacto para recusar.');if(p.treasures?.[0]?.pact===p.pendingPact)p.treasures[0].accepted=false;
        delete g.pactAt[p.pos];delete p.pendingPact;log(g,p.name+' recusou o pacto.');break;
      case 'pact':{
        const k=g.pactAt[p.pos];ok(k&&p.visited.includes(p.pos),'Abra o jarro antes.');
        if(p.treasures?.[0]?.pact===k)p.treasures[0].accepted=true;
        p.relics.push(k);delete g.pactAt[p.pos];delete p.pendingPact;if(k==='RJ-06')p.gold=0;
        log(g,p.name+' aceitou '+pacts.find(v=>v[0]===k)[2]);break;
      }
      case 'shop':
        ok(icon==='comerciante'&&!p.shop,'Banca indisponível.');spend(1);p.shop=[];
        p.shop.push(...drawMarket('pot',3),...drawMarket('rel',3));if(p.story?.reserved){p.shop.push(p.story.reserved);delete p.story.reserved}
        break;
      case 'trade':{
        const k=d.card,potion=k?.[0]==='P';
        ok(p.shop?.includes(k),'Mercadoria indisponível.');
        if(d.discount)ok(leader(p).id===89&&!p.skills.discount,'Desconto indisponível.');
        if(d.tonic)ok(p.potions.includes('P-26'),'Falta Gole do Troco.');
        const price=Math.max(1,marketPrice(p,k,d.discount)-Number(p.weather==='feira')-(d.tonic?2:0)-(p.story?.discount||0)-(potion?p.story?.turn.tradeIn||0:0));
        if(p.story){p.story.discount=0;if(potion)delete p.story.turn.tradeIn}
        ok(p.gold>=price&&(!potion||d.tonic||p.potions.length<3),'Confira ouro e espaço na mochila.');
        if(d.tonic)consume(p,'P-26');
        if(!p.effects.boughtItem&&once(p,38))p.pc++;
        if(p.weather==='repente'&&!p.skills.repente){p.pc+=2;p.skills.repente=true}
        stepQuest(p,'shop');p.effects.boughtItem=true;
        (p.visit??={})[potion?'pot':'rel']=true;
        if(p.visit.pot&&p.visit.rel&&once(p,41))coins(p,1);
        if(d.discount)p.skills.discount=true;spendGold(p,price);delete p.effects.discount;p.shop.splice(p.shop.indexOf(k),1);p[potion?'potions':'relics'].push(k);break;
      }
      case 'drink':{
        const k=d.card;
        ok(p.potions.includes(k),'Poção indisponível.');
        if(['P-07','P-08','P-09','P-10'].includes(k)){
          const to=k==='P-10'?p.previous:d.to;
          const effect={'P-07':'lamp','P-08':'igapo','P-09':'rootJuice','P-10':'returning'}[k];
          const required={'P-07':'rota-escuridao','P-08':'rota-agua','P-09':'rota-mata-fechada'}[k];
          const trial={...p,effects:{...p.effects,[effect]:k==='P-10'?to:k==='P-08'?2:1}};
          const route=paths(g,trial,chaseDistances(g,p)).find(r=>r.to===to);
          ok(route&&!route.locked&&(required?route.type===required:p.steps>0)&&route.cost<=p.mv,'Confira o terreno, a rota e os passos.');
          p.effects=trial.effects;consume(p,k);walk(to);break;
        }
        if(k==='P-01'||k==='P-02'){
          const u=p.team[d.target];ok(Number.isInteger(d.target)&&u?.hp,'Escolha uma criatura de pé.');
          if(d.effect){ok(k==='P-02'&&status(u).includes(d.effect),'Efeito indisponível.');delete u.b[d.effect];removed(p,true)}
          else{ok(u.hp<maxHP(p,u)||u.b?.bleed,'A criatura já está curada.');heal(p,u,2+Number(once(p,19)))}
        }else if(k==='P-06')p.mv+=2;
        else if(k==='P-20')p.pc+=3;
        else if(k==='P-24')p.pe+=2;
        else if(k==='P-29'){ok(p.item!=null,'Você precisa carregar um objetivo.');p.mv+=2;p.effects.carrier=true}
        else if(k==='P-28'){
          ok(potionSites(g,p).jars.includes(d.to),'Escolha um jarro a até duas casas.');
          const pact=pacts.find(v=>v[0]===g.pactAt[d.to]);
          p.decision={kind:'info',text:'Luz da Garrafa · '+g.loot[d.to].slice().reverse().map(lootLabel).join(' → ')+(pact?' · '+pact.slice(2).join(' · '):'')};
        }else{
          const jobs={'P-16':[['draw',1],['tea']],'P-17':[['ink']],'P-18':[['refresh',0]],'P-19':[['swap',2,null,true]]};
          ok(jobs[k],'Aguarde o momento indicado na poção.');
          if(k==='P-16')ok(p.deck.length||p.discard.length,'Sem cartas para comprar.');
          if(k==='P-17')ok(p.discard.some(v=>!p.played.includes(v)&&!p.recovered?.includes(v)),'Nenhuma carta elegível no descarte.');
          if(k==='P-18')ok(p.hand.length,'A mão está vazia.');
          if(k==='P-19')ok(g.offer.length&&g.stock.length,'Oferta sem reposição.');
          p.queue=jobs[k];p.potionSource=k;runOffers();
        }
        consume(p,k);break;
      }
      case 'recover':
        ok(g.drops[p.pos]?.length&&p.potions.length<3,'Não há poções disponíveis ou a mochila está cheia.');spend(1);
        p.potions.push(g.drops[p.pos].pop());break;
      case 'call':
        ok(!p.used&&icon!=='santuario'&&leader(p).id===26,'Chamado indisponível.');p.used=true;startFight();break;
      case 'fuse':{
        ok(icon==='santuario'&&[27,63].every(k=>p.team.some(u=>u.hp&&u.id===k)),'Reúna os dois parceiros no santuário.');
        p.team=p.team.filter(u=>![27,63].includes(u.id));p.team.unshift(creature(68));discover(p,68,'fused');break;
      }
      case 'open-path':
        ok(leader(p).id===68&&!p.used,'Caminho indisponível.');p.used=p.free=p.unlocked=true;break;
      default:ok(false,'Ação inválida.');
    }
    after();g.serial++;
    function excavate(n,first){
        const el=C[leader(p).id].el;
        let found;
        if(n<=2){
          const loss=el==='Planta'?0:Math.min(1,p.mv);
          p.mv-=loss;found='Areia movediça · '+(loss?'−1 passo':'sem perda');
        }else if(n<=4)found='Ossos esquecidos · nada encontrado';
        else if(n<=6){coins(p,2);found='Bolsa enterrada · +2 ouro'}
        else if(n<=8){
          const water=Math.min(4-p.flask,el==='Água'?3:2);
          p.flask+=water;found='Água subterrânea · +'+water+' água';
        }else if(n<=10){p.pe++;found='Fragmento ancestral · +1 evolução'}
        else{
          const loot=rnd(6)+(n===12?6:0);
          grantLoot(loot,p.pos,'dig');found=(n===12?'Jarro':'Baú')+' · '+lootLabel(loot);
        }
        p.digResult='D12 · '+(el==='Elétrico'&&first<=4?first+' → ':'')+n+' · '+found;
        log(g,p.name+' escavou · '+p.digResult);
    }
    function evolveStory(i,paid){
      const u=p.team[i],next=C[u.id].next,cost=paid?Math.max(1,Number(C[next].up[1])-Number(p.weather==='noite')):0;
      ok(!p.evolved&&p.pe>=cost,'Evolução indisponível.');
      p.pe-=cost;discover(p,next,'evolved');g.transition={serial:g.serial+1,who:p.id,from:u.id,to:next,cost};
      const lostHP=maxHP(p,u)-u.hp;u.id=next;u.hp=Math.max(1,maxHP(p,u)-lostHP);p.evolved=true;g.evolutions++;
    }
  }
  return {view,act};
}
const games=new Map(maps.map(board=>[board.id,createGame(board)]));
const desertGames=Array.from({length:6},(_,i)=>createGame(mapFor('sertao'),i%2===1,i));
const dryLake=createGame(mapFor('lua'),true);
function gameFor(room){
  const g=room.seven,id=mapFor(g?g.mapId:room.seteMap).id;
  if(id==='sertao'&&g&&g.turn>0)return desertGames[sertaoClock(roundOf(g)).phase];
  return id==='lua'&&g&&lowWater(g.turn,g.seats.length)?dryLake:games.get(id);
}
export const seteView=(room,player)=>gameFor(room).view(room,player);
export const seteAct=(room,...args)=>gameFor(room).act(room,...args);
