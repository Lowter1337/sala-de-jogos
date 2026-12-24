const groupSolo = 'solo';
const groupPairs = 'duplas';
const groupTeams = 'equipes';

function groupModes(room) {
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

export function roomGroupsView(room, state) {
  if (room.phase === 'lobby') {
    const { mode, method, assignments } = groupConfiguration(room);
    const count = room.players.length;
    const groups = groupAssigned(room, mode, assignments);
    return {
      groupSetup: {
        modes: groupModes(room), mode, method,
        groups: groupNames(mode, count).map((name, index) => ({ name, members: groups[index] })),
        canStart: mode === groupSolo || (groupValidSize(count) &&
          (method !== 'manual' || groupValidComposition(room, mode, groups))),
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
    requireGame(method === 'manual' || method === 'sorteio' || (room.game === 'top-5' && method === 'ordem'), 'Escolha uma forma de montar os grupos.');
    room.groupSetup = { ...setup, method };
    return;
  }
  if (action === 'group-shuffle') {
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
  if (setup.method === 'manual') {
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
