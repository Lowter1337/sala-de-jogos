let gambDraft = { key: '', sequence: [], code: '', route: null, message: '' };

function gambHud(state, escape, now) {
  const { ops, me, host, players, phase, number } = state;
  // A penalidade altera o relógio, mas não descarta um rascunho da etapa.
  const stableKey = [state.code, state.night?.revision, number].join(':');
  if (gambDraft.key !== stableKey) gambDraft = { key: stableKey, sequence: [], code: '', route: null, message: '' };
  const name = id => escape(players.find(member => member.id === id)?.name ?? 'Jogador');
  const finished = phase === 'finished';
  const paused = ops.pausedAt !== undefined;
  const counting = ops.resumeAt > now;
  const blocked = paused || counting;
  const ready = new Set(ops.ready ?? []);
  const canManagePause = !finished && me === host && !state.practice;
  const operating = !blocked && me === ops.operator;
  const elapsed = ops.success ? 'A equipe cumpriu as três etapas.' : 'O tempo acabou com ' + ops.progress + ' de ' + ops.total + ' etapas concluídas.';
  const header = `<section class="gamb-hero">
    <div><p class="eyebrow">${escape(ops.place)} · Sala ${state.code}</p>
      <h1 role="status">${finished ? ops.success ? 'Missão cumprida' : 'Missão encerrada' : escape(ops.name)}</h1>
      <p>${finished ? elapsed : escape(ops.objective)}</p></div>
    ${finished ? '' : `<div class="gamb-phase-controls">
      <div class="gamb-time"><span>Tempo restante</span><strong id="gamb-clock"></strong></div>
      ${paused ? `<button class="secondary gamb-ready" type="button" data-gamb-pause-action="ops-ready" aria-pressed="${ready.has(me)}">Estou pronto</button>` : ''}
      ${canManagePause && !counting ? (paused
        ? '<button class="primary" type="button" data-gamb-pause-action="ops-resume">Retomar missão</button>'
        : '<button class="secondary" type="button" data-gamb-pause-action="ops-pause">Pausar missão</button>') : ''}
    </div>`}
    <ol class="gamb-progress" aria-label="Etapas da missão">${['Sequência', 'Disco', 'Destino'].map((title, index) =>
      `<li data-state="${index < ops.progress ? 'done' : index === ops.progress && !finished ? 'current' : 'pending'}">${index + 1}. ${title}</li>`).join('')}</ol>
  </section>`;
  const evidence = `<section class="gamb-panel gamb-evidence"><p class="eyebrow">Só você vê · ${escape(ops.role)}</p>
    <h2>Suas pistas</h2><ul>${ops.clues.map((clue, index) => `<li><p>${escape(clue)}</p>
      <button type="button" class="text-button" data-gamb-share="${index}" ${blocked ? 'disabled' : ''}>Compartilhar no chat</button></li>`).join('')}</ul></section>`;
  const sorted = gambDraft.sequence;
  let puzzle;
  if (ops.kind === 'sequence') puzzle = `<div class="gamb-choices">${ops.tiles.map((tile, index) => {
    const position = sorted.indexOf(tile);
    return `<button type="button" class="secondary" data-gamb-tile="${index}" aria-pressed="${position !== -1}" ${operating ? '' : 'disabled'}>
      ${position === -1 ? '' : (position + 1) + ' · '}${escape(tile)}</button>`;
  }).join('')}</div><p id="gamb-selection" role="status"></p>
    ${operating ? '<button type="button" class="secondary" data-gamb-undo>Desfazer último</button>' : ''}`;
  if (ops.kind === 'dial') puzzle = operating ? `<label for="gamb-code">Código de três dígitos</label>
    <input id="gamb-code" type="text" inputmode="numeric" pattern="[0-9]{3}" maxlength="3" value="${escape(gambDraft.code)}" required autocomplete="off">` : '';
  if (ops.kind === 'route') puzzle = `<div class="gamb-routes">${ops.options.map((attributes, index) => `
    <button type="button" class="secondary" data-gamb-route="${index}" aria-pressed="${gambDraft.route === index}" ${operating ? '' : 'disabled'}>
      <strong>Destino ${index + 1}</strong>
      ${attributes.map((attribute, slot) => `<small>${escape(ops.headers[slot])} · ${escape(attribute)}</small>`).join('')}
    </button>`).join('')}</div>`;
  const controls = `<section class="gamb-panel gamb-console"><p class="eyebrow">Etapa ${number} de ${ops.total} · Painel de ${name(ops.operator)}</p>
    <h2>${escape(ops.title)}</h2><p>${escape(ops.briefing)}</p>
    ${operating ? `<form id="gamb-action">${puzzle}
      <button class="primary" type="submit" id="gamb-confirm">Confirmar tentativa</button></form>`
      : puzzle + (blocked ? '' : '<p class="muted">Ajude quem está no painel a escolher a resposta.</p>')}
    ${ops.log.at(-1)?.step === number && !ops.log.at(-1)?.correct ? '<p class="gamb-warning" role="status">Tentativa incorreta. A equipe perdeu 30 segundos.</p>' : ''}
    <p id="word-feedback" class="error" role="status" hidden></p></section>`;
  const chat = `<section class="gamb-panel gamb-chat"><h2>Rádio da equipe</h2>
    <div class="gamb-messages" id="gamb-messages" role="log" aria-label="Mensagens da equipe">${ops.chat.map(line =>
      `<p><strong>${name(line.player)}</strong> <small>Etapa ${line.step}</small><br>${escape(line.text)}</p>`).join('')
      || '<p>Compartilhem o que apareceu nas fichas privadas.</p>'}</div>
    ${finished ? '' : `<form id="gamb-chat-form"><label for="gamb-chat-input">Sua mensagem</label>
      <input id="gamb-chat-input" maxlength="180" value="${escape(gambDraft.message)}" autocomplete="off" required>
      <button class="secondary" ${blocked ? 'disabled' : ''}>Enviar</button></form>`}</section>`;
  const result = `<section class="gamb-panel"><h2>Relatório da missão</h2><p>${ops.attempts} ${ops.attempts === 1 ? 'tentativa' : 'tentativas'} · ${ops.progress}/${ops.total} etapas concluídas.</p>
    ${me === host && !state.practice && !state.night ? '<button class="primary" data-action="reset">Preparar outra missão</button>' : ''}</section>`;
  return `<div class="gamb-hud" data-gamb-palette="${escape(ops.palette)}">${header}
    ${paused ? `<section class="gamb-panel gamb-pause-panel" aria-label="Jogadores prontos">
      <strong role="status">Missão pausada · ${ready.size} de ${players.length} prontos</strong>
      <ul>${players.map(player => `<li>${name(player.id)} <strong data-ready="${ready.has(player.id)}">${ready.has(player.id) ? 'Pronto' : 'Aguardando'}</strong></li>`).join('')}</ul>
    </section>` : ''}
    ${counting ? '<p class="gamb-panel gamb-pause-panel" role="status">A missão continua em <strong id="gamb-resume-count"></strong> s.</p>' : ''}
    <div class="gamb-grid">${finished ? result : evidence + controls}${chat}</div></div>`;
}

function gambMount(container, state, send) {
  for (const button of container.querySelectorAll('[data-gamb-pause-action]')) button.onclick = () => {
    const action = button.dataset.gambPauseAction;
    send(action, action === 'ops-ready' ? { ready: button.getAttribute('aria-pressed') !== 'true' } : {});
  };
  const tiles = [...container.querySelectorAll('[data-gamb-tile]')];
  const routes = [...container.querySelectorAll('[data-gamb-route]')];
  const confirm = container.querySelector('#gamb-confirm');
  const code = container.querySelector('#gamb-code');
  const chat = container.querySelector('#gamb-chat-input');
  const undo = container.querySelector('[data-gamb-undo]');
  if (undo) undo.onclick = () => {
    gambDraft.sequence.pop();
    sync();
    if (undo.disabled) tiles[0]?.focus({ preventScroll:true });
  };
  function sync() {
    if (undo) undo.disabled = !gambDraft.sequence.length;
    for (const button of tiles) {
      const tile = state.ops.tiles[Number(button.dataset.gambTile)];
      const position = gambDraft.sequence.indexOf(tile);
      button.setAttribute('aria-pressed', position !== -1);
      if (undo) button.disabled = position < 0 && gambDraft.sequence.length >= 3;
      button.textContent = position === -1 ? tile : position + 1 + ' · ' + tile;
    }
    const label = container.querySelector('#gamb-selection');
    if (label) label.textContent = gambDraft.sequence.length + ' de 3 · ' +
      (gambDraft.sequence.join(' → ') || 'Escolha os controles na ordem.');
    for (const button of routes) button.setAttribute('aria-pressed', Number(button.dataset.gambRoute) === gambDraft.route);
    if (confirm) confirm.disabled = state.ops.kind === 'sequence' ? gambDraft.sequence.length !== 3
      : state.ops.kind === 'dial' ? !/^\d{3}$/.test(gambDraft.code) : gambDraft.route === null;
  }
  for (const button of tiles) button.onclick = () => {
    const tile = state.ops.tiles[Number(button.dataset.gambTile)];
    if (gambDraft.sequence.includes(tile)) gambDraft.sequence = gambDraft.sequence.filter(item => item !== tile);
    else if (gambDraft.sequence.length < 3) gambDraft.sequence.push(tile);
    sync();
  };
  for (const button of routes) button.onclick = () => {
    gambDraft.route = Number(button.dataset.gambRoute);
    sync();
  };
  if (code) code.oninput = () => {
    code.value = gambDraft.code = code.value.replace(/\D/g, '').slice(0, 3);
    sync();
  };
  if (chat) chat.oninput = () => { gambDraft.message = chat.value; };
  for (const button of container.querySelectorAll('[data-gamb-share]')) button.onclick = () =>
    send('ops-talk', { text: state.ops.clues[Number(button.dataset.gambShare)] });
  const chatForm = container.querySelector('#gamb-chat-form');
  if (chatForm) chatForm.onsubmit = event => {
    event.preventDefault();
    if (!chatForm.querySelector('button').disabled) send('ops-talk', { text: chat.value });
  };
  const form = container.querySelector('#gamb-action');
  if (form) form.onsubmit = event => {
    event.preventDefault();
    const value = state.ops.kind === 'sequence' ? gambDraft.sequence
      : state.ops.kind === 'dial' ? gambDraft.code : gambDraft.route;
    send('ops-submit', { value });
  };
  sync();
}

function gambSettings({ scenes, times }) {
  return `<div class="room-settings">
    <div><label for="gamb-scene">Cenário da missão</label><select id="gamb-scene">${scenes.map(scene =>
      `<option value="${scene.id}" ${scene.id === gambScene ? 'selected' : ''}>${scene.name} · ${scene.place}</option>`).join('')}</select></div>
    <div><label for="gamb-minutes">Tempo da equipe</label><select id="gamb-minutes">${times.map(time =>
      `<option value="${time}" ${time === gambMinutes ? 'selected' : ''}>${time} minutos</option>`).join('')}</select></div>
    <p id="gamb-brief">${scenes.find(scene => scene.id === gambScene).objective}</p></div>`;
}
