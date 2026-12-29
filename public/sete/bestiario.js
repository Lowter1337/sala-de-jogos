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
export async function openJournal({show,modal,api,C,esc,state}){
  const controller=new AbortController(),signal=controller.signal;
  show('<article class="fieldBook"><h2>Bestiário</h2><p role="status">Consultando os registros da jornada…</p></article>');
  const panel=modal.querySelector('.fieldBook');
  modal.addEventListener('close',()=>controller.abort(),{once:true});
  const active=()=>modal.open&&panel.isConnected&&!signal.aborted;
  let book;
  try{book=await api('sete-book',{op:'read'})}
  catch{if(active())panel.innerHTML='<h2>Bestiário</h2><p>Não foi possível consultar o perfil.</p><button data-journal>Consultar novamente</button>';return}
  if(!active())return;
  let page='forms',scope=book.linked?'profile':'match',filter='all',element='',search='',saving=false,scroll=0;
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
  function render(message=''){
    if(!active())return;
    const info=!book.linked?'Sem perfil, só ficam disponíveis as descobertas desta partida. Abra Amigos e crie um perfil antes de confirmar as escolhas.':
      book.account?'Coleção da sua conta. Use o mesmo login no computador e no celular.':'Perfil deste navegador. Vincule uma conta em Amigos para acessar a coleção em outro dispositivo.';
    panel.innerHTML=`<div class="journalHero"><small>SETE ENCANTOS · CADERNO DE CAMPO</small><h2 tabindex="-1">Bestiário</h2>
      <strong>${total()} / 96 formas · ${Math.floor(total()*100/96)}% · Naiá ${unlocked(96)?'encontrada':'por descobrir'}</strong>
      <progress aria-label="Formas descobertas" max="96" value="${total()}"></progress>
      <span>${count('met')} encontros · ${count('won')} vitórias · ${count('captured')} capturas · ${count('evolved')} evoluções</span></div>
      <nav>${nav('forms','Criaturas')}${nav('awards','Títulos · Nível '+book.level)}</nav>
      <p>${info}</p>${message?'<p role="alert">'+esc(message)+'</p>':''}`;
    if(page==='awards'){
      panel.insertAdjacentHTML('beforeend',`<div class="xpLine"><b>Nível ${book.level} · ${book.xp} XP</b> · faltam ${100-book.xp%100} XP
        <progress aria-label="Progresso do nível" value="${book.xp%100}" max="100"></progress></div>
        <details><summary>Como ganhar experiência</summary><p>Cada nova forma rende 10 XP. Por forma, sua primeira captura rende 15, a primeira evolução 20, a fusão 30 e a primeira vitória ou apoio 5. Títulos e molduras só mudam a aparência.</p></details>
        <p>O título e a moldura aparecem para a sala quando você confirma as escolhas do personagem. Se já confirmou, altere e confirme de novo.</p>
        <div class="awardRows">${book.rewards.map(r=>'<button data-frame="'+r.frame+'" data-equip="'+(book.style?.key===r.key?'':r.key)+'" '+(!r.earned?'disabled':'')+'><span><b>'+r.title+'</b><small>'+r.rule+'</small></span><strong>'+(book.style?.key===r.key?'Retirar':r.earned?'Equipar':'Bloqueado')+'</strong></button>').join('')}</div>`);
      return;
    }
    const menu=(key,items,current,label)=>'<select aria-label="'+label+'" data-filter="'+key+'">'+Object.entries(items).map(([v,n])=>'<option value="'+v+'" '+(v===current?'selected':'')+'>'+n+'</option>').join('')+'</select>';
    panel.insertAdjacentHTML('beforeend',`<div class="journalFilters">
      ${book.linked&&state?.journal?menu('scope',{profile:'Meu perfil',match:'Nesta partida'},scope,'Origem dos registros'):''}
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
    if(k==='scope'){scope=e.target.value;render();return}
    if(k==='filter')filter=e.target.value;else element=e.target.value;
    grid();
  },{signal});
  panel.addEventListener('click',async e=>{
    const b=e.target.closest('button');if(!b||saving)return;
    const d=b.dataset;
    if(d.pageId){page=d.pageId;scope=book.linked?'profile':'match';render();goTop()}
    if(d.form){if(panel.querySelector('.formsGrid'))scroll=modal.scrollTop;detail(+d.form)}
    if('back'in d){render();modal.scrollTop=scroll;panel.querySelector('input')?.focus({preventScroll:true})}
    if('equip'in d){
      saving=true;
      try{book=await api('sete-book',{op:'equip',key:d.equip});render(book.style?'Equipado · '+book.style.title:'Título retirado.')}
      catch(err){render(err.message)}
      finally{saving=false}
    }
  },{signal});
  render();goTop();
}
