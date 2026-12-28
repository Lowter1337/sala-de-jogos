import { seteData } from './public/sete/dados.mjs';

const sete = (() => {
  const { houses, links, creatures: C, cards, items, pacts } = seteData;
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
  const has = (p,id) => p.relics.includes(id);
  const maxHP = (p,u) => C[u.id].stats[1] + (leader(p)===u && p.item===0 ? 2 : 0);
  const heal = (p,u,n) => { if(u.hp>0) u.hp=Math.min(maxHP(p,u),u.hp+n); };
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
      const locked=gate && !p.unlocked && !p.team.some(u=>u.hp && (C[u.id].el===gate || (u.id===68 && ['Elétrico','Vento'].includes(gate))));
      const water=l.type==='rota-agua', forest=l.type==='rota-mata-fechada', id=leader(p).id;
      const free=p.item===2 || p.free || id===26 || (water ? [6,7,8].includes(id)||p.river : [3,5].includes(id)||forest&&p.forest);
      const cost=(l.type==='rota-normal'||free?1:2)+p.trail+Number(p.item===0&&!water)+(!p.steps&&has(p,'RJ-09')?2:0)+Number(has(p,'RJ-04'));
      return {to:l.a===from?l.b:l.a,type:l.type,gate,locked:!!locked,cost,water,forest};
    });
  }
  function reach(p){
    if(p.grab||![3,4,5].includes(leader(p).id))return [];
    const near=adj(p).filter(r=>!r.locked).map(r=>r.to);
    const far=leader(p).id===4?[]:near.flatMap(i=>adj(p,i).filter(r=>!r.locked).map(r=>r.to));
    return [...new Set([...near,...far])].filter(i=>i!==p.pos&&at[i].icon===camp).map(i=>({to:i,cost:near.includes(i)?0:1}));
  }
  function paths(g,p) {
    const carrier=g.seats.find(q=>q.item===0);
    const distances={};
    if(carrier && carrier!==p && !p.chased) {
      const queue=[carrier.pos]; distances[carrier.pos]=0;
      for(const v of queue) for(const {to} of adj(p,v)) if(distances[to]==null) {
        distances[to]=distances[v]+1; queue.push(to);
      }
    }
    return adj(p).map(r=>{
      const bonus=Number(distances[r.to]<distances[p.pos]);
      const waterUse=r.water && p.item===0 ? Math.min(p.waterBonus,r.cost-bonus) : 0;
      return {...r,bonus,waterUse,cost:r.cost-bonus-waterUse};
    });
  }
  const mythical = [15,18,26,34,70];
  function view(room,player) {
    const g=room.seven;
    const id=player.id;
    const state={game:room.game,phase:room.phase,code:room.code,publicRoom:room.publicRoom,me:id,host:room.players[0].id,
      players:room.players.map(({id,name,score})=>({id,name,score,...room.setePicks?.[id]}))};
    if(!g) return state;
    const f=g.fight,me=g.seats.find(p=>p.id===id);
    return {...state,turn:g.turn,serial:g.serial,exchange:g.exchange,active:g.seats[g.index].id,log:g.log,winners:g.winners,
      goals:Object.keys(g.goals).map(Number),piles:Object.fromEntries(Object.entries(g.loot).map(([k,v])=>[k,v.length])),
      pactAt:Object.keys(g.pactAt).map(Number),pact:me.pendingPact,visited:me.visited??[],offer:g.offer,evolutions:g.evolutions,paths:paths(g,me),reach:reach(me),drops:g.drops,
      fight:f && {a:f.a,b:f.b,wild:f.wild,step:f.step,n:f.n,who:f.who,chosen:!!f.moves[id],last:f.last,
        canFlee:me.item==null || !f.b || (f.flees[id]??0)<2,fixed:!!f.fixed[id],forced:f.stun===id,enchanted:f.stun&&f.stun!==id},
      seats:g.seats.map(p=>({
        id:p.id,name:p.name,pawn:p.pawn,pos:p.pos,hp:p.hp,gold:p.gold,pe:p.pe,delivered:p.delivered,
        team:p.team,item:p.item,expiry:p.expiry,pc:p.pc,mv:p.mv,prep:p.prep,credit:p.credit,relics:p.relics,
        potions:p.potions,deck:p.deck.length,discard:p.discard.length,remaining:p.hand.length,restoring:p.restoring,
        ...(id===p.id&&{hand:p.hand,shop:p.shop,changed:p.changed,used:p.used,tax:p.tax,trail:p.trail,peek:p.peek,
          top:p.peek?p.deck.at(-1):undefined,grab:p.grab,waterBonus:p.waterBonus,lock:p.lock})
      }))};
  }

  function act(room,player,d,{requireGame:ok,randomInt:rnd}) {
    const roll=n=>rnd(n)+1;
    function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[j],a[i]]=[a[i],a[j]];}return a;}
    const host=player===room.players[0],id=player.id;
    const picks=room.setePicks??={};
    let g=room.seven;
    if(d.action==='reset'){
      ok(host&&room.phase==='finished','A partida ainda está em curso.');
      delete room.seven;room.phase='lobby';for(const q of room.players)q.score=0;
      return;
    }
    if(room.phase==='lobby'){
      if(d.action==='pick'){
        ok([0,1,2,3].includes(d.pawn)&&[2,4,7].includes(d.starter)&&[1,2].includes(d.home),'Escolha peão, criatura e santuário.');
        ok(!Object.entries(picks).some(([k,v])=>k!==id&&v.pawn===d.pawn),'Esse peão já tem dono.');
        picks[id]={pawn:d.pawn,starter:d.starter,home:d.home};return;
      }
      ok(d.action==='start'&&host&&room.players.length>=2&&room.players.length<=4&&room.players.every(q=>picks[q.id]),'Aguarde de 2 a 4 viajantes prontos.');
      const stock=shuffle(Object.keys(cards).filter(k=>k.startsWith('OF')).flatMap(k=>Array(cards[k][3]).fill(k)));
      g=room.seven={seats:room.players.map(q=>({id:q.id,name:q.name,pawn:picks[q.id].pawn,home:picks[q.id].home,pos:picks[q.id].home,
        team:[creature(picks[q.id].starter)],gold:0,hp:3,pe:0,credit:0,deck:shuffle(Object.keys(cards).filter(k=>k.startsWith('IN'))),
        discard:[],hand:[],played:[],delivered:[],item:null,pc:0,mv:0,prep:0,trail:0,tax:0,steps:0,waterBonus:0,potions:[],relics:[],lock:0})),
        goals:{},loot:{},pactAt:{},drops:{},turn:0,serial:0,log:[],stock,offer:stock.splice(0,5),evolutions:0,encounters:0,
        wild:[1,2,3].map(n=>shuffle(wildIds.filter(i=>tier(i)===n))),spent:[[],[],[]],
        pot:[],rel:[],potUsed:['P-01','P-06','P-20'],relUsed:Object.keys(cards).filter(k=>k.startsWith('R-'))};
      const sites=shuffle([...returns]);
      for(let i=0;i<7;i++)g.goals[sites.pop()]=i;
      const jars=shuffle(pacts.map(x=>x[0]));
      for(const h of houses)if([camp,jar].includes(h.icon)){
        g.loot[h.id]=shuffle(h.icon===camp?[0,1,2,3,4,5]:[6,7,8,9,10,11]).slice(0,3);
        if(h.icon===jar)g.pactAt[h.id]=jars.pop();
      }
      let tied=g.seats.map((_,i)=>i);
      while(tied.length>1){
        const rolls=tied.map(()=>roll(12)),high=Math.max(...rolls);
        log(g,'D12 inicial · '+tied.map((j,i)=>g.seats[j].name+' '+rolls[i]).join(' · '));
        tied=tied.filter((_,i)=>rolls[i]===high);
      }
      g.index=tied[0];room.phase='expedition';begin();return;
    }
    ok(g&&room.phase==='expedition'&&d.turn===g.turn,'Aguarde a atualização da mesa.');
    const current=g.seats[g.index],seat=k=>g.seats.find(q=>q.id===k),p=seat(id);
    function coins(q,n){if(!has(q,'RJ-06'))q.gold+=n;}
    function draw(q,n){
      for(let j=0;j<n;j++){
        if(!q.deck.length)q.deck=shuffle(q.discard.splice(0));
        const k=q.deck.pop();if(!k)break;
        if(k==='IN-07'||k==='IN-08'){
          if(k==='IN-07')q.trail++;else q.tax++;
          q.played.push(k);log(g,q.name+' · '+cards[k][0]+' · +1 no custo da próxima '+(k==='IN-07'?'rota':'oferta'));
        }else q.hand.push(k);
      }
    }
    function begin(){
      const q=g.seats[g.index];g.turn++;
      if(q.restoring){q.restoring=false;if(!q.hp)q.hp=3;for(const u of q.team)u.hp=maxHP(q,u);}
      Object.assign(q,{pc:has(q,'RJ-06')?4:0,mv:has(q,'RJ-01')?3:0,prep:0,waterBonus:2,used:false,steps:0,wet:0,
        tax:0,trail:0,changed:false,won:false,free:false,grab:false,unlocked:false,capture:0,forest:0,river:0,paid:false,bottom:false,
        chased:false,tapped:[],visited:[],duels:[],shop:null,def:0,peek:false});
      if(q.item===4)q.pe++;
      if(has(q,'RJ-04'))q.pe+=2;
      if(q.item===1)q.expiry--;
      draw(q,5+2*has(q,'RJ-09')-2*has(q,'RJ-01')-Number(!!q.minus)+2*Number(leader(q).id===46));q.minus=false;
      log(g,'Turno '+g.turn+' · '+q.name);
    }
    function returnItem(q){
      const free=returns.filter(v=>g.goals[v]==null);
      const v=free[rnd(free.length)];g.goals[v]=q.item;
      log(g,items[q.item][0]+' voltou ao ponto '+(returns.indexOf(v)+1)+'.');setItem(q,null);
    }
    function closeShop(q){
      for(const k of q.shop??[])g[k.startsWith('P')?'potUsed':'relUsed'].push(k);
      q.shop=null;
    }
    function finish(){
      closeShop(current);
      current.discard.push(...current.played,...current.hand);current.played=[];current.hand=[];
      current.mv=current.pc=current.prep=current.trail=current.tax=0;
      current.lock=Math.max(0,current.lock-1);
      current.minus=current.item===6&&!current.wet;
      if(current.item===1 && current.expiry<=0)returnItem(current);
      if(has(current,'RJ-03'))current.team.forEach(u=>heal(current,u,3));
      if(current.item===2&&!current.restoring){
        leader(current).hp=Math.max(0,leader(current).hp-2);
        if(!leader(current).hp){lose(current);recover(current);}
      }
      g.index=(g.index+1)%g.seats.length;begin();
    }
    function lose(q){
      q.hp=Math.max(0,q.hp-1);
      log(g,q.name+' perdeu um coração.');
      if(q.hp && alive(q))promote(q,q.team.findIndex(u=>u.hp));
      else q.restoring=true;
    }
    function recover(q){
      if(!q.restoring)return;
      if(!q.hp){
        if(q.item!=null)returnItem(q);
        if(q.potions.length)(g.drops[q.pos]??=[]).push(...q.potions.splice(0));
        q.credit=0;q.pe=Math.ceil(q.pe/2);
        if(q.team.length>1)q.team.splice(q.team.findIndex(u=>!u.hp),1);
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
      if(k==='IN-10')ok(['pc','mv'].includes(d.choice),'Escolha um recurso.');
      if(k==='IN-02'&&d.swap!=null)ok(Number.isInteger(d.swap)&&g.offer[d.swap]&&g.stock.length,'Oferta indisponível.');
      p.pc+=card[2];p.played.push(k);hand.splice(i,1);
      log(g,p.name+' jogou '+card[0]+'.');
      let extra=0;
      if(k==='IN-01'||k==='OF-02')extra=2;
      if(k==='IN-02'){
        extra=1;
        if(d.swap!=null){g.stock.unshift(g.offer[d.swap]);g.offer[d.swap]=g.stock.pop();}
      }
      if(['IN-03','IN-04','IN-05','IN-06'].includes(k))p.pc++;
      if(k==='IN-04'&&p.deck.length)p.peek=true;
      if(['IN-05','OF-21','OF-22'].includes(k)&&d.other){
        hand.splice(hand.indexOf(d.other),1);
        if(k==='OF-22'){p.deck.unshift(d.other);p.bottom=true;}else{p.discard.push(d.other);p.paid=true;}
        if(k==='OF-21')extra=1;else draw(p,1);
      }
      if(k==='IN-06'&&p.steps)p.pc++;
      if(k==='IN-09'||k==='OF-63')p.pe++;
      if(k==='IN-10'){if(d.choice==='mv')extra=1;else p.pc++;}
      if(k==='OF-01')extra=p.steps?2:1;
      if(k==='OF-03'){extra=1;p.river++;}
      if(k==='OF-04'){extra=1;if(p.steps)p.forest++;}
      if(k==='OF-05')extra=[where,at[p.pos].terrain].includes('sombra')?2:1;
      if(k==='OF-06')extra=3;
      if(k==='OF-09')extra=p.item!=null?4:2;
      if(k==='OF-11')draw(p,1);
      if(k==='OF-13')draw(p,p.paid?2:1);
      if(k==='OF-15'){draw(p,1);if(p.wet)extra=1;}
      if(k==='OF-18'){draw(p,2);if(p.bottom)extra=1;}
      if(k==='OF-20'){const last=p.trail+p.tax;draw(p,3);if(p.gold)p.gold--;if(last<p.trail+p.tax)extra=1;}
      if(k==='OF-31')heal(p,target,1);
      if(k==='OF-32')heal(p,m,2);
      if(['OF-41','OF-42'].includes(k))p.prep=Math.min(3,p.prep+1);
      if(k==='OF-42')p.def++;
      const amount={'OF-51':1,'OF-52':where==='comerciante'?2:1,'OF-54':2,'OF-57':3}[k];
      if(amount){
        coins(p,amount);
        if(amount>=2&&has(p,'R-37')&&!p.tapped.includes(k.slice(0,2))){coins(p,1);p.tapped.push('OF');}
      }
      if(k==='OF-61'||k==='OF-66')p.capture++;
      if(k==='OF-66'&&d.choice==='prep'&&p.prep){p.prep--;p.capture++;}
      if(extra)p.mv+=extra+Number(p.team.some(u=>u.id===68));
    }
    function spend(n){ok(p.pc>=n,'Falta Poder de Compra. Jogue uma carta ou volte no próximo turno.');p.pc-=n;}
    function startFight(other){
      const f=g.fight={a:id,b:other?.id,moves:{},flees:{},n:1,step:'fight',who:id,marked:{},rev:{},fixed:{},mirror:{},hurt:false};
      if(other){
        if(other.item===1){f.step='refuse';f.who=other.id;}
        log(g,p.name+' desafiou '+other.name+'.');
      }else if(p.item===1)f.step='refuse';
      else wildDraw(f);
    }
    function wildDraw(f,choice){
      const max=g.evolutions>=4?3:g.evolutions?2:1;
      let t=choice??(max===1?1:roll(4));
      while(t===3&&max===2)t=roll(4);
      if(t===4){f.step='tier';return;}
      const order=[t-1,...Array.from({length:max},(_,i)=>i)];
      for(const k of order){
        if(!g.wild[k].length)g.wild[k]=shuffle(g.spent[k].splice(0));
        if(!g.wild[k].length)continue;
        f.wild=creature(g.wild[k].pop());f.step='fight';
        log(g,'Encontro · '+C[f.wild.id].name+' · forma '+(k+1));return;
      }
      delete g.fight;log(g,'Não há selvagens disponíveis.');
    }
    function endFight(f){
      if(f.wild){
        if(f.step==='capture'&&leader(current).id===0)leader(current).glow=true;
        if(!f.caught)g.spent[tier(f.wild.id)-1].push(f.wild.id);
        if(++g.encounters%10===0)g.wild.forEach((a,i)=>{a.push(...g.spent[i].splice(0));shuffle(a);});
      }
      delete g.fight;
      for(const k of [f.a,f.b])if(k&&seat(k).restoring)recover(seat(k));
      if(current.restoring)finish();
    }
    function resultFight(f){
      const other=seat(f.b);
      if(other && f.loser===other.id && other.item!=null && current.item==null && current.pc && current.pos===other.pos && alive(current)){
        f.step='steal';f.who=current.id;return;
      }
      endFight(f);
    }
    // Only resolved rolls are public. Keep the last exchange even after endFight.
    function exchange(f,a,b){
      return g.exchange={id:g.serial+1,n:f.n,units:[a,b].map(q=>({id:leader(q).id,hp:leader(q).hp,name:q.name})),rolls:[]};
    }
    function resolve(f){
      const wild={id:'wild',name:f.wild&&C[f.wild.id].name,team:[f.wild],relics:[]};
      const a=seat(f.a),b=seat(f.b)??wild;
      const arr=[a,b],moves=f.moves,event=exchange(f,a,b);
      const raw=q=>moves[q.id],m=q=>['flare','track'].includes(raw(q))?'hit':raw(q),unit=q=>C[leader(q).id];
      const where=at[a.pos],terrain=where.terrain==='sem-ambiente'?where.icon:where.terrain;
      const power=q=>unit(q).stats[0]+(m(q)==='hit'?1+4*has(q,'RJ-07'):0)+(q.item===2?2:q.item===5?-1:0)
        +Number(leader(q).id===24&&terrain==='agua')+2*Number(leader(q).id===5&&f.b&&terrain==='mata-fechada'&&m(q)==='guard'&&m(q===a?b:a)==='hit');
      const labels={hit:'Ataque',guard:'Defesa',run:'Fuga',charm:'Encanto',burst:'Preparo',stunned:'Enfeitiçado'};
      const desc=[labels[m(a)]+' × '+labels[m(b)]];
      for(const q of arr)if(m(q)==='run'){
        const r=roll(12);f.flees[q.id]=(f.flees[q.id]??0)+1;
        event.rolls.push(['Fuga',12,r,arr.indexOf(q)]);
        desc.push(q.name+' · fuga '+r);
        if(r+f.n>12){event.escape=arr.indexOf(q);
          if(q===current&&has(q,'R-17')&&!q.tapped.includes('run')){q.mv++;q.tapped.push('run');}
          log(g,desc.join(' · ')+' · escapou!');endFight(f);return;
        }
      }
      const next=()=>{f.last=desc.join(' · ');log(g,f.last);f.n++;f.moves={};};
      if(!f.stun)for(const q of arr)if(m(q)==='charm'){
        const r=roll(12);event.rolls.push(['Canto',12,r,arr.indexOf(q)]);desc.push(q.name+' · canto '+r);
        if(r>=(leader(q).id===8?10:terrain==='agua'?8:9)){event.charm=arr.indexOf(q);f.stun=(q===a?b:a).id;desc.push('Enfeitiçou!');next();return;}
      }
      let win;
      if(f.stun){win=f.stun===a.id?b:a;delete f.stun;}
      else{
        let x,y;
        for(let i=0;i<30;i++){
          x=(f.fixed[a.id]===f.n?12:roll(12))+power(a);y=(f.fixed[b.id]===f.n?12:roll(12))+power(b);
          event.rolls.push(['Poder',12,x-power(a),y-power(b)]);
          if(x!==y)break;
          f.fixed={};
        }
        if(x===y){desc.push('Empate');next();return;}
        const lower=x<y?a:b;
        if((lower.item===5||leader(lower).id===70)&&!f.mirror[lower.id]){
          f.mirror[lower.id]=true;
          if(lower===a){y=roll(12)+power(b);if(leader(lower).id===70)x=roll(12)+power(a);}
          else{x=roll(12)+power(a);if(leader(lower).id===70)y=roll(12)+power(b);}
          event.rolls.push(['Nova disputa',12,x-power(a),y-power(b)]);
          if(x===y){desc.push('Empate no novo lançamento');next();return;}
          desc.push('Nova disputa');
        }
        desc.push('D12 + Poder · '+x+' × '+y);win=x>y?a:b;
      }
      const lost=win===a?b:a,u=leader(lost);
      event.attacker=arr.indexOf(win);event.move=raw(win);
      const guard=m(lost)==='guard',evade=roll(20);
      event.rolls.push(['Esquiva',20,evade,arr.indexOf(lost)]);
      const ev=unit(lost).stats[2]+(guard?2+(lost.def||0):0);
      if(guard&&lost.def)lost.def=0;
      if(!has(lost,'RJ-03')&&!(has(lost,'RJ-07')&&m(lost)==='hit')&&evade+ev>20){
        event.dodge=true;desc.push(lost.name+' esquivou no D20 ('+evade+')');next();return;
      }
      const adv=[1,2].includes((elements.indexOf(unit(lost).el)-elements.indexOf(unit(win).el)+5)%5);
      const die=roll(4),second=adv?roll(4):0;let hit=adv?Math.max(die,second)+1:die;
      desc.push('Esquiva '+evade+'/20 · D4 '+die+(adv?' e '+second+' (+1)':''));
      if(f.rev[win.id]){hit++;delete f.rev[win.id];}
      const dice=adv?[die,second]:[die];
      if(has(win,'RJ-02')){const extra=roll(4);hit+=extra;dice.push(extra);}
      event.rolls.push(['Dano',4,...dice]);event.adv=adv;
      if(m(win)==='burst')hit+=2;
      if(['flare','track'].includes(raw(win))){
        leader(win).glow=false;
        if(raw(win)==='flare'){hit+=2;desc.push('Clarão +2');}else{f.track=true;desc.push('Rastro de fogo');}
      }
      if(!f.b&&win===a&&leader(a).id===1&&!f.brandUsed){f.brandUsed=f.brand=true;desc.push('Marca de Brasa');}
      if(!f.b&&lost===a)f.brand=false;
      const damage=Math.max(1,hit-Number(guard));
      event.damage=damage;u.hp=Math.max(0,u.hp-damage);
      if(lost===a)f.hurt=true;
      if(lost===a&&!f.b&&[1,2].includes(u.id)&&!f.marked[u.id]){f.rev[a.id]=true;f.marked[u.id]=true;}
      if(has(win,'RJ-02'))leader(win).hp=Math.max(0,leader(win).hp-2);
      desc.push((adv?'Vantagem! ':'')+unit(win).name+' causou '+damage+' de dano');
      next();
      if(!leader(win).hp){lose(win);if(!u.hp&&lost!==wild)lose(lost);endFight(f);return;}
      if(u.hp)return;
      if(win===current&&!win.won){
        win.won=true;win.mv+=2;win.credit=Math.min(5,win.credit+3);log(g,'Primeira vitória · +2 passos e +3 créditos.');
      }
      if(lost===wild){
        const text=unit(lost).reward;
        const num=re=>Number(text.match(re)?.[1]??0);
        const gold=num(/(\d+) moeda/i),pe=num(/(\d+) ponto[s]? de evolu/i),mv=num(/(\d+) (?:de )?movimento/i),pc=num(/(\d+) (?:de )?poder de compra/i);
        coins(a,gold);a.mv+=mv;a.pc+=pc;a.pe+=pe;a.prep=Math.min(3,a.prep+num(/(\d+) de preparo/i));draw(a,num(/compre (\d+) carta/i));
        log(g,'Recompensa · '+gold+' ouro · '+pe+' evolução · '+mv+' passos · '+pc+' compra');
        f.step='capture';f.who=a.id;return;
      }
      lose(lost);f.loser=lost.id;
      if(lost.restoring)resultFight(f);
      else{f.step='continue';f.who=lost.id;}
    }

    function battleAction(f){
      ok([f.a,f.b].includes(id)&&d.n===f.n&&d.step===f.step,'Confira a etapa do encontro.');
      ok(f.step==='fight'||f.who===id,'A decisão é do outro jogador.');
      const choice=d.choice;
      if(f.step==='tier'){
        ok([1,2,3].includes(choice)&&(choice<3||g.evolutions>=4),'Forma indisponível.');wildDraw(f,choice);
      }else if(f.step==='refuse'){
        if(choice==='no'){log(g,'O Gorro do Saci evitou a luta.');endFight(f);}
        else if(f.b)f.step='fight';else wildDraw(f);
      }else if(f.step==='continue'){
        if(choice==='stop'){resultFight(f);return;}
        ok(Number.isInteger(choice)&&p.team[choice]?.hp,'Escolha uma criatura de pé.');
        promote(p,choice);f.step='fight';f.loser=null;
      }else if(f.step==='steal'){
        const other=seat(f.b);
        if(choice==='yes'){
          spend(1);setItem(p,other.item);p.expiry=other.expiry;setItem(other,null);log(g,p.name+' tomou '+items[p.item][0]+'!');
        }
        endFight(f);
      }else if(f.step==='capture'){
        if(choice!=='stop'){
          ok(p.team.length<3||Number.isInteger(choice)&&p.team[choice],'Escolha quem liberar.');
          const n=roll(12),rare=mythical.includes(f.wild.id);
          const bonus=p.capture+Number(!!f.brand)+2*Number(!!f.track)+Number(p.item===3)+Number(p.team.some(u=>u.id===26))+3*has(p,'RJ-08')+Number(!f.hurt&&has(p,'R-45')&&!p.tapped.includes('clean'));
          p.capture=0;if(!f.hurt)p.tapped.push('clean');
          f.caught=rare?n>=11:n+bonus>=9;
          const e=exchange(f,p,{name:C[f.wild.id].name,team:[f.wild]});
          e.capture=f.caught;e.rolls.push(['Captura',12,n,0]);
          if(f.caught){
            if(p.team.length===3){
              const old=p.team.splice(choice,1)[0];if(C[old.id].reward)g.spent[tier(old.id)-1].push(old.id);
            }
            p.team.push(creature(f.wild.id));
            if(!leader(p).hp)promote(p,p.team.length-1);
          }
          log(g,'Captura · D12 '+n+(rare?'':' + '+bonus)+' · '+(f.caught?'sucesso!':'escapou.'));
          if(!f.caught&&has(p,'RJ-08')){
            leader(p).hp=Math.max(0,leader(p).hp-2);if(!leader(p).hp)lose(p);
          }
        }
        endFight(f);
      }else{
        ok(!f.moves[id] && f.stun!==id && ['hit','guard','run','charm','burst','fixed','flare','track'].includes(choice),'Escolha já registrada ou inválida.');
        if(['flare','track'].includes(choice))ok(leader(p).id===0&&leader(p).glow&&(choice!=='track'||!f.b),'Brilho indisponível.');
        if(choice==='charm')ok([6,8].includes(leader(p).id),'Sem encanto.');
        if(choice==='run'||choice==='guard')ok(!has(p,'RJ-05'),'A Fivela impede essa escolha.');
        if(choice==='run')ok(!f.b||p.item==null||!(f.flees[id]>=2),'Limite de fugas com objetivo.');
        if(choice==='fixed'){ok(has(p,'RJ-05')&&!f.fixed[id],'Fivela indisponível.');f.fixed[id]=f.n;}
        if(choice==='burst'){ok(p.prep>0,'Falta Preparo.');p.prep--;}
        f.moves[id]=choice==='fixed'?'hit':choice;
        if(!f.b)f.moves.wild='hit';
        if(f.stun)f.moves[f.stun]='stunned';
        if(f.moves[f.a]&&f.moves[f.b??'wild'])resolve(f);
      }
    }
    if(g.fight){
      ok(d.action==='fight','Resolva o combate antes de continuar.');battleAction(g.fight);g.serial++;return;
    }
    ok(player.id===current.id&&d.serial===g.serial,'Espere sua vez ou atualize a mesa.');
    const icon=at[p.pos].icon;
    if(p.pendingPact)ok(d.action==='pact'||d.action==='decline','Decida o pacto do jarro.');
    if(p.peek)ok(d.action==='peek','Decida o destino da carta do topo.');
    const ready=()=>ok(!p.hand.length,'Jogue todas as cartas da mão primeiro.');
    switch(d.action){
      case 'card':use(d.card);break;
      case 'peek':ok(p.peek&&p.deck.length,'Não há carta revelada.');if(d.choice==='bottom'){p.deck.unshift(p.deck.pop());p.bottom=true;}p.peek=false;break;
      case 'end':ready();finish();break;
      case 'buy':{
        const k=g.offer[d.slot];ok(Number.isInteger(d.slot)&&k,'Oferta indisponível.');
        const price=cards[k][1]+p.tax,credit=cards[k][1]>=7?Math.min(price,p.credit):0;
        spend(price-credit);p.credit-=credit;p.tax=0;p.discard.push(k);
        if(has(p,'R-40')&&cards[k][1]>=8&&!p.tapped.includes('buy')){coins(p,1);p.tapped.push('buy');}
        g.offer.splice(d.slot,1,...(g.stock.length?[g.stock.pop()]:[]));log(g,p.name+' adquiriu '+cards[k][0]+'.');break;
      }
      case 'walk':{
        const r=paths(g,p).find(x=>x.to===d.to);
        ok(r&&!r.locked&&p.mv>=r.cost,'Confira a tranca e os passos da rota.');
        closeShop(p);p.mv-=r.cost;p.waterBonus-=r.waterUse;p.steps++;p.trail=0;p.pos=r.to;
        if(r.bonus)p.chased=true;
        if(r.forest&&p.forest)p.forest--;
        if(r.water){
          if(p.river)p.river--;
          if(!p.wet&&p.item===6){draw(p,1);p.mv++;}
          if(++p.wet===2&&has(p,'R-03'))p.mv++;
        }
        if(at[p.pos].icon===battle)startFight();
        break;
      }
      case 'challenge':{
        const q=seat(d.target);
        ok(q&&q!==p&&q.pos===p.pos&&icon!=='santuario'&&!q.restoring&&!p.duels.includes(q.id),'Desafio indisponível.');
        spend(1);p.duels.push(q.id);startFight(q);break;
      }
      case 'rest':
        ready();ok(icon==='descanso','Procure um descanso.');spend(1);
        p.hp=Math.min(3,p.hp+1);p.team.forEach(u=>u.hp=maxHP(p,u));log(g,p.name+' descansou.');finish();break;
      case 'take':
        ok(g.goals[p.pos]!=null&&p.item==null,'Este objetivo não está disponível.');spend(3);
        setItem(p,g.goals[p.pos]);delete g.goals[p.pos];p.expiry=9;
        log(g,p.name+' encontrou '+items[p.item][0]+'!');break;
      case 'deliver':{
        ok(icon==='santuario'&&p.item!=null,'Entregue em um santuário.');spend(1);
        const [name,value]=items[p.item];p.delivered.push(p.item);setItem(p,null);player.score+=Number(value);
        log(g,p.name+' entregou '+name+' · +'+value+' pontos.');
        if(p.delivered.length>=3||g.seats.flatMap(q=>q.delivered).length===7){
          room.phase='finished';g.winners=p.delivered.length>=3?[id]:room.players.filter(q=>q.score===Math.max(...room.players.map(t=>t.score))).map(q=>q.id);
        }
        break;
      }
      case 'swap':
        ok(!p.changed&&!(p.item===3&&p.lock)&&Number.isInteger(d.target)&&d.target>0&&p.team[d.target]?.hp,'Troca de líder indisponível.');
        promote(p,d.target);p.changed=true;if(p.item===3)p.lock=2;break;
      case 'evolve':{
        const u=p.team[d.target];ok(icon==='santuario'&&Number.isInteger(d.target)&&u?.hp&&C[u.id].next!=null,'Evolua no santuário.');
        const next=C[u.id].next,cost=Number(C[next].up[1]);
        ok(p.pe>=cost,'Faltam pontos de evolução.');spend(1);p.pe-=cost;u.id=next;u.hp=maxHP(p,u);g.evolutions++;
        if(has(p,'R-47')&&!p.finalBonus&&C[next].next==null){coins(p,2);p.finalBonus=true;}
        log(g,p.name+' evoluiu para '+C[next].name+'!');break;
      }
      case 'open':{
        const pos=d.to,h=at[pos],remote=p.pos!==pos;
        ok(Number.isInteger(pos)&&g.loot[pos]?.length&&!p.visited.includes(pos),'Tesouro vazio ou já visitado.');
        if(remote){const path=reach(p).find(r=>r.to===pos);ok(path&&path.cost<=p.mv,'Fora do alcance.');p.mv-=path.cost;}
        spend(h.icon===camp?1:2);p.visited.push(pos);if(remote)p.grab=true;
        if(h.icon===camp&&has(p,'R-49')&&!p.tapped.includes('chest')){coins(p,1);p.tapped.push('chest');}
        if(g.pactAt[pos])p.pendingPact=g.pactAt[pos];
        const n=g.loot[pos].pop(),qty=[2,1,2,1,2,1,6,3,4,5,3,2][n];
        const key=['ouro','evolução','passos','compra','cura','carta'][n%6];
        switch(n%6){
          case 0:coins(p,qty);break;
          case 1:p.pe+=qty;break;
          case 2:p.mv+=qty;if(n===8)p.free=true;break;
          case 3:p.pc+=qty;break;
          case 4:p.team.forEach(u=>heal(p,u,qty));break;
          case 5:draw(p,qty);break;
        }
        log(g,p.name+' abriu '+(h.icon===camp?'um baú':'um jarro')+' · +'+qty+' '+key);break;
      }
      case 'decline':
        ok(p.pendingPact,'Não há pacto para recusar.');delete g.pactAt[p.pos];delete p.pendingPact;log(g,p.name+' recusou o pacto.');break;
      case 'pact':{
        const k=g.pactAt[p.pos];ok(k&&p.visited.includes(p.pos),'Abra o jarro antes.');
        p.relics.push(k);delete g.pactAt[p.pos];delete p.pendingPact;if(k==='RJ-06')p.gold=0;
        log(g,p.name+' aceitou '+pacts.find(v=>v[0]===k)[2]);break;
      }
      case 'shop':
        ok(icon==='comerciante'&&!p.shop,'Banca indisponível.');spend(1);p.shop=[];
        for(const key of ['pot','rel']){
          while(p.shop.filter(k=>k.startsWith(key==='pot'?'P':'R')).length<3){
            if(!g[key].length)g[key]=shuffle(g[key+'Used'].splice(0));
            if(!g[key].length)break;
            p.shop.push(g[key].pop());
          }
        }
        break;
      case 'trade':{
        const k=d.card,potion=k?.[0]==='P';
        ok(p.shop?.includes(k)&&p.gold>=cards[k][1]&&(!potion||p.potions.length<3),'Confira ouro e espaço na mochila.');
        p.gold-=cards[k][1];p.shop.splice(p.shop.indexOf(k),1);p[potion?'potions':'relics'].push(k);break;
      }
      case 'drink':
        ok(p.potions.includes(d.card),'Poção indisponível.');
        if(d.card==='P-01'){ok(p.team[d.target]?.hp,'Escolha uma criatura de pé.');heal(p,p.team[d.target],2);}
        if(d.card==='P-06')p.mv+=2;
        if(d.card==='P-20')p.pc+=3;
        g.potUsed.push(...p.potions.splice(p.potions.indexOf(d.card),1));break;
      case 'recover':
        ok(g.drops[p.pos]?.length&&p.potions.length<3,'Não há poções disponíveis ou a mochila está cheia.');spend(1);
        p.potions.push(g.drops[p.pos].pop());break;
      case 'call':
        ok(!p.used&&icon!=='santuario'&&leader(p).id===26,'Chamado indisponível.');p.used=true;startFight();break;
      case 'fuse':{
        ok(icon==='santuario'&&[27,63].every(k=>p.team.some(u=>u.hp&&u.id===k)),'Reúna os dois parceiros no santuário.');
        p.team=p.team.filter(u=>![27,63].includes(u.id));p.team.unshift(creature(68));break;
      }
      case 'open-path':
        ok(leader(p).id===68&&!p.used,'Caminho indisponível.');p.used=p.free=p.unlocked=true;break;
      default:ok(false,'Ação inválida.');
    }
    g.serial++;
  }
  return {view,act};
})();
export const seteView = sete.view;
export const seteAct = sete.act;
