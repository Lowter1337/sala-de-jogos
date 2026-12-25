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
    <div class="alibi-badge">${escape(alibi.difficulty)} · Equipe ${alibi.team + 1}</div></section>`;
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
  const proofSelect = (field, id, label) => `<label for="${id}">${label}</label><select id="${id}" name="${field}" required>
    <option value="">Escolha uma pista</option>${alibi.clues.map(clue =>
      `<option value="${clue.id}" ${alibiDraft[field] === String(clue.id) ? 'selected' : ''}>${escape(clue.title)}</option>`).join('')}</select>`;
  const allowed = alibi.clues.length >= 3 && alibi.attempts < alibi.limit;
  const verdict = `<section class="alibi-panel alibi-verdict"><h2>Apresentar veredito</h2>
    <p>${alibi.limit - alibi.attempts} de ${alibi.limit} tentativas restantes.
    ${alibi.attempts ? 'A última combinação não resolveu o caso.' : (alibi.proofCount === 2 ? 'Escolha o suspeito e duas pistas diferentes que, juntas, contradizem o depoimento.' : 'Escolha a pessoa e a evidência que contradiz o depoimento.')}</p>
    ${!allowed ? '<p class="muted">' + (alibi.attempts >= alibi.limit ? 'Sua equipe esgotou as tentativas.' : 'Coletem pelo menos três pistas para apresentar o veredito.') + '</p>' : ''}
    <form id="alibi-verdict-form"><label for="alibi-suspect">Suspeito</label><select id="alibi-suspect" name="suspect" required>
      <option value="">Escolha uma pessoa</option>${alibi.suspects.map(([suspect], index) =>
        `<option value="${index}" ${alibiDraft.suspect === String(index) ? 'selected' : ''}>${escape(suspect)}</option>`).join('')}</select>
      ${proofSelect('evidence', 'alibi-clue', alibi.proofCount === 2 ? 'Primeira evidência' : 'Pista que derruba o álibi')}
      ${alibi.proofCount === 2 ? proofSelect('evidence2', 'alibi-clue-2', 'Segunda evidência') : ''}
      <button class="primary" ${allowed ? '' : 'disabled'}>Confirmar veredito</button>
    </form></section>`;
  const notes = `<section class="alibi-panel"><h2>${state.practice ? 'Discussão com o parceiro' : 'Notas da equipe'}</h2><p class="muted">${state.practice && !done ? 'Cite um suspeito, uma pista encontrada ou um horário para testar sua hipótese com o bot.' : 'Visíveis só para seus parceiros.'}</p>
    <div id="alibi-notes" class="alibi-notes" role="log" aria-label="Notas da equipe">
    ${alibi.notes.map(note => `<p><strong>${name(note.player)}</strong> ${escape(note.text)}</p>`).join('') || '<p>Nenhuma nota por enquanto.</p>'}</div>
    ${state.practice && !done ? `<div class="actions"><button type="button" class="secondary" data-action="alibi-hint"
      ${state.practice.alibiHintsLeft ? '' : 'disabled'}>Pedir dica ao parceiro</button>
      <small>${state.practice.alibiHintsLeft} dicas disponíveis</small></div>` : ''}
    ${done ? '' : `<form id="alibi-note-form"><label for="alibi-note">${state.practice ? 'Sua pergunta ou hipótese' : 'Sua observação'}</label>
      <input id="alibi-note" name="note" maxlength="180" required autocomplete="off" value="${escape(alibiDraft.note ?? '')}">
      <button class="secondary">Enviar nota</button></form>`}</section>`;
  const teams = `<section class="alibi-panel"><h2>Equipes</h2><ul class="alibi-teams">${alibi.teams.map((team, index) =>
    `<li><strong>Equipe ${index + 1}${index === alibi.team ? ' · sua equipe' : ''}</strong>
      <p>${team.members.map(name).join(', ')}</p><small>${team.clues}/6 pistas · ${team.attempts}/${alibi.limit} tentativas usadas</small></li>`).join('')}</ul></section>`;
  const evidenceTitle = id => escape(alibi.clues.find(clue => clue.id === id).title);
  const result = done ? `<section class="alibi-panel alibi-result">
    <p class="eyebrow">Resultado do caso</p><h2>${alibi.winner === null ? 'Nenhuma equipe resolveu o caso' : 'Equipe ' + (alibi.winner + 1) + ' venceu'}</h2>
    <p><strong>${escape(alibi.suspects[solve.suspect][0])}</strong> · ${[solve.evidence].flat().map(evidenceTitle).join(' + ')}</p>
    <p>${escape(solve.why)}</p>
    ${solve.falseClues?.length ? '<h3>Pistas enganosas</h3><ul>' + solve.falseClues.map(([id, explanation]) =>
      '<li><strong>' + evidenceTitle(id) + '</strong> · ' + escape(explanation) + '</li>').join('') + '</ul>' : ''}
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
      if (form.id === 'alibi-verdict-form') {
        const first = Number(data.get('evidence'));
        const second = Number(data.get('evidence2'));
        const evidence = state.alibi.proofCount === 2 ? [first, second] : first;
        send('alibi-verdict', { suspect: Number(data.get('suspect')), evidence });
      } else send('alibi-note', { text: data.get('note') });
    };
  }
}

function alibiCaseOptions(cases, difficulty, selected, escape) {
  const visible = cases.filter(item => difficulty === 'all' || item.difficulty === difficulty);
  return '<option value="random">Caso surpresa</option>' + visible.map(({ id, title }) =>
    '<option value="' + escape(id) + '"' + (id === selected ? ' selected' : '') + '>' + escape(title) + '</option>').join('');
}
