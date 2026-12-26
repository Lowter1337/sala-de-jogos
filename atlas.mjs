import { applyMatchPause, matchPauseView } from './match-pause.mjs';
import { atlasExpansionSites, atlasExpansionLinks, atlasGearCatalog } from './atlas-expansion.mjs';

const atlasPlaces = [
  ['Porto-Aurora','porto','Costa'], ['Jardim Suspenso','abrigo','Mata'], ['Ponte das Copas','rota','Mata'], ['Gruta de Âmbar','jazida','Mata'], ['Coroa Verde','santuário','Mata'],
  ['Estação das Marés','rota','Costa'], ['Lago Espelhado','jazida','Maré'], ['Farol Afundado','santuário','Maré'], ['Cânion do Vapor','rota','Forja'], ['Fundição Antiga','jazida','Forja'],
  ['Mangue de Vidro','jazida','Maré'], ['Pátio dos Ventos','abrigo','Costa'], ['Encruzilhada','rota','Costa'], ['Vulcão Silente','santuário','Forja'], ['Trilha das Cinzas','rota','Forja'],
  ['Ilha das Brumas','rota','Maré'], ['Passo Estelar','jazida','Éter'], ['Observatório','santuário','Éter'], ['Campo Magnético','jazida','Éter'], ['Refúgio Lunar','abrigo','Éter'],
].map(([name, kind, region], id) => ({ id, name, kind, region, column: id % 5, row: Math.floor(id / 5) }));

const atlasScenarios = [
  { id: 'classic', name: 'Expedição clássica', description: 'Explore, cumpra contratos e some mais pontos.' },
  { id: 'relic', name: 'A Relíquia do Porto', description: 'Pegue a relíquia no Observatório e leve-a de volta ao Porto-Aurora. Se o portador cair em duelo, o objeto fica na casa.' },
];
const atlasRelicOrigin = 17;

const atlasLinks = [
  [0,1],[0,5],[1,2],[2,3],[2,7],[3,4],[3,8],[4,9],[5,6],[5,10],[6,7],[6,11],[7,12],[8,9],[8,13],[9,14],
  [10,11],[10,15],[11,12],[11,16],[12,13],[12,17],[13,14],[14,19],[15,16],[16,17],[17,18],[18,19],
];

const atlasAllPlaces = [...atlasPlaces, ...atlasExpansionSites];
const atlasAllLinks = [...atlasLinks, ...atlasExpansionLinks];
const atlasEras = ['Raízes', 'Marés', 'Forjas', 'Constelações'];
const atlasResources = ['passos','pesquisa','força','guarda'];
const atlasOpeningDeck = [0,0,0,1,1,1,2,2,3,4];
const atlasTurnDraw = 5;
const atlasStarters = [
  ['Bússola', [2,0,0,0]], ['Caderno', [0,2,0,0]], ['Vigia', [0,0,2,1]], ['Provisões', [1,1,0,0]], ['Escudo de campo', [0,0,0,2]],
].map(([name, effect], id) => ({ id, name, effect, cost: 0, era: -1 }));

const atlasCreatures = [
  ['Ramalho',3, [2,1,0,0]], ['Musgote',3,[0,2,0,2]], ['Triscasca',4,[1,0,3,0]], ['Vagalumeiro',4,[0,3,0,1],'draw'],
  ['Chifolha',5,[2,0,2,1]], ['Figueironte',6,[0,3,2,2],'heal'], ['Corujapá',5,[3,1,0,0],'draw'], ['Coração de Turfa',7,[2,3,1,2],'heal'],
  ['Arraialuz',3,[2,1,0,1]], ['Brumico',3,[1,2,0,0],'draw'], ['Espumor',4,[0,2,2,1]], ['Nacarino',4,[0,1,0,4]],
  ['Lumináutilo',5,[2,2,0,1],'draw'], ['Trombaré',5,[1,0,3,2]], ['Cascálea',6,[2,2,1,2],'heal'], ['Leviomanta',7,[3,1,3,2]],
  ['Cobreco',3,[0,2,2,0]], ['Flamilho',3,[2,0,2,0]], ['Fuliginim',4,[1,2,1,0],'draw'], ['Basaltouro',4,[0,0,4,1]],
  ['Ferravento',5,[3,0,2,1]], ['Calcíspora',5,[0,3,0,3],'heal'], ['Magmarraia',6,[2,1,4,0]], ['Colosso Vulcânico',7,[1,2,4,2]],
  ['Polvastro',3,[1,2,0,1]], ['Orbitatu',3,[0,2,1,2]], ['Lunágil',4,[3,1,0,0],'draw'], ['Cometim',4,[2,0,3,0]],
  ['Nebulince',5,[2,2,1,0],'draw'], ['Selenarca',5,[0,2,2,3],'heal'], ['Cervocéu',6,[3,2,1,2]], ['Serafim de Quasar',7,[2,2,3,2],'draw'],
].map(([name, cost, effect, bonus], i) => ({ id: i + atlasStarters.length, name, cost, effect, bonus, era: Math.floor(i / 8) }));
for (const [era, creatures] of [
  [['Fungolé',3,[1,2,0,1]],['Talhador de Casca',4,[0,2,3,0]],['Lótus de Pedra',5,[2,1,0,3],'heal'],['Faunara',6,[2,2,2,1],'draw']],
  [['Ostrilha',3,[0,2,0,2]],['Marimbúzio',4,[2,0,2,1]],['Salamoura',5,[1,3,1,1],'draw'],['Cavalo de Coral',6,[3,1,0,3],'heal']],
  [['Brasepim',3,[2,0,1,1]],['Garrafogo',4,[0,2,3,0]],['Carvoeiro Rubro',5,[1,1,3,1],'draw'],['Fênix de Latão',6,[2,1,3,1],'heal']],
  [['Astroli',3,[0,2,0,1],'draw'],['Rabiastro',4,[2,1,2,0]],['Bóson da Lua',5,[0,2,2,3]],['Sagiturno',6,[2,2,2,1],'draw']],
].entries()) {
  for (const [name, cost, effect, bonus] of creatures) {
    atlasCreatures.push({ id: atlasStarters.length + atlasCreatures.length, name, cost, effect, bonus, era });
  }
}
const atlasTypes = [
  { name: 'Raiz', ability: 'Passo Silvestre', text: '+2 passos ao jogar fora de uma área segura.' },
  { name: 'Maré', ability: 'Casulo de Espuma', text: '+2 guarda ao jogar com carga.' },
  { name: 'Forja', ability: 'Brasa Ritual', text: '+2 força ao jogar em um santuário.' },
  { name: 'Éter', ability: 'Ressonância Astral', text: '+1 pesquisa por selo conquistado, até +2.' },
];
const atlasEvolutionNames = [
  ['Ramalho Ancião', 'Musgote da Turfeira', 'Triscasca Serrano', 'Vagalumeiro Solar', 'Chifolha do Dossel', 'Figueironte Colossal', 'Corujapá da Névoa', 'Titã de Turfa', 'Fungolé do Bosque', 'Escultor da Floresta', 'Lótus Monolítico', 'Faunara Primordial'],
  ['Arraialuz Abissal', 'Brumico do Estuário', 'Espumor de Crista', 'Nacarino Imperial', 'Lumináutilo Faroleiro', 'Trombaré das Correntes', 'Cascálea Perolada', 'Leviomanta Celeste', 'Ostrilha Prisma', 'Marimbúzio Real', 'Salamoura das Fontes', 'Coralícorno'],
  ['Cobreco Fundidor', 'Flamilho da Caldeira', 'Fuliginim da Chaminé', 'Basaltouro de Obsidiana', 'Ferravento Incandescente', 'Calcíspora Vulcânica', 'Magmarraia Rubra', 'Colosso da Caldeira', 'Brasepim Ardente', 'Garrafogo da Fornalha', 'Carvoeiro de Magma', 'Fênix de Bronze'],
  ['Polvastro de Andrômeda', 'Orbitatu do Anel', 'Lunágil do Eclipse', 'Cometim da Cauda Dupla', 'Nebulince de Órion', 'Selenarca Regente', 'Cervocéu das Auroras', 'Serafim do Horizonte', 'Astroli de Antares', 'Rabiastro Boreal', 'Bóson do Eclipse', 'Sagiturno das Estrelas'],
];
const atlasByEra = [0, 0, 0, 0];
const atlasEvolutions = atlasCreatures.map(card => {
  card.trait = card.effect[2] >= 3 ? 'impeto' : card.effect[3] >= 2 ? 'casco' : card.bonus === 'heal' ? 'cura' : 'esquiva';
  const id = card.id + atlasCreatures.length;
  const name = atlasEvolutionNames[card.era][atlasByEra[card.era]++];
  card.evolution = { id, cost: card.cost >= 6 ? 4 : 3 };
  return { ...card, id, name, cost: null, evolution: undefined, evolvedFrom: card.id };
});
const atlasGear = atlasGearCatalog.map(([name,cost,effect,skill,text,icon], i) => ({
  id: atlasStarters.length + atlasCreatures.length + atlasEvolutions.length + i, era: -1, name, cost, effect, skill, text, icon,
}));
export const atlasCards = [...atlasStarters, ...atlasCreatures, ...atlasEvolutions, ...atlasGear];
const atlasStarterCreatures = ['Vagalumeiro', 'Brumico', 'Flamilho']
  .map(name => atlasCreatures.find(card => card.name === name).id);
const atlasRecruitable = atlasCreatures.filter(card => !atlasStarterCreatures.includes(card.id));
const atlasDurations = [
  { minutes: 40, label: 'Travessia', turns: 40 },
  { minutes: 75, label: 'Expedição', turns: 60 },
  { minutes: 120, label: 'Grande Jornada', turns: 80 },
];
const atlasContracts = [
  { name: 'Cartografia do Arquipélago', text: 'Visite 12 locais diferentes.', key: 'visits', goal: 12, points: 8 },
  { name: 'Guardião dos Santuários', text: 'Conquiste três selos diferentes.', key: 'seals', goal: 3, points: 9 },
  { name: 'Diário de Campo', text: 'Explore quatro jazidas diferentes.', key: 'surveys', goal: 4, points: 9 },
  { name: 'Aliança das Eras', text: 'Recrute criaturas das quatro gerações.', key: 'eras', goal: 4, points: 8 },
  { name: 'Rede de Refúgios', text: 'Registre carga em três locais seguros diferentes.', key: 'banks', goal: 3, points: 9 },
  { name: 'Coleção Viva', text: 'Recrute seis espécies diferentes.', key: 'recruits', goal: 6, points: 8 },
  { name: 'Operação de Resgate', text: 'Recupere 8 pontos de vida com cartas ou descansos.', key: 'healed', goal: 8, points: 10 },
  { name: 'Subida ao Éter', text: 'Visite cinco locais da região Éter.', key: 'ether', goal: 5, points: 7 },
];
const atlasWeather = [
  ['Mar calmo','Nenhum bônus de clima nesta rodada.'],
  ['Vento favorável','Todo mundo recebe +1 passo no início do turno.'],
  ['Ressonância','As jazidas rendem +1 ponto de carga.'],
  ['Neblina','Cada jogador recebe +2 de guarda no início do turno.'],
];
const atlasLife = 8;

function atlasTiming(profile, count) {
  const rounds = Math.max(1, Math.round(profile.turns / Math.max(2, count)));
  const tempo = Math.round(profile.minutes * 60 / (rounds * Math.max(2, count)));
  return { ...profile, rounds, tempo, seconds: tempo + 25 };
}

function atlasRound(room) {
  return Math.floor(room.index / room.players.length) + 1;
}

function atlasRemember(list, value) {
  if (!list.includes(value)) list.push(value);
}

function atlasHeal(member, amount) {
  const recovered = Math.min(atlasLife - member.life, amount);
  member.life += recovered;
  member.healed += recovered;
}

function atlasContractView(member, id) {
  const contract = atlasContracts[id];
  const progress = contract.key === 'healed' ? member.healed : member[contract.key].length;
  return { id, ...contract, progress: Math.min(progress, contract.goal), claimed: member.claimed.includes(id) };
}

function atlasShuffle(cards, randomInt) {
  for (let index = cards.length - 1; index > 0; index--) {
    const other = randomInt(index + 1);
    [cards[index], cards[other]] = [cards[other], cards[index]];
  }
  return cards;
}

function atlasDraw(member, count, randomInt) {
  while (count-- > 0) {
    if (!member.deck.length) member.deck = atlasShuffle(member.discard.splice(0), randomInt);
    if (member.deck.length) member.hand.push(member.deck.pop());
  }
}

function atlasPlayCard(match, member, index, randomInt) {
  const [id] = member.hand.splice(index, 1);
  const card = atlasCards[id];
  member.played.push(id);
  card.effect.forEach((amount, i) => { member.resources[i] += amount; });
  if (card.era >= 0) member.lead ??= id;
  if (card.bonus === 'draw') atlasDraw(member, 1, randomInt);
  if (card.bonus === 'heal') atlasHeal(member, 2);
  if (card.evolvedFrom !== undefined) {
    const place = atlasAllPlaces[member.place];
    if (card.era === 0 && !atlasSafe(place)) member.resources[0] += 2;
    if (card.era === 1 && member.cargo > 0) member.resources[3] += 2;
    if (card.era === 2 && place.kind === 'santuário') member.resources[2] += 2;
    if (card.era === 3) member.resources[1] += Math.min(2, member.seals.length);
  }
  if (!card.skill) return id;
  const place = atlasAllPlaces[member.place];
  const stats = member.resources;
  switch (card.skill) {
    case 'wild-path': if (!atlasSafe(place)) stats[0]++; break;
    case 'first-visit': if (member.firstVisits.includes(place.id)) stats[1]++; break;
    case 'duelist':
      if (Object.values(match.members).some(rival => rival !== member && rival.place === member.place &&
        (member.team < 0 || member.team !== rival.team))) stats[3]++;
      break;
    case 'prospector': if (place.kind === 'jazida') stats[1]++; break;
    case 'carrier': if (member.cargo) stats[3]++; break;
    case 'tide': if (place.region === 'Maré') atlasDraw(member, 1, randomInt); break;
    case 'heal': atlasHeal(member, 2); break;
    case 'loaded': if (member.cargo) stats[0]++; break;
    case 'draw': atlasDraw(member, 1, randomInt); break;
    case 'beacon': if (member.life <= 4) stats[3] += 2; break;
    case 'shrine': if (place.kind === 'santuário' || place.kind === 'covil') stats[2]++; break;
    case 'astral':
      if (place.region === 'Éter') stats[1]++;
      if (member.seals.length) stats[3]++;
      break;
    case 'shelter': if (atlasSafe(place)) atlasHeal(member, 1); break;
    case 'opening': if (member.played.length === 1) stats[0]++; break;
  }
  return id;
}

function atlasRefillGear(match) {
  for (let slot = 0; slot < match.gearMarket.length; slot++) {
    if (match.gearMarket[slot] === null) match.gearMarket[slot] = match.gearStock.pop() ?? null;
  }
}

function atlasBattleDraw(member, randomInt) {
  const previous = member.lead;
  if (previous !== undefined) member.battleDiscard.push(previous);
  if (!member.battleDeck.length) member.battleDeck = atlasShuffle(member.battleDiscard.splice(0), randomInt);
  if (member.battleDeck.length > 1 && member.battleDeck.at(-1) === previous) {
    const other = member.battleDeck.findIndex(id => id !== previous);
    const last = member.battleDeck.length - 1;
    if (other !== -1) [member.battleDeck[other], member.battleDeck[last]] = [member.battleDeck[last], member.battleDeck[other]];
  }
  member.lead = member.battleDeck.pop();
}

function atlasRefillWild(room, randomInt) {
  const match = room.atlas;
  const eras = { Mata: 0, Maré: 1, Forja: 2, Éter: 3 };
  for (const place of atlasExpansionSites.filter(site => site.kind === 'covil')) {
    const current = match.wild[place.id];
    if (current && (!current.readyAt || current.readyAt > atlasRound(room))) continue;
    const era = eras[place.region];
    if (!match.wildPacks[era].length) {
      match.wildPacks[era] = atlasShuffle(atlasRecruitable.filter(card => card.era === era && card.cost <= 5).map(card => card.id), randomInt);
    }
    match.wild[place.id] = { card: match.wildPacks[era].pop() };
  }
}

function atlasRefill(match) {
  // One visible slot per era, plus two slots sharing the four generations.
  for (let index = 0; index < match.market.length; index++) {
    if (match.market[index] !== null) continue;
    const era = index < 4 ? index : match.packs.findIndex((pack, offset) => pack.length && offset >= match.marketEra);
    const selected = era === -1 ? match.packs.findIndex(pack => pack.length) : era;
    if (selected === -1 || !match.packs[selected].length) continue;
    match.market[index] = match.packs[selected].pop();
    if (index >= 4) match.marketEra = (selected + 1) % 4;
  }
}

function atlasHistory(match, text) {
  match.log.unshift(text);
  match.log.length = Math.min(match.log.length, 18);
}

function atlasVisualEvent(match, event) {
  match.effects ??= [];
  match.effectCount = (match.effectCount ?? 0) + 1;
  match.effects.push({ ...event, id: match.effectCount });
  if (match.effects.length > 8) match.effects.shift();
}

function atlasStartTurn(room, randomInt) {
  const match = room.atlas;
  const actor = match.order[room.index % match.order.length];
  match.active = actor;
  delete match.resumeAt;
  const now = Date.now();
  match.until = now + match.timing.seconds * 1000;
  match.startedAt ??= now;
  const member = match.members[actor];
  member.resources = [match.weather === 1 ? 1 : 0, 0, 0, match.weather === 3 ? 2 : 0];
  member.dueled = [];
  member.rested = false;
  member.trimmed = false;
  member.evolved = false;
  if (match.expanded) {
    member.gearBought = 0;
    member.recruited = false;
    member.rotated = false;
    member.firstVisits = [];
    member.hunted = [];
    atlasRefillWild(room, randomInt);
  }
  atlasDraw(member, atlasTurnDraw, randomInt);
}

function atlasFinish(room) {
  room.phase = 'finished';
  room.atlas.finishedAt = Date.now();
  room.atlas.active = null;
}

function atlasEndTurn(room, randomInt) {
  const match = room.atlas;
  const member = match.members[match.active];
  member.discard.push(...member.hand.splice(0), ...member.played.splice(0));
  room.index++;
  if (room.index >= match.limit * match.order.length) {
    atlasFinish(room);
    return;
  }
  if (room.index % match.order.length === 0) {
    match.weather = match.fixedWeather ?? randomInt(atlasWeather.length);
    atlasHistory(match, 'Clima · ' + atlasWeather[match.weather][0]);
  }
  atlasStartTurn(room, randomInt);
}

function atlasScore(member, finished) {
  return member.banked + member.contractPoints + (finished ? Math.floor(member.cargo / 2) : 0);
}

function atlasSafe(place) {
  return place.kind === 'porto' || place.kind === 'abrigo';
}

function atlasTypeModifier(attackCard, defendCard) {
  const attackType = attackCard?.era;
  const defendType = defendCard?.era;
  let modifier = 0;
  if (attackType >= 0 && defendType >= 0) {
    if ((attackType + 1) % atlasTypes.length === defendType) modifier = 1;
    if ((defendType + 1) % atlasTypes.length === attackType) modifier = -1;
  }
  return modifier;
}

function atlasDuelPreview(attacker, defender) {
  const attackCard = atlasCards[attacker.lead];
  const defendCard = atlasCards[defender.lead];
  const modifier = atlasTypeModifier(attackCard, defendCard);
  const bonus = attacker.battleDeck ? Number(attackCard?.evolvedFrom !== undefined) +
    Number(attackCard?.trait === 'impeto' || (attackCard?.trait === 'esquiva' && modifier < 0)) : 0;
  const armor = defender.battleDeck ? Number(defendCard?.evolvedFrom !== undefined) + Number(defendCard?.trait === 'casco') : 0;
  const damage = Math.max(0, 2 + modifier + bonus - armor);
  const blocked = Math.min(damage, defender.resources[3]);
  return { modifier, blocked, damage: damage - blocked, bonus, armor };
}

function atlasWildPreview(member, wild) {
  const guardian = atlasCards[wild.card];
  const lead = atlasCards[member.lead];
  const modifier = atlasTypeModifier(lead, guardian);
  const power = 3 + modifier + Number(lead?.evolvedFrom !== undefined) +
    Number(lead?.trait === 'impeto' || (lead?.trait === 'esquiva' && modifier < 0));
  const threat = guardian.cost >= 5 ? 4 : 3;
  const recoil = power >= threat ? 0 : 2 - Number(lead?.trait === 'casco');
  const blocked = Math.min(recoil, member.resources[3]);
  return { ...wild, modifier, power, threat, blocked, damage: recoil - blocked, reward: threat };
}

export function atlasView(room, player) {
  const match = room.atlas;
  const finished = room.phase === 'finished';
  if (!match || room.phase === 'lobby') return { atlas: { scenarios: atlasScenarios, durations: atlasDurations.map(profile => atlasTiming(profile, room.players.length)) } };
  const mine = match.members[player.id];
  if (room.phase === 'atlas-starter') {
    return { atlas: {
      scenario: match.relic ? 'relic' : 'classic', cards: atlasCards, types: atlasTypes,
      starter: {
        options: atlasStarterCreatures, selected: mine.lead,
        ready: room.players.filter(({ id }) => match.members[id].lead !== undefined).map(({ id }) => id),
        deck: atlasOpeningDeck, draw: atlasTurnDraw,
      },
    } };
  }
  const members = room.players.map(({ id, name }) => {
    const { place, life, cargo, banked, seals, team, resources, deck, discard, contractPoints, lead } = match.members[id];
    return { id, name, place, life, cargo, banked, seals, team, contractPoints, lead, guard: resources[3], deck: deck.length, discard: discard.length, score: atlasScore(match.members[id], finished) };
  });
  const teams = match.teams.map((team, index) => ({
    ...team, score: members.filter(member => member.team === index).reduce((sum, member) => sum + member.score, 0),
  }));
  const ranking = teams.length ? teams : members;
  let winners = [];
  if (finished && match.relic) {
    const delivered = members.find(member => member.id === match.relic.deliveredBy);
    if (delivered) winners = [delivered.team >= 0 ? teams[delivered.team].name : delivered.name];
  } else if (finished) {
    const best = Math.max(...ranking.map(item => item.score));
    winners = ranking.filter(entry => entry.score === best).map(entry => entry.name);
  }
  const collection = {};
  for (const id of [...mine.deck, ...mine.discard, ...mine.hand, ...mine.played]) collection[id] = (collection[id] ?? 0) + 1;
  return {
    players: members.map(({ id, name, score }) => ({ id, name, score })),
    atlas: {
      places: match.expanded ? atlasAllPlaces : atlasPlaces, links: match.expanded ? atlasAllLinks : atlasLinks,
      expanded: Boolean(match.expanded), cards: atlasCards, eras: atlasEras, types: atlasTypes, members, teams,
      active: match.active, round: Math.min(match.limit, Math.floor(room.index / match.order.length) + 1),
      limit: match.limit, until: match.until, ...matchPauseView(match), weather: atlasWeather[match.weather], log: match.log,
      scenario: match.relic ? 'relic' : 'classic',
      relic: match.relic ? { ...match.relic, place: match.relic.carrier ? match.members[match.relic.carrier].place : match.relic.place } : undefined,
      timing: match.timing, startedAt: match.startedAt, finishedAt: match.finishedAt, pausedDuration: match.pausedDuration,
      effects: match.effects ?? [],
      maxLife: atlasLife, market: match.market, hand: mine.hand, played: mine.played,
      collection,
      battle: match.expanded ? { deck: mine.battleDeck.length, discard: mine.battleDiscard.length, rotated: mine.rotated ?? false,
        roster: [mine.lead, ...mine.battleDeck, ...mine.battleDiscard].sort((a,b) => a - b) } : undefined,
      gear: match.expanded ? { market: match.gearMarket, stock: match.gearStock.length, bought: mine.gearBought ?? 0, recruited: mine.recruited ?? false } : undefined,
      wildSites: match.expanded ? match.wild : undefined,
      encounter: match.wild?.[mine.place] ? { ...atlasWildPreview(mine, match.wild[mine.place]), tried: (mine.hunted ?? []).includes(mine.place) } : undefined,
      resources: Object.fromEntries(atlasResources.map((name, i) => [name, mine.resources[i]])),
      gathered: mine.gathered, dueled: mine.dueled, rested: mine.rested, trimmed: mine.trimmed,
      evolved: mine.evolved,
      duels: Object.fromEntries(members.filter(({ id, place, team }) => id !== player.id && place === mine.place &&
        !atlasSafe(atlasAllPlaces[place]) && (mine.team < 0 || mine.team !== team)).map(({ id }) => [id, atlasDuelPreview(mine, match.members[id])])),
      contracts: mine.contracts.map(id => atlasContractView(mine, id)),
      winners,
    },
  };
}

export function atlasAct(room, player, data, { requireGame, randomInt }) {
  const host = room.players[0] === player;
  if (data.action === 'reset') {
    requireGame(host && room.phase === 'finished', 'A partida ainda está em andamento.');
    room.atlas = undefined;
    room.phase = 'lobby';
    room.index = 0;
    return;
  }
  if (data.action === 'start') {
    requireGame(host && room.phase === 'lobby' && room.players.length >= 2, 'A sala precisa de pelo menos duas pessoas.');
    const profile = atlasDurations.find(({ minutes }) => minutes === data.atlasDuration);
    const legacy = [8,12,16].includes(data.atlasDuration);
    requireGame(profile || legacy, 'Escolha a duração da partida.');
    const timing = profile ? atlasTiming(profile, room.players.length) : { label: 'Clássica', rounds: data.atlasDuration, seconds: 150 };
    const scenario = data.atlasScenario ?? 'classic';
    requireGame(atlasScenarios.some(item => item.id === scenario), 'Escolha um cenário válido.');
    const teams = data.groupMembers ?? [];
    const expanded = !room.practice || room.practice.atlasFree || room.practice.atlasExpanded;
    const chooseStarter = !room.practice || room.practice.atlasFree || room.practice.atlasStarterLesson;
    const order = atlasShuffle(room.players.map(({ id }) => id), randomInt);
    room.atlas = {
      order, limit: timing.rounds, timing, weather: 0, expanded,
      log: scenario === 'relic' ? ['A relíquia está no Observatório. Levem-na ao Porto-Aurora.'] : ['Expedição iniciada no Porto-Aurora.'],
      relic: scenario === 'relic' ? { place: atlasRelicOrigin, carrier: null, deliveredBy: null } : undefined,
      market: Array(6).fill(null), marketEra: 0, effects: [], effectCount: 0,
      packs: atlasEras.map((_, era) => atlasShuffle(atlasRecruitable.filter(card => card.era === era).flatMap(({ id }) => [id, id]), randomInt)),
      teams: teams.map((members, index) => ({ members, name: 'Equipe ' + (index + 1) })),
      members: Object.fromEntries(order.map(id => [id, {
        place: 0, life: atlasLife, banked: 0, cargo: 0, seals: [], team: teams.findIndex(group => group.includes(id)),
        deck: atlasShuffle([...atlasOpeningDeck], randomInt),
        hand: [], played: [], discard: [], gathered: {}, dueled: [], rested: false, trimmed: false, resources: [0,0,0,0],
        contracts: atlasShuffle(atlasContracts.map((_, id) => id), randomInt).slice(0,2),
        claimed: [], contractPoints: 0, visits: [0], surveys: [], eras: [], banks: [], recruits: [], healed: 0, ether: [],
      }])),
    };
    if (expanded) {
      const match = room.atlas;
      match.gearMarket = Array(5).fill(null);
      match.gearStock = atlasShuffle(atlasGear.flatMap(({ id }) => [id, id, id]), randomInt);
      match.wild = {};
      match.wildPacks = atlasEras.map(() => []);
      for (const member of Object.values(match.members)) {
        member.battleDeck = chooseStarter ? [] : atlasShuffle(atlasEras.map((_, era) => atlasRecruitable.find(card => card.era === era).id), randomInt);
        member.battleDiscard = [];
        if (!chooseStarter) atlasBattleDraw(member, randomInt);
      }
      atlasRefillGear(match);
    }
    room.index = 0;
    atlasRefill(room.atlas);
    room.phase = chooseStarter ? 'atlas-starter' : 'atlas-play';
    if (chooseStarter) return;
    atlasStartTurn(room, randomInt);
    return;
  }
  if (room.phase === 'atlas-starter') {
    const match = room.atlas;
    const member = match.members[player.id];
    requireGame(data.action === 'atlas-starter' && data.number === 1 && atlasStarterCreatures.includes(data.card), 'Escolha uma das três criaturas iniciais.');
    requireGame(member.lead === undefined, 'Sua criatura inicial já foi escolhida.');
    member.lead = data.card;
    if (Object.values(match.members).every(candidate => candidate.lead !== undefined)) {
      room.phase = 'atlas-play';
      atlasStartTurn(room, randomInt);
    }
    return;
  }
  requireGame(room.phase === 'atlas-play' && data.number === room.index + 1, 'Este turno já terminou.');
  const match = room.atlas;
  const now = Date.now();
  if (applyMatchPause(room, match, player, data, 'atlas', requireGame, now)) {
    if (data.action === 'atlas-pause') atlasHistory(match, 'O anfitrião pausou a expedição.');
    if (data.action === 'atlas-resume') atlasHistory(match, 'O anfitrião iniciou a contagem para retomar.');
    return;
  }
  if (data.action === 'atlas-timeout') {
    requireGame(now >= match.until, 'O prazo deste turno ainda não terminou.');
    atlasHistory(match, 'Tempo de turno esgotado.');
    return atlasEndTurn(room, randomInt);
  }
  requireGame(match.active === player.id, 'Aguarde sua vez.');
  requireGame(now < match.until, 'O tempo acabou. Avance o turno expirado.');
  const member = match.members[player.id];
  const stats = member.resources;
  const place = atlasAllPlaces[member.place];
  switch (data.action) {
    case 'atlas-play': {
      const index = member.hand.indexOf(data.card);
      requireGame(index !== -1, 'Esta carta não está na sua mão.');
      const id = atlasPlayCard(match, member, index, randomInt);
      if (match.expanded) atlasVisualEvent(match, { kind: 'gear', player: player.id, card: id, count: 1, place: place.id });
      break;
    }
    case 'atlas-play-all': {
      const played = [];
      while (member.hand.length) played.push(atlasPlayCard(match, member, 0, randomInt));
      if (match.expanded && played.length) atlasVisualEvent(match, { kind: 'gear', player: player.id, card: played.at(-1), count: played.length, place: place.id });
      break;
    }
    case 'atlas-buy': {
      const id = Number.isInteger(data.slot) && match.gearMarket?.[data.slot];
      requireGame(Number.isInteger(id) && id === data.card && member.gearBought < 2, 'Escolha uma oferta da loja. Limite de duas compras por turno.');
      const card = atlasCards[id];
      requireGame(stats[1] >= card.cost, 'Pesquisa insuficiente.');
      stats[1] -= card.cost;
      member.gearBought++;
      member.discard.push(id);
      match.gearMarket[data.slot] = null;
      atlasRefillGear(match);
      atlasHistory(match, player.name + ' comprou ' + card.name + ' na loja.');
      break;
    }
    case 'atlas-recruit': {
      const id = match.market[data.slot];
      requireGame(Number.isInteger(id) && id === data.card, 'Essa oferta não está disponível.');
      const card = atlasCards[id];
      requireGame(stats[1] >= card.cost && (!match.expanded || !member.recruited), 'Recrute até uma criatura por turno com pesquisa suficiente.');
      stats[1] -= card.cost;
      (match.expanded ? member.battleDiscard : member.discard).push(id);
      member.recruited = true;
      atlasRemember(member.eras, card.era);
      atlasRemember(member.recruits, id);
      match.market[data.slot] = null;
      atlasRefill(match);
      atlasHistory(match, player.name + ' recrutou ' + card.name + '.');
      break;
    }
    case 'atlas-lead': {
      const { card } = data;
      requireGame(!match.expanded && member.played.includes(card) && atlasCards[card].era >= 0, 'Escolha uma criatura que você jogou neste turno.');
      member.lead = card;
      break;
    }
    case 'atlas-rotate':
      requireGame(match.expanded && !member.rotated && stats[1] >= 1 &&
        member.battleDeck.length + member.battleDiscard.length > 0, 'Troque a criatura por 1 de pesquisa, uma vez por turno.');
      stats[1]--;
      member.rotated = true;
      atlasBattleDraw(member, randomInt);
      break;
    case 'atlas-evolve': {
      const { card } = data;
      const index = member.played.indexOf(card);
      const eligible = match.expanded ? card === member.lead : index >= 0;
      const evolution = eligible && atlasCards[card]?.evolution;
      requireGame(evolution && !member.evolved && (atlasSafe(place) || place.kind === 'santuário') && stats[1] >= evolution.cost,
        'Evolua sua criatura em um porto, abrigo ou santuário, uma vez por turno, com pesquisa suficiente.');
      stats[1] -= evolution.cost;
      member.evolved = true;
      if (!match.expanded) {
        member.played.splice(index, 1);
        member.discard.push(evolution.id);
      }
      if (member.lead === card) member.lead = evolution.id;
      atlasHistory(match, player.name + ' evoluiu ' + atlasCards[card].name + ' para ' + atlasCards[evolution.id].name + '.');
      atlasVisualEvent(match, { kind: 'evolution', player: player.id, from: card, to: evolution.id });
      break;
    }
    case 'atlas-relic-take': {
      const relic = match.relic;
      requireGame(relic && !relic.carrier && relic.place === member.place, 'A relíquia não está disponível nesta casa.');
      relic.carrier = player.id;
      atlasHistory(match, player.name + ' pegou a relíquia em ' + place.name + '.');
      break;
    }
    case 'atlas-relic-pass': {
      const relic = match.relic;
      const target = typeof data.target === 'string' && Object.hasOwn(match.members, data.target) ? match.members[data.target] : undefined;
      requireGame(relic?.carrier === player.id && target && data.target !== player.id && member.team >= 0 &&
        member.team === target.team && member.place === target.place && place.kind === 'abrigo',
        'Só é possível passar a relíquia para um aliado no mesmo abrigo.');
      relic.carrier = data.target;
      atlasHistory(match, player.name + ' passou a relíquia para ' + room.players.find(other => other.id === data.target).name + '.');
      break;
    }
    case 'atlas-move': {
      const next = (match.expanded ? atlasAllPlaces : atlasPlaces)[data.to];
      const links = match.expanded ? atlasAllLinks : atlasLinks;
      requireGame(Number.isInteger(data.to) && next && links.some(([a,b]) => (a === place.id && b === next.id) || (b === place.id && a === next.id)), 'Escolha um local ligado à sua posição.');
      requireGame(stats[0] >= 1, 'Você precisa de um passo.');
      stats[0]--;
      member.place = next.id;
      if (match.expanded && !member.visits.includes(next.id)) member.firstVisits.push(next.id);
      atlasRemember(member.visits, next.id);
      if (next.region === 'Éter') atlasRemember(member.ether, next.id);
      if (next.id === 0 && match.relic?.carrier === player.id) {
        match.relic.deliveredBy = player.id;
        match.relic.place = 0;
        atlasHistory(match, player.name + ' entregou a relíquia no Porto-Aurora.');
        atlasFinish(room);
      }
      break;
    }
    case 'atlas-survey': {
      requireGame(place.kind === 'jazida' && (member.gathered[place.id] ?? 0) <= atlasRound(room) && stats[1] >= 2, 'A jazida pede 2 de pesquisa. Depois da coleta, aguarde três rodadas para explorar esse local outra vez.');
      stats[1] -= 2;
      member.gathered[place.id] = atlasRound(room) + 3;
      atlasRemember(member.surveys, place.id);
      member.cargo += place.region === 'Éter' ? 5 : 4;
      if (match.weather === 2) member.cargo++;
      atlasHistory(match, player.name + ' explorou ' + place.name + '.');
      break;
    }
    case 'atlas-seal': {
      requireGame(place.kind === 'santuário' && !member.seals.includes(place.id) && stats[2] >= 3, 'O santuário pede 3 de força e concede um selo por jogador.');
      stats[2] -= 3;
      member.seals.push(place.id);
      member.cargo += 7;
      if (member.seals.length === 4) member.cargo += 8;
      atlasHistory(match, player.name + ' conquistou o selo de ' + place.name + '.');
      break;
    }
    case 'atlas-hunt': {
      const wild = match.wild?.[place.id];
      requireGame(wild && !wild.readyAt && !member.hunted.includes(place.id) && stats[2] >= 2,
        'Para enfrentar um guardião disponível, use 2 de força e tente uma vez por turno neste local.');
      const { power, threat, reward, damage, blocked } = atlasWildPreview(member, wild);
      const won = power >= threat;
      stats[2] -= 2;
      member.hunted.push(place.id);
      const guardian = atlasCards[wild.card];
      if (won) {
        member.cargo += reward;
        if (atlasCards[member.lead]?.trait === 'cura') atlasHeal(member, 1);
        wild.readyAt = atlasRound(room) + 2;
        atlasHistory(match, player.name + ' venceu ' + guardian.name + ' e ganhou ' + reward + ' de carga.');
      } else {
        stats[3] -= blocked;
        member.life -= damage;
        atlasHistory(match, guardian.name + ' resistiu ao ataque de ' + player.name + ' · ' + damage + ' de dano.');
        if (member.life <= 0) {
          if (match.relic?.carrier === player.id) {
            match.relic.carrier = null;
            match.relic.place = place.id;
          }
          member.place = 0;
          member.life = atlasLife;
          member.cargo = Math.floor(member.cargo / 2);
          atlasHistory(match, player.name + ' voltou ao porto após cair no covil.');
        }
      }
      atlasVisualEvent(match, { kind: 'hunt', player: player.id, card: wild.card, place: place.id, won });
      atlasBattleDraw(member, randomInt);
      break;
    }
    case 'atlas-bank':
      requireGame(atlasSafe(place) && member.cargo > 0, 'Leve carga ao porto ou a um abrigo para registrar os pontos.');
      member.banked += member.cargo;
      atlasRemember(member.banks, place.id);
      atlasHistory(match, player.name + ' registrou ' + member.cargo + ' pontos.');
      member.cargo = 0;
      break;
    case 'atlas-rest':
      requireGame(atlasSafe(place) && !member.rested && member.life < atlasLife && stats[1] >= 1, 'Descanse no abrigo ou porto por 1 de pesquisa, uma vez por turno.');
      stats[1]--;
      member.rested = true;
      atlasHeal(member, 3);
      break;
    case 'atlas-trim': {
      const card = data.card;
      const index = member.played.indexOf(card);
      const total = member.deck.length + member.discard.length + member.hand.length + member.played.length;
      requireGame(atlasSafe(place) && !member.trimmed && stats[1] >= 2 && total > 7 && index >= 0 &&
        atlasCards[card].era === -1, 'Em um local seguro, retire um equipamento já jogado por 2 de pesquisa. O baralho deve ficar com pelo menos sete cartas.');
      stats[1] -= 2;
      member.trimmed = true;
      member.played.splice(index, 1);
      atlasHistory(match, player.name + ' aposentou ' + atlasCards[card].name + '.');
      break;
    }
    case 'atlas-duel': {
      requireGame(typeof data.target === 'string' && room.players.some(candidate => candidate.id === data.target && candidate.id !== player.id), 'Escolha um adversário.');
      const target = match.members[data.target];
      const rival = room.players.find(candidate => candidate.id === data.target);
      requireGame(!atlasSafe(place) && target.place === place.id && (member.team < 0 || member.team !== target.team), 'Duele com um adversário no mesmo local fora de áreas seguras.');
      requireGame(!member.dueled.includes(rival.id) && stats[2] >= 3, 'O duelo pede 3 de força e pode ocorrer uma vez por rival a cada turno.');
      stats[2] -= 3;
      member.dueled.push(rival.id);
      const { modifier, blocked, damage } = atlasDuelPreview(member, target);
      target.resources[3] -= blocked;
      target.life -= damage;
      if (modifier > 0) atlasVisualEvent(match, {
        kind: 'advantage', player: player.id, target: rival.id, attackerCard: member.lead, defenderCard: target.lead,
        place: place.id, damage, blocked,
      });
      else atlasVisualEvent(match, { kind: 'duel' });
      if (target.life <= 0) {
        if (match.relic?.carrier === rival.id) {
          match.relic.carrier = null;
          match.relic.place = place.id;
          atlasHistory(match, rival.name + ' deixou a relíquia cair em ' + place.name + '.');
        }
        member.cargo += Math.ceil(target.cargo / 2) + 2;
        target.cargo = Math.floor(target.cargo / 2);
        target.place = 0;
        target.life = atlasLife;
        atlasHistory(match, player.name + ' venceu o confronto contra ' + rival.name + ', que retornou ao porto.');
      } else {
        atlasHistory(match, player.name + ' desafiou ' + rival.name + ' e causou ' + damage + ' de dano.');
      }
      if (match.expanded) {
        if (damage > 0 && atlasCards[member.lead]?.trait === 'cura') atlasHeal(member, 1);
        atlasBattleDraw(member, randomInt);
        atlasBattleDraw(target, randomInt);
      }
      break;
    }
    case 'atlas-end':
      atlasEndTurn(room, randomInt);
      break;
    default:
      requireGame(false, 'Ação desconhecida.');
  }
  for (const id of member.contracts) {
    const contract = atlasContractView(member, id);
    if (contract.claimed || contract.progress < contract.goal) continue;
    member.claimed.push(id);
    member.contractPoints += contract.points;
    atlasHistory(match, player.name + ' concluiu ' + contract.name + ' (+' + contract.points + ' pts).');
  }
}
