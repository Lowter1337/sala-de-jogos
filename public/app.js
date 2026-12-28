const byId = id => document.getElementById(id);
const home = byId('home');
const game = byId('game');
const errorBox = byId('error');
const gameKey = document.body.dataset.game ?? 'nota-secreta';
const cover = document.querySelector('.game-illustration')?.getAttribute('src');
salaSetupGuide(gameKey, cover);
const ruleBook = byId('rules');
const ruleHeading = ruleBook.querySelector('h2');
const ruleClose = ruleBook.querySelector('form[method="dialog"]');
if (ruleHeading && ruleClose) {
  const bar = document.createElement('div');
  bar.className = 'rule-bar';
  ruleHeading.id ||= 'rules-title';
  ruleBook.setAttribute('aria-labelledby', ruleHeading.id);
  bar.append(ruleHeading, ruleClose);
  ruleBook.prepend(bar);
  ruleClose.querySelector('button').autofocus = true;
}
const sending = document.createElement('p');
sending.className = 'move-progress';
sending.setAttribute('role', 'status');
sending.hidden = true;
game.after(sending);
salaSetupDepth(gameKey);
salaSetupTurnNotice(game);
if (!['desenha-e-distorce', 'noite-de-jogos', 'operacao-gambiarra', 'feira-da-madrugada', 'arquivo-de-alibis', 'mesa-dos-oito-naipes'].includes(gameKey)) salaSetupMatchNarration(gameKey);
const creative = gameKey === 'respostas-sem-perguntas';
const bluff = creative || gameKey === 'resposta-falsa';
const identity = gameKey === 'quem-sou-eu';
const forbidden = gameKey === 'palavra-proibida';
const duvido = gameKey === 'duvido';
const impostor = gameKey === 'impostor';
const limite = gameKey === 'jogo-do-limite';
const mentira = gameKey === 'quem-mente-melhor';
const archive = gameKey === 'expedicao-ao-arquivo';
const eightGame = gameKey === 'mesa-dos-oito-naipes';
const atlasGame = gameKey === 'atlas-dos-vinculos';
const alibiGame = gameKey === 'arquivo-de-alibis';
let alibiCase = 'random';
let alibiDifficulty = 'all';
const feiraGame = gameKey === 'feira-da-madrugada';
let feiraLength = 6;
const gambGame = gameKey === 'operacao-gambiarra';
let gambScene = 'fliperama';
let gambMinutes = 14;
const nightHub = gameKey === 'noite-de-jogos';
const distortGame = gameKey === 'desenha-e-distorce';
const cityGame = gameKey === 'cidade-dorme';
const intruder = gameKey === 'o-intruso';
const timeline = gameKey === 'linha-do-tempo';
const race = gameKey === 'corrida-das-pistas';
const top5 = gameKey === 'top-5';
const auction = gameKey === 'leilao-de-conhecimento';
const listGame = duvido || auction;
const themeLooks = {"Pokémon":["pokemon","sun"],"Animes":["anime","violet"],"Personagens de anime":["anime","violet"],"Desenhos clássicos":["disney","rose"],"Personagens da Disney":["disney","rose"],"Futebol":["jogadores","green"],"Futebol internacional":["jogadores","green"],"Futebol brasileiro":["futebol-brasileiro","green"],"Jogadores famosos de futebol":["jogadores","green"],"Basquete":["esportes","sun"],"Esportes":["esportes","sun"],"Esportes em geral":["esportes","sun"],"Séries":["series","blue"],"Filmes":["series","blue"],"Cinema e séries":["series","blue"],"ARK: Survival Evolved":["videogame","green"],"SMITE":["personagens","violet"],"Mitologia":["personagens","sun"],"Jogos de videogame":["videogame","blue"],"Jogos de sobrevivência":["videogame","green"],"Cultura geek e quadrinhos":["memes-e-geek","violet"],"Memes e cultura geek":["memes-e-geek","violet"],"Animais":["animais","green"],"Natureza":["animais","green"],"Comidas":["comidas","rose"],"Objetos":["objetos","blue"],"Profissões":["profissoes","sun"],"Personagens":["personagens","violet"]};
const themeFromLink = new URL(location.href).searchParams.get('tema');

Object.assign(themeLooks, {
  'Dia a dia': ['objetos', 'blue'],
  'Música brasileira': ['memes-e-geek', 'violet'],
  'Sabores e lanches': ['comidas', 'rose'],
  'TV brasileira': ['series', 'blue'],
  'Festas e tradições': ['comidas', 'sun'],
});

function themeArt(theme) {
  const look = Object.hasOwn(themeLooks, theme) ? themeLooks[theme] : undefined;
  return look && '/midia/jogos/tema-' + look[0] + '.webp';
}

const minimumPlayers = impostor || top5 || cityGame || distortGame || alibiGame ? 4 : (bluff && !creative) || duvido || mentira || gambGame || feiraGame ? 3 : 2;
const invite = new URL(location.href).searchParams.get('sala')?.toUpperCase();
const hasInvite = Boolean(invite && /^[A-Z0-9]{6}$/.test(invite));
const visibility = document.createElement('label');
visibility.className = 'public-room-option';
const publicRoom = document.createElement('input');
publicRoom.type = 'checkbox';
publicRoom.checked = true;
visibility.append(publicRoom, 'Mostrar sala e apelido do anfitrião na lista pública');
byId('entry-submit').before(visibility);
const directory = document.createElement('a');
directory.className = 'text-button directory-link';
directory.href = '/?jogo=' + encodeURIComponent(gameKey) + '#salas';
salaLive.entry(byId('entry-form'));
directory.textContent = 'Ver salas abertas';
byId('entry-form').after(directory);
let mode = 'create';
let session;
let reconnecting = false;
let retryAt = 0;
let retryDelay = 1200;
let connectionTimer;
let actionUncertain = false;
const connectionNotice = document.createElement('div');
connectionNotice.className = 'connection-notice';
connectionNotice.innerHTML = '<span role="status"></span><button type="button">Tentar agora</button>';
const connectionText = connectionNotice.querySelector('span');
const connectionRetry = connectionNotice.querySelector('button');
connectionRetry.onclick = () => {
  if(!reconnecting) { connectionNotice.hidden = true; return; }
  retryAt = 0;
  connectionRetry.disabled = true;
  void poll().finally(() => { connectionRetry.disabled = false; });
};
connectionNotice.hidden = true;
home.before(connectionNotice);

function setReconnecting(pending) {
  clearTimeout(connectionTimer);
  const recovered = reconnecting && !pending && session && state;
  reconnecting = pending;
  connectionNotice.hidden = !pending && !recovered;
  connectionNotice.classList.toggle('recovered', Boolean(recovered));
  connectionRetry.hidden = pending && navigator.onLine === false;
  connectionRetry.textContent = pending ? 'Tentar agora' : 'Fechar';
  if (pending) {
    const status = navigator.onLine === false ? 'Sem internet. A partida será atualizada quando a conexão voltar.' : 'Reconectando à partida…';
    connectionText.textContent = status + (actionUncertain ? ' A última jogada está sem confirmação.' : '');
  } else {
    connectionText.textContent = actionUncertain ? 'Conexão restabelecida. Confira a última jogada antes de repetir.' : 'Conexão restabelecida.';
    if (recovered) connectionTimer = setTimeout(() => { connectionNotice.hidden = true; }, actionUncertain ? 8000 : 3200);
    actionUncertain = false;
  }
  if (!busy) byId('entry-submit').disabled = pending && !state;
}

function retryConnection() {
  setReconnecting(true);
  retryAt = Date.now() + retryDelay;
  retryDelay = Math.min(10000, retryDelay * 2);
}
let state;
let draft;
let selection;
let busy = false;
let polling = false;
let revision = 0;
let serverClock;
let matchLength = 6;
let noteRounds;
let intruderDifficulty = 'normal';
let intruderReserveTarget = 1;
let intruderShorterLimit = 2;
let roundTime = 60;
let selectedThemes;
let pendingThemeSelection;
let themeSelectionTimer;
let themeBallotDraft;
let rankingMode = 'casa';
let top5Cycles = 2;
let top5Ballot = new Set();
let truthStatements = ['', '', ''];
let truthIndex = '';
let truthQuestion;
let archiveTab = 'map';
let timelineLapCount = 2;
let timelineReserve = 0;
let pendingTimelineSettings;
let timelineSettingsTimer;
let raceGoal = 15;
let assist = true;
let atlasDuration = 75;
let atlasScenario = 'classic';
let atlasTimeoutTurn;
let cityTalkTime = 75;
let cityAdvancePhase;

function showError(message = '') {
  const inline = byId('word-feedback');
  if (inline) {
    inline.textContent = message;
    inline.hidden = !message;
    errorBox.textContent = '';
    errorBox.hidden = true;
    return;
  }
  errorBox.textContent = message;
  errorBox.hidden = !message;
}

function setMode(next) {
  mode = next;
  const joining = next === 'join';
  byId('create-tab').setAttribute('aria-pressed', !joining);
  byId('join-tab').setAttribute('aria-pressed', joining);
  byId('entry-title').textContent = joining ? 'Entre na sala' : 'Monte sua sala';
  byId('entry-description').textContent = joining
    ? hasInvite ? 'Digite seu apelido para entrar nesta sala.' : 'Use o código que seu amigo compartilhou.'
    : 'Abra sua sala para a galera ou compartilhe só o convite.';
  byId('entry-submit').textContent = joining ? 'Entrar na sala' : 'Criar sala';
  byId('code-field').hidden = !joining || hasInvite;
  byId('code').required = joining && !hasInvite;
  visibility.hidden = joining;
  showError();
}

byId('rules-button').onclick = () => {
  ruleBook.showModal();
  ruleBook.scrollTop = 0;
};
if (atlasGame) byId('rules').addEventListener('close', () => byId('rules').querySelector('video')?.pause());
byId('create-tab').onclick = () => setMode('create');
byId('join-tab').onclick = () => setMode('join');
if (hasInvite) {
  byId('code').value = invite;
  setMode('join');
}

async function api(path, payload) {
  const headers = salaLive.headers(path);
  if (session) {
    headers['X-Room'] = session.code;
    headers['X-Player'] = session.token;
  }
  if (payload) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch('/api/' + path, {
      method: payload ? 'POST' : 'GET',
      headers,
      body: payload && JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new Error('Conexão indisponível.');
  }
  let data;
  try {
    data = response.status === 204 ? null : await response.json();
    salaLive.read(response);
  } catch {
    throw new Error('Servidor temporariamente indisponível.');
  }
  const serverTime = Number(response.headers.get('X-Game-Time'));
  if (serverTime > (serverClock?.time ?? 0)) serverClock = { time: serverTime, receivedAt: performance.now() };
  if (!response.ok) {
    const error = new Error(data.error);
    error.status = response.status;
    throw error;
  }
  return data;
}

function roomLink() {
  const url = new URL('/' + gameKey, location.href);
  url.searchParams.set('sala', session.code);
  return url;
}

byId('entry-form').onsubmit = async event => {
  event.preventDefault();
  if (busy || session) return;
  const code = (hasInvite ? invite : byId('code').value).trim().toUpperCase();
  const token = mode === 'join' && /^[A-Z0-9]{6}$/.test(code) && salaRoomToken(code);
  if (token) {
    session = { code, token };
    history.replaceState(null, '', roomLink());
    setReconnecting(true);
    void poll();
    return;
  }
  busy = true;
  byId('entry-submit').disabled = true;
  showError();
  try {
    const data = await api(mode, { name: byId('name').value, code: byId('code').value, game: gameKey, publicRoom: publicRoom.checked, theme: mode === 'create' ? themeFromLink : undefined });
    session = { code: data.state.code, token: data.token };
    history.replaceState(null, '', roomLink());
    update(data.state);
  } catch (error) {
    showError(error.message);
  } finally {
    busy = false;
    byId('entry-submit').disabled = false;
  }
};

function escape(value) {
  const span = document.createElement('span');
  span.textContent = value;
  return span.innerHTML.replaceAll('"', '&quot;');
}

const practicePanel = document.createElement('aside');
practicePanel.className = 'practice-panel';
practicePanel.hidden = true;
practicePanel.innerHTML = '<div class="practice-copy"><strong data-practice-heading>Modo treino</strong><p role="status"></p></div><div class="practice-actions"><button class="secondary" type="button" data-practice-jump hidden>Ir à jogada</button><button class="secondary" type="button" data-practice-audio aria-pressed="true">Narração ligada</button><button class="secondary" type="button" data-practice-replay hidden>Treinar de novo</button><a class="text-button" href="/' + gameKey + '">Sair do treino</a></div>';
game.before(practicePanel);
const practiceStartButton = document.createElement('button');
practiceStartButton.className = 'secondary practice-start';
practiceStartButton.type = 'button';
practiceStartButton.id = 'treino';
if (!nightHub && location.hash === '#treino') {
  window.addEventListener('load', () => {
    if (home.hidden) return;
    practiceStartButton.focus();
    practiceStartButton.scrollIntoView({ block: 'center' });
  }, { once:true });
}
practiceStartButton.textContent = 'Treinar sozinho';
if (!nightHub) byId('entry-form').after(practiceStartButton);
let practiceAudioEnabled = localStorage.getItem('sala:practice-audio') !== 'off';
let practiceAudioContext;
let practiceAudioSource;
let lastPracticeHint;
const practiceAudioBuffers = new Map();

function unlockPracticeAudio() {
  const Context = window.AudioContext ?? window.webkitAudioContext;
  if (!practiceAudioEnabled || !Context) return;
  practiceAudioContext ??= new Context();
  practiceAudioContext.resume().catch(() => {});
}

function stopPracticeAudio() {
  practiceAudioSource?.stop();
  practiceAudioSource = undefined;
}

async function playPracticeCue(cue, key) {
  stopPracticeAudio();
  if (!practiceAudioEnabled || !practiceAudioContext || cue === undefined) return;
  try {
    if (!practiceAudioBuffers.has(cue)) {
      const response = await fetch('/midia/sala/treino/' + cue + '.mp3');
      if (!response.ok) return;
      practiceAudioBuffers.set(cue, await practiceAudioContext.decodeAudioData(await response.arrayBuffer()));
    }
    if (!practiceAudioEnabled || lastPracticeHint !== key || !state?.practice || byId('rules').open) return;
    const source = practiceAudioContext.createBufferSource();
    source.buffer = practiceAudioBuffers.get(cue);
    source.connect(practiceAudioContext.destination);
    practiceAudioSource = source;
    source.onended = () => {
      source.disconnect();
      if (practiceAudioSource === source) practiceAudioSource = undefined;
    };
    source.start();
  } catch { /* Written guidance stays available if audio is blocked. */ }
}

async function enterPractice(options = {}) {
  if (busy || reconnecting) return;
  unlockPracticeAudio();
  busy = true;
  revision++;
  practiceStartButton.disabled = true;
  practicePanel.querySelector('[data-practice-replay]').disabled = true;
  showError();
  try {
    const data = await api('practice', { game: gameKey, name: byId('name').value.trim() || 'Jogador', ...options });
    session = { code: data.state.code, token: data.token };
    history.replaceState(null, '', roomLink());
    update(data.state);
  } catch (error) {
    showError(error.message);
  } finally {
    busy = false;
    practiceStartButton.disabled = false;
    practicePanel.querySelector('[data-practice-replay]').disabled = false;
  }
}

const cityPracticeDialog = cityGame ? document.createElement('dialog') : undefined;
if (cityPracticeDialog) {
  cityPracticeDialog.className = 'city-practice-dialog';
  cityPracticeDialog.setAttribute('aria-labelledby', 'city-practice-title');
  cityPracticeDialog.innerHTML = `<form method="dialog">
    <h2 id="city-practice-title">Escolha seu papel</h2>
    <p>Jogue até três ciclos de dia e noite com bots. A partida pode terminar antes se alguém cumprir a condição de vitória.</p>
    <label for="city-practice-role">Seu papel no treino</label>
    <select id="city-practice-role" name="role">
      <option value="citizen">Morador</option>
      <option value="mafia">Máfia</option>
      <option value="doctor" selected>Médico</option>
      <option value="detective">Detetive</option>
      <option value="witch">Bruxa</option>
      <option value="cupid">Cupido</option>
      <option value="jester">Bobo da Corte</option>
    </select>
    <div class="actions"><button class="secondary" value="cancel" formnovalidate>Cancelar</button>
      <button class="primary" value="start">Começar treino</button></div>
  </form>`;
  document.body.append(cityPracticeDialog);
  cityPracticeDialog.querySelector('form').onsubmit = event => {
    if (event.submitter?.value === 'cancel') return;
    event.preventDefault();
    cityPracticeDialog.close();
    enterPractice({ cityRole: byId('city-practice-role').value });
  };
}
const alibiPracticeDialog = alibiGame ? document.createElement('dialog') : undefined;
if (alibiPracticeDialog) {
  alibiPracticeDialog.setAttribute('aria-labelledby', 'alibi-practice-title');
  alibiPracticeDialog.className = 'alibi-practice-dialog';
  alibiPracticeDialog.innerHTML = `<form method="dialog">
    <h2 id="alibi-practice-title">Dificuldade do treino</h2>
    <p>O jogo sorteia um caso do nível escolhido. Seu parceiro bot dá dicas de investigação quando você pedir.</p>
    <label for="alibi-practice-level">Nível</label>
    <select id="alibi-practice-level">
      <option value="beginner">Iniciante · um indício decisivo</option>
      <option value="intermediate">Intermediário · pistas enganosas</option>
      <option value="advanced">Avançado · duas evidências cruzadas</option>
    </select>
    <div class="actions"><button class="secondary" value="cancel" formnovalidate>Cancelar</button>
      <button class="primary" value="start">Começar treino</button></div>
  </form>`;
  document.body.append(alibiPracticeDialog);
  alibiPracticeDialog.querySelector('form').onsubmit = event => {
    if (event.submitter?.value === 'cancel') return;
    event.preventDefault();
    alibiPracticeDialog.close();
    enterPractice({ alibiDifficulty: byId('alibi-practice-level').value });
  };
}
const atlasPracticeDialog = atlasGame ? document.createElement('dialog') : undefined;
if (atlasPracticeDialog) {
  atlasPracticeDialog.setAttribute('aria-labelledby', 'atlas-practice-title');
  atlasPracticeDialog.className = 'atlas-practice-dialog';
  atlasPracticeDialog.innerHTML = `<form method="dialog">
    <h2 id="atlas-practice-title">Escolha o treino</h2>
    <label for="atlas-practice-scenario">Cenário do treino</label>
    <select id="atlas-practice-scenario">
      <option value="classic">Expedição clássica · loja, guardião e duelo</option>
      <option value="relic">A Relíquia do Porto · treino guiado</option>
      <option value="relic-free">A Relíquia do Porto · modo livre com bots</option>
    </select>
    <div class="actions"><button class="secondary" value="cancel">Cancelar</button>
      <button class="primary" value="start">Começar treino</button></div>
  </form>`;
  document.body.append(atlasPracticeDialog);
  atlasPracticeDialog.querySelector('form').onsubmit = event => {
    if (event.submitter?.value === 'cancel') return;
    event.preventDefault();
    atlasPracticeDialog.close();
    enterPractice({ atlasScenario: byId('atlas-practice-scenario').value });
  };
}
const openPractice = () => {
  const dialog = cityPracticeDialog ?? alibiPracticeDialog ?? atlasPracticeDialog;
  if (dialog) dialog.showModal();
  else enterPractice();
};
practiceStartButton.onclick = openPractice;
practicePanel.querySelector('[data-practice-jump]').onclick = () => {
  const target = [...game.querySelectorAll('.practice-target')].find(element => element.getClientRects().length);
  target?.scrollIntoView({ block: 'center' });
  const control = target?.matches('button,input,select,textarea,a') ? target :
    target?.querySelector('input:not(:disabled),button:not(:disabled),select:not(:disabled),textarea:not(:disabled)');
  control?.focus({ preventScroll: true });
};
practicePanel.querySelector('[data-practice-replay]').onclick = openPractice;
practicePanel.querySelector('[data-practice-audio]').onclick = () => {
  practiceAudioEnabled = !practiceAudioEnabled;
  localStorage.setItem('sala:practice-audio', practiceAudioEnabled ? 'on' : 'off');
  lastPracticeHint = undefined;
  if (practiceAudioEnabled) unlockPracticeAudio();
  else stopPracticeAudio();
  showPracticeHint();
};

const atlasPracticeSteps = [
  ['Na sua mão, clique em Jogar todas. Os Cadernos geram a pesquisa usada para recrutar.', '[data-atlas-action="atlas-play-all"]', 4],
  ['No mercado, recrute Triscasca por 4 de pesquisa. A nova carta vai para o descarte.', '[data-atlas-action="atlas-recruit"][data-atlas-value^="0:"]', 5],
  ['Encerre o turno. O bot joga, e a próxima mão do treino trará Triscasca.', '[data-atlas-action="atlas-end"]', 6],
  ['Clique em Jogar todas. Jogue Triscasca e ganhe pesquisa sem sair do Porto-Aurora.', '[data-atlas-action="atlas-play-all"]', 7],
  ['Em Criaturas jogadas, evolua Triscasca por 3 de pesquisa. A carta evoluída vai para o descarte.', '[data-atlas-action="atlas-evolve"]', 8],
  ['Encerre o turno para receber Triscasca Serrano na próxima mão do treino.', '[data-atlas-action="atlas-end"]', 9],
  ['Clique em Jogar todas. Triscasca Serrano será seu líder e a mão vai gerar a força necessária para o duelo.', '[data-atlas-action="atlas-play-all"]', 10],
  ['Clique na Estação das Marés, ligada ao porto. Lá está o bot com uma criatura do tipo Maré.', '[data-atlas-action="atlas-move"][data-atlas-value="5"]', 11],
  ['Na seção Duelos, confira a vantagem de Raiz sobre Maré e clique em Duelar. O ataque custa 3 de força.', '[data-atlas-action="atlas-duel"]', 12],
];

const atlasExpansionPracticeSteps = [
  ['Você começa na Coroa Verde. Clique em Jogar todas. Os Cadernos da sua mão geram a pesquisa usada na loja.', '[data-atlas-action="atlas-play-all"]', 36],
  ['Na Loja de equipamentos, compre o Estandarte de Desafio por quatro de pesquisa. Ele passa pelo descarte antes de aparecer na sua mão.', '[data-atlas-action="atlas-buy"][data-atlas-value^="0:"]', 37],
  ['Em Duelos, use Trocar líder. A próxima criatura do baralho de batalha assume a frente por uma pesquisa. Esse baralho é separado da sua mão.', '[data-atlas-action="atlas-rotate"]', 38],
  ['Encerre o turno. Bia joga e, no treino, o Estandarte comprado vem na próxima mão.', '[data-atlas-action="atlas-end"]', 39],
  ['Jogue o Estandarte de Desafio para ganhar três de força. Equipamentos só dão seus recursos e efeitos quando você os joga.', 'gear', 40],
  ['Jogue as cartas restantes para ganhar passos, força e guarda. Você vai precisar de dois de força no covil e três no duelo.', '[data-atlas-action="atlas-play-all"]', 41],
  ['Clique na Serra das Garças. Cada movimento usa um passo e segue uma ligação no tabuleiro.', '[data-atlas-action="atlas-move"][data-atlas-value="20"]', 42],
  ['Entre na Mata dos Sinos. Os covis do mapa abrigam guardiões e mostram a ameaça e o poder do seu líder antes do ataque.', '[data-atlas-action="atlas-move"][data-atlas-value="21"]', 43],
  ['Clique em Batalhar e gaste dois de força. Com poder suficiente, você ganha carga. Depois do combate, a próxima criatura vira sua líder.', '[data-atlas-action="atlas-hunt"]', 44],
  ['Volte para a Serra das Garças, onde Bia está esperando. Para duelar, vocês precisam estar na mesma casa, fora de áreas seguras.', '[data-atlas-action="atlas-move"][data-atlas-value="20"]', 45],
  ['Veja em Duelos a vantagem do tipo Raiz sobre Maré. Clique em Duelar para gastar três de força. A guarda da rival pode absorver parte do dano.', '[data-atlas-action="atlas-duel"]', 46],
];

const atlasRelicPracticeSteps = [
  ['Caio pegou a relíquia e saiu do Observatório. Jogue todas as cartas para ganhar passos e força antes de interceptá-lo.', '[data-atlas-action="atlas-play-all"]'],
  ['Vá ao Pátio dos Ventos. Esse abrigo liga o Passo Estelar à rota do portador.', '[data-atlas-action="atlas-move"][data-atlas-value="11"]'],
  ['Entre na Encruzilhada, onde Caio está com a relíquia. Para duelar, vocês precisam estar na mesma casa fora de um abrigo.', '[data-atlas-action="atlas-move"][data-atlas-value="12"]'],
  ['Duele com Caio. O ataque custa 3 de força. Se ele voltar ao porto, a relíquia fica nesta casa.', '[data-atlas-action="atlas-duel"]'],
  ['Caio deixou a relíquia cair. Clique em Pegar relíquia para recuperá-la antes que outro jogador chegue.', '[data-atlas-action="atlas-relic-take"]'],
  ['Volte ao Pátio dos Ventos. Bia espera no abrigo para levar a relíquia enquanto você cobre a rota.', '[data-atlas-action="atlas-move"][data-atlas-value="11"]'],
  ['Passe a relíquia para Bia. Aliados só podem revezar no mesmo abrigo.', '[data-atlas-action="atlas-relic-pass"]'],
  ['Encerre o turno. Bia vai seguir para o Lago Espelhado e Duda pode tentar interceptá-la.', '[data-atlas-action="atlas-end"]'],
  ['Duda atacou Bia no Lago Espelhado. Jogue todas as cartas para ganhar passos e força e ajudar sua aliada.', '[data-atlas-action="atlas-play-all"]'],
  ['Vá ao Lago Espelhado, onde estão Bia e Duda.', '[data-atlas-action="atlas-move"][data-atlas-value="6"]'],
  ['Duele com Duda para tirar a rival da rota. Bia continua com a relíquia.', '[data-atlas-action="atlas-duel"]'],
  ['Encerre o turno. Com a rota livre, Bia passa pela Estação das Marés e entrega a relíquia no Porto-Aurora.', '[data-atlas-action="atlas-end"]'],
];

const archivePracticeSteps = [
  ['Abra a aba Missão e leia Dossiê reservado. Você precisa reunir 3 documentos e investigar pelo menos um deles em segredo.', '[data-archive-tab-button="mission"]', 13],
  ['Sua primeira parada é a Galeria. No mapa, escolha a sala ligada à Recepção.', '[data-archive-room="1"]', 14, 'map'],
  ['Clique em Investigar em segredo para receber uma pista privada e descartar uma alternativa. Isso usa um turno.', '[data-action="archive-investigate"]', 19, 'challenge'],
  ['Leia sua pista, escolha a resposta e clique em Reivindicar documento. Se errar, tente outra alternativa no próximo turno.', '[data-archive-choice], [data-action="archive-claim"]', 15, 'challenge'],
  ['Você arquivou o documento investigado. No mapa, siga da Galeria para o Mirante.', '[data-archive-room="2"]', 20, 'map'],
  ['No Mirante, responda ao desafio para conquistar o segundo documento.', '[data-archive-choice], [data-action="archive-claim"]', 21, 'challenge'],
  ['No mapa, vá do Mirante ao Cofre para encontrar o último documento.', '[data-archive-room="5"]', 22, 'map'],
  ['Responda ao último desafio e clique em Reivindicar documento para completar a missão.', '[data-archive-choice], [data-action="archive-claim"]', 23, 'challenge'],
];

function cityPracticeInstruction({ city, phase, me, practice }) {
  const advance = '#city-advance';
  if (practice.done) return [
    city.winner ? 'Confira quem venceu, o histórico e os papéis revelados.'
      : 'Os três ciclos terminaram sem uma vitória. Confira o histórico e os papéis revelados.',
    '.city-history, .city-roster', 35,
  ];
  if (phase === 'city-night') {
    if (city.nightRole === 'opening') {
      const waits = !city.alive.includes(me) || ['citizen', 'jester'].includes(city.roleId) || (city.roleId === 'cupid' && city.day > 1);
      const instruction = waits ? 'Você não tem ação nesta noite. Os bots jogam antes do amanhecer.'
        : 'Os bots jogam até chegar a hora da sua ação.';
      return [`Clique em Começar a noite. ${instruction}`, advance, city.day === 1 ? 24 : 34];
    }
    if (city.chosen) return ['Sua ação foi registrada em segredo. Clique em Avançar para o amanhecer para ver o que aconteceu.', advance, 30];
    const night = {
      mafia: ['Escolha um alvo da máfia. Seu aliado também vota em segredo. Se os votos empatarem, a máfia não elimina ninguém.', '[data-city-action="city-night-action"]', 25],
      doctor: ['Escolha quem proteger. Você pode se proteger, mas não pode repetir a pessoa da noite anterior.', '[data-city-action="city-night-action"]', 26],
      detective: ['Escolha quem investigar. O resultado aparece na sua carta ao amanhecer e só você pode vê-lo.', '[data-city-action="city-night-action"]', 27],
      cupid: ['Escolha duas pessoas diferentes e confirme o vínculo. Se uma sair da partida, a outra sai junto.', '#city-cupid-form select, #city-cupid-form button', 28],
      witch: ['Use uma poção disponível ou clique em Passar sem usar poção. Cada poção pode ser usada uma vez na partida.', '[data-city-action="city-night-action"], #city-advance', 29],
    };
    return night[city.roleId];
  }
  if (phase === 'city-discuss') {
    const extra = city.roleId === 'detective' && city.reports.length ? ' Seu relatório secreto está na sua carta.'
      : city.roleId === 'jester' ? ' Seu objetivo é sair pela votação da cidade.' : '';
    return ['Confira o relato da noite e o que os bots comentaram. Você pode escrever no chat antes de abrir a votação.' + extra, '#city-chat-form, #city-advance', 31];
  }
  if (!city.alive.includes(me)) return ['Você está como espectador. Clique em Apurar votos para ver o que a cidade decidiu.', advance, 33];
  return ['Vote em quem quer eliminar ou clique em Abster-se. Depois, confira o resultado antes da próxima noite.', '[data-city-action="city-vote"]', 32];
}

function practiceInstruction() {
  const { phase, practice, round } = state;
  if (eightGame) {
    const lesson = practice.eight;
    if (practice.done) return ['Você praticou os oito naipes e o uso de uma vida no espaço extra.', ''];
    if (lesson.passed) return [lesson.tip, '[data-eight-action="eight-lesson-next"]'];
    if (state.eight.effect?.kind === 'trim') return ['Sua mão ficou com três cartas. Escolha uma para voltar ao limite de duas.', '#eight-effect button'];
    if (state.eight.effect) return [lesson.tip, '#eight-effect select, #eight-effect button'];
    return [lesson.tip, state.eight.drawn ? '#eight-play [name="slot"], #eight-play button' : '[data-eight-action="eight-draw"]'];
  }
  if (practice.cityCycles) return cityPracticeInstruction(state);
  if (practice.atlasStarterLesson && state.atlas.starter) {
    return ['Escolha qualquer uma das três criaturas iniciais. Ela vai liderar a primeira batalha contra um guardião de tipo favorável.', '', 48];
  }
  if (practice.atlasFree && atlasGame) {
    const { atlas, me } = state;
    if (atlas.starter) return ['Escolha sua criatura inicial para começar a partida livre contra os bots.', ''];
    const carrier = atlas.members.find(member => member.id === atlas.relic.carrier);
    if (practice.done) return ['Partida livre concluída. Confira o resultado e o diário de bordo.', ''];
    if (!carrier) return ['A relíquia está em ' + atlas.places[atlas.relic.place].name + '. Jogue suas cartas e escolha por onde chegar.', ''];
    if (carrier.id === me) return ['Você carrega a relíquia. Escolha uma rota de volta ao Porto-Aurora e use os abrigos para evitar duelos.', ''];
    const member = atlas.members.find(player => player.id === me);
    return carrier.team === member.team
      ? ['Sua aliada carrega a relíquia. Você pode abrir caminho enfrentando rivais ou se encontrar com ela em um abrigo para revezar.', '']
      : [carrier.name + ' está com a relíquia. Observe as ligações do mapa e tente alcançá-lo fora das áreas seguras.', ''];
  }
  if (Number.isInteger(practice.step) && atlasGame && state.atlas.scenario === 'relic') {
    if (practice.done) return ['Relíquia entregue. Você interceptou Caio, recuperou a relíquia e protegeu Bia até a entrega no Porto-Aurora.', ''];
    return atlasRelicPracticeSteps[practice.step];
  }
  if (Number.isInteger(practice.step) && atlasGame) {
    if (state.atlas.expanded) {
      if (practice.done) return ['Treino concluído. Você comprou e usou um equipamento, trocou de líder, venceu um guardião e duelou com vantagem. Confira o diário de bordo.', '.atlas-log', 47];
      if (practice.atlasStarterLesson && practice.step === 2) {
        return ['No mercado de criaturas, recrute Ramalho por três de pesquisa. Ele entra no baralho de batalha e sua criatura inicial continua na liderança até o primeiro combate.', '[data-atlas-action="atlas-recruit"][data-atlas-value^="0:"]', 49];
      }
      if (practice.atlasStarterLesson && practice.step === 8) {
        return ['Compare o ataque base de três com a defesa quatro do guardião. A vantagem de tipo soma um ao ataque e faz a diferença entre falhar e vencer. Clique em Batalhar para testar.', '[data-atlas-action="atlas-hunt"]', 50];
      }
      const [tip, target, cue] = atlasExpansionPracticeSteps[practice.step];
      const gear = state.atlas.cards.find(card => card.name === 'Estandarte de Desafio');
      return [tip, target === 'gear' ? '[data-atlas-action="atlas-play"][data-atlas-value="' + gear.id + '"]' : target, cue];
    }
    if (practice.done) return ['Treino concluído. Você recrutou e evoluiu Triscasca e duelou com vantagem de tipo. Veja o efeito e o registro do duelo.', '', 3];
    return atlasPracticeSteps[practice.step];
  }
  if (Number.isInteger(practice.step) && archive) {
    if (practice.done) return ['Missão cumprida. Confira os três documentos e o objetivo secreto completo na aba Missão.', '[data-archive-tab-button="mission"]', 17];
    if (practice.step === 0 && archiveTab === 'mission') {
      return ['Leia a missão. Depois clique em Li a missão para voltar ao mapa.', '[data-action="practice-mission"]', 18];
    }
    const [tip, selector, cue, tab] = archivePracticeSteps[practice.step];
    return [tip, tab && archiveTab !== tab ? '[data-archive-tab-button="' + tab + '"]' : selector, cue];
  }
  if (alibiGame && !practice.done) return state.alibi.clues.length < 3
    ? ['Visite salas vizinhas para reunir pistas. Compare os documentos com os depoimentos e anote o que não bate.', '.alibi-map', 2]
    : [state.alibi.proofCount === 2
      ? 'Compare o que cada evidência confirma e escolha duas que, juntas, contradizem o depoimento. Se travar, peça uma dica ao parceiro.'
      : 'Selecione o suspeito e a evidência que contradiz o álibi. Você pode explorar mais salas antes de confirmar.', '#alibi-verdict-form', 1];
  if (feiraGame && !practice.done) {
    return state.feira.offers.some(offer => offer.to === state.me)
      ? ['Um bot enviou uma proposta. Veja o que vai entrar e sair do seu estoque antes de aceitar ou recusar.', '.feira-offer', 1]
      : ['Compre produtos para cumprir suas encomendas ou faça uma proposta aos bots. Depois, encerre seu turno.', '.feira-board, [data-feira-action="feira-end"]', 2];
  }
  if (gambGame && !practice.done) {
    const tips = {
      sequence: ['Compare as suas pistas com as que os bots enviaram. Depois, selecione os três controles na ordem indicada.', '.gamb-choices', 1],
      dial: ['Compare a posição de cada símbolo com o dígito que ele representa e confirme o código.', '#gamb-code', 0],
      route: ['Junte as características e selecione o único destino que combina com as três.', '.gamb-routes', 1],
    };
    return tips[state.ops.kind];
  }
  if (distortGame && !practice.done) {
    if (state.number % 2 === 0) return ['Leia a frase recebida, desenhe na tela e envie. Você pode trocar a cor, apagar ou desfazer.', '#distort-board, #distort-submit-drawing', 2];
    return [state.number === 1 ? 'Escreva uma frase ou use a ideia sugerida.' : 'Olhe o desenho recebido e escreva o que você acha que ele mostra.', '#distort-text-form', 0];
  }
  if (practice.done) return ['Confira o resultado e escolha Treinar de novo para repetir a prática.', '', 3];
  const write = (tip, field) => [tip, field, 0];
  const pick = (tip, field) => [tip, field, 1];
  const click = (tip, field) => [tip, field, 2];
  switch (phase) {
    case 'guess': return pick('Leia as duas respostas do bot. Escolha a nota de 0 a 10 e confirme.', '[data-number], [data-action="guess"]');
    case 'note-questions': return write('Escreva uma pergunta curta para o bot. Por exemplo, um jogo de PS2.', '#note-question-form');
    case 'clues': return write(gameKey === 'nota-secreta' ? 'Responda às duas perguntas com exemplos que valham a nota secreta.' : gameKey === 'respostas-sem-perguntas' ? 'Escreva uma pergunta que combine com a resposta exibida e envie.' : 'Invente uma resposta convincente para a pergunta e envie seu blefe.', '#clue-form');
    case 'vote': return pick(gameKey === 'respostas-sem-perguntas' ? 'Vote na pergunta do bot que melhor combina com a resposta.' : 'Procure a resposta verdadeira entre os blefes e confirme seu voto.', '[data-number], [data-action="vote"]');
    case 'identity': return write(round.questions.length ? 'Use a resposta do bot e a pista da carta para tentar um palpite. Você também pode fazer outra pergunta.' : 'Pergunte algo que possa ser respondido com sim ou não. Leia também a pista que o bot deixou.', '#identity-form');
    case 'word-live': return write('Leia a pista do bot, escreva a palavra que você acha que ela descreve e envie.', '#word-form');
    case 'duel-bid': return write('Escolha quantas capitais brasileiras você consegue listar e clique em Dar lance. Para começar, tente uma ou duas.', '#duel-bid-form');
    case 'duel-list': return round.preparing
      ? ['O bot duvidou. Pense nas capitais enquanto passam os cinco segundos.']
      : write('Digite uma capital brasileira por vez e clique em Adicionar item até alcançar seu lance.', '#duel-item-form');
    case 'spy-clues': return write('Leia sua carta e envie uma única palavra relacionada a ela. A cada etapa, dê uma dica diferente.', '#spy-form');
    case 'spy-vote': return pick('Compare as dicas. Selecione quem parece saber menos sobre a palavra secreta e confirme o voto.', '[data-suspect], [data-action="spy-vote"]');
    case 'limit-guess': return write('Digite sua estimativa. Tente chegar perto da resposta sem passar do valor real.', '#limit-form');
    case 'top5-play': return write('Sugira uma resposta popular para a pergunta. Use as sugestões ou escreva a sua. A rodada termina com cinco acertos ou dois erros.', '#top5-guess-form');
    case 'truth-prepare': return click('Clique em Sortear para receber três afirmações. Repare em qual delas aparece marcada como verdadeira.', '[data-action="truth-draw"]');
    case 'truth-interview': return byId('truth-reply-form')
      ? write('O bot fez uma pergunta. Escreva sua resposta ou abra a votação quando estiver pronto.', '#truth-reply-form')
      : click('Clique em Abrir votação. Os bots tentarão descobrir qual afirmação é verdadeira.', '[data-action="truth-open"]');
    case 'race-clue': return round.stage === 1
      ? click('Leia a primeira pista. Se quiser mais informação, clique para passar e abrir outra pista.', '#race-form, [data-action="race-pass"]')
      : write('Use as pistas acumuladas para mandar seu palpite. Você pode passar se precisar de mais uma pista.', '#race-form, [data-action="race-pass"]');
    case 'timeline-place': return pick('Escolha o espaço onde o evento se encaixa, do mais antigo para o mais recente, e confirme.', '[data-timeline-slot], [data-action="timeline-place"]');
    case 'intruder-vote': return pick('Escolha o item que foge à regra dos outros e confirme seu palpite.', '[data-intruder-choice], [data-action="intruder-guess"]');
    case 'intruder-bonus': return pick('Escolha a explicação que mostra por que aquele item é o intruso e confirme.', '[data-intruder-choice], [data-action="intruder-explain"]');
    case 'city-night': return pick('Você é o médico. Escolha um jogador para proteger durante esta noite.', '[data-city-action="city-night-action"]');
    case 'city-discuss': return click('A cidade acordou. Leia o relato da noite e clique em Abrir votação.', '#city-advance');
    case 'city-vote': return pick('Escolha quem você suspeita que faz parte da máfia. Os votos dos bots também contam.', '[data-city-action="city-vote"]');
    default: return ['Observe o resultado desta etapa antes da próxima jogada.'];
  }
}

function showPracticeHint() {
  practicePanel.hidden = !state?.practice;
  if (practicePanel.hidden) return;
  const [tip, target, cue] = practiceInstruction();
  const cityGuided = Boolean(state.practice.cityCycles);
  const guided = cityGuided || Number.isInteger(state.practice.step);
  const relicGuided = atlasGame && state.atlas.scenario === 'relic';
  const steps = eightGame ? state.practice.eight.total : atlasGame
    ? (relicGuided ? atlasRelicPracticeSteps : state.atlas.expanded ? atlasExpansionPracticeSteps : atlasPracticeSteps).length
    : archivePracticeSteps.length;
  practicePanel.classList.toggle('practice-panel-guided', guided);
  practicePanel.querySelector('[data-practice-heading]').textContent = guided
    ? state.practice.done ? 'Treino concluído' : cityGuided ? 'Modo treino · Ciclo ' + state.city.day + ' de ' + state.practice.cityCycles : 'Modo treino · Etapa ' + (state.practice.step + 1) + ' de ' + steps
    : state.practice.atlasFree ? 'Modo livre com bots' : 'Modo treino';
  const audioToggle = practicePanel.querySelector('[data-practice-audio]');
  audioToggle.hidden = relicGuided || eightGame;
  audioToggle.textContent = practiceAudioEnabled ? 'Narração ligada' : 'Narração desligada';
  audioToggle.setAttribute('aria-pressed', practiceAudioEnabled);
  practicePanel.querySelector('p').textContent = tip;
  practicePanel.querySelector('[data-practice-replay]').hidden = !state.practice.done;
  for (const old of game.querySelectorAll('.practice-target')) old.classList.remove('practice-target');
  if (target) for (const element of game.querySelectorAll(target)) {
    if (!element.disabled) element.classList.add('practice-target');
  }
  if (state.practice.done) {
    for (const element of game.querySelectorAll('[data-action="next"], [data-action="reset"], [data-atlas-action], [data-city-action], [data-archive-room], [data-archive-choice], [data-action^="archive-"]')) {
      element.disabled = true;
    }
  }
  practicePanel.querySelector('[data-practice-jump]').hidden = state.practice.done ||
    ![...game.querySelectorAll('.practice-target')].some(element => element.getClientRects().length);
  if (state.practice.done && !game.querySelector('[data-repeat-training]')) {
    const next = game.querySelector('[data-action="next"],[data-action="reset"]');
    if (next) {
      const replay = document.createElement('button');
      replay.className = 'primary';
      replay.type = 'button';
      replay.dataset.repeatTraining = '';
      replay.textContent = 'Treinar de novo';
      replay.onclick = openPractice;
      next.replaceWith(replay);
    }
  }
  const key = state.code + ':' + (state.practice.cityCycles ? state.number : state.practice.step ?? '') + ':' + tip;
  if (lastPracticeHint !== key) {
    lastPracticeHint = key;
    playPracticeCue(cue, key);
  }
}


function update(next) {
  salaLive.sync(next);
  if (session && !session.remembered) {
    salaRememberRoom(session, next);
    session.remembered = true;
  }
  if (next.game && next.game !== gameKey) {
    location.replace('/' + next.game + '?sala=' + encodeURIComponent(next.code));
    return;
  }
  salaTurnNotice?.(next);
  if (JSON.stringify(next) === JSON.stringify(state)) return;
  if (distortGame && state?.code === next.code && state.phase === 'distort-turn' && next.phase === state.phase &&
      state.number === next.number && state.distort.submitted === next.distort.submitted) {
    state = next;
    byId('distort-ready').textContent = next.distort.ready + ' de ' + next.distort.total + ' enviaram';
    salaRenderScoreboard(game, next, escape);
    return;
  }
  if (state?.code === next.code && state.phase === 'note-questions' && next.phase === state.phase &&
      state.number === next.number && state.round.ownQuestion === next.round.ownQuestion && byId('note-question-count')) {
    state = next;
    byId('note-question-count').textContent = noteQuestionProgress(next);
    return;
  }
  if (state?.code === next.code && state?.phase === 'clues' && next.phase === 'clues' && state.number === next.number && !next.round?.holder) {
    const ownClue = snapshot => snapshot.round.clues.find(clue => clue.id === snapshot.me);
    if (ownClue(state)?.clue === ownClue(next)?.clue && ownClue(state)?.peerClue === ownClue(next)?.peerClue) {
      state = next;
      byId('clue-count').textContent = clueCount(next);
      return;
    }
  }
  if (!state || state.code !== next.code || state.phase !== next.phase || state.number !== next.number) {
    selection = undefined;
    draft = undefined;
    notePeerDraft = undefined;
    noteQuestionDraft = undefined;
    noteSuggestionIndex = 0;
    top5Ballot = new Set();
    truthStatements = ['', '', ''];
    truthIndex = '';
    truthQuestion = undefined;
  }
  if (race && state?.round?.stage !== next.round?.stage) draft = undefined;
  if (impostor && state?.round?.wave !== next.round?.wave) draft = undefined;
  const previous = state;
  if (next.phase !== 'lobby' || previous?.code !== next.code) {
    pendingThemeSelection = undefined;
    pendingTimelineSettings = undefined;
    themeBallotDraft = undefined;
    clearTimeout(themeSelectionTimer);
    clearTimeout(timelineSettingsTimer);
  }
  if (archive && next.practice && (previous?.code !== next.code || previous.practice?.step !== next.practice.step || next.practice.done && !previous.practice?.done)) {
    archiveTab = next.practice.done ? 'mission' : archivePracticeSteps[next.practice.step]?.[3] ?? 'map';
  }
  state = next;
  render();
  const scored = salaShowScoreChanges(game, previous, next);
  if (!(next.openingAt > matchClockNow()) && !next.practice && !distortGame && !nightHub && !gambGame && !feiraGame && !alibiGame && !eightGame) salaNarrateMatch(previous, next, scored);
  if (atlasGame) {
    atlasSyncEffects(previous, next, escape);
    atlasSyncRegion(next);
  }
  if (cityGame) {
    cityNarratorButton.hidden = Boolean(next.practice);
    if (next.practice) {
      cityStopNarration();
      if (citySky(previous) !== citySky(next)) cityPrepareSkyTransition(citySky(previous), citySky(next));
    } else citySyncNarration(next, previous);
  }
}

let notePeerDraft;
let noteQuestionDraft;
let noteSuggestionIndex = 0;
let noteQuestionMatcher;

async function updateNoteQuestionWarning() {
  const field = byId('note-question');
  if (!field || !state?.round?.questionHistory) return;
  noteQuestionMatcher ??= import('/text-match.mjs');
  const { noteQuestionKey, noteQuestionRepeated } = await noteQuestionMatcher;
  if (field !== byId('note-question')) return;
  const repeated = noteQuestionRepeated(noteQuestionKey(field.value), state.round.questionHistory);
  const warning = byId('note-repeat-warning');
  warning.hidden = !repeated;
  if (repeated) field.setAttribute('aria-describedby', warning.id);
  else field.removeAttribute('aria-describedby');
  const submit = field.form.querySelector('button[type="submit"]');
  submit.textContent = repeated ? 'Enviar mesmo assim' : state.round.ownQuestion ? 'Atualizar pergunta' : 'Enviar pergunta';
}

function noteQuestionProgress({ round, players }) {
  if (round.holder) return 'Depois de enviar, você também vai palpitar.';
  return `${round.questionCount} de ${players.length} perguntas enviadas`;
}

function clueCount({ round, players }) {
  if (round.holder) return 'As duas respostas serão mostradas juntas. Não revele a nota.';
  if (round.twoQuestions) return `${round.answerCount} de ${players.length} jogadores enviaram as duas respostas`;
  return bluff ? `${round.clues.length} de ${players.length} ${creative ? 'perguntas' : 'respostas'} enviadas`
    : `${round.clues.length} de ${players.length - 1} pistas enviadas`;
}

function bluffContent({ phase, me, number, round, total, players, duo }, owner, nameOf) {
  const heading = `<p class="eyebrow">Rodada ${number} de ${total} · ${escape(round.theme)}</p>
    ${creative ? `<h2>A resposta da rodada</h2><blockquote class="answer-prompt">${escape(round.question)}</blockquote>`
    : `<h2>${escape(round.question)}</h2>`}`;
  if (phase === 'clues') {
    const own = round.clues.find(clue => clue.id === me);
    const title = creative
      ? own ? 'Pergunta enviada. Você pode editar enquanto aguarda.' : 'Qual pergunta levaria a essa resposta?'
      : own ? 'Resposta enviada. Você pode editar enquanto aguarda.' : 'Invente uma resposta convincente.';
    return heading + `<form id="clue-form">
      <label for="clue">${title}</label>
      <input id="clue" maxlength="160" enterkeyhint="send" ${creative ? 'lang="pt-BR" spellcheck="true" autocorrect="on" autocapitalize="sentences"' : ''}
        value="${escape(draft ?? own?.clue ?? '')}" required>
      <button class="primary">${own ? 'Atualizar' : 'Enviar'} ${creative ? 'pergunta' : 'resposta'}</button>
    </form><p class="muted actions" id="clue-count" aria-live="polite">${clueCount(state)}</p>`;
  }
  if (phase === 'vote') {
    const voted = round.ownVote !== undefined;
    return heading + `<p class="muted">${voted ? 'Voto enviado. Aguarde o restante do grupo.' :
      duo ? 'Qual pergunta a outra pessoa escreveu? As outras são da casa.' : creative ? 'Qual pergunta merece seu voto?' : 'Qual resposta você acha verdadeira?'}</p>
      <div class="answer-options">${round.options.map(({ text, own }, index) =>
        duo && own ? '' : `<button class="secondary" data-number="${index}" aria-pressed="${(round.ownVote ?? selection) === index}" ${own || voted ? 'disabled' : ''}>${escape(text)}${own ? creative ? ' (sua pergunta)' : ' (seu blefe)' : ''}</button>`).join('')}</div>
      ${voted ? '' : `<div class="actions"><button class="primary" data-action="vote" ${selection === undefined ? 'disabled' : ''}>Confirmar voto</button></div>`}
      <p class="muted actions" aria-live="polite">${round.voted} de ${players.length} votos</p>`;
  }
  const duoFeedback = duo ? `<p><strong>${round.options[round.ownVote]?.author ? 'Você acertou! +1 ponto' : 'Você escolheu uma pergunta da casa.'}</strong></p>` : '';
  const topVotes = Math.max(...round.options.map(option => option.voters.length));
  const results = round.options.map(({ text, author, voters }) => {
    const highlight = duo ? author && author !== me : creative ? voters.length === topVotes && topVotes > 0 : !author;
    const label = duo && !author ? 'Pergunta da casa' : creative ? 'Pergunta de ' + nameOf(author) : author ? 'Blefe de ' + nameOf(author) : 'Resposta verdadeira';
    return `<li class="${highlight ? 'correct-answer' : ''}">
      <strong>${label}</strong>${escape(text)}
      <p class="muted">${voters.length ? 'Votos de ' + voters.map(nameOf).join(', ') : 'Nenhum voto'}</p></li>`;
  }).join('');
  return heading + duoFeedback + `<ul class="list clues">${results}</ul><div class="actions">${owner
    ? `<button class="primary" data-action="next">${number === total ? 'Ver resultado final' : 'Próxima rodada'}</button>`
    : '<p class="muted">Aguardando o anfitrião avançar.</p>'}</div>`;
}

function identityContent({ phase, me, number, round, players }, owner, nameOf) {
  const guessing = me === round.guesser;
  const answers = { sim: 'Sim', nao: 'Não', 'nao-sei': 'Não sei' };
  const pending = round.questions.at(-1);
  const waiting = pending && !pending.reply;
  const endButton = owner ? '<button class="text-button" data-action="finish">Encerrar partida</button>' : '';
  let content = `<p class="eyebrow">Rodada ${number} · ${escape(round.theme)}</p>
    <h2>${phase === 'result' ? 'Identidade revelada' : guessing ? 'Quem é você?' : nameOf(round.guesser) + ' está adivinhando'}</h2>`;
  if (round.secret) {
    const art = round.artwork;
    content += `<figure class="identity-card">
      ${art ? `<img src="${escape(art.url)}" alt="" width="150" height="150">` : ''}
      <figcaption><span>${phase === 'result' ? 'A carta da rodada' : 'Identidade secreta'}</span>
        <strong>${escape(round.secret)}</strong>
        ${art && !art.exact ? '<span class="theme-art-label">Ilustração do tema</span>' : ''}
      </figcaption></figure>`;
  }
  if (phase === 'result') {
    content += `<p>${round.matched ? (guessing ? 'Você acertou!' : nameOf(round.guesser) + ' acertou!') : 'A rodada terminou.'}
      <strong>+${round.points} ${round.points === 1 ? 'ponto' : 'pontos'}</strong></p>`;
  }
  if (round.questions.length) {
    content += `<ol class="list identity-history" aria-label="Perguntas da rodada">${round.questions.map(question =>
      `<li><span>${escape(question.text)}</span><strong>${question.reply ? answers[question.reply] : phase === 'result' ? 'Sem resposta' : 'Aguardando'}</strong></li>`).join('')}</ol>`;
  }
  if (round.hints.length) {
    content += `<ul class="list clues identity-hints" aria-label="Dicas da rodada">${round.hints.map(({ author, text }) =>
      `<li><strong>Dica de ${nameOf(author)}</strong>${escape(text)}</li>`).join('')}</ul>`;
  }
  if (round.guesses.length && (phase === 'result' || guessing)) {
    content += `<div class="guess-panel">
      <h3>Palpites da rodada</h3>
      <ul class="guess-strip">${round.guesses.map((guess, index) => {
        const correct = phase === 'result' && round.matched && index === round.guesses.length - 1;
        const image = round.guessImages?.[index];
        return `<li ${correct ? 'class="guess-correct"' : ''}>
          ${image ? `<img src="${escape(image)}" alt="" width="42" height="42" loading="lazy">` : ''}
          <span>${escape(guess)}<small>${correct ? 'Acertou' : 'Palpite incorreto'}</small></span></li>`;
      }).join('')}</ul></div>`;
  }
  if (phase === 'result') {
    return content + `<div class="actions">${owner
      ? `<button class="primary" data-action="next">Próxima rodada</button>${endButton}`
      : '<p class="muted">Aguardando o anfitrião avançar.</p>'}</div>`;
  }
  if (waiting) {
    content += `<p class="muted actions" aria-live="polite">${pending.received} de ${players.length - 1} respostas</p>`;
  }
  if (guessing) {
    return content + `<form id="identity-form">
        <label for="clue">Sua pergunta ou palpite</label>
        <input id="clue" maxlength="160" enterkeyhint="done" value="${escape(draft ?? '')}" required>
        <div class="actions">
          <button class="secondary" type="submit" data-command="ask" ${waiting ? 'disabled' : ''}>Perguntar</button>
          <button class="primary" type="submit" data-command="identify">Dar palpite</button>
        </div>
      </form>
      <div class="actions"><button class="text-button" data-action="skip">Passar a vez</button>${endButton}</div>`;
  }
  if (!waiting || pending.ownAnswer) {
    content += `<p class="muted actions">${waiting ? 'Resposta enviada. Aguarde o restante do grupo.' : 'Aguardando a próxima pergunta ou o palpite.'}</p>`;
  } else {
    content += `<div class="actions" aria-label="Responda à pergunta">${Object.entries(answers).map(([value, label]) =>
      `<button class="secondary" data-answer="${value}">${label}</button>`).join('')}</div>`;
  }
  return content + `<form id="identity-form">
    <label for="clue">Dê uma dica sem revelar a identidade</label>
    <input id="clue" maxlength="160" enterkeyhint="send" value="${escape(draft ?? '')}" required>
    <button class="primary" type="submit" data-command="hint">Enviar dica</button>
  </form>${endButton ? `<div class="actions">${endButton}</div>` : ''}`;
}

function roomThemeOptions() {
  return state.categories.filter(theme => theme !== 'Misturar temas');
}

function lobbyDeckStatus(title, decks, lowThreshold = 0) {
  if (!decks?.length) return '';
  const sorted = [...decks].sort((a, b) => a.remaining - b.remaining || a.theme.localeCompare(b.theme, 'pt-BR'));
  return `<fieldset class="theme-picker">
    <legend>${title}</legend>
    <dl class="intruder-deck-list">${sorted.map(({ theme, total, remaining }) => `<div><dt>${escape(theme)}</dt>
      <dd>${remaining} de ${total} por sair
      ${remaining === 0 ? '<strong>Reinicia ao sortear este tema</strong>' :
        remaining <= lowThreshold ? '<strong>Perto de reiniciar</strong>' : ''}</dd></div>`).join('')}</dl>
  </fieldset>`;
}

function intruderDeckStatus() {
  const { cardCounts, hardRemaining } = state;
  if (!hardRemaining) return '';
  return lobbyDeckStatus('Cartas restantes no Difícil', roomThemeOptions().map(theme => ({
    theme, remaining: hardRemaining[theme], total: cardCounts[theme].hard,
  })));
}

function timelineRolloverForecast(decks, draws) {
  const minimum = decks.map(() => 0);
  let unassigned = draws;
  let partial = [];
  // Each pass gives one draw to every deck that still has space in the first line.
  while (unassigned) {
    const eligible = decks.map((_, i) => i).filter(i => minimum[i] < decks[i].total);
    if (!eligible.length) break;
    if (unassigned < eligible.length) {
      partial = eligible;
      break;
    }
    for (const index of eligible) minimum[index]++;
    unassigned -= eligible.length;
  }
  const newLine = unassigned > 0 && !partial.length;
  const definite = [];
  const possible = [];
  const distribution = decks.map((deck, i) => {
    const min = minimum[i];
    const max = min + Number(partial.includes(i));
    if (min > deck.remaining || (newLine && decks.length === 1)) definite.push(deck.theme);
    else if (max > deck.remaining) possible.push(deck.theme);
    return { theme: deck.theme, min, max, leftMin: deck.remaining - max, leftMax: deck.remaining - min };
  });
  const anyDefinite = Boolean(definite.length || newLine ||
    (partial.length && unassigned > partial.length - possible.length));
  return { definite, possible, anyDefinite, newLine, distribution };
}

function timelineExtraCombinations(marked, unmarked, draws, limit = 4) {
  const levels = [...new Set([draws, ...[...marked, ...unmarked]
    .filter(deck => deck.remaining < deck.total).map(deck => deck.remaining)])].sort((a, b) => b - a);
  const combinations = new Map();
  for (const level of levels) {
    if (!level) continue;
    const supportsLevel = deck => deck.remaining === deck.total || deck.remaining >= level;
    if (!marked.every(supportsLevel)) continue;
    // A partially used deck can restart as soon as the draw reaches its next pass.
    const capacity = deck => Math.min(deck.total, level);
    const shortfall = draws - marked.reduce((sum, deck) => sum + capacity(deck), 0);
    const candidates = unmarked.filter(supportsLevel).sort((a, b) =>
      capacity(b) - capacity(a) || b.remaining - a.remaining || a.theme.localeCompare(b.theme, 'pt-BR'));
    const totals = [0];
    for (const deck of candidates) totals.push(totals.at(-1) + capacity(deck));
    let found = 0;
    function search(start, slots, needed, extras) {
      if (found === limit || start + slots > candidates.length || totals[start + slots] - totals[start] < needed) return;
      if (!slots) {
        found++;
        const themes = [...extras].sort((a, b) => a.localeCompare(b, 'pt-BR'));
        combinations.set(JSON.stringify(themes), themes);
        return;
      }
      for (let i = start; i <= candidates.length - slots && found < limit; i++) {
        if (totals[i + slots] - totals[i] < needed) break;
        const deck = candidates[i];
        search(i + 1, slots - 1, needed - capacity(deck), [...extras, deck.theme]);
      }
    }
    for (let size = 1; size <= candidates.length && found < limit; size++) search(0, size, shortfall, []);
  }
  return [...combinations.values()].sort((a, b) => a.length - b.length).slice(0, limit);
}

function timelineReserveOptions(marked, unmarked, draws, reserve, limit) {
  if (marked.some(deck => deck.remaining < reserve)) return [];
  const holdBack = deck => ({ ...deck, remaining: deck.remaining - reserve });
  return timelineExtraCombinations(marked.map(holdBack),
    unmarked.filter(deck => deck.remaining >= reserve).map(holdBack), draws, limit);
}

function timelineBestReserve(marked, unmarked, draws, safeChoice, target) {
  let best = safeChoice;
  const initial = [...marked, ...unmarked.filter(deck => safeChoice.includes(deck.theme))];
  const achieved = Math.min(...timelineRolloverForecast(initial, draws).distribution.map(deck => deck.leftMin));
  let floor = Math.max(achieved, target) + 1;
  let ceiling = Math.min(...marked.map(deck => deck.remaining));
  while (floor <= ceiling) {
    const reserve = Math.floor((floor + ceiling) / 2);
    const [choice] = timelineReserveOptions(marked, unmarked, draws, reserve, 1);
    if (choice) {
      best = choice;
      floor = reserve + 1;
    } else ceiling = reserve - 1;
  }
  return best;
}

function timelineCombinedPlan(marked, unmarked, lapsOptions, players, currentLaps, maxSafe, reserve) {
  for (const laps of [...lapsOptions].reverse()) {
    if (laps >= currentLaps || laps <= (maxSafe ?? 0)) continue;
    const draws = laps * players + 1;
    const combinations = timelineReserveOptions(marked, unmarked, draws, reserve);
    if (combinations.length) return { laps, draws, combinations };
  }
}

function timelineHighlightReserve(combinations, marked, unmarked, draws, target) {
  if (!combinations.length) return;
  const strongest = timelineBestReserve(marked, unmarked, draws, combinations[0], target);
  const key = JSON.stringify(strongest);
  if (!combinations.some(themes => JSON.stringify(themes) === key)) {
    if (combinations.length === 4) combinations.pop();
    combinations.push(strongest);
    combinations.sort((a, b) => a.length - b.length);
  }
  return key;
}

function timelineCombinationMarkup(themes, marked, unmarked, draws, { recommended = false, fewest = false, laps } = {}) {
  const decks = [...marked, ...unmarked.filter(deck => themes.includes(deck.theme))];
  const { distribution } = timelineRolloverForecast(decks, draws);
  const reserve = Math.min(...distribution.map(deck => deck.leftMin));
  const range = (min, max) => min === max ? min : `${min} a ${max}`;
  return `<div class="intruder-combination${recommended || fewest ? ' intruder-combination-recommended' : ''}">
    <table>
      <caption>Adicionar ${themes.map(escape).join(', ')}
        ${laps ? `<small class="intruder-reserve">${fewest ? 'Menos temas extras · ' : ''}${themes.length}
          ${themes.length === 1 ? 'tema extra' : 'temas extras'}</small>` : ''}
        <small class="intruder-reserve">${recommended ? 'Maior saldo garantido · ' : 'Saldo garantido · '}
          ${reserve} ${reserve === 1 ? 'carta' : 'cartas'} no baralho com menos</small></caption>
      <thead><tr><th scope="col">Tema</th><th scope="col">Podem sair</th><th scope="col">Vão sobrar</th></tr></thead>
      <tbody>${distribution.map(({ theme, min, max, leftMin, leftMax }) => `<tr>
        <th scope="row">${escape(theme)}</th><td>${range(min, max)}</td><td>${range(leftMin, leftMax)}</td>
      </tr>`).join('')}</tbody>
    </table>
    <button class="secondary" type="button" data-timeline-extra-themes="${escape(JSON.stringify(themes))}"
      ${laps ? `data-timeline-combined-laps="${laps}"` : `aria-label="Adicionar ${escape(themes.join(', '))}"`}>${laps
        ? 'Aplicar ajuste combinado' : themes.length === 1 ? 'Adicionar tema' : 'Adicionar temas'}</button>
  </div>`;
}

function updateTimelineRollover() {
  const notice = byId('timeline-rollover');
  if (!notice) return;
  const adjust = byId('timeline-safe-laps');
  if (adjust) adjust.hidden = true;
  const suggestion = byId('timeline-extra-suggestion');
  if (suggestion) suggestion.hidden = true;
  const decks = state.timelineDeckStatus?.filter(deck => selectedThemes.has(deck.theme)) ?? [];
  if (!decks.length) {
    notice.textContent = 'Marque pelo menos um tema para ver a previsão.';
    return;
  }
  const rounds = state.players.length * timelineLapCount;
  const forecast = timelineRolloverForecast(decks, rounds + 1);
  const { definite, possible, anyDefinite, newLine } = forecast;
  const meetsTarget = plan => !plan.anyDefinite && !plan.possible.length &&
    plan.distribution.every(deck => deck.leftMin >= timelineReserve);
  const meetsCurrent = meetsTarget(forecast);
  const maxSafe = state.laps.filter(laps => meetsTarget(timelineRolloverForecast(decks, state.players.length * laps + 1))).at(-1);
  const targetLabel = `${timelineReserve} ${timelineReserve === 1 ? 'carta restante' : 'cartas restantes'} por tema`;
  const summary = anyDefinite ? 'Pelo menos um baralho vai reiniciar.' : possible.length
    ? 'Pode haver reinício, dependendo do sorteio.' : 'Dá para jogar sem reiniciar os baralhos.';
  notice.innerHTML = `<strong>${summary}</strong><br>
    ${rounds} ${rounds === 1 ? 'carta jogada' : 'cartas jogadas'} + 1 carta inicial da mesa.
    ${definite.length ? '<br>Reinício certo · ' + definite.map(escape).join(', ') : ''}
    ${possible.length ? '<br>Podem reiniciar · ' + possible.map(escape).join(', ') : ''}
    ${newLine ? '<br>A partida passa da capacidade da primeira linha.' : ''}
    ${timelineReserve ? `<br>${meetsCurrent ? 'Meta garantida' : 'Meta em risco'} · ${targetLabel}.` : ''}
    ${maxSafe === undefined ? (timelineReserve
      ? '<br>Com esses temas, a meta fica em risco até com uma carta por pessoa.'
      : '<br>Com esses temas, até uma carta por pessoa pode reiniciar um baralho.') : ''}`;
  if (adjust && maxSafe !== undefined && maxSafe !== timelineLapCount) {
    adjust.dataset.timelineSafeLaps = String(maxSafe);
    adjust.textContent = `Ajustar para ${maxSafe} ${maxSafe === 1 ? 'carta' : 'cartas'} por pessoa ${timelineReserve ? 'com a meta garantida' : 'sem reiniciar'}`;
    adjust.hidden = false;
  }
  if (suggestion && !meetsCurrent) {
    const unmarked = state.timelineDeckStatus.filter(deck => !selectedThemes.has(deck.theme));
    const combinations = timelineReserveOptions(decks, unmarked, rounds + 1, timelineReserve);
    const strongest = timelineHighlightReserve(combinations, decks, unmarked, rounds + 1, timelineReserve);
    const combined = combinations.length ? null
      : timelineCombinedPlan(decks, unmarked, state.laps, state.players.length, timelineLapCount, maxSafe, timelineReserve);
    const combinedStrongest = combined && timelineHighlightReserve(combined.combinations, decks, unmarked, combined.draws, timelineReserve);
    suggestion.innerHTML = combinations.length ? `<h3>Temas extras para manter ${timelineLapCount} ${timelineLapCount === 1 ? 'carta' : 'cartas'} por pessoa</h3>
      <p class="muted">As faixas variam conforme o sorteio e já incluem a carta inicial da mesa.</p>
      <div class="intruder-combinations">${combinations.map(themes => timelineCombinationMarkup(themes, decks, unmarked, rounds + 1, { recommended: JSON.stringify(themes) === strongest })).join('')}</div>`
      : combined ? `<h3>Ajuste combinado</h3>
        <p>A maior duração possível com os temas marcados é de <strong>${combined.laps} ${combined.laps === 1 ? 'carta' : 'cartas'} por pessoa</strong>.
          São ${combined.draws - 1} cartas jogadas + 1 carta inicial da mesa.</p>
        <div class="intruder-combinations">${combined.combinations.map((themes, index) =>
          timelineCombinationMarkup(themes, decks, unmarked, combined.draws, {
            laps: combined.laps, fewest: index === 0, recommended: JSON.stringify(themes) === combinedStrongest,
          })).join('')}</div>`
      : `<p class="muted">Nenhum conjunto de temas extras comporta essa duração${timelineReserve ? ' e garante a meta' : ''} com a seleção atual.</p>`;
    suggestion.hidden = false;
  }
}

function setTimelineSettings(laps, reserve = timelineReserve) {
  timelineLapCount = laps;
  timelineReserve = reserve;
  pendingTimelineSettings = { code: state.code, laps, reserve };
  byId('timeline-laps').value = String(laps);
  updateTimelineRollover();
  clearTimeout(timelineSettingsTimer);
  timelineSettingsTimer = setTimeout(saveTimelineSettings, 150);
}

async function saveTimelineSettings() {
  const pending = pendingTimelineSettings;
  if (!pending || state?.phase !== 'lobby' || pending.code !== state.code) return;
  if (busy || reconnecting) {
    timelineSettingsTimer = setTimeout(saveTimelineSettings, 250);
    return;
  }
  const saved = await send('timeline-laps-setting', { laps: pending.laps, reserve: pending.reserve });
  if (pending !== pendingTimelineSettings) return;
  pendingTimelineSettings = undefined;
  if (!saved) {
    const error = errorBox.textContent;
    render();
    if (!reconnecting) showError(error);
  }
}

const themeKitKey = 'sala:temas:' + gameKey;
function savedThemeKit() {
  try {
    const data = JSON.parse(localStorage.getItem(themeKitKey));
    return Array.isArray(data) ? roomThemeOptions().filter(name => data.includes(name)) : [];
  } catch { return []; }
}
function themeFinder(id, label) {
  return `<div class="theme-finder">
    <input type="search" autocomplete="off" id="${id}" aria-label="${label}" placeholder="Buscar tema" enterkeyhint="search">
    <button class="secondary" type="button" hidden>Limpar busca</button>
    <small role="status"></small></div>`;
}

function mountThemeFinders(previous) {
  for (const box of game.querySelectorAll('.theme-finder')) {
    const field = box.querySelector('input');
    const reset = box.querySelector('button');
    const status = box.querySelector('small');
    const choices = [...box.nextElementSibling.querySelectorAll('input')];
    const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    const filter = () => {
      const term = normalize(field.value);
      let found = 0;
      for (const choice of choices) {
        const visible = normalize(choice.value).includes(term);
        choice.closest('label').hidden = !visible;
        if (visible) found++;
      }
      reset.hidden = !field.value;
      status.textContent = !term ? '' : !found ? 'Nenhum tema encontrado. Tente outro nome.' :
        found + (found === 1 ? ' tema encontrado' : ' temas encontrados') + ' · A busca mantém suas marcações.';
    };
    field.oninput = filter;
    field.onkeydown = e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        choices.find(choice => !choice.closest('label').hidden)?.focus();
      }
    };
    reset.onclick = () => { field.value = ''; filter(); field.focus(); };
    field.value = previous.get(field.id) || '';
    filter();
  }
}

function themeSettings() {
  const categories = roomThemeOptions();

  return `<fieldset class="theme-picker">
    <legend>${mentira ? 'Temas das cartas da casa' : 'Temas da partida'}</legend>
    <p class="muted" id="theme-count" aria-live="polite">${selectedThemes.size} de ${categories.length} selecionados</p>
    <div class="kit-tools">
      <button class="text-button" type="button" data-all-themes>${selectedThemes.size === categories.length ? 'Limpar seleção' : 'Selecionar todos'}</button>
      <button class="text-button" type="button" data-save-kit>Salvar seleção</button>
      <button class="text-button" type="button" data-open-kit ${savedThemeKit().length ? '' : 'hidden'}>Usar meus temas</button>
    </div>
    <span id="kit-status" role="status"></span>
    ${themeFinder('theme-search','Buscar nos temas da partida')}
    <div class="theme-options">${categories.map(theme => {
      const art = themeArt(theme);
      return `<label class="theme-option">
        <input type="checkbox" data-theme value="${escape(theme)}" ${selectedThemes.has(theme) ? 'checked' : ''}>
        ${art ? `<img src="${art}" alt="" width="32" height="32" loading="lazy">` : ''}
        <span>${escape(theme)}</span></label>`;
    }).join('')}</div>
  </fieldset>`;
}

function lobbyThemeBallot(owner) {
  const { selected, counts, voters, own } = state.themeLobby;
  const selectedNames = new Set(selected);
  const choices = themeBallotDraft?.code === state.code ? themeBallotDraft.themes : new Set(own);
  const highest = Math.max(...Object.values(counts));
  const open = game.querySelector('.theme-ballot')?.open ?? !owner;
  const edited = choices.size !== own.length || own.some(theme => !choices.has(theme));
  return `<details class="theme-picker theme-ballot" ${open ? 'open' : ''}>
    <summary>Votação de temas · ${voters} de ${state.players.length} votaram</summary>
    <p class="theme-ballot-selection"><strong>Temas marcados pelo anfitrião</strong>
      <span>${selected.length ? selected.map(escape).join(' · ') : 'Nenhum tema marcado ainda.'}</span></p>
    <form id="theme-ballot-form">
      <p class="muted">Marque os temas que você quer jogar e salve seus votos.</p>
      ${themeFinder('vote-search','Buscar temas para votar')}
      <div class="theme-options">${roomThemeOptions().map(theme => `<label class="theme-option">
        <input type="checkbox" data-theme-vote value="${escape(theme)}" ${choices.has(theme) ? 'checked' : ''}>
        <span>${escape(theme)}${selectedNames.has(theme) ? '<small>Selecionado</small>' : ''}</span>
        <strong class="theme-vote-count">${counts[theme]} ${counts[theme] === 1 ? 'voto' : 'votos'}</strong>
      </label>`).join('')}</div>
      <div class="actions"><button class="primary" type="submit" ${edited ? '' : 'disabled'}>Salvar votos</button>
        ${owner && highest > 0 ? '<button class="secondary" type="button" data-theme-leaders>Usar os mais votados</button>' : ''}</div>
    </form></details>`;
}

function queueThemeSelection() {
  pendingThemeSelection = { code: state.code, themes: [...selectedThemes] };
  clearTimeout(themeSelectionTimer);
  themeSelectionTimer = setTimeout(saveThemeSelection, 150);
}

async function saveThemeSelection() {
  const pending = pendingThemeSelection;
  if (!pending || state?.phase !== 'lobby' || pending.code !== state.code) return;
  if (busy || reconnecting) {
    themeSelectionTimer = setTimeout(saveThemeSelection, 250);
    return;
  }
  const saved = await send('theme-select', { themes: pending.themes });
  if (pending !== pendingThemeSelection) return;
  pendingThemeSelection = undefined;
  if (!saved) {
    const error = errorBox.textContent;
    render();
    if (!reconnecting) showError(error);
  }
}

function refreshRoundClock() {
  const clock = byId('round-clock');
  if (!clock || !state?.round) return;
  const now = serverClock ? serverClock.time + performance.now() - serverClock.receivedAt : Date.now();
  const seconds = Math.max(0, Math.ceil((state.round.deadline - now) / 1000));
  const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  if (clock.textContent !== time) {
    clock.textContent = time;
    clock.setAttribute('aria-label', 'Tempo restante · ' + seconds + (seconds === 1 ? ' segundo' : ' segundos'));
    clock.dateTime = 'PT' + seconds + 'S';
  }
  if (state.round.preparing && seconds === 0) poll();
  clock.classList.toggle('clock-ending', seconds <= 10);
}

function forbiddenContent({ phase, me, number, round, total, players }, owner, nameOf) {
  const giving = me === round.giver;
  const winners = round.winners ?? (round.winner ? [round.winner] : []);
  const solved = winners.includes(me);
  const hintPoints = winners.length === 1 ? '1 ponto' : winners.length + ' pontos';
  const revealed = phase === 'result';
  const heading = revealed ? 'A palavra era ' + escape(round.word)
    : giving ? 'Dê pistas à turma' : solved ? 'Você acertou! +2 pontos' : 'Descubra a palavra';
  let content = `<div class="word-heading"><div>
    <p class="eyebrow">Rodada ${number} de ${total} · ${escape(round.theme)}</p>
    <h2>${heading}</h2></div>
    ${revealed ? '' : '<time class="word-clock" id="round-clock" aria-label="Tempo restante"></time>'}</div>`;
  if (giving || revealed) {
    content += `<div class="word-card">
      ${revealed ? '' : `<p>Palavra secreta <strong>${escape(round.word)}</strong></p>`}
      <p>Termos proibidos</p>
      <ul>${round.forbidden.map(word => `<li>${escape(word)}</li>`).join('')}</ul>
      ${revealed ? '' : '<small>Evite também sinônimos, gírias, apelidos, expressões regionais e grafias disfarçadas.</small>'}
    </div>`;
  }
  if (revealed) {
    if (round.outcome === 'timeout') content += '<p>O tempo acabou.</p>';
    if (round.outcome === 'skip') content += '<p>Quem dava pistas passou a vez.</p>';
    content += winners.length
      ? `<ul class="list">${winners.map(id => `<li>${nameOf(id)} · +2 pontos pelo acerto</li>`).join('')}<li>${nameOf(round.giver)} · +${hintPoints} pelas pistas</li></ul>`
      : '<p>Ninguém pontuou nesta rodada.</p>';
  } else if (round.individual) {
    content += `<p role="status"><strong>${winners.length} de ${players.length - 1} acertaram</strong> · ${giving
      ? (winners.length ? 'Você ganhou ' + hintPoints + '! Continue dando pistas.' : 'Você ganha 1 ponto por pessoa que acertar.')
      : solved ? 'Aguarde os demais sem revelar a resposta.' : `Pistas de ${nameOf(round.giver)}. Cada pessoa que acertar ganha 2 pontos.`}</p>`;
  } else if (!giving) {
    content += `<p class="muted">${nameOf(round.giver)} dá as pistas nesta rodada.</p>`;
  }
  if (round.hints.length) {
    content += `<h3>Pistas</h3><ul class="list word-messages">${round.hints.slice(-12).map(hint =>
      `<li>${escape(hint)}</li>`).join('')}</ul>`;
  }
  if (revealed) {
    return content + `<div class="actions">${owner
      ? `<button class="primary" data-action="next">${number === total ? 'Ver placar final' : 'Próxima rodada'}</button>`
      : '<p class="muted">Aguardando o anfitrião avançar.</p>'}</div>`;
  }
  if (solved) return content;
  const latest = round.guesses.filter(guess => guess.player === me).at(-1);
  if (latest) content += `<p class="muted actions" role="status">Último palpite: ${escape(latest.text)}. Tente outro.</p>`;
  if (!giving && !round.hints.length) return content + '<p>Aguarde a primeira pista para palpitar.</p>';
  return content + `<form id="word-form">
    <label for="clue">${giving ? 'Sua pista' : 'Seu palpite'}</label>
    <input id="clue" maxlength="160" enterkeyhint="send" value="${escape(draft ?? '')}" required>
    <p class="error" id="word-feedback" role="status" hidden></p>
    <button class="primary">${giving ? 'Mandar pista' : 'Enviar palpite'}</button>
  </form>${giving && !winners.length ? '<button class="text-button" data-action="word-skip">Passar a vez</button>' : ''}`;
}

function duvidoContent({ phase, me, number, total, round, players, maxBid, points }, owner, nameOf) {
  const last = round.bids.at(-1);
  const turn = round.turn === me;
  const listing = phase === 'duel-list';
  const bidder = last?.player === me;
  const canRaise = maxBid === undefined || last?.count !== maxBid;
  let content = `<div class="word-heading"><div>
    <p class="eyebrow">Rodada ${number} de ${total} · ${escape(round.theme)}</p>
    <h2>${escape(round.prompt)}</h2>${round.automatic ? '<p class="muted">Validação automática</p>' : ''}</div>
    ${listing ? '<time class="word-clock" id="round-clock" aria-label="Tempo restante"></time>' : ''}</div>`;
  if (phase === 'duel-bid') {
    const minimum = (last?.count ?? 0) + 1;
    if (last) {
      content += `<div class="duel-bid"><span>Último lance · ${nameOf(last.player)}</span>
        <strong>${last.count} ${last.count === 1 ? 'item' : 'itens'}</strong></div>`;
    }
    if (auction && round.passed.length) {
      content += `<p class="muted">Passaram: ${round.passed.map(nameOf).join(', ')}.</p>`;
    }
    if (!turn) return content + `<p class="muted">É a vez de ${nameOf(round.turn)}.</p>`;
    const choice = auction ? 'passar' : 'desafiar';
    content += `<p>${!last ? 'É sua vez de abrir os lances.'
      : !canRaise ? `O lance chegou ao máximo. É hora de ${choice}.` : `É sua vez de aumentar o lance ou ${choice}.`}</p>`;
    if (canRaise) {
      content += `<form id="duel-bid-form">
        <label for="duel-count">Quantos itens você consegue citar?</label>
        <div class="duel-input-row">
          <button type="button" class="secondary" data-bid-step="-1" aria-label="Reduzir lance" disabled>−</button>
          <input id="duel-count" type="number" inputmode="numeric" min="${minimum}" ${maxBid === undefined ? '' : `max="${maxBid}"`} step="1" value="${minimum}" required>
          <button type="button" class="secondary" data-bid-step="1" aria-label="Aumentar lance" ${minimum === maxBid ? 'disabled' : ''}>+</button>
          <button class="primary">Dar lance</button>
        </div>
        <p class="error" id="word-feedback" role="status" hidden></p>
      </form>`;
    }
    return content + (last ? `<div class="actions"><button class="secondary" data-action="${auction ? 'auction-pass' : 'doubt'}">${auction ? 'Passar' : 'Duvido!'}</button></div>` : '');
  }

  const goal = `citar ${last.count} ${last.count === 1 ? 'item' : 'itens'}`;
  content += auction
    ? `<p class="muted">${nameOf(last.player)} venceu o leilão e precisa ${goal}. Se não cumprir, o ponto vai para ${nameOf(round.challenger)}.</p>`
    : `<p class="muted">${nameOf(round.challenger)} desafiou ${nameOf(last.player)} a ${goal}.</p>`;
  if (round.preparing) return content + '<p>Prepare-se. A lista abre após os cinco segundos.</p>';
  if (listing) content += `<div class="duel-progress" aria-live="polite"><span>${round.listed} de ${last.count} ${last.count === 1 ? 'item' : 'itens'}</span><progress aria-label="Lista preenchida" value="${round.listed}" max="${last.count}"></progress></div>`;
  if (round.items?.length) {
    content += `<ol class="duel-items${listing ? ' duel-live' : ''}" ${listing ? 'reversed aria-label="Itens mais recentes primeiro"' : ''}>${(listing ? [...round.items].reverse() : round.items).map(item => `<li>${escape(item)}</li>`).join('')}</ol>`;
  }
  if (listing) {
    if (!bidder) return content + '<p class="muted">Aguarde a lista ficar pronta.</p>';
    return content + `<form id="duel-item-form">
      <label for="clue">Digite um item por vez</label>
      ${round.automatic ? '<p class="muted">Apelidos conhecidos e pequenos erros de digitação são aceitos.</p>' : ''}
      <input id="clue" maxlength="72" enterkeyhint="send" value="${escape(draft ?? '')}" required>
      <p class="error" id="word-feedback" role="status" hidden></p>
      <button class="primary">Adicionar item</button>
    </form><details class="duel-exit"><summary>Desistir</summary><p>Isso encerra a tentativa. O adversário ganha ${points} ${points === 1 ? 'ponto' : 'pontos'}.</p><button class="secondary" data-action="duel-giveup">Confirmar desistência</button></details>`;
  }
  if (phase === 'duel-vote') {
    const canVote = !bidder && !round.ownVote;
    content += `<p class="muted" role="status">${round.voted} de ${players.length - 1} votos enviados</p>`;
    return content + (canVote ? `<h3>Todos os itens valem para o desafio?</h3><div class="actions">
      <button class="secondary" data-answer="valid">Lista válida</button>
      <button class="secondary" data-answer="invalid">Tem item inválido</button>
    </div>` : `<p>${bidder ? 'O grupo está julgando sua lista.' : 'Seu voto foi enviado.'}</p>`);
  }
  const messages = {
    timeout: 'O tempo acabou antes de a lista ficar pronta.',
    giveup: 'Quem foi desafiado desistiu.',
    approved: 'O grupo aprovou a lista.',
    'auto-approved': 'Todos os itens foram validados pelo gabarito.',
    rejected: 'O grupo rejeitou a lista.',
    tie: 'A votação empatou. Ninguém pontuou nesta rodada.',
    unconfirmed: 'A lista não obteve maioria.',
  };
  content += `<p>${messages[round.outcome]}${round.winner
    ? ` <strong>${nameOf(round.winner)} ganhou ${points} ${points === 1 ? 'ponto' : 'pontos'}.</strong>` : ''}</p>`;
  if (round.approvals + round.rejections > 0) {
    content += `<p class="muted">${round.approvals} a favor · ${round.rejections} contra</p>`;
  }
  return content + `<div class="actions">${owner
    ? `<button class="primary" data-action="next">${number === total ? 'Ver placar final' : 'Próxima rodada'}</button>`
    : '<p class="muted">Aguardando o anfitrião avançar.</p>'}</div>`;
}

function spyContent({ phase, me, number, total, players, round }, owner, nameOf) {
  const result = phase === 'result';
  const role = round.isSpy ? 'Você é o impostor' : 'Sua palavra secreta';
  let content = `<p class="eyebrow">Rodada ${number} de ${total}</p>
    <h2>${result ? nameOf(round.spy) + ' era o impostor' : phase === 'spy-clues' ? 'Sua carta' : phase === 'spy-vote' ? 'Quem está blefando?' : 'Último palpite'}</h2>`;
  if (result) {
    content += `<div class="spy-card"><span>Palavra da rodada · ${escape(round.theme)}</span><strong>${escape(round.word)}</strong></div>
      <p>${round.caught ? 'A turma descobriu o impostor.' : 'O impostor passou despercebido.'}
      ${round.guess ? `Palpite do impostor: <strong>${escape(round.guess)}</strong>. ${round.guessed ? 'Acertou a palavra.' : 'Errou a palavra.'}` : 'O impostor passou o palpite.'}</p>`;
  } else {
    content += round.isSpy
      ? `<div class="spy-card spy-card-dark"><strong>${role}</strong><span>Improvise uma dica e tente descobrir a palavra pelas pistas da turma.</span></div>`
      : `<div class="spy-card"><span>${role} · ${escape(round.theme)}</span><strong>${escape(round.word)}</strong></div>`;
  }
  if (phase === 'spy-clues') {
    const own = round.clues.find(clue => clue.id === me);
    const previous = (round.batches ?? []).map((batch, index) => `<li><strong>Dica ${index + 1}</strong> ${batch.map(([id, text]) => `${nameOf(id)} · ${escape(text)}`).join(' / ')}</li>`).join('');
    return content + `${previous ? `<ul class="list word-messages" aria-label="Dicas anteriores">${previous}</ul>` : ''}
      <form id="spy-form">
      <p class="muted">Dica ${round.wave} de ${round.waveCount}</p>
      <label for="clue">${own ? 'Dica enviada. Você pode editar enquanto aguarda.' : 'Escreva uma dica de uma palavra'}</label>
      <input id="clue" maxlength="40" enterkeyhint="send" value="${escape(draft ?? own?.text ?? '')}" required>
      <p class="error" id="word-feedback" role="status" hidden></p>
      <button class="primary">${own ? 'Atualizar dica' : 'Enviar dica'}</button>
    </form><p class="muted actions" aria-live="polite">${round.clues.length} de ${players.length} dicas enviadas</p>`;
  }
  content += `<h3>Dicas da turma</h3><ul class="list clues spy-clues">${players.map(({ id }) => {
    const clues = (round.batches?.length ? round.batches.map(batch => batch.find(([author]) => author === id)?.[1]) :
      [round.clues.find(clue => clue.id === id)?.text]).filter(Boolean).map(escape).join(' · ');
    const voters = result ? Object.entries(round.votes).filter(([, target]) => target === id) : [];
    return `<li><strong>${nameOf(id)}${result && id === round.spy ? ' · Impostor' : ''}</strong>${clues}
      ${voters.length ? `<p class="muted">Votos de ${voters.map(([voter]) => nameOf(voter)).join(', ')}</p>` : ''}</li>`;
  }).join('')}</ul>`;
  if (phase === 'spy-vote') {
    const voted = Boolean(round.ownVote);
    return content + `<p class="muted actions" aria-live="polite">${round.voted} de ${players.length} votos enviados</p>
      ${voted ? '<p>Voto enviado. Aguarde a turma.</p>' : `<div class="answer-options" aria-label="Vote em quem parece o impostor">
        ${players.filter(player => player.id !== me).map(player => `<button class="secondary"
          data-suspect="${player.id}" aria-pressed="${selection === player.id}">${escape(player.name)}</button>`).join('')}
      </div><div class="actions"><button class="primary" data-action="spy-vote" ${selection ? '' : 'disabled'}>Confirmar voto</button></div>`}`;
  }
  if (phase === 'spy-guess') {
    return content + (round.isSpy ? `<form id="spy-form">
      <label for="clue">Qual era a palavra secreta?</label>
      <input id="clue" maxlength="72" enterkeyhint="send" value="${escape(draft ?? '')}" required>
      <p class="error" id="word-feedback" role="status" hidden></p>
      <button class="primary">Dar palpite</button>
    </form><button class="text-button" data-action="spy-skip">Passar o palpite</button>`
      : '<p class="muted actions">Aguardando o palpite do impostor.</p>');
  }
  return content + `<div class="actions">${owner
    ? `<button class="primary" data-action="next">${number === total ? 'Ver placar final' : 'Próxima rodada'}</button>`
    : '<p class="muted">Aguardando o anfitrião avançar.</p>'}</div>`;
}

const limitNumber = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });

function limitContent({ phase, me, number, total, players, round }, owner, nameOf) {
  let content = `<p class="eyebrow">Rodada ${number} de ${total} · ${escape(round.theme)}</p>
    <h2>${escape(round.question)}</h2>`;
  if (phase === 'limit-guess') {
    const own = round.guesses.find(guess => guess.id === me);
    const input = own ? String(own.value).replace('.', ',') : '';
    return content + `<form id="limit-form" class="limit-board">
      <label for="clue">${own ? 'Seu palpite foi guardado. Você pode editar enquanto aguarda.' : 'Escreva seu palpite na lousa'}</label>
      <div class="limit-input-row">
        <input id="clue" inputmode="${round.decimal ? 'decimal' : 'numeric'}" maxlength="16" enterkeyhint="send"
          value="${escape(draft ?? input)}" placeholder="—" required aria-describedby="limit-input-help">
        <span>${escape(round.unit)}</span>
      </div>
      <p id="limit-input-help">${round.decimal ? 'Use vírgula para casas decimais, sem separador de milhar.' : 'Use apenas números inteiros, sem separador de milhar.'}</p>
      <p class="error" id="word-feedback" role="status" hidden></p>
      <button class="primary">${own ? 'Atualizar palpite' : 'Enviar palpite'}</button>
    </form><p class="muted actions" aria-live="polite">${round.guesses.length} de ${players.length} lousas prontas</p>`;
  }
  const winners = round.guesses.filter(guess => guess.winner);
  const headline = winners.length === 0 ? 'Todo mundo estourou. Ninguém pontuou.'
    : winners.length === 1 ? nameOf(winners[0].id) + ' venceu a rodada.'
    : 'Empate entre ' + winners.map(guess => nameOf(guess.id)).join(', ') + '.';
  const sorted = [...round.guesses].sort((a, b) => Number(a.bust) - Number(b.bust) ||
    (a.bust ? a.value - b.value : b.value - a.value));
  content += `<div class="limit-board limit-answer"><span>Resposta certa</span>
    <strong>${limitNumber.format(round.target)} <small>${escape(round.unit)}</small></strong>
    ${round.source ? `<a href="${escape(round.source)}" target="_blank" rel="noopener noreferrer">Ver fonte da resposta</a>` : ''}
    </div><p class="limit-headline">${headline}</p>
    <ul class="limit-lousas" aria-label="Lousas reveladas">${sorted.map(({ id, value, bust, winner }) => `<li>
      <span>${nameOf(id)}${id === me ? ' (você)' : ''}</span><strong>${limitNumber.format(value)}</strong>
      <span class="limit-gap">${value === round.target ? 'Na mosca!' :
        limitNumber.format(Math.abs(round.target - value)) + ' ' + (bust ? 'acima' : 'abaixo')}</span>
      <small class="${bust ? 'limit-bust' : winner ? 'limit-win' : ''}">${bust ? 'Estourou' : winner ? '+1 ponto' : 'Dentro do limite'}</small>
    </li>`).join('')}</ul>`;
  return content + `<div class="actions">${owner
    ? `<button class="primary" data-action="next">${number === total ? 'Ver placar final' : 'Próxima rodada'}</button>`
    : '<p class="muted">Aguardando o anfitrião avançar.</p>'}</div>`;
}

function guessChoices(options) {
  if (!options?.length) return '';
  return `<fieldset class="guess-choices">
    <legend>Toque para preencher ou digite seu palpite</legend>
    <div>${options.map(option => `<button type="button" class="secondary" data-guess-choice="${escape(option)}"
      aria-pressed="${draft === option}">${escape(option)}</button>`).join('')}</div>
  </fieldset>`;
}

function top5Content({ phase, number, total, round, teams, rankingMode }, owner, nameOf) {
  const revealed = phase === 'result';
  const pair = teams[round.team].members.map(nameOf).join(' e ');
  let content = `<p class="eyebrow">Rodada ${number} de ${total} · ${escape(round.theme)}</p>
    <h2>${escape(round.question)}</h2><p class="muted">Dupla da vez: ${pair}</p>`;
  if (phase === 'top5-poll') {
    const progress = `<p class="muted" aria-live="polite">${round.voted} de ${round.voters} votos enviados</p>`;
    if (round.plays) return content + '<p>As outras duplas estão escolhendo as respostas do painel.</p>' + progress;
    if (round.ownVote) return content + '<p>Voto enviado. Aguarde a turma.</p>' + progress;
    return content + `<form id="top5-poll-form">
      <fieldset class="theme-picker">
        <legend>Escolha as cinco respostas mais prováveis</legend>
        <div class="top5-poll-options">${round.options.map(({ index, label }) => `<label>
          <input type="checkbox" data-top5-option value="${index}" ${top5Ballot.has(index) ? 'checked' : ''}
            ${top5Ballot.size === 5 && !top5Ballot.has(index) ? 'disabled' : ''}>
          <span>${escape(label)}</span></label>`).join('')}</div>
      </fieldset>
      <p id="top5-ballot-count" class="muted actions" aria-live="polite">${top5Ballot.size} de 5 selecionadas</p>
      <button class="primary" ${top5Ballot.size === 5 ? '' : 'disabled'}>Enviar voto</button>
    </form>` + progress;
  }
  const hits = round.rows.filter(row => row.guessed).length;
  content += `<div class="top5-status"><strong>${hits} de 5 acertos</strong><strong class="${round.misses ? 'top5-warning' : ''}">${round.misses === 1 ? '1 erro · última chance' : round.misses + ' de 2 erros'}</strong></div>
    <ol class="top5-board ${!revealed && !hits ? 'top5-covered' : ''}" aria-label="Painel das cinco respostas">${round.rows.map(({ place, label, guessed, votes }) => `<li class="${guessed ? 'top5-hit' : ''}">
      <span class="top5-place">${place}</span><strong>${label ? escape(label) : 'Resposta escondida'}</strong>
      ${votes !== undefined ? `<small>${votes} ${votes === 1 ? 'voto' : 'votos'}</small>` : ''}
      ${guessed ? '<small class="top5-point">+1 ponto</small>' : ''}</li>`).join('')}</ol>`;
  if (round.attempts.length) {
    const last = round.attempts.at(-1);
    content += `<p class="muted" role="status">Último palpite de ${nameOf(last.player)}: ${escape(last.text)} · ${last.hit ? 'Acertou' : 'Fora do painel'}</p>`;
  }
  if (revealed) {
    const source = rankingMode === 'votacao' ? 'As outras duplas votaram neste painel.' : 'Painel da Seleção da casa.';
    return content + `<p><strong>${hits === 5 ? 'A dupla completou o Top 5!' : 'A dupla chegou a dois erros.'}</strong> ${source}</p>
      <div class="actions">${owner ? `<button class="primary" data-action="next">${number === total ? 'Ver placar final' : 'Próxima rodada'}</button>`
      : '<p class="muted">Aguardando o anfitrião avançar.</p>'}</div>`;
  }
  if (!round.plays) return content + '<p class="muted">Aguarde enquanto a dupla da vez dá os palpites.</p>';
  return content + `<form id="top5-guess-form">${guessChoices(round.suggestions)}
    <label for="clue">Palpite da dupla</label>
    <input id="clue" maxlength="100" enterkeyhint="send" value="${escape(draft ?? '')}" required>
    <p class="error" id="word-feedback" role="status" hidden></p>
    <button class="primary">Enviar palpite</button>
  </form>`;
}

function truthContent({ phase, number, total, me, round }, owner, nameOf) {
  const presenter = me === round.presenter;
  const heading = `<p class="eyebrow">Rodada ${number} de ${total} · ${presenter ? 'Sua vez' : nameOf(round.presenter)}</p>`;
  const feedback = '<p class="error" id="word-feedback" role="status" hidden></p>';
  if (phase === 'truth-prepare') {
    if (!presenter) return heading + '<h2>Preparando as afirmações</h2><p class="muted">Assim que as três aparecerem, você poderá fazer perguntas.</p>';
    return heading + `<h2>Duas mentiras e uma verdade</h2>
      <p class="muted">Ideia para uma história sua: ${escape(round.prompt)}</p>
      <form id="truth-write-form">
        ${truthStatements.map((text, index) => `<label for="truth-text-${index}">Afirmação ${index + 1}</label>
          <input id="truth-text-${index}" data-truth-text="${index}" maxlength="160" value="${escape(text)}" required>`).join('')}
        <label for="truth-index">Qual é a única verdadeira?</label>
        <select id="truth-index" required><option value="">Escolha uma afirmação</option>
          ${truthStatements.map((_, index) => `<option value="${index}" ${truthIndex === String(index) ? 'selected' : ''}>Afirmação ${index + 1}</option>`).join('')}
        </select>
        ${feedback}<button class="primary">Mostrar ao grupo</button>
      </form>
      <div class="actions"><button class="secondary" data-action="truth-draw">Sortear uma carta da casa</button></div>`;
  }
  const revealed = phase === 'result';
  const canVote = phase === 'truth-vote' && !presenter && round.ownVote === undefined;
  const status = phase === 'truth-interview' ? 'Interrogatório' : revealed ? 'A verdade revelada' : 'Qual é a verdadeira?';
  const cards = round.statements.map((statement, index) => {
    const tag = revealed ? (index === round.truth ? 'Verdade' : 'Mentira') :
      presenter && index === round.truth ? 'Verdade · só você vê' :
      round.ownVote === index ? 'Seu voto' : '';
    const label = `<span class="truth-card-number">${index + 1}</span><span>${escape(statement)}
      ${tag ? `<small>${tag}</small>` : ''}</span>`;
    return `<li>${canVote
      ? `<button class="secondary truth-statement" data-truth-choice="${index}" aria-pressed="${selection === index}">${label}</button>`
      : `<div class="truth-statement ${index === round.truth ? 'truth-correct' : ''}">${label}</div>`}</li>`;
  }).join('');
  let content = heading + `<h2>${status}</h2>${round.title ? `<p class="muted">${escape(round.theme)} · ${escape(round.title)}</p>` : ''}
    <ol class="truth-statements">${cards}</ol>${feedback}`;
  if (phase === 'truth-interview') {
    const pending = round.interviews.map((entry, index) => ({ ...entry, index })).filter(entry => !entry.reply);
    if (presenter) {
      const selected = pending.some(entry => entry.index === truthQuestion) ? truthQuestion : pending[0]?.index;
      if (pending.length) content += `<form id="truth-reply-form">
        <label for="truth-question">Pergunta para responder</label><select id="truth-question">${pending.map(entry =>
          `<option value="${entry.index}" ${entry.index === selected ? 'selected' : ''}>${escape(entry.question)}</option>`).join('')}</select>
        <label for="clue">Sua resposta</label><input id="clue" maxlength="200" value="${escape(draft ?? '')}" required>
        <button class="secondary">Responder</button></form>`;
      content += '<div class="actions"><button class="primary" data-action="truth-open">Abrir votação</button></div>';
    } else if (round.interviews.length < 40) {
      content += `<form id="truth-question-form"><label for="clue">O que você quer perguntar?</label>
        <input id="clue" maxlength="200" value="${escape(draft ?? '')}" required>
        <button class="secondary">Enviar pergunta</button></form>`;
    }
  }
  if (phase === 'truth-vote') {
    if (canVote) content += `<button class="primary" data-action="truth-vote" ${selection === undefined ? 'disabled' : ''}>Confirmar voto</button>`;
    content += `<p class="muted actions" aria-live="polite">${round.voted} de ${total - 1} votos recebidos</p>`;
  }
  if (revealed) {
    const votes = Object.entries(round.votes);
    const fooled = votes.filter(([, vote]) => vote !== round.truth).length;
    content += `<p><strong>${nameOf(round.presenter)} +${fooled} ${fooled === 1 ? 'ponto' : 'pontos'}</strong></p>
      <ul class="list">${votes.map(([id, vote]) => `<li><span>${nameOf(id)} · Afirmação ${vote + 1}</span>
        <strong>${vote === round.truth ? '+2 pontos' : '0 pontos'}</strong></li>`).join('')}</ul>
      ${round.source ? `<p class="actions"><a class="text-button" href="${escape(round.source)}" target="_blank" rel="noopener noreferrer">Conferir a fonte</a></p>` : ''}`;
    content += owner ? `<button class="primary" data-action="next">${number === total ? 'Ver resultado final' : 'Próxima rodada'}</button>`
      : '<p class="muted">Aguardando o anfitrião avançar.</p>';
  }
  if (round.interviews.length) content += `<section class="truth-interviews"><h3>Perguntas da rodada</h3>
    <ul class="list">${round.interviews.map(({ player, question, reply }) => `<li><div><strong>${nameOf(player)}</strong>
      <p>${escape(question)}</p><p class="muted">${reply ? nameOf(round.presenter) + ' respondeu: ' + escape(reply) : 'Aguardando resposta'}</p></div></li>`).join('')}</ul></section>`;
  return content;
}

function raceBoard(players, goal) {
  const positions = players.map((player, index) => ({ ...player, index, position: Math.min(player.score, goal) }));
  const tokens = step => positions.filter(player => player.position === step).map(player =>
    `<span class="race-token race-token-${player.index}" title="${escape(player.name)}">${player.index + 1}</span>`).join('');
  const rows = Array.from({ length: goal / 5 }, (_, row) => `<div class="race-board-row">${Array.from({ length: 5 }, (_, cell) => {
    const step = row * 5 + cell + 1;
    return `<div class="race-square ${step === goal ? 'race-arrival' : ''}"><span class="race-step">${step}</span>
      <div class="race-tokens">${tokens(step)}</div></div>`;
  }).join('')}</div>`).join('');
  return `<section class="race-board" aria-label="Tabuleiro">
    <div class="race-board-heading"><h3>Tabuleiro</h3><span>Chegada na casa ${goal}</span></div>
    <div class="race-start"><strong>Largada</strong><div class="race-tokens">${tokens(0)}</div></div>
    <div class="race-track" aria-hidden="true">${rows}</div>
    <ul class="race-legend" aria-label="Posições no tabuleiro">${positions.map(player =>
      `<li><span class="race-token race-token-${player.index}" aria-hidden="true">${player.index + 1}</span>
      <span>${escape(player.name)} <strong>· ${player.position === 0 ? 'Largada' : 'Casa ' + player.position}</strong></span></li>`).join('')}</ul></section>`;
}

function raceContent({ phase, number, players, round, goal }, owner, nameOf) {
  const points = round.clueCount - round.stage + 1;
  let content = `<p class="eyebrow">Carta ${number} · ${escape(round.theme)}</p>
    <h2>${phase === 'result' ? escape(round.answer) : 'Que resposta encaixa?'}</h2>
    ${phase !== 'result' ? `<div class="clue-meter"><span>Pista ${round.stage} de ${round.clueCount}</span>
      <strong>Vale ${points} ${points===1?'casa':'casas'}</strong></div>` : ''}
    <ol class="race-clues">${round.clues.map(clue => `<li>${escape(clue)}</li>`).join('')}</ol>
    <p class="error" id="word-feedback" role="status" hidden></p>`;
  if (phase === 'result') {
    content += `<ul class="list">${players.map(player => {
      const attempt = round.attempts[player.id];
      return `<li><span><strong>${nameOf(player.id)}</strong>${attempt ? ' · ' + escape(attempt.guess) : ' · Passou'}</span>
        <strong>${attempt?.points ? '+' + attempt.points + (attempt.points === 1 ? ' casa' : ' casas') : '0 casas'}</strong></li>`;
    }).join('')}</ul>`;
    content += owner ? `<div class="actions"><button class="primary" data-action="next">${round.complete ? 'Ver resultado final' : 'Próxima carta'}</button></div>`
      : '<p class="muted">Aguardando o anfitrião avançar.</p>';
  } else {
    if (round.attempt) {
      content += `<p class="race-status">${round.attempt.points ? 'Você acertou! Avançou ' + round.attempt.points + (round.attempt.points === 1 ? ' casa.' : ' casas.') : 'Seu palpite não bateu. Você volta a jogar na próxima carta.'}</p>`;
    } else if (round.replied) {
      content += '<p class="race-status">Sua decisão foi registrada.</p>';
    } else {
      content += `<form id="race-form">${guessChoices(round.options)}
        <label for="clue">Seu palpite secreto</label>
        <input id="clue" maxlength="100" value="${escape(draft ?? '')}" required autocomplete="off">
        <div class="actions"><button class="primary">Palpitar</button>
          <button type="button" class="secondary" data-action="race-pass">Passar</button></div>
      </form>`;
    }
    content += `<p class="muted" aria-live="polite">${round.waiting === 1 ? 'Falta 1 jogador decidir.' : 'Faltam ' + round.waiting + ' jogadores decidirem.'}</p>`;
  }
  return content + raceBoard(players, goal);
}

function timelineTrack(board, active, latest) {
  const slot = index => {
    if (!active) return '';
    const before = board[index - 1];
    const after = board[index];
    const label = before && after ? before.year === after.year ? 'No mesmo ano: ' + after.year
      : 'Entre ' + before.year + ' e ' + after.year : before ? 'Depois de ' + before.year : 'Antes de ' + after.year;
    return `<button class="secondary timeline-slot" data-timeline-slot="${index}" aria-pressed="${selection === index}">${label}</button>`;
  };
  return `<div class="timeline-track" aria-label="Linha cronológica">${board.map((card, index) =>
    `${slot(index)}<article class="timeline-event ${card.event === latest ? 'timeline-latest' : ''}">
      <strong>${card.year}</strong><div><p>${escape(card.event)}</p><small>${escape(card.theme)}</small></div>
    </article>`).join('')}${slot(board.length)}</div>`;
}

function positionTimelineConfirm() {
  const choice = game.querySelector('[data-timeline-slot][aria-pressed="true"]');
  const confirm = game.querySelector('.timeline-confirm');
  if (!choice || !confirm) return;
  choice.after(confirm);
  const button = confirm.querySelector('button');
  button.disabled = false;
  button.textContent = 'Confirmar · ' + choice.textContent;
}

function timelineContent({ phase, number, total, me, round, board, timelinePage }, owner, nameOf) {
  const revealed = phase === 'result';
  const playing = !revealed && me === round.turn;
  const story = `<p class="eyebrow">Carta ${number} de ${total} · ${escape(round.theme)}</p>
    <h2>${revealed ? round.correct ? 'Encaixe certo!' : 'A posição correta' : playing ? 'Onde esta carta entra?' : 'Vez de ' + nameOf(round.turn)}</h2>
    <div class="timeline-challenge"><p>${escape(round.event)}</p>
      ${revealed ? `<strong>${round.year}</strong><small>${nameOf(round.turn)} · ${round.correct ? '+1 ponto' : '0 pontos'}</small>` : ''}
    </div>`;
  const actions = playing ? `<div class="actions timeline-confirm"><button class="primary" data-action="timeline-place" ${selection === undefined ? 'disabled' : ''}>Confirmar posição</button></div>`
    : revealed && owner ? `<div class="actions"><button class="primary" data-action="next">${number === total ? 'Ver placar final' : 'Próxima carta'}</button></div>`
      : '';
  const page = timelinePage > 1 ? `<p class="muted">Linha ${timelinePage} · A última carta da linha anterior virou o ponto de partida.</p>` : '';
  return story + page + timelineTrack(board, playing, revealed ? round.event : undefined) + actions;
}

function showVoteChoice() {
  const confirm = game.querySelector('[data-action="spy-vote"],[data-action="truth-vote"],[data-action="vote"]');
  const selected = game.querySelector('[data-suspect][aria-pressed=true],[data-truth-choice][aria-pressed=true],[data-number][aria-pressed=true]');
  if (!confirm || !selected || confirm.disabled) return;
  let chosen = game.querySelector('.vote-preview');
  if (!chosen) {
    chosen = document.createElement('p');
    chosen.className = 'vote-preview';
    chosen.setAttribute('role','status');
    confirm.before(chosen);
  }
  chosen.textContent = 'Seu voto · ' + (selected.hasAttribute('data-truth-choice')
    ? 'Afirmação ' + (Number(selected.dataset.truthChoice) + 1)
    : selected.textContent.trim());
}

function intruderChoices(options, action, selected) {
  return `<div class="intruder-options" role="group" aria-label="Escolha uma opção">${options.map((option, index) =>
    `<button class="secondary" data-intruder-choice="${index}" aria-pressed="${selected === index}"><span class="option-index">${index + 1}</span>${escape(option)}</button>`).join('')}</div>
    <div class="actions"><button class="primary" data-action="${action}" ${selected === undefined ? 'disabled' : ''}>Confirmar escolha</button></div>`;
}

function intruderContent({ phase, number, total, players, round }, owner, nameOf) {
  const header = `<p class="eyebrow">Rodada ${number} de ${total} · ${escape(round.theme ?? 'Tema oculto')}</p>`;
  if (phase === 'intruder-vote') {
    const voted = round.ownGuess !== undefined;
    return header + '<h2>Quem é o intruso?</h2>' + (voted
      ? `<p>Seu voto foi em <strong>${escape(round.options[round.ownGuess])}</strong>. Aguarde a turma.</p>`
      : intruderChoices(round.options, 'intruder-guess', selection)) +
      `<p class="muted" aria-live="polite">${round.guessCount} de ${players.length} votos enviados</p>`;
  }

  const oddOne = escape(round.options[round.odd]);
  const group = round.options.filter((_, index) => index !== round.odd);
  const reveal = `<div class="intruder-reveal"><p>Intruso <strong>${oddOne}</strong></p>
    <ul>${group.map(item => `<li>${escape(item)}</li>`).join('')}</ul></div>`;
  if (phase === 'intruder-bonus') {
    const correct = round.ownGuess === round.odd;
    const submitted = round.ownExplanation !== undefined;
    return header + '<h2>O que une as outras três?</h2>' + reveal + (correct && !submitted
      ? intruderChoices(round.rules, 'intruder-explain', selection)
      : '<p class="muted">Aguarde as respostas do bônus.</p>') +
      `<p class="muted" aria-live="polite">${round.explanationCount} de ${round.bonusCount} respostas enviadas</p>`;
  }

  return header + '<h2>A regra da rodada</h2>' + reveal +
    `<p class="intruder-rule"><strong>${escape(round.rules[round.rule])}.</strong></p>
    ${round.reason ? `<p>${escape(round.reason)}</p>` : ''}
    <ul class="list">${players.map(player => {
      const points = Number(round.guesses[player.id] === round.odd) + Number(round.explanations[player.id] === round.rule);
      return `<li><span>${nameOf(player.id)} · ${escape(round.options[round.guesses[player.id]])}</span>
        <strong>+${points} ${points === 1 ? 'ponto' : 'pontos'}</strong></li>`;
    }).join('')}</ul>
    ${owner ? `<div class="actions"><button class="primary" data-action="next">${number === total ? 'Ver placar final' : 'Próxima rodada'}</button></div>`
      : '<p class="muted">Aguardando o anfitrião avançar.</p>'}`;
}

function archiveHUD(archive, players, me, number, owner, finished, nameOf) {
  const { turn, rooms, room, tokens, mission, collection, log, card, winners, teams, partner, teamNotes } = archive;
  const paused = archive.pausedAt !== undefined;
  const counting = archive.resumeAt > matchClockNow();
  const playing = !finished && !paused && !counting && turn === me;
  const canManagePause = !finished && owner && !state.practice;
  const ready = new Set(archive.ready ?? []);
  const tabs = [['map', 'Mapa'], ['challenge', 'Desafio'], ['mission', 'Missão']];
  const standings = teams ? teams.map((team, index) => ({ id: 'team-' + index, name: team.members.map(id => players.find(player => player.id === id).name).join(' e '), score: team.documents }))
    : players.map(player => ({ ...player, id: 'player-' + player.id }));
  let winTitle;
  if (finished) {
    winTitle = winners.includes(me) ? (partner ? 'Sua dupla cumpriu a missão!' : 'Você cumpriu sua missão!')
      : winners.map(nameOf).join(' e ') + (partner ? ' venceram!' : ' cumpriu a missão!');
  }
  const map = `<section class="archive-map-panel" data-archive-pane="map" aria-labelledby="archive-map-title">
    <h3 id="archive-map-title">Mapa do arquivo</h3>
    <p class="muted">Você está em ${escape(rooms[room].name)}. ${playing ? 'Escolha uma sala ligada antes de agir.' : 'O mapa mostra onde está a turma.'}</p>
    <div class="archive-map">${rooms.map(({ name, theme, players, reachable }, index) => {
      const current = index === room;
      const contents = `<strong>${escape(name)}</strong><small>${escape(theme)}</small>
        <span class="archive-occupants">${players.length ? players.map(nameOf).join(', ') : 'Vazia'}</span>`;
      return `<div class="archive-node ${current ? 'archive-current' : ''}">
        ${reachable && playing ? `<button class="archive-room" type="button" data-archive-room="${index}">${contents}</button>`
          : `<div class="archive-room" ${current ? 'aria-current="location"' : ''}>${contents}</div>`}
      </div>`;
    }).join('')}</div>
    <h4>${teams ? 'Duplas' : 'Exploradores'}</h4><ul class="archive-roster sala-scoreboard">${standings.map(({ id, name, score }) =>
      `<li>${salaScoreName(teams ? id : id.slice(7), name, escape)}${salaScoreMarkup(id, score, score === 1 ? 'documento' : 'documentos')}</li>`).join('')}</ul>
  </section>`;

  const choices = card.choices.map((option, index) => {
    const isPublic = card.eliminated.includes(index);
    const isPrivate = card.privateHint?.eliminated === index;
    const unavailable = isPublic || isPrivate;
    return `<button class="secondary archive-choice" type="button" data-archive-choice="${index}"
      aria-pressed="${selection === index}" ${!playing || unavailable ? 'disabled' : ''}>
      ${escape(option)}${unavailable ? `<small>${isPublic ? 'Descartada' : partner ? 'Pista da dupla descarta esta' : 'Sua pista descarta esta'}</small>` : ''}
    </button>`;
  }).join('');
  const challenge = `<section class="archive-challenge" data-archive-pane="challenge" aria-labelledby="archive-card-title">
    <p class="eyebrow">${escape(rooms[room].name)} · ${escape(card.theme)}</p>
    <h3 id="archive-card-title">${escape(card.prompt)}</h3>
    ${card.detail ? `<p class="archive-detail">${escape(card.detail)}</p>` : ''}
    ${card.privateHint ? `<p class="archive-private"><strong>${partner ? 'Investigação da dupla' : 'Sua investigação'}</strong>
      ${card.privateHint.text ? escape(card.privateHint.text) : 'Uma opção foi descartada para você.'}</p>` : ''}
    ${card.publicHint !== null ? `<p class="muted">Consulta pública descartou <strong>${escape(card.choices[card.publicHint])}</strong>.</p>` : ''}
    <div class="archive-choices" aria-label="Alternativas do documento">${choices}</div>
    ${playing ? `<div class="archive-claim"><button class="primary" data-action="archive-claim" ${selection === undefined ? 'disabled' : ''}>Reivindicar documento</button></div>
      <p class="muted archive-action-note">Cada ação encerra seu turno.</p><div class="archive-tools">
        <button class="secondary" data-action="archive-investigate" ${card.canInvestigate ? '' : 'disabled'}>Investigar em segredo</button>
        <button class="secondary" data-action="archive-consult" ${card.canConsult ? '' : 'disabled'}>Consultar · 1 ficha</button>
        <button class="text-button" data-action="archive-pass">Passar a vez</button>
      </div>` : ''}
  </section>`;

  const personal = `<section class="archive-mission" data-archive-pane="mission" aria-labelledby="archive-mission-title">
    <p class="eyebrow">${partner ? 'Só a dupla vê' : 'Só você vê'}</p><h3 id="archive-mission-title">${escape(mission.title)}</h3>
    <p>${escape(mission.description)}</p>
    ${state.practice?.step === 0 ? '<button class="primary" type="button" data-action="practice-mission">Li a missão</button>' : ''}
    <dl class="archive-progress">
      <div><dt>Documentos</dt><dd>${Math.min(mission.documents, mission.documentTarget)} / ${mission.documentTarget}
        <progress aria-label="Documentos reunidos" value="${mission.documents}" max="${mission.documentTarget}"></progress></dd></div>
      <div><dt>${escape(mission.label)}</dt><dd>${Math.min(mission.value, mission.target)} / ${mission.target}
        <progress aria-label="${escape(mission.label)}" value="${mission.value}" max="${mission.target}"></progress></dd></div>
    </dl>
    ${collection.length ? `<div class="archive-collection">${collection.map(({ answer, theme, roomName }) =>
      `<div><strong>${escape(answer)}</strong><small>${escape(theme)} · ${escape(roomName)}</small></div>`).join('')}</div>` : ''}
  </section>`;
  const notes = partner ? `<section class="archive-team-notes" data-archive-pane="mission">
    <p class="eyebrow">Só a dupla vê</p><h3>Pistas compartilhadas</h3>
    ${teamNotes.length ? `<ul class="list">${teamNotes.map(note => `<li><div>
      <strong>${escape(note.room)} · ${escape(note.theme)}</strong>
      <p>${escape(note.detail ?? note.prompt)}</p>
      ${note.hint ? `<p>${escape(note.hint)}</p>` : ''}
      ${note.eliminated ? `<small>Descarte: ${escape(note.eliminated)}</small>` : ''}
    </div></li>`).join('')}</ul>` : '<p class="muted">Investigue um documento para compartilhar a pista com seu par.</p>'}
  </section>` : '';
  const events = log.slice().reverse().map(({ player, kind, label }) => {
    const name = nameOf(player);
    const subject = label ? escape(label) : '';
    const descriptions = {
      claim: ' arquivou ' + subject,
      miss: ' descartou ' + subject + ' após um palpite',
      investigate: ' investigou na sala ' + subject,
      consult: ' consultou o arquivo e descartou ' + subject,
      pass: ' passou a vez',
    };
    return `<li><span><strong>${name}</strong>${descriptions[kind]}</span></li>`;
  }).join('');
  return `<section class="archive-hud" data-archive-tab="${archiveTab}">
    <div class="archive-status">
      <div><p class="eyebrow">${finished ? 'Fim da expedição' : 'Turno ' + number}</p>
        <h2>${finished ? winTitle : paused ? 'Expedição pausada' : counting ? 'Retomando expedição' : playing ? 'É sua vez de explorar' : 'Vez de ' + nameOf(turn)}</h2>${partner ? `<p class="archive-partner">Seu par: ${nameOf(partner)}</p>` : ''}</div>
      <div class="archive-wallet"><strong>${tokens}</strong> ${tokens === 1 ? 'ficha' : 'fichas'}</div>
      ${paused ? `<button class="secondary archive-ready" type="button" data-action="archive-ready" aria-pressed="${ready.has(me)}">Estou pronto</button>` : ''}
      ${canManagePause && !counting ? (paused
        ? '<button class="primary" type="button" data-action="archive-resume">Retomar partida</button>'
        : '<button class="secondary" type="button" data-action="archive-pause">Pausar partida</button>') : ''}
      ${finished && owner ? '<button class="primary" data-action="reset">Jogar de novo</button>' : ''}
    </div>
    ${paused ? `<section class="archive-pause-panel" aria-label="Jogadores prontos">
      <strong role="status">${ready.size} de ${players.length} prontos</strong>
      <ul>${players.map(player => `<li>${nameOf(player.id)} <strong data-ready="${ready.has(player.id)}">${ready.has(player.id) ? 'Pronto' : 'Aguardando'}</strong></li>`).join('')}</ul>
    </section>` : ''}
    ${counting ? '<p class="archive-pause-panel" role="status">O turno volta em <strong id="archive-resume-count"></strong> s.</p>' : ''}
    <p class="error" id="word-feedback" role="status" hidden></p>
    <nav aria-label="Painéis da expedição" class="archive-tabs">${tabs.map(([key, label]) =>
      `<button type="button" class="secondary" data-archive-tab-button="${key}" aria-pressed="${archiveTab === key}">${label}</button>`).join('')}</nav>
    <div class="archive-grid">${map}${challenge}${personal}${notes}
      <section class="archive-history" data-archive-pane="mission">
        <h3>Registro da expedição</h3>
        ${events ? `<ul class="list">${events}</ul>` : '<p class="muted">O registro começa após a primeira ação.</p>'}
      </section>
    </div>
  </section>`;
}

function pairInviteSettings({ groups, incoming, outgoing }, players, me, nameOf) {
  const paired = groups.flatMap(group => group.members);
  const team = groups.find(group => group.members.includes(me));
  const button = (action, label, member = '') =>
    `<button type="button" class="secondary" data-pair-action="${action}" data-pair-member="${member}">${label}</button>`;
  const candidates = players.filter(({ id }) => id !== me && !paired.includes(id) && !incoming.includes(id));
  return `<div class="pair-invites">
    ${team ? `<p>Sua dupla com <strong>${nameOf(team.members.find(id => id !== me))}</strong> está confirmada.</p>
      ${button('pair-leave', 'Desfazer dupla')}` : `
      ${incoming.length ? `<ul class="list">${incoming.map(id => `<li><span>Convite de <strong>${nameOf(id)}</strong></span>
        <div class="pair-actions">${button('pair-accept', 'Aceitar', id)}${button('pair-decline', 'Recusar', id)}</div></li>`).join('')}</ul>` : ''}
      ${outgoing ? `<p>Convite enviado para <strong>${nameOf(outgoing)}</strong>.</p>${button('pair-cancel', 'Cancelar convite')}` :
        candidates.length ? `<ul class="list">${candidates.map(({ id }) => `<li><span>${nameOf(id)}</span>${button('pair-send', 'Convidar', id)}</li>`).join('')}</ul>` :
          incoming.length ? '' : '<p class="muted">Aguardando alguém disponível para formar dupla.</p>'}`}
    ${paired.length ? `<ul class="list">${groups.filter(group => group.members.length).map(group =>
      `<li><strong>${group.name}</strong><span>${group.members.map(nameOf).join(' e ')}</span></li>`).join('')}</ul>` : ''}
  </div>`;
}

function groupLobbySettings(setup, players, me, owner, nameOf) {
  const { modes, mode, method, groups } = setup;
  const labels = { solo: atlasGame ? 'Cada um por si' : 'Individual', duplas: 'Duplas', equipes: 'Duas equipes' };
  if (!owner && mode === 'solo') return '';
  return `<fieldset class="theme-picker group-picker">
    <legend>Duplas e equipes</legend>
    ${owner && modes.length > 1 ? `<label for="group-mode">Formato</label>
      <select id="group-mode">${modes.map(value =>
        `<option value="${value}" ${value === mode ? 'selected' : ''}>${labels[value]}</option>`).join('')}</select>` :
      `<p><strong>${labels[mode]}</strong></p>`}
    ${mode !== 'solo' ? `${owner ? `<label for="group-method">Formação</label><select id="group-method">
      ${top5 ? `<option value="ordem" ${method === 'ordem' ? 'selected' : ''}>Ordem de entrada</option>` : ''}
      <option value="sorteio" ${method === 'sorteio' ? 'selected' : ''}>Sortear ao começar</option>
      ${mode === 'duplas' ? `<option value="convite" ${method === 'convite' ? 'selected' : ''}>Convites entre jogadores</option>` : ''}
      <option value="manual" ${method === 'manual' ? 'selected' : ''}>Montar manualmente</option>
    </select>` : `<p class="muted">${{ sorteio: 'O jogo sorteia os grupos ao começar.', manual: 'O anfitrião está montando os grupos.', ordem: 'As duplas seguem a ordem de entrada.', convite: 'Convide alguém da sala para fazer dupla.' }[method]}</p>`}
    ${method === 'convite' ? pairInviteSettings(setup, players, me, nameOf) : ''}
    ${!archive && !top5 && !atlasGame ? '<p class="muted">Cada pessoa joga sua vez. Os pontos dos integrantes somam no placar do grupo.</p>' : ''}
    ${method === 'manual' ? owner ? `<div class="group-member-grid">${players.map(({ id }) => {
      const assigned = groups.findIndex(group => group.members.includes(id));
      const capacity = mode === 'duplas' ? 2 : Math.ceil(players.length / 2);
      return `<div><label for="group-${id}">${nameOf(id)}</label><select id="group-${id}" data-group-member="${id}">
        <option value="">Sem grupo</option>${groups.map(({ name, members }, index) =>
          `<option value="${index}" ${index === assigned ? 'selected' : ''} ${index !== assigned && members.length >= capacity ? 'disabled' : ''}>${name}</option>`).join('')}
      </select></div>`;
    }).join('')}</div>
    <button class="text-button" data-action="group-shuffle" ${players.length < 4 || players.length % 2 !== 0 ? 'disabled' : ''}>Sortear agora</button>`
      : `<ul class="list">${groups.map(group => `<li><strong>${group.name}</strong><span>${group.members.length ? group.members.map(nameOf).join(', ') : 'Vazia'}</span></li>`).join('')}</ul>` : ''}
    ${mode !== 'solo' && !setup.canStart ? '<p class="muted">Para começar, os grupos precisam ter o mesmo número de pessoas e a sala precisa ter pelo menos quatro jogadores.</p>' : ''}
    ` : ''}
  </fieldset>`;
}

const nightPanel = document.createElement('aside');
nightPanel.className = 'night-panel';
nightPanel.hidden = true;
game.before(nightPanel);
let nightPicker;
let nightSuggestion;
function nightSuggestionScope({code, night, players}) {
  return JSON.stringify([code, players.length, night.queue, night.revision]);
}
function suggestNight({night, players}) {
  const count = Math.max(2, players.length);
  const pool = Object.keys(night.games).filter(key => {
    const info = night.games[key];
    return key !== 'atlas-dos-vinculos' && count >= info.min && count <= info.max &&
      (!info.even || count % 2 === 0) && !night.queue.includes(key);
  });
  const picks = [];
  while (pool.length && picks.length < Math.min(3, night.maxGames - night.queue.length)) {
    const [key] = pool.splice(Math.floor(Math.random() * pool.length), 1);
    picks.push(key);
  }
  return picks;
}
function nightThumbnail(key) {
  if (key === 'atlas-dos-vinculos') return '';
  return '<img width="64" height="48" alt="" src="/midia/jogos/mini-mesa-' + escape(key) + '.webp">';
}
function nightRange(info) {
  return info.even ? 'grupos pares de ' + info.min + ' a ' + info.max : info.min + ' a ' + info.max + ' pessoas';
}
function nightScore(night, me) {
  return `<ol class="night-scores">${night.standings.map(({ id, name, score }) =>
    `<li><span>${nightHub && state.phase !== 'lobby' ? salaScoreName(id, name, escape) : escape(name)}${id === me ? ' (você)' : ''}</span><strong>${score} pts</strong></li>`).join('')}</ol>`;
}

function nightLobby({ night, players, me, host, phase, code, publicRoom }) {
  const owner = me === host;
  if (phase === 'finished') {
    const leaders = night.standings.filter(entry => entry.score === night.standings[0].score && entry.score > 0);
    const title = leaders.length === 1 ? escape(leaders[0].name) + ' venceu a noite'
      : leaders.length ? 'Empate no placar geral' : 'Noite concluída';
    return `<section class="panel night-main"><p class="eyebrow">Placar final · ${code}</p><h2>${title}</h2>
      ${nightScore(night, me)}
      ${owner ? '<button type="button" class="primary" data-night-action="night-reset">Preparar outra noite</button>' : ''}</section>
      <section class="panel night-main"><h3>Resultados por jogo</h3>
      <ol class="night-results">${night.results.map(({ game, awards }) => {
        const winners = players.filter(player => awards[player.id] > 0);
        const detail = game === 'desenha-e-distorce' ? '1 ponto de participação por pessoa'
          : winners.length ? winners.map(player => escape(player.name)).join(', ') + ' · +3 pts' : 'Sem pontos nesta etapa';
        return `<li><strong>${night.games[game].name}</strong><span>${detail}</span></li>`;
      }).join('')}</ol></section>`;
  }
  const chosen = night.games[nightPicker]?.max >= players.length ? nightPicker :
    Object.keys(night.games).find(key => night.games[key].max >= players.length);
  if (nightSuggestion?.scope !== nightSuggestionScope(state)) nightSuggestion = undefined;
  const proposed = nightSuggestion?.games;
  const suggestion = owner && night.queue.length < night.maxGames ? `<section class="night-suggest">
    <button type="button" class="secondary" data-night-suggest>${proposed?.length ? 'Sortear outra sugestão' : 'Sugerir sequência'}</button>
    ${proposed ? proposed.length ? `<p role="status">Para ${Math.max(2,players.length)} pessoas · sem repetir os jogos da lista</p>
      <ol>${proposed.map(key => '<li>' + nightThumbnail(key) + '<strong>' + escape(night.games[key].name) + '</strong></li>').join('')}</ol>
      <button type="button" class="primary" data-night-accept>Adicionar à sequência</button>`
      : '<p role="status">Todos os jogos compatíveis já estão na sequência. Você pode repetir um pelo seletor.</p>'
      : '<small>Prévia de até três jogos para a turma. Você decide se quer adicionar.</small>'}
    </section>` : '';
  const entries = night.queue.map((key, index) => {
    const info = night.games[key];
    const controls = owner ? `<div class="night-order">
      <button class="secondary" type="button" data-night-move="-1" data-night-index="${index}" aria-label="Subir ${info.name}" ${index === 0 ? 'disabled' : ''}>↑</button>
      <button class="secondary" type="button" data-night-move="1" data-night-index="${index}" aria-label="Descer ${info.name}" ${index + 1 === night.queue.length ? 'disabled' : ''}>↓</button>
      <button class="text-button" type="button" data-night-remove="${index}" aria-label="Remover ${info.name}">Remover</button></div>` : '';
    return `<li><div>${nightThumbnail(key)}<strong>${info.name}</strong><small>${info.format} · ${nightRange(info)}</small></div>${controls}</li>`;
  }).join('');
  return `<section class="panel night-main"><p class="eyebrow">Sala de espera · ${publicRoom ? 'Pública' : 'Só por convite'}</p>
    <h2>Monte a sequência</h2><div class="code">${code}</div><div class="actions invite-tools"><button type="button" class="secondary" data-copy>Copiar convite</button>${salaLive.invite()}</div>
    <p>Cada jogo vale 3 pontos para quem vencer, inclusive em caso de empate. No Desenha e Distorce, cada pessoa ganha 1 ponto pela participação.</p>
    ${owner ? `<div class="night-picker"><div><label for="night-picker">Jogo da sequência</label>
      <select id="night-picker">${Object.entries(night.games).map(([key, info]) => `<option value="${key}" ${key === chosen ? 'selected' : ''} ${players.length > info.max ? 'disabled' : ''}>${info.name}${players.length > info.max ? ' · até ' + info.max : ''}</option>`).join('')}</select>
      <div id="night-example" aria-live="polite">${nightThumbnail(chosen)}<span>${night.games[chosen].format} · ${nightRange(night.games[chosen])}</span></div></div>
      <button type="button" class="secondary" data-night-add ${night.queue.length >= night.maxGames ? 'disabled' : ''}>Adicionar</button></div>` : ''}
    ${suggestion}
    <h3>Sequência · ${night.queue.length} de ${night.maxGames}</h3>
    ${entries ? '<ol class="night-queue">' + entries + '</ol>' : ''}
    <p role="status">${escape(night.issue || (owner ? 'Tudo pronto para começar.' : 'Aguardando o anfitrião.'))}</p>
    <div class="actions">
    ${owner ? `<button class="primary" type="button" data-night-action="night-start" ${night.issue ? 'disabled' : ''}>Começar noite</button>
      <button type="button" class="text-button" data-action="visibility">${publicRoom ? 'Tirar da lista pública' : 'Mostrar na lista pública'}</button>` : ''}</div>
    <input id="invite-link" readonly hidden aria-label="Link de convite"></section>
    <section class="panel night-main"><h3>Quem está na sala</h3>${nightScore(night, me)}</section>`;
}

function showNightPanel() {
  nightPanel.hidden = !state?.night || nightHub;
  if (nightPanel.hidden) return;
  const { night, me, host } = state;
  const open = nightPanel.querySelector('details')?.open ?? false;
  const remaining = night.queue[night.index + 1];
  nightPanel.innerHTML = `<div><strong>Noite de Jogos · Etapa ${night.index + 1} de ${night.queue.length}</strong>
    <p>${night.labels[night.index]}${remaining ? ' · Próximo: ' + night.labels[night.index + 1] : ' · Último jogo'}</p></div>
    <details ${open ? 'open' : ''}><summary>Placar geral</summary>${nightScore(night, me)}</details>
    ${night.ready ? (me === host ? `<button type="button" class="primary" data-night-action="night-next">${remaining ? 'Ir para o próximo jogo' : 'Ver placar final'}</button>`
      : '<p role="status">Aguardando o anfitrião avançar.</p>') : ''}`;
  for (const button of game.querySelectorAll('[data-action="reset"], [data-action="finish"], [data-atlas-action="reset"], [data-city-action="reset"]')) button.hidden = true;
  if (night.ready) for (const button of game.querySelectorAll('[data-action="next"]')) button.hidden = true;
}

nightPanel.addEventListener('click', event => {
  const button = event.target.closest('[data-night-action]');
  if (button) send(button.dataset.nightAction);
});

game.addEventListener('change', event => {
  if (event.target.id === 'night-picker') {
    nightPicker = event.target.value;
    const info = state.night.games[nightPicker];
    byId('night-example').innerHTML = nightThumbnail(nightPicker) +
      '<span>' + escape(info.format) + ' · ' + nightRange(info) + '</span>';
  }
});

game.addEventListener('click', event => {
  if (!nightHub || !state?.night || busy) return;
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.dataset.nightAction) {
    send(button.dataset.nightAction);
    return;
  }
  const queue = [...state.night.queue];
  if ('nightSuggest' in button.dataset) {
    const games = suggestNight(state);
    nightSuggestion = { scope:nightSuggestionScope(state), games };
    render();
    game.querySelector('[data-night-suggest]')?.focus({preventScroll:true});
    return;
  }
  if ('nightAccept' in button.dataset && nightSuggestion?.scope === nightSuggestionScope(state)) {
    queue.push(...nightSuggestion.games);
  } else if ('nightAdd' in button.dataset) {
    nightPicker = byId('night-picker').value;
    queue.push(nightPicker);
  } else if ('nightRemove' in button.dataset) queue.splice(Number(button.dataset.nightRemove), 1);
  else if ('nightMove' in button.dataset) {
    const index = Number(button.dataset.nightIndex);
    const destination = index + Number(button.dataset.nightMove);
    [queue[index], queue[destination]] = [queue[destination], queue[index]];
  } else return;
  send('night-queue', { queue });
});


const tableSections = {
  'arquivo-de-alibis': ['.alibi-hero', {
    'Mapa':'.alibi-map-panel', 'Depoimentos':'.alibi-dossier', 'Pistas':'.alibi-found',
    'Quadro':'.alibi-investigation', 'Equipe':'.alibi-discussion', 'Veredito':'.alibi-verdict'
  }],
  'operacao-gambiarra': ['.gamb-hero', {'Pistas':'.gamb-evidence','Painel':'.gamb-console','Rádio':'.gamb-chat'}],
  'feira-da-madrugada': ['.feira-hero', {'Barracas':'.feira-market','Encomendas':'.feira-inventory','Trocas':'.feira-trades','Placar':'.feira-results'}],
  'cidade-dorme': ['.city-hero', {'Fase':'.city-grid > .city-panel','Seu papel':'.city-role','Jogadores':'.city-roster'}],
  'mesa-dos-oito-naipes': ['.eight-heading', {'Mesa':'.eight-table','Sua mão':'.eight-command','Ações':'.eight-controls'}]
};

function linkTableSections() {
  const sections = tableSections[gameKey];
  if (!sections || game.querySelector('.table-links')) return;
  const hero = game.querySelector(sections[0]);
  if (!hero) return;
  const links = document.createElement('div');
  links.className = 'table-links';
  links.setAttribute('role','navigation');
  links.setAttribute('aria-label','Atalhos da partida');
  for (const [label, selector] of Object.entries(sections[1])) {
    const target = game.querySelector(selector);
    if (!target || target.hidden) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.onclick = () => {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block:'start' });
    };
    links.append(button);
  }
  if (links.childElementCount >= 2) hero.after(links);
}

function render() {
  renderGame();
  linkTableSections();
  game.classList.toggle('waiting-room',state.phase==='lobby' && !state.practice);
  if(state.phase==='lobby')salaLive.updateRoster();
  if (!(state.openingAt > matchClockNow())) salaRenderScoreboard(game, state, escape);
  else if (salaScoreboardPanel) salaScoreboardPanel.panel.hidden = true;
  showPracticeHint();
  showNightPanel();
}

function renderGame() {
  if (!state) return;
  salaTurnNotice?.(state);
  const wasOpening = Boolean(byId('match-opening-count'));
  if (state.openingAt > matchClockNow()) {
    home.hidden = true;
    game.hidden = false;
    if (!wasOpening) {
      game.className = 'game';
      game.innerHTML = '<section class="panel sala-opening" role="status" aria-atomic="true"><h2>A partida vai começar</h2><p id="match-opening-count"></p></section>';
    }
    refreshMatchOpening(false);
    return;
  }
  if (wasOpening) {
    if (cityGame) citySyncNarration(state, state);
    else if (!distortGame && !nightHub && !gambGame && !feiraGame && !alibiGame && !eightGame) {
      salaNarrateMatch({ code: state.code, phase: 'lobby' }, state, false);
    }
  }
  const { code, phase, me, host, number, players, round } = state;
  if (nightHub) {
    home.hidden = true;
    game.hidden = false;
    game.classList.add('night-hub');
    game.innerHTML = nightLobby(state);
    return;
  }
  game.classList.toggle('alibi-active', alibiGame && phase !== 'lobby');
  if (alibiGame && phase === 'lobby') alibiDraftKey = undefined;
  if (alibiGame && phase !== 'lobby') {
    const focused = document.activeElement?.id;
    const input = ['alibi-note', 'alibi-board-comment', 'alibi-event-text'].includes(focused) ? document.activeElement : null;
    const cursor = input && [input.selectionStart, input.selectionEnd];
    const oldChat = byId('alibi-notes');
    const scroll = oldChat && oldChat.scrollHeight - oldChat.clientHeight - oldChat.scrollTop > 24 ? oldChat.scrollTop : null;
    home.hidden = true;
    game.hidden = false;
    game.innerHTML = alibiHud(state, escape);
    alibiMount(game, state, send, escape);
    const chat = byId('alibi-notes');
    chat.scrollTop = scroll ?? chat.scrollHeight;
    if (typeof focused === 'string' && focused.startsWith('alibi-')) byId(focused)?.focus({ preventScroll: true });
    if (cursor) byId(focused)?.setSelectionRange(...cursor);
    return;
  }
  game.classList.toggle('feira-active', feiraGame && phase !== 'lobby');
  if (feiraGame && phase === 'lobby') feiraDraftRoom = undefined;
  if (feiraGame && phase !== 'lobby') {
    const focus = document.activeElement?.closest('#feira-trade') ? document.activeElement.name : undefined;
    const open = game.querySelector('.feira-panel details')?.open;
    home.hidden = true;
    game.hidden = false;
    game.innerHTML = feiraHud(state, escape);
    feiraMount(game, send);
    if (open) game.querySelector('.feira-panel details').open = true;
    if (focus) byId('feira-trade')?.elements.namedItem(focus)?.focus({ preventScroll: true });
    return;
  }
  game.classList.toggle('gamb-active', gambGame && phase !== 'lobby');
  if (gambGame && phase === 'lobby') gambDraft.key = '';
  if (gambGame && phase !== 'lobby') {
    const focused = ['gamb-chat-input', 'gamb-code'].includes(document.activeElement?.id) ? document.activeElement : null;
    const caret = focused && [focused.id, focused.selectionStart, focused.selectionEnd];
    const oldChat = byId('gamb-messages');
    const scroll = oldChat && oldChat.scrollHeight - oldChat.clientHeight - oldChat.scrollTop > 24 ? oldChat.scrollTop : null;
    home.hidden = true;
    game.hidden = false;
    game.innerHTML = gambHud(state, escape, matchClockNow());
    gambMount(game, state, send);
    const chat = byId('gamb-messages');
    chat.scrollTop = scroll ?? chat.scrollHeight;
    if (caret && byId(caret[0])) {
      byId(caret[0]).focus({ preventScroll: true });
      byId(caret[0]).setSelectionRange(caret[1], caret[2]);
    }
    refreshGambClock();
    return;
  }
  game.classList.toggle('distort-active', distortGame && phase !== 'lobby');
  if (distortGame && phase !== 'lobby') {
    home.hidden = true;
    game.hidden = false;
    game.innerHTML = distortHud(state, escape);
    distortMount(game, state, send);
    return;
  }
  game.classList.toggle('atlas-active', atlasGame && phase !== 'lobby');
  if (atlasGame && (phase === 'lobby' || phase === 'atlas-starter')) atlasTimeoutTurn = undefined;
  if (atlasGame && phase === 'atlas-starter') {
    home.hidden = true;
    game.hidden = false;
    game.innerHTML = atlasStarterHud(state, escape);
    return;
  }
  if (atlasGame && phase !== 'lobby') {
    const oldTokens = atlasRecordTokens(game);
    const openPanels = ['atlas-log', 'atlas-collection', 'atlas-types'].filter(panel => game.querySelector('.' + panel)?.open);
    const openPreviews = new Set(Array.from(game.querySelectorAll('[data-atlas-preview][open]'), preview => preview.dataset.atlasPreview));
    const mapOffset = game.querySelector('.atlas-map-scroll')?.scrollLeft ?? 0;
    home.hidden = true;
    game.hidden = false;
    game.innerHTML = atlasHud(state, escape, matchClockNow());
    atlasAttachAtmosphere(game);
    for (const panel of openPanels) game.querySelector('.' + panel)?.setAttribute('open', '');
    for (const preview of game.querySelectorAll('[data-atlas-preview]')) preview.open = openPreviews.has(preview.dataset.atlasPreview);
    game.querySelector('.atlas-map-scroll').scrollLeft = mapOffset;
    atlasAnimateTokens(game, oldTokens, state.atlas.links);
    refreshAtlasClock();
    return;
  }
  game.classList.toggle('city-active', cityGame && phase !== 'lobby');
  if (cityGame && phase === 'lobby') cityAdvancePhase = undefined;
  if (cityGame && phase !== 'lobby') {
    const message = byId('city-message');
    const cursor = message && document.activeElement === message ? [message.selectionStart, message.selectionEnd] : null;
    const oldChat = byId('city-chat');
    const chatOffset = oldChat && oldChat.scrollHeight - oldChat.clientHeight - oldChat.scrollTop > 30 ? oldChat.scrollTop : null;
    const historyOpen = game.querySelector('.city-history')?.open;
    home.hidden = true;
    game.hidden = false;
    game.innerHTML = cityHud(state, escape, draft, matchClockNow());
    cityMountSkyTransition(game);
    const chat = byId('city-chat');
    if (chat) chat.scrollTop = chatOffset ?? chat.scrollHeight;
    if (historyOpen) game.querySelector('.city-history')?.setAttribute('open', '');
    if (cursor && byId('city-message')) {
      byId('city-message').focus({ preventScroll: true });
      byId('city-message').setSelectionRange(...cursor);
    }
    refreshCityClock();
    return;
  }
  if (eightGame && phase !== 'lobby') {
    home.hidden = true;
    game.hidden = false;
    game.className = 'game eight-active';
    const previousTable = eightCaptureTable(game);
    game.innerHTML = eightHud(state, escape);
    eightMount(game, state, send, previousTable);
    return;
  }
  if (eightGame) game.className = 'game';
  const owner = me === host;
  const guessing = round?.guesser === me;
  const nameOf = id => escape(players.find(player => player.id === id).name);
  const pairName = team => team.members.map(nameOf).join(' e ');
  const scoresByGroup = phase !== 'lobby' && (top5 ? state.teams : state.groupScores);
  const roster = scoresByGroup ? scoresByGroup.map((team, index) => `<li><span>${salaScoreName('team-' + index, team.name ?? 'Dupla ' + (index + 1), escape)}<br>
    ${team.members.map(id => nameOf(id) + (id === me ? ' (você)' : '')).join(' e ')}${team.members.length === 1 ? ' · faltando par' : ''}</span>
    ${phase === 'lobby' ? '' : salaScoreMarkup('team-' + index, team.score)}</li>`).join('')
    : players.map(player => `<li>${phase==='lobby'?'<b class="seat-icon" aria-hidden="true">'+escape(Array.from(player.name)[0]?.toUpperCase() || '•')+'</b>':''}<span>${phase === 'lobby' ? escape(player.name) : salaScoreName(player.id, player.name, escape)}${player.id === me ? ' (você)' : ''}${player.id === host ? ' · anfitrião' : ''}</span>${phase === 'lobby' ? '<small data-live-seat="'+escape(String(player.id))+'"></small>' : salaScoreMarkup('player-' + player.id, player.score, race ? 'casas' : 'pts')}</li>`).join('');
  let content;
  if (phase === 'lobby') {
    let settings = '';
    if (owner && gameKey === 'nota-secreta') settings = `<div class="room-settings">
      <div><label for="note-rounds">Número de rodadas</label>
      <select id="note-rounds" aria-describedby="note-rounds-help">
        <option value="">Uma vez por pessoa (${players.length} ${players.length===1?'rodada':'rodadas'})</option>
        ${state.lengths.map(length => `<option ${length === noteRounds ? 'selected' : ''}>${length}</option>`).join('')}
      </select>
      <p class="muted" id="note-rounds-help">A nota e a vez de perguntar passam para a próxima pessoa a cada rodada. Uma rodada por pessoa dá a todos a mesma chance de responder.</p></div></div>`;
    if (owner && alibiGame) settings = `<div class="room-settings">
      <div><label for="alibi-difficulty">Dificuldade</label><select id="alibi-difficulty">
      <option value="all">Todas as dificuldades</option>${Object.entries(state.alibi.levels).map(([key, label]) =>
        `<option value="${key}" ${key === alibiDifficulty ? 'selected' : ''}>${label}</option>`).join('')}</select></div>
      <div><label for="alibi-case">Caso da investigação</label>
      <select id="alibi-case">${alibiCaseOptions(state.alibi.cases, alibiDifficulty, alibiCase, escape)}</select></div></div>`;
    if (owner && gambGame) settings = gambSettings(state.ops);
    if (owner && feiraGame) settings = `<label for="feira-rounds">Rodadas de mercado</label><select id="feira-rounds">${state.feira.rounds.map(rounds =>
      `<option value="${rounds}" ${rounds === feiraLength ? 'selected' : ''}>${rounds} rodadas</option>`).join('')}</select>`;
    if (owner && cityGame) settings = `<label for="city-discussion-time">Tempo de discussão</label><select id="city-discussion-time">${state.city.talkTimes.map(seconds =>
      `<option value="${seconds}" ${seconds === cityTalkTime ? 'selected' : ''}>${seconds} s</option>`).join('')}</select>`;
    if (cityGame) settings += cityRoleSettings(state.city, owner, escape);
    if (owner && atlasGame) {
      const profile = state.atlas.durations.find(({ minutes }) => minutes === atlasDuration);
      const selection = state.atlas.scenarios.find(item => item.id === atlasScenario);
      settings = `<div><label for="atlas-scenario">Cenário</label><select id="atlas-scenario" aria-describedby="atlas-scenario-info">
        ${state.atlas.scenarios.map(({ id, name }) => `<option value="${id}" ${id === atlasScenario ? 'selected' : ''}>${name}</option>`).join('')}</select>
        <p class="muted" id="atlas-scenario-info">${escape(selection.description)}</p></div>
        <div><label for="atlas-duration">Duração estimada</label><select id="atlas-duration" aria-describedby="atlas-duration-info">${state.atlas.durations.map(({ minutes, label }) =>
        `<option value="${minutes}" ${minutes === atlasDuration ? 'selected' : ''}>${label} · ${minutes} min</option>`).join('')}</select>
        <p class="muted" id="atlas-duration-info">${profile.rounds} rodadas com até ${profile.seconds} s por turno. A estimativa usa ${profile.tempo} s por turno. O ritmo do grupo pode encurtar ou alongar a partida.</p></div>`;
    }
    if (owner && top5) settings = `<div class="room-settings top5-settings">
      <div><label for="ranking-mode">Ranking</label><select id="ranking-mode">
        <option value="casa" ${rankingMode === 'casa' ? 'selected' : ''}>Seleção da casa</option>
        <option value="votacao" ${rankingMode === 'votacao' ? 'selected' : ''}>Votação da sala</option></select></div>
      <div><label for="top5-cycles">Rodadas por dupla</label><select id="top5-cycles">${state.cycles.map(count =>
        `<option ${count === top5Cycles ? 'selected' : ''}>${count}</option>`).join('')}</select></div>
    </div>`;
    if (timeline) {
      const pending = pendingTimelineSettings?.code === code ? pendingTimelineSettings : null;
      timelineLapCount = pending?.laps ?? state.timelineLobbyLaps ?? 2;
      timelineReserve = pending?.reserve ?? state.timelineLobbyReserve ?? 0;
    }
    if (owner && timeline) settings = `<div class="room-settings">
      <div><label for="timeline-laps">Cartas por pessoa</label><select id="timeline-laps">${state.laps.map(laps =>
        `<option value="${laps}" ${laps === timelineLapCount ? 'selected' : ''}>${laps}</option>`).join('')}</select>
      <p class="muted">A carta inicial da mesa também entra na contagem do baralho.</p></div>
      <div><label for="timeline-reserve">Mínimo de cartas restantes por tema</label>
        <select id="timeline-reserve" aria-describedby="timeline-rollover">${Array.from({
          length: 1 + Math.max(0, ...(state.timelineDeckStatus ?? []).map(deck => deck.total)),
        }, (_, n) => `<option value="${n}" ${n === timelineReserve ? 'selected' : ''}>${n || '0 · Só evitar reinício'}</option>`).join('')}</select>
      </div></div>`;
    if (owner && race) settings = `<div class="room-settings">
      <div><label for="race-goal">Distância</label><select id="race-goal">${state.goals.map(goal =>
        `<option value="${goal}" ${goal === raceGoal ? 'selected' : ''}>${goal} casas</option>`).join('')}</select></div></div>`;
    if (owner && (bluff || forbidden || listGame || impostor || limite || intruder)) settings = `<div class="room-settings ${duvido ? 'duel-settings' : ''}">
      ${bluff || forbidden || listGame || impostor || limite || intruder ? `<div><label for="match-length">Rodadas</label><select id="match-length"${intruder ? ' aria-describedby="intruder-round-limit intruder-rollover"' : ''}>${state.lengths.map(item =>
        `<option ${item === matchLength ? 'selected' : ''}>${item}</option>`).join('')}</select>
        ${intruder ? '<p class="muted" id="intruder-round-limit" aria-live="polite"></p>' : ''}</div>` : ''}
      ${forbidden || duvido ? `<div><label for="round-time">Tempo</label><select id="round-time">${state.times.map(time =>
        `<option value="${time}" ${time === roundTime ? 'selected' : ''}>${time} s</option>`).join('')}</select></div>` : ''}
    </div>`;
    if (owner && intruder) settings += `<div class="room-settings"><div>
      <label for="intruder-difficulty">Dificuldade</label>
      <select id="intruder-difficulty" aria-describedby="intruder-difficulty-info">${state.difficulties.map(option =>
        `<option value="${escape(option.id)}" ${option.id === intruderDifficulty ? 'selected' : ''}>${escape(option.label)}</option>`).join('')}</select>
      <p class="muted" id="intruder-difficulty-info">${escape(state.difficulties.find(option => option.id === intruderDifficulty).description)}</p>
      <div id="intruder-reserve-settings" hidden>
        <label for="intruder-reserve-target">Mínimo de cartas restantes por tema</label>
        <select id="intruder-reserve-target" aria-describedby="intruder-rollover">${Array.from({
          length: Math.max(...Object.values(state.cardCounts).map(count => count.hard)),
        }, (_, count) => `<option value="${count}" ${count === intruderReserveTarget ? 'selected' : ''}>${count === 0
          ? '0 · Só evitar reinício' : count}</option>`).join('')}</select>
      </div>
    </div></div>`;
    if (owner && (race || top5)) settings += `<label class="assist-option">
      <input type="checkbox" id="answer-assist" ${assist ? 'checked' : ''}>
      <span><strong>Mostrar alternativas de resposta</strong><small>${race ? 'Quatro opções a partir da terceira pista.' : 'A dupla pode escolher entre as opções e descobrir quais entram no painel.'}</small></span>
    </label>`;
    if (state.themeLobby) selectedThemes = new Set(pendingThemeSelection?.code === code
      ? pendingThemeSelection.themes : state.themeLobby.selected);
    const themes = state.themeLobby ? (owner ? themeSettings() : '') + lobbyThemeBallot(owner) : '';
    const groupSetup = state.groupSetup;
    const requiredPlayers = cityGame ? state.city.minimum : minimumPlayers;
    const canStart = players.length >= requiredPlayers && (!state.themeLobby || selectedThemes?.size > 0) &&
      (!eightGame || state.eightLobby.ready) && groupSetup.canStart;
    content = `<p class="eyebrow">Sala de espera · ${state.publicRoom ? 'Pública' : 'Só por convite'}</p><h2>Convide a galera</h2>
      <p class="muted">${state.publicRoom ? 'A sala aparece na lista de salas abertas. Você também pode mandar o convite.' : 'Compartilhe o link ou o código da sala.'}</p><div class="code">${code}</div>
      <div class="actions invite-tools">
        <button class="secondary" data-copy>Copiar convite</button>
        ${salaLive.invite()}
        ${owner ? `<button class="primary" data-action="start" ${canStart ? '' : 'disabled'}>Começar partida</button>` : ''}
      </div>
      <input id="invite-link" aria-label="Link de convite" readonly hidden>
      <p class="muted actions" id="lobby-status" role="status">${players.length < requiredPlayers ? `Falta${requiredPlayers - players.length === 1 ? ' 1 jogador' : 'm ' + (requiredPlayers - players.length) + ' jogadores'} para começar · ${players.length} de ${requiredPlayers} no mínimo.`
      : eightGame && !state.eightLobby.ready ? 'Aguardando a escolha de naipes dos dois jogadores.'
      : !groupSetup.canStart ? 'Aguardando a formação dos grupos.'
      : owner ? canStart ? 'Tudo pronto para começar.' : 'Escolha pelo menos um tema.' : 'O anfitrião inicia a partida.'}</p>
      ${settings}
      ${eightGame ? eightSuitLobby(state, escape) : ''}
      ${cityGame || distortGame || gambGame || feiraGame || eightGame ? '' : groupLobbySettings(groupSetup, players, me, owner, nameOf)}
      ${themes}
      ${intruder && owner ? `<p class="muted" id="intruder-rollover" role="status" hidden></p>
        <div class="room-settings" id="intruder-shorter-limit-settings" hidden><div>
          <label for="intruder-shorter-limit">Quanto aceita reduzir a partida?</label>
          <select id="intruder-shorter-limit" aria-describedby="intruder-shorter-summary">${[1, 2, 3, 4].map(count =>
            `<option value="${count}" ${count === intruderShorterLimit ? 'selected' : ''}>Até ${count} ${count === 1 ? 'rodada a menos' : 'rodadas a menos'}</option>`).join('')}</select>
        </div></div>
        <div class="intruder-adjustment-scroll" id="intruder-shorter-options" role="region" aria-label="Comparação de duração e saldo" tabindex="0" hidden></div>
        <div class="intruder-combinations" id="intruder-theme-combinations" role="group" aria-label="Combinações de temas extras" hidden></div>
        <button class="text-button" type="button" id="intruder-safe-rounds" aria-describedby="intruder-rollover" hidden></button>` : ''}
      ${intruder ? intruderDeckStatus() : ''}
      ${timeline ? '<p id="timeline-rollover" class="muted" role="status"></p>' : ''}
      ${timeline && owner ? '<button class="text-button" type="button" id="timeline-safe-laps" aria-describedby="timeline-rollover" hidden></button>' : ''}
      ${timeline && owner ? '<section id="timeline-extra-suggestion" aria-label="Combinações de temas extras" hidden></section>' : ''}
      ${timeline ? lobbyDeckStatus('Cartas restantes por tema', state.timelineDeckStatus, 3) : ''}
      ${owner ? `<button class="text-button" data-action="visibility">${state.publicRoom ? 'Tirar sala da lista pública' : 'Mostrar sala e meu apelido na lista pública'}</button>` : ''}`;
  } else if (archive) {
    content = archiveHUD(state.archive, players, me, number, owner, phase === 'finished', nameOf);
  } else if (phase === 'finished') {
    const roster = scoresByGroup || players;
    const best = Math.max(...roster.map(member => member.score));
    const winners = roster.filter(member => member.score === best);
    const mine = roster.find(member => scoresByGroup ? member.members.includes(me) : member.id === me);
    const place = mine && 1 + roster.filter(member => member.score > mine.score).length;
    const unit = n => race ? n === 1 ? 'casa' : 'casas' : n === 1 ? 'ponto' : 'pontos';
    const names = winners.map(member => scoresByGroup && !member.name ? pairName(member) : escape(member.name));
    const gap = mine && best - mine.score;
    content = `<div class="match-final" role="status">
      <p class="eyebrow">Placar final · ${best} ${unit(best)}</p>
      <h2>${names.length === 1 ? 'Vitória de ' + names[0] : 'Empate entre ' + names.join(', ')}</h2>
      ${mine ? `<p><strong>${scoresByGroup ? 'Sua equipe' : 'Você'} · ${place}º lugar</strong> · ${mine.score} ${unit(mine.score)}</p>
      ${gap ? `<p>Diferença para a liderança · ${gap} ${unit(gap)}</p>` : ''}` : ''}
      </div>
      ${state.scoreboard?.history?.length ? '<button type="button" class="secondary" data-review-match>Rever pontuação</button>' : ''}
      ${owner ? '<button class="primary" data-action="reset">Jogar de novo</button>' : '<p class="muted">O anfitrião pode abrir uma revanche.</p>'}`;
    if (race) content += raceBoard(players, state.goal);
    if (timeline) content += timelineTrack(state.board, false);
  } else if (intruder) {
    content = intruderContent(state, owner, nameOf);
  } else if (timeline) {
    content = timelineContent(state, owner, nameOf);
  } else if (race) {
    content = raceContent(state, owner, nameOf);
  } else if (bluff) {
    content = bluffContent(state, owner, nameOf);
  } else if (identity) {
    content = identityContent(state, owner, nameOf);
  } else if (forbidden) {
    content = forbiddenContent(state, owner, nameOf);
  } else if (listGame) {
    content = duvidoContent(state, owner, nameOf);
  } else if (impostor) {
    content = spyContent(state, owner, nameOf);
  } else if (limite) {
    content = limitContent(state, owner, nameOf);
  } else if (mentira) {
    content = truthContent(state, owner, nameOf);
  } else if (top5) {
    content = top5Content(state, owner, nameOf);
  } else {
    const holder = round.holder === me;
    const asking = round.asker === me;
    content = round.holder ? `<p class="eyebrow">Rodada ${number} de ${state.total} · ${escape(round.category)}</p>
      <h2>${phase === 'result' ? 'A nota era ' + round.note : holder ? 'Você recebeu a nota' : phase === 'guess' ? 'Qual é a nota?' : phase === 'note-questions' && asking ? 'Você faz a pergunta' : 'Aguarde as respostas'}</h2>
      <p class="muted">Responde · <strong>${nameOf(round.holder)}</strong> &nbsp; Pergunta · <strong>${nameOf(round.asker)}</strong></p>`
      : `<p class="eyebrow">Rodada ${number} de ${state.total}</p><h2>${escape(round.theme)}</h2>
      <p class="muted">${guessing ? 'Você adivinha nesta rodada.' : nameOf(round.guesser) + ' adivinha nesta rodada.'}</p>`;
    if (round.holder && phase === 'note-questions' && !asking) {
      content += `${holder ? `<span class="note">${round.note}</span>` : ''}
        <p>Do jogo · <strong>${escape(round.theme)}</strong></p>
        <p role="status">${nameOf(round.asker)} está preparando a segunda pergunta. ${holder ? 'Depois, responda às duas com exemplos que valham sua nota.' : 'Você poderá palpitar depois das respostas.'}</p>`;
    } else if (phase === 'note-questions') {
      content += `${round.holder ? `<p>Do jogo · <strong>${escape(round.theme)}</strong></p><p>Escolha outra pergunta para ${nameOf(round.holder)}.</p>` : `<p>Envie uma pergunta ou um tema para <strong>${nameOf(round.recipient)}</strong>.</p>`}
        <form id="note-question-form">
          <label for="note-question">Sua pergunta</label>
          <input id="note-question" minlength="3" maxlength="160" placeholder="Ex.: Um jogo de PS2" value="${escape(noteQuestionDraft ?? round.ownQuestion ?? '')}" required>
          <div class="actions">
            ${round.suggestions?.length ? '<button class="secondary" type="button" data-note-suggest>Sugerir pergunta</button>' : ''}
            <button class="primary" type="submit">${round.ownQuestion ? 'Atualizar pergunta' : 'Enviar pergunta'}</button>
          </div>
          <p class="error" id="note-repeat-warning" role="status" hidden>Essa pergunta parece com uma que já saiu. Você pode editar o texto ou pedir outra sugestão.</p>
          <p class="muted" id="note-suggestion-status" role="status">${round.suggestions?.length ? '' : 'As sugestões dos temas escolhidos já foram usadas. Você pode escrever sua pergunta.'}</p>
        </form><p class="muted" id="note-question-count" aria-live="polite">${noteQuestionProgress(state)}</p>`;
    } else if (round.holder && phase === 'clues' && !holder) {
      content += `<p>Do jogo · <strong>${escape(round.theme)}</strong></p>
        <p>De ${nameOf(round.asker)} · <strong>${escape(round.peerQuestion)}</strong></p>
        <p id="clue-count" role="status">Aguardando as duas respostas de ${nameOf(round.holder)}.</p>`;
    } else if (phase === 'clues') {
      const submitted = round.clues.some(clue => clue.id === me);
      const own = round.clues.find(clue => clue.id === me);
      content += round.twoQuestions ? `
        ${guessing ? '<p>Responda antes de ver as pistas. A nota segue em segredo para você.</p>' : `<span class="note" aria-label="Nota secreta ${round.note}">${round.note}</span><p>Dê um exemplo que valha essa nota em cada pergunta.</p>`}
        <form id="clue-form">
          <label for="clue">Pergunta do jogo · ${escape(round.theme)}</label>
          <input id="clue" maxlength="160" value="${escape(draft ?? own?.clue ?? '')}" required>
          <label for="note-peer">Pergunta de ${nameOf(round.peerAuthor)} · ${escape(round.peerQuestion)}</label>
          <input id="note-peer" maxlength="160" enterkeyhint="send" value="${escape(notePeerDraft ?? own?.peerClue ?? '')}" required>
          <button class="primary">${submitted ? 'Atualizar respostas' : 'Enviar as duas respostas'}</button>
        </form>` : guessing ? '<p>Aguarde o grupo enviar as pistas.</p>' : `<span class="note" aria-label="Nota secreta ${round.note}">${round.note}</span>
        <form id="clue-form">
          <label for="clue">${submitted ? 'Pista enviada. Você pode editar enquanto aguarda.' : 'Dê um exemplo que vale essa nota.'}</label>
          <input id="clue" maxlength="160" enterkeyhint="send" value="${escape(draft ?? round.clues.find(clue => clue.id === me)?.clue ?? '')}" required>
          <button class="primary">${submitted ? 'Atualizar pista' : 'Enviar pista'}</button>
        </form>`;
      content += `<p class="muted actions" id="clue-count" aria-live="polite">${clueCount(state)}</p>`;
    } else {
      const shownClues = round.twoQuestions && phase === 'guess' ? round.clues.filter(clue => clue.id !== round.guesser) : round.clues;
      content += `<ul class="list clues">${shownClues.map(({ id, clue, peerClue }) => `<li><strong>${nameOf(id)}</strong>
        ${round.twoQuestions ? `<div><small>Do jogo · ${escape(round.theme)}</small><p>${escape(clue)}</p>
          <small>${round.holder ? 'De ' + nameOf(round.asker) : 'Do grupo'} · ${escape(round.holder ? round.peerQuestion : round.answerQuestions[id])}</small><p>${escape(peerClue)}</p></div>` : escape(clue)}</li>`).join('')}</ul>`;
      if (round.holder && phase === 'guess') {
        content += `<p class="muted" role="status">${round.guessCount} de ${players.length - 1} palpites confirmados</p>
          <p>${holder ? 'Sua nota é ' + round.note + '. Cada acerto exato vale +1 para você.' : round.ownGuess !== undefined
            ? 'Seu palpite foi ' + round.ownGuess + '. Aguarde os demais.' : 'Escolha em segredo. Acertar vale 5 pontos. Cada número de diferença tira 1, até zero.'}</p>`;
      }
      if (phase === 'guess' && (round.holder ? !holder && round.ownGuess === undefined : guessing)) {
        content += `<div class="numbers" role="group" aria-label="Escolha seu palpite">${Array.from({ length: 11 }, (_, i) =>
          `<button class="secondary" data-number="${i}" aria-pressed="${selection === i}">${i}</button>`).join('')}</div>
          <div class="actions"><button class="primary" data-action="guess" ${selection === undefined ? 'disabled' : ''}>Confirmar palpite${selection === undefined ? '' : ' · ' + selection}</button></div>`;
      } else if (round.holder) {
        if (phase === 'result') {
          content += `<h3>Pontos da rodada</h3><ul class="list">${round.results.map(({id, guess, points}) =>
            `<li><div><strong>${nameOf(id)}</strong><p>${id === round.holder ? 'Respostas · ' + points + (points === 1 ? ' acerto exato' : ' acertos exatos') : 'Palpite ' + guess + (guess === round.note ? ' · Acertou!' : ' · Diferença de ' + Math.abs(guess - round.note))}</p></div><strong>+${points}</strong></li>`).join('')}</ul>
            ${owner ? `<button class="primary" data-action="next">${number === state.total ? 'Ver resultado final' : 'Próxima rodada'}</button>` : '<p class="muted">Aguardando o anfitrião avançar.</p>'}`;
        }
      } else if (phase === 'guess') {
        content += `<p class="actions">Nota secreta: <strong>${round.note}</strong></p><p class="muted">Aguardando o palpite.</p>`;
      } else {
        content += `<div class="result"><div><span class="note">${round.note}</span>Nota secreta</div>
          <div><span class="note">${round.guess}</span>Palpite</div><div><span class="note">+${round.points}</span>Pontos</div></div>
          ${owner ? `<button class="primary" data-action="next">${number === state.total ? 'Ver resultado final' : 'Próxima rodada'}</button>` : '<p class="muted">Aguardando o anfitrião avançar.</p>'}`;
      }
    }
  }
  const previousFilters = phase === 'lobby' && game.dataset.lobbyCode === code
    ? new Map([...game.querySelectorAll('.theme-finder input')].map(field => [field.id, field.value])) : new Map();
  game.dataset.lobbyCode = phase === 'lobby' ? code : '';
  const focusedClue = ['clue', 'note-question', 'note-peer', 'theme-search', 'vote-search'].includes(document.activeElement?.id) ? document.activeElement : null;
  const cursor = focusedClue && [focusedClue.selectionStart, focusedClue.selectionEnd];
  home.hidden = true;
  game.hidden = false;
  const theme = round?.category ?? round?.theme;
  const look = Object.hasOwn(themeLooks, theme) ? themeLooks[theme] : undefined;
  document.body.dataset.palette = look?.[1] ?? '';
  const banner = phase !== 'lobby' ? `<div class="round-theme-art" aria-hidden="true">
    <img src="${look ? themeArt(theme) : cover || salaGuideArt(gameKey, cover)}" width="384" height="384" alt="">
    <div class="round-caption">
      <strong>${escape(look ? theme : document.title.split(' · ')[0])}</strong>
      ${phase !== 'finished' && Number.isInteger(number) && number > 0 && state.total >= number ?
        `<progress value="${number}" max="${Number(state.total)}"></progress>` : ''}
    </div>
  </div>` : '';
  game.classList.toggle('archive-active', archive && phase !== 'lobby');
  game.innerHTML = `<section class="panel game-main">${banner}<div class="game-main-content">${content}</div></section><aside class="panel game-sidebar${phase === 'lobby' ? '' : ' sala-scoreboard'}">
    <img class="sidebar-art" src="${escape(cover)}" alt="" width="384" height="384">
    <h2>${phase === 'lobby' ? 'Jogadores' : scoresByGroup ? 'Placar coletivo' : 'Placar'}</h2><ul class="list">${roster}</ul></aside>`;
  if (phase === 'lobby') mountThemeFinders(previousFilters);
  if (['vote','spy-vote','truth-vote'].includes(phase)) showVoteChoice();
  if (eightGame && phase === 'lobby') eightMountSuitLobby(game, state, send);
  if (intruder && phase === 'lobby' && owner) updateIntruderRoundLimit();
  if (timeline && phase === 'lobby') updateTimelineRollover();
  if (timeline && phase === 'timeline-place') positionTimelineConfirm();
  if (archive) refreshArchiveCountdown(false);
  if (forbidden || listGame) refreshRoundClock();
  const activeField = focusedClue && byId(focusedClue.id);
  if (cursor && activeField) {
    activeField.focus({ preventScroll: true });
    if (cursor[0] !== null) activeField.setSelectionRange(...cursor);
  }
  if (phase === 'note-questions') void updateNoteQuestionWarning();
}

async function send(action, extra = {}) {
  if (reconnecting) {
    connectionText.textContent = 'Jogada não enviada. Aguarde a reconexão para tentar de novo.';
    return;
  }
  if (busy || !state || state.openingAt > matchClockNow()) return;
  const feedbackTimer = setTimeout(() => {
    sending.hidden = false;
    sending.textContent = 'Enviando jogada…';
  }, 400);
  game.setAttribute('aria-busy', 'true');
  const sentDraft = draft;
  const activeGroupField = action.startsWith('group-') ? document.activeElement?.id : '';
  busy = true;
  revision++;
  showError();
  try {
    const next = await api('action', { action, number: state.number, nightRevision: state.night?.revision, ...extra });
    if (action === 'city-talk' && draft === extra.text) draft = undefined;
    if (action === 'alibi-note' && alibiDraft.note === extra.text) alibiDraft.note = '';
    if (action === 'alibi-event' && alibiDraft.eventText === extra.text) alibiDraft.eventText = '';
    if (action === 'alibi-link' && alibiDraft.boardComment === extra.text) alibiDraft.boardComment = '';
    if (action === 'ops-talk' && gambDraft.message === extra.text) gambDraft.message = '';
    if (['ask', 'identify', 'hint', 'word-hint', 'word-guess', 'duel-item', 'spy-clue', 'spy-guess', 'limit-guess', 'top5-guess', 'truth-question', 'truth-reply', 'race-guess', 'race-pass'].includes(action) && sentDraft === draft) draft = undefined;
    update(next);
    if (action === 'duel-item' && state.phase === 'duel-list') byId('clue')?.focus();
    return true;
  } catch (error) {
    if (action.startsWith('group-') || action.startsWith('pair-')) render();
    if (!error.status || error.status >= 500 || [401, 404, 408, 429].includes(error.status)) {
      actionUncertain = true;
      retryConnection();
    } else {
      showError(error.message);
    }
  } finally {
    clearTimeout(feedbackTimer);
    sending.hidden = true;
    sending.textContent = '';
    game.removeAttribute('aria-busy');
    if (activeGroupField) byId(activeGroupField)?.focus({ preventScroll: true });
    busy = false;
  }
}

game.addEventListener('input', event => {
  if (event.target.id === 'duel-count') {
    const field = event.target;
    field.form.querySelector('[data-bid-step="-1"]').disabled = field.valueAsNumber <= Number(field.min);
    field.form.querySelector('[data-bid-step="1"]').disabled = !!field.max && field.valueAsNumber >= Number(field.max);
  }
  if (event.target.id === 'note-question') {
    noteQuestionDraft = event.target.value;
    void updateNoteQuestionWarning();
  }
  if (event.target.id === 'note-peer') notePeerDraft = event.target.value;
  if (event.target.id === 'city-message') draft = event.target.value;
  if (event.target.id === 'clue') {
    draft = event.target.value;
    for (const button of game.querySelectorAll('[data-guess-choice]')) {
      button.setAttribute('aria-pressed', button.dataset.guessChoice === draft);
    }
  }
  if ('truthText' in event.target.dataset) truthStatements[Number(event.target.dataset.truthText)] = event.target.value;
});
game.addEventListener('change', event => {
  if (event.target.dataset.cityRole) send('city-role-setting', { role: event.target.dataset.cityRole, enabled: event.target.checked });
  if (event.target.id === 'alibi-difficulty') {
    alibiDifficulty = event.target.value;
    if (!state.alibi.cases.some(item => item.id === alibiCase && (alibiDifficulty === 'all' || item.difficulty === alibiDifficulty))) alibiCase = 'random';
    byId('alibi-case').innerHTML = alibiCaseOptions(state.alibi.cases, alibiDifficulty, alibiCase, escape);
  }
  if (event.target.id === 'alibi-case') alibiCase = event.target.value;
  if (event.target.id === 'feira-rounds') feiraLength = Number(event.target.value);
  if (event.target.id === 'gamb-scene') {
    gambScene = event.target.value;
    byId('gamb-brief').textContent = state.ops.scenes.find(scene => scene.id === gambScene).objective;
  }
  if (event.target.id === 'gamb-minutes') gambMinutes = Number(event.target.value);
  if (event.target.id === 'city-discussion-time') cityTalkTime = Number(event.target.value);
  if (event.target.id === 'truth-index') truthIndex = event.target.value;
  if (event.target.id === 'truth-question') truthQuestion = Number(event.target.value);
  if (event.target.id === 'answer-assist') assist = event.target.checked;
  if (event.target.id === 'atlas-scenario') {
    atlasScenario = event.target.value;
    byId('atlas-scenario-info').textContent = state.atlas.scenarios.find(item => item.id === atlasScenario).description;
  }
  if (event.target.id === 'atlas-duration') {
    atlasDuration = Number(event.target.value);
    render();
    byId('atlas-duration').focus({ preventScroll: true });
  }
  if (event.target.id === 'group-mode') send('group-mode', { mode: event.target.value });
  if (event.target.id === 'group-method') send('group-method', { method: event.target.value });
  if (event.target.dataset.groupMember) send('group-assign', {
    member: event.target.dataset.groupMember,
    group: event.target.value === '' ? null : Number(event.target.value),
  });
  if (event.target.id === 'timeline-laps') {
    setTimelineSettings(Number(event.target.value));
  }
  if (event.target.id === 'timeline-reserve') setTimelineSettings(timelineLapCount, Number(event.target.value));
  if (event.target.id === 'race-goal') raceGoal = Number(event.target.value);
  if (event.target.id === 'note-rounds') noteRounds = event.target.value ? Number(event.target.value) : undefined;
  if (event.target.id === 'match-length') {
    matchLength = Number(event.target.value);
    if (intruder) updateIntruderRollover();
  }
  if (event.target.id === 'intruder-difficulty') {
    intruderDifficulty = event.target.value;
    document.querySelector('#intruder-difficulty-info').textContent = state.difficulties.find(option => option.id === intruderDifficulty).description;
    updateIntruderRoundLimit();
  }
  if (event.target.id === 'intruder-reserve-target') {
    intruderReserveTarget = Number(event.target.value);
    updateIntruderRollover();
  }
  if (event.target.id === 'intruder-shorter-limit') {
    intruderShorterLimit = Number(event.target.value);
    updateIntruderRollover();
  }
  if (event.target.id === 'round-time') roundTime = Number(event.target.value);
  if (event.target.id === 'ranking-mode') rankingMode = event.target.value;
  if (event.target.id === 'top5-cycles') top5Cycles = Number(event.target.value);
  if (event.target.hasAttribute('data-top5-option')) {
    const index = Number(event.target.value);
    if (event.target.checked) top5Ballot.add(index);
    else top5Ballot.delete(index);
    const full = top5Ballot.size === 5;
    byId('top5-ballot-count').textContent = top5Ballot.size + ' de 5 selecionadas';
    for (const option of game.querySelectorAll('[data-top5-option]')) option.disabled = full && !option.checked;
    game.querySelector('#top5-poll-form button').disabled = !full;
  }
  if (event.target.hasAttribute('data-theme')) {
    if (event.target.checked) selectedThemes.add(event.target.value);
    else selectedThemes.delete(event.target.value);
    updateThemeSelection();
    queueThemeSelection();
  }
  if (event.target.hasAttribute('data-theme-vote')) {
    const themes = new Set([...game.querySelectorAll('[data-theme-vote]:checked')].map(input => input.value));
    themeBallotDraft = { code: state.code, themes };
    const own = state.themeLobby.own;
    event.target.form.querySelector('button[type="submit"]').disabled =
      themes.size === own.length && own.every(theme => themes.has(theme));
  }
});
function updateIntruderRoundLimit() {
  const deckType = intruderDifficulty === 'hard' ? 'hard' : 'normal';
  const cardCount = [...selectedThemes].reduce((count, theme) => count + state.cardCounts[theme][deckType], 0);
  const limit = Math.min(cardCount, state.lengths.at(-1));
  const select = byId('match-length');
  select.disabled = limit < state.lengths[0];
  for (const option of select.options) option.disabled = Number(option.value) > limit;
  if (!select.disabled) {
    matchLength = Math.min(matchLength, limit);
    select.value = String(matchLength);
  }
  byId('intruder-round-limit').textContent = select.disabled ? 'Escolha um tema para liberar as rodadas.'
    : limit < state.lengths.at(-1) ? `Até ${limit} rodadas com esses temas. Marque mais temas para aumentar o limite.`
      : `Até ${limit} rodadas sem repetir cartas.`;
  updateIntruderRollover();
}

function intruderThemeCombinations(remaining, marked, rounds, target, preferFewer = false) {
  if (!marked.size) return [];
  const fewestLeft = Math.min(...[...marked].map(theme => remaining[theme]));
  if (fewestLeft <= target) return [];
  const candidates = Object.keys(remaining).filter(theme => !marked.has(theme)).sort((a, b) =>
    remaining[b] - remaining[a] || a.localeCompare(b, 'pt-BR'));
  const minimum = Math.max(1, Math.ceil(rounds / (fewestLeft - target)) - marked.size);
  const suggestions = [];
  const limit = 4;
  let recommended;
  let bestReserve = -1;
  for (let extra = minimum; extra <= candidates.length; extra++) {
    const mostDraws = Math.ceil(rounds / (marked.size + extra));
    const eligible = candidates.filter(theme => remaining[theme] >= mostDraws + target);
    if (eligible.length < extra) continue;
    // For a fixed size, the fullest extra decks maximize the smallest remaining reserve.
    const reserve = Math.min(fewestLeft, remaining[eligible[extra - 1]]) - mostDraws;
    if (reserve > bestReserve) {
      bestReserve = reserve;
      recommended = eligible.slice(0, extra);
    }
    // Rotate the eligible list to offer distinct choices without enumerating every subset.
    const choices = eligible.length === extra ? 1 : eligible.length;
    for (let start = 0; start < choices && suggestions.length < limit; start++) {
      suggestions.push(Array.from({ length: extra }, (_, offset) => eligible[(start + offset) % eligible.length]));
    }
  }
  if (preferFewer) return suggestions;
  if (!recommended) return [];
  const alternatives = suggestions.filter(choice => choice.length !== recommended.length ||
    choice.some((theme, index) => theme !== recommended[index]));
  return [recommended, ...alternatives.slice(0, limit - 1)];
}

function intruderRange(min, max) {
  return min === max ? String(min) : `${min} a ${max}`;
}

function intruderReserveLabel(count) {
  return `${count} ${count === 1 ? 'carta' : 'cartas'} em cada tema`;
}

function intruderMinimumReserve(themes, rounds, remaining) {
  return Math.min(...themes.map(theme => remaining[theme])) - Math.ceil(rounds / themes.length);
}

function intruderProjectionTable(themes, rounds, remaining, captionId, caption) {
  const min = Math.floor(rounds / themes.length);
  const max = Math.ceil(rounds / themes.length);
  return `<table>
    <caption id="${captionId}">${caption}</caption>
    <thead><tr><th scope="col">Tema</th><th scope="col">Rodadas</th><th scope="col">Cartas após a partida</th></tr></thead>
    <tbody>${themes.map(theme => `<tr><th scope="row">${escape(theme)}</th>
      <td>${intruderRange(min, max)}</td>
      <td>${intruderRange(remaining[theme] - max, remaining[theme] - min)}</td></tr>`).join('')}</tbody>
  </table>`;
}

function intruderCombinationPreview(extra, index, remaining, list) {
  const themes = [...selectedThemes, ...extra];
  const title = `intruder-combination-title-${index}`;
  const reserve = intruderMinimumReserve(themes, matchLength, remaining);
  const caption = `Com ${escape(list.format(extra))}
    ${index === 0 ? `<span class="intruder-reserve">Melhor saldo garantido · ${reserve === 0
      ? 'ainda pode deixar um tema zerado' : `pelo menos ${intruderReserveLabel(reserve)}`}</span>` : ''}`;
  return `<div class="intruder-combination${index === 0 ? ' intruder-combination-recommended' : ''}">
    ${intruderProjectionTable(themes, matchLength, remaining, title, caption)}
    <button class="secondary" type="button" data-intruder-combination="${index}" aria-describedby="${title}">Escolher combinação</button>
  </div>`;
}

function intruderCombinedAdjustment(remaining, safeRounds) {
  for (const rounds of [...state.lengths].reverse()) {
    if (rounds >= matchLength || rounds <= (safeRounds ?? 0)) continue;
    const choices = intruderThemeCombinations(remaining, selectedThemes, rounds, intruderReserveTarget, true);
    if (choices.length) return { rounds, choices };
  }
}

function intruderShorterOption(rounds, remaining) {
  const marked = [...selectedThemes];
  const [extra] = intruderThemeCombinations(remaining, selectedThemes, rounds, intruderReserveTarget);
  const markedReserve = intruderMinimumReserve(marked, rounds, remaining);
  const extraReserve = extra ? intruderMinimumReserve([...marked, ...extra], rounds, remaining) : markedReserve;
  if (extraReserve > markedReserve) return { rounds, extra, reserve: extraReserve };
  if (markedReserve >= intruderReserveTarget) return { rounds, extra: [], reserve: markedReserve };
}

function intruderAdjustmentTable(adjustment, shorter, remaining, list) {
  const longest = adjustment.choices.map((extra, index) => ({
    extra, index, rounds: adjustment.rounds,
    reserve: intruderMinimumReserve([...selectedThemes, ...extra], adjustment.rounds, remaining),
  }));
  const baseline = Math.max(...longest.map(option => option.reserve));
  // Shorter options are ordered by duration, so equal reserves favor more rounds.
  const bestShorter = shorter.reduce((best, option) => !best || option.reserve > best.reserve ? option : best, null);
  return `<table class="intruder-adjustment-table">
    <caption id="intruder-shorter-summary">Comparação do ajuste combinado</caption>
    <thead><tr><th scope="col">Rodadas</th><th scope="col">A menos</th><th scope="col">Saldo mínimo</th>
      <th scope="col">Cartas a mais</th><th scope="col">Temas extras</th><th scope="col">Ação</th></tr></thead>
    <tbody>${[...longest, ...shorter].map(option => {
      const { rounds, extra, reserve, index } = option;
      const isShorter = index === undefined;
      const title = `intruder-adjustment-${isShorter ? 'short-' + rounds : index}`;
      const labels = [];
      if (!isShorter) labels.push('Máximo');
      if (index === 0) labels.push('Menos temas extras');
      if (!isShorter && reserve === baseline) labels.push('Melhor saldo garantido');
      if (option === bestShorter) labels.push('Melhor entre as mais curtas');
      const themes = [...selectedThemes, ...extra];
      const min = Math.floor(rounds / themes.length);
      const max = Math.ceil(rounds / themes.length);
      return `<tr${index === 0 || option === bestShorter ? ' class="intruder-combination-recommended"' : ''}>
        <th scope="row" id="${title}">${rounds}${labels.length ? `<small>${labels.join(' · ')}</small>` : ''}</th>
        <td>${adjustment.rounds - rounds}</td><td>${reserve}</td>
        <td>${reserve > baseline ? '+' : ''}${reserve - baseline}</td>
        <td>${extra.length ? escape(list.format(extra)) : 'Nenhum'}
          <details><summary>Por tema</summary><ul>${themes.map(theme =>
            `<li>${escape(theme)} · ${intruderRange(min, max)} rod. · ${intruderRange(remaining[theme] - max, remaining[theme] - min)} cartas restantes</li>`).join('')}</ul></details>
        </td>
        <td><button class="secondary" type="button" ${isShorter ? `data-intruder-shorter="${rounds}"`
          : `data-intruder-combination="${index}" data-intruder-rounds="${rounds}"`} aria-describedby="${title}">Aplicar</button></td>
      </tr>`;
    }).join('')}</tbody>
  </table>`;
}

function updateIntruderRollover() {
  const notice = byId('intruder-rollover');
  const adjust = byId('intruder-safe-rounds');
  const combinations = byId('intruder-theme-combinations');
  const shorterOptions = byId('intruder-shorter-options');
  const shorterLimitSettings = byId('intruder-shorter-limit-settings');
  const remaining = state.hardRemaining;
  byId('intruder-reserve-settings').hidden = intruderDifficulty !== 'hard';
  combinations.hidden = true;
  combinations.replaceChildren();
  shorterOptions.hidden = true;
  shorterOptions.replaceChildren();
  shorterLimitSettings.hidden = true;
  notice.hidden = intruderDifficulty !== 'hard' || !selectedThemes.size || !remaining;
  if (notice.hidden) {
    notice.textContent = '';
    adjust.hidden = true;
    return;
  }

  // The draw balances themes. Only the extra rounds beyond an even split depend on the draw.
  const minDraws = Math.floor(matchLength / selectedThemes.size);
  const maxDraws = Math.ceil(matchLength / selectedThemes.size);
  const certain = [];
  const possible = [];
  for (const theme of selectedThemes) {
    if (remaining[theme] < minDraws) certain.push(theme);
    else if (remaining[theme] < maxDraws) possible.push(theme);
  }

  const list = new Intl.ListFormat('pt-BR');
  const messages = [];
  if (certain.length) messages.push(`O baralho vai reiniciar nesta partida para ${list.format(certain)}.`);
  if (possible.length) messages.push(`Pode haver reinício para ${list.format(possible)}, dependendo do sorteio.`);
  const risksRollover = certain.length || possible.length;
  const fewestLeft = Math.min(...[...selectedThemes].map(theme => remaining[theme]));
  const safeLimit = (fewestLeft - intruderReserveTarget) * selectedThemes.size;
  const safeRounds = state.lengths.findLast(total => total <= safeLimit);
  if (!risksRollover && fewestLeft === maxDraws) messages.push('Com os temas marcados, um baralho pode terminar zerado.');
  if (fewestLeft - maxDraws < intruderReserveTarget) {
    const suggested = intruderThemeCombinations(remaining, selectedThemes, matchLength, intruderReserveTarget);
    combinations.hidden = !suggested.length;
    const goal = intruderReserveTarget ? `deixar pelo menos ${intruderReserveLabel(intruderReserveTarget)}` : 'evitar reinícios';
    if (suggested.length) {
      messages.push(`Escolha os temas extras para manter ${matchLength} rodadas e ${goal}.`);
      if (suggested.some(extra => matchLength % (selectedThemes.size + extra.length))) {
        messages.push('As faixas dependem de quais temas recebem as rodadas extras.');
      }
      combinations.innerHTML = suggested.map((extra, index) => intruderCombinationPreview(extra, index, remaining, list)).join('');
    } else {
      messages.push(`Com os temas já marcados e ${matchLength} rodadas, nenhuma combinação extra garante a meta de ${goal}.`);
      const adjustment = intruderCombinedAdjustment(remaining, safeRounds);
      if (adjustment) {
        messages.push(adjustment.choices.length > 1
          ? `Escolha quais temas adicionar para jogar ${adjustment.rounds} rodadas mantendo a meta.`
          : `Com o ajuste combinado, você pode jogar até ${adjustment.rounds} rodadas mantendo a meta.`);
        const shorter = state.lengths.filter(rounds =>
          rounds < adjustment.rounds && rounds >= adjustment.rounds - intruderShorterLimit).reverse()
          .map(rounds => intruderShorterOption(rounds, remaining)).filter(Boolean);
        shorterLimitSettings.hidden = !shorter.length;
        shorterOptions.hidden = false;
        shorterOptions.innerHTML = intruderAdjustmentTable(adjustment, shorter, remaining, list);
      }
    }
  } else if (intruderReserveTarget) {
    messages.push(`A seleção já garante pelo menos ${intruderReserveLabel(intruderReserveTarget)} ao fim da partida.`);
  }
  const guarantee = intruderReserveTarget ? 'com essa meta' : 'sem reinício';
  adjust.hidden = safeRounds === undefined;
  if (safeRounds === undefined) {
    messages.push(`Com apenas os temas marcados, o mínimo de ${state.lengths[0]} rodadas é inviável ${guarantee}.`);
  } else {
    adjust.dataset.rounds = String(safeRounds);
    adjust.disabled = matchLength === safeRounds;
    adjust.textContent = adjust.disabled ? `Limite de ${safeRounds} rodadas ${guarantee}` : `Ajustar para ${safeRounds} rodadas ${guarantee}`;
  }
  notice.textContent = messages.join(' ') || 'Nenhum dos baralhos selecionados vai reiniciar nesta partida.';
}

function updateThemeSelection() {
  if(byId('kit-status'))byId('kit-status').textContent='';
  const total = roomThemeOptions().length;
  game.querySelector('[data-all-themes]').textContent = selectedThemes.size === total
    ? 'Limpar seleção' : 'Selecionar todos';
  byId('theme-count').textContent = selectedThemes.size + ' de ' + total + ' selecionados';
  if (intruder) updateIntruderRoundLimit();
  if (timeline) updateTimelineRollover();
  if (state.players.length < minimumPlayers || !state.groupSetup.canStart) return;
  const chosen = selectedThemes.size > 0;
  game.querySelector('[data-action="start"]').disabled = !chosen;
  byId('lobby-status').textContent = chosen ? 'Tudo pronto para começar.' : 'Escolha pelo menos um tema.';
}
game.addEventListener('submit', async event => {
  event.preventDefault();
  if (event.target.id === 'theme-ballot-form') {
    const draft = themeBallotDraft;
    if (draft?.code === state.code && await send('theme-vote', { themes: [...draft.themes] }) && draft === themeBallotDraft) {
      themeBallotDraft = undefined;
    }
    return;
  }
  if (event.target.id === 'city-cupid-form') {
    const pair = new FormData(event.target);
    send('city-night-action', { target: pair.get('first'), other: pair.get('second') });
  }
  if (event.target.id === 'city-chat-form') send('city-talk', { text: byId('city-message').value });
  if (event.target.id === 'race-form') send('race-guess', { clue: byId('clue').value, stage: state.round.stage });
  if (event.target.id === 'truth-write-form') send('truth-write', { statements: truthStatements, truth: Number(truthIndex) });
  if (event.target.id === 'truth-question-form') send('truth-question', { clue: byId('clue').value });
  if (event.target.id === 'truth-reply-form') send('truth-reply', { clue: byId('clue').value, question: Number(byId('truth-question').value) });
  if (event.target.id === 'note-question-form') send('note-question', { question: byId('note-question').value });
  if (event.target.id === 'clue-form') send('clue', { clue: byId('clue').value, peerClue: byId('note-peer')?.value });
  if (event.target.id === 'word-form') {
    send(state.me === state.round.giver ? 'word-hint' : 'word-guess', { clue: byId('clue').value });
  }
  if (event.target.id === 'duel-bid-form') send('bid', { bid: byId('duel-count').valueAsNumber });
  if (event.target.id === 'duel-item-form') send('duel-item', { clue: byId('clue').value });
  if (event.target.id === 'spy-form') {
    send(state.phase === 'spy-clues' ? 'spy-clue' : 'spy-guess', { clue: byId('clue').value, wave: state.round.wave });
  }
  if (event.target.id === 'limit-form') send('limit-guess', { clue: byId('clue').value });
  if (event.target.id === 'top5-poll-form') send('top5-poll', { ballot: [...top5Ballot] });
  if (event.target.id === 'top5-guess-form') send('top5-guess', { clue: byId('clue').value });
  if (event.target.id === 'identity-form' && event.submitter) {
    send(event.submitter.dataset.command, { clue: byId('clue').value });
  }
});
game.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
  if ('bidStep' in button.dataset) {
    const field = byId('duel-count');
    if (button.dataset.bidStep === '1') field.stepUp();
    else field.stepDown();
    field.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }
  if ('timelineSafeLaps' in button.dataset) {
    setTimelineSettings(Number(button.dataset.timelineSafeLaps));
    byId('timeline-laps').focus({ preventScroll: true });
    return;
  }
  if ('timelineExtraThemes' in button.dataset) {
    const extras = JSON.parse(button.dataset.timelineExtraThemes);
    if (button.dataset.timelineCombinedLaps) {
      const pendingThemes = pendingThemeSelection;
      const pendingSettings = pendingTimelineSettings;
      const saved = await send('timeline-plan-setting', {
        themes: [...new Set([...selectedThemes, ...extras])],
        laps: Number(button.dataset.timelineCombinedLaps), reserve: timelineReserve,
      });
      if (saved) {
        if (pendingThemeSelection === pendingThemes) pendingThemeSelection = undefined;
        if (pendingTimelineSettings === pendingSettings) pendingTimelineSettings = undefined;
        render();
        byId('timeline-laps')?.focus({ preventScroll: true });
      }
      return;
    }
    for (const theme of extras) selectedThemes.add(theme);
    for (const input of game.querySelectorAll('[data-theme]')) input.checked = selectedThemes.has(input.value);
    updateThemeSelection();
    queueThemeSelection();
    byId('timeline-laps').focus({ preventScroll: true });
    return;
  }
  if ('noteSuggest' in button.dataset) {
    const suggestions = state.round.suggestions;
    const field = byId('note-question');
    let suggestion = suggestions[noteSuggestionIndex++ % suggestions.length];
    if (suggestions.length > 1 && suggestion.question === field.value) {
      suggestion = suggestions[noteSuggestionIndex++ % suggestions.length];
    }
    field.value = noteQuestionDraft = suggestion.question;
    void updateNoteQuestionWarning();
    byId('note-suggestion-status').textContent = 'Tema: ' + suggestion.theme + '. Você pode editar antes de enviar.';
    button.textContent = 'Sugerir outra pergunta';
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
    return;
  }
  if ('themeLeaders' in button.dataset) {
    const { counts } = state.themeLobby;
    const highest = Math.max(...Object.values(counts));
    if (highest > 0) {
      selectedThemes = new Set(roomThemeOptions().filter(theme => counts[theme] === highest));
      queueThemeSelection();
      render();
    }
    return;
  }
  if ('intruderCombination' in button.dataset || 'intruderShorter' in button.dataset) {
    const { intruderShorter, intruderRounds, intruderCombination } = button.dataset;
    const rounds = Number(intruderShorter ?? intruderRounds ?? matchLength);
    const chosen = intruderShorter !== undefined
      ? intruderShorterOption(rounds, state.hardRemaining)?.extra
      : intruderThemeCombinations(state.hardRemaining, selectedThemes, rounds, intruderReserveTarget,
        intruderRounds !== undefined)[Number(intruderCombination)];
    if (!chosen) return;
    matchLength = rounds;
    for (const theme of chosen) selectedThemes.add(theme);
    for (const input of game.querySelectorAll('[data-theme]')) input.checked = selectedThemes.has(input.value);
    updateThemeSelection();
    queueThemeSelection();
    byId('match-length').focus();
    return;
  }
  if (button.id === 'intruder-safe-rounds') {
    if (button.hidden || button.disabled) return;
    matchLength = Number(button.dataset.rounds);
    updateIntruderRoundLimit();
    byId('match-length').focus();
    return;
  }
  if (button.dataset.cityAction) {
    const action = button.dataset.cityAction;
    const payload = action === 'city-ready' ? { ready: button.getAttribute('aria-pressed') !== 'true' }
      : { target: button.dataset.cityTarget, potion: button.dataset.cityPotion };
    send(action, payload);
    return;
  }
  if (button.dataset.atlasAction) {
    const { atlasAction, atlasValue } = button.dataset;
    const [slot, card] = atlasValue.split(':').map(Number);
    const payload = {
      'atlas-starter': { card: slot }, 'atlas-recruit': { slot, card }, 'atlas-buy': { slot, card }, 'atlas-play': { card: slot }, 'atlas-trim': { card: slot },
      'atlas-lead': { card: slot }, 'atlas-evolve': { card: slot }, 'atlas-ready': { ready: atlasValue === 'true' },
      'atlas-move': { to: slot }, 'atlas-duel': { target: atlasValue }, 'atlas-relic-pass': { target: atlasValue },
    };
    send(atlasAction, payload[atlasAction]);
    return;
  }
  if (button.dataset.pairAction) {
    send(button.dataset.pairAction, { member: button.dataset.pairMember });
    return;
  }
  if ('copy' in button.dataset) {
    try {
      await navigator.clipboard.writeText(roomLink().href);
      button.textContent = 'Convite copiado!';
    } catch {
      const field = byId('invite-link');
      if (field) {
        field.hidden = false;
        field.value = roomLink().href;
        field.select();
      }
    }
  }
  if ('guessChoice' in button.dataset) {
    const input = byId('clue');
    input.value = button.dataset.guessChoice;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }
  if (button.dataset.archiveTabButton) {
    archiveTab = button.dataset.archiveTabButton;
    game.querySelector('.archive-hud').dataset.archiveTab = archiveTab;
    for (const tab of game.querySelectorAll('[data-archive-tab-button]')) tab.setAttribute('aria-pressed', tab === button);
    if (matchMedia('(min-width:781px)').matches) {
      const pane = game.querySelector('[data-archive-pane="' + archiveTab + '"]');
      pane.tabIndex = -1;
      pane.focus({preventScroll:true});
      pane.scrollIntoView({block:'nearest'});
    }
    if (state.practice) showPracticeHint();
    return;
  }
  if (button.dataset.action === 'archive-ready') {
    send('archive-ready', { ready: button.getAttribute('aria-pressed') !== 'true' });
    return;
  }
  if ('archiveRoom' in button.dataset) {
    selection = undefined;
    archiveTab = 'challenge';
    send('archive-move', { destination: Number(button.dataset.archiveRoom) });
    return;
  }
  if ('archiveChoice' in button.dataset) {
    selection = Number(button.dataset.archiveChoice);
    for (const choice of game.querySelectorAll('[data-archive-choice]')) choice.setAttribute('aria-pressed', choice === button);
    game.querySelector('[data-action="archive-claim"]').disabled = false;
  }
  if ('intruderChoice' in button.dataset) {
    selection = Number(button.dataset.intruderChoice);
    for (const choice of game.querySelectorAll('[data-intruder-choice]')) choice.setAttribute('aria-pressed', choice === button);
    const confirm = game.querySelector('[data-action="intruder-guess"], [data-action="intruder-explain"]');
    confirm.disabled = false;
    confirm.textContent = 'Confirmar opção ' + (selection + 1);
  }
  if ('timelineSlot' in button.dataset) {
    selection = Number(button.dataset.timelineSlot);
    for (const choice of game.querySelectorAll('[data-timeline-slot]')) choice.setAttribute('aria-pressed', choice === button);
    positionTimelineConfirm();
    game.querySelector('.timeline-confirm').scrollIntoView({ block: 'nearest' });
  }
  if ('number' in button.dataset) {
    selection = Number(button.dataset.number);
    for (const option of game.querySelectorAll('[data-number]')) {
      option.setAttribute('aria-pressed', option === button);
    }
    const confirm = game.querySelector(bluff ? '[data-action="vote"]' : '[data-action="guess"]');
    confirm.disabled = false;
    if (!bluff) confirm.textContent = 'Confirmar palpite · ' + selection;
  }
  if ('truthChoice' in button.dataset) {
    selection = Number(button.dataset.truthChoice);
    for (const option of game.querySelectorAll('[data-truth-choice]')) option.setAttribute('aria-pressed', option === button);
    game.querySelector('[data-action="truth-vote"]').disabled = false;
  }
  if (button.dataset.suspect) {
    selection = button.dataset.suspect;
    for (const option of game.querySelectorAll('[data-suspect]')) {
      option.setAttribute('aria-pressed', option === button);
    }
    game.querySelector('[data-action="spy-vote"]').disabled = false;
  }
  if ('suspect' in button.dataset || 'truthChoice' in button.dataset || (bluff && 'number' in button.dataset)) showVoteChoice();
  if ('saveKit' in button.dataset) {
    const status=byId('kit-status');
    if(!selectedThemes.size){status.textContent='Marque pelo menos um tema para salvar.';return;}
    try {
      localStorage.setItem(themeKitKey,JSON.stringify([...selectedThemes]));
      game.querySelector('[data-open-kit]').hidden=false;
      status.textContent='Seleção salva para este jogo neste navegador.';
    } catch { status.textContent='O navegador não permitiu salvar os temas.'; }
    return;
  }
  if ('openKit' in button.dataset) {
    const kit = savedThemeKit();
    if (!kit.length) return;
    selectedThemes = new Set(kit);
    for(const input of game.querySelectorAll('[data-theme]')) input.checked=selectedThemes.has(input.value);
    updateThemeSelection();
    queueThemeSelection();
    byId('kit-status').textContent='Seleção aplicada.';
    return;
  }
  if ('allThemes' in button.dataset) {
    const categories = roomThemeOptions();
    const selectAll = selectedThemes.size !== categories.length;
    selectedThemes = new Set(selectAll ? categories : []);
    for (const input of game.querySelectorAll('[data-theme]')) input.checked = selectAll;
    updateThemeSelection();
    queueThemeSelection();
  }
  if (button.dataset.answer) {
    if (listGame) send('duel-vote', { answer: button.dataset.answer });
    else send('answer', { answer: button.dataset.answer, questionNumber: state.round.questions.length });
  }
  if (button.dataset.action) send(button.dataset.action, {
    guess: selection, target: selection, total: matchLength, roundTime,
    noteRounds: button.dataset.action === 'start' && gameKey === 'nota-secreta' ? noteRounds : undefined,
    intruderDifficulty: intruder ? intruderDifficulty : undefined,
    categories: button.dataset.action === 'start' && state.themeLobby ? [...selectedThemes] : undefined,
    alibiCase: alibiGame ? alibiCase : undefined, alibiDifficulty: alibiGame ? alibiDifficulty : undefined,
    feiraRounds: feiraGame ? feiraLength : undefined,
    opsScene: gambGame ? gambScene : undefined, opsMinutes: gambGame ? gambMinutes : undefined,
    cityTalkTime: cityGame ? cityTalkTime : undefined,
    atlasDuration: atlasGame ? atlasDuration : undefined, atlasScenario: atlasGame ? atlasScenario : undefined,
    publicRoom: !state.publicRoom, rankingMode, cycles: top5Cycles,
    goal: raceGoal, assist, laps: timelineLapCount, reserve: timeline && button.dataset.action === 'start' ? timelineReserve : undefined,
    slot: timeline ? selection : undefined, stage: race ? state.round?.stage : undefined,
  });
});

async function poll() {
  if (!session || busy || polling || navigator.onLine === false || Date.now() < retryAt) return;
  const currentSession = session;
  const currentRevision = revision;
  polling = true;
  try {
    const next = await api('state');
    if (currentSession !== session || currentRevision !== revision) return;
    if (reconnecting && navigator.onLine !== false) {
      atlasTimeoutTurn = cityAdvancePhase = undefined;
      setReconnecting(false);
    }
    retryAt = 0;
    retryDelay = 1200;
    if (next) update(next);
  } catch (error) {
    if (currentSession !== session || currentRevision !== revision) return;
    if (error.status === 401 || error.status === 404) {
      salaForgetRoom(session);
      session = undefined;
      setReconnecting(false);
      retryAt = 0;
      retryDelay = 1200;
      session = state = undefined;
      salaLive.sync(null);
      if (atlasGame) {
        atlasClearEffects();
        atlasSyncRegion(null);
      }
      if (cityGame) {
        cityNarratorButton.hidden = false;
        citySyncNarration(null);
      }
      stopPracticeAudio();
      practicePanel.hidden = true;
      nightPanel.hidden = true;
      game.hidden = true;
      salaTurnNotice?.();
      if (salaScoreboardPanel) salaScoreboardPanel.panel.hidden = true;
      home.hidden = false;
      showError(error.message);
    } else {
      retryConnection();
    }
  } finally {
    polling = false;
  }
}

window.addEventListener('offline', () => {
  if (session) setReconnecting(true);
});
window.addEventListener('online', () => {
  if (reconnecting) setReconnecting(true);
  retryAt = 0;
  void poll();
});
window.addEventListener('pageshow', () => {
  retryAt = 0;
  void poll();
});

const token = hasInvite && salaRoomToken(invite);
if (token) {
  session = { code: invite, token };
  setReconnecting(true);
  void poll();
}
let hiddenCheck = 0;
setInterval(() => {
  if (document.hidden && state?.phase === 'lobby' && ++hiddenCheck % 8) return;
  poll();
}, 1200);
document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
if (forbidden || listGame) setInterval(refreshRoundClock, 250);

function matchClockNow() {
  return serverClock ? serverClock.time + performance.now() - serverClock.receivedAt : Date.now();
}

function refreshMatchOpening(allowRender = true) {
  const countdown = byId('match-opening-count');
  if (!countdown) return;
  const now = matchClockNow();
  const openingAt = state.openingAt;
  const second = Math.ceil((openingAt - now) / 1000);
  if (second > 5) {
    if (countdown.textContent !== 'Preparando a partida…') countdown.textContent = 'Preparando a partida…';
  } else if (second > 0) {
    showMatchResumeSecond(countdown, openingAt, now);
  } else if (allowRender) {
    render();
  }
}

setInterval(refreshMatchOpening, 200);

function showMatchResumeSecond(element, resumeAt, now) {
  if (!element) return;
  const second = Math.ceil((resumeAt - now) / 1000);
  const text = String(Math.max(1, second));
  if (element.textContent !== text) element.textContent = text;
  salaResumeTick?.(state, resumeAt, second);
}

function refreshArchiveCountdown(allowRender = true) {
  const countdown = byId('archive-resume-count');
  if (!countdown) return;
  const now = matchClockNow();
  if (state.archive.resumeAt <= now && allowRender) renderGame();
  else showMatchResumeSecond(countdown, state.archive.resumeAt, now);
}

if (archive) setInterval(refreshArchiveCountdown, 200);

function refreshAtlasClock() {
  const clock = byId('atlas-clock');
  if (!clock) return;
  const now = matchClockNow();
  const { pausedAt, resumeAt } = state.atlas;
  const until = Number(clock.dataset.until);
  const counting = resumeAt > now;
  const countdown = byId('atlas-resume-count');
  if (countdown && !counting) {
    renderGame();
    return;
  }
  showMatchResumeSecond(countdown, resumeAt, now);
  const seconds = Math.max(0, Math.ceil((until - (pausedAt ?? Math.max(now, resumeAt ?? now))) / 1000));
  clock.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  byId('atlas-timeout').hidden = pausedAt !== undefined || seconds > 0;
  const pause = game.querySelector('[data-atlas-action="atlas-pause"]');
  if (pause) pause.disabled = seconds === 0;
  if (pausedAt === undefined && !counting && !busy && !reconnecting && now >= until + 800 && state.me === state.host && atlasTimeoutTurn !== state.number) {
    atlasTimeoutTurn = state.number;
    send('atlas-timeout');
  }
}

if (atlasGame) setInterval(refreshAtlasClock, 200);

function refreshCityClock() {
  const clock = byId('city-clock');
  if (!clock) return;
  const now = matchClockNow();
  const until = Number(clock.dataset.until);
  const { pausedAt, resumeAt } = state.city;
  const counting = resumeAt > now;
  const blocked = pausedAt !== undefined || counting;
  const countdown = byId('city-resume-count');
  if (countdown && !counting) {
    renderGame();
    citySyncNarration(state, state);
    return;
  }
  showMatchResumeSecond(countdown, resumeAt, now);
  const seconds = Math.max(0, Math.ceil((until - (pausedAt ?? Math.max(now, resumeAt ?? now))) / 1000));
  clock.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  const host = state.me === state.host;
  const pause = game.querySelector('[data-city-action="city-pause"]');
  if (pause) pause.disabled = seconds === 0;
  byId('city-advance').hidden = blocked || (seconds > 0 && !(host && state.phase === 'city-discuss'));
  if (!blocked && host && !busy && !reconnecting && now >= until + 500 && cityAdvancePhase !== state.number) {
    cityAdvancePhase = state.number;
    send('city-advance');
  }
}

if (cityGame) setInterval(refreshCityClock, 200);

function refreshGambClock() {
  const clock = byId('gamb-clock');
  if (!clock) return;
  const now = matchClockNow();
  const { pausedAt, resumeAt, until } = state.ops;
  const counting = resumeAt > now;
  const countdown = byId('gamb-resume-count');
  if (countdown && !counting) {
    renderGame();
    return;
  }
  showMatchResumeSecond(countdown, resumeAt, now);
  const seconds = Math.max(0, Math.ceil((until - (pausedAt ?? Math.max(now, resumeAt ?? now))) / 1000));
  clock.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  clock.classList.toggle('gamb-warning', seconds <= 30);
  const pause = game.querySelector('[data-gamb-pause-action="ops-pause"]');
  if (pause) pause.disabled = seconds === 0;
}

if (gambGame) setInterval(refreshGambClock, 200);
