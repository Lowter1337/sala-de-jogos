import { act, view } from './game.mjs';

const atlasBotSafe = place => place.kind === 'porto' || place.kind === 'abrigo';

function atlasBotPaths(atlas, start, blocked = new Set(), danger = new Set()) {
  const paths = new Map([[start, { cost: 0, steps: [] }]]);
  const pending = new Set(atlas.places.map(place => place.id));
  while (pending.size) {
    const current = [...pending].filter(id => paths.has(id)).sort((a, b) => paths.get(a).cost - paths.get(b).cost)[0];
    if (current === undefined) break;
    pending.delete(current);
    const prior = paths.get(current);
    for (const [a, b] of atlas.links) {
      const next = a === current ? b : b === current ? a : undefined;
      if (!pending.has(next) || blocked.has(next)) continue;
      const cost = prior.cost + 1 + (danger.has(next) ? 2 : 0);
      if (cost >= (paths.get(next)?.cost ?? Infinity)) continue;
      paths.set(next, { cost, steps: [...prior.steps, next] });
    }
  }
  return paths;
}

function atlasBotRoute(atlas, bot, visited) {
  const mine = atlas.members.find(member => member.id === bot.id);
  const { passos: steps, força: force } = atlas.resources;
  const carrier = atlas.members.find(member => member.id === atlas.relic.carrier);
  const rivals = atlas.members.filter(member => member.id !== bot.id && (mine.team < 0 || member.team !== mine.team));
  const danger = new Set(rivals.filter(member => !atlasBotSafe(atlas.places[member.place])).map(member => member.place));
  if (!carrier || carrier.id === bot.id) {
    const destination = carrier ? 0 : atlas.relic.place;
    return atlasBotPaths(atlas, mine.place, visited, carrier ? danger : undefined).get(destination)?.steps[0];
  }

  const carrierRoute = atlasBotPaths(atlas, carrier.place).get(0)?.steps ?? [];
  const path = atlasBotPaths(atlas, mine.place, visited);
  if (rivals.includes(carrier)) {
    const reachable = path.get(carrier.place);
    if (force >= 3 && reachable && reachable.steps.length <= steps && !atlasBotSafe(atlas.places[carrier.place])) {
      return reachable.steps[0];
    }
    // Prefer a reachable interception ahead of the carrier, leaving safe squares out.
    const options = carrierRoute.flatMap((place, index) => {
      const route = path.get(place);
      if (!route || atlasBotSafe(atlas.places[place])) return [];
      const late = Math.max(0, route.steps.length - steps);
      return [{ route, cost: late * 3 + index + route.steps.length * .35 }];
    }).sort((a, b) => a.cost - b.cost);
    return options[0]?.route.steps[0] ?? (options.length ? undefined : reachable?.steps[0]);
  }

  // Escort from a position near the next leg, and engage a nearby rival when possible.
  const threat = rivals.filter(member => carrierRoute.includes(member.place) && !atlasBotSafe(atlas.places[member.place]))
    .map(member => path.get(member.place))
    .filter(route => route && route.steps.length <= steps)
    .sort((a, b) => a.cost - b.cost)[0];
  if (force >= 3 && threat) return threat.steps[0];
  const focus = carrierRoute.find(place => !atlasBotSafe(atlas.places[place])) ?? carrier.place;
  return path.get(focus)?.steps[0];
}

function atlasBotDuel(atlas, bot) {
  if (atlas.resources.força < 3) return undefined;
  const carrier = atlas.members.find(member => member.id === atlas.relic.carrier);
  const targets = atlas.members.filter(member => atlas.duels[member.id]?.damage > 0 && !atlas.dueled.includes(member.id));
  return targets.find(member => member.id === carrier?.id) ??
    targets.find(member => member.life <= atlas.duels[member.id].damage) ??
    (carrier?.id === bot.id ? undefined : targets[0]);
}

function atlasBotTurn(room, bot) {
  const read = () => view(room, bot).atlas;
  const play = (action, extra = {}) => act(room, bot, { action, number: room.index + 1, ...extra });
  play('atlas-play-all');
  const start = read();
  const position = start.members.find(member => member.id === bot.id).place;
  const place = start.places[position];
  // A single recruitment keeps the bot developing its deck without stalling the turn.
  const offers = start.market.flatMap((id, slot) => Number.isInteger(id) && start.cards[id].cost <= start.resources.pesquisa
    ? [{ slot, card: start.cards[id] }] : []);
  if (start.expanded) {
    if (atlasBotSafe(place) && start.resources.pesquisa >= 1 &&
        start.members.find(member => member.id === bot.id).life < start.maxLife - 2) play('atlas-rest');
    const stock = read();
    const gear = stock.gear.market.flatMap((id, slot) => Number.isInteger(id) && stock.cards[id].cost <= stock.resources.pesquisa
      ? [{ slot, card: stock.cards[id] }] : []).sort((a, b) =>
      (b.card.effect[0] + b.card.effect[2]) - (a.card.effect[0] + a.card.effect[2]))[0];
    if (gear) play('atlas-buy', { slot: gear.slot, card: gear.card.id });
    else {
      const offer = offers.find(({ card }) => card.cost <= stock.resources.pesquisa);
      if (offer) play('atlas-recruit', { slot: offer.slot, card: offer.card.id });
    }
  } else {
    const offer = offers.sort((a, b) => (b.card.effect[0] + b.card.effect[2] - b.card.cost / 3) -
      (a.card.effect[0] + a.card.effect[2] - a.card.cost / 3))[0];
    if (offer) play('atlas-recruit', { slot: offer.slot, card: offer.card.id });
    if (atlasBotSafe(place) && start.resources.pesquisa - (offer?.card.cost ?? 0) >= 1 &&
        start.members.find(member => member.id === bot.id).life < start.maxLife - 2) play('atlas-rest');
  }

  const visited = new Set();
  for (let action = 0; action < 30 && room.phase === 'atlas-play'; action++) {
    const atlas = read();
    const mine = atlas.members.find(member => member.id === bot.id);
    if (!atlas.relic.carrier && atlas.relic.place === mine.place) {
      play('atlas-relic-take');
      visited.clear();
      continue;
    }
    const rival = atlasBotDuel(atlas, bot);
    if (rival) {
      play('atlas-duel', { target: rival.id });
      continue;
    }
    if (atlas.encounter && !atlas.encounter.readyAt && !atlas.encounter.tried && atlas.resources.força >= 2 &&
        atlas.encounter.power >= atlas.encounter.threat && atlas.relic.carrier !== bot.id) {
      play('atlas-hunt');
      continue;
    }
    if (!atlas.resources.passos) break;
    const to = atlasBotRoute(atlas, bot, visited);
    if (to === undefined) break;
    visited.add(mine.place);
    play('atlas-move', { to });
  }
  if (room.phase === 'atlas-play') play('atlas-end');
}

export function advanceAtlasFreeBots(room, human) {
  while (room.phase === 'atlas-play' && room.atlas.active !== human.id) {
    const bot = room.players.find(member => member.id === room.atlas.active);
    atlasBotTurn(room, bot);
  }
}
