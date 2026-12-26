const eightSuits = ['olho', 'dente', 'faca', 'cadeado', 'cova', 'sangue', 'osso', 'pendulo'];
const eightRanks = ['a', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'j', 'q', 'k'];
const eightAbilities = {
  olho: ['2', '3', '6', '7'], dente: ['2', '3', '4', '5'], faca: ['2', '3', '5', '6'],
  cadeado: ['5', '6', '7', '8'], cova: ['2', '3', '4', '5'], sangue: ['4', '6', '8', '10'],
  pendulo: ['7', '8', '9', '10'],
};
export const eightDeck = eightSuits.flatMap(suit => eightRanks.map(rank => suit + '-' + rank));

function eightCard(id) {
  const [suit, rank] = id.split('-');
  const jester = suit === 'osso' && rank === 'a';
  const value = rank === 'a' ? (jester ? 2 : 11) : Number(rank) || 10;
  const skill = suit === 'osso' || eightAbilities[suit]?.includes(rank) ? suit : undefined;
  const values = jester ? [2, 3, 4] : skill === 'sangue' ? [value, value / 2] : undefined;
  return { id, rank, value, skill, values };
}

function eightShuffle(cards, randomInt) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
}

function eightDraw(table, randomInt) {
  if (!table.deck.length && table.discard.length) {
    table.deck = table.discard.splice(0);
    eightShuffle(table.deck, randomInt);
  }
  return table.deck.pop();
}

function eightDeal(table, leader, randomInt) {
  for (const seat of table.seats) {
    table.discard.push(...seat.hand, ...seat.slots.flatMap(slot => slot.map(card => card.id)));
    seat.hand = [];
    seat.slots = Array.from({ length: 6 }, () => []);
    seat.stopped = false;
  }
  for (let i = 0; i < 2; i++) for (const seat of table.seats) {
    const card = eightDraw(table, randomInt);
    if (card) seat.hand.push(card);
  }
  table.turn = leader;
  table.drawn = null;
  table.effect = null;
  table.result = null;
  table.lastPlayed = null;
}

function eightSlotValues(slot, opposite) {
  const locked = opposite.some(card => eightCard(card.id).skill === 'cadeado');
  let guarded = 0;
  let values = new Set([0]);
  for (const card of slot) {
    const meta = eightCard(card.id);
    const possible = meta.rank === 'a' && meta.skill !== 'osso' ? [1, 11] : [card.value];
    const adjusted = possible.map(value => {
      const full = value + (card.bonus ?? 0);
      return card.cut ? Math.ceil(full / 2) : full;
    });
    if (meta.skill === 'osso') guarded += adjusted[0];
    else values = new Set([...values].flatMap(total => adjusted.map(value => total + value)));
  }
  return [...values].map(value => guarded + (locked ? Math.min(7, value) : value));
}

function eightScore(table, index) {
  const seat = table.seats[index];
  const other = table.seats[1 - index];
  let options = new Map([[0, []]]);
  for (const [i, slot] of seat.slots.entries()) {
    const next = new Map();
    for (const [total, parts] of options) for (const value of eightSlotValues(slot, other.slots[i])) {
      next.set(total + value, [...parts, value]);
    }
    options = next;
  }
  const ascending = [...options.keys()].sort((a, b) => a - b);
  const total = ascending.findLast(value => value <= 21) ?? ascending[0];
  return { total, slots: options.get(total) };
}

function eightTiebreak(seats) {
  const priorities = seats.map(seat => seat.hand.some(id => {
    const { rank, skill } = eightCard(id);
    return rank === '10' || (rank === 'a' && skill !== 'osso');
  }));
  if (priorities[0] || priorities[1]) return priorities[0] === priorities[1] ? null : priorities[0] ? 0 : 1;
  const high = seats.map(seat => Math.max(0, ...seat.hand.map(id => eightCard(id).value)));
  return high[0] === high[1] ? null : high[0] > high[1] ? 0 : 1;
}

function eightFinishTurn(room, otherBefore) {
  const table = room.eight;
  const player = table.turn;
  const rival = 1 - player;
  const scores = [eightScore(table, 0), eightScore(table, 1)];
  const totals = scores.map(score => score.total);
  const rivalScore = scores[rival];
  if (otherBefore !== undefined && otherBefore.some((value, slot) => value !== rivalScore.slots[slot])) table.seats[rival].stopped = false;
  if (totals[player] > 21) table.seats[player].stopped = true;
  if (!table.seats.every(seat => seat.stopped)) {
    if (!table.seats[rival].stopped) table.turn = rival;
    return;
  }

  const busted = totals.map(value => value > 21);
  const bothBusted = busted.every(Boolean);
  let winner = null;
  if (!bothBusted) {
    if (busted.some(Boolean)) winner = busted[0] ? 1 : 0;
    else if (totals[0] !== totals[1]) winner = totals[0] > totals[1] ? 0 : 1;
    else if (totals[0] === 21) winner = eightTiebreak(table.seats);
  }
  const losses = table.seats.map((seat, index) => Number(bothBusted || (winner !== null && index !== winner)));
  for (const [index, seat] of table.seats.entries()) seat.life = Math.max(0, seat.life - losses[index]);
  table.result = { totals, winner, bothBusted, losses };
  room.phase = table.seats.some(seat => !seat.life) ? 'finished' : 'result';
}

function eightAfterEffect(room, otherBefore) {
  const table = room.eight;
  const overflow = table.seats.findIndex(seat => seat.hand.length > 2);
  if (overflow !== -1) {
    table.effect = { kind: 'trim', owner: overflow, otherBefore };
    return;
  }
  table.effect = null;
  eightFinishTurn(room, otherBefore);
}

function eightApplyEffect(room, player, data, { requireGame, randomInt }) {
  const table = room.eight;
  const effect = table.effect;
  requireGame(player === effect.owner, 'Aguarde a decisão do outro jogador.');
  const seat = table.seats[player];
  const card = table.seats[table.turn].slots[effect.slot]?.at(-1);
  if (effect.kind === 'trim') {
    const index = seat.hand.indexOf(data.card);
    requireGame(index >= 0, 'Escolha uma carta da sua mão para descartar.');
    table.discard.push(...seat.hand.splice(index, 1));
  } else if (effect.kind === 'olho') {
    requireGame(Array.isArray(data.order) && Number.isInteger(data.bottom) && data.bottom >= 0 &&
      data.bottom <= effect.peek.length && data.order.length === effect.peek.length &&
      new Set(data.order).size === effect.peek.length && data.order.every(id => effect.peek.includes(id)),
    'Reordene todas as cartas que você viu.');
    const upper = data.order.slice(0, data.order.length - data.bottom);
    const lower = data.order.slice(upper.length);
    table.deck.push(...upper.reverse());
    table.deck.unshift(...lower.reverse());
  } else if (effect.kind === 'cova') {
    const id = data.card;
    requireGame(table.discard.includes(id), 'Escolha uma carta do descarte.');
    card.bonus = eightCard(id).value;
  } else if (effect.kind === 'pendulo') {
    const rival = table.seats[1 - player];
    requireGame(Number.isInteger(data.target) && data.target >= 0 && data.target < rival.hand.length,
      'Escolha uma carta virada do adversário.');
    if (eightCard(rival.hand[data.target]).skill !== 'osso') {
      seat.hand.push(...rival.hand.splice(data.target, 1));
      for (let i = 0; i < 2; i++) {
        const replacement = eightDraw(table, randomInt);
        if (replacement) rival.hand.push(replacement);
      }
    }
  }
  eightAfterEffect(room, effect.otherBefore);
}

export function eightView(room, player) {
  const table = room.eight;
  if (room.phase === 'lobby' || !table) return {};
  const me = room.players.indexOf(player);
  const seat = table.seats[me];
  const effect = table.effect;
  return {
    eight: {
      me, match: room.eightMatch ?? 1, turn: table.turn, deck: table.deck.length, discard: table.discard.length,
      canDraw: table.deck.length + table.discard.length > 0,
      hand: seat.hand.map(eightCard), drawn: table.turn === me && table.drawn ? eightCard(table.drawn) : null,
      effect: effect && { owner: effect.owner, kind: effect.kind, cards: effect.owner !== me ? undefined
        : effect.kind === 'olho' ? effect.peek.map(eightCard) : effect.kind === 'cova' ? [...new Set(table.discard)].map(eightCard) : undefined },
      seats: table.seats.map((member, index) => ({
        id: room.players[index].id, life: member.life, stopped: member.stopped,
        handCount: member.hand.length, cards: member.slots.map(slot => slot.map(({ id }) => id)),
        stackable: member.slots.map(slot => slot.some(({ id }) => eightCard(id).skill === 'dente')),
        revealedHand: table.result ? member.hand.map(eightCard) : undefined,
        ...eightScore(table, index),
      })),
      result: table.result, lastPlayed: table.lastPlayed,
    },
  };
}

export function eightAct(room, player, data, tools) {
  const { requireGame, randomInt } = tools;
  const host = player === room.players[0];
  if (data.action === 'start') {
    requireGame(host && room.phase === 'lobby' && room.players.length === 2, 'São necessárias duas pessoas para o duelo.');
    const table = { deck: [...eightDeck], discard: [], seats: room.players.map(() => ({ life: 10, hand: [], slots: [] })) };
    eightShuffle(table.deck, randomInt);
    room.eight = table;
    room.eightMatch = (room.eightMatch ?? 0) + 1;
    room.index = 0;
    for (const member of room.players) member.score = 0;
    eightDeal(table, 0, randomInt);
    room.phase = 'eight-play';
    return;
  }
  const table = room.eight;
  if (data.action === 'reset') {
    requireGame(host && room.phase === 'finished', 'A partida ainda está em andamento.');
    room.phase = 'lobby';
    room.index = 0;
    delete room.eight;
    return;
  }
  requireGame(table && data.number === room.index + 1, 'Esta rodada já terminou.');
  if (data.action === 'next') {
    requireGame(host && room.phase === 'result', 'Aguarde o fim da rodada.');
    room.index++;
    eightDeal(table, room.index % 2, randomInt);
    room.phase = 'eight-play';
    return;
  }
  requireGame(room.phase === 'eight-play', 'A rodada já terminou.');
  const index = room.players.indexOf(player);
  if (table.effect) {
    requireGame(data.action === 'eight-resolve', 'Resolva a habilidade ou o descarte antes de continuar.');
    return eightApplyEffect(room, index, data, tools);
  }
  requireGame(index === table.turn, 'Aguarde o seu turno.');
  const seat = table.seats[index];
  const rival = table.seats[1 - index];
  if (data.action === 'eight-stop') {
    requireGame(!table.drawn, 'Baixe ou guarde a carta comprada antes de parar.');
    requireGame(seat.slots.some(slot => slot.length), 'Jogue pelo menos uma carta na mesa antes de parar.');
    seat.stopped = true;
    return eightFinishTurn(room);
  }
  if (data.action === 'eight-draw') {
    requireGame(!table.drawn, 'Você já comprou uma carta neste turno.');
    table.drawn = eightDraw(table, randomInt);
    requireGame(table.drawn, 'O baralho e o descarte estão vazios.');
    return;
  }
  if (data.action === 'eight-keep') {
    requireGame(table.drawn, 'Compre uma carta primeiro.');
    if (seat.hand.length >= 2) {
      const discard = seat.hand.indexOf(data.card);
      requireGame(discard >= 0, 'Escolha uma das suas duas cartas para descartar.');
      table.discard.push(...seat.hand.splice(discard, 1));
    }
    seat.hand.push(table.drawn);
    table.drawn = null;
    return eightFinishTurn(room);
  }

  requireGame(data.action === 'eight-play', 'Ação inválida.');
  const cardId = data.card;
  const fromHand = seat.hand.indexOf(cardId);
  requireGame(cardId && (cardId === table.drawn || fromHand >= 0), 'Essa carta não está com você.');
  requireGame(table.drawn || (!table.deck.length && !table.discard.length), 'Compre uma carta antes de jogar.');
  const slot = seat.slots[data.slot];
  requireGame(Number.isInteger(data.slot) && slot, 'Escolha um espaço disponível.');
  const card = eightCard(cardId);
  requireGame(!slot.length || slot.some(({ id }) => eightCard(id).skill === 'dente'), 'Jogue um Dente com Sobrepor no espaço antes de empilhar outras cartas.');
  requireGame(!card.values || card.values.includes(data.value), 'Escolha um valor válido para a carta.');
  const extra = data.slot >= 4 && !slot.length;
  requireGame(!extra || seat.life > 0, 'Você não tem mais vidas para apostar.');
  if (extra) seat.life--;

  const otherBefore = eightScore(table, 1 - index).slots;
  if (table.drawn !== cardId) {
    seat.hand.splice(fromHand, 1);
    if (table.drawn) seat.hand.push(table.drawn);
  }
  table.drawn = null;
  slot.push({ id: cardId, value: card.values ? data.value : card.value });
  table.lastPlayed = cardId;
  const opposite = rival.slots[data.slot].at(-1);
  if (card.skill === 'faca' && opposite && eightCard(opposite.id).skill !== 'osso') opposite.cut = true;
  const effect = { kind: card.skill, owner: index, slot: data.slot, otherBefore };
  if (card.skill === 'olho' && table.deck.length) {
    effect.peek = table.deck.splice(-3).reverse();
    table.effect = effect;
  } else if ((card.skill === 'cova' && table.discard.length) || (card.skill === 'pendulo' && rival.hand.length)) {
    table.effect = effect;
  } else eightAfterEffect(room, otherBefore);
}
