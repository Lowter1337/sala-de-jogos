function cityRoleSettings(city, owner, escape) {
  return `<fieldset class="city-role-settings"><legend>Papéis opcionais</legend>
    ${city.optionalRoles.map(role => `<label><input type="checkbox" data-city-role="${role.id}" ${city.extras.includes(role.id) ? 'checked' : ''} ${owner ? '' : 'disabled'}>
      <span><strong>${escape(role.name)}</strong><small>${escape(role.text)}</small></span></label>`).join('')}
  </fieldset>`;
}

function citySky(state) {
  if (!state) return undefined;
  return state.phase === 'city-night' ? 'night' : 'day';
}

function cityHud(state, escape, message, now) {
  const { city, phase, players, me, host, code } = state;
  const { role, alive, log, targets, chosen } = city;
  const active = alive.includes(me);
  const nameOf = id => escape(players.find(player => player.id === id)?.name ?? 'Jogador');
  const practice = state.practice?.cityCycles;
  const paused = city.pausedAt !== undefined;
  const counting = city.resumeAt > now;
  const blocked = paused || counting;
  const ready = new Set(city.ready ?? []);
  const canManagePause = me === host && phase !== 'finished' && !state.practice;
  const hostCanAdvance = me === host && phase === 'city-discuss';
  const practiceAdvance = practice && (
    phase === 'city-night' && (city.nightRole === 'opening' || chosen || city.roleId === 'witch') ||
    phase === 'city-vote' && !active
  );
  const advanceText = hostCanAdvance ? 'Abrir votação'
    : !practice ? 'Avançar fase'
    : phase === 'city-vote' ? 'Apurar votos'
    : city.nightRole === 'opening' ? 'Começar a noite'
    : chosen ? 'Avançar para o amanhecer' : 'Passar sem usar poção';
  const heading = {
    'city-night': 'A cidade dorme',
    'city-discuss': 'A cidade acorda',
    'city-vote': 'Hora de votar',
    finished: practice && !city.winner ? 'Treino concluído' : city.winner === 'jester' ? 'O Bobo da Corte venceu' : city.winner === 'mafia' ? 'A máfia venceu' : 'A cidade venceu',
  }[phase];
  const latest = log[0];
  const nightCall = { opening: 'A cidade dorme. Aguardem a primeira chamada.', mafia: 'A máfia acorda.',
    doctor: 'O médico acorda.', detective: 'O detetive acorda.', cupid: 'O Cupido acorda.', witch: 'A bruxa acorda.' }[city.nightRole];
  const death = event => event.eliminated ? [event.eliminated, ...(event.also ?? [])].map(id =>
    nameOf(id) + ' saiu da partida. Papel: ' + escape(city.roster[id]) + '.').join(' ') :
    event.kind === 'night' ? 'Ninguém saiu durante a noite.' : 'A votação não eliminou ninguém.';
  const button = (label, action, target = '', potion = '') =>
    `<button class="secondary city-action" type="button" data-city-action="${action}" data-city-target="${target}" data-city-potion="${potion}">${label}</button>`;
  const choiceButtons = action => `<div class="city-choices">${targets.map(id => button(nameOf(id), action, id)).join('')}</div>`;
  const options = () => `<option value="">Selecione</option>${targets.map(id => `<option value="${id}">${nameOf(id)}</option>`).join('')}`;
  function nightAction() {
    if (!active || !targets.length) return '<p>Aguarde a próxima fase.</p>';
    if (chosen) return '<p>Sua ação está registrada. Aguarde a próxima chamada.</p>';
    if (city.roleId === 'cupid') return `<form id="city-cupid-form"><p>Escolha duas pessoas para unir em segredo.</p>
      <label for="city-cupid-first">Primeira pessoa</label><select id="city-cupid-first" name="first" required>${options()}</select>
      <label for="city-cupid-second">Segunda pessoa</label><select id="city-cupid-second" name="second" required>${options()}</select>
      <button class="primary">Confirmar vínculo</button></form>`;
    if (city.roleId === 'witch') {
      const { save, poison, victim } = city.witch;
      return `<p>Você pode usar até uma poção nesta noite ou aguardar.</p>
        ${victim ? button('Salvar ' + nameOf(victim), 'city-night-action', victim, 'save') : save ? '<p>Ninguém precisa da poção de cura nesta noite.</p>' : '<p>Poção de cura já usada.</p>'}
        ${poison ? `<p>Alvo da poção de veneno</p><div class="city-choices">${targets.filter(id => id !== me).map(id =>
          button(nameOf(id), 'city-night-action', id, 'poison')).join('')}</div>` : '<p>Poção de veneno já usada.</p>'}`;
    }
    const prompts = { mafia: 'Escolha um alvo.', doctor: 'Quem você vai proteger?', detective: 'Quem você quer investigar?' };
    return `<p>${prompts[city.roleId]}</p>${choiceButtons('city-night-action')}`;
  }
  const chatLines = lines => lines.map(line =>
    `<p><strong>${nameOf(line.id)}</strong> ${escape(line.text)}</p>`).join('');
  const today = city.chat.filter(line => line.day === city.day);
  const previousDays = practice ? [...new Set(city.chat.filter(line => line.day < city.day).map(line => line.day))] : [];
  return `<div class="city-hud" data-city-phase="${phase}" data-city-sky="${citySky(state)}">
    <div class="city-hero">
      <div><p class="eyebrow">Cidade Dorme · Sala ${escape(code)}</p><h1>${heading}</h1>
        <p>${phase === 'finished' ? 'Confira os papéis revelados na lista de jogadores.' : practice ? 'Ciclo ' + city.day + ' de ' + practice + ' · Avance no seu ritmo' : `Rodada ${city.day} · <span id="city-clock" data-until="${city.until}"></span>`}</p></div>
      <div class="city-phase-controls">
      ${paused ? `<button class="secondary city-action city-ready" type="button" data-city-action="city-ready" aria-pressed="${ready.has(me)}">Estou pronto</button>` : ''}
      ${canManagePause && !counting ? (paused
        ? '<button class="primary city-action" type="button" data-city-action="city-resume">Retomar partida</button>'
        : button('Pausar partida', 'city-pause')) : ''}
      ${phase === 'finished' && me === host && !practice ? button('Voltar à sala', 'reset') : ''}
      ${phase !== 'finished' ? `<button class="secondary city-action" type="button" data-city-action="city-advance" id="city-advance" ${!blocked && (hostCanAdvance || practiceAdvance) ? '' : 'hidden'}>${advanceText}</button>` : ''}
      </div>
    </div>
    ${paused ? `<section class="city-panel city-pause-panel" aria-label="Jogadores prontos">
      <strong role="status">Partida pausada · ${ready.size} de ${players.length} prontos</strong>
      <ul>${players.map(player => `<li>${nameOf(player.id)} <strong data-ready="${ready.has(player.id)}">${ready.has(player.id) ? 'Pronto' : 'Aguardando'}</strong></li>`).join('')}</ul>
    </section>` : ''}
    ${counting ? '<p class="city-panel city-pause-panel" role="status">A fase continua em <strong id="city-resume-count"></strong> s.</p>' : ''}
    <div class="city-grid">
      <section class="city-panel">
        ${latest ? `<p class="city-outcome">${death(latest)}</p>` : ''}
        ${!active && phase !== 'finished' ? '<p class="city-outcome">Você saiu da partida. Acompanhe como espectador.</p>' : ''}
        ${phase === 'city-night' ? `<h2>${nightCall ?? 'Ações da noite'}</h2>${blocked ? '' : nightAction()}` : ''}
        ${phase === 'city-discuss' ? `<h2>Discussão</h2><p>${practice ? 'Compare as versões. Para confrontar um bot, escreva o nome dele e diga de quem você suspeita.' : 'Compartilhem suspeitas. Os votos abrem ao final da discussão.'}</p>
          <div class="city-chat" id="city-chat" role="log" aria-label="Discussão da cidade">${chatLines(today) || '<p>Ainda não há mensagens nesta rodada.</p>'}</div>
          ${active ? `<form id="city-chat-form"><label for="city-message">Sua mensagem</label><div><input id="city-message" maxlength="180" required value="${escape(message ?? '')}" autocomplete="off"><button class="primary" ${blocked ? 'disabled' : ''}>Enviar</button></div></form>` : ''}` : ''}
        ${phase === 'city-vote' ? `<h2>Votação secreta</h2>
          ${active && !chosen && !blocked ? `<p>Vote em quem deve sair ou se abstenha.</p>${choiceButtons('city-vote')}${button('Abster-se', 'city-vote', 'abstain')}` :
          `<p>${chosen ? 'Seu voto foi registrado.' : blocked ? 'Os votos serão liberados na retomada.' : 'Aguarde o resultado da votação.'}</p>`}` : ''}
        ${phase === 'finished' ? '<h2>Partida encerrada</h2>' : ''}
        ${practice && phase !== 'city-discuss' && today.length ? `<details class="city-history"><summary>Discussão do ciclo ${city.day}</summary>
          <div class="city-chat">${chatLines(today)}</div></details>` : ''}
        ${previousDays.map(day => `<details class="city-history"><summary>Discussão do ciclo ${day}</summary>
          <div class="city-chat">${chatLines(city.chat.filter(line => line.day === day))}</div></details>`).join('')}
        ${log.length ? `<details class="city-history"><summary>Histórico da partida</summary><ul>${log.map(event =>
          `<li><strong>${event.kind === 'night' ? 'Noite' : 'Votação'} ${event.day}</strong><p>${death(event)}</p>
            ${event.tally ? `<small>${Object.entries(event.tally).map(([id, total]) => (id === 'abstain' ? 'Abstenções' : nameOf(id)) + ' · ' + total).join(' / ') || 'Nenhum voto.'}</small>` : ''}</li>`).join('')}</ul></details>` : ''}
      </section>
      <aside>
        <section class="city-panel city-role" data-team="${role.team}">
          <p class="eyebrow">Sua carta secreta</p>
          <div class="city-role-card">
            <img src="/midia/cidade/papeis/${escape(city.roleId)}.jpg" alt="" width="480" height="360" decoding="async">
            <h2>${escape(role.name)}</h2>
          </div>
          <p>${escape(role.text)}</p>
          ${city.partner ? `<p>Seu vínculo secreto é com <strong>${nameOf(city.partner)}</strong>.</p>` : ''}
          ${city.mafia.length > 1 ? `<p>Aliados: ${city.mafia.filter(id => id !== me).map(nameOf).join(', ')}.</p>` : ''}
          ${city.reports.length ? `<h3>Investigações</h3><ul>${city.reports.map(report =>
            `<li>Noite ${report.day} · ${nameOf(report.target)} ${report.mafia ? 'é da máfia' : 'é da cidade'}.</li>`).join('')}</ul>` : ''}
        </section>
        <section class="city-panel"><h2>Jogadores</h2><ul class="city-roster">${players.map(player =>
          `<li><strong>${nameOf(player.id)}${player.id === me ? ' (você)' : ''}</strong><span>${city.roster[player.id] ? escape(city.roster[player.id]) + ' · ' : ''}${alive.includes(player.id) ? 'Na partida' : 'Espectador'}</span></li>`).join('')}</ul></section>
      </aside>
    </div>
  </div>`;
}

const cityNarratorButton = document.getElementById('city-narrator');
const cityNarrationBuffers = new Map();
const cityNarrationCues = {
  opening: 'noite', cupid: 'cupido', mafia: 'mafia', doctor: 'medico', detective: 'detetive', witch: 'bruxa', 'city-discuss': 'amanhecer', 'city-vote': 'votacao',
};
let cityAudio;
let cityNarration;
let cityNarrationPhase;
let cityNarrationCue;
let cityNarrationVersion = 0;
let cityNarrationEnabled = true;
let citySkyLayer;

function cityMountSkyTransition(container) {
  if (citySkyLayer) container.querySelector('.city-hero')?.prepend(citySkyLayer);
}

function cityPrepareSkyTransition(from, to) {
  if (citySkyLayer) { citySkyLayer.remove(); citySkyLayer = undefined; }
  const hero = document.querySelector('.city-hero');
  if (!from || !hero || from === to || matchMedia('(prefers-reduced-motion: reduce)').matches || !hero.animate) return;
  const layer = document.createElement('div');
  layer.className = 'city-sky-transition';
  layer.dataset.citySky = from;
  layer.setAttribute('aria-hidden', 'true');
  citySkyLayer = layer;
  hero.prepend(layer);
  let running = false;
  const begin = () => {
    if (running || citySkyLayer !== layer) return;
    running = true;
    const animation = layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1350, easing: 'ease-in-out', fill: 'forwards' });
    const remove = () => {
      if (citySkyLayer === layer) citySkyLayer = undefined;
      layer.remove();
    };
    animation.finished.then(remove, remove);
  };
  setTimeout(begin, 400);
  return begin;
}

function cityStopNarration() {
  cityNarrationVersion++;
  cityNarration?.stop();
  cityNarration = undefined;
}

function cityLoadNarration(cue) {
  if (!cityNarrationBuffers.has(cue)) {
    cityNarrationBuffers.set(cue, fetch('/midia/cidade/narracao/' + cue + '.mp3').then(response => {
      if (!response.ok) throw new Error('Narração indisponível.');
      return response.arrayBuffer();
    }).then(data => cityAudio.decodeAudioData(data)).catch(error => {
      cityNarrationBuffers.delete(cue);
      throw error;
    }));
  }
  return cityNarrationBuffers.get(cue);
}

async function cityPlayNarration(beginTransition) {
  if (!cityAudio || !cityNarrationEnabled || !cityNarrationCue) { beginTransition?.(); return; }
  const version = cityNarrationVersion;
  try {
    const buffer = await cityLoadNarration(cityNarrationCue);
    if (version !== cityNarrationVersion) return;
    const source = cityAudio.createBufferSource();
    source.buffer = buffer;
    source.connect(cityAudio.destination);
    source.onended = () => { if (cityNarration === source) cityNarration = undefined; };
    source.start();
    cityNarration = source;
    beginTransition?.();
  } catch { beginTransition?.(); }
}

function citySyncNarration(state, previous) {
  const phase = state && state.phase !== 'lobby' ? state.code + ':' + state.number : undefined;
  if (state?.openingAt > matchClockNow() || state?.city?.pausedAt !== undefined || state?.city?.resumeAt > matchClockNow()) {
    cityNarrationCue = undefined;
    cityStopNarration();
    return;
  }
  if (phase === cityNarrationPhase) return;
  cityNarrationPhase = phase;
  cityNarrationCue = cityNarrationCues[state?.phase === 'city-night' ? state.city.nightRole : state?.phase];
  cityStopNarration();
  const from = citySky(previous);
  const to = citySky(state);
  const transition = state?.phase === 'lobby' || !state ? cityPrepareSkyTransition(undefined, to) :
    from !== to && state.phase !== 'finished' ? cityPrepareSkyTransition(from, to) : undefined;
  if (salaTurnSpeechSnapshot === state && state?.phase === 'city-vote') transition?.();
  else cityPlayNarration(transition);
}

function cityUnlockNarration() {
  if (!cityNarrationEnabled || cityNarratorButton.hidden) return;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  if (!cityAudio) {
    cityAudio = new Context();
    for (const cue of Object.values(cityNarrationCues)) cityLoadNarration(cue).catch(() => {});
    cityPlayNarration();
  }
  if (cityAudio.state === 'suspended') cityAudio.resume().catch(() => {});
}

if (cityNarratorButton) {
  try { cityNarrationEnabled = localStorage.getItem('cidade:narracao') !== 'off'; } catch { /* Optional persistence. */ }
  const updateButton = () => {
    cityNarratorButton.setAttribute('aria-pressed', cityNarrationEnabled);
    cityNarratorButton.textContent = cityNarrationEnabled ? 'Narração ligada' : 'Narração desligada';
  };
  updateButton();
  cityNarratorButton.addEventListener('click', () => {
    cityNarrationEnabled = !cityNarrationEnabled;
    updateButton();
    try { localStorage.setItem('cidade:narracao', cityNarrationEnabled ? 'on' : 'off'); } catch { /* Optional persistence. */ }
    if (cityNarrationEnabled) {
      if (cityAudio) cityPlayNarration();
      cityUnlockNarration();
    } else cityStopNarration();
  });
  for (const event of ['pointerdown', 'keydown']) document.addEventListener(event, cityUnlockNarration, { passive: true });
}
