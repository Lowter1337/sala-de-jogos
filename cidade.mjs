const cityRoles = {
  citizen: { name: 'Morador', team: 'cidade', text: 'Observe a discussão e ajude a cidade a descobrir os membros da máfia.' },
  mafia: { name: 'Máfia', team: 'mafia', text: 'À noite, indique um alvo. De dia, tente convencer a cidade a votar em outra pessoa.' },
  doctor: { name: 'Médico', team: 'cidade', text: 'À noite, proteja alguém. Você pode se proteger, mas não pode escolher a mesma pessoa em noites seguidas.' },
  detective: { name: 'Detetive', team: 'cidade', text: 'À noite, descubra se uma pessoa pertence à máfia. Só você vê o resultado.' },
};
const cityTalkTimes = [45, 75, 120];
const cityPhaseSeconds = { 'city-vote': 40 };
const cityNightSteps = [
  { role: 'opening', seconds: 5 },
  { role: 'mafia', seconds: 18 },
  { role: 'doctor', seconds: 18 },
  { role: 'detective', seconds: 18 },
];

function cityPhase(room, phase) {
  room.phase = phase;
  room.index++;
  const seconds = phase === 'city-night' ? cityNightSteps[room.city.nightStep].seconds : cityPhaseSeconds[phase] ?? room.city.talkTime;
  room.city.until = Date.now() + 1000 * seconds;
}

function cityAlive(room) {
  return room.players.filter(player => room.city.alive.includes(player.id));
}

function cityAllowedTargets(room, id) {
  const match = room.city;
  const role = match.roles[id];
  if (!match.alive.includes(id) || role !== cityNightSteps[match.nightStep]?.role) return [];
  return match.alive.filter(target => {
    if (role === 'mafia') return match.roles[target] !== 'mafia';
    if (role === 'doctor') return target !== match.lastProtected;
    return target !== id;
  });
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
  if (!mafia) match.winner = 'cidade';
  else if (mafia >= match.alive.length - mafia) match.winner = 'mafia';
  if (!match.winner) return false;
  room.phase = 'finished';
  room.index++;
  match.until = null;
  return true;
}

function cityResolveNight(room) {
  const match = room.city;
  const alive = cityAlive(room);
  const mafiaChoices = Object.fromEntries(Object.entries(match.night).filter(([id]) => match.roles[id] === 'mafia'));
  const victim = cityTally(mafiaChoices).winner;
  const doctor = alive.find(player => match.roles[player.id] === 'doctor');
  const detective = alive.find(player => match.roles[player.id] === 'detective');
  const protectedId = doctor && match.night[doctor.id];
  const investigated = detective && match.night[detective.id];
  match.lastProtected = protectedId ?? null;
  if (investigated) match.reports.unshift({ day: match.day, target: investigated, mafia: match.roles[investigated] === 'mafia' });
  const eliminated = victim && victim !== protectedId ? victim : null;
  if (eliminated) match.alive = match.alive.filter(id => id !== eliminated);
  match.log.unshift({ day: match.day, kind: 'night', eliminated });
  match.night = {};
  if (!cityCheckWin(room)) cityPhase(room, 'city-discuss');
}

function cityAdvanceNight(room) {
  room.city.nightStep++;
  if (room.city.nightStep < cityNightSteps.length) cityPhase(room, 'city-night');
  else cityResolveNight(room);
}

function cityResolveVote(room) {
  const match = room.city;
  const { tally, winner } = cityTally(match.votes);
  const eliminated = winner && winner !== 'abstain' ? winner : null;
  if (eliminated) match.alive = match.alive.filter(id => id !== eliminated);
  match.log.unshift({ day: match.day, kind: 'vote', eliminated, tally });
  match.votes = {};
  if (!cityCheckWin(room)) {
    match.day++;
    match.nightStep = 0;
    cityPhase(room, 'city-night');
  }
}

export function cityView(room, player) {
  if (room.phase === 'lobby') return { city: { talkTimes: cityTalkTimes } };
  const match = room.city;
  const role = match.roles[player.id];
  const alive = match.alive.includes(player.id);
  const finished = room.phase === 'finished';
  return {
    city: {
      day: match.day, until: match.until, alive: match.alive, winner: match.winner, log: match.log.slice(0, 12),
      nightRole: room.phase === 'city-night' ? cityNightSteps[match.nightStep]?.role : undefined,
      role: cityRoles[role], reports: role === 'detective' ? match.reports : [],
      mafia: role === 'mafia' ? room.players.filter(member => match.roles[member.id] === 'mafia').map(member => member.id) : [],
      roster: Object.fromEntries(room.players.filter(member => finished || !match.alive.includes(member.id))
        .map(member => [member.id, cityRoles[match.roles[member.id]].name])),
      targets: room.phase === 'city-night' ? cityAllowedTargets(room, player.id) :
        room.phase === 'city-vote' && alive ? match.alive.filter(id => id !== player.id) : [],
      chosen: room.phase === 'city-night' ? (role === cityNightSteps[match.nightStep]?.role ? match.night[player.id] : undefined) : match.votes[player.id],
      chat: match.chat.slice(-40),
    },
  };
}

export function cityAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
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
    if (room.players.length >= 7) roles.push('mafia');
    while (roles.length < room.players.length) roles.push('citizen');
    for (let i = roles.length - 1; i > 0; i--) {
      const other = randomInt(i + 1);
      [roles[i], roles[other]] = [roles[other], roles[i]];
    }
    room.city = {
      roles: Object.fromEntries(room.players.map((member, i) => [member.id, roles[i]])),
      alive: room.players.map(member => member.id), talkTime, day: 1, nightStep: 0, night: {}, votes: {}, chat: [], reports: [], log: [],
    };
    room.index = -1;
    cityPhase(room, 'city-night');
    return;
  }
  requireGame(room.city && room.phase !== 'finished' && data.number === room.index + 1, 'Esta fase já terminou.');
  const match = room.city;
  if (data.action === 'city-advance') {
    requireGame(Date.now() >= match.until || (host && room.phase === 'city-discuss'), 'Aguarde o fim desta fase.');
    if (room.phase === 'city-night') cityAdvanceNight(room);
    else if (room.phase === 'city-discuss') cityPhase(room, 'city-vote');
    else if (room.phase === 'city-vote') cityResolveVote(room);
    return;
  }
  requireGame(Date.now() < match.until, 'O tempo acabou. Avance para a próxima fase.');
  requireGame(match.alive.includes(player.id), 'Você pode acompanhar a partida como espectador.');
  if (data.action === 'city-night-action') {
    requireGame(room.phase === 'city-night' && !match.night[player.id] && cityAllowedTargets(room, player.id).includes(data.target),
      'Escolha um alvo disponível para sua ação noturna.');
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
