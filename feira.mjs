const feiraGoods = [
  ['manga', 'Manga', 'Quitanda', 4], ['cafe', 'Café', 'Cafeteria', 5],
  ['queijo', 'Queijo', 'Laticínios', 5], ['farinha', 'Farinha', 'Armazém', 3],
  ['flor', 'Flores', 'Floricultura', 4], ['tempero', 'Tempero', 'Banca de especiarias', 4],
].map(([id, name, stall, base]) => ({ id, name, stall, base }));

const feiraOrders = [
  ['Café da padaria', [1, 2]], ['Bolo de última hora', [0, 3]], ['Arranjo de aniversário', [4, 4]],
  ['Encomenda do restaurante', [2, 5]], ['Cesta da vizinhança', [0, 4]], ['Receita da tia', [3, 5]],
  ['Mesa de café', [1, 3]], ['Café com queijo', [1, 1, 2]], ['Buquê e temperos', [4, 5]],
  ['Cesta do lanche', [0, 2]], ['Festa na praça', [0, 3, 4]], ['Presente do feirante', [1, 4]],
  ['Kit da cantina', [2, 3]], ['Almoço de domingo', [2, 3, 5]], ['Suco da barraca', [0, 0]],
  ['Kit do cozinheiro', [3, 3, 5]], ['Mesa da florista', [2, 4]], ['Moedor da esquina', [1, 5]],
].map(([name, items], id) => {
  const needs = {};
  for (const item of items) needs[feiraGoods[item].id] = (needs[feiraGoods[item].id] ?? 0) + 1;
  const reward = items.reduce((sum, index) => sum + feiraGoods[index].base, 0) + (items.length === 3 ? 8 : 6);
  return { id, name, needs, reward };
});
const feiraRounds = [4, 6, 8];
const feiraPublicScore = member => member.coins + member.bonus;

function feiraPull(deck, randomInt) {
  return deck.splice(randomInt(deck.length), 1)[0];
}

function feiraPrice(stall) {
  return Math.max(2, stall.base + stall.demand);
}

function feiraHas(member, asset) {
  return (asset.good === 'coins' ? member.coins : member.stock[asset.good]) >= asset.quantity;
}

function feiraTransfer(source, target, { good, quantity }) {
  if (good === 'coins') {
    source.coins -= quantity;
    target.coins += quantity;
  } else {
    source.stock[good] -= quantity;
    target.stock[good] += quantity;
  }
}

function feiraLog(match, event) {
  match.log.push(event);
  if (match.log.length > 18) match.log.shift();
}

function feiraPrune(match) {
  match.offers = match.offers.filter(offer => feiraHas(match.members[offer.from], offer.give));
}

export function feiraView(room, player) {
  if (room.phase === 'lobby') return { feira: { rounds: feiraRounds } };
  const match = room.feira;
  const member = match.members[player.id];
  return {
    players: room.players.map(({ id, name }) => ({ id, name, score: feiraPublicScore(match.members[id]) })),
    feira: {
      round: Math.min(match.rounds, Math.floor(room.index / room.players.length) + 1), rounds: match.rounds,
      turn: room.players[room.index % room.players.length].id, actions: match.actions,
      stalls: match.stalls.map(stall => ({ id: stall.id, name: stall.name, stall: stall.stall, stock: stall.stock,
        buy: feiraPrice(stall), sell: feiraPrice(stall) - 1, change: stall.demand })),
      mine: { coins: member.coins, stock: member.stock, orders: member.orders.map(id => feiraOrders[id]) },
      traders: room.players.map(({ id }) => {
        const trader = match.members[id];
        return { id, coins: trader.coins, delivered: trader.delivered, units: Object.values(trader.stock).reduce((a, b) => a + b, 0) };
      }),
      offers: match.offers.filter(offer => offer.from === player.id || offer.to === player.id),
      log: match.log,
    },
  };
}

export function feiraAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  if (data.action === 'start') {
    const rounds = data.feiraRounds ?? 6;
    requireGame(host && room.phase === 'lobby' && room.players.length >= 3 && room.players.length <= 6,
      'A feira precisa de três a seis pessoas.');
    requireGame(feiraRounds.includes(rounds), 'Escolha a duração da feira.');
    const deck = feiraOrders.map(order => order.id);
    room.feira = {
      rounds, actions: 2, nextOffer: 0, offers: [], log: [],
      stalls: feiraGoods.map(good => ({ ...good, stock: room.players.length + 2, demand: 0 })),
      members: Object.fromEntries(room.players.map(member => {
        const stock = Object.fromEntries(feiraGoods.map(good => [good.id, 0]));
        const orders = [feiraPull(deck, randomInt), feiraPull(deck, randomInt)];
        stock[Object.keys(feiraOrders[orders[0]].needs)[0]]++;
        return [member.id, { coins: 16, bonus: 0, delivered: 0, stock, orders }];
      })),
    };
    room.index = 0;
    room.phase = 'feira-active';
    return;
  }
  if (data.action === 'reset') {
    requireGame(host && room.phase === 'finished', 'Só o anfitrião pode reabrir a feira.');
    room.phase = 'lobby';
    room.index = 0;
    room.feira = undefined;
    return;
  }
  requireGame(room.phase === 'feira-active' && data.number === room.index + 1, 'O turno mudou. Tente novamente.');
  const match = room.feira;
  const member = match.members[player.id];
  if (data.action === 'feira-offer') {
    const target = match.members[data.to];
    requireGame(typeof data.to === 'string' && Object.hasOwn(match.members, data.to) && data.to !== player.id,
      'Escolha outro jogador.');
    requireGame(!match.offers.some(offer => offer.from === player.id), 'Cancele ou aguarde sua proposta anterior.');
    const valid = asset => asset && (asset.good === 'coins' || Object.hasOwn(member.stock, asset.good)) &&
      Number.isInteger(asset.quantity) && asset.quantity >= 1 && asset.quantity <= (asset.good === 'coins' ? 30 : 5);
    requireGame(valid(data.give) && valid(data.want) && data.give.good !== data.want.good, 'Escolha dois itens diferentes e quantidades válidas.');
    const give = { good: data.give.good, quantity: data.give.quantity };
    const want = { good: data.want.good, quantity: data.want.quantity };
    requireGame(feiraHas(member, give) && (want.good === 'coins' ? target.coins >= want.quantity : true),
      'Faltam moedas ou produtos para a proposta.');
    match.offers.push({ id: ++match.nextOffer, from: player.id, to: data.to, give, want });
    return;
  }
  if (['feira-accept', 'feira-decline', 'feira-cancel'].includes(data.action)) {
    const offer = match.offers.find(item => item.id === data.offer);
    requireGame(offer && (data.action === 'feira-cancel' ? offer.from === player.id : offer.to === player.id),
      'Esta proposta não está disponível.');
    if (data.action === 'feira-accept') {
      const source = match.members[offer.from];
      requireGame(feiraHas(source, offer.give) && feiraHas(member, offer.want), 'Um dos jogadores já não tem o que foi combinado.');
      feiraTransfer(source, member, offer.give);
      feiraTransfer(member, source, offer.want);
      feiraLog(match, { kind: 'trade', player: offer.from, partner: offer.to });
    }
    match.offers = match.offers.filter(item => item !== offer);
    if (data.action === 'feira-accept') feiraPrune(match);
    return;
  }
  requireGame(player === room.players[room.index % room.players.length], 'Aguarde sua vez na feira.');
  if (data.action === 'feira-end') {
    room.index++;
    if (room.index === match.rounds * room.players.length) {
      room.phase = 'finished';
      match.offers = [];
    } else {
      match.actions = 2;
      if (room.index % room.players.length === 0) {
        for (const stall of match.stalls) {
          if (stall.stock < room.players.length + 3) stall.stock = Math.min(room.players.length + 3, stall.stock + 2);
          stall.demand = Math.max(-1, Math.min(4, stall.demand + randomInt(3) - 1));
        }
      }
    }
    return;
  }
  requireGame(match.actions > 0, 'Você já fez duas ações. Encerre o turno.');
  if (data.action === 'feira-deliver') {
    const order = feiraOrders.find(item => item.id === data.order);
    requireGame(order && member.orders.includes(order.id) &&
      Object.entries(order.needs).every(([good, quantity]) => member.stock[good] >= quantity), 'Sua encomenda ainda está incompleta.');
    for (const [good, quantity] of Object.entries(order.needs)) member.stock[good] -= quantity;
    member.orders = member.orders.filter(id => id !== order.id);
    member.bonus += order.reward;
    member.coins += 2;
    member.delivered++;
    feiraLog(match, { kind: 'delivery', player: player.id });
  } else {
    const stall = match.stalls.find(item => item.id === data.good);
    requireGame(stall && ['feira-buy', 'feira-sell'].includes(data.action), 'Escolha uma barraca e uma ação válidas.');
    const buy = data.action === 'feira-buy';
    const price = feiraPrice(stall) - (buy ? 0 : 1);
    requireGame(buy ? stall.stock > 0 && member.coins >= price : member.stock[stall.id] > 0,
      buy ? 'Estoque ou moedas insuficientes.' : 'Você não tem esse produto.');
    const offset = buy ? 1 : -1;
    member.coins -= price * offset;
    member.stock[stall.id] += offset;
    stall.stock -= offset;
    stall.demand = Math.max(-1, Math.min(4, stall.demand + offset));
    feiraLog(match, { kind: buy ? 'buy' : 'sell', player: player.id, good: stall.id, price });
  }
  match.actions--;
  feiraPrune(match);
}
