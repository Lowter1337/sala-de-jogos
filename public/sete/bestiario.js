import {catalog} from './progresso.mjs';
const fields={starter:'Inícios',met:'Encontros',won:'Vitórias',captured:'Capturas',evolved:'Evoluções',fused:'Fusões',assisted:'Apoios'};
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const seals={
  Fogo:'M50 8C58 34 87 40 74 73Q65 90 51 91Q68 75 48 56Q49 74 37 78L43 91Q10 78 26 42Q26 57 36 58Q28 40 50 8',
  Planta:'M15 32Q38 32 49 47Q56 25 87 16Q92 66 54 73L50 89H44L49 68L74 35L48 60Q37 48 25 44L44 67Q17 69 15 32',
  Água:'M50 9Q82 47 79 64A30 30 0 0 1 21 64Q18 48 50 9M31 55Q24 80 51 81Q34 73 31 55',
  Vento:'M12 50Q38 43 49 34C40 14 69 12 70 27Q69 40 61 39C73 19 47 17 56 34Q56 48 12 50M12 57Q52 55 70 41C97 22 96 66 74 55Q92 54 84 44Q78 39 67 51Q53 64 12 57M26 64Q81 55 66 81Q52 96 46 76Q63 88 59 72L26 64',
  Elétrico:'M56 11H78L55 44H76L30 92L44 57H23Z',
  lua:'M70 14A40 40 0 1 0 88 68A38 38 0 0 1 70 14M66 26L70 40L84 44L70 48L66 62L62 48L48 44L62 40Z'
};
function seal(c,id){
  const key=id===96?'lua':c.el.split('·')[0];
  return '<div data-seal="'+key+'"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48"/><circle cx="50" cy="50" r="44" stroke-dasharray="1 5"/><path fill-rule="evenodd" d="'+seals[key]+'"/></svg></div>';
}
const art=(id,alt='')=>'<img loading="lazy" src="/sete/c'+id+'.webp" alt="'+alt+'">';
const lore={
  0:'À noite, um rastro de brasa serpenteia entre as árvores. É a mata guardando o próprio fogo.',
  5:'Quem seguiu as pegadas do guardião acabou voltando ao começo da trilha.',
  6:'Junto à cachoeira, até a correnteza se aquieta para ouvir o canto de Iara.',
  68:'A chama da vela e o trote do cavalo agora guiam juntos quem perdeu o caminho.',
  96:'Quando a lua se deita na água, a vitória-régia se abre. Por três rodadas o lago volta a ter guardiã.'
};
export async function openJournal({show,modal,api,C,esc,state,local,initial}){
  let owner=local?.people.find(q=>q.id===state?.me)?.id??local?.people[0]?.id;
  const request=data=>local?local.read(owner,data.key,data.op):api('sete-book',data);
  const controller=new AbortController(),signal=controller.signal;
  show('<article class="fieldBook"><h2>Bestiário</h2><p role="status">Consultando os registros da jornada…</p></article>');
  const panel=modal.querySelector('.fieldBook');
  modal.addEventListener('close',()=>controller.abort(),{once:true});
  const active=()=>modal.open&&panel.isConnected&&!signal.aborted;
  let book;
  try{book=await request({op:'read'})}
  catch{if(active())panel.innerHTML='<h2>Bestiário</h2><p>Não foi possível consultar o perfil.</p><button data-journal>Consultar novamente</button>';return}
  if(!active())return;
  let slot='figure',confirmId=null,inspect=null,release;
  const stopPreview=()=>{release?.();release=null};
  signal.addEventListener('abort',stopPreview);
  const closeWatch=new MutationObserver(()=>{if(!panel.isConnected){stopPreview();closeWatch.disconnect()}});
  closeWatch.observe(modal,{childList:true});
  signal.addEventListener('abort',()=>closeWatch.disconnect());
  let page=['career','shop'].includes(initial)?initial:'forms',scope=book.linked?'profile':'match',filter='all',element='',search='',saving=false,scroll=0;
  const entries=()=>scope==='match'?state?.journal||{}:book.entries;
  const unlocked=id=>!!entries()[id];
  const total=()=>Object.keys(entries()).filter(id=>+id!==96).length;
  const count=key=>Object.values(entries()).reduce((n,r)=>n+(r[key]||0),0);
  const nav=(id,name)=>'<button data-page-id="'+id+'" aria-pressed="'+(id===page)+'">'+name+'</button>';
  const goTop=()=>{modal.scrollTop=0;panel.querySelector('h2')?.focus({preventScroll:true})};
  function grid(){
    const ids=C.map((c,i)=>i).filter(i=>{
      const item=C[i],r=entries()[i];
      return (!element||item.el.includes(element))&&(!search||r&&normalize(item.name).includes(normalize(search)))&&
        (filter==='all'||(filter==='known'?r:filter==='unknown'?!r:r?.[filter]));
    }).sort((a,b)=>Number(unlocked(b))-Number(unlocked(a))||a-b);
    panel.querySelector('.formsGrid').innerHTML=ids.map(i=>{
      const c=C[i],r=entries()[i];
      return r?'<button data-form="'+i+'">'+art(i)+'<b>'+esc(c.name)+'</b><small>'+esc(c.el)+(i===96?' · Guardiã':'')+'</small></button>':
        '<div class="unseen">'+seal(c,i)+'<b>'+(i===96?'Guardiã do lago':'Nº '+String(i+1).padStart(2,'0'))+'</b><small>'+esc(c.el)+'</small></div>';
    }).join('')||'<p>Nenhuma forma encontrada. Altere o filtro ou explore o mapa.</p>';
    panel.querySelector('[role=status]').textContent=ids.length+' de '+C.length+' registros';
  }
  function store(){
    const {balance,owned,equipped}=book.shop;
    const visitor=state?.players?.find(q=>q.id===(owner??state?.me));
    const category={figure:'Peões',base:'Bases',frame:'Molduras',banner:'Fundos',trail:'Rastros'};
    const groups=Object.entries(category).map(([key,label])=>'<button data-slot="'+key+'" aria-pressed="'+(slot===key)+'">'+label+'</button>').join('');
    const preview=(item)=>{
      const style={...equipped,[slot]:item.id};
      return `<div class="dressSample" aria-hidden="true" data-land="${style.banner||''}" data-trim="${style.frame||''}" data-dust="${style.trail||''}" data-pawn="${visitor?.pawn??1}">
        <i class="sampleFigure" data-model="${style.figure||''}"></i>${style.base?'<i class="shopBase" data-model="'+style.base+'"></i>':''}${Array.from({length:12},(_,n)=>'<i class="glint" style="--n:'+n+'"></i>').join('')}</div>`;
    };
    const item=catalog.find(i=>i.id===confirmId);
    const header=`<section class="shopSummary"><div><small>MOEDAS DE ENCANTO</small><strong>◈ ${balance}</strong></div>
      <span>${owned.length} / ${catalog.length} itens</span></section>`;
    if(inspect){
      const i=catalog.find(v=>v.id===inspect);
      return header+`<section class="dressConfirm"><h3>${i.name}</h3>
        <div class="rotatePawn"><canvas aria-label="Miniatura em três dimensões"></canvas>
        <label>Girar peão <input type="range" min="-180" max="180" value="16"></label>
        <button type="button">Testar movimento</button></div>
        <button data-stop-view>Voltar</button>
        ${!owned.includes(i.id)&&balance>=i.price?'<button class="gold" data-preview="'+i.id+'">Comprar · ◈ '+i.price+'</button>':''}</section>`;
    }
    if(item){
      return header+`<section class="dressConfirm">${preview(item)}<h3>${item.name}</h3>
        <p>Comprar e equipar ${local?'para '+esc(book.localName):'no seu perfil'} por <b>◈ ${item.price}</b>? O saldo ficará em <b>◈ ${balance-item.price}</b>.</p>
        <button data-cancel-buy>Voltar</button> <button class="gold" data-buy="${item.id}">Confirmar compra</button></section>`;
    }
    return header+`<nav>${groups}</nav>
      <p>${slot==='figure'?'O peão substitui o visual do seu guardião e mantém a cor do seu lugar.':slot==='base'?'Combine qualquer base com os peões clássicos ou da loja no mapa 3D.':slot==='trail'?'O rastro acompanha seu peão ao caminhar no mapa 3D com efeitos ligados.':'Aparece na sala de espera e no painel do jogador.'} ${local?'':'Confirme novamente seu personagem para atualizar o visual na sala.'}</p>
      <section class="dressGrid">${catalog.filter(i=>i.slot===slot).map(i=>{
        const on=equipped[slot]===i.id,have=owned.includes(i.id);
        const action=on?'remove':have?'wear':'preview';
        const label=on?'Retirar':have?'Equipar':!book.linked?'Sem perfil':balance<i.price?'Faltam ◈ '+(i.price-balance):'Comprar · ◈ '+i.price;
        return `<article class="${on?'worn':''}">${preview(i)}<div><b>${i.name}</b><small>${on?'✓ Em uso':have?'Na coleção':'◈ '+i.price}</small>
          ${['figure','base'].includes(slot)?'<button data-view-model="'+i.id+'">Ver em 3D</button>':''}
          <button data-${action}="${i.id}" ${!have&&(!book.linked||balance<i.price)?'disabled':''}>${label}</button></div></article>`;
      }).join('')}</section>
      <p>Ganhe 30 moedas ao concluir a partida, mais 15 pela vitória ou 5 pelo empate. As moedas ficam no perfil e só compram itens visuais. O ouro da partida continua separado.</p>`;
  }
  function render(message=''){
    stopPreview();
    if(!active())return;
    const info=local?'Histórico local por nome neste navegador. Use o mesmo nome nas próximas mesas. Limpar os dados do site apaga estes registros.':!book.linked?'Sem perfil, só ficam disponíveis as descobertas desta partida. Abra Amigos e crie um perfil antes de confirmar as escolhas.':
      book.account?'Coleção da sua conta. Use o mesmo login no computador e no celular.':'Perfil deste navegador. Vincule uma conta em Amigos para acessar a coleção em outro dispositivo.';
    panel.innerHTML=`<div class="journalHero"><small>SETE ENCANTOS · CADERNO DE CAMPO</small><h2 tabindex="-1">${page==='shop'?'Loja de Encantos':page==='career'?'Minha jornada':page==='awards'?'Títulos e molduras':'Bestiário'}</h2>
      <strong>${total()} / 96 formas · ${Math.floor(total()*100/96)}% · Naiá ${unlocked(96)?'encontrada':'por descobrir'}</strong>
      <progress aria-label="Formas descobertas" max="96" value="${total()}"></progress>
      <span>${count('met')} encontros · ${count('won')} vitórias contra criaturas · ${count('captured')} capturas · ${count('evolved')} evoluções</span></div>
      <nav>${nav('career','Minha jornada')}${nav('shop','Loja · ◈ '+book.shop.balance)}${nav('forms','Criaturas')}${nav('awards','Títulos · Nível '+book.level)}</nav>
      ${local?'<label class="travelOwner">Perfil local <select data-filter="owner">'+local.people.map(q=>'<option value="'+esc(q.id)+'" '+(q.id===owner?'selected':'')+'>'+esc(q.name)+'</option>').join('')+'</select></label>':''}
      <p>${info}</p>${message?'<p role="alert">'+esc(message)+'</p>':''}`;
    if(page==='shop'){
      panel.insertAdjacentHTML('beforeend',store());
      const canvas=panel.querySelector('.rotatePawn canvas');
      if(canvas){
        const pawn=state?.players?.find(q=>q.id===(owner??state?.me))?.pawn??1;
        const look={...book.shop.equipped,[slot]:inspect};
        import('./peoes.js').then(({showroom})=>{
          if(active()&&canvas.isConnected)release=showroom(canvas,pawn,look.figure,look.base);
        }).catch(()=>{if(canvas.isConnected)canvas.parentElement.textContent='Prévia 3D indisponível. Confira a miniatura na vitrine.'});
      }
      return;
    }
    if(page==='career'){
      const stats=book.career;
      if(!book.linked||!stats){
        panel.insertAdjacentHTML('beforeend','<h3>Guarde sua jornada</h3><p>Para acumular XP online, abra Amigos, crie seu perfil e confirme seu personagem. Em mesas locais, entre com seu nome e abra a jornada na sala.</p>');
        return;
      }
      const next=[5,10,15,25].find(n=>n>book.level);
      const summary=[['Partidas',stats.games],['Vitórias',stats.wins],['Empates',stats.draws],['Entregas',stats.deliveries],['Missões',stats.quests]];
      panel.insertAdjacentHTML('beforeend',`<div class="travelLevel">
        <div><small>NÍVEL ${book.level} · ${book.xp} XP</small><h3>${book.rank}</h3></div>
        <button data-page-id="awards">Títulos · ${book.rewards.filter(r=>r.earned).length}/${book.rewards.length}</button>
        <progress aria-label="Experiência do nível" value="${book.xp%100}" max="100"></progress>
        <small>Faltam ${100-book.xp%100} XP para o nível ${book.level+1}.${next?' Próxima patente no nível '+next+'.':' Patente máxima alcançada.'}</small></div>
        <div class="travelStats">${summary.map(([label,n])=>'<div><b>'+n+'</b><small>'+label+'</small></div>').join('')}</div>
        <h3>Domínio dos mapas</h3>
        <div class="travelMaps">${stats.maps.map(m=>`<section data-region="${m.id}"><strong>${m.name}</strong>
          <span>${m.games} ${m.games===1?'partida':'partidas'} · ${m.wins} ${m.wins===1?'vitória':'vitórias'}</span><span>${m.deliveries} ${m.deliveries===1?'entrega':'entregas'} · ${m.quests} ${m.quests===1?'missão':'missões'}</span>
          <progress aria-label="Vitórias para o título em ${m.name}" max="3" value="${Math.min(3,m.wins)}"></progress>
          <small>${m.wins>=3?'✓ Título liberado':m.wins+' / 3 vitórias para o título'}</small></section>`).join('')}</div>
        <h3>Origem da experiência</h3>
        <p>Bestiário · ${book.xp-stats.xp} XP &nbsp; • &nbsp; Partidas · ${stats.xp} XP</p>
        <p>Ao concluir uma partida, você ganha 20 XP, mais 20 por vitória ou 10 por empate, 5 por entrega e 10 pela missão secreta cumprida. Os títulos e as molduras são visuais.</p>
        ${!stats.games?'<p>Conclua sua primeira partida para registrar o resultado. Descobertas anteriores do bestiário online continuam valendo.</p>':''}`);
      return;
    }
    if(page==='awards'){
      panel.insertAdjacentHTML('beforeend',`<div class="xpLine"><b>Nível ${book.level} · ${book.xp} XP</b> · faltam ${100-book.xp%100} XP
        <progress aria-label="Progresso do nível" value="${book.xp%100}" max="100"></progress></div>
        <details><summary>Como ganhar experiência</summary><p>Cada nova forma rende 10 XP. Por forma, sua primeira captura rende 15, a primeira evolução 20, a fusão 30 e a primeira vitória ou apoio 5. Partidas concluídas também rendem XP. Veja os valores em Minha jornada. Títulos e molduras só mudam a aparência.</p></details>
        <p>O título e a moldura aparecem para a sala quando você confirma as escolhas do personagem. Se já confirmou, altere e confirme de novo.</p>
        <div class="awardRows">${book.rewards.map(r=>'<button data-frame="'+r.frame+'" data-equip="'+(book.style?.key===r.key?'':r.key)+'" '+(!r.earned?'disabled':'')+'><span><b>'+r.title+'</b><small>'+r.rule+'</small></span><strong>'+(book.style?.key===r.key?'Retirar':r.earned?'Equipar':'Bloqueado')+'</strong></button>').join('')}</div>`);
      return;
    }
    const menu=(key,items,current,label)=>'<select aria-label="'+label+'" data-filter="'+key+'">'+Object.entries(items).map(([v,n])=>'<option value="'+v+'" '+(v===current?'selected':'')+'>'+n+'</option>').join('')+'</select>';
    panel.insertAdjacentHTML('beforeend',`<div class="journalFilters">
      ${book.linked&&state?.journal&&(!local||state.me===owner)?menu('scope',{profile:'Meu perfil',match:'Nesta partida'},scope,'Origem dos registros'):''}
      <input type="search" placeholder="Buscar por nome" aria-label="Nome de criatura descoberta" value="${esc(search)}">
      ${menu('element',{'':'Todos os tipos','Água':'Água',Fogo:'Fogo',Planta:'Planta',Vento:'Vento','Elétrico':'Elétrico'},element,'Elemento')}
      ${menu('filter',{all:'Todas',known:'Descobertas',unknown:'Por descobrir',captured:'Capturadas',evolved:'Evoluídas',won:'Derrotadas'},filter,'Progresso')}</div>
      <small role="status"></small><section class="formsGrid"></section>`);
    grid();
  }
  function detail(i){
    const c=C[i],r=entries()[i];
    if(!r)return;
    const chain=[i];
    while(C[chain[0]].parent!=null)chain.unshift(C[chain[0]].parent);
    while(C[chain.at(-1)].next!=null)chain.push(C[chain.at(-1)].next);
    panel.innerHTML=`<button data-back>‹ Criaturas</button><div class="fieldDetail"><div>${art(i,esc(c.name))}
      <div class="lineage">${chain.map(j=>unlocked(j)?'<button data-form="'+j+'" aria-pressed="'+(i===j)+'">'+esc(C[j].name)+'</button>':'<span>?</span>').join(' → ')}</div>
      <p>${Object.entries(fields).filter(([k])=>r[k]).map(([k,n])=>n+' · '+r[k]).join(' &nbsp; ')}</p></div>
      <div><small>${esc(c.el)} · ${i===96?'GUARDIÃ':i===68?'FUSÃO':'FORMA '+(chain.indexOf(i)+1)}</small>
      <h2 tabindex="-1">${esc(c.name)}</h2><b>Poder ${c.stats[0]} · Resistência ${c.stats[1]} · Esquiva ${c.stats[2]}</b>
      ${lore[chain.at(-1)]?'<blockquote>'+lore[chain.at(-1)]+'</blockquote>':''}
      ${[['Passiva',c.p],['Ativa',c.a],['Recompensa',i===96?'Golpe final · 5 moedas, 3 de evolução, 3 de Compra e a Lágrima de Naiá. Apoio com pelo menos 5 de dano · 2 moedas e 1 de evolução.':c.reward]].filter(([,v])=>v&&v!=='Nenhuma').map(([k,v])=>'<h3>'+k+'</h3><p>'+esc(v)+'</p>').join('')}
      ${c.next!=null?'<p>Próxima evolução · '+C[c.next].up[1]+' PE de custo base e 1 de Compra.</p>':''}</div></div>`;
    goTop();
  }
  panel.addEventListener('input',e=>{
    if(e.target.type==='search'){search=e.target.value;grid()}
  },{signal});
  panel.addEventListener('change',e=>{
    const k=e.target.dataset.filter;
    if(!k)return;
    if(k==='owner'&&local){
      confirmId=null;
      inspect=null;owner=e.target.value;book=local.read(owner);scope='profile';search='';element='';filter='all';render();return;
    }
    if(k==='scope'){scope=e.target.value;render();return}
    if(k==='filter')filter=e.target.value;else element=e.target.value;
    grid();
  },{signal});
  panel.addEventListener('click',async e=>{
    const b=e.target.closest('button');if(!b||saving)return;
    const d=b.dataset;
    if(d.viewModel||'stopView'in d){
      inspect=d.viewModel||null;render();
      panel.querySelector(inspect?'.rotatePawn input':'[data-slot][aria-pressed=true]')?.focus();
      return;
    }
    if(d.slot||d.preview||'cancelBuy'in d){
      inspect=null;
      slot=d.slot||slot;confirmId=d.preview||null;render();
      panel.querySelector(confirmId?'[data-cancel-buy]':'[data-slot][aria-pressed=true]')?.focus();
      return;
    }
    if(d.buy||d.wear||d.remove){
      const op=d.buy?'buy':d.wear?'wear':'remove',key=d[op];
      if(op==='buy'&&key!==confirmId)return;
      saving=true;b.disabled=true;
      const selector=panel.querySelector('[data-filter=owner]');
      if(selector)selector.disabled=true;
      try{
        book=await request({op,key});confirmId=null;
        render(op==='buy'?'Compra concluída e item equipado.':op==='wear'?'Item equipado.':'Item retirado da aparência. Continua na coleção.');
      }catch(error){confirmId=null;render(error.message)}
      finally{saving=false}
      panel.querySelector('[role=alert]')?.scrollIntoView({block:'nearest'});
      return;
    }
    if(d.pageId){confirmId=null;inspect=null;page=d.pageId;scope=book.linked?'profile':'match';render();goTop()}
    if(d.form){if(panel.querySelector('.formsGrid'))scroll=modal.scrollTop;detail(+d.form)}
    if('back'in d){render();modal.scrollTop=scroll;panel.querySelector('input')?.focus({preventScroll:true})}
    if('equip'in d){
      saving=true;
      try{book=await request({op:'equip',key:d.equip});render(book.style?'Equipado · '+book.style.title:'Título retirado.')}
      catch(err){render(err.message)}
      finally{saving=false}
    }
  },{signal});
  render();goTop();
}
