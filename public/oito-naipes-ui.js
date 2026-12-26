const eightSuitNames = { olho: 'Olho', dente: 'Dente', faca: 'Faca', cadeado: 'Cadeado', cova: 'Cova', sangue: 'Sangue', osso: 'Osso', pendulo: 'Pêndulo' };
const eightSkillNames = { olho: 'Vigia', dente: 'Sobrepor', faca: 'Corte', cadeado: 'Trancafiado', cova: 'Reviver', sangue: 'Valor cheio ou metade', osso: 'Defesa absoluta', pendulo: 'Troca justa' };
const eightMoods = [['meia-noite', 'Salão da Meia-Noite'], ['adega', 'Adega Rubra'], ['observatorio', 'Observatório do Pêndulo'], ['arquivo', 'Arquivo dos Oito Naipes']];

let eightLastPlayed;

function eightCardName(id) {
  const [suit, rank] = id.split('-');
  if (id === 'osso-a') return 'Bobo da Corte';
  return ({ a: 'Ás', j: 'Valete', q: 'Dama', k: 'Rei' }[rank] ?? rank) + ' de ' + eightSuitNames[suit];
}

function eightHud(snapshot, escape) {
  const { eight, phase, players, number, me, host, code } = snapshot;
  const mood = eightMoods[([...code].reduce((sum, char) => sum + char.charCodeAt(0), 0) + eight.match) % eightMoods.length];
  document.body.dataset.ambience = mood[0];
  const mine = eight.seats[eight.me];
  const otherIndex = 1 - eight.me;
  const rival = eight.seats[otherIndex];
  const lesson = snapshot.practice?.eight;
  const active = phase === 'eight-play';
  const acting = active && !eight.effect && eight.turn === eight.me;
  const deciding = active && eight.effect?.owner === eight.me;
  const cards = eight.drawn ? [eight.drawn, ...(lesson ? [] : eight.hand)] : eight.hand;
  const animation = eight.lastPlayed !== eightLastPlayed ? eight.lastPlayed : null;
  eightLastPlayed = eight.lastPlayed;
  const image = (id, staged = false) => `<img class="playing-card${staged && id === animation ? ' dealt' : ''}" src="/midia/oito-naipes/${id}.webp" alt="${escape(eightCardName(id))}" width="422" height="632" loading="lazy">`;
  const option = card => `<option value="${card.id}">${escape(eightCardName(card.id))}${card.skill ? ' · ' + eightSkillNames[card.skill] : ''}</option>`;
  const action = (label, key, enabled = true) => `<button class="secondary" type="button" data-eight-action="${key}" ${enabled ? '' : 'disabled'}>${label}</button>`;
  const canStop = mine.cards.some(slot => slot.length);
  const showSeat = (seat, index) => `<section class="eight-seat">
    <div class="eight-seat-status"><strong>${escape(players[index].name)}${index === eight.me ? ' (você)' : ''}</strong>
      <span>${seat.suits ? seat.suits.map(suit => eightSuitNames[suit]).join(' · ') + ' · ' : ''}${salaScoreMarkup('player-' + seat.id, seat.life, 'vidas')} · <strong>${seat.total}</strong> / 21
      ${seat.total > 21 ? ' · Estourou' : seat.stopped ? ' · Parou' : ''}</span></div>
    <div class="eight-slots">${seat.cards.map((slot, i) => `<div class="eight-slot" data-extra="${i >= 4}">
      <span class="eight-slot-index">${i + 1}${i >= 4 && !slot.length ? ' · 1 vida' : ''}</span>
      ${slot.length ? image(slot.at(-1), true) + `<span class="eight-slot-total">${seat.slots[i]}${slot.length > 1 ? ' · ' + slot.length + ' cartas' : ''}</span>` : ''}
    </div>`).join('')}</div>
  </section>`;

  let controls;
  if (snapshot.practice?.done) {
    controls = '<h3>Treino concluído</h3><p>Você praticou os oito naipes e o uso de um espaço extra.</p>';
  } else if (lesson?.passed) {
    controls = `<h3>${escape(lesson.name)}</h3>` + action(snapshot.practice.step + 1 === lesson.total ? 'Concluir treino' : 'Próxima etapa', 'eight-lesson-next');
  } else if (deciding) {
    const effect = eight.effect;
    if (effect.kind === 'olho') {
      controls = `<form id="eight-effect"><h3>Vigia</h3><p>Escolha a ordem a partir do topo. As últimas posições podem ir para o fundo.</p>
        <div class="eight-peek">${effect.cards.map(card => image(card.id)).join('')}</div>
        ${effect.cards.map((card, i) => `<label>Posição ${i + 1}<select name="order">${effect.cards.map(other => option(other).replace('value="' + card.id + '"', 'value="' + card.id + '" selected')).join('')}</select></label>`).join('')}
        <label>Quantas vão para o fundo?<select name="bottom">${Array.from({ length: effect.cards.length + 1 }, (_, i) => `<option>${i}</option>`).join('')}</select></label>
        <button class="primary">Confirmar ordem</button></form>`;
    } else if (effect.kind === 'pendulo') {
      controls = `<form id="eight-effect"><h3>Troca justa</h3><p>A troca funciona se a carta escolhida for de um dos seus naipes e estiver desprotegida.</p><label>Escolha uma carta virada<select name="target">
        ${Array.from({ length: rival.handCount }, (_, i) => `<option value="${i}">Carta ${i + 1}</option>`).join('')}
        </select></label><button class="primary">Fazer a troca</button></form>`;
    } else {
      const reviving = effect.kind === 'cova';
      controls = `<form id="eight-effect"><h3>${reviving ? 'Reviver' : 'Descarte obrigatório'}</h3>
      <label>${reviving ? 'Some o valor de uma carta do descarte' : 'Escolha uma carta para deixar apenas duas na mão'}
        <select name="card">${(reviving ? effect.cards : eight.hand).map(option).join('')}</select>
      </label><button class="primary">Confirmar</button></form>`;
    }
  } else if (acting) {
    if (!eight.drawn && eight.canDraw) controls = action('Comprar carta', 'eight-draw') + (lesson ? '' : action('Parar', 'eight-stop', canStop));
    else controls = `${cards.length ? `<form id="eight-play">
      <label>Carta para jogar<select name="card">${cards.map(option).join('')}</select></label>
      <label id="eight-value-label" hidden>Valor<select name="value"></select></label>
      <label>Espaço na mesa<select name="slot"></select></label><button class="primary">Jogar carta</button></form>` : ''}
      ${lesson ? '' : eight.drawn ? (eight.hand.length < 2 ? action('Guardar e passar', 'eight-keep') :
        `<form id="eight-keep"><label>Descarte para guardar a carta comprada<select name="card">${eight.hand.map(option).join('')}</select></label><button class="secondary">Descartar e guardar</button></form>`)
      : action('Parar', 'eight-stop', canStop)}`;
  } else if (active) {
    controls = `<p>${eight.effect ? 'O adversário está resolvendo uma habilidade ou escolhendo um descarte.' : 'Aguarde o adversário.'}</p>`;
  } else {
    const result = eight.result;
    const winner = players[result.winner];
    const survivor = eight.seats.findIndex(seat => seat.life > 0);
    const message = phase === 'finished' ? (survivor < 0 ? 'Partida empatada.' : 'Vitória de ' + escape(players[survivor].name) + '.')
      : result.bothBusted ? 'Os dois estouraram e perderam uma vida.' : winner ? escape(winner.name) + ' venceu a rodada.' : 'Rodada empatada. Ninguém perdeu vida no resultado.';
    controls = `<h3>${message}</h3>
      <p>Mãos reveladas</p>
      <div class="eight-reveal">${eight.seats.map((seat, i) => `<div><strong>${escape(players[i].name)}</strong>
        <p>${seat.revealedHand.map(card => escape(eightCardName(card.id))).join(' · ') || 'Mão vazia'}</p></div>`).join('')}</div>
      ${me === host ? action(phase === 'finished' ? 'Voltar à sala' : 'Próxima rodada', phase === 'finished' ? 'reset' : 'next') : ''}`;
  }

  return `<div class="eight-duel">
    <header class="eight-heading"><div><p class="eyebrow">Sala ${escape(code)} · Rodada ${number}</p><h2>Mesa dos Oito Naipes</h2></div>
      <span class="ambience">${mood[1]}</span></header>
    <div class="table eight-table">
      ${showSeat(rival, otherIndex)}
      <p class="eight-stock"><span>${eight.eligibleDeck} no seu baralho de compra</span> · <span>${eight.discard} no descarte</span>
        ${active ? ' · ' + (eight.effect ? 'Habilidade ou descarte em andamento' : 'Vez de ' + escape(players[eight.turn].name)) : ''}</p>
      ${showSeat(mine, eight.me)}
    </div>
    <section class="player-panel eight-command"><div><h3>Sua mão</h3>
      <div class="hand">${eight.hand.map(card => image(card.id)).join('') || '<p>Mão vazia</p>'}</div>
      ${eight.drawn ? `<div class="eight-drawn"><strong>Comprada</strong>${image(eight.drawn.id)}</div>` : ''}</div>
      <div class="eight-controls">${eight.exchangeBlocked ? '<p role="status">A troca foi bloqueada. A carta era de outro naipe ou estava protegida.</p>' : ''}${controls}<p class="error" id="word-feedback" role="status" hidden></p></div>
    </section></div>`;
}

function eightMount(container, state, send) {
  for (const button of container.querySelectorAll('[data-eight-action]')) button.onclick = () => send(button.dataset.eightAction);
  const play = container.querySelector('#eight-play');
  if (play) {
    const { card, slot, value } = play.elements;
    const picked = () => [state.eight.drawn, ...state.eight.hand].find(item => item?.id === card.value);
    const sync = () => {
      const current = picked();
      const seat = state.eight.seats[state.eight.me];
      const slots = seat.cards.flatMap((stack, i) => {
        if (stack.length && !seat.stackable[i]) return [];
        if (!stack.length && i >= 4 && seat.life < 1) return [];
        return [new Option('Espaço ' + (i + 1) + (stack.length ? ' · sobrepor' : i >= 4 ? ' · apostar 1 vida' : ''), i)];
      });
      slot.replaceChildren(...slots);
      if (state.practice?.eight && slots.some(option => Number(option.value) === state.practice.eight.slot)) slot.value = String(state.practice.eight.slot);
      value.replaceChildren(...(current.values ?? []).map(number => new Option(number, number)));
      container.querySelector('#eight-value-label').hidden = !current.values;
      play.querySelector('button').disabled = !slots.length;
    };
    card.onchange = sync;
    sync();
    play.onsubmit = event => {
      event.preventDefault();
      if (!slot.options.length) return;
      send('eight-play', { card: card.value, slot: Number(slot.value), value: value.value ? Number(value.value) : undefined });
    };
  }
  for (const [selector, action] of [['#eight-keep', 'eight-keep'], ['#eight-effect', 'eight-resolve']]) {
    const form = container.querySelector(selector);
    if (!form) continue;
    form.onsubmit = event => {
      event.preventDefault();
      const fields = new FormData(form);
      send(action, {
        card: fields.get('card') ?? undefined, order: fields.getAll('order'),
        target: fields.has('target') ? Number(fields.get('target')) : undefined,
        bottom: fields.has('bottom') ? Number(fields.get('bottom')) : undefined,
      });
    };
  }
}

const eightSuitGuide = {
  olho: ['2, 3, 6 e 7', 'Veja até três cartas que você poderia comprar. Reordene-as ou mande parte delas para o fundo.'],
  dente: ['2, 3, 4 e 5', 'Libere o espaço para empilhar outras cartas e somar seus valores.'],
  faca: ['2, 3, 5 e 6', 'Divida o valor da carta oposta do adversário pela metade, arredondando para cima.'],
  cadeado: ['5, 6, 7 e 8', 'Limite o valor das cartas opostas do adversário a 7.'],
  cova: ['2, 3, 4 e 5', 'Escolha uma carta do descarte e some seu valor.'],
  sangue: ['4, 6, 8 e 10', 'Escolha entre o valor inteiro e a metade ao jogar.'],
  osso: ['Todas as cartas', 'Proteja a própria carta contra habilidades adversárias. O Bobo da Corte vale 2, 3 ou 4.'],
  pendulo: ['7, 8, 9 e 10', 'Pegue uma carta adversária compatível com seus naipes. Na troca, o adversário compra duas cartas.'],
};
let eightSuitDraft;

function eightSuitLobby(snapshot, escape) {
  const { options, choices } = snapshot.eightLobby;
  const own = choices.find(choice => choice.id === snapshot.me)?.suits ?? [];
  if (eightSuitDraft?.code !== snapshot.code || (eightSuitDraft.suits.length === own.length &&
      own.every(suit => eightSuitDraft.suits.includes(suit)))) eightSuitDraft = undefined;
  const selected = eightSuitDraft?.suits ?? own;
  return `<form id="eight-suit-form" class="eight-suit-form">
    <fieldset><legend>Escolha seus naipes</legend>
      <p class="muted">Marque um ou dois naipes. Você só compra e joga cartas deles nesta partida.</p>
      <ul class="eight-suit-roster">${choices.map(choice => `<li><strong>${escape(snapshot.players.find(player => player.id === choice.id).name)}</strong>
        <span>${choice.suits.length ? choice.suits.map(suit => eightSuitNames[suit]).join(' · ') : 'Ainda escolhendo'}</span></li>`).join('')}</ul>
      <div class="eight-suit-options">${options.map(suit => {
        const [ranks, description] = eightSuitGuide[suit];
        return `<label class="eight-suit-option"><input type="checkbox" name="suit" value="${suit}" ${selected.includes(suit) ? 'checked' : ''}>
          <span><strong>${eightSuitNames[suit]} · ${eightSkillNames[suit]}</strong>
            <small>${ranks}</small><span>${description}</span></span></label>`;
      }).join('')}</div>
      <p id="eight-suit-count" role="status"></p><button class="primary" type="submit">Salvar naipes</button>
    </fieldset>
  </form>`;
}

function eightMountSuitLobby(container, snapshot, send) {
  const form = container.querySelector('#eight-suit-form');
  const own = snapshot.eightLobby.choices.find(choice => choice.id === snapshot.me)?.suits ?? [];
  const fields = [...form.querySelectorAll('input')];
  const sync = () => {
    const suits = fields.filter(input => input.checked).map(input => input.value);
    for (const input of fields) input.disabled = suits.length === 2 && !input.checked;
    form.querySelector('#eight-suit-count').textContent = suits.length + ' de 2 naipes marcados';
    form.querySelector('button').disabled = suits.length === own.length && own.every(suit => suits.includes(suit));
    return suits;
  };
  form.onchange = () => { eightSuitDraft = { code: snapshot.code, suits: sync() }; };
  form.onsubmit = event => {
    event.preventDefault();
    send('eight-choose-suits', { suits: sync() });
  };
  sync();
}
