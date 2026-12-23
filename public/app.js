const byId = id => document.getElementById(id);
const home = byId('home');
const game = byId('game');
const errorBox = byId('error');
const invite = new URL(location.href).searchParams.get('sala')?.toUpperCase();
let mode = 'create';
let session;
let state;
let draft;
let selection;
let busy = false;
let polling = false;
let revision = 0;

function showError(message = '') {
  errorBox.textContent = message;
  errorBox.hidden = !message;
}

function setMode(next) {
  mode = next;
  const joining = next === 'join';
  byId('create-tab').setAttribute('aria-pressed', !joining);
  byId('join-tab').setAttribute('aria-pressed', joining);
  byId('entry-title').textContent = joining ? 'Entre na sala' : 'Monte sua sala';
  byId('entry-description').textContent = joining ? 'Use o código que seu amigo compartilhou.' : 'Crie uma sala e mande o link para seus amigos.';
  byId('entry-submit').textContent = joining ? 'Entrar na sala' : 'Criar sala';
  byId('code-field').hidden = !joining;
  byId('code').required = joining;
  showError();
}

byId('rules-button').onclick = () => byId('rules').showModal();
byId('create-tab').onclick = () => setMode('create');
byId('join-tab').onclick = () => setMode('join');
if (invite && /^[A-Z0-9]{6}$/.test(invite)) {
  byId('code').value = invite;
  setMode('join');
}

async function api(path, payload) {
  const headers = {};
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
    throw new Error('Conexão indisponível. Tentando reconectar…');
  }
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error);
    error.status = response.status;
    throw error;
  }
  return data;
}

function roomLink() {
  const url = new URL('/nota-secreta', location.href);
  url.searchParams.set('sala', session.code);
  return url;
}

byId('entry-form').onsubmit = async event => {
  event.preventDefault();
  if (busy) return;
  busy = true;
  byId('entry-submit').disabled = true;
  showError();
  try {
    const data = await api(mode, { name: byId('name').value, code: byId('code').value });
    session = { code: data.state.code, token: data.token };
    sessionStorage.setItem('nota-secreta:' + session.code, session.token);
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

function update(next) {
  if (JSON.stringify(next) === JSON.stringify(state)) return;
  if (state?.phase === 'clues' && next.phase === 'clues' && state.number === next.number) {
    const ownClue = snapshot => snapshot.round.clues.find(clue => clue.id === snapshot.me);
    if (ownClue(state)?.clue === ownClue(next)?.clue) {
      state = next;
      byId('clue-count').textContent = clueCount(next);
      return;
    }
  }
  if (!state || state.phase !== next.phase || state.number !== next.number) {
    selection = undefined;
    draft = undefined;
  }
  state = next;
  render();
}

function clueCount({ round, players }) {
  return `${round.clues.length} de ${players.length - 1} pistas enviadas`;
}

function render() {
  if (!state) return;
  const { code, phase, me, host, number, players, round } = state;
  const owner = me === host;
  const guessing = round?.guesser === me;
  const nameOf = id => escape(players.find(player => player.id === id).name);
  const roster = players.map(player => `<li><span>${escape(player.name)}${player.id === me ? ' (você)' : ''}${player.id === host ? ' · anfitrião' : ''}</span>${phase === 'lobby' ? '' : `<strong class="score">${player.score} pts</strong>`}</li>`).join('');
  let content;
  if (phase === 'lobby') {
    content = `<p class="eyebrow">Sala de espera</p><h2>Convide a galera</h2>
      <p class="muted">Compartilhe o link ou o código da sala.</p><div class="code">${code}</div>
      <div class="actions">
        <button class="secondary" data-copy>Copiar convite</button>
        ${owner ? `<button class="primary" data-action="start" ${players.length < 2 ? 'disabled' : ''}>Começar partida</button>` : ''}
      </div>
      <input id="invite-link" aria-label="Link de convite" readonly hidden>
      <p class="muted actions">${players.length < 2 ? 'Aguardando pelo menos mais uma pessoa.' : owner ? 'Tudo pronto para começar.' : 'O anfitrião inicia a partida.'}</p>`;
  } else if (phase === 'finished') {
    const best = Math.max(...players.map(player => player.score));
    const winners = players.filter(player => player.score === best).map(player => escape(player.name));
    content = `<p class="eyebrow">Placar final</p><h2>${winners.length === 1 ? 'Vitória de ' + winners[0] : 'Empate entre ' + winners.join(', ')}</h2>
      <p>${best} ${best === 1 ? 'ponto' : 'pontos'}</p>
      ${owner ? '<button class="primary" data-action="reset">Jogar de novo</button>' : '<p class="muted">O anfitrião pode abrir uma revanche.</p>'}`;
  } else {
    content = `<p class="eyebrow">Rodada ${number} de ${players.length}</p><h2>${escape(round.theme)}</h2>
      <p class="muted">${guessing ? 'Você adivinha nesta rodada.' : nameOf(round.guesser) + ' adivinha nesta rodada.'}</p>`;
    if (phase === 'clues') {
      const submitted = round.clues.some(clue => clue.id === me);
      content += guessing ? '<p>Aguarde o grupo enviar as pistas.</p>' : `<span class="note" aria-label="Nota secreta ${round.note}">${round.note}</span>
        <form id="clue-form">
          <label for="clue">${submitted ? 'Pista enviada. Você pode editar enquanto aguarda.' : 'Dê um exemplo que vale essa nota.'}</label>
          <input id="clue" maxlength="160" enterkeyhint="send" value="${escape(draft ?? round.clues.find(clue => clue.id === me)?.clue ?? '')}" required>
          <button class="primary">${submitted ? 'Atualizar pista' : 'Enviar pista'}</button>
        </form>`;
      content += `<p class="muted actions" id="clue-count" aria-live="polite">${clueCount(state)}</p>`;
    } else {
      content += `<ul class="list clues">${round.clues.map(({ id, clue }) => `<li><strong>${nameOf(id)}</strong>${escape(clue)}</li>`).join('')}</ul>`;
      if (phase === 'guess' && guessing) {
        content += `<div class="numbers" aria-label="Escolha seu palpite">${Array.from({ length: 11 }, (_, i) =>
          `<button class="secondary" data-number="${i}" aria-pressed="${selection === i}">${i}</button>`).join('')}</div>
          <div class="actions"><button class="primary" data-action="guess" ${selection === undefined ? 'disabled' : ''}>Confirmar palpite</button></div>`;
      } else if (phase === 'guess') {
        content += `<p class="actions">Nota secreta: <strong>${round.note}</strong></p><p class="muted">Aguardando o palpite.</p>`;
      } else {
        content += `<div class="result"><div><span class="note">${round.note}</span>Nota secreta</div>
          <div><span class="note">${round.guess}</span>Palpite</div><div><span class="note">+${round.points}</span>Pontos</div></div>
          ${owner ? `<button class="primary" data-action="next">${number === players.length ? 'Ver resultado final' : 'Próxima rodada'}</button>` : '<p class="muted">Aguardando o anfitrião avançar.</p>'}`;
      }
    }
  }
  const focusedClue = document.activeElement === byId('clue') && byId('clue');
  const cursor = focusedClue && [focusedClue.selectionStart, focusedClue.selectionEnd];
  home.hidden = true;
  game.hidden = false;
  game.innerHTML = `<section class="panel">${content}</section><aside class="panel"><h2>${phase === 'lobby' ? 'Jogadores' : 'Placar'}</h2><ul class="list">${roster}</ul></aside>`;
  if (cursor && byId('clue')) {
    byId('clue').focus();
    byId('clue').setSelectionRange(...cursor);
  }
}

async function send(action, extra = {}) {
  if (busy) return;
  busy = true;
  revision++;
  showError();
  try {
    update(await api('action', { action, number: state.number, ...extra }));
  } catch (error) {
    showError(error.message);
  } finally {
    busy = false;
  }
}

game.addEventListener('input', event => {
  if (event.target.id === 'clue') draft = event.target.value;
});
game.addEventListener('submit', event => {
  event.preventDefault();
  if (event.target.id === 'clue-form') send('clue', { clue: byId('clue').value });
});
game.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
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
  if ('number' in button.dataset) {
    selection = Number(button.dataset.number);
    for (const option of game.querySelectorAll('[data-number]')) {
      option.setAttribute('aria-pressed', option === button);
    }
    game.querySelector('[data-action="guess"]').disabled = false;
  }
  if (button.dataset.action) send(button.dataset.action, { guess: selection });
});

async function poll() {
  if (!session || busy || polling) return;
  const currentRevision = revision;
  polling = true;
  try {
    const next = await api('state');
    if (currentRevision !== revision) return;
    update(next);
    if (errorBox.textContent.startsWith('Conexão indisponível')) showError();
  } catch (error) {
    if (currentRevision !== revision) return;
    if (error.status === 401 || error.status === 404) {
      sessionStorage.removeItem('nota-secreta:' + session.code);
      session = state = undefined;
      game.hidden = true;
      home.hidden = false;
    }
    showError(error.message);
  } finally {
    polling = false;
  }
}

const token = invite && sessionStorage.getItem('nota-secreta:' + invite);
if (token) {
  session = { code: invite, token };
  poll();
}
setInterval(poll, 1200);
