import { applyMatchPause, matchPauseView } from './match-pause.mjs';

const cityRoles = {
  citizen: { name: 'Morador', team: 'cidade', text: 'Observe a discussão e ajude a cidade a descobrir os membros da máfia.' },
  mafia: { name: 'Máfia', team: 'mafia', text: 'À noite, indique um alvo. De dia, tente convencer a cidade a votar em outra pessoa.' },
  doctor: { name: 'Médico', team: 'cidade', text: 'À noite, proteja alguém. Você pode se proteger, mas não pode escolher a mesma pessoa em noites seguidas.' },
  detective: { name: 'Detetive', team: 'cidade', text: 'À noite, descubra se uma pessoa pertence à máfia. Só você vê o resultado.' },
  witch: { name: 'Bruxa', team: 'cidade', text: 'Tem uma poção para salvar o alvo da máfia e outra para eliminar alguém. Use no máximo uma por noite.' },
  cupid: { name: 'Cupido', team: 'cidade', text: 'Na primeira noite, una duas pessoas. Se uma sair da partida, a outra também sai.' },
  jester: { name: 'Bobo da Corte', team: 'solo', text: 'Vença sozinho se a cidade eliminar você na votação. Sair à noite ou pelo vínculo não conta.' },
};
const cityExtraRoles = ['witch', 'cupid', 'jester'];
const cityTalkTimes = [45, 75, 120];
const cityPhaseSeconds = { 'city-vote': 40 };
function cityNightPlan(match) {
  const extras = match.extras ?? [];
  return ['opening', ...(match.day === 1 && extras.includes('cupid') ? ['cupid'] : []),
    'mafia', 'doctor', 'detective', ...(extras.includes('witch') ? ['witch'] : [])];
}

function cityNightRole(match) { return cityNightPlan(match)[match.nightStep]; }

function cityMinimum(extras) {
  return 4 + extras.length + (extras.length === 3 ? 1 : 0);
}

function cityPhase(room, phase) {
  room.phase = phase;
  room.index++;
  const nightRole = cityNightRole(room.city);
  const seconds = phase === 'city-night' ? ({ opening: 5, cupid: 24, witch: 22 }[nightRole] ?? 18) : cityPhaseSeconds[phase] ?? room.city.talkTime;
  delete room.city.resumeAt;
  room.city.until = Date.now() + 1000 * seconds;
}

function cityAlive(room) {
  return room.players.filter(player => room.city.alive.includes(player.id));
}

function cityAllowedTargets(room, id) {
  const match = room.city;
  const role = match.roles[id];
  if (!match.alive.includes(id) || role !== cityNightRole(match)) return [];
  return match.alive.filter(target => {
    if (role === 'mafia') return match.roles[target] !== 'mafia';
    if (role === 'doctor') return target !== match.lastProtected;
    if (role === 'cupid') return true;
    if (role === 'witch') return target !== id || (match.potions.save && cityMafiaVictim(match) === id);
    return target !== id;
  });
}

function cityMafiaVictim(match) {
  const choices = Object.fromEntries(Object.entries(match.night).filter(([id]) => match.roles[id] === 'mafia'));
  const victim = cityTally(choices).winner;
  const protectedId = match.alive.find(id => match.roles[id] === 'doctor');
  return victim && victim !== match.night[protectedId] ? victim : null;
}

function cityEliminate(match, targets) {
  const removed = [...new Set(targets.filter(id => id && match.alive.includes(id)))];
  const linked = match.linked ?? [];
  if (linked.some(id => removed.includes(id))) {
    for (const id of linked) if (match.alive.includes(id) && !removed.includes(id)) removed.push(id);
  }
  match.alive = match.alive.filter(id => !removed.includes(id));
  return { eliminated: removed[0] ?? null, also: removed.slice(1) };
}

function cityTally(choices) {
  const tally = {};
  for (const target of Object.values(choices)) tally[target] = (tally[target] ?? 0) + 1;
  const ranked = Object.entries(tally).sort((a, b) => b[1] - a[1]);
  return { tally, winner: ranked.length && ranked[0][1] !== ranked[1]?.[1] ? ranked[0][0] : null };
}

function cityCheckWin(room) {
  const match = room.city;
  const mafia = match.alive.filter(id => match.roles[id] === 'mafia').length;
  if (!match.winner && !mafia) match.winner = 'cidade';
  else if (!match.winner && mafia >= match.alive.length - mafia) match.winner = 'mafia';
  if (!match.winner) return false;
  room.phase = 'finished';
  room.index++;
  match.until = null;
  return true;
}

function cityResolveNight(room) {
  const match = room.city;
  const alive = cityAlive(room);
  const victim = cityMafiaVictim(match);
  const doctor = alive.find(player => match.roles[player.id] === 'doctor');
  const detective = alive.find(player => match.roles[player.id] === 'detective');
  const protectedId = doctor && match.night[doctor.id];
  const investigated = detective && match.night[detective.id];
  match.lastProtected = protectedId ?? null;
  if (investigated) match.reports.unshift({ day: match.day, target: investigated, mafia: match.roles[investigated] === 'mafia' });
  const removed = cityEliminate(match, [match.witchSaved === victim ? null : victim, match.witchPoisoned]);
  match.log.unshift({ day: match.day, kind: 'night', ...removed });
  match.witchSaved = null;
  match.witchPoisoned = null;
  match.night = {};
  if (!cityCheckWin(room)) cityPhase(room, 'city-discuss');
}

function cityAdvanceNight(room) {
  room.city.nightStep++;
  if (room.city.nightStep < cityNightPlan(room.city).length) cityPhase(room, 'city-night');
  else cityResolveNight(room);
}

function cityResolveVote(room) {
  const match = room.city;
  const { tally, winner } = cityTally(match.votes);
  const eliminated = winner && winner !== 'abstain' ? winner : null;
  const removed = cityEliminate(match, [eliminated]);
  if (eliminated && match.roles[eliminated] === 'jester') match.winner = 'jester';
  match.log.unshift({ day: match.day, kind: 'vote', ...removed, tally });
  match.votes = {};
  if (!cityCheckWin(room)) {
    match.day++;
    match.nightStep = 0;
    cityPhase(room, 'city-night');
  }
}

export function cityView(room, player) {
  if (room.phase === 'lobby') {
    const extras = room.cityExtras ?? [];
    return { city: { talkTimes: cityTalkTimes, extras, minimum: cityMinimum(extras),
      optionalRoles: cityExtraRoles.map(id => ({ id, ...cityRoles[id] })) } };
  }
  const match = room.city;
  const role = match.roles[player.id];
  const alive = match.alive.includes(player.id);
  const finished = room.phase === 'finished';
  return {
    city: {
      day: match.day, until: match.until, ...matchPauseView(match), alive: match.alive, winner: match.winner, log: match.log.slice(0, 12),
      nightRole: room.phase === 'city-night' ? cityNightRole(match) : undefined,
      role: cityRoles[role], roleId: role, reports: role === 'detective' ? match.reports : [],
      partner: match.linked?.includes(player.id) ? match.linked.find(id => id !== player.id) : undefined,
      witch: role === 'witch' ? { ...match.potions, victim: room.phase === 'city-night' && alive && cityNightRole(match) === 'witch' && match.potions.save ? cityMafiaVictim(match) : null } : undefined,
      mafia: role === 'mafia' ? room.players.filter(member => match.roles[member.id] === 'mafia').map(member => member.id) : [],
      roster: Object.fromEntries(room.players.filter(member => finished || !match.alive.includes(member.id))
        .map(member => [member.id, cityRoles[match.roles[member.id]].name])),
      targets: room.phase === 'city-night' ? cityAllowedTargets(room, player.id) :
        room.phase === 'city-vote' && alive ? match.alive.filter(id => id !== player.id) : [],
      chosen: room.phase === 'city-night' ? (role === cityNightRole(match) ? match.night[player.id] : undefined) : match.votes[player.id],
      chat: match.chat.slice(-40),
    },
  };
}

export function cityAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  if (data.action === 'city-role-setting') {
    requireGame(host && room.phase === 'lobby' && cityExtraRoles.includes(data.role) && typeof data.enabled === 'boolean', 'Só o anfitrião pode escolher papéis na sala de espera.');
    const extras = new Set(room.cityExtras ?? []);
    if (data.enabled) extras.add(data.role);
    else extras.delete(data.role);
    room.cityExtras = cityExtraRoles.filter(role => extras.has(role));
    return;
  }
  if (data.action === 'reset') {
    requireGame(host && room.phase === 'finished', 'Só o anfitrião pode abrir outra partida após o fim.');
    room.city = undefined;
    room.phase = 'lobby';
    room.index = 0;
    return;
  }
  if (data.action === 'start') {
    requireGame(host && room.phase === 'lobby' && room.players.length >= 4, 'A sala precisa de pelo menos quatro jogadores.');
    const talkTime = data.cityTalkTime ?? 75;
    requireGame(cityTalkTimes.includes(talkTime), 'Escolha um tempo de discussão válido.');
    const roles = ['mafia', 'doctor', 'detective'];
    const extras = room.cityExtras ?? [];
    requireGame(room.players.length >= cityMinimum(extras), 'Com esses papéis, a sala precisa de pelo menos ' + cityMinimum(extras) + ' pessoas.');
    if (room.players.length >= 7) roles.push('mafia');
    roles.push(...extras);
    while (roles.length < room.players.length) roles.push('citizen');
    for (let i = roles.length - 1; i > 0; i--) {
      const other = randomInt(i + 1);
      [roles[i], roles[other]] = [roles[other], roles[i]];
    }
    room.city = {
      roles: Object.fromEntries(room.players.map((member, i) => [member.id, roles[i]])),
      alive: room.players.map(member => member.id), talkTime, day: 1, nightStep: 0, night: {}, votes: {}, chat: [], reports: [], log: [],
      extras, linked: [], potions: { save: true, poison: true },
    };
    room.index = -1;
    cityPhase(room, 'city-night');
    return;
  }
  requireGame(room.city && room.phase !== 'finished' && data.number === room.index + 1, 'Esta fase já terminou.');
  const match = room.city;
  const now = Date.now();
  if (applyMatchPause(room, match, player, data, 'city', requireGame, now)) return;
  if (data.action === 'city-advance') {
    requireGame(now >= match.until || (host && room.phase === 'city-discuss'), 'Aguarde o fim desta fase.');
    if (room.phase === 'city-night') cityAdvanceNight(room);
    else if (room.phase === 'city-discuss') cityPhase(room, 'city-vote');
    else if (room.phase === 'city-vote') cityResolveVote(room);
    return;
  }
  requireGame(now < match.until, 'O tempo acabou. Avance para a próxima fase.');
  requireGame(match.alive.includes(player.id), 'Você pode acompanhar a partida como espectador.');
  if (data.action === 'city-night-action') {
    const role = match.roles[player.id];
    const targets = cityAllowedTargets(room, player.id);
    requireGame(room.phase === 'city-night' && !match.night[player.id] && targets.includes(data.target),
      'Escolha um alvo disponível para sua ação noturna.');
    if (role === 'cupid') {
      requireGame(!match.linked.length && data.other !== data.target && targets.includes(data.other), 'Escolha duas pessoas diferentes.');
      match.linked = [data.target, data.other];
    }
    if (role === 'witch') {
      if (data.potion === 'save') {
        requireGame(match.potions.save && data.target === cityMafiaVictim(match), 'A poção de cura precisa de um alvo ameaçado pela máfia.');
        match.potions.save = false;
        match.witchSaved = data.target;
      } else {
        requireGame(data.potion === 'poison' && match.potions.poison && data.target !== player.id, 'Escolha um alvo válido para a poção de veneno.');
        match.potions.poison = false;
        match.witchPoisoned = data.target;
      }
    }
    match.night[player.id] = data.target;
  } else if (data.action === 'city-vote') {
    requireGame(room.phase === 'city-vote' && !match.votes[player.id] &&
      (data.target === 'abstain' || (data.target !== player.id && match.alive.includes(data.target))), 'Escolha um voto válido.');
    match.votes[player.id] = data.target;
    if (match.alive.every(id => match.votes[id])) cityResolveVote(room);
  } else if (data.action === 'city-talk') {
    requireGame(room.phase === 'city-discuss', 'O bate-papo abre durante a discussão.');
    const message = typeof data.text === 'string' ? data.text.trim() : '';
    requireGame(message.length > 0 && message.length <= 180, 'Escreva uma mensagem de até 180 caracteres.');
    match.chat.push({ id: player.id, day: match.day, text: message });
    if (match.chat.length > 80) match.chat.shift();
  } else {
    requireGame(false, 'Ação desconhecida.');
  }
}
