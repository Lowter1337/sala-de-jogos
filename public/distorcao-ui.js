const distortColors = ['#20253d', '#bb3048', '#2158bf', '#19825b', '#e19100', '#8c43ae', '#925024', '#fffdf8'];
const distortSizes = [3, 8, 17];
const distortColorNames = ['Grafite', 'Vermelho', 'Azul', 'Verde', 'Amarelo', 'Roxo', 'Marrom', 'Borracha'];
const distortMax = 3600;
let distortDraftKey;
let distortLines = [];
let distortRedo = [];
let distortCleared = null;
let distortText = '';
let distortColor = 0;
let distortSize = 1;

function distortRemember() {
  try { sessionStorage.setItem(distortDraftKey, JSON.stringify({ lines: distortLines, text: distortText })); } catch { /* The canvas still works without storage. */ }
}

function distortClearDraft() {
  if (distortDraftKey) {
    try { sessionStorage.removeItem(distortDraftKey); } catch { /* Optional storage. */ }
  }
  distortDraftKey = undefined;
  distortRedo = [];
  distortCleared = null;
}

function distortLoadDraft(code, number) {
  const key = 'distorcao:' + code + ':' + number;
  if (distortDraftKey === key) return;
  distortClearDraft();
  distortDraftKey = key;
  let saved;
  try { saved = JSON.parse(sessionStorage.getItem(key)); } catch { /* Optional storage. */ }
  distortLines = Array.isArray(saved?.lines) ? saved.lines : [];
  distortText = typeof saved?.text === 'string' ? saved.text : '';
}

function distortPaint(canvas, lines) {
  const context = canvas.getContext('2d');
  context.fillStyle = distortColors[7];
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  for (const line of lines) {
    const color = distortColors[Number(line[0])];
    const width = distortSizes[Number(line[1])];
    if (!color || !width || line.length < 6) continue;
    context.fillStyle = context.strokeStyle = color;
    context.lineWidth = width;
    context.beginPath();
    for (let i = 2; i + 4 <= line.length; i += 4) {
      const x = Number.parseInt(line.slice(i, i + 2), 16) * canvas.width / 255;
      const y = Number.parseInt(line.slice(i + 2, i + 4), 16) * canvas.height / 255;
      if (i > 2) context.lineTo(x, y);
      else if (line.length === 6) context.arc(x, y, width / 2, 0, Math.PI * 2);
      else context.moveTo(x, y);
    }
    if (line.length === 6) context.fill();
    else context.stroke();
  }
}

function distortCanvas(label, extra = '') {
  return '<canvas class="distort-canvas" width="720" height="480" aria-label="' + label + '" ' + extra + '></canvas>';
}

function distortHud(state, escape) {
  const { phase, code, number, host, me, distort } = state;
  const name = id => escape(state.players.find(player => player.id === id)?.name ?? 'Jogador');
  if (phase === 'result') {
    distortClearDraft();
    const books = distort.books.map((book, index) => `<details class="distort-book" ${index === 0 ? 'open' : ''}>
      <summary>Corrente de ${name(book.owner)}</summary>
      <ol>${book.entries.map(({ player, kind, value }, slot) => `<li>
        <small>${slot + 1} · ${kind === 'drawing' ? 'Desenho' : slot ? 'Interpretação' : 'Frase original'} · ${name(player)}</small>
        ${kind === 'drawing' ? distortCanvas('Desenho de ' + name(player), 'data-distort-art="' + value + '"') : '<p>' + escape(value) + '</p>'}
      </li>`).join('')}</ol></details>`).join('');
    return `<div class="distort-hud"><p class="eyebrow">Revelação · ${code}</p><h2>Olha onde a frase foi parar</h2>
      <p>Abra as correntes para ver como cada desenho mudou a história.</p>${books}
      ${me === host && !state.practice ? '<button class="primary" data-action="reset">Jogar de novo</button>' : ''}</div>`;
  }
  distortLoadDraft(code, number);
  const drawing = number % 2 === 0;
  const title = number === 1 ? 'Escreva uma frase' : drawing ? 'Desenhe a frase' : 'Descreva o desenho';
  const status = `<p id="distort-ready" role="status">${distort.ready} de ${distort.total} enviaram</p>`;
  let content;
  if (distort.submitted) content = '<p>Sua contribuição foi enviada. A próxima etapa abre quando todo mundo enviar.</p>';
  else if (drawing) {
    const colors = distortColors.map((_, index) => `<button type="button" class="distort-swatch" data-distort-color="${index}"
      aria-label="${distortColorNames[index]}" title="${distortColorNames[index]}"
      aria-pressed="${index === distortColor}">${index === 7 ? '⌫' : ''}</button>`).join('');
    content = `<blockquote>${escape(distort.input)}</blockquote><form id="distort-draw-form">
      <div class="distort-tools"><div class="distort-swatches" role="group" aria-label="Cores do lápis">${colors}</div>
      <label for="distort-size">Traço <select id="distort-size">${['Fino', 'Médio', 'Grosso'].map((size, index) =>
        `<option value="${index}" ${index === distortSize ? 'selected' : ''}>${size}</option>`).join('')}</select></label></div>
      ${distortCanvas('Área de desenho', 'id="distort-board"')}
      <p class="muted" id="distort-limit" role="status" hidden>O desenho atingiu o limite de traços. Você pode desfazer ou enviar.</p>
      <div class="ink-meter"><label for="distort-ink">Espaço para desenhar</label><progress id="distort-ink" max="${distortMax}" value="${distortMax}"></progress></div>
      <div class="distort-tools"><button class="secondary" type="button" data-distort-edit="undo">Desfazer</button>
      <button class="secondary" type="button" data-distort-edit="redo">Refazer</button>
      <button class="secondary" type="button" data-distort-edit="clear">Limpar</button>
      <button class="primary" id="distort-submit-drawing" ${distortLines.length ? '' : 'disabled'}>Enviar desenho</button></div></form>`;
  } else {
    content = `${number === 1
      ? '<p>Tema <strong>' + escape(distort.theme) + '</strong></p><button class="secondary" type="button" id="distort-suggestion">Usar ideia: ' + escape(distort.suggestion) + '</button>'
      : distortCanvas('Desenho que chegou para você', 'data-distort-art="' + distort.input + '"')}
      <form id="distort-text-form"><label for="distort-text">${number === 1 ? 'O que a próxima pessoa vai desenhar?' : 'O que você vê no desenho?'}</label>
      <input id="distort-text" maxlength="160" required value="${escape(distortText)}" autocomplete="off">
      <button class="primary">Enviar frase</button></form>`;
  }
  return `<div class="distort-hud"><p class="eyebrow">Etapa ${number} de ${distort.total} · ${code}</p><h2>${title}</h2>
    <div class="distort-progress" aria-label="Etapa ${number} de ${distort.total}">${Array.from({ length: distort.total },
      (_, index) => '<span data-filled="' + (index < number) + '"></span>').join('')}</div>${status}${content}</div>`;
}

function distortMount(container, state, send) {
  for (const canvas of container.querySelectorAll('[data-distort-art]')) distortPaint(canvas, canvas.dataset.distortArt.split('.'));
  const phrase = container.querySelector('#distort-text');
  if (phrase) {
    phrase.oninput = () => { distortText = phrase.value; distortRemember(); };
    container.querySelector('#distort-text-form').onsubmit = event => {
      event.preventDefault();
      send('distort-submit', { value: phrase.value });
    };
    const suggestion = container.querySelector('#distort-suggestion');
    if (suggestion) suggestion.onclick = () => {
      phrase.value = distortText = state.distort.suggestion;
      distortRemember();
      phrase.focus();
    };
  }
  const canvas = container.querySelector('#distort-board');
  if (!canvas) return;
  const submit = container.querySelector('#distort-submit-drawing');
  const limit = container.querySelector('#distort-limit');
  const colors = [...container.querySelectorAll('[data-distort-color]')];
  const undo = container.querySelector('[data-distort-edit=undo]');
  const redo = container.querySelector('[data-distort-edit=redo]');
  const clear = container.querySelector('[data-distort-edit=clear]');
  const ink = container.querySelector('#distort-ink');
  let pointer;
  let lastPoint;
  let frame;
  let used = distortLines.join('.').length;
  const redraw = () => {
    distortPaint(canvas, distortLines);
    submit.disabled = clear.disabled = !distortLines.length;
    undo.disabled = !distortLines.length && !distortCleared;
    undo.textContent = !distortLines.length && distortCleared ? 'Restaurar desenho' : 'Desfazer';
    redo.disabled = !distortRedo.length;
    ink.value = Math.max(0, distortMax - used);
    frame = undefined;
  };
  function addPoint(event, newLine) {
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(255, Math.round((event.clientX - rect.left) / rect.width * 255)));
    const y = Math.max(0, Math.min(255, Math.round((event.clientY - rect.top) / rect.height * 255)));
    if (!newLine && lastPoint && Math.hypot(x - lastPoint.x, y - lastPoint.y) < 2) return;
    const point = x.toString(16).padStart(2, '0') + y.toString(16).padStart(2, '0');
    if (used + (newLine ? 7 : 4) > distortMax) {
      limit.hidden = false;
      return;
    }
    if (newLine) distortLines.push('' + distortColor + distortSize + point);
    else distortLines[distortLines.length - 1] += point;
    used += newLine ? (distortLines.length === 1 ? 6 : 7) : 4;
    lastPoint = { x, y };
    if (frame === undefined) frame = requestAnimationFrame(redraw);
  }
  canvas.onpointerdown = event => {
    if (pointer !== undefined || event.button !== 0 || distortLines.join('.').length + 7 > distortMax) {
      if (distortLines.join('.').length + 7 > distortMax) limit.hidden = false;
      return;
    }
    distortRedo = [];
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
    addPoint(event, true);
  };
  canvas.onpointermove = event => { if (event.pointerId === pointer) addPoint(event, false); };
  canvas.onlostpointercapture = () => {
    pointer = undefined;
    lastPoint = undefined;
    distortRemember();
  };
  for (const color of colors) color.onclick = () => {
    distortColor = Number(color.dataset.distortColor);
    for (const item of colors) item.setAttribute('aria-pressed', item === color);
  };
  container.querySelector('#distort-size').onchange = event => { distortSize = Number(event.target.value); };
  function edit(action) {
    if (pointer !== undefined) return;
    if (action === 'undo' && distortLines.length) distortRedo.push(distortLines.pop());
    else if (action === 'undo' && distortCleared) {
      distortLines = distortCleared;
      distortCleared = null;
      distortRedo = [];
    } else if (action === 'redo' && distortRedo.length) distortLines.push(distortRedo.pop());
    else if (action === 'clear' && distortLines.length) {
      distortCleared = distortLines;
      distortLines = [];
      distortRedo = [];
    } else return;
    used = distortLines.join('.').length;
    limit.hidden = used + 7 <= distortMax;
    distortRemember();
    if (frame !== undefined) cancelAnimationFrame(frame);
    redraw();
  }
  for (const button of [undo,redo,clear]) button.onclick = () => edit(button.dataset.distortEdit);
  const form = container.querySelector('#distort-draw-form');
  form.onkeydown = event => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || !['z','y'].includes(event.key.toLowerCase())) return;
    event.preventDefault();
    edit(event.shiftKey || event.key.toLowerCase() === 'y' ? 'redo' : 'undo');
  };
  container.querySelector('#distort-draw-form').onsubmit = event => {
    event.preventDefault();
    if (distortLines.length) send('distort-submit', { value: distortLines.join('.') });
  };
  redraw();
}
