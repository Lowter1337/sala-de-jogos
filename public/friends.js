(() => {
  const key = 'sala:amigos:v1';
  const titles={
  "top-5": "Jogo do Top 5",
  "cidade-dorme": "Cidade Dorme",
  "sete-encantos": "Sete Encantos",
  "nota-secreta": "Nota Secreta",
  "mesa-dos-oito-naipes": "Mesa dos Oito Naipes",
  "resposta-falsa": "Resposta Falsa",
  "quem-sou-eu": "Quem Sou Eu?",
  "palavra-proibida": "Palavra Proibida",
  "respostas-sem-perguntas": "Respostas Sem Perguntas",
  "duvido": "Duvido",
  "impostor": "Impostor",
  "quem-mente-melhor": "Quem Mente Melhor?",
  "expedicao-ao-arquivo": "Expedição ao Arquivo",
  "arquivo-de-alibis": "Arquivo de Álibis",
  "feira-da-madrugada": "Feira da Madrugada",
  "operacao-gambiarra": "Operação Gambiarra",
  "noite-de-jogos": "Noite de Jogos",
  "desenha-e-distorce": "Desenha e Distorce",
  "o-intruso": "O Intruso",
  "linha-do-tempo": "Linha do Tempo",
  "corrida-das-pistas": "Corrida das Pistas",
  "jogo-do-limite": "Jogo do Limite",
  "leilao-de-conhecimento": "Leilão de Conhecimento"
};
  const nav=document.querySelector('header nav');
  const current=()=>window.salaLive?.current();
  const lobby=()=>current()?.phase==='lobby'&&!current()?.practice?current().code:null;
  const loadKey=()=>{try{return localStorage.getItem(key)}catch{return null}};
  let account=loadKey(),data,previous='',busy=false,polling=false,version=0,muted='';
  const make=(tag,cls,text)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!=null)el.textContent=text;
    return el;
  };
  const button=(title,fn,cls='')=>{
    const el=make('button',cls,title);
    el.type='button';
    el.onclick=fn;
    return el;
  };
  const open=()=>{
    if(!panel.isConnected)document.body.append(panel);
    render();
    if(!panel.open)panel.showModal();
    notify();
    sync();
  };
  const trigger=button('',open,'friends-trigger');
  trigger.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 6 0 0 1 14 0v2M16 5a3 3 0 0 1 0 6m2 3q4 1 4 6"/></svg><span>Amigos</span><b hidden></b>';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.title='Amigos e convites';
  nav.append(trigger);
  document.addEventListener('click',event=>{if(event.target.closest('[data-friends]'))open()});
  const online=document.querySelector('#online-summary');
  if(online)online.before(button('Ver meus amigos',open,'outline friends-open'));
  const panel=make('dialog','friends-window');
  panel.setAttribute('aria-label','Amigos e convites');
  const head=make('div','fr-head');
  const close=button('×',()=>panel.close(),'fr-close');
  close.setAttribute('aria-label','Fechar amigos');
  head.append(make('h2','','Amigos'),close);
  const alert=make('p','fr-message');
  alert.setAttribute('role','status');
  const body=make('div','fr-body');
  panel.append(head,alert,body);
  const toast=make('aside','friends-toast');
  toast.setAttribute('aria-live','polite');
  toast.hidden=true;
  document.body.append(toast);
  const message=text=>{alert.textContent=text};
  panel.onclose=()=>{panel.remove();muted=noticeKey();message('');notify()};
  const noticeKey=()=>JSON.stringify([data?.received.map(i=>i.ticket),data?.incoming.map(i=>i.id)]);
  function notify(){
    const n=(data?.incoming.length||0)+(data?.received.length||0);
    const b=trigger.querySelector('b');
    b.hidden=!n;
    b.textContent=n;
    trigger.setAttribute('aria-label','Amigos'+(n?' • '+n+' pendente(s)':''));
    toast.hidden=!n||panel.open||muted===noticeKey();
    if(toast.hidden)return;
    const title=data.received.length?data.received[0].from.name+' convidou você para jogar':data.incoming[0].name+' enviou um pedido de amizade';
    toast.replaceChildren(button(title+'  ·  Ver',open),button('×',()=>{muted=noticeKey();notify()},'fr-close'));
    toast.lastChild.setAttribute('aria-label','Dispensar aviso');
  }
  panel.addEventListener('toggle',notify);
  function input(label,max,value=''){
    const el=make('input');
    el.placeholder=label;el.setAttribute('aria-label',label);
    el.maxLength=max;el.value=value;el.required=true;el.autocomplete='off';
    return el;
  }
  function form(placeholder,title,max,submit){
    const el=make('form','fr-inline'),field=input(placeholder,max);
    el.append(field,make('button','fr-ok',title));
    el.onsubmit=e=>{e.preventDefault();submit(field.value.trim())};
    return el;
  }
  function row(p,sub,...actions){
    const el=make('div','fr-row'),info=make('div','fr-info');
    info.append(make('strong','',p.name),make('small','',sub));
    el.append(make('span','fr-avatar',Array.from(p.name)[0].toUpperCase()),info,...actions);
    return el;
  }
  function render(){
    notify();
    const stamp=JSON.stringify([account!==null,data,lobby()]);
    if(previous===stamp)return;
    previous=stamp;
    const fields=new Map([...body.querySelectorAll('input')].map(el=>[el.dataset.ticket||el.placeholder,el.value]));
    const focus=body.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'?document.activeElement:null;
    const scroll=panel.scrollTop;
    body.replaceChildren();
    if(!account){
      body.append(make('h3','','Crie seu perfil de jogador'),
        make('p','','Use um apelido e compartilhe seu código de amizade. Só amigos aceitos veem quando você está online.'),
        form('Seu apelido', 'Criar perfil',24,name=>act('register',{name})),
        make('small','','Este perfil fica vinculado ao navegador. Limpar os dados do site remove seu acesso. O perfil é opcional para jogar.'));
      return;
    }
    if(!data){body.append(make('p','','Conectando aos amigos…'));return}
    const {me,received,incoming,outgoing,friends,sent}=data;
    const code=make('code','',me.id);
    const copy=button('Copiar código',async()=>{
      try{await navigator.clipboard.writeText(me.id);message('Código de amizade copiado.')}
      catch{getSelection().selectAllChildren(code);message('Selecione e copie seu código.')}
    });
    const identity=row(me,'Seu código de amizade',copy);
    identity.querySelector('.fr-info').append(code);
    body.append(identity);
    for(const i of received){
      const box=make('section','fr-invite');
      const name=input('Apelido na sala',24,me.name);
      name.dataset.ticket=i.ticket;
      const game=titles[i.game]||i.game.replaceAll('-',' ');
      box.append(make('strong','',i.from.name+' convidou você para jogar'),
        make('p','fr-game',game),make('small','','Expira às '+new Date(i.until).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+' · Entre com o apelido abaixo'),name);
      const actions=make('div','fr-inline');
      actions.append(button('Aceitar e entrar',()=>act('accept',{ticket:i.ticket,name:name.value}),'fr-ok'),
        button('Recusar',()=>act('decline',{ticket:i.ticket})));
      box.append(actions);body.append(box);
    }
    if(incoming.length)body.append(make('h3','','Pedidos de amizade'));
    for(const p of incoming)body.append(row(p,p.id,button('Aceitar',()=>act('approve',{other:p.id}),'fr-ok'),button('Recusar',()=>act('remove',{other:p.id}))));
    body.append(make('h3','','Adicionar amigo'),form('Código de amizade','Enviar pedido',12,other=>act('request',{other})));
    const count=friends.filter(f=>f.online).length;
    body.append(make('h3','',count+' online · '+friends.length+(friends.length===1?' amigo':' amigos')));
    if(!friends.length)body.append(make('p','','Troquem os códigos de amizade para começar. O código de seis caracteres da sala é diferente.'));
    else if(!lobby())body.append(make('small','','Abra uma sala de espera para convidar quem estiver online.'));
    for(const p of [...friends].sort((a,b)=>Number(b.online)-Number(a.online)||a.name.localeCompare(b.name))){
      const i=sent.find(x=>x.to===p.id&&x.code===lobby());
      const el=row(p,(p.online?'Online':'Offline')+' · '+p.id);
      if(p.online)el.classList.add('fr-present');
      if(i)el.append(button('Cancelar convite',()=>act('cancel',{ticket:i.ticket})));
      else if(lobby()&&p.online)el.append(button('Convidar',()=>act('invite',{other:p.id}),'fr-ok'));
      const remove=button('×',()=>{if(confirm('Remover '+p.name+' dos amigos?'))act('remove',{other:p.id})},'fr-close');
      remove.title='Remover '+p.name;remove.setAttribute('aria-label',remove.title);
      el.append(remove);body.append(el);
    }
    if(outgoing.length)body.append(make('h3','','Pedidos enviados'));
    for(const p of outgoing)body.append(row(p,p.id,button('Cancelar',()=>act('remove',{other:p.id}))));
    body.append(make('small','fr-foot','Online indica atividade no site nos últimos 45 segundos. Convites valem por 5 minutos.'));
    for(const field of body.querySelectorAll('input')){
      const slot=field.dataset.ticket||field.placeholder;
      if(fields.has(slot))field.value=fields.get(slot);
      if(focus&&slot===(focus.dataset.ticket||focus.placeholder))field.focus({preventScroll:true});
    }
    panel.scrollTop=scroll;
  }
  async function api(op,values,token){
    const r=await fetch('/api/friends',{method:'POST',headers:{'Content-Type':'application/json','X-Friend-Key':token,
      'X-Sala-List':localStorage.getItem('sala:listed')||'no'},body:JSON.stringify({op,...values}),signal:AbortSignal.timeout(12000)});
    const result=await r.json();
    if(!r.ok)throw Object.assign(new Error(result.error),{status:r.status});
    return result;
  }
  async function act(op,values){
    if(busy)return;
    busy=true;version++;message('');
    try{
      const token=account||Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
      if(op==='invite'){
        values.code=lobby();
        values.token=localStorage.getItem('nota-secreta:'+values.code)||sessionStorage.getItem('nota-secreta:'+values.code);
      }
      const result=await api(op,values,token);
      if(result.joined){
        const {code,game,token:seat}=result.joined;
        localStorage.setItem('nota-secreta:'+code,seat);
        localStorage.setItem('sala:resume-room',JSON.stringify({code,game}));
        location.assign('/'+game+'?sala='+code);
        return;
      }
      if(!account){localStorage.setItem(key,token);account=token}
      data=result;
      if(op==='request')body.querySelector('form input').value='';
      render();
      message(({request:'Pedido enviado.',approve:'Amizade confirmada.',invite:'Convite enviado.',decline:'Convite recusado.',cancel:'Convite cancelado.'})[op]||'');
    }catch(err){message(err.message||'Falha de conexão. Tente novamente.')}
    finally{busy=false}
  }
  async function sync(){
    if(!account||busy||polling||document.hidden)return;
    const v=version;
    polling=true;
    try{
      const result=await api('sync',{},account);
      if(v!==version)return;
      if(alert.textContent.startsWith('Sem conexão'))message('');
      data=result;render();
    }catch(err){
      if(v!==version)return;
      if(err.status===400){
        data=null; account=null; previous='';render();
        message('O perfil anterior não foi encontrado. Crie um perfil neste navegador.');
      }else if(panel.open)message('Sem conexão com os amigos. Tentando novamente…');
    }
    finally{polling=false}
  }
  window.salaFriendsRefresh=()=>{if(panel.open)render()};
  window.addEventListener('storage',e=>{if(e.key===key){version++;account=loadKey();data=null;render();sync()}});
  document.addEventListener('visibilitychange',sync);
  setInterval(sync,5000);
  sync();
})();
