import {seteData as D} from './dados.mjs';
import {status,conditions,once,removed} from './duelo-sete.mjs';
import {cards,replenish} from './feira.mjs';
const {creatures:C}=D;
const title=k=>cards[k][0],cost=k=>cards[k][1];
const byIndex=(arr,fn)=>arr.flatMap((v,i)=>fn(v,i)??[]);
const permutations=a=>a.length<2?[a]:a.flatMap((v,i)=>permutations(a.filter((_,j)=>j!==i)).map(rest=>[v,...rest]));
const branches={
  71:['1 Movimento','1 Evolução'],
  75:['1 moeda','1 Preparo'],
  77:['2 Movimentos','2 Evolução'],
  81:['2 Movimentos','1 Movimento e 1 Preparo'],
  82:['Curar 2','Comprar 1 carta e ganhar 1 Preparo'],
  83:['Remover 1 condição','2 Movimentos','Curar 1 do líder e ganhar 1 Movimento'],
  84:['2 moedas','Trocar 1 oferta','Consultar o topo pessoal'],
  85:['2 Preparo','+2 Esquiva na primeira troca'],
  86:['+2 na captura','1 Preparo e +2 Poder contra selvagem'],
  87:['Descartar 1 e comprar 2','Devolver 1 do descarte ao topo e ganhar 1 moeda'],
  88:['2 Evolução','Distribuir até 3 de cura','1 Evolução e 1 Preparo'],
  89:['3 Movimentos','2 Movimentos e duas travessias sem adicional de terreno'],
  90:['Pagar 2 moedas por 3 Evolução','3 moedas e desconto no comerciante'],
  91:['Preparar golpe de +3 de dano','1 Preparo e escudo de 2'],
  92:['Ordenar até 3 selvagens e ganhar 1 Movimento','Receber prêmio na primeira vitória selvagem'],
  93:['Descartar 1, comprar 3 e enviar 1 ao fundo','Recuperar do descarte até custo 6 e comprar 1'],
  94:['Preparar golpe de +3 e Atordoar','Preparar defesa para reduzir o dano a 1'],
  95:['4 Movimentos','4 moedas','3 Evolução','Comprar 3 e descartar 1'],
  96:['Pagar 2 moedas para curar 3 de cada criatura','Descartar 2 por 3 Preparo e +3 Poder']
};
export function takeDiscard(p,i,hand=false){
  const k=p.discard.splice(i,1)[0];
  p.recent=(p.recent||[]).filter(j=>j!==i).map(j=>j>i?j-1:j);
  if(hand){(p.recovered??=[]).push(k);if(once(p,33)&&cost(k)>=4)p.mv++}
  return k;
}
export function spendGold(p,n){p.gold-=n;p.spentGold=(p.spentGold||0)+n}
export function price(p,k,discount=false){
  return Math.max(1,cost(k)-Number(p.team[0].id===22)-(discount?2:0)-(p.effects?.discount||0));
}

// Queue entries are plain data. A pending choice survives a room snapshot.
// Only the acting player sees option labels and the associated card faces.
export function offers(g,p,ops,choice){
  const {move,draw,coins,drop,heal,maxHP,shuffle,ok,where,log}=ops;
  const u=p.team[0],e=p.effects??={},q=p.queue;
  const inn=where==='descanso',shop=where==='comerciante';
  const opt=(label,...steps)=>({label,steps});
  const add=(...steps)=>q.unshift(...steps);
  const ask=(question,opts,skip=false,reveal)=>{
    if(!opts.length)return;
    if(skip)opts.push(opt('Passar'));
    p.decision={kind:'offer',question,opts,reveal};
  };
  const use=(key,n=1)=>e[key]=(e[key]||0)+n;
  const hand=(text,fn,skip=false)=>ask(text,p.hand.map((k,i)=>fn(k,i)),skip);
  const prep=n=>p.prep=Math.min(3,p.prep+n+Number(p.played.length===1&&n>0&&once(p,8)));
  const money=n=>{
    coins(p,n);
    if(n>=2&&p.relics.includes('R-37')&&!p.tapped.includes('OF')){coins(p,1);p.tapped.push('OF')}
  };
  const walk=n=>{
    if(!n)return;
    p.mv+=n+Number(!p.galloped&&p.team.some(t=>t.hp&&t.id===68));p.galloped=true;
  };
  const recoverable=(k,n)=>cost(k)<=n&&!p.played.includes(k)&&!p.recovered?.includes(k);
  const wounded=t=>t.hp>0&&t.hp<maxHP(p,t);
  const ready=(n,i)=>{
    if(n===83&&i===0)return p.team.some(t=>status(t).length);
    if(n===84&&i===1)return g.stock.length&&g.offer.length;
    if(n===87)return i?p.discard.length:p.hand.length;
    if(n===89&&i===1)return p.item!=null;
    if((n===90||n===96)&&i===0)return p.gold>=2;
    if(n===96&&i===1)return p.hand.length>=2;
    if(n===93)return i?p.discard.some(k=>recoverable(k,6)):p.hand.length;
    return true;
  };
  if(choice!=null){
    const m=p.decision;
    ok(Number.isInteger(choice)&&m.opts[choice],'Escolha expirada.');
    delete p.decision;add(...m.opts[choice].steps);
  }
  while(q.length&&!p.decision){
    const [op,x,y,z]=q.shift();
    switch(op){
      case 'draw':draw(x);break;
      case 'tea':hand('Chá de Página Virada · enviar ao fundo?',(k,i)=>opt(title(k),['remove',i,'bottom']),true);break;
      case 'ink':ask('Tinta de Jenipapo · recuperar',byIndex(p.discard,(k,i)=>recoverable(k,Infinity)?opt(title(k),['retrieve',i,'hand']):[]));break;
      case 'refresh':
        hand('Remédio de Cabeça Fresca · descarte até 2',(k,i)=>opt(title(k),['remove',i,'discard'],...(x||p.hand.length===1?[['draw',x+1]]:[['refresh',1]])));
        if(x)p.decision.opts.push(opt('Parar e comprar 1',['draw',1]));break;
      case 'coin':money(x);break;
      case 'step':walk(x);break;
      case 'pay':spendGold(p,x);break;
      case 'prep':prep(x);break;
      case 'pe':p.pe+=x;break;
      case 'use':use(x,y);break;
      case 'forest':{
        const n=Number(x.slice(3));
        p.pc+=cards[x][2];p.galloped=false;
        const penalty=k=>k==='IN-07'||k==='IN-08';
        const relic=(allowed,label, ...payment)=>{
          if(e.foundRelic||!allowed||!ops.hasRelic()){
            log(title(x)+' · '+(e.foundRelic?'limite de relíquias atingido':!allowed?'condição não cumprida':'sem estoque'));return;
          }
          ask('Adquirir uma relíquia aleatória?', [opt(label,...payment,['relic'])],true);
        };
        switch(n){
          case 1:walk(p.wet?3:2);break;
          case 2:walk(2);if(p.steps)prep(1);break;
          case 3:walk(1);hand('Descartar por mais 2 movimentos e 1 Preparo?',(k,i)=>opt(title(k),['remove',i,'cost'],['step',2],['prep',1]),true);break;
          case 4:walk(2);if(ops.terrain==='agua')add(['draw',1]);break;
          case 5:{const count=p.team.filter(t=>t.hp).length;walk(count);if(count===3)money(1);break}
          case 6:ask(title(x),[opt('3 movimentos',['step',3]),opt('1 movimento e +2 Compra',['step',1],['buying',2])]);break;
          case 7:add(['draw',p.paid?2:1]);break;
          case 8:hand('Descartar por duas cartas?',(k,i)=>opt(title(k),['remove',i,'cost'],...(penalty(k)?[['coin',1]]:[]),['draw',2]),true);break;
          case 9:add(['draw',2],['put','bottom']);break;
          case 10:ask('Remover uma penalidade da partida?',byIndex(p.hand,(k,i)=>penalty(k)?opt(title(k),['remove',i,'banish'],['pe',1]):[]),true);break;
          case 11:ask('Recuperar uma ação inicial',byIndex(p.discard,(k,i)=>k.startsWith('IN-')&&!penalty(k)&&recoverable(k,Infinity)?opt(title(k),['retrieve',i,'hand']):[]));break;
          case 12:hand('Devolver ao topo por +2 Compra e 1 ouro?',(k,i)=>opt(title(k),['remove',i,'top'],['buying',2],['coin',1]),true);break;
          case 13:prep(1);use('watch',2);break;
          case 14:use('shield',2);if(p.item!=null)prep(1);break;
          case 15:use('power',p.paid?3:2);break;
          case 16:p.capture++;use('wildPower',2);break;
          case 17:ask(title(x),[opt('2 Preparo e +1 Poder',['prep',2],['use','power',1]),opt('3 de escudo',['use','shield',3])]);break;
          case 18:if(p.wildWins)add(['draw',2]);else prep(1);break;
          case 19:money(1);if(shop)p.pc+=2;break;
          case 20:p.pe+=where==='santuario'?2:1;break;
          case 21:if(inn)p.team.filter(t=>t.hp).forEach(t=>heal(p,t,2));else add(['heal',2]);break;
          case 22:walk(2);if(ops.terrain==='sombra')p.pc+=2;break;
          case 23:money(2);if(p.jarOpened)add(['draw',2]);break;
          case 24:walk(1);if(p.visited.length){p.pe++;money(1)}break;
          case 25:relic(p.gold>=5,'Pagar 5 ouro',['pay',5]);break;
          case 26:relic(p.wildWins&&p.gold>=3,'Pagar 3 ouro',['pay',3]);break;
          case 27:relic(where==='santuario'&&p.pe>=3,'Gastar 3 evolução',['pe',-3]);break;
          case 28:ask(title(x),[opt('2 ouro',['coin',2]),opt('+'+Math.min(3,p.relics.length)+' Compra',['buying',Math.min(3,p.relics.length)])]);break;
          case 29:if(g.stock.length)ask('Trocar uma oferta por 1 ouro?',g.offer.map((k,i)=>opt(title(k),['exchange',i],['coin',1])),true);break;
          case 30:hand('Descartar para ganhar Compra?',(k,i)=>opt(title(k),['remove',i,'cost'],['buying',cost(k)>=6?3:1]),true);break;
          case 31:ask(title(x),[opt('2 movimentos e 1 evolução',['step',2],['pe',1]),opt('+2 Compra e 1 carta',['buying',2],['draw',1])]);break;
          case 32:if(new Set(p.played.slice(0,-1)).size>=3){walk(2);p.pe++;prep(1)}break;
          case 33:walk(2);if(p.bought)add(['draw',1]);break;
          case 34:p.team.filter(t=>t.hp).forEach(t=>heal(p,t,1));if(p.wet)p.pc+=2;break;
          case 35:add(['draw',1]);if(p.bottom)walk(2);break;
          case 36:prep(1);add(['channel','Consultar o topo e ganhar +2 Compra',[['buying',2],['peek']]]);break;
          case 37:use('power',1);hand('Descartar por mais +2 Poder?',(k,i)=>opt(title(k),['remove',i,'cost'],['use','power',2]),true);break;
          case 38:use('shield',e.mixed?3:1);break;
          case 39:walk(p.item!=null?2:1);use('igapo',1);break;
          case 40:if(p.spentGold)walk(2);else money(1);break;
          case 41:p.pe++;add(['channel','Ganhar mais 2 evolução',[['pe',2]]]);break;
          case 42:relic(p.relics.length>=2&&p.gold>=4,'Pagar 4 ouro',['pay',4]);break;
          case 43:walk(2);if(new Set(p.team.filter(t=>t.hp).map(t=>C[t.id].el)).size>=2)add(['draw',1]);break;
          case 44:if(p.visited.length)add(['draw',1]);else if(g.stock.length)add(['swap',1,null,true]);break;
          case 45:hand('Descartar por movimento e Preparo?',(k,i)=>opt(title(k),['remove',i,'cost'],['step',1],['prep',1],...(penalty(k)?[['buying',2]]:[])),true);break;
          case 46:if(p.wet){money(3);p.pe+=2}else ask(title(x),[opt('3 ouro',['coin',3]),opt('2 evolução',['pe',2])]);break;
          default:throw Error('Ação da Mata inválida');
        }
        break;
      }
      case 'relic':ops.grantRelic();e.foundRelic=true;break;
      case 'altar':{
        switch(Number(x.slice(3))){
          case 1:walk(4);break;
          case 2:p.pe+=3;break;
          case 3:p.team.filter(t=>t.hp).forEach(t=>heal(p,t,3));break;
          case 4:prep(2);use('power',2);break;
          case 5:hand('Remover da partida',(k,i)=>opt(title(k),['remove',i,'banish']));break;
          case 6:money(5);break;
          case 7:add(['draw',3],['discard',1]);break;
          case 8:ops.grantRelic();break;
          case 9:p.capture+=2;prep(1);break;
          case 10:ask(title(x),[opt('3 movimentos e 1 ouro',['step',3],['coin',1]),opt('2 evolução e 1 Preparo',['pe',2],['prep',1])]);break;
          case 11:ask('Recuperar para a mão',byIndex(p.discard,(k,i)=>recoverable(k,6)?opt(title(k),['retrieve',i,'hand']):[]));break;
          case 12:walk(1);add(['swap',2,null,true]);break;
          case 13:walk(1);p.nextMove=(p.nextMove||0)+3;break;
          case 14:ask(title(x),[opt('3 Preparo',['prep',3]),opt('1 Preparo e 3 de escudo',['prep',1],['use','shield',3])]);break;
          case 15:walk(2);use('igapo',2);break;
          case 16:use('power',3);if(p.wildWins)prep(1);break;
          case 17:add(p.team.some(t=>t.hp&&status(t).length)?['clean',17]:['heal',2]);break;
          case 18:walk(2);use('watch',3);break;
          case 19:add(['draw',2],['whirl']);break;
          case 20:ask(title(x),[opt('3 ouro e 1 evolução',['coin',3],['pe',1]),opt('1 ouro e 2 evolução',['coin',1],['pe',2])]);break;
          case 21:walk(2);if(p.visited.length)money(2);else add(['draw',1]);break;
          case 22:ask(title(x),[opt('+4 Poder',['use','power',4]),opt('+2 na captura e 2 Preparo',['captureBonus',2],['prep',2])]);break;
          case 23:{const live=p.team.filter(t=>t.hp);p.pe+=live.length;if(live.length===3)live.forEach(t=>heal(p,t,1));break}
          case 24:{const count=new Set(p.team.filter(t=>t.hp).map(t=>C[t.id].el)).size;walk(count);if(count>=2)add(['draw',1]);break}
          case 25:add(['peek'],['draw',2]);break;
          case 26:ask(title(x),[opt('4 movimentos',['step',4]),opt('2 evolução e 3 movimentos no próximo turno',['pe',2],['laterMove',3])]);break;
          default:throw Error('Altar inválido');
        }
        break;
      }
      case 'captureBonus':p.capture+=x;break;
      case 'laterMove':p.nextMove=(p.nextMove||0)+x;break;
      case 'whirl':if(p.hand.length)ask('Para onde devolver uma carta?',[opt('Topo',['put','top']),opt('Fundo',['put','bottom'])]);break;
      case 'start':{
        const n=Number(x.slice(3));
        p.galloped=false;
        if([10,19,30,80,40,70].includes(n)){
          const count=n===80?2:1;
          const can=n===40?p.gold>=2:n===70?p.team.some(t=>t.hp>2):p.hand.length>=count;
          if(can){
            const payment=n===40?['pay',2]:n===70?['blood']:['discard',count,true];
            ask('Pagar o custo de '+title(x)+'?',[opt('Pagar e resolver',payment,['resolve',n]),opt('Descartar sem ganho',['fail'])]);
          }else add(['fail']);
        }else add(['resolve',n]);
        break;
      }
      case 'fail':{
        const k=p.played.pop();drop(k);log(title(k)+' descartada sem benefício.');break;
      }
      case 'remove':{
        const k=p.hand.splice(x,1)[0];
        if(y==='discard'||y==='cost'){
          drop(k);
          if(y==='cost'){p.paid=true;ops.discardCost(p,k,p.resolving)}
          else if(p.resolving&&once(p,34))p.pc++;
        }
        if(y==='banish'&&!p.brazier&&p.relics.includes('R-35')){p.brazier=true;p.pe+=2}
        if(y==='top')p.deck.push(k);
        if(y==='bottom'){p.deck.unshift(k);p.bottom=true;if(once(p,26))p.pc++}
        break;
      }
      case 'discard':
        hand('Descarte '+x+' carta(s)',(k,i)=>opt(title(k),['remove',i,y?'cost':'discard'],...(x>1?[['discard',x-1,y]]:[])));
        break;
      case 'put':hand(x==='top'?'Devolver ao topo':'Colocar no fundo',(k,i)=>opt(title(k),['remove',i,x]));break;
      case 'blood':
        ask('Perca 2 de Resistência',byIndex(p.team,(t,i)=>t.hp>2?opt(C[t.id].name+' · '+t.hp+' ♥',['lose',i]):[]));break;
      case 'lose':p.team[x].hp-=2;if(once(p,9))prep(1);break;
      case 'inspect':{
        if(ops.refill(p)){add(['inspect',x]);break}
        const seen=p.deck.splice(-x).reverse();
        if(seen.length>=2&&once(p,29))p.ticket=true;
        ask('Coloque uma carta na mão',seen.map((k,i)=>opt(title(k),['pick',seen,i])),false,{keys:seen,select:true});break;
      }
      case 'pick':{
        p.hand.push(x.splice(y,1)[0]);
        if(x.length===2)ask('Qual vai para o descarte?',x.map((k,i)=>opt(title(k),['bury',x,i])),false,{keys:x,select:true});
        else if(x.length===1){if(p.played.at(-1)==='OF-30')drop(x[0]);else{p.deck.unshift(x[0]);p.bottom=true;if(p.ticket)p.mv++}delete p.ticket}
        break;
      }
      case 'bury':if(p.ticket)p.mv++;delete p.ticket;drop(x[y]);p.deck.unshift(x[1-y]);p.bottom=true;break;
      case 'peek':{
        if(ops.refill(p)){add(['peek',x]);break}
        const k=p.deck.at(-1);
        if(k)ask('Topo · '+title(k),[opt('Manter'),...(x?[]:[opt('Mandar ao fundo',['sink'])])],false,{keys:[k]});
        break;
      }
      case 'sink':p.deck.unshift(p.deck.pop());p.bottom=true;break;
      case 'retrieve':{
        if(p.story)p.story.turn.retrieved=true;
        const k=takeDiscard(p,x,y==='hand');
        if(y==='hand')p.hand.push(k);else if(y==='bottom'){p.deck.unshift(k);p.bottom=true}else p.deck.push(k);
        break;
      }
      case 'return':
        ask(x?'Devolver ao topo · 1 moeda (será comprada primeiro)':'Devolver uma carta ao topo',
          p.discard.map((k,i)=>opt(title(k),...(x?[['pay',1]]:[]),['retrieve',i],...(!x&&p.gold?[['return',true]]:[]))),true);
        break;
      case 'swap':
        if(g.stock.length)ask('Trocar uma oferta sem pagar o custo de compra',byIndex(g.offer,(k,i)=>i!==y?opt(title(k),['exchange',i],...(x>1?[['swap',1,i,true]]:[])):[]),z);
        break;
      case 'exchange':replenish(g,x,true);
        if(p.story?.active.includes(36)&&!p.story.turn[36]&&g.stock.length&&g.offer[x]&&g.stock.at(-1)?.startsWith('OF-')&&g.offer[x].startsWith('OF-')){
          p.story.turn[36]=true;p.story.queue.push({type:'sieve',slot:x,list:[g.offer[x],g.stock.pop()]})
        }
        if(once(p,39)&&cost(g.offer[x])>cost(g.stock[0]))p.pc++;break;
      case 'clean':
        ask('Remover uma condição',byIndex(p.team,(t,i)=>t.hp?status(t).map(key=>opt(C[t.id].name+' · '+conditions[key],['cleanse',i,key,x])):[]),x===37);
        break;
      case 'cleanse':{
        const t=p.team[x];delete t.b[y];removed(p,true);
        if(z===17)heal(p,t,1);
        if(z===33){heal(p,t,1);prep(1)}
        if(z===37){spendGold(p,1);t.ward=true}
        break;
      }
      case 'heal':
        ask('Curar '+x+' · escolha a criatura',byIndex(p.team,(t,i)=>t.hp?opt(C[t.id].name+' · '+t.hp+'/'+maxHP(p,t),['restore',i,x,y]):[]));
        break;
      case 'restore':{
        const t=p.team[x];heal(p,t,y);
        if(z===40)ask('Remover também uma condição?',status(t).map(k=>opt(conditions[k],['cleanse',x,k])),true);
        break;
      }
      case 'share':
        ask('Distribuir cura · '+x+' restante(s)',byIndex(p.team,(t,i)=>wounded(t)&&i!==y?opt(C[t.id].name+' · '+t.hp+'/'+maxHP(p,t),
          ['restore',i,1],...(x>1?[['share',x-1,z?i:null,z]]:z?[['prep',1]]:[])):[]),true);
        break;
      case 'spendPrep':p.prep-=x;if(x>=2&&once(p,7))heal(p,u,1);break;
      case 'channel':if(p.prep)ask('Gastar 1 de Preparo?',[opt(x,['spendPrep',1],...y)],true);break;
      case 'wild':{
        const tiers=g.evolutions>=4?3:g.evolutions?2:1;
        const piles=byIndex(g.wild,(pile,i)=>i<tiers&&(pile.length||g.spent[i].length)?opt('Forma '+(i+1),['scout',i,x]):[]);
        if(piles.length===1)add(...piles[0].steps);else ask('Escolha o baralho selvagem',piles);
        break;
      }
      case 'scout':{
        if(!g.wild[x].length)g.wild[x]=shuffle(g.spent[x].splice(0));
        const top=g.wild[x].slice(-(y===62?1:y===65?2:3)).reverse();
        (e.seenWild??=[]).push(...top);
        const names=a=>a.map(id=>C[id].name).join(' → ');
        if(y===62){(e.tracks??=[]).push(top[0]);ask('Pegadas · '+names(top),[opt('Continuar')],false,{wild:top})}
        if(y===65)ask(names(top),[opt('Manter'),...(top.length===2?p.hand.map((k,i)=>opt('Inverter · descartar '+title(k),['remove',i,'cost'],['sort',x,[...top].reverse()])):[])],false,{wild:top});
        if(y===92)ask('Escolha a ordem a partir do topo',permutations(top).map(a=>opt(names(a),['sort',x,a])),false,{wild:top});
        break;
      }
      case 'sort':g.wild[x].splice(-y.length,y.length,...y.reverse());break;
      case 'supply':{
        spendGold(p,1);
        const shown=[];
        while(shown.length<2){
          if(!g[x].length)g[x]=shuffle(g[x+'Used'].splice(0));
          if(!g[x].length)break;
          shown.push(g[x].pop());
        }
        const choices=shown.flatMap((k,i)=>byIndex(p.shop,(v,j)=>v[0]===k[0]?opt(title(v)+' → '+title(k),['replace',x,shown,[i,j]]):[]));
        ask('Vale · '+shown.map(title).join(' e '),[...choices,opt('Manter vitrine',['replace',x,shown])],false,{keys:shown});break;
      }
      case 'replace':if(z)[y[z[0]],p.shop[z[1]]]=[p.shop[z[1]],y[z[0]]];g[x].unshift(...y.reverse());break;
      case 'choose':{
        const opts=byIndex(branches[x],(label,i)=>ready(x,i)&&i!==y?opt(label,['branch',x,i],...(y==null&&u.id===32&&!p.skills.double?[['choose',x,i]]:[])):[]);
        if(y!=null)for(const o of opts)o.steps.unshift(['double']);
        ask(y==null?'Escolha um efeito':'Trança de Dois Fios · escolher outro efeito?',opts,y!=null);
        break;
      }
      case 'double':p.skills.double=true;break;
      case 'branch':{
        p.choiceAction=true;
        switch(x){
          case 71:if(y)p.pe++;else walk(1);break;
          case 75:if(y)prep(1);else money(1);break;
          case 77:if(y)p.pe+=2;else walk(2);add(['channel',y?'+1 Movimento':'+1 Evolução',[[y?'step':'pe',1]]]);break;
          case 81:walk(y?1:2);if(y)prep(1);break;
          case 82:if(y){add(['draw',1]);prep(1)}else add(['heal',2]);break;
          case 83:if(!y)add(['clean']);else{walk(y===1?2:1);if(y===2)heal(p,u,1)}break;
          case 84:if(!y)money(2);else add([y===1?'swap':'peek']);break;
          case 85:if(y)use('watch',2);else prep(2);break;
          case 86:if(y){prep(1);use('wildPower',2)}else p.capture+=2;break;
          case 87:if(!y)add(['discard',1,true],['draw',2]);
            else ask('Recuperar no topo',p.discard.map((k,i)=>opt(title(k),['retrieve',i],['coin',1])));break;
          case 88:if(y===1)add(['share',3]);else{p.pe+=y?1:2;if(y)prep(1)}break;
          case 89:walk(y?2:3);if(y)use('bridge',2);break;
          case 90:if(!y){spendGold(p,2);p.pe+=3}else{money(3);if(shop)use('discount')}break;
          case 91:if(y){prep(1);use('shield',2)}else use('iron');break;
          case 92:if(!y){add(['wild',92]);walk(1)}else if(!p.wildWins)use('capybara');break;
          case 93:if(!y)add(['discard',1,true],['draw',3],['put','bottom']);
            else ask('Recuperar do descarte',byIndex(p.discard,(k,i)=>recoverable(k,6)?opt(title(k),['retrieve',i,'hand'],['draw',1]):[]));break;
          case 94:use(y?'lastGuard':'lastHit');break;
          case 95:if(!y)walk(4);if(y===1)money(4);if(y===2)p.pe+=3;if(y===3)add(['draw',3],['discard',1]);break;
          case 96:if(!y){spendGold(p,2);p.team.forEach(t=>heal(p,t,3))}
            else add(['discard',2,true],['prep',3],['use','power',3]);break;
        }
        break;
      }
      case 'resolve':{
        const distinct=new Set(p.played.slice(0,-1)).size;
        p.pc+=cards[p.played.at(-1)][2];
        if(branches[x]&&x!==75){add(['choose',x]);break}
        switch(x){
          case 1:walk(p.steps?2:1);break;
          case 2:walk(2);break;
          case 3:walk(1);p.river++;break;
          case 4:walk(1);if(p.steps)p.forest++;break;
          case 5:walk(ops.terrain==='sombra'?2:1);break;
          case 6:walk(3);break;
          case 7:walk(2);use('back');break;
          case 8:walk(3);use('waterTerrain');hand('Reduzir também a segunda rota de Água?',(k,i)=>opt('Descartar '+title(k),['remove',i,'cost'],['river']),true);break;
          case 9:walk(p.item!=null?4:2);break;
          case 10:walk(4);(e.shortcuts??=[]).push(p.steps+2);break;
          case 11:add(['draw',1]);break;
          case 12:add(['draw',1],['peek']);break;
          case 13:add(['draw',p.paid?2:1]);break;
          case 14:add(['inspect',2]);break;
          case 15:add(['draw',1]);if(p.wet)walk(1);break;
          case 16:add(['draw',2],['discard',1]);break;
          case 17:if(inn)add(['draw',2],['heal',1]);else add(['draw',1]);break;
          case 18:add(['draw',2],['afterDraw']);break;
          case 19:add(['draw',3],['put','top']);break;
          case 20:draw(3,true);if(p.gold)p.gold--;break;
          case 21:case 22:
            if(ops.other){add(['remove',p.hand.indexOf(ops.other),x===21?'cost':'bottom'],[x===21?'step':'draw',1])}
            else hand(x===21?'Descartar por 1 Movimento?':'Enviar ao fundo para comprar 1?',(k,i)=>opt(title(k),['remove',i,x===21?'cost':'bottom'],[x===21?'step':'draw',1]),true);
            break;
          case 23:hand('Descartar por 1 moeda e consultar o topo?',(k,i)=>opt(title(k),['remove',i,'cost'],['coin',1],['peek',true],...(cost(k)>=6?[['draw',1]]:[])),true);break;
          case 24:ask('Enviar do descarte ao fundo',p.discard.map((k,i)=>opt(title(k),['retrieve',i,'bottom'],['step',Number(cost(k)>=4)])));break;
          case 25:if(g.stock.length&&g.offer.length)hand('Devolver ao topo e trocar oferta?',(k,i)=>opt(title(k),['remove',i,'top'],['swap']),true);break;
          case 26:ask('Quantas cartas descartar e recomprar?',[1,2].filter(n=>p.hand.length>=n).map(n=>opt(n+' carta(s)',['discard',n,true],['draw',n],...(n===2?[['coin',1]]:[]))),true);break;
          case 27:{
            const opts=byIndex(p.discard,(k,i)=>recoverable(k,4)?opt(title(k),['retrieve',i,'hand']):[]);
            if(opts.length)hand('Descartar e recuperar uma carta de até 4?',(k,i)=>opt('Descartar '+title(k),['remove',i,'cost'],['memory',opts]),true);
            break;
          }
          case 28:add(['return',false]);break;
          case 29:hand('Remover da partida para comprar 1?',(k,i)=>opt('Remover '+title(k),['remove',i,'banish'],['draw',1],['pe',Number(cost(k)>=5)]),true);break;
          case 30:add(['inspect',3]);break;
          case 31:if(ops.target!=null)heal(p,p.team[ops.target],1);else add(['heal',1]);break;
          case 32:heal(p,u,2);break;
          case 33:add(['clean',33]);break;
          case 34:add(['share',2,null,true]);break;
          case 35:add(['heal',inn?3:2]);break;
          case 36:if(p.prep)ask('Reparo de Campo',[opt('Distribuir 3',['share',3]),opt('Gastar 1 Preparo e distribuir 5',['spendPrep',1],['share',5])]);else add(['share',3]);break;
          case 37:if(p.gold)add(['clean',37]);break;
          case 38:use('shield',2);add(['channel','Aumentar escudo para 3',[['use','shield']]]);break;
          case 39:if(p.mv&&p.team.some(wounded))ask('Pagar 1 Movimento para curar a equipe?',[opt('Curar',['camp'])],true);break;
          case 40:e.truce=true;add(['heal',5,40]);break;
          case 41:prep(1);break;
          case 42:prep(1);p.def++;break;
          case 43:prep(1);use('flee');break;
          case 44:use('oil');break;
          case 45:prep(1);use('pulse');break;
          case 46:hand('Descartar por 2 de Preparo e sofrer o recuo?',(k,i)=>opt(title(k),['remove',i,'cost'],['prep',2],['use','recoil']),true);break;
          case 47:use('spark');break;
          case 48:use('straw');break;
          case 49:use('chorus');break;
          case 50:use('thunder');break;
          case 51:money(1);break;
          case 52:money(shop?2:1);break;
          case 53:money(1);if(p.steps)p.pc++;if(p.mv)ask('Trocar 1 Movimento por outra moeda?',[opt('Trocar',['mine'])],true);break;
          case 54:money(2);break;
          case 55:money(1);if(p.spentGold)use('discount',2);break;
          case 56:money(2);ask('Converter ouro em Compra?', [1,2].filter(n=>p.gold>=n).map(n=>opt(n+' moeda(s)',['pay',n],['buying',n])),true);break;
          case 57:money(3);break;
          case 58:if(shop&&p.gold&&p.shop)ask('Revelar até 2 itens por 1 moeda',byIndex(['pot','rel'],pile=>p.shop.some(k=>k[0]===(pile==='pot'?'P':'R'))&&(g[pile].length||g[pile+'Used'].length)?opt(pile==='pot'?'Poções':'Relíquias',['supply',pile]):[]),true);break;
          case 59:money(p.spentGold>=2?4:2);break;
          case 60:money(5);e.noBuy=true;break;
          case 61:p.capture++;break;
          case 62:case 65:add(['wild',x]);break;
          case 63:p.pe++;break;
          case 64:walk(1);use('hunt');break;
          case 66:p.capture++;use('bait');break;
          case 67:p.pe+=p.wildWins?3:2;break;
          case 68:if(!p.attempts)use('tracker');break;
          case 69:p.pe+=3;use('learn');break;
          case 70:p.pe+=3;if(where==='santuario')add(['draw',1]);break;
          case 72:walk(1);if(shop)money(1);break;
          case 73:walk(1);if(p.healed>=2)prep(1);break;
          case 74:add(['swap',p.bought?2:1,null,true]);break;
          case 75:if(distinct>=2){walk(1);add(['choose',75])}break;
          case 76:add(['draw',p.jarOpened?2:1]);break;
          case 78:e.mail=true;break;
          case 79:if(distinct>=3){walk(2);money(1);add(['heal',2],['channel','Ganhar 1 Evolução',[['pe',1]]])}break;
          case 80:walk(3);money(3);p.pe+=2;add(['draw',2]);break;
          default:throw Error('Oferta sem efeito '+x);
        }
        break;
      }
      case 'river':use('waterTerrain');break;
      case 'memory':ask('Escolha no descarte',x);break;
      case 'afterDraw':if(p.bottom)walk(1);break;
      case 'camp':move(1);p.team.filter(wounded).forEach(t=>heal(p,t,2));break;
      case 'mine':move(1);money(1);break;
      case 'buying':p.pc+=x;break;
      default:throw Error('Etapa de oferta inválida');
    }
  }
  if(!q.length&&!p.decision)delete p.queue;
}
