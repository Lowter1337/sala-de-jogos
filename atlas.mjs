const atlasPlaces = [
  ['Porto-Aurora','porto','Costa'], ['Jardim Suspenso','abrigo','Mata'], ['Ponte das Copas','rota','Mata'], ['Gruta de Âmbar','jazida','Mata'], ['Coroa Verde','santuário','Mata'],
  ['Estação das Marés','rota','Costa'], ['Lago Espelhado','jazida','Maré'], ['Farol Afundado','santuário','Maré'], ['Cânion do Vapor','rota','Forja'], ['Fundição Antiga','jazida','Forja'],
  ['Mangue de Vidro','jazida','Maré'], ['Pátio dos Ventos','abrigo','Costa'], ['Encruzilhada','rota','Costa'], ['Vulcão Silente','santuário','Forja'], ['Trilha das Cinzas','rota','Forja'],
  ['Ilha das Brumas','rota','Maré'], ['Passo Estelar','jazida','Éter'], ['Observatório','santuário','Éter'], ['Campo Magnético','jazida','Éter'], ['Refúgio Lunar','abrigo','Éter'],
].map(([name, kind, region], id) => ({ id, name, kind, region, column: id % 5, row: Math.floor(id / 5) }));

const atlasLinks = [
  [0,1],[0,5],[1,2],[2,3],[2,7],[3,4],[3,8],[4,9],[5,6],[5,10],[6,7],[6,11],[7,12],[8,9],[8,13],[9,14],
  [10,11],[10,15],[11,12],[11,16],[12,13],[12,17],[13,14],[14,19],[15,16],[16,17],[17,18],[18,19],
];

const atlasEras = ['Raízes', 'Marés', 'Forjas', 'Constelações'];
const atlasResources = ['passos','pesquisa','força','guarda'];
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
const atlasCards = [...atlasStarters, ...atlasCreatures];
const atlasDurations = [8,12,16];
const atlasWeather = [
  ['Mar calmo','Nenhum bônus de clima nesta rodada.'],
  ['Vento favorável','Todo mundo recebe +1 passo no início do turno.'],
  ['Ressonância','As jazidas rendem +1 ponto de carga.'],
  ['Neblina','Cada jogador recebe +2 de guarda no início do turno.'],
];
const atlasLife = 8;
const atlasTurnMs = 150_000;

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

function atlasPlayCard(member, index, randomInt) {
  const [id] = member.hand.splice(index, 1);
  const card = atlasCards[id];
  member.played.push(id);
  card.effect.forEach((amount, i) => { member.resources[i] += amount; });
  if (card.bonus === 'draw') atlasDraw(member, 1, randomInt);
  if (card.bonus === 'heal') member.life = Math.min(atlasLife, member.life + 2);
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

function atlasStartTurn(room, randomInt) {
  const match = room.atlas;
  const actor = match.order[room.index % match.order.length];
  match.active = actor;
  match.until = Date.now() + atlasTurnMs;
  const member = match.members[actor];
  member.resources = [match.weather === 1 ? 1 : 0, 0, 0, match.weather === 3 ? 2 : 0];
  member.gathered = [];
  member.dueled = [];
  member.rested = false;
  atlasDraw(member, 5, randomInt);
}

function atlasEndTurn(room, randomInt) {
  const match = room.atlas;
  const member = match.members[match.active];
  member.discard.push(...member.hand.splice(0), ...member.played.splice(0));
  room.index++;
  if (room.index >= match.limit * match.order.length) {
    room.phase = 'finished';
    match.active = null;
    return;
  }
  if (room.index % match.order.length === 0) {
    match.weather = randomInt(atlasWeather.length);
    atlasHistory(match, 'Clima · ' + atlasWeather[match.weather][0]);
  }
  atlasStartTurn(room, randomInt);
}

function atlasScore(member, finished) {
  return member.banked + (finished ? Math.floor(member.cargo / 2) : 0);
}

function atlasSafe(place) {
  return place.kind === 'porto' || place.kind === 'abrigo';
}

export function atlasView(room, player) {
  const match = room.atlas;
  const finished = room.phase === 'finished';
  if (!match || room.phase === 'lobby') return { atlas: { durations: atlasDurations } };
  const mine = match.members[player.id];
  const members = room.players.map(({ id, name }) => {
    const { place, life, cargo, banked, seals, team, resources, deck, discard } = match.members[id];
    return { id, name, place, life, cargo, banked, seals, team, guard: resources[3], deck: deck.length, discard: discard.length, score: atlasScore(match.members[id], finished) };
  });
  const teams = match.teams.map((team, index) => ({
    ...team, score: members.filter(member => member.team === index).reduce((sum, member) => sum + member.score, 0),
  }));
  const ranking = teams.length ? teams : members;
  const collection = {};
  for (const id of [...mine.deck, ...mine.discard, ...mine.hand, ...mine.played]) collection[id] = (collection[id] ?? 0) + 1;
  return {
    players: members.map(({ id, name, score }) => ({ id, name, score })),
    atlas: {
      places: atlasPlaces, links: atlasLinks, cards: atlasCards, eras: atlasEras, members, teams,
      active: match.active, round: Math.min(match.limit, Math.floor(room.index / match.order.length) + 1),
      limit: match.limit, until: match.until, weather: atlasWeather[match.weather], log: match.log,
      maxLife: atlasLife, market: match.market, hand: mine.hand, played: mine.played,
      collection,
      resources: Object.fromEntries(atlasResources.map((name, i) => [name, mine.resources[i]])),
      gathered: mine.gathered, dueled: mine.dueled, rested: mine.rested,
      winners: finished ? ranking.filter(entry => entry.score === Math.max(...ranking.map(item => item.score))).map(entry => entry.name) : [],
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
    requireGame(atlasDurations.includes(data.atlasDuration), 'Escolha a duração da partida.');
    const teams = data.groupMembers ?? [];
    const order = atlasShuffle(room.players.map(({ id }) => id), randomInt);
    room.atlas = {
      order, limit: data.atlasDuration, weather: 0, log: ['Expedição iniciada no Porto-Aurora.'],
      market: Array(6).fill(null), marketEra: 0,
      packs: atlasEras.map((_, era) => atlasShuffle(atlasCreatures.filter(card => card.era === era).flatMap(({ id }) => [id, id]), randomInt)),
      teams: teams.map((members, index) => ({ members, name: 'Equipe ' + (index + 1) })),
      members: Object.fromEntries(order.map(id => [id, {
        place: 0, life: atlasLife, banked: 0, cargo: 0, seals: [], team: teams.findIndex(group => group.includes(id)),
        deck: atlasShuffle([0,0,0,1,1,1,2,2,3,4], randomInt),
        hand: [], played: [], discard: [], gathered: [], dueled: [], rested: false, resources: [0,0,0,0],
      }])),
    };
    room.index = 0;
    room.phase = 'atlas-play';
    atlasRefill(room.atlas);
    atlasStartTurn(room, randomInt);
    return;
  }
  requireGame(room.phase === 'atlas-play' && data.number === room.index + 1, 'Este turno já terminou.');
  const match = room.atlas;
  if (data.action === 'atlas-timeout') {
    requireGame(Date.now() >= match.until, 'O prazo deste turno ainda não terminou.');
    atlasHistory(match, 'Tempo de turno esgotado.');
    return atlasEndTurn(room, randomInt);
  }
  requireGame(match.active === player.id, 'Aguarde sua vez.');
  requireGame(Date.now() < match.until, 'O tempo acabou. Avance o turno expirado.');
  const member = match.members[player.id];
  const stats = member.resources;
  const place = atlasPlaces[member.place];
  switch (data.action) {
    case 'atlas-play': {
      const index = member.hand.indexOf(data.card);
      requireGame(index !== -1, 'Esta carta não está na sua mão.');
      atlasPlayCard(member, index, randomInt);
      break;
    }
    case 'atlas-play-all':
      while (member.hand.length) atlasPlayCard(member, 0, randomInt);
      break;
    case 'atlas-recruit': {
      const id = match.market[data.slot];
      requireGame(Number.isInteger(id) && id === data.card, 'Essa oferta não está disponível.');
      const card = atlasCards[id];
      requireGame(stats[1] >= card.cost, 'Pesquisa insuficiente.');
      stats[1] -= card.cost;
      member.discard.push(id);
      match.market[data.slot] = null;
      atlasRefill(match);
      atlasHistory(match, player.name + ' recrutou ' + card.name + '.');
      break;
    }
    case 'atlas-move': {
      const next = atlasPlaces[data.to];
      requireGame(Number.isInteger(data.to) && next && atlasLinks.some(([a,b]) => (a === place.id && b === next.id) || (b === place.id && a === next.id)), 'Escolha um local ligado à sua posição.');
      requireGame(stats[0] >= 1, 'Você precisa de um passo.');
      stats[0]--;
      member.place = next.id;
      break;
    }
    case 'atlas-survey': {
      requireGame(place.kind === 'jazida' && !member.gathered.includes(place.id) && stats[1] >= 2, 'A jazida pede 2 de pesquisa e pode ser explorada uma vez por turno.');
      stats[1] -= 2;
      member.gathered.push(place.id);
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
    case 'atlas-bank':
      requireGame(atlasSafe(place) && member.cargo > 0, 'Leve carga ao porto ou a um abrigo para registrar os pontos.');
      member.banked += member.cargo;
      atlasHistory(match, player.name + ' registrou ' + member.cargo + ' pontos.');
      member.cargo = 0;
      break;
    case 'atlas-rest':
      requireGame(atlasSafe(place) && !member.rested && member.life < atlasLife && stats[1] >= 1, 'Descanse no abrigo ou porto por 1 de pesquisa, uma vez por turno.');
      stats[1]--;
      member.rested = true;
      member.life = Math.min(atlasLife, member.life + 3);
      break;
    case 'atlas-duel': {
      requireGame(typeof data.target === 'string' && room.players.some(candidate => candidate.id === data.target && candidate.id !== player.id), 'Escolha um adversário.');
      const target = match.members[data.target];
      const rival = room.players.find(candidate => candidate.id === data.target);
      requireGame(!atlasSafe(place) && target.place === place.id && (member.team < 0 || member.team !== target.team), 'Duele com um adversário no mesmo local fora de áreas seguras.');
      requireGame(!member.dueled.includes(rival.id) && stats[2] >= 3, 'O duelo pede 3 de força e pode ocorrer uma vez por rival a cada turno.');
      stats[2] -= 3;
      member.dueled.push(rival.id);
      const shield = Math.min(2, target.resources[3]);
      target.resources[3] -= shield;
      target.life -= 2 - shield;
      if (target.life <= 0) {
        member.cargo += Math.ceil(target.cargo / 2) + 2;
        target.cargo = Math.floor(target.cargo / 2);
        target.place = 0;
        target.life = atlasLife;
        atlasHistory(match, player.name + ' venceu o confronto contra ' + rival.name + ', que retornou ao porto.');
      } else {
        atlasHistory(match, player.name + ' desafiou ' + rival.name + ' e causou ' + (2 - shield) + ' de dano.');
      }
      break;
    }
    case 'atlas-end':
      atlasEndTurn(room, randomInt);
      break;
    default:
      requireGame(false, 'Ação desconhecida.');
  }
}
