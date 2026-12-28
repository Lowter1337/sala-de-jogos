const resumeRoom = document.getElementById('resume-room');
const roomFilter = document.getElementById('room-filter');
const gameNames = new Map(Array.from(roomFilter.options, option => [option.value, option.textContent]));
function refreshResumeRoom() {
  const url = salaResumeUrl();
  const game = url && new URL(url, location.href).pathname.slice(1);
  const listed = gameNames.has(game);
  resumeRoom.hidden = !listed;
  if (listed) {
    resumeRoom.href = url;
    resumeRoom.title = 'Voltar a '+gameNames.get(game);
  }
  else resumeRoom.removeAttribute('href');
}
window.addEventListener('pageshow', refreshResumeRoom);
window.addEventListener('storage', refreshResumeRoom);
refreshResumeRoom();

const roomList = document.getElementById('room-list');
const roomStatus = document.getElementById('room-status');
let rooms = [];
let pending = false;
let loaded = false;
let failed = false;

const find = selector => document.querySelector(selector);
const size = find('#size'), category = find('#kind'), search = find('#search');
const pick = find('#pick');
const groups = {
  'Estratégia': 'sete-encantos mesa-dos-oito-naipes feira-da-madrugada expedicao-ao-arquivo',
  'Mistério e blefe': 'cidade-dorme impostor quem-mente-melhor duvido resposta-falsa arquivo-de-alibis',
  'Em equipe': 'top-5 operacao-gambiarra arquivo-de-alibis',
  'Conhecimento': 'linha-do-tempo jogo-do-limite o-intruso corrida-das-pistas leilao-de-conhecimento',
  'Festa': 'nota-secreta quem-sou-eu palavra-proibida respostas-sem-perguntas desenha-e-distorce noite-de-jogos',
};
for(let n=2;n<=10;n++) size.add(new Option(n+' jogadores', n));
for(const label of Object.keys(groups)) category.add(new Option(label,label));
function favorites() {
  try { return new Set(JSON.parse(localStorage.getItem('sala:favoritos') || '[]')); }
  catch { return new Set(); }
}
let saved = favorites();
const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const games = [...document.querySelectorAll('[data-game-card]')].map(el => {
  const key = el.dataset.gameCard;
  const tag = el.querySelector('.eyebrow');
  const range = tag.textContent.split('·')[0].trim();
  const numbers = range.match(/\d+/g)?.map(Number) || [2,10];
  const labels = Object.keys(groups).filter(g => groups[g].split(' ').includes(key));
  const keywords = normalize(el.textContent+' '+labels.join(' '));
  tag.textContent = key === 'noite-de-jogos' ? '2–10 pessoas' : range;
  const btn = document.createElement('button');
  btn.className = 'save';
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12a6 6 0 0 1 9-8 6 6 0 0 1 9 8Z"/></svg>';
  btn.onclick = () => {
    saved.has(key) ? saved.delete(key) : saved.add(key);
    try { localStorage.setItem('sala:favoritos',JSON.stringify([...saved])); } catch {}
    filterGames();
  };
  el.append(btn);
  const seats = document.createElement('a');
  seats.className = 'seats';
  seats.href = '/?jogo='+encodeURIComponent(key)+'#salas';
  seats.hidden = true;
  el.append(seats);
  const link = el.querySelector('.play-link');
  link.setAttribute('aria-label','Jogar '+gameNames.get(key));
  link.textContent = 'Jogar  →';
  return {key,el,btn,seats,labels,keywords,link,solo:!['sete-encantos','noite-de-jogos'].includes(key),
    accept:n=>range.includes(' ou ')?numbers.includes(n):n>=numbers[0] && n<=numbers.at(-1)};
});
let visibleGames, picked;
function filterGames() {
  const onlySaved = location.hash === '#favoritos';
  const term = normalize(search.value);
  const training = size.value === 'solo';
  visibleGames = games.filter(({key,el,btn,labels,keywords,accept,link,solo})=>{
    const practice = training && solo;
    link.href = '/' + key + (practice ? '#treino' : '');
    link.textContent = practice ? 'Treinar →' : 'Jogar  →';
    link.setAttribute('aria-label', (practice ? 'Treinar ' : 'Jogar ') + gameNames.get(key));
    const fav = saved.has(key);
    btn.setAttribute('aria-pressed',fav);
    btn.title = (fav?'Remover dos favoritos · ':'Favoritar · ')+gameNames.get(key);
    btn.setAttribute('aria-label',btn.title);
    el.hidden = (onlySaved&&!fav) || !keywords.includes(term) ||
      (category.value && !labels.includes(category.value)) || (training ? !solo : size.value && !accept(+size.value));
    return !el.hidden;
  });
  const filters = [size.value && size.selectedOptions[0].textContent, category.value, search.value.trim()].filter(Boolean);
  find('#active-filters').hidden = !filters.length || !visibleGames.length;
  find('#active-filters span').textContent = filters.join(' · ');
  find('#total').textContent = visibleGames.length;
  find('#games-title').textContent = onlySaved ? 'Meus favoritos' : 'Todos os jogos';
  find('#empty').hidden = visibleGames.length>0;
  find('#empty p').textContent = onlySaved&&!saved.size ? 'Toque no coração de um jogo para guardar seus favoritos aqui.' : 'Nenhum jogo encontrado com esses filtros.';
  find('#empty button').textContent = onlySaved&&!saved.size ? 'Ver todos os jogos' : 'Limpar filtros';
  find('#random').disabled = !visibleGames.length;
  find('#random-saved').hidden = !onlySaved || !visibleGames.length;
}
find('#active-filters button').onclick = find('#empty button').onclick = () => {
  size.value = category.value = search.value = '';
  if(location.hash==='#favoritos'&&!saved.size) location.hash='jogos';
  filterGames();
  search.focus();
};
for(const el of [search,category,size]) el.addEventListener('input',filterGames);
window.addEventListener('storage',()=>{saved=favorites();filterGames();});
function drawGame() {
  if (!visibleGames.length) return;
  const options = visibleGames.length===1 ? visibleGames : visibleGames.filter(g=>g!==picked);
  picked = options[Math.floor(Math.random()*options.length)];
  const card = picked.el.cloneNode(true);
  card.querySelector('.save').remove();
  card.querySelector('.seats').remove();
  card.removeAttribute('data-game-card');
  pick.querySelector('div').replaceChildren(card);
  pick.querySelector('.outline').hidden = visibleGames.length===1;
  if(!pick.open) pick.showModal();
}
find('#random').onclick = find('#random-saved').onclick = pick.querySelector('.outline').onclick = drawGame;
function switchPage() {
  const hash = ['#salas','#online','#favoritos'].includes(location.hash)?location.hash:'#jogos';
  for (const link of document.querySelectorAll('nav a')) {
    if(link.hash === hash) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  find('#salas').hidden = hash !== '#salas';
  find('#online').hidden = hash !== '#online';
  find('#jogos').hidden = hash === '#salas' || hash === '#online';
  find('.catalog-hero').hidden = find('.theme-shelf').hidden = hash !== '#jogos';
  filterGames();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',switchPage);
switchPage();
const initial = new URLSearchParams(location.search).get('jogo');
if(gameNames.has(initial)) roomFilter.value=initial;
let peopleKey;
function renderPeople(online) {
  const current = JSON.stringify(online);
  if(current===peopleKey) return;
  peopleKey=current;
  const entries = (online?.players||[]).filter(p=>gameNames.has(p.game));
  find('#online-count').textContent = online?.count ?? '–';
  find('#online-summary').textContent = !online?'Sem conexão. Tentando de novo…':!online.count?'Ninguém em salas públicas agora.':
    online.count + (online.count===1?' jogador ativo':' jogadores ativos') +
    (entries.length<online.count?' · '+(online.count-entries.length)+' sem exibir apelido':'');
  find('#people').replaceChildren(...entries.map(p=>{
    const li = document.createElement('li'), avatar = document.createElement('b');
    avatar.className='avatar';
    avatar.textContent = Array.from(p.name)[0]?.toUpperCase();
    const body = document.createElement('div'), label = document.createElement('strong'), info = document.createElement('span');
    label.textContent = p.name;
    info.textContent = gameNames.get(p.game)+' · '+(p.waiting?'Na sala de espera':'Em jogo');
    body.append(label,info);
    li.append(avatar,body);
    if(p.code){
      const join = document.createElement('a');
      join.className = 'secondary';
      join.href = '/'+p.game+'?sala='+encodeURIComponent(p.code);
      join.textContent = 'Entrar';
      join.setAttribute('aria-label', 'Entrar com ' + p.name + ' em ' + gameNames.get(p.game));
      li.append(join);
    }
    return li;
  }));
}

function renderRooms() {
  find('#rooms-count').textContent = failed?'–':rooms.length;
  for(const {key,seats} of games) {
    const n=rooms.filter(r=>r.game===key).length;
    seats.hidden=!n;
    if(n) seats.textContent=n+(n===1?' sala aberta':' salas abertas');
  }
  find('#room-create').href = roomFilter.value ? '/'+roomFilter.value : '#jogos';
  find('#room-create').textContent = roomFilter.value ? 'Criar sala de '+gameNames.get(roomFilter.value) : 'Escolher um jogo';
  const visible = rooms.filter(room => !roomFilter.value || room.game === roomFilter.value);
  roomList.hidden = !visible.length;
  roomStatus.hidden = visible.length > 0;
  roomStatus.textContent = failed ? 'Não foi possível carregar as salas. Vamos tentar novamente.'
    : !loaded ? 'Carregando salas abertas…'
    : roomFilter.value ? 'Nenhuma sala aberta para este jogo.' : 'Nenhuma sala aberta agora. Escolha um jogo para criar a primeira.';

  roomList.replaceChildren(...visible.map(room => {
    const row = document.createElement('li');
    const game = gameNames.get(room.game);
    const image = games.find(g=>g.key===room.game)?.el.querySelector('img')?.cloneNode();
    if(image) { image.className='room-cover'; row.append(image); }
    const content = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = 'Sala de ' + room.host;
    const label = document.createElement('span');
    const free = room.capacity - room.players;
    label.textContent = game + ' · ' + room.players + '/' + room.capacity + ' jogadores · ' + free + (free === 1 ? ' vaga' : ' vagas');
    const places = document.createElement('div');
    places.className='places';
    places.setAttribute('aria-hidden','true');
    for(let i=0;i<room.capacity;i++){
      const place=document.createElement('i');
      if(i<room.players)place.classList.add('taken');
      places.append(place);
    }
    content.append(title, label, places);
    const link = document.createElement('a');
    link.className = 'secondary';
    link.href = '/' + room.game + '?sala=' + encodeURIComponent(room.code);
    link.textContent = 'Entrar';
    link.setAttribute('aria-label', 'Entrar na sala de ' + room.host + ' em ' + game);
    row.append(content, link);
    return row;
  }));
}

async function refreshRooms() {
  if (pending || document.hidden) return;
  pending = true;
  try {
    const response = await fetch('/api/rooms', { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('Lista indisponível');
    const data = await response.json();
    const next = data.rooms.filter(room => room.game && gameNames.has(room.game));
    const changed = !loaded || failed || JSON.stringify(next) !== JSON.stringify(rooms);
    rooms = next;
    renderPeople(data.online);
    loaded = true;
    failed = false;
    if (changed) renderRooms();
  } catch {
    if (!failed) {
      failed = true;
      rooms = [];
      renderPeople(null);
      renderRooms();
    }
  } finally {
    pending = false;
  }
}

roomFilter.addEventListener('change', () => {
  const page = new URL(location.href);
  if(roomFilter.value) page.searchParams.set('jogo',roomFilter.value);
  else page.searchParams.delete('jogo');
  history.replaceState(null,'',page);
  renderRooms();
});
document.addEventListener('visibilitychange', refreshRooms);
window.addEventListener('online',refreshRooms);
window.addEventListener('pageshow',()=>{
  saved=favorites();
  filterGames();
  refreshRooms();
});
setInterval(refreshRooms, 5000);
refreshRooms();
