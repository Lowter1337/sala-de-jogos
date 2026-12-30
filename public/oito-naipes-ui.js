const eightSuitNames = { olho: 'Olho', dente: 'Dente', faca: 'Faca', cadeado: 'Cadeado', cova: 'Cova', sangue: 'Sangue', osso: 'Osso', pendulo: 'Pêndulo' };
const eightSkillNames = { olho: 'Vigia', dente: 'Sobrepor', faca: 'Corte', cadeado: 'Trancafiado', cova: 'Reviver', sangue: 'Valor cheio ou metade', osso: 'Defesa absoluta', pendulo: 'Troca justa' };
function eightCardName(id) {
  const [suit, rank] = id.split('-');
  if (id === 'osso-a') return 'Bobo da Corte';
  return ({ a: 'Ás', j: 'Valete', q: 'Dama', k: 'Rei' }[rank] ?? rank) + ' de ' + eightSuitNames[suit];
}


const eightSuitGuide={
  olho:['2, 3, 6 e 7','Vigia: olhe 3 cartas do topo, escolha a ordem ou coloque no final do baralho'],
  dente:['2, 3, 4 e 5','Sobrepor: jogue outra carta por cima somando os valores'],
  faca:['2, 3, 5 e 6','corte: divida pela metade o valor da carta oposta'],
  cadeado:['5, 6, 7 e 8','Trancafiado: Carta oposta não pode ter um valor maior que 7'],
  cova:['2, 3, 4 e 5','Reviver: adicione o valor de uma carta descartada à escolha'],
  sangue:['10/5, 8/4, 6/3 e 4/2','Declare um dos valores ao soltar a carta. A escolha é definitiva.'],
  osso:['Todas, exceto o bobo (X)','defesa absoluta: negue qualquer habilidade adversária'],
  pendulo:['7/0, 8/0, 9/0 e 10/0','troca justa: roube uma carta adversária e em troca ele compra duas cartas']
};
const eightArt=id=>`<img src="/midia/oito-naipes/${id}.webp" draggable="false" alt="${id==='verso'?'Carta oculta':eightCardName(id)}">`;
const eightEmblem=[
  'M2 12Q12 0 22 12Q12 24 2 12ZM16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
  'M12 5C1-1 4 13 6 19S10 9 12 13S17 26 18 18S24 1 12 5Z',
  'M2 21L12 8L16 12Q9 21 2 21ZM11 7L17 13M14 9L20 2L22 4L16 11',
  'M5 10H19V21H5ZM8 10V7a4 4 0 1 1 8 0V10M12 14V17',
  'M5 21V10a7 7 0 1 1 14 0V21M2 21H22M12 7V16M9 10H15',
  'M12 2C10 7 5 11 5 15a7 7 0 1 0 14 0C19 11 14 7 12 2ZM9 15Q9 18 12 18',
  'M12 2V21M12 5Q2 1 4 12M12 9Q1 6 6 16M12 13Q2 12 9 19M12 5Q22 1 20 12M12 9Q23 6 18 16M12 13Q22 12 15 19',
  'M6 2L14 13M19 17a4 4 0 1 1-8 0a4 4 0 1 1 8 0M3 14Q5 20 9 21'
].map((path,i)=>`<svg data-n="${i}" viewBox="0 0 24 24"><path d="${path}"/></svg>`).join('');

function eightHud(state,esc){
  const {eight:t,players,me,host,practice,number,phase}=state;
  const btn=(key,text,disabled=false)=>`<button data-eight-action="${key}" ${disabled?'disabled':''}>${text}</button>`;
  if(t.legacy)return `<p>Esta partida usa as regras anteriores. ${host===me?btn('reset','Voltar à sala de espera'):'Aguarde o anfitrião reabrir a sala.'}</p>`;
  const {seats,me:i,result:r,effect:e}=t;
  const active=!r&&!e&&t.turn===i&&!practice?.done&&!practice?.eight.passed;
  const name=j=>esc(players[j].name);
  function board(j){
    const s=seats[j],own=j===i,points=r?r.totals[j]:s.total;
    const lane=(list,k)=>{
      const amount=list.reduce((sum,c)=>sum+c.value,0);
      return `<div class="nx-slot nx-lane" data-lane="${k}" data-key="l${j}-${k}" data-bend="${(k-2)*(own?1:-1)}" data-rise="${(k-2)**2*(own?1:-1)}">
        <small>${k+1}</small>${!list.length&&k>=3?'<span>aposte 1 moeda</span>':''}
        ${s.locks?.includes(k)?'<strong class="nx-chain">⛓ 7</strong>':''}
        ${list.map((c,n)=>`<div class="nx-placed" data-offset="${(n-list.length+1)*Math.min(10,40/list.length)}%" title="${eightCardName(c.id)} · ${c.value}">${eightArt(c.id)}${c.stolen?'<div class="nx-stolen">'+eightArt(c.stolen.id)+'</div><em>0 + '+c.value+'</em>':''}${c.parts?'<em title="'+[c,...c.parts].map(p=>eightCardName(p.id)).join(' + ')+'">Fusão ×'+(1+c.parts.length)+'</em>':''}${c.canFuse?'<small class="nx-more" title="Pode absorver outra carta">＋</small>':''}</div>`).join('')}
        ${list.length?`<b data-sum="${amount}">${amount}</b>`:''}</div>`;
    };
    return `<section class="nx-board ${own?'nx-own':'nx-away'} ${!r&&(e?.owner??t.turn)===j?'nx-lit':''}" data-seat="${j}">
      <div class="nx-lanes">${s.slots.map(lane).join('')}</div>
      <div class="nx-base">
        <button class="nx-slot nx-deck" data-key="deck${j}" ${own?'data-eight-action="eight-draw"':''} ${own&&active&&t.canDraw?'':'disabled'}>${s.stock?eightArt('verso'):''}<span>deck · ${s.stock}</span></button>
        <div class="nx-seal" aria-hidden="true">${eightEmblem}</div>
        <button class="nx-slot nx-pile" data-key="pile${j}" data-pile="${j}">${s.discard.length?eightArt(s.discard.at(-1)):''}<span>descarte · ${s.discard.length}</span></button>
      </div>
      <div class="nx-person"><strong>${name(j)}</strong><span><i class="nx-coin"></i> <b data-key="coins${j}">${s.coins}</b> moedas</span><small>Aposta · ${r?r.bets[j]:s.bet}</small>
      ${!own?`<div class="nx-backs" data-key="hand${j}">${eightArt('verso').repeat(s.count)}</div>`:''}</div>
      <div class="nx-score"><small>${(r?r.blackjack[j]:s.blackjack)?'BLACKJACK':'SOMA'}</small><strong data-key="total${j}" class="${points===21?'perfect':points>21?'bust':''}">${points}</strong>
      ${r?'':s.stopped?'<b data-key="stop'+j+'">Parado</b>':own?btn('eight-stop','Parar',!active||!t.canStop||practice):''}</div>
    </section>`;
  }
  let message=e?e.owner===i?'Escolha na carta':'Aguardando a escolha de '+name(e.owner):t.turn!==i?'Vez de '+name(t.turn):
    t.hand.length===3?'Jogue uma das três cartas':seats[i].compensated?'Jogue uma carta ou encerre a vez':!t.canPlay?'Sua vez · compre no deck':!t.hand.length?'Sua vez · compre no deck':!t.lanes.some(Boolean)?'Sem reta disponível · você pode parar':'Sua vez · arraste uma carta'+(t.canDraw?' ou compre outra':'');
  const lesson=practice?.eight;
  if(lesson)message=lesson.passed?(practice.done?'Treino concluído':btn('eight-lesson-next',practice.step+1===lesson.total?'Concluir treino':'Próxima etapa')):lesson.name;
  if(r)message=(r.both?'Estouro duplo · apostas devolvidas':r.winner==null?'Empate · apostas devolvidas':name(r.winner)+' recebeu '+r.paid[r.winner]+' moedas')+
    (r.blackjack.some(Boolean)?' · Blackjack':r.tiebreak?' · maior carta na mesa '+r.largest.join(' × '):'')+(r.burned?' · '+r.burned+' fora do jogo':'');
  const summary=phase==='finished'?(seats.every(s=>!s.coins)?'Ambos sem moedas':name(seats[0].coins?0:1)+' venceu a partida'):message;
  return `<div class="nx eight-table">
    ${board(1-i)}
    <div class="nx-middle"><span>Rodada ${number}</span><strong data-key="pot"><i class="nx-coin"></i> Pote · ${r?0:seats[0].bet+seats[1].bet}</strong><span role="status">${summary}</span>
    ${active&&seats[i].compensated&&t.hand.length<3?btn('eight-pass','Encerrar vez'):''}
    ${r?(host===me?btn(phase==='finished'?'reset':'next',phase==='finished'?'Nova partida':'Próxima rodada'):'Aguarde o anfitrião'):''}</div>
    ${board(i)}
    <div class="nx-hand eight-command ${t.hand.length===3?'nx-urgent':''}" data-key="hand${i}">
    ${t.hand.map(({id},n)=>`<button class="nx-held" data-hand="${n}" data-angle="${(n-(t.hand.length-1)/2)*6}deg" aria-label="${eightCardName(id)}">${eightArt(id)}</button>`).join('')||'<small>Mão vazia</small>'}
    </div>
    ${lesson?`<p class="nx-tip">${esc(lesson.tip)}</p>`:''}
    ${phase==='finished'?`<p>${message}</p>`:''}
  </div>`;
}


function eightCaptureTable(root){
  const nodes={};
  for(const el of root.querySelectorAll('[data-key]')){
    nodes[el.dataset.key]={rect:el.getBoundingClientRect(),locked:!!el.querySelector('strong'),html:[...el.querySelectorAll('img')].at(-1)?.outerHTML,
      n:Number(el.querySelector('[data-sum]')?.textContent??el.textContent)};
  }
  return {nodes,rev:root.querySelector('.nx')?.dataset.rev};
}
function eightMount(root,state,send,previous){
  const t=state.eight,i=t.me,e=t.effect,me=t.seats[i];
  const find=sel=>root.querySelector(sel),key=k=>find('[data-key="'+k+'"]');
  const dispatch=(action,extra={})=>send(action,{rev:t.rev,...extra});
  root.querySelectorAll('[data-eight-action]').forEach(el=>{
    el.onclick=()=>dispatch(el.dataset.eightAction);
  });
  if(t.legacy)return;
  const table=find('.nx');table.dataset.rev=t.rev;
  for(const attr of ['n','bend','rise','offset','angle'])for(const el of root.querySelectorAll('[data-'+attr+']')){
    el.style.setProperty('--'+(attr==='n'?'i':attr),el.dataset[attr]);
  }
  const active=!e&&!t.result&&t.turn===i&&!state.practice?.eight.passed&&!state.practice?.done;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animate=(node,frames,ms=420)=>{
    if(!node||reduce)return;
    const fx=node.animate(frames,{duration:ms,easing:'ease-out'});
    fx.id='eight';return fx;
  };
  const skip=()=>document.getAnimations().filter(a=>a.id==='eight').forEach(a=>a.finish());
  table.addEventListener('pointerdown',skip,true);
  function fly(content,from,to,extra=''){
    if(!from||!to||!content||reduce)return;
    const ghost=document.createElement('div');
    ghost.className='nx-float '+extra;ghost.innerHTML=content;
    const width=Math.min(from.width,from.height*.7);
    const dx=to.left+to.width/2-from.left-from.width/2,dy=to.top+to.height/2-from.top-from.height/2;
    Object.assign(ghost.style,{left:from.left+(from.width-width)/2+'px',top:from.top+'px',width:width+'px'});
    document.body.append(ghost);
    const fx=animate(ghost,[{transform:'scale(1.02)'},{transform:'translate('+dx+'px,'+dy+'px) rotate('+ (to.angle||0)+'deg) scale(.93)'}],480);
    fx.onfinish=()=>ghost.remove();
  }
  const pulse=node=>animate(node,[{filter:'brightness(2)',scale:1.17},{filter:'none',scale:1}]);
  const prior=previous.nodes;
  for(const j of [0,1]){
    const badge=find('[data-seat="'+j+'"] .nx-score');
    if(t.seats[j].blackjack&&previous.nodes['total'+j]?.n!==21)
      animate(badge,[{scale:.95},{scale:1.15,filter:'drop-shadow(0 0 13px gold)'},{scale:1}],560);
    if(previous.nodes['stop'+j]&&!t.seats[j].stopped)pulse(badge);
    for(const n of root.querySelectorAll('[data-seat="'+j+'"] .nx-lane')){
      if(prior[n.dataset.key]?.locked&&!n.querySelector('strong')){
        animate(n,[{filter:'brightness(2)',rotate:'-7deg'},{filter:'brightness(1)',rotate:'0deg'}]);
      }
    }
  }
  if(previous.rev!==String(t.rev)){
    for(const node of root.querySelectorAll('[data-key]')){
      const id=node.dataset.key,before=prior[id];
      if(!before||!(/^(coins|total|l\d)/.test(id)))continue;
      if(id.startsWith('l')&&!node.querySelector('[data-sum]'))continue;
      const el=node.querySelector('[data-sum]')||node;
      const end=Number(el.textContent);
      if(!Number.isFinite(end)||end===before.n||!Number.isFinite(before.n))continue;
      pulse(el);
      if(!reduce){
        const tick=performance.now();
        const count=now=>{
          const p=Math.min(1,(now-tick)/390);
          el.textContent=Math.round(before.n+(end-before.n)*(1-(1-p)**3));
          if(p<1&&el.isConnected&&!jumped)requestAnimationFrame(count);else el.textContent=end;
        };
        let jumped=false;table.addEventListener('pointerdown',()=>jumped=true,{once:true});requestAnimationFrame(count);
      }
    }
    for(const ev of t.events){
      const j=ev.owner,l='l'+j+'-'+ev.lane,node=key(l);
      const move=(a,b,art)=>{
        const lane=key(b),to=lane?.getBoundingClientRect();
        if(to&&lane.dataset.bend)to.angle=Number(lane.dataset.bend)*5;
        fly(art||prior[a]?.html,prior[a]?.rect??key(a)?.getBoundingClientRect(),to);
      };
      switch(ev.type){
        case 'draw':move('deck'+j,'hand'+j,eightArt(j===i?t.hand.at(-1)?.id||'verso':'verso'));break;
        case 'play':move('hand'+j,l,eightArt(ev.id));pulse(node?.lastElementChild);break;
        case 'discard':move('hand'+j,'pile'+j,eightArt(t.seats[j].discard.at(-1)));break;
        case 'replace':move('deck'+j,'hand'+j,eightArt(j===i?t.hand.at(-1)?.id||'verso':'verso'));break;
        case 'fuse':animate(node,[{scale:.84,filter:'brightness(2)'},{scale:1.08},{scale:1}],510);break;
        case 'steal':move('l'+(1-j)+'-'+ev.lane,l);animate(node,[{rotate:'-15deg'},{rotate:'17deg'},{rotate:'0deg'}]);break;
        case 'lock':case 'cut':case 'shield':{
          const mark=document.createElement('em');mark.className='nx-hit '+ev.type;
          mark.textContent=ev.type==='shield'?'Defesa':ev.type==='lock'?'⛓':'';
          node.append(mark);
          animate(mark,[{scale:.2,opacity:1},{scale:1.15,opacity:1},{scale:1,opacity:0}],570);
          setTimeout(()=>mark.remove(),575);pulse(node);break;
        }
        case 'stamp':pulse(node?.querySelector('b'));break;
        case 'revive':move('pile'+j,l,eightArt(ev.id));pulse(node);break;
        case 'shuffle':move('pile'+j,'deck'+j,eightArt('verso'));animate(key('deck'+j),[{rotate:'-12deg'},{rotate:'11deg'},{rotate:'0deg'}]);break;
        case 'bet':case 'settle':
          for(const k of [0,1]){
            if(ev.type==='bet'&&(j==null||j===k||t.seats[k].coins!==prior['coins'+k]?.n))move('coins'+k,'pot','<i class="nx-coin"></i>');
            if(ev.type==='settle'){
              if(t.result.paid[k])move('pot','coins'+k,'<i class="nx-coin"></i>');
              for(const [n,c] of ev.sweep.filter(c=>c.from===k).entries()){
                const start=prior['l'+k+'-'+c.lane]?.rect;
                if(start)fly(eightArt(c.id),{left:start.left+n*4,top:start.top-n*3,width:start.width,height:start.height},key((c.deck?'deck':'pile')+c.origin).getBoundingClientRect());
              }
            }
          }
          if(t.result?.burned){
            const coins=document.createElement('span');
            coins.innerHTML='<i class="nx-coin"></i>'.repeat(t.result.burned);
            key('pot').append(coins);
            animate(coins,[{opacity:1},{opacity:0}],460);
            setTimeout(()=>coins.remove(),470);
          }
      }
    }
    for(const node of root.querySelectorAll('.bust'))animate(node.closest('.nx-board'),[{background:'#9228',translate:'-5px'},{translate:'6px'},{translate:'-4px'},{translate:'0'}]);
  }
  function popup(anchor,html,closeable=false){
    const box=document.createElement('dialog');box.className='nx-popup';box.id='eight-effect';
    box.innerHTML=html;root.append(box);
    if(!closeable)box.oncancel=ev=>ev.preventDefault();
    box.onclose=()=>box.remove();
    box.showModal();
    const rect=anchor.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight;
    box.style.left=Math.max(6,Math.min(innerWidth-w-6,rect.left+rect.width/2-w/2))+'px';
    box.style.top=Math.max(6,Math.min(innerHeight-h-6,rect.top+rect.height/2-h/2))+'px';
    animate(box,[{scale:.84,opacity:.3},{scale:1,opacity:1}],300);
    return box;
  }
  function buttons(anchor,question,options,cb,art=''){
    const dlg=popup(anchor,art+'<strong>'+question+'</strong><div class="nx-picks">'+options.map(o=>'<button>'+o+'</button>').join('')+'</div>');
    dlg.querySelectorAll('button').forEach((b,n)=>b.onclick=()=>{dlg.close();cb(n)});
  }
  const showArt=id=>'<div class="nx-sample">'+eightArt(id)+'</div>';
  for(const pile of root.querySelectorAll('[data-pile]'))pile.onclick=()=>{
    const list=t.seats[+pile.dataset.pile].discard;
    const dlg=popup(pile,'<strong>Descarte · '+list.length+'</strong><div class="nx-spread">'+list.map(showArt).join('')+'</div><button>Fechar</button>',true);
    dlg.querySelector('button').onclick=()=>dlg.close();
  };
  function pointer(source,targets,accept,show,drop){
    source.onpointerdown=ev=>{
      if(!ev.isPrimary||ev.button!==0||!accept())return;
      const start=source.getBoundingClientRect();
      let copy,over;
      source.setPointerCapture(ev.pointerId);
      source.onpointermove=m=>{
        if(!copy&&Math.hypot(m.clientX-ev.clientX,m.clientY-ev.clientY)<5)return;
        if(!copy){
          copy=document.createElement('div');copy.className='nx-float';
          copy.innerHTML=source.querySelector('img')?.outerHTML||eightArt('verso');
          copy.style.width=start.width+'px';
          (source.closest('dialog')||table).append(copy);
          source.classList.add('nx-source');targets.forEach(el=>el.classList.add(show(el)?'nx-ok':'nx-no'));
        }
        copy.style.left=m.clientX-start.width/2+'px';copy.style.top=m.clientY-start.height/2+'px';
        over?.classList.remove('nx-over');
        const hit=document.elementFromPoint(m.clientX,m.clientY);
        over=targets.find(el=>el.contains(hit)&&show(el));over?.classList.add('nx-over');
      };
      source.onpointerup=source.onpointercancel=up=>{
        source.onpointermove=source.onpointerup=source.onpointercancel=null;
        if(!copy)return;
        source.classList.remove('nx-source');targets.forEach(el=>el.classList.remove('nx-ok','nx-no','nx-over'));
        const end=copy.getBoundingClientRect();copy.remove();
        source.onclick=event=>event.preventDefault();
        setTimeout(()=>source.onclick=initial,50);
        if(over&&up.type==='pointerup')drop(over);
        else fly(source.querySelector('img')?.outerHTML,end,start);
      };
    };
    const initial=source.onclick;
  }
  const hand=key('hand'+i),deck=key('deck'+i),pile=key('pile'+i);
  if(state.practice&&t.hand.length)deck.disabled=true;
  if(!deck.disabled)pointer(deck,[hand],()=>true,()=>true,()=>dispatch('eight-draw'));
  for(const source of root.querySelectorAll('[data-hand]')){
    const id=t.hand[+source.dataset.hand].id;
    const lanes=[...root.querySelectorAll('.nx-own [data-lane]')];
    const can=el=>el===pile?t.canDiscard&&!state.practice:t.canPlay&&t.hand[+source.dataset.hand].lanes[+el.dataset.lane]&&(!state.practice||state.practice.eight.slot===+el.dataset.lane);
    function place(el){
      if(el===pile)return buttons(el,'descartar por 1 moeda?',['Sim','Não'],n=>{
        if(!n)dispatch('eight-discard',{card:id,confirm:true});else fly(eightArt(id),el.getBoundingClientRect(),source.getBoundingClientRect());
      },showArt(id));
      const slot=+el.dataset.lane;
      const play=()=>dispatch('eight-play',{card:id,slot,confirm:true});
      if(slot>=3&&!me.slots[slot].length){
        buttons(el,t.seats[1-i].coins?'Apostar 1 moeda de cada jogador?':'Só você aposta 1 moeda. Confirmar?',['Sim','Não'],n=>{
          if(!n)play();else fly(eightArt(id),el.getBoundingClientRect(),source.getBoundingClientRect());
        },showArt(id));
      }else play();
    }
    pointer(source,[...lanes,pile],()=>active,can,place);
    source.onkeydown=ev=>{
      if(!active)return;
      const target=ev.key==='Delete'?pile:lanes[Number(ev.key)-1];
      if(target&&can(target))place(target);
    };
  }
  if(!e||e.owner!==i)return;
  const anchor=key('l'+i+'-'+e.lane);
  const answer=extra=>dispatch('eight-resolve',extra);
  const placed=me.slots[e.lane][0];
  const art=showArt(placed?.parts?.at(-1)?.id||placed?.id||'verso');
  if(e.kind==='cadeado')buttons(anchor,'Trancar a reta até o fim da rodada?',['Sim','Não'],k=>answer({choice:k===0}),art);
  if(e.kind==='value'){
    buttons(anchor,'Declare o valor',e.values,k=>answer({choice:e.values[k]}),art);
    if(e.values.length===2)find('.nx-picks').classList.add('nx-blood');
  }
  if(['faca','pendulo'].includes(e.kind))buttons(anchor,e.kind==='faca'?'cortar?':'roubar?',['Sim','Não'],k=>answer({choice:k===0}),art);
  if(e.kind==='cova'||e.kind==='replace'){
    const revive=e.kind==='cova',list=revive?me.discard:e.cards;
    const box=popup(anchor,'<strong>'+(revive?'Reviver · escolha o valor':'Escolha uma carta para guardar na mão')+'</strong><div class="nx-spread">'+list.map(id=>'<button>'+eightArt(id)+'</button>').join('')+'</div>');
    box.querySelectorAll('button').forEach((el,choice)=>{
      if(!revive){
        el.disabled=!e.allowed.includes(choice);
        el.style.rotate=(choice===0?-4:4)+'deg';
      }
      animate(el,[{translate:'0 70px',rotate:'-9deg'},{translate:'0 0',rotate:'0deg'}]);
      el.onclick=()=>{
        box.close();
        if(revive||list.length===1)return answer({choice,destination:'discard'});
        buttons(anchor,'Para onde vai a outra carta?',['Descarte','Fundo do baralho'],k=>answer({choice,destination:k?'deck':'discard'}),showArt(list[1-choice]));
      };
    });
    const skip=document.createElement('button');
    skip.textContent=revive?'Não reviver':'Recusar compensação';
    skip.onclick=()=>{box.close();answer({choice:null})};
    box.append(skip);
  }
  if(e.kind==='olho'){
    const box=popup(anchor,'<strong>Vigia · a primeira carta sai primeiro</strong><div class="nx-peek"></div><div class="nx-bottom">Arraste para cá · fundo do baralho</div><button class="nx-ready">Pronto</button><button class="nx-skip">Manter a ordem original</button>');
    const top=box.querySelector('.nx-peek'),bottom=box.querySelector('.nx-bottom');
    e.cards.forEach((id,n)=>{
      const el=document.createElement('button');
      el.dataset.order=n;el.innerHTML=eightArt(id);top.append(el);
      const from=deck.getBoundingClientRect(),to=el.getBoundingClientRect();
      animate(el,[{translate:(from.left-to.left)+'px '+(from.top-to.top)+'px',scale:.4},{translate:'0 0',scale:1}]);
    });
    const cards=[...top.children];
    cards.forEach((el,k)=>el.style.rotate=((k-(cards.length-1)/2)*6)+'deg');
    cards.forEach(el=>pointer(el,[...cards,top,bottom],()=>true,a=>a!==el,to=>{
      if(to===bottom||to===top)to.append(el);
      else{
        const siblings=[...to.parentNode.children],later=siblings.indexOf(el)<siblings.indexOf(to);
        to.parentNode.insertBefore(el,later?to.nextSibling:to);
      }
      animate(el,[{translate:'0 -30px',scale:1.1},{translate:'0 0',scale:1}]);
    }));
    const order=row=>[...row.children].map(el=>+el.dataset.order);
    box.querySelector('.nx-skip').onclick=()=>{
      box.close();answer({top:e.cards.map((_,n)=>n),bottom:[]});
    };
    box.querySelector('.nx-ready').onclick=()=>{
      for(const el of cards)fly(el.innerHTML,el.getBoundingClientRect(),deck.getBoundingClientRect());
      box.close();answer({top:order(top),bottom:order(bottom)});
    };
  }
}

function eightSuitLobby(snapshot, escape) {
  const {options,choices,first,picker,ready}=snapshot.eightLobby;
  const name=i=>escape(snapshot.players[i].name);
  const step=choices.reduce((n,c)=>n+c.suits.length,0);
  const mine=choices[picker]?.id===snapshot.me;
  const status=ready?'Baralhos prontos':first==null?'A moeda decide quem escolhe primeiro':(mine?'Sua vez':name(picker)+' escolhe')+' · '+(step+1)+' de 4';
  return `<section class="eight-suit-form"><fieldset><legend>Escolha de naipes</legend>
    <div class="nx-draft"><span class="nx-toss">${first==null?'✦':first===0?'☀':'☾'}</span>
    <div><strong role="status">${status}</strong><p>${first==null?'Uma pessoa escolhe um naipe, a outra escolhe dois e a primeira fecha a seleção.':[first,1-first,1-first,first].map((j,k)=>'<span class="'+(step===k?'nx-current':'')+'">'+name(j)+'</span>').join(' → ')}</p></div>
    ${first==null&&snapshot.me===snapshot.host?'<button class="primary" type="button" data-toss '+(choices.length<2?'disabled':'')+'>Jogar moeda</button>':''}</div>
    <div class="eight-suit-options">${options.map(suit=>{
      const owner=choices.findIndex(c=>c.suits.includes(suit));
      const [ranks,description]=eightSuitGuide[suit];
      return '<button type="button" class="eight-suit-option '+(owner>=0?'nx-taken':'')+'" data-suit="'+suit+'" '+(!mine||owner>=0?'disabled':'')+'>'+
        eightArt(suit+'-'+({olho:2,dente:3,faca:5,cadeado:7,cova:4,sangue:10,osso:9,pendulo:8})[suit])+
        '<span><strong>'+eightSuitNames[suit]+' · '+(owner>=0?name(owner):eightSkillNames[suit])+'</strong><small>'+ranks+'</small><span>'+description+'</span></span></button>';
    }).join('')}</div></fieldset></section>`;
}

function eightMountSuitLobby(container,snapshot,send){
  const toss=container.querySelector('[data-toss]');
  if(toss)toss.onclick=()=>send('eight-toss');
  for(const el of container.querySelectorAll('[data-suit]'))el.onclick=()=>send('eight-pick',{suit:el.dataset.suit});
  const d=snapshot.eightLobby;
  if(d.first!=null&&!d.choices.some(c=>c.suits.length)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const coin=container.querySelector('.nx-toss');
    const fx=coin.animate([{transform:'rotateY(0)'},{transform:'translateY(-22px) rotateY(540deg)'},{transform:'rotateY(1080deg)'}],{duration:590,easing:'ease-out'});
    coin.onclick=()=>fx.finish();
  }
}
