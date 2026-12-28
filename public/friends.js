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
  trigger.setAttribute('aria-label','Amigos e convites');
  nav.append(trigger);
  const entry=button('Entrar',()=>{open();screen('login')},'fr-enter');
  if(document.querySelector('.catalog-page'))nav.append(entry);
  entry.hidden=!!account;
  document.addEventListener('click',event=>{if(event.target.closest('[data-friends]'))open()});
  const online=document.querySelector('#online-summary');
  if(online)online.before(button('Ver meus amigos',open,'outline friends-open'));
  const panel=make('dialog','friends-window');
  panel.setAttribute('aria-label','Amigos e convites');
  const head=make('div','fr-head');
  let authenticating=false;
  const close=button('×',()=>{if(authenticating)return;if(recovery){message('Guarde a chave e confirme abaixo.');return}panel.close()},'fr-close');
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
  panel.onclose=()=>{mode='';loginName='';previous='';body.replaceChildren();panel.remove();muted=noticeKey();message('');notify()};
  panel.addEventListener('cancel',e=>{if(recovery||authenticating)e.preventDefault()});
  const noticeKey=()=>JSON.stringify([data?.received.map(i=>i.ticket),data?.incoming.map(i=>i.id)]);
  function notify(){
    entry.hidden=!!account;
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
  const guestKey=key+':guest';
  let mode='',recovery='',loginName='';
  function screen(next){
    mode=next;previous='';message('');render();panel.scrollTop=0;
  }
  function accountForm(){
    const bind=mode==='bind',reset=mode==='recover';
    const title=bind?'Ativar login':reset?'Redefinir senha':'Entrar';
    const box=make('form','fr-auth');
    box.append(make('h3','',title),make('p','',bind?'Seu código de amizade e seus amigos continuam os mesmos. Escolha um usuário para acessar este perfil em outros aparelhos.':
      reset?'Use a chave que você guardou. A nova senha encerra suas sessões em todos os aparelhos.':'Use o mesmo usuário e senha do outro aparelho.'));
    function field(label,name,type,auto,max=128){
      const el=input(label,max);
      el.name=name;el.type=type;el.autocomplete=auto;el.autocapitalize='none';el.spellcheck=false;
      const wrap=make('label','',label);
      wrap.append(el);box.append(wrap);
      return el;
    }
    const user=field('Usuário','username','text','username',24);
    user.value=loginName;user.pattern='[A-Za-z0-9_]{3,24}';
    user.title='Use de 3 a 24 letras sem acento, números ou sublinhado.';
    if(bind)box.append(make('small','',user.title));
    const rescue=reset?field('Chave de recuperação','recovery','text','off',64):null;
    const pass=field(reset?'Nova senha':'Senha','password','password',mode==='login'?'current-password':'new-password');
    pass.minLength=12;
    if(bind||reset)box.append(make('small','','Mínimo de 12 caracteres. Use uma senha exclusiva.'));
    const confirmPass=bind||reset?field('Confirmar senha','confirm','password','new-password'):null;
    const reveal=button('Mostrar senha',()=>{
      const visible=pass.type==='password';
      pass.type=visible?'text':'password';
      if(confirmPass)confirmPass.type=pass.type;
      reveal.textContent=visible?'Ocultar senha':'Mostrar senha';
      reveal.setAttribute('aria-pressed',String(visible));
    },'fr-show-pass');
    reveal.setAttribute('aria-pressed','false');
    box.append(reveal);
    const submit=make('button','fr-ok',title);
    submit.type='submit';box.append(submit);
    if(mode==='login')box.append(button('Esqueci a senha',()=>{loginName=user.value;screen('recover')}));
    box.append(button('Voltar',()=>screen(reset?'login':'')));
    box.onsubmit=e=>{
      e.preventDefault();
      if(confirmPass&&confirmPass.value!==pass.value){
        message('As senhas não coincidem. Confira a confirmação.');
        confirmPass.setAttribute('aria-invalid','true');
        confirmPass.focus();
        confirmPass.oninput=()=>confirmPass.removeAttribute('aria-invalid');
        return;
      }
      loginName=user.value.trim().toLowerCase();
      authenticate(mode,{username:loginName,password:pass.value,recovery:rescue?.value});
    };
    body.append(box);
  }
  function showRecovery(){
    const box=make('div','fr-auth');
    const code=make('code','fr-secret',recovery.match(/.{4}/g).join('-'));
    box.append(make('h3','','Guarde sua chave de recuperação'),
      make('p','','Usuário • '+loginName),
      make('small','','Esta chave permite trocar sua senha. Guarde-a fora do navegador e não compartilhe com ninguém. Ela será exibida apenas agora.'),code,
      button('Copiar chave',async()=>{
        try{await navigator.clipboard.writeText(code.textContent);message('Chave copiada.')}
        catch{getSelection().selectAllChildren(code);message('Selecione e copie a chave.')}
      }),button('Já guardei',()=>{recovery='';screen('')},'fr-ok'));
    body.append(box);
  }
  async function authenticate(op,values={}){
    if(busy)return;
    busy=true;authenticating=true;version++;
    const controls=[...panel.querySelectorAll('button:not(:disabled)')];
    controls.forEach(control=>control.disabled=true);
    message(op==='logout'?'Saindo…':op==='login'?'Entrando…':'Salvando o acesso…');
    try{
      const r=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json',
        'X-Sala-Account':'1',...(op==='bind'?{'X-Friend-Key':account}:{})},
        body:JSON.stringify({op,...values}),signal:AbortSignal.timeout(20000)});
      const result=await r.json();
      if(!r.ok)throw new Error(result.error);
      if(op==='logout'){
        account=localStorage.getItem(guestKey);
        localStorage.removeItem(guestKey);
      }else{
        if(account&&account!=='session'&&op!=='bind')localStorage.setItem(guestKey,account);
        account='session';
      }
      if(account)localStorage.setItem(key,account);
      else localStorage.removeItem(key);
      recovery=result.recovery||'';
      data=null;muted='';screen('');
      authenticating=false;close.disabled=false;busy=false;
      if(account)await sync();
    }catch(err){message(err.message||'Não foi possível entrar. Tente novamente.')}
    finally{
      controls.forEach(control=>control.disabled=false);
      authenticating=false;busy=false;
    }
  }

  function render(){
    notify();
    if(recovery||mode){
      if(previous===mode+recovery)return;
      previous=mode+recovery;body.replaceChildren();
      if(recovery)showRecovery();else accountForm();
      return;
    }
    const stamp=JSON.stringify([account!==null,data,lobby()]);
    if(previous===stamp)return;
    previous=stamp;
    const fields=new Map([...body.querySelectorAll('input')].map(el=>[el.dataset.ticket||el.placeholder,el.value]));
    const focus=body.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'?document.activeElement:null;
    const scroll=panel.scrollTop;
    body.replaceChildren();
    if(!account){
      body.append(button('Entrar com usuário e senha',()=>screen('login'),'fr-ok fr-wide'), make('h3','','Crie seu perfil de jogador'),
        make('p','','Use um apelido e compartilhe seu código de amizade. Só amigos aceitos veem quando você está online.'),
        form('Seu apelido', 'Criar perfil',24,name=>act('register',{name})),
        make('small','','Depois de criar seu perfil, escolha Ativar login para acessá-lo em outros aparelhos. Você também pode jogar sem perfil.'));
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
    const controls=make('div','fr-inline');
    if(me.username){
      controls.append(make('small','','@'+me.username),button('Sair neste aparelho',()=>authenticate('logout')));
    }else{
      controls.append(button('Ativar login',()=>screen('bind'),'fr-ok'),button('Já tenho login',()=>screen('login')));
      body.append(make('small','fr-foot','Ative o login antes de limpar os dados do navegador para manter seus amigos.'));
    }
    body.append(controls);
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
        const expired=account==='session';
        data=null; account=null; previous='';mode='';recovery='';
        if(expired&&localStorage.getItem(guestKey)){
          account=localStorage.getItem(guestKey);localStorage.setItem(key,account);localStorage.removeItem(guestKey);
        }else localStorage.removeItem(key);
        render();
        message(expired?'Sessão encerrada. Entre novamente.':'Se ativou o login, entre com usuário e senha.');
      }else if(panel.open)message('Sem conexão com os amigos. Tentando novamente…');
    }
    finally{polling=false}
  }
  window.salaFriendsRefresh=()=>{if(panel.open)render()};
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null){version++;account=loadKey();data=null;mode='';previous='';recovery='';render();sync()}});
  document.addEventListener('visibilitychange',sync);
  setInterval(sync,5000);
  sync();
})();
