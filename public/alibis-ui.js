let alibiDraft = {};
let alibiDraftKey;

const alibiRelationLabels = { question: 'A verificar', supports: 'Sustenta o álibi', contradicts: 'Contradição' };

const alibiReviewLabels = { good: 'Confirmado no dossiê', partial: 'Parte da prova', revise: 'Precisa de revisão', open: 'Em aberto' };

function alibiReviewMarkup(review, escape, confirmed = 'Confirmado no dossiê') {
  if (!review) return '';
  return `<p class="alibi-reconstruction-review" data-review-status="${review.status}">
    <strong>${review.status === 'good' ? confirmed : alibiReviewLabels[review.status]}</strong> · ${escape(review.reason)}</p>`;
}

function alibiBoard(state, escape, name) {
  const { alibi, phase } = state;
  const editable = phase !== 'finished';
  const clueTitle = id => escape(alibi.clues.find(clue => clue.id === id)?.title ?? '');
  const options = (items, field) => items.map(([value, label]) =>
    `<option value="${value}" ${alibiDraft[field] === String(value) ? 'selected' : ''}>${label}</option>`).join('');
  const clues = alibi.clues.map(clue => [clue.id, escape(clue.title)]);
  const remove = (kind, id, label) => editable ? `<button type="button" class="text-button" data-alibi-remove="${kind}" data-alibi-entry="${id}" aria-label="Remover ${label}">Remover</button>` : '';
  const links = alibi.board.links.map(link => `<li class="alibi-link" data-alibi-relation="${link.relation}">
    <span class="alibi-relation">${alibiRelationLabels[link.relation]}</span>
    <strong>${escape(alibi.suspects[link.suspect][0])} <span aria-hidden="true">↔</span> ${clueTitle(link.clue)}</strong>
    ${link.text ? '<p>' + escape(link.text) + '</p>' : ''}
    <small>${name(link.player)}</small>
    ${link.review ? '<p class="alibi-bot-review"><strong>Revisão de ' + name(link.review.player) + '</strong> · ' + escape(link.review.text) + '</p>' : ''}
    ${alibiReviewMarkup(alibi.reconstruction?.links.find(item => item.id === link.id), escape)}
    ${remove('link', link.id, 'vínculo')}</li>`).join('');
  const timeline = alibi.board.timeline.map(event => `<li class="alibi-timeline-item">
    <time datetime="${event.time}">${event.time}</time>
    <div><strong>${escape(event.text)}</strong><small>${event.clue === null ? '' : clueTitle(event.clue) + ' · '}${name(event.player)}</small></div>
    ${alibiReviewMarkup(alibi.reconstruction?.timeline.find(item => item.id === event.id), escape, 'Horário coincide')}
    ${remove('event', event.id, 'evento')}</li>`).join('');
  const events = alibi.reconstruction?.events.map(event => `<li class="alibi-timeline-item">
    <time datetime="${event.time}">${event.time}</time><div><strong>${escape(event.text)}</strong>
    <small>${event.clues.map(clueTitle).join(' · ')}</small></div></li>`).join('');
  return `<section class="alibi-panel alibi-investigation" aria-labelledby="alibi-board-title">
    <div class="alibi-board-heading"><div><p class="eyebrow">Só sua equipe vê</p><h2 id="alibi-board-title">Quadro de investigação</h2></div>
    <span>${alibi.board.links.filter(link => link.relation === 'contradicts').length} ${alibi.board.links.filter(link => link.relation === 'contradicts').length === 1 ? 'contradição marcada' : 'contradições marcadas'}</span></div>
    <p>${editable ? 'Registre hipóteses e horários para a equipe consultar. As marcações vêm da equipe.'
      : 'Compare sua investigação com o dossiê. As revisões avaliam os vínculos e os horários registrados pela equipe.'}</p>
    <div class="alibi-organizer" data-alibi-final="${!editable}">
      <section><h3>Vínculos entre suspeitos e pistas</h3>
        ${editable ? `<form id="alibi-link-form">
          <label for="alibi-board-suspect">Suspeito</label><select id="alibi-board-suspect" name="boardSuspect" required>
            <option value="">Escolha uma pessoa</option>${options(alibi.suspects.map(([suspect], id) => [id, escape(suspect)]), 'boardSuspect')}</select>
          <label for="alibi-board-clue">Pista encontrada</label><select id="alibi-board-clue" name="boardClue" required>
            <option value="">Escolha uma pista</option>${options(clues, 'boardClue')}</select>
          <label for="alibi-board-relation">Relação</label><select id="alibi-board-relation" name="boardRelation">
            ${options(Object.entries(alibiRelationLabels), 'boardRelation')}</select>
          <label for="alibi-board-comment">Observação (opcional)</label>
          <input id="alibi-board-comment" name="boardComment" maxlength="140" value="${escape(alibiDraft.boardComment ?? '')}">
          <button class="secondary">Salvar vínculo</button></form>` : ''}
        ${links ? '<ul class="alibi-links" aria-label="Vínculos da equipe">' + links + '</ul>' : '<p class="muted">Nenhum vínculo registrado.</p>'}
      </section>
      ${events ? '<section class="alibi-official"><h3>Linha do tempo oficial</h3><ol class="alibi-timeline" aria-label="Cronologia oficial">' + events + '</ol></section>' : ''}
      <section><h3>${editable ? 'Linha do tempo' : 'Linha do tempo da equipe'}</h3>
        ${editable ? `<form id="alibi-timeline-form">
          <label for="alibi-event-time">Horário</label><input id="alibi-event-time" name="eventTime" type="time" required value="${escape(alibiDraft.eventTime ?? '')}">
          <label for="alibi-event-text">O que aconteceu?</label>
          <input id="alibi-event-text" name="eventText" maxlength="140" required value="${escape(alibiDraft.eventText ?? '')}">
          <label for="alibi-event-clue">Pista de apoio (opcional)</label><select id="alibi-event-clue" name="eventClue">
            <option value="">Sem pista vinculada</option>${options(clues, 'eventClue')}</select>
          <button class="secondary">Adicionar evento</button></form>` : ''}
        ${timeline ? '<ol class="alibi-timeline" aria-label="Eventos em ordem de horário">' + timeline + '</ol>' : '<p class="muted">Nenhum evento registrado.</p>'}
      </section>
    </div></section>`;
}

let alibiReplayCleanup;

function alibiReplayMarkup(replay) {
  if (!replay?.steps.length) return '';
  return `<section class="alibi-panel alibi-replay" id="alibi-replay" aria-labelledby="alibi-replay-title">
    <p class="eyebrow">Só sua equipe vê</p><h2 id="alibi-replay-title">Replay da investigação</h2>
    <p>Veja a ordem em que sua equipe descobriu pistas, mudou o quadro e enviou os vereditos.</p>
    ${replay.omitted ? '<p>' + replay.omitted + ' ações antigas foram omitidas porque o histórico atingiu o limite.</p>' : ''}
    <div class="alibi-replay-controls">
      <button class="primary" type="button" data-replay-play>Reproduzir</button>
      <button class="secondary" type="button" data-replay-back>Anterior</button>
      <button class="secondary" type="button" data-replay-next>Próximo</button>
    </div>
    <label for="alibi-replay-step">Etapa do replay <output data-replay-position></output></label>
    <input id="alibi-replay-step" type="range" min="0" max="${replay.steps.length - 1}" value="0">
    <div class="alibi-replay-frame" aria-live="polite"></div>
  </section>`;
}

function alibiReplayMount(container, state, escape) {
  alibiReplayCleanup?.();
  alibiReplayCleanup = undefined;
  const panel = container.querySelector('#alibi-replay');
  if (!panel) return;
  const { alibi, players } = state;
  const { steps } = alibi.reconstruction.replay;
  const frame = panel.querySelector('.alibi-replay-frame');
  const range = panel.querySelector('input[type=range]');
  const position = panel.querySelector('[data-replay-position]');
  const playButton = panel.querySelector('[data-replay-play]');
  const back = panel.querySelector('[data-replay-back]');
  const next = panel.querySelector('[data-replay-next]');
  const clueName = id => alibi.clues.find(clue => clue.id === id)?.title ?? '';
  const person = id => players.find(player => player.id === id)?.name ?? 'Sua equipe';
  let index = 0;
  let timer;
  let playing = false;
  function describe(event) {
    const suspect = alibi.suspects[event.suspect]?.[0];
    const clue = clueName(event.clue);
    const relation = alibiRelationLabels[event.relation];
    switch (event.kind) {
      case 'start': return ['Abertura do dossiê', clue, 'A primeira pista já estava disponível quando a equipe começou.'];
      case 'clue': return ['Pista encontrada', clue, alibi.clues.find(item => item.id === event.clue)?.text];
      case 'link': return ['Hipótese no quadro', suspect + ' · ' + clue, relation + (event.text ? ' — ' + event.text : '')];
      case 'revise':
        if (event.removed) return ['Hipótese removida', suspect + ' · ' + clue, event.text || relation];
        if (event.review) return ['Contradição revisada', suspect + ' · ' + clue, event.text];
        return ['Hipótese atualizada', suspect + ' · ' + clue,
          (event.previous !== event.relation ? alibiRelationLabels[event.previous] + ' → ' + relation : relation) + (event.text ? ' — ' + event.text : '')];
      case 'timeline': return [event.removed ? 'Evento removido' : 'Horário anotado', event.time + ' · ' + event.text, clue];
      case 'verdict': return [event.correct ? 'Veredito confirmado' : 'Veredito apresentado', suspect,
        event.evidence.map(clueName).join(' + ') + (event.correct ? ' · caso resolvido' : ' · combinação insuficiente')];
      default: return ['Fim da investigação', alibi.winner === null ? 'Caso encerrado sem vencedor' : 'Equipe ' + (alibi.winner + 1) + ' venceu',
        'A cronologia oficial e o quadro da equipe estão logo abaixo.'];
    }
  }
  function paint() {
    const event = steps[index];
    const [title, line, detail] = describe(event);
    const seconds = Math.floor(event.elapsed / 1000);
    const elapsed = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    frame.innerHTML = `<article data-replay-kind="${event.kind}">
      <p class="eyebrow">+${elapsed} de partida${event.player ? ' · ' + escape(person(event.player)) : ''}</p>
      <h3>${escape(title)}</h3><p><strong>${escape(line)}</strong></p>${detail ? '<p>' + escape(detail) + '</p>' : ''}</article>`;
    range.value = index;
    position.textContent = (index + 1) + ' de ' + steps.length;
    back.disabled = index === 0;
    next.disabled = index === steps.length - 1;

  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!panel.isConnected || !playing) return;
      if (index === steps.length - 1) { stop(); return; }
      index++;
      paint();
      schedule();
    }, 4500);
  }
  function stop() {
    playing = false;
    clearTimeout(timer);
    playButton.textContent = 'Reproduzir';
  }
  function seek(target) {
    stop();
    index = Math.max(0, Math.min(steps.length - 1, target));
    paint();
  }
  playButton.onclick = () => {
    if (playing) { stop(); return; }
    if (index === steps.length - 1) index = 0;
    playing = true;
    playButton.textContent = 'Pausar';
    paint();
    schedule();
  };
  back.onclick = () => seek(index - 1);
  next.onclick = () => seek(index + 1);
  range.oninput = () => seek(Number(range.value));
  alibiReplayCleanup = () => stop();
  paint();
}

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
  const dossier = `<section class="alibi-panel alibi-dossier"><h2>Depoimentos</h2><div class="alibi-suspects">
    ${alibi.suspects.map(([suspect, statement]) =>
      `<article><strong>${escape(suspect)}</strong><blockquote>${escape(statement)}</blockquote></article>`).join('')}</div></section>`;
  const board = `<section class="alibi-panel alibi-map-panel"><h2>Mapa de investigação</h2>
    <p>A equipe está em <strong>${escape(room.name)}</strong>. Selecione um local vizinho para procurar pistas.</p>
    <div class="alibi-map">${alibi.rooms.map(({ name, links }, index) => {
      const visited = alibi.clues.some(clue => clue.id === index);
      return `<button type="button" class="secondary" data-alibi-move="${index}" data-alibi-here="${index === alibi.position}"
        ${neighbors.includes(index) ? '' : 'disabled'}><strong>${escape(name)}</strong>
        <small>${index === alibi.position ? 'Vocês estão aqui' : visited ? 'Pista coletada' : 'A investigar'}</small>
        <small>Vizinhos · ${links.map(id => escape(alibi.rooms[id].name)).join(', ')}</small></button>`;
    }).join('')}</div></section>`;
  const clues = `<section class="alibi-panel alibi-found"><h2>${done ? 'Todas as pistas' : 'Pistas da sua equipe'}</h2>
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
  const notes = `<section class="alibi-panel alibi-discussion"><h2>${state.practice ? 'Discussão com o parceiro' : 'Notas da equipe'}</h2><p class="muted">${state.practice && !done ? 'Cite um suspeito, uma pista encontrada ou um horário para testar sua hipótese com o bot.' : 'Visíveis só para seus parceiros.'}</p>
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
    <a class="text-button" href="#alibi-board-title">Comparar quadro e cronologia oficial</a>
    <h3>Vereditos da sua equipe</h3>
    ${alibi.reconstruction.verdicts.length ? '<ol class="alibi-verdict-review">' +
      alibi.reconstruction.verdicts.map(verdict => {
        const proof = [solve.evidence].flat();
        const matched = verdict.evidence.filter(id => proof.includes(id)).length;
        return `<li><strong>${escape(alibi.suspects[verdict.suspect][0])}</strong> · ${verdict.evidence.map(evidenceTitle).join(' + ')}
          <p>${verdict.correctSuspect ? 'Suspeito certo.' : 'Suspeito diferente do confirmado no dossiê.'}
          ${verdict.correctEvidence ? 'Evidência completa.' : matched ? 'Parte da prova foi encontrada. Faltou cruzá-la com a evidência da solução.' : 'As pistas escolhidas não fazem parte da prova decisiva.'}</p></li>`;
      }).join('') + '</ol>' : '<p>A equipe não apresentou um veredito.</p>'}
    ${solve.falseClues?.length ? '<h3>Pistas enganosas</h3><ul>' + solve.falseClues.map(([id, explanation]) =>
      '<li><strong>' + evidenceTitle(id) + '</strong> · ' + escape(explanation) + '</li>').join('') + '</ul>' : ''}
    ${me === host && !state.practice && !state.night ? '<button class="primary" data-action="reset">Abrir outro caso</button>' : ''}</section>` : '';
  return `<div class="alibi-hud">${header}<p id="word-feedback" class="error" role="status" hidden></p>
    <div class="alibi-grid">${done ? result + alibiReplayMarkup(alibi.reconstruction.replay) : board}${dossier}${alibiBoard(state, escape, name)}${clues}${done ? '' : verdict}${notes}${teams}</div></div>`;
}

function alibiMount(container, state, send, escape) {
  alibiReplayMount(container, state, escape);
  for (const button of container.querySelectorAll('[data-alibi-move]')) button.onclick = () =>
    send('alibi-move', { from: state.alibi.position, destination: Number(button.dataset.alibiMove) });
  for (const button of container.querySelectorAll('[data-alibi-remove]')) button.onclick = () =>
    send('alibi-board-remove', { kind: button.dataset.alibiRemove, entry: Number(button.dataset.alibiEntry) });
  for (const form of container.querySelectorAll('#alibi-verdict-form, #alibi-note-form, #alibi-link-form, #alibi-timeline-form')) {
    form.oninput = () => Object.assign(alibiDraft, Object.fromEntries(new FormData(form)));
    form.onsubmit = event => {
      event.preventDefault();
      const data = new FormData(form);
      if (form.id === 'alibi-verdict-form') {
        const first = Number(data.get('evidence'));
        const second = Number(data.get('evidence2'));
        const evidence = state.alibi.proofCount === 2 ? [first, second] : first;
        send('alibi-verdict', { suspect: Number(data.get('suspect')), evidence });
      } else if (form.id === 'alibi-link-form') {
        send('alibi-link', { suspect: Number(data.get('boardSuspect')), clue: Number(data.get('boardClue')),
          relation: data.get('boardRelation'), text: data.get('boardComment') });
      } else if (form.id === 'alibi-timeline-form') {
        const clue = data.get('eventClue');
        send('alibi-event', { time: data.get('eventTime'), text: data.get('eventText'), clue: clue === '' ? null : Number(clue) });
      } else send('alibi-note', { text: data.get('note') });
    };
  }
}

function alibiCaseOptions(cases, difficulty, selected, escape) {
  const visible = cases.filter(item => difficulty === 'all' || item.difficulty === difficulty);
  return '<option value="random">Caso surpresa</option>' + visible.map(({ id, title }) =>
    '<option value="' + escape(id) + '"' + (id === selected ? ' selected' : '') + '>' + escape(title) + '</option>').join('');
}
