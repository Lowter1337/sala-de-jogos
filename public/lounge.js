// Presence is independent of the game snapshot and of the private room token.
window.salaLive = (() => {
  let room, badge, list, dialog, tag, present = [], last;
  const key = 'sala:listed';
  function preference() {
    try { return localStorage.getItem(key) === 'yes'; } catch { return false; }
  }
  function toggle() {
    const label = document.createElement('label');
    label.className = 'live-opt';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = preference();
    box.onchange = () => {
      try { localStorage.setItem(key, box.checked ? 'yes' : 'no'); }
      catch { box.checked = false; }
      reflect();
    };
    label.append(box, 'Mostrar meu apelido na aba Online em salas públicas');
    return label;
  }
  function reflect() {
    document.querySelectorAll('.live-opt input').forEach(el => { el.checked = preference(); });
  }
  window.addEventListener('storage', reflect);
  function entry(form) {
    form.querySelector('#entry-submit,button.gold').before(toggle());
  }
  function mount() {
    badge = document.createElement('button');
    badge.type = 'button';
    badge.className = 'live-badge';
    badge.title = 'Ver quem está conectado nesta sala';
    badge.setAttribute('aria-haspopup','dialog');
    document.querySelector('header nav').prepend(badge);
    dialog = document.createElement('dialog');
    dialog.className = 'live-view';
    dialog.setAttribute('aria-labelledby','live-title');
    dialog.innerHTML = '<form method="dialog"><h2 id="live-title">Nesta sala</h2><button aria-label="Fechar">×</button></form><ul></ul><p>Atividade nos últimos 45 segundos. O lugar de quem saiu fica salvo para a reconexão.</p><small>O anfitrião de uma sala aberta já aparece na lista pública. Salas privadas ficam fora da aba Online.</small>';
    list = dialog.querySelector('ul');
    dialog.querySelector('small').before(toggle());
    dialog.onclose = () => dialog.remove();
    badge.onclick = () => {
      reflect();
      document.body.append(dialog);
      dialog.querySelector('.live-opt input').checked = preference();
      dialog.showModal();
    };
  }
  function updateRoster() {
    document.querySelectorAll('[data-live-seat]').forEach(el => {
      const online = present.includes(el.dataset.liveSeat);
      el.classList.toggle('is-online',online);
      el.textContent = online ? 'Online' : 'Ausente';
    });
  }
  function render() {
    if (!room || room.practice) return;
    if (!badge) mount();
    const players = room.game==='sete-encantos'?room.players.filter(p=>!p.bot):room.players;
    const snapshot = JSON.stringify([room.me,players.map(p=>[p.id,p.name]),present]);
    if (last === snapshot) return;
    last = snapshot;
    updateRoster();
    badge.hidden = false;
    const here = p => present.includes(String(p.id));
    const count = players.filter(here).length;
    badge.textContent = count + '/' + players.length;
    badge.setAttribute('aria-label',count+' de '+players.length+' online. Ver jogadores desta sala');
    list.replaceChildren(...players.map((p,i) => {
      const li = document.createElement('li');
      const name = document.createElement('b'), status = document.createElement('span');
      name.textContent = p.name + (p.id===room.me ? ' (você)' : '') + (i===0 ? ' ♛' : '');
      status.textContent = here(p) ? 'Online' : 'Ausente';
      li.classList.toggle('here',here(p));
      li.append(name,status);
      return li;
    }));
  }
  return {
    entry, updateRoster,
    current: () => room,
    invite() {
      return '<button type="button" class="secondary" data-friends>Convidar amigos</button><button type="button" class="secondary" data-qr>QR Code</button>' +
        (navigator.share ? '<button type="button" class="secondary" data-native-invite>Compartilhar</button>' : '');
    },
    sync(s) {
      room = s;
      window.salaFriendsRefresh?.();
      if (!s || s.practice) {
        if (badge) badge.hidden = true;
        dialog?.close();
        last = undefined;
        if (!s) tag = undefined;
      } else render();
    },
    headers(path) {
      if (path !== 'state') tag = undefined;
      let profile;
      try { profile=localStorage.getItem('sala:amigos:v1'); } catch {}
      return { ...(profile && {'X-Friend-Key':profile}), 'X-Sala-List': preference() ? 'yes' : 'no',
        'X-Sala-Visible': document.hidden ? 'no' : 'yes',
        ...(tag && { 'X-Sala-View': tag }) };
    },
    read(response) {
      if (!response.ok) return;
      const ids = response.headers.get('X-Sala-Present');
      if (ids !== null) { present = ids.split(','); render(); }
      tag = response.headers.get('X-Sala-View');
    }
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.site-nav');
  if (!nav) return;
  document.querySelectorAll('#home h1 br').forEach(br => br.before(' '));
  const controls = nav.querySelectorAll('.sala-turn-toggle,.turn-preview,.sala-match-toggle,#city-narrator');
  if (!controls.length) return;
  const menu = document.createElement('details');
  menu.className = 'live-audio';
  menu.innerHTML = '<summary aria-label="Configurar som"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg>Som</summary><div></div>';
  menu.lastChild.append(...controls);
  nav.insertBefore(menu,document.querySelector('#rules-button'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target)) menu.open=false;});
  menu.addEventListener('keydown', e=>{
    if(e.key==='Escape'){menu.open=false;menu.firstChild.focus();}
  });
});

// Only the public invitation URL goes into the code. No token or account data.
document.addEventListener('click', async e => {
  const trigger = e.target.closest('[data-qr],[data-native-invite]');
  if (!trigger) return;
  const code = new URL(location.href).searchParams.get('sala');
  if (!code || !/^[A-Z0-9]{6}$/i.test(code)) return;
  const url = new URL(location.pathname,location.origin);
  url.searchParams.set('sala',code);
  if ('nativeInvite' in trigger.dataset) {
    try { await navigator.share({ title:document.title, url:url.href }); return; }
    catch(err){ if(err.name==='AbortError') return; }
  }
  const dialog = document.createElement('dialog');
  dialog.className = 'live-view invite-view';
  dialog.setAttribute('aria-label','Convidar para a sala');
  dialog.innerHTML = '<form method="dialog"><h2>Entrar pelo celular</h2><button aria-label="Fechar">×</button></form><p>Aponte a câmera para o código.</p><div></div><b></b><input aria-label="Link de convite" readonly>';
  dialog.querySelector('b').textContent=code;
  const field=dialog.querySelector('input');
  field.value=url.href;
  field.onclick=()=>field.select();
  const copy = document.createElement('button');
  copy.type='button';
  copy.className='copy-link';
  copy.textContent='Copiar link da sala';
  const feedback = document.createElement('p');
  feedback.setAttribute('role','status');
  copy.onclick=async()=>{
    try {
      await navigator.clipboard.writeText(url.href);
      feedback.textContent='Link copiado. Envie para quem vai jogar.';
    } catch {
      field.focus();
      field.select();
      feedback.textContent='Link selecionado. Use a opção Copiar do aparelho.';
    }
  };
  dialog.append(copy,feedback);
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
  try {
    const {default:qr} = await import('/convite-qr.js');
    const matrix = qr(0,'M');
    matrix.addData(url.href);
    matrix.make();
    const canvas = document.createElement('canvas');
    const n = matrix.getModuleCount();
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label','QR Code para entrar na sala ' + code);
    canvas.width = canvas.height = 8*(n+8);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle='#fff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#000';
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)
      if(matrix.isDark(y,x))ctx.fillRect(8*(4+x),8*(4+y),8,8);
    dialog.querySelector('div').append(canvas);
  } catch { dialog.querySelector('p').textContent='Use o link de convite abaixo.'; }
});
