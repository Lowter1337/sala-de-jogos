const eightSuitNames = { olho: 'Olho', dente: 'Dente', faca: 'Faca', cadeado: 'Cadeado', cova: 'Cova', sangue: 'Sangue', osso: 'Osso', pendulo: 'Pêndulo' };
const eightSkillNames = { olho: 'Vigia', dente: 'Sobrepor', faca: 'Corte', cadeado: 'Trancafiado', cova: 'Reviver', sangue: 'Valor cheio ou metade', osso: 'Defesa absoluta', pendulo: 'Troca justa' };
const eightMoods = [['meia-noite', 'Salão da Meia-Noite'], ['adega', 'Adega Rubra'], ['observatorio', 'Observatório do Pêndulo'], ['arquivo', 'Arquivo dos Oito Naipes']];
const eightHearts = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 12 });

function eightWagerHud({ eight, code, number, players }, escape) {
  const life = eight.seats[eight.me].life;
  const amounts = Array.from({ length: Math.floor(life) }, (_, i) => i + 1);
  if (!Number.isInteger(life)) amounts.push(life);
  const myTurn = eight.wagerTurn === eight.me;
  return `<div class="eight-duel"><header class="eight-heading"><div><p class="eyebrow">Sala ${escape(code)} · Rodada ${number}</p><h2>Aposta de corações</h2></div></header>
    <section class="player-panel eight-wager"><p>Quem perde perde o valor que apostou. Quem ganha mantém a própria aposta e recebe metade da aposta adversária. Reserve corações fora da aposta se quiser abrir espaços ou comprar turnos extras.</p>
    <div class="eight-wager-balances">${players.map((player, index) => `<div><strong>${escape(player.name)}</strong>
      <p>♥ ${eightHearts.format(eight.seats[index].life)} · ${eight.wagers[index] === null ? 'Aguardando aposta' : 'Apostou ' + eightHearts.format(eight.wagers[index])}</p></div>`).join('')}</div>
    <p role="status">${myTurn ? 'É a sua vez de apostar.' : 'Vez de ' + escape(players[eight.wagerTurn].name) + ' apostar.'}</p>
    ${myTurn ? `<form id="eight-wager"><label>Corações para apostar <select name="amount">${amounts.map(amount => `<option value="${amount}">${eightHearts.format(amount)}${amount === life ? ' · Todos os corações' : ''}</option>`).join('')}</select></label>
      <button class="primary">Confirmar aposta</button></form>` : ''}
    <p class="error" id="word-feedback" role="status" hidden></p></section></div>`;
}

function eightCardName(id) {
  const [suit, rank] = id.split('-');
  if (id === 'osso-a') return 'Bobo da Corte';
  return ({ a: 'Ás', j: 'Valete', q: 'Dama', k: 'Rei' }[rank] ?? rank) + ' de ' + eightSuitNames[suit];
}

function eightHud(snapshot, escape) {
  const { eight, phase, players, number, me, host, code } = snapshot;
  if (phase === 'eight-wager') return eightWagerHud(snapshot, escape);
  const mood = eightMoods[([...code].reduce((sum, char) => sum + char.charCodeAt(0), 0) + eight.match) % eightMoods.length];
  document.body.dataset.ambience = mood[0];
  const mine = eight.seats[eight.me];
  const otherIndex = 1 - eight.me;
  const rival = eight.seats[otherIndex];
  const lesson = snapshot.practice?.eight;
  const active = phase === 'eight-play';
  const acting = active && !eight.effect && !eight.extraTurnOffer && eight.turn === eight.me;
  const deciding = active && eight.effect?.owner === eight.me;
  const cards = eight.drawn ? [eight.drawn, ...(lesson ? [] : eight.hand)] : eight.hand;
  const canPlay = acting && !lesson?.passed && !snapshot.practice?.done && (!eight.canDraw || eight.drawn) && cards.length;
  const image = id => `<img class="playing-card" data-eight-image="${id}" src="/midia/oito-naipes/${id}.webp" alt="${escape(eightCardName(id))}" width="422" height="632" loading="lazy">`;
  const handCard = card => `<button type="button" class="eight-pick" data-eight-pick="${card.id}" aria-pressed="false">${image(card.id)}<span>${card.skill ? eightSkillNames[card.skill] : card.value}</span></button>`;
  const option = card => `<option value="${card.id}">${escape(eightCardName(card.id))}${card.skill ? ' · ' + eightSkillNames[card.skill] : ''}</option>`;
  const action = (label, key, enabled = true) => `<button class="secondary" type="button" data-eight-action="${key}" ${enabled ? '' : 'disabled'}>${label}</button>`;
  const canStop = mine.cards.some(slot => slot.length);
  const showSeat = (seat, index) => `<section class="eight-seat">
    <div class="eight-seat-status"><strong>${escape(players[index].name)}${index === eight.me ? ' (você)' : ''}</strong>
      <span>${seat.suits ? seat.suits.map(suit => eightSuitNames[suit]).join(' · ') + ' · ' : ''}${salaScoreMarkup('player-' + seat.id, seat.life, 'vidas')} · <strong>${seat.total}</strong> / 21
      ${active && seat.wager ? ' · Aposta: ' + eightHearts.format(seat.wager) + ' ♥' : ''}
      ${seat.total > 21 ? ' · Estourou' : seat.stopped ? ' · Parou' : ''}</span></div>
    <div class="eight-slots">${seat.cards.map((slot, i) => {
      const clickable = index === eight.me && canPlay;
      const tag = clickable ? 'button' : 'div';
      return `<${tag} class="eight-slot" data-eight-cell="${index}-${i}" data-extra="${i >= 4}" ${clickable ? `type="button" data-eight-slot="${i}" aria-pressed="false"` : ''}>
      <span class="eight-slot-index">${i + 1}${i >= 4 && !slot.length ? ' · 1 vida' : ''}</span>
      ${slot.length ? image(slot.at(-1)) + `<span class="eight-slot-total">${seat.slots[i]}${slot.length > 1 ? ' · ' + slot.length + ' cartas' : ''}</span>` : ''}
    </${tag}>`;
    }).join('')}</div>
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
        ${effect.cards.map((card, i) => `<label>${i + 1}ª carta<select name="order">${effect.cards.map(other => option(other).replace('value="' + card.id + '"', 'value="' + card.id + '" selected')).join('')}</select></label>`).join('')}
        <label>Quantas vão para o fundo?<select name="bottom">${Array.from({ length: effect.cards.length + 1 }, (_, i) => `<option>${i}</option>`).join('')}</select></label>
        <p class="eight-order-preview" aria-live="polite"></p>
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
  } else if (active && eight.extraTurnOffer) {
    controls = eight.turn === eight.me
      ? '<h3>Quer jogar mais um turno?</h3><p>Cada turno extra custa 1 vida.</p>' +
        action('Jogar mais um turno por 1 vida', 'eight-extra-turn') + action('Encerrar rodada', 'eight-end-round')
      : '<p>O adversário está decidindo se paga 1 vida por mais um turno.</p>';
  } else if (acting) {
    if (!eight.drawn && eight.canDraw) controls = action('Comprar carta', 'eight-draw') + (lesson ? '' : action('Parar', 'eight-stop', canStop));
    else controls = `${cards.length ? `<form id="eight-play">
      <p id="eight-play-preview" aria-live="polite"></p>
      <label>Carta para jogar<select name="card">${cards.map(option).join('')}</select></label>
      <label id="eight-value-label" hidden>Valor desta carta<select name="value"></select></label>
      <label>Espaço na mesa<select name="slot"></select></label><button class="primary">Confirmar jogada</button></form>` : ''}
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
      : result.bothBusted ? 'Os dois estouraram e perderam suas apostas.' : winner ? escape(winner.name) + ' venceu a rodada.' : 'Rodada empatada. As apostas foram preservadas.';
    controls = `<h3>${message}</h3>
      ${result.losses.some(Boolean) ? `<p>${result.losses.map((loss, i) => loss ? escape(players[i].name) + ' perdeu ' + eightHearts.format(loss) + ' ♥' : '').filter(Boolean).join(' · ')}
      ${result.reward ? ' · ' + escape(winner.name) + ' recebeu ' + eightHearts.format(result.reward) + ' ♥' : ''}</p>` : ''}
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
      <p class="eight-stock"><span data-eight-deck>${eight.eligibleDeck} no seu baralho de compra</span> · <span>${eight.discard} no descarte</span>
        ${active ? ' · ' + (eight.effect ? 'Habilidade ou descarte em andamento' : 'Vez de ' + escape(players[eight.turn].name)) : ''}
        ${active && eight.finalTurn === eight.turn && !eight.extraTurnOffer ? ` · <strong>${eight.finalTurn === eight.me ? 'Seu turno de encerramento' : 'Turno de encerramento do adversário'}</strong>` : ''}</p>
      <button type="button" class="eight-trash" data-eight-trash><span aria-hidden="true">&#128465;</span> Pilha de descarte <strong>${eight.discard}</strong></button>
      ${showSeat(mine, eight.me)}
    </div>
    <section class="player-panel eight-command"><div><h3>Sua mão</h3>
      <div class="hand">${eight.hand.map(handCard).join('') || '<p>Mão vazia</p>'}</div>
      ${eight.drawn ? `<div class="eight-drawn"><strong>Comprada</strong>${handCard(eight.drawn)}</div>` : ''}
      <div class="eight-card-info" aria-live="polite"></div>
      <button type="button" class="secondary" data-eight-open-skill hidden>Habilidade da carta</button></div>
      <div class="eight-controls">${eight.exchangeBlocked ? '<p role="status">A troca foi bloqueada. A carta era de outro naipe ou estava protegida.</p>' : ''}<p class="eight-gesture-feedback" role="status" hidden></p>${controls}<p class="error" id="word-feedback" role="status" hidden></p></div>
    </section><dialog class="eight-skill-dialog" aria-labelledby="eight-skill-title">
      <h3 id="eight-skill-title"></h3><div data-eight-skill-content></div>
      <form method="dialog"><button class="secondary">Fechar</button></form>
    </dialog></div>`;
}

function eightCaptureTable(container) {
  const deck = container.querySelector('[data-eight-deck]');
  if (!deck) return null;
  const cards = new Map([...container.querySelectorAll('[data-eight-pick] img')].map(img => [img.dataset.eightImage, img.getBoundingClientRect()]));
  const cells = new Map([...container.querySelectorAll('[data-eight-cell]')].map(cell => [cell.dataset.eightCell, {
    card: cell.querySelector('img')?.dataset.eightImage,
    total: cell.querySelector('.eight-slot-total')?.textContent,
  }]));
  return { deck: deck.getBoundingClientRect(), cards, cells };
}

function eightAnimateTable(container, previous, mySeat) {
  if (!previous || !Element.prototype.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fly = (img, from) => {
    const to = img.getBoundingClientRect();
    img.animate([
      { transform: `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) rotate(-13deg) scale(.68)`, opacity: .35 },
      { transform: 'translate(0, 0) rotate(0) scale(1)', opacity: 1 },
    ], { duration: 440, easing: 'cubic-bezier(.22,.8,.24,1)' });
  };
  const drawn = container.querySelector('.eight-drawn img');
  if (drawn && !previous.cards.has(drawn.dataset.eightImage)) fly(drawn, previous.deck);
  for (const cell of container.querySelectorAll('[data-eight-cell]')) {
    const before = previous.cells.get(cell.dataset.eightCell);
    const card = cell.querySelector('img');
    if (!before || !card) continue;
    if (before.card !== card.dataset.eightImage) {
      const own = cell.dataset.eightCell.startsWith(mySeat + '-');
      fly(card, (own && previous.cards.get(card.dataset.eightImage)) || previous.deck);
    } else if (before.total !== cell.querySelector('.eight-slot-total').textContent) {
      cell.querySelector('.eight-slot-total').animate([
        { transform: 'scale(.85)' }, { transform: 'scale(1.25)', backgroundColor: '#9e5424' }, { transform: 'scale(1)' },
      ], { duration: 600 });
    }
  }
}

function eightMount(container, state, send, previous) {
  if (state.phase === 'eight-wager') {
    const form = container.querySelector('#eight-wager');
    if (form) form.onsubmit = event => {
      event.preventDefault();
      send('eight-wager', { amount: Number(form.elements.amount.value) });
    };
    return;
  }
  const { eight } = state;
  eightAnimateTable(container, previous, eight.me);
  const hand = [eight.drawn, ...eight.hand].filter(Boolean);
  const picks = [...container.querySelectorAll('[data-eight-pick]')];
  const info = container.querySelector('.eight-card-info');
  const openSkill = container.querySelector('[data-eight-open-skill]');
  let inspected;
  const points = current => current.rank === 'a' && !current.skill ? '1 ou 11' : current.value;
  const inspect = current => {
    if (!current) return;
    inspected = current;
    openSkill.hidden = false;
    for (const button of picks) button.setAttribute('aria-pressed', String(button.dataset.eightPick === current.id));
    const title = document.createElement('strong');
    title.textContent = eightCardName(current.id) + (current.skill ? ' · ' + eightSkillNames[current.skill] : ' · ' + points(current) + ' pontos');
    const description = document.createElement('p');
    description.textContent = current.skill ? eightSuitGuide[current.skill][1] : current.rank === 'a'
      ? 'O Ás vale 1 ou 11. A mesa usa o valor que deixa seu total mais perto de 21 sem estourar, quando possível.'
      : 'Some o valor da carta ao seu total.';
    info.replaceChildren(title, description);
  };
  for (const button of container.querySelectorAll('[data-eight-action]')) button.onclick = () => send(button.dataset.eightAction);
  const play = container.querySelector('#eight-play');
  if (play) {
    const { card, slot, value } = play.elements;
    const picked = () => hand.find(item => item.id === card.value);
    const seat = eight.seats[eight.me];
    const rival = eight.seats[1 - eight.me];
    const preview = () => {
      const current = picked();
      const index = slot.value === '' ? -1 : Number(slot.value);
      const oppositeStack = rival.cards[index] ?? [];
      const opposing = oppositeStack.at(-1);
      const targetsOpponent = ['faca', 'cadeado'].includes(current.skill);
      const cost = index >= 4 && !seat.cards[index].length;
      const stack = index >= 0 && seat.cards[index].length;
      for (const cell of container.querySelectorAll('[data-eight-slot]')) {
        cell.disabled = ![...slot.options].some(option => option.value === cell.dataset.eightSlot);
        cell.setAttribute('aria-pressed', String(cell.dataset.eightSlot === slot.value));
      }
      for (const cell of container.querySelectorAll('[data-eight-cell]')) {
        cell.classList.toggle('eight-targeted', targetsOpponent && cell.dataset.eightCell === `${1 - eight.me}-${index}`);
      }
      const protectedCard = current.skill === 'faca' ? opposing?.startsWith('osso-') : oppositeStack.length && oppositeStack.every(id => id.startsWith('osso-'));
      const detail = targetsOpponent && index >= 0
        ? ' · ' + (protectedCard ? 'Alvo protegido por Osso' : opposing ? 'Alvo: espaço oposto ' + (index + 1) : 'Espaço oposto vazio')
        : '';
      container.querySelector('#eight-play-preview').textContent = index < 0 ? 'Arraste uma carta para um espaço destacado ou escolha o espaço com um clique.' :
        `Espaço ${index + 1} · ${value.value || points(current)} pontos da carta${cost ? ' · custa 1 vida' : ''}${stack ? ' · sobreposição' : ''}${detail}`;
      const confirm = play.querySelector('button');
      confirm.disabled = index < 0;
      confirm.textContent = cost ? 'Jogar e apostar 1 vida' : stack ? 'Confirmar sobreposição' : 'Confirmar jogada';
    };
    const sync = () => {
      const current = picked();
      const previousSlot = slot.value;
      const slots = seat.cards.flatMap((stack, i) => {
        if (stack.length && !seat.stackable[i]) return [];
        if (!stack.length && i >= 4 && (seat.spendable ?? seat.life) < 1) return [];
        return [new Option('Espaço ' + (i + 1) + (stack.length ? ' · sobrepor' : i >= 4 ? ' · apostar 1 vida' : ''), i)];
      });
      slot.replaceChildren(new Option('Escolha na mesa', ''), ...slots);
      if (slots.some(option => option.value === previousSlot)) slot.value = previousSlot;
      if (state.practice?.eight && slots.some(option => Number(option.value) === state.practice.eight.slot)) slot.value = String(state.practice.eight.slot);
      value.replaceChildren(...(current.values ?? []).map(number => new Option(number, number)));
      container.querySelector('#eight-value-label').hidden = !current.values;
      inspect(current);
      preview();
    };
    card.onchange = sync;
    slot.onchange = value.onchange = preview;
    for (const cell of container.querySelectorAll('[data-eight-slot]')) {
      cell.onclick = () => {
        slot.value = cell.dataset.eightSlot;
        preview();
      };
    }
    sync();
    play.onsubmit = event => {
      event.preventDefault();
      if (slot.value === '') return;
      send('eight-play', { card: card.value, slot: Number(slot.value), value: value.value ? Number(value.value) : undefined });
    };
  }
  for (const button of picks) {
    button.onclick = () => {
      const id = button.dataset.eightPick;
      if (play && [...play.elements.card.options].some(option => option.value === id)) {
        if (play.elements.card.value !== id) {
          play.elements.card.value = id;
          play.elements.card.onchange();
        } else inspect(hand.find(item => item.id === id));
      } else inspect(hand.find(item => item.id === id));
    };
  }
  if (!play) inspect(hand[0]);
  for (const [selector, action] of [['#eight-keep', 'eight-keep'], ['#eight-effect', 'eight-resolve']]) {
    const form = container.querySelector(selector);
    if (!form) continue;
    const order = [...form.querySelectorAll('[name="order"]')];
    if (order.length) {
      const bottom = form.elements.bottom;
      const updateOrder = () => {
        const ids = order.map(select => select.value);
        const cut = ids.length - Number(bottom.value);
        const format = cards => cards.map(eightCardName).join(' → ') || 'nenhuma';
        form.querySelector('.eight-order-preview').textContent =
          'Próximas compras: ' + format(ids.slice(0, cut)) + ' · Para o fundo: ' + format(ids.slice(cut));
        for (const select of order) select.dataset.previousCard = select.value;
      };
      for (const select of order) select.onchange = () => {
        const swap = order.find(other => other !== select && other.value === select.value);
        if (swap) swap.value = select.dataset.previousCard;
        updateOrder();
      };
      bottom.onchange = updateOrder;
      updateOrder();
    }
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
  eightMountGestures(container, state, { hand, play, inspect, openSkill, inspected: () => inspected });
}

function eightMountGestures(container, state, { hand, play, inspect, openSkill, inspected }) {
  const { eight } = state;
  const dialog = container.querySelector('.eight-skill-dialog');
  const trash = container.querySelector('[data-eight-trash]');
  const trim = eight.effect?.owner === eight.me && eight.effect.kind === 'trim';
  const hasPendingSkill = eight.effect?.owner === eight.me && ['olho', 'cova', 'pendulo'].includes(eight.effect.kind);
  const discardForm = container.querySelector(trim ? '#eight-effect' : '#eight-keep');
  const effectForm = container.querySelector('#eight-effect');
  const effectHome = effectForm?.parentElement;
  const error = container.querySelector('#word-feedback');
  dialog.onclose = () => {
    if (effectForm && dialog.contains(effectForm)) {
      effectHome.append(effectForm, error);
    }
  };
  const discardable = id => [...(discardForm?.elements.card?.options ?? [])].some(option => option.value === id);
  const playable = id => [...(play?.elements.card.options ?? [])].some(option => option.value === id);
  const notify = message => {
    const feedback = container.querySelector('.eight-gesture-feedback');
    feedback.textContent = message;
    feedback.hidden = false;
  };
  trash.title = discardForm ? 'Arraste uma carta da mão para cá' : 'O descarte abre quando você precisa liberar espaço na mão';
  trash.classList.toggle('eight-trash-ready', Boolean(discardForm));
  trash.onclick = () => {
    if (discardForm) discardForm.elements.card.focus();
    else notify(trash.title);
  };

  const select = card => {
    if (playable(card.id) && play.elements.card.value !== card.id) {
      play.elements.card.value = card.id;
      play.elements.card.onchange();
    } else inspect(card);
  };
  const skillMenu = (card, pending = false) => {
    if (!card) return;
    const content = dialog.querySelector('[data-eight-skill-content]');
    dialog.querySelector('h3').textContent = eightCardName(card.id) + (card.skill ? ' · ' + eightSkillNames[card.skill] : '');
    const description = document.createElement('p');
    description.textContent = card.skill ? eightSuitGuide[card.skill][1] : 'Esta carta soma seu valor ao total da mesa.';
    const action = (label, callback) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'primary';
      button.textContent = label;
      button.onclick = () => { dialog.close(); callback(); };
      content.append(button);
    };
    content.replaceChildren(description);
    if (pending) {
      content.append(effectForm, error);
    } else if (playable(card.id)) {
      if (card.values) {
        for (const value of card.values) action('Usar valor ' + value, () => {
          select(card);
          play.elements.value.value = String(value);
          play.elements.value.onchange();
          play.elements.slot.focus();
        });
      } else action(card.skill ? 'Preparar jogada com a habilidade' : 'Selecionar carta', () => {
        select(card);
        play.elements.slot.focus();
      });
    }
    if (!dialog.open) dialog.showModal();
  };
  openSkill.onclick = () => skillMenu(inspected());
  for (const cell of container.querySelectorAll(`[data-eight-cell^="${eight.me}-"]`)) {
    const img = cell.querySelector('img');
    if (!img) continue;
    cell.oncontextmenu = event => {
      event.preventDefault();
      const id = img.dataset.eightImage;
      const kind = eight.effect?.kind;
      const pending = hasPendingSkill && eight.lastPlayed === id;
      const [suit, rank] = id.split('-');
      const skill = suit === 'osso' || eightSuitGuide[suit][0].match(/\d+/g)?.includes(rank) ? suit : undefined;
      skillMenu({ id, skill: pending ? kind : skill }, pending);
    };
  }
  if (hasPendingSkill) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondary';
    button.dataset.eightPendingMenu = '';
    button.textContent = 'Menu da habilidade';
    button.onclick = () => skillMenu({ id: eight.lastPlayed, skill: eight.effect.kind }, true);
    container.querySelector('#eight-effect').append(button);
  }

  for (const source of container.querySelectorAll('[data-eight-pick]')) {
    const card = hand.find(item => item.id === source.dataset.eightPick);
    source.oncontextmenu = event => {
      event.preventDefault();
      skillMenu(card);
    };
    source.ondragstart = event => event.preventDefault();
    if (!playable(card.id) && !discardable(card.id)) continue;
    source.classList.add('eight-draggable');
    let drag;
    let preventClick = false;
    source.addEventListener('click', event => {
      if (preventClick) event.stopImmediatePropagation();
    }, true);
    const targetAt = event => document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-eight-slot]:enabled, [data-eight-trash]');
    const finish = event => {
      if (event.pointerId !== drag?.pointer) return;
      const moved = Boolean(drag.ghost);
      const target = moved && event.type === 'pointerup' ? targetAt(event) : null;
      drag.ghost?.remove();
      drag.target?.classList.remove('eight-drop-hover');
      source.classList.remove('eight-drag-source');
      drag = null;
      container.onpointermove = container.onpointerup = container.onpointercancel = null;
      if (!moved) return;
      preventClick = true;
      setTimeout(() => { preventClick = false; }, 0);
      if (target === trash) {
        if (!discardable(card.id)) return notify('Arraste uma carta elegível da mão para descartar.');
        discardForm.elements.card.value = card.id;
        discardForm.requestSubmit();
      } else if (target && playable(card.id)) {
        select(card);
        target.click();
        const needsConfirmation = Number(target.dataset.eightSlot) >= 4 && !target.querySelector('img');
        if (needsConfirmation || card.values) {
          play.elements[card.values ? 'value' : 'slot'].focus();
          notify(needsConfirmation ? 'Confirme a aposta de 1 vida abaixo.' : 'Escolha o valor e confirme a jogada abaixo.');
        } else play.requestSubmit();
      }
    };
    const move = event => {
      if (event.pointerId !== drag?.pointer) return;
      if (!source.isConnected) {
        finish(event);
        return;
      }
      if (!drag.ghost) {
        if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
        drag.ghost = source.querySelector('img').cloneNode();
        drag.ghost.className = 'eight-drag-ghost';
        drag.ghost.style.width = source.querySelector('img').getBoundingClientRect().width + 'px';
        container.append(drag.ghost);
        source.classList.add('eight-drag-source');
      }
      drag.ghost.style.left = event.clientX + 'px';
      drag.ghost.style.top = event.clientY + 'px';
      drag.target?.classList.remove('eight-drop-hover');
      const target = targetAt(event);
      drag.target = (target === trash ? discardable(card.id) : playable(card.id)) ? target : null;
      drag.target?.classList.add('eight-drop-hover');
    };
    source.onpointerdown = event => {
      if (event.button !== 0 || !event.isPrimary) return;
      drag = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
      container.onpointermove = move;
      container.onpointerup = container.onpointercancel = finish;
      source.setPointerCapture(event.pointerId);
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
