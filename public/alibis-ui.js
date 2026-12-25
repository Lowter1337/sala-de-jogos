let alibiDraft = {};
let alibiDraftKey;

function alibiHud(state, escape) {
  const { alibi, phase, players, me, host, code } = state;
  const key = [code, state.night?.revision, alibi.title].join(':');
  if (alibiDraftKey !== key) { alibiDraft = {}; alibiDraftKey = key; }
  const name = id => escape(players.find(player => player.id === id)?.name ?? 'Jogador');
  const done = phase === 'finished';
  const room = alibi.rooms[alibi.position];
  const neighbors = room.links;
  const solve = alibi.solution;
  const header = `<section class="alibi-hero"><div><p class="eyebrow">${escape(alibi.place)} · Sala ${code}</p>
    <h1>${escape(alibi.title)}</h1><p>${escape(alibi.brief)}</p></div>
    <div class="alibi-badge">Equipe ${alibi.team + 1}</div></section>`;
  const dossier = `<section class="alibi-panel"><h2>Depoimentos</h2><div class="alibi-suspects">
    ${alibi.suspects.map(([suspect, statement]) =>
      `<article><strong>${escape(suspect)}</strong><blockquote>${escape(statement)}</blockquote></article>`).join('')}</div></section>`;
  const board = `<section class="alibi-panel"><h2>Mapa de investigação</h2>
    <p>A equipe está em <strong>${escape(room.name)}</strong>. Selecione um local vizinho para procurar pistas.</p>
    <div class="alibi-map">${alibi.rooms.map(({ name, links }, index) => {
      const visited = alibi.clues.some(clue => clue.id === index);
      return `<button type="button" class="secondary" data-alibi-move="${index}" data-alibi-here="${index === alibi.position}"
        ${neighbors.includes(index) ? '' : 'disabled'}><strong>${escape(name)}</strong>
        <small>${index === alibi.position ? 'Vocês estão aqui' : visited ? 'Pista coletada' : 'A investigar'}</small>
        <small>Vizinhos · ${links.map(id => escape(alibi.rooms[id].name)).join(', ')}</small></button>`;
    }).join('')}</div></section>`;
  const clues = `<section class="alibi-panel"><h2>${done ? 'Todas as pistas' : 'Pistas da sua equipe'}</h2>
    <div class="alibi-evidence">${alibi.clues.map(clue => `<article data-alibi-evidence="${clue.id}">
      <small>${escape(clue.room)}</small><h3>${escape(clue.title)}</h3><p>${escape(clue.text)}</p></article>`).join('')}</div></section>`;
  const allowed = alibi.clues.length >= 3 && alibi.attempts < alibi.limit;
  const verdict = `<section class="alibi-panel alibi-verdict"><h2>Apresentar veredito</h2>
    <p>${alibi.limit - alibi.attempts} de ${alibi.limit} tentativas restantes.
    ${alibi.attempts ? 'A última combinação não resolveu o caso.' : 'Escolha a pessoa e a evidência que contradiz o depoimento.'}</p>
    ${!allowed ? '<p class="muted">' + (alibi.attempts >= alibi.limit ? 'Sua equipe esgotou as tentativas.' : 'Coletem pelo menos três pistas para apresentar o veredito.') + '</p>' : ''}
    <form id="alibi-verdict-form"><label for="alibi-suspect">Suspeito</label><select id="alibi-suspect" name="suspect" required>
      <option value="">Escolha uma pessoa</option>${alibi.suspects.map(([suspect], index) =>
        `<option value="${index}" ${alibiDraft.suspect === String(index) ? 'selected' : ''}>${escape(suspect)}</option>`).join('')}</select>
      <label for="alibi-clue">Pista que derruba o álibi</label><select id="alibi-clue" name="evidence" required>
      <option value="">Escolha uma pista</option>${alibi.clues.map(clue =>
        `<option value="${clue.id}" ${alibiDraft.evidence === String(clue.id) ? 'selected' : ''}>${escape(clue.title)}</option>`).join('')}</select>
      <button class="primary" ${allowed ? '' : 'disabled'}>Confirmar veredito</button>
    </form></section>`;
  const notes = `<section class="alibi-panel"><h2>Notas da equipe</h2><p class="muted">Visíveis só para seus parceiros.</p>
    <div id="alibi-notes" class="alibi-notes" role="log" aria-label="Notas da equipe">
    ${alibi.notes.map(note => `<p><strong>${name(note.player)}</strong> ${escape(note.text)}</p>`).join('') || '<p>Nenhuma nota por enquanto.</p>'}</div>
    ${done ? '' : `<form id="alibi-note-form"><label for="alibi-note">Sua observação</label>
      <input id="alibi-note" name="note" maxlength="180" required autocomplete="off" value="${escape(alibiDraft.note ?? '')}">
      <button class="secondary">Enviar nota</button></form>`}</section>`;
  const teams = `<section class="alibi-panel"><h2>Equipes</h2><ul class="alibi-teams">${alibi.teams.map((team, index) =>
    `<li><strong>Equipe ${index + 1}${index === alibi.team ? ' · sua equipe' : ''}</strong>
      <p>${team.members.map(name).join(', ')}</p><small>${team.clues}/6 pistas · ${team.attempts}/${alibi.limit} tentativas usadas</small></li>`).join('')}</ul></section>`;
  const result = done ? `<section class="alibi-panel alibi-result">
    <p class="eyebrow">Resultado do caso</p><h2>${alibi.winner === null ? 'Nenhuma equipe resolveu o caso' : 'Equipe ' + (alibi.winner + 1) + ' venceu'}</h2>
    <p><strong>${escape(alibi.suspects[solve.suspect][0])}</strong> · ${escape(alibi.clues.find(clue => clue.id === solve.evidence).title)}</p>
    <p>${escape(solve.why)}</p>
    ${me === host && !state.practice && !state.night ? '<button class="primary" data-action="reset">Abrir outro caso</button>' : ''}</section>` : '';
  return `<div class="alibi-hud">${header}<p id="word-feedback" class="error" role="status" hidden></p>
    <div class="alibi-grid">${done ? result : board}${dossier}${clues}${done ? '' : verdict}${notes}${teams}</div></div>`;
}

function alibiMount(container, state, send) {
  for (const button of container.querySelectorAll('[data-alibi-move]')) button.onclick = () =>
    send('alibi-move', { from: state.alibi.position, destination: Number(button.dataset.alibiMove) });
  for (const form of container.querySelectorAll('#alibi-verdict-form, #alibi-note-form')) {
    form.oninput = () => Object.assign(alibiDraft, Object.fromEntries(new FormData(form)));
    form.onsubmit = event => {
      event.preventDefault();
      const data = new FormData(form);
      if (form.id === 'alibi-verdict-form') send('alibi-verdict', { suspect: Number(data.get('suspect')), evidence: Number(data.get('evidence')) });
      else send('alibi-note', { text: data.get('note') });
    };
  }
}
