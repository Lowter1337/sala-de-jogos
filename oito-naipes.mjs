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

function eightAllowed(table, seat, id) {
  return !table.seats[seat].suits || table.seats[seat].suits.includes(id.split('-')[0]);
}

function eightCanDraw(table, seat) {
  return table.deck.some(id => eightAllowed(table, seat, id)) ||
    table.discard.some(id => eightAllowed(table, seat, id));
}

function eightRefill(table, seat, randomInt) {
  if (table.deck.some(id => eightAllowed(table, seat, id))) return;
  const eligible = [];
  table.discard = table.discard.filter(id => {
    if (!eightAllowed(table, seat, id)) return true;
    eligible.push(id);
    return false;
  });
  eightShuffle(eligible, randomInt);
  table.deck.push(...eligible);
}

function eightDraw(table, seat, randomInt) {
  eightRefill(table, seat, randomInt);
  const index = table.deck.findLastIndex(id => eightAllowed(table, seat, id));
  if (index >= 0) return table.deck.splice(index, 1)[0];
}

function eightPeek(table, seat) {
  const cards = [];
  for (let index = table.deck.length - 1; index >= 0 && cards.length < 3; index--) {
    if (eightAllowed(table, seat, table.deck[index])) cards.push(...table.deck.splice(index, 1));
  }
  return cards;
}

function eightStartWager(room, first) {
  room.eight.wagers = [null, null];
  room.eight.wagerFirst = first;
  room.eight.wagerTurn = first;
  room.phase = 'eight-wager';
}

function eightSpendable(table, index) {
  return table.seats[index].life - (table.wagers?.[index] ?? 0);
}

function eightDeal(table, leader, randomInt) {
  for (const seat of table.seats) {
    table.discard.push(...seat.hand, ...seat.slots.flatMap(slot => slot.map(card => card.id)));
    seat.hand = [];
    seat.slots = Array.from({ length: 6 }, () => []);
    seat.stopped = false;
  }
  for (let i = 0; i < 2; i++) for (const index of [leader, 1 - leader]) {
    const card = eightDraw(table, index, randomInt);
    if (card) table.seats[index].hand.push(card);
  }
  table.turn = leader;
  delete table.finalTurn;
  delete table.extraTurnOffer;
  table.drawn = null;
  table.effect = null;
  table.result = null;
  table.lastPlayed = null;
  delete table.exchangeBlocked;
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

function eightFinishTurn(room, otherBefore, closeRound = false) {
  const table = room.eight;
  const player = table.turn;
  const rival = 1 - player;
  const scores = [eightScore(table, 0), eightScore(table, 1)];
  const totals = scores.map(score => score.total);
  const rivalScore = scores[rival];
  const finishingLastTurn = table.finalTurn === player;
  if (finishingLastTurn) {
    const canContinue = table.seats[player].hand.length || eightCanDraw(table, player);
    if (!closeRound && totals[player] <= 21 && eightSpendable(table, player) >= 1 && canContinue) {
      table.extraTurnOffer = true;
      return;
    }
    table.seats[player].stopped = true;
  } else if (otherBefore !== undefined && otherBefore.some((value, slot) => value !== rivalScore.slots[slot])) {
    table.seats[rival].stopped = false;
  }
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
  const losses = table.seats.map((seat, index) =>
    bothBusted || (winner !== null && index !== winner) ? (table.wagers?.[index] ?? 1) : 0);
  const reward = table.wagers && winner !== null ? losses[1 - winner] / 2 : 0;
  for (const [index, seat] of table.seats.entries()) {
    seat.life = Math.max(0, seat.life - losses[index]) + (winner === index ? reward : 0);
  }
  table.result = { totals, winner, bothBusted, losses, reward };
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
    const chosen = rival.hand[data.target];
    if (eightAllowed(table, player, chosen) && eightCard(chosen).skill !== 'osso') {
      seat.hand.push(...rival.hand.splice(data.target, 1));
      for (let i = 0; i < 2; i++) {
        const replacement = eightDraw(table, 1 - player, randomInt);
        if (replacement) rival.hand.push(replacement);
      }
    } else table.exchangeBlocked = player;
  }
  eightAfterEffect(room, effect.otherBefore);
}

export function eightView(room, player) {
  const table = room.eight;
  if (room.phase === 'lobby') {
    const selections = room.eightChoices ?? {};
    const choices = room.players.map(member => ({ id: member.id, suits: selections[member.id] ?? [] }));
    return { eightLobby: { options: eightSuits, choices, ready: choices.length === 2 && choices.every(choice => choice.suits.length) } };
  }
  if (!table) return {};
  const me = room.players.indexOf(player);
  const seat = table.seats[me];
  if (room.phase === 'eight-wager') return {
    eight: {
      me, wagers: table.wagers, wagerTurn: table.wagerTurn,
      seats: table.seats.map((member, index) => ({ id: room.players[index].id, life: member.life })),
    },
  };
  const effect = table.effect;
  return {
    eight: {
      me, match: room.eightMatch ?? 1, turn: table.turn, finalTurn: table.finalTurn, extraTurnOffer: Boolean(table.extraTurnOffer),
      deck: table.deck.length, discard: table.discard.length,
      canDraw: eightCanDraw(table, me),
      eligibleDeck: table.deck.filter(id => eightAllowed(table, me, id)).length,
      hand: seat.hand.map(eightCard), drawn: table.turn === me && table.drawn ? eightCard(table.drawn) : null,
      effect: effect && { owner: effect.owner, kind: effect.kind, cards: effect.owner !== me ? undefined
        : effect.kind === 'olho' ? effect.peek.map(eightCard) : effect.kind === 'cova' ? [...new Set(table.discard)].map(eightCard) : undefined },
      seats: table.seats.map((member, index) => ({
        id: room.players[index].id, life: member.life, spendable: eightSpendable(table, index),
        wager: table.wagers?.[index], stopped: member.stopped, suits: member.suits,
        handCount: member.hand.length, cards: member.slots.map(slot => slot.map(({ id }) => id)),
        stackable: member.slots.map(slot => slot.some(({ id }) => eightCard(id).skill === 'dente')),
        revealedHand: table.result ? member.hand.map(eightCard) : undefined,
        ...eightScore(table, index),
      })),
      result: table.result, lastPlayed: table.lastPlayed, exchangeBlocked: table.exchangeBlocked === me,
    },
  };
}

export function eightAct(room, player, data, tools) {
  const { requireGame, randomInt } = tools;
  const host = player === room.players[0];
  if (data.action === 'eight-choose-suits') {
    requireGame(room.phase === 'lobby' && !room.practice, 'Escolha seus naipes antes da partida.');
    requireGame(Array.isArray(data.suits) && data.suits.length <= 2 &&
      new Set(data.suits).size === data.suits.length && data.suits.every(suit => eightSuits.includes(suit)),
      'Escolha até dois naipes disponíveis.');
    room.eightChoices ??= {};
    room.eightChoices[player.id] = [...data.suits];
    return;
  }
  if (data.action === 'start') {
    requireGame(host && room.phase === 'lobby' && room.players.length === 2, 'São necessárias duas pessoas para o duelo.');
    const choices = room.players.map(member => room.eightChoices?.[member.id] ?? []);
    requireGame(room.practice || choices.every(suits => suits.length >= 1 && suits.length <= 2),
      'Os dois jogadores precisam escolher pelo menos um naipe.');
    const chosen = new Set(choices.flat());
    const table = {
      deck: eightDeck.filter(id => room.practice || chosen.has(id.split('-')[0])),
      discard: [],
      seats: choices.map(suits => ({ life: 10, hand: [], slots: [], suits: room.practice ? undefined : [...suits] })),
    };
    eightShuffle(table.deck, randomInt);
    room.eight = table;
    room.eightMatch = (room.eightMatch ?? 0) + 1;
    room.index = 0;
    for (const member of room.players) member.score = 0;
    return eightStartWager(room, 0);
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
    const first = table.result.winner === null ? 1 - (table.wagerFirst ?? room.index % 2) : 1 - table.result.winner;
    room.index++;
    return eightStartWager(room, first);
  }
  const index = room.players.indexOf(player);
  if (room.phase === 'eight-wager') {
    requireGame(data.action === 'eight-wager' && index === table.wagerTurn, 'Aguarde a sua vez de apostar.');
    const amount = data.amount;
    const life = table.seats[index].life;
    const valid = Number.isFinite(amount) && amount > 0 && amount <= life && (Number.isInteger(amount) || amount === life);
    requireGame(valid, 'Escolha uma quantidade válida de corações.');
    table.wagers[index] = amount;
    if (table.wagers.includes(null)) table.wagerTurn = 1 - index;
    else {
      delete table.wagerTurn;
      eightDeal(table, room.index % 2, randomInt);
      room.phase = 'eight-play';
    }
    return;
  }
  requireGame(room.phase === 'eight-play', 'A rodada já terminou.');
  if (table.effect) {
    requireGame(data.action === 'eight-resolve', 'Resolva a habilidade ou o descarte antes de continuar.');
    return eightApplyEffect(room, index, data, tools);
  }
  requireGame(index === table.turn, 'Aguarde o seu turno.');
  const seat = table.seats[index];
  const rival = table.seats[1 - index];
  if (table.extraTurnOffer) {
    requireGame(['eight-extra-turn', 'eight-end-round'].includes(data.action), 'Escolha se quer encerrar ou pagar por outro turno.');
    if (data.action === 'eight-extra-turn') requireGame(eightSpendable(table, index) >= 1, 'Você não tem uma vida livre para pagar outro turno.');
    delete table.extraTurnOffer;
    if (data.action === 'eight-end-round') return eightFinishTurn(room, undefined, true);
    seat.life--;
    return;
  }
  if (data.action === 'eight-stop') {
    requireGame(!table.drawn, 'Baixe ou guarde a carta comprada antes de parar.');
    requireGame(seat.slots.some(slot => slot.length) || (!seat.hand.length && !eightCanDraw(table, index)),
      'Jogue pelo menos uma carta na mesa antes de parar.');
    seat.stopped = true;
    if (table.finalTurn === index) return eightFinishTurn(room, undefined, true);
    if (!rival.stopped) table.finalTurn = 1 - index;
    return eightFinishTurn(room);
  }
  if (data.action === 'eight-draw') {
    requireGame(!table.drawn, 'Você já comprou uma carta neste turno.');
    delete table.exchangeBlocked;
    table.drawn = eightDraw(table, index, randomInt);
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
  requireGame(eightAllowed(table, index, cardId), 'Você só pode jogar cartas dos seus naipes.');
  requireGame(table.drawn || !eightCanDraw(table, index), 'Compre uma carta antes de jogar.');
  const slot = seat.slots[data.slot];
  requireGame(Number.isInteger(data.slot) && slot, 'Escolha um espaço disponível.');
  const card = eightCard(cardId);
  requireGame(!slot.length || slot.some(({ id }) => eightCard(id).skill === 'dente'), 'Jogue um Dente com Sobrepor no espaço antes de empilhar outras cartas.');
  requireGame(!card.values || card.values.includes(data.value), 'Escolha um valor válido para a carta.');
  const extra = data.slot >= 4 && !slot.length;
  requireGame(!extra || eightSpendable(table, index) >= 1, 'Você não tem uma vida livre para abrir esse espaço.');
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
  if (card.skill === 'olho' && table.deck.some(id => eightAllowed(table, index, id))) {
    effect.peek = eightPeek(table, index);
    table.effect = effect;
  } else if ((card.skill === 'cova' && table.discard.length) || (card.skill === 'pendulo' && rival.hand.length)) {
    table.effect = effect;
  } else eightAfterEffect(room, otherBefore);
}

const eightLessons = [
  { name: 'Olho · Vigia', draw: 'olho-2', slot: 0, tip: 'Jogue o Olho no espaço 1. Depois, organize as três cartas do topo e escolha quantas vão para o fundo.', result: 'Você definiu a ordem das próximas cartas do baralho.' },
  { name: 'Dente · Sobrepor', draw: 'cova-7', slot: 0, mine: ['dente-2', 2], tip: 'Já há um Dente no espaço 1. Empilhe a carta comprada nesse espaço para somar os valores.', result: 'O espaço 1 agora vale 9. O Dente permite continuar empilhando ali.' },
  { name: 'Faca · Corte', draw: 'faca-2', slot: 0, rival: ['cova-9', 9], tip: 'Jogue a Faca no espaço 1, de frente para o 9 do bot. Compare o valor antes e depois.', result: 'O 9 do bot virou 5. O corte divide por dois e arredonda para cima.' },
  { name: 'Cadeado · Trancafiado', draw: 'cadeado-5', slot: 0, rival: ['cova-10', 10], tip: 'Jogue o Cadeado no espaço 1 para limitar a carta oposta do bot a 7.', result: 'O espaço oposto, que valia 10, ficou limitado a 7.' },
  { name: 'Cova · Reviver', draw: 'cova-2', slot: 0, discard: 'olho-6', tip: 'Jogue a Cova no espaço 1 e escolha uma carta do descarte para somar seu valor.', result: 'A carta da Cova somou o valor escolhido, sem retirar a carta do descarte.' },
  { name: 'Sangue · Escolha de valor', draw: 'sangue-8', slot: 1, mine: ['cova-k', 10], tip: 'Jogue o 8 de Sangue no espaço 2 e escolha 4 ou 8. Confira a diferença no seu total.', result: 'Você escolheu entre o valor cheio e a metade. A mesa mostra o total efetivo.' },
  { name: 'Osso · Defesa Absoluta', draw: 'osso-a', slot: 0, tip: 'Jogue o Bobo da Corte no espaço 1, com valor 2, 3 ou 4. O bot vai tentar cortá-lo com uma Faca.', result: 'A Faca do bot foi bloqueada. O Bobo preservou seu valor e não conta como ás.' },
  { name: 'Pêndulo · Troca Justa', draw: 'pendulo-7', slot: 0, tip: 'Jogue o Pêndulo no espaço 1, escolha uma carta virada da mão do bot e resolva o descarte se ficar com três cartas.', result: 'Você pegou uma carta, o bot comprou duas e as duas mãos voltaram ao limite.' },
  { name: 'Espaço extra · Uma vida', draw: 'cova-8', slot: 4, tip: 'Jogue a carta comprada no espaço 5, marcado com 1 vida. Compare seu saldo antes e depois.', result: 'Você abriu o quinto espaço e ficou com 9 vidas.' },
];

export function startEightPractice(room, step = 0) {
  const lesson = eightLessons[step];
  const table = room.eight;
  const mine = table.seats[0];
  const bot = table.seats[1];
  const peek = lesson.draw === 'olho-2' ? ['olho-8', 'cova-j', 'faca-4'] : [];
  const reply = lesson.draw === 'osso-a' ? ['faca-2'] : [];
  const positions = [...peek, ...reply, lesson.draw];
  room.practice.step = step;
  room.practice.eightPassed = false;
  room.index = step;
  room.phase = 'eight-play';
  mine.hand = ['faca-k', 'olho-j'];
  bot.hand = ['cova-3', 'cadeado-3'];
  for (const seat of table.seats) {
    seat.life = 10;
    seat.stopped = false;
    seat.slots = Array.from({ length: 6 }, () => []);
  }
  table.discard = lesson.discard ? [lesson.discard] : [];
  for (const [seat, preset] of [[mine, lesson.mine], [bot, lesson.rival]]) {
    if (preset) seat.slots[0].push({ id: preset[0], value: preset[1] });
  }
  const used = new Set([...mine.hand, ...bot.hand, ...table.discard, ...positions,
    ...[lesson.mine?.[0], lesson.rival?.[0]].filter(Boolean)]);
  table.deck = [...eightDeck.filter(id => !used.has(id)), ...positions];
  table.turn = 0;
  delete table.finalTurn;
  delete table.extraTurnOffer;
  table.drawn = null;
  table.effect = null;
  table.result = null;
  table.lastPlayed = null;
  delete table.exchangeBlocked;
}

export function eightPracticeView(room) {
  const lesson = eightLessons[room.practice.step];
  return { name: lesson.name, tip: room.practice.eightPassed ? lesson.result : lesson.tip,
    slot: lesson.slot, passed: room.practice.eightPassed, total: eightLessons.length };
}

export function actEightPractice(room, human, data, act, requireGame) {
  const { step, eightPassed } = room.practice;
  requireGame(data.number === room.index + 1, 'Esta etapa já terminou.');
  if (eightPassed) {
    requireGame(data.action === 'eight-lesson-next', 'Avance para a próxima etapa.');
    if (step + 1 === eightLessons.length) room.practice.done = true;
    else startEightPractice(room, step + 1);
    return;
  }

  const table = room.eight;
  const lesson = eightLessons[step];
  const bot = room.players[1];
  const botAction = (action, extra = {}) => act(room, bot, { action, number: data.number, ...extra });
  if (!table.effect) {
    if (!table.drawn) {
      requireGame(data.action === 'eight-draw', 'Compre a carta preparada para esta etapa.');
      act(room, human, data);
      return;
    }
    requireGame(data.action === 'eight-play' && data.card === table.drawn && data.slot === lesson.slot,
      'Jogue a carta comprada no espaço ' + (lesson.slot + 1) + '.');
  }
  act(room, human, data);

  while (table.effect?.owner === 1 && table.effect.kind === 'trim') {
    botAction('eight-resolve', { card: table.seats[1].hand[0] });
  }
  if (table.effect) return;

  if (table.turn === 1) {
    botAction('eight-draw');
    if (lesson.draw === 'osso-a') botAction('eight-play', { card: table.drawn, slot: 0 });
    else botAction('eight-keep', { card: table.seats[1].hand[0] });
  }
  room.practice.eightPassed = true;
}
