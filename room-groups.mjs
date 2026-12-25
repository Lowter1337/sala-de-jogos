const groupSolo = 'solo';
const groupPairs = 'duplas';
const groupTeams = 'equipes';

function groupModes(room) {
  if (room.game === 'cidade-dorme' || room.game === 'desenha-e-distorce' || room.game === 'operacao-gambiarra' || room.game === 'feira-da-madrugada') return [groupSolo];
  if (room.game === 'atlas-dos-vinculos') return [groupSolo, groupTeams];
  if (room.game === 'arquivo-de-alibis') return [groupTeams];
  if (room.game === 'top-5') return [groupPairs];
  if (room.game === 'expedicao-ao-arquivo') return [groupSolo, groupPairs];
  return [groupSolo, groupPairs, groupTeams];
}

function groupConfiguration(room) {
  return room.groupSetup ?? { mode: groupModes(room)[0], method: room.game === 'top-5' ? 'ordem' : 'sorteio', assignments: {} };
}

function groupNames(mode, count) {
  if (mode === groupSolo) return [];
  const length = mode === groupPairs ? Math.ceil(count / 2) : 2;
  return Array.from({ length }, (_, index) => (mode === groupPairs ? 'Dupla ' : 'Equipe ') + (index + 1));
}

function groupValidSize(count) {
  return count >= 4 && count % 2 === 0;
}

function groupAssigned(room, mode, assignments) {
  const groups = groupNames(mode, room.players.length).map(() => []);
  for (const player of room.players) {
    const index = assignments[player.id];
    if (Number.isInteger(index) && groups[index]) groups[index].push(player.id);
  }
  return groups;
}

function groupValidComposition(room, mode, groups) {
  const perGroup = mode === groupPairs ? 2 : room.players.length / 2;
  return groupValidSize(room.players.length) && groups.every(members => members.length === perGroup);
}

function groupShuffle(ids, randomInt) {
  for (let index = ids.length - 1; index > 0; index--) {
    const other = randomInt(index + 1);
    [ids[index], ids[other]] = [ids[other], ids[index]];
  }
  return ids;
}

export function roomGroupsView(room, state, player) {
  if (room.phase === 'lobby') {
    const { mode, method, assignments, invites = {} } = groupConfiguration(room);
    const count = room.players.length;
    const groups = groupAssigned(room, mode, assignments);
    return {
      groupSetup: {
        modes: groupModes(room), mode, method,
        groups: groupNames(mode, count).map((name, index) => ({ name, members: groups[index] })),
        ...(method === 'convite' && {
          incoming: Object.keys(invites).filter(id => invites[id] === player.id),
          outgoing: invites[player.id] ?? null,
        }),
        canStart: mode === groupSolo || (groupValidSize(count) &&
          (!['manual', 'convite'].includes(method) || groupValidComposition(room, mode, groups))),
      },
    };
  }
  if (!room.matchGroups) return {};
  const scores = new Map(state.players.map(({ id, score }) => [id, score]));
  return {
    groupScores: room.matchGroups.map(({ name, members }) => ({
      name, members, score: members.reduce((total, id) => total + (scores.get(id) ?? 0), 0),
    })),
  };
}

export function handlePairInvite(room, player, { action, member }, requireGame) {
  const setup = groupConfiguration(room);
  requireGame(room.phase === 'lobby' && setup.mode === groupPairs && setup.method === 'convite', 'Os convites de dupla estão disponíveis na sala de espera no modo por convite.');
  const { id } = player;
  const assignments = { ...setup.assignments };
  const invites = { ...setup.invites };
  if (action === 'pair-leave') {
    requireGame(Number.isInteger(assignments[id]), 'Você ainda não tem dupla.');
    const group = assignments[id];
    for (const mate of room.players) if (assignments[mate.id] === group) delete assignments[mate.id];
  } else if (action === 'pair-cancel') {
    requireGame(invites[id], 'Você não tem convite pendente.');
    delete invites[id];
  } else if (action === 'pair-send') {
    requireGame(member !== id && room.players.some(candidate => candidate.id === member), 'Escolha outra pessoa da sala.');
    requireGame(assignments[id] === undefined && assignments[member] === undefined, 'Uma das pessoas já tem dupla.');
    requireGame(!invites[id] && invites[member] !== id, 'Cancele seu convite ou responda ao que recebeu.');
    invites[id] = member;
  } else {
    requireGame(typeof member === 'string' && invites[member] === id, 'Esse convite não está mais disponível.');
    if (action === 'pair-accept') {
      requireGame(assignments[id] === undefined && assignments[member] === undefined, 'Uma das pessoas já tem dupla.');
      const group = groupAssigned(room, groupPairs, assignments).findIndex(members => !members.length);
      assignments[id] = group;
      assignments[member] = group;
      for (const [sender, target] of Object.entries(invites)) {
        if ([id, member].includes(sender) || [id, member].includes(target)) delete invites[sender];
      }
    } else {
      delete invites[member];
    }
  }
  room.groupSetup = { ...setup, assignments, invites };
}

export function configureRoomGroups(room, player, { action, mode, method, member, group }, { requireGame, randomInt }) {
  requireGame(room.phase === 'lobby' && player === room.players[0], 'Só o anfitrião pode organizar os grupos na sala de espera.');
  const setup = groupConfiguration(room);
  if (action === 'group-mode') {
    requireGame(groupModes(room).includes(mode), 'Escolha um modo de jogo disponível.');
    room.groupSetup = { mode, method: 'sorteio', assignments: {} };
    return;
  }
  requireGame(setup.mode !== groupSolo, 'Escolha duplas ou equipes primeiro.');
  if (action === 'group-method') {
    requireGame(method === 'manual' || method === 'sorteio' || (room.game === 'top-5' && method === 'ordem') ||
      (setup.mode === groupPairs && method === 'convite'), 'Escolha uma forma de montar os grupos.');
    if (method === setup.method) return;
    room.groupSetup = method === 'convite' || setup.method === 'convite'
      ? { mode: setup.mode, method, assignments: {} } : { ...setup, method };
    return;
  }
  if (action === 'group-shuffle') {
    requireGame(setup.method !== 'convite', 'Mude a formação para sorteio primeiro.');
    requireGame(groupValidSize(room.players.length), 'O sorteio precisa de um número par de jogadores, a partir de quatro.');
    const size = setup.mode === groupPairs ? 2 : room.players.length / 2;
    const ids = groupShuffle(room.players.map(({ id }) => id), randomInt);
    room.groupSetup = { ...setup, method: 'manual', assignments: Object.fromEntries(ids.map((id, index) => [id, Math.floor(index / size)])) };
    return;
  }
  requireGame(setup.method === 'manual' && room.players.some(player => player.id === member), 'Escolha uma pessoa da sala.');
  const groups = groupAssigned(room, setup.mode, setup.assignments);
  requireGame(group === null || (Number.isInteger(group) && groups[group]), 'Escolha um grupo válido.');
  const capacity = setup.mode === groupPairs ? 2 : Math.ceil(room.players.length / 2);
  requireGame(group === null || groups[group].includes(member) || groups[group].length < capacity, 'Esse grupo já está cheio.');
  room.groupSetup = { ...setup, assignments: { ...setup.assignments, [member]: group } };
}

export function prepareRoomGroups(room, data, { requireGame, randomInt }) {
  const setup = room.groupSetup ?? (room.game === 'expedicao-ao-arquivo' && data.archiveMode === groupPairs
    ? { mode: groupPairs, method: 'sorteio', assignments: {} } : groupConfiguration(room));
  if (setup.mode === groupSolo) return { mode: groupSolo };
  const count = room.players.length;
  requireGame(groupValidSize(count), 'Junte pelo menos quatro pessoas, com um número par, para formar grupos completos.');
  let groups;
  if (['manual', 'convite'].includes(setup.method)) {
    groups = groupAssigned(room, setup.mode, setup.assignments);
    requireGame(groupValidComposition(room, setup.mode, groups), 'Complete os grupos com o mesmo número de jogadores.');
  } else {
    const size = setup.mode === groupPairs ? 2 : count / 2;
    const ids = room.players.map(({ id }) => id);
    const previousOrder = room.groupSetup ? [] : room.teamOrder ?? [];
    const players = setup.method === 'ordem'
      ? [...previousOrder, ...ids.filter(id => !previousOrder.includes(id))]
      : groupShuffle(ids, randomInt);
    groups = groupNames(setup.mode, count).map((_, index) => players.slice(index * size, (index + 1) * size));
  }
  return { mode: setup.mode, groups: groups.map((members, index) => ({ members, name: groupNames(setup.mode, count)[index] })) };
}
