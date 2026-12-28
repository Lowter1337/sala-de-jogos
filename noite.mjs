import { act, requireGame, roomCapacity, view } from './game.mjs';

export const nightGames = {
  'nota-secreta': { name: 'Nota Secreta', min: 2, format: 'Uma vez por pessoa' },
  'resposta-falsa': { name: 'Resposta Falsa', min: 3, format: 'Uma rodada', rounds: 1 },
  'quem-sou-eu': { name: 'Quem Sou Eu?', min: 2, format: 'Uma carta por pessoa', rotate: true },
  'palavra-proibida': { name: 'Palavra Proibida', min: 2, format: 'Uma vez por pessoa', rotate: true },
  'respostas-sem-perguntas': { name: 'Respostas Sem Perguntas', min: 2, format: 'Uma rodada', rounds: 1 },
  duvido: { name: 'Duvido', min: 3, format: 'Um desafio', rounds: 1 },
  impostor: { name: 'Impostor', min: 4, format: 'Uma rodada', rounds: 1 },
  'jogo-do-limite': { name: 'Jogo do Limite', min: 2, format: 'Uma pergunta', rounds: 1 },
  'top-5': { name: 'Jogo do Top 5', min: 4, even: true, format: 'Uma rodada por dupla' },
  'leilao-de-conhecimento': { name: 'Leilão de Conhecimento', min: 2, format: 'Um desafio', rounds: 1 },
  'quem-mente-melhor': { name: 'Quem Mente Melhor?', min: 3, format: 'Uma vez por pessoa' },
  'corrida-das-pistas': { name: 'Corrida das Pistas', min: 2, format: 'Um desafio', rounds: 1 },
  'linha-do-tempo': { name: 'Linha do Tempo', min: 2, format: 'Uma carta por pessoa' },
  'o-intruso': { name: 'O Intruso', min: 2, format: 'Uma rodada', rounds: 1 },
  'arquivo-de-alibis': { name: 'Arquivo de Álibis', min: 4, even: true, format: 'Um caso em equipes' },
  'feira-da-madrugada': { name: 'Feira da Madrugada', min: 3, format: 'Quatro rodadas de mercado' },
  'operacao-gambiarra': { name: 'Operação Gambiarra', min: 3, format: 'Uma missão cooperativa' },
  'desenha-e-distorce': { name: 'Desenha e Distorce', min: 4, format: 'Uma corrente por pessoa' },
  'expedicao-ao-arquivo': { name: 'Expedição ao Arquivo', min: 2, format: 'Missão completa' },
  'atlas-dos-vinculos': { name: 'Atlas dos Vínculos', min: 2, format: 'Partida completa · cerca de 40 min' },
  'cidade-dorme': { name: 'Cidade Dorme', min: 4, format: 'Partida completa' },
};
const nightLimit = 8;
const nightCatalog = Object.fromEntries(Object.entries(nightGames).map(([game, info]) =>
  [game, { ...info, max: roomCapacity({ game }) }]));

export function initializeNight(room) {
  room.night = { queue: [], index: 0, revision: 0, results: [], capacity: 10 };
}

function nightRules(queue) {
  return {
    minimum: Math.max(2, ...queue.map(game => nightGames[game].min)),
    capacity: Math.min(10, ...queue.map(game => roomCapacity({ game }))),
    even: queue.some(game => nightGames[game].even),
  };
}

function nightIssue(queue, count) {
  if (!queue.length) return 'Adicione pelo menos um jogo à sequência.';
  const limits = nightRules(queue);
  if (count < limits.minimum) return 'A sequência precisa de pelo menos ' + limits.minimum + ' pessoas.';
  if (count > limits.capacity) return 'A sequência comporta no máximo ' + limits.capacity + ' pessoas.';
  if (limits.even && count % 2) return 'A sequência inclui um jogo que precisa de um número par de pessoas.';
  return '';
}

function nightOpenLeg(room, index) {
  const game = room.night.queue[index];
  const leg = {
    code: room.code, game, phase: 'lobby', index: 0, publicRoom: false, used: new Set(),
    players: room.players.map(player => ({ ...player, score: 0 })),
  };
  act(leg, leg.players[0], {
    action: 'start', category: 'Misturar temas', total: 4, roundTime: 45,
    rankingMode: 'casa', cycles: 1, assist: true, laps: 1, goal: 15,
    cityTalkTime: 45, atlasDuration: 40, opsMinutes: 14, feiraRounds: 4,
  });
  if (nightGames[game].rounds && Number.isInteger(leg.total)) leg.total = nightGames[game].rounds;
  if (game === 'palavra-proibida') leg.total = leg.players.length;
  return leg;
}

function nightLegReady(leg, snapshot) {
  if (snapshot.phase === 'finished') return true;
  if (snapshot.phase !== 'result') return false;
  const rule = nightGames[leg.game];
  return rule.rounds ? snapshot.number >= rule.rounds
    : rule.rotate ? snapshot.number >= leg.players.length
    : leg.game === 'desenha-e-distorce' || snapshot.number >= (leg.total ?? leg.players.length);
}

function nightAwards(leg, snapshot) {
  if (leg.game === 'operacao-gambiarra') return Object.fromEntries(leg.players.map(player => [player.id, snapshot.ops.success ? 3 : 0]));
  if (leg.game === 'desenha-e-distorce') return Object.fromEntries(leg.players.map(player => [player.id, 1]));
  let winners;
  if (leg.game === 'cidade-dorme') {
    winners = leg.players.filter(player => {
      const role = leg.city.roles[player.id];
      return leg.city.winner === 'jester' ? role === 'jester'
        : leg.city.winner === 'mafia' ? role === 'mafia' : role !== 'mafia' && role !== 'jester';
    }).map(player => player.id);
  } else if (leg.game === 'expedicao-ao-arquivo') winners = snapshot.archive.winners;
  else if (leg.game === 'atlas-dos-vinculos') {
    const best = Math.max(...snapshot.players.map(player => player.score));
    winners = snapshot.players.filter(player => player.score === best).map(player => player.id);
  } else {
    const contenders = leg.game === 'top-5' ? snapshot.teams : snapshot.players.map(player => ({ members: [player.id], score: player.score }));
    const best = Math.max(...contenders.map(entry => entry.score));
    winners = best > 0 ? contenders.filter(entry => entry.score === best).flatMap(entry => entry.members) : [];
  }
  return Object.fromEntries(leg.players.map(player => [player.id, winners?.includes(player.id) ? 3 : 0]));
}

export function viewNight(room, player) {
  const { queue, leg, index, results, revision } = room.night;
  const active = room.phase === 'night-playing';
  const state = active ? view(leg, leg.players.find(member => member.id === player.id)) : {
    code: room.code, game: room.game, me: player.id, host: room.players[0].id, publicRoom: room.publicRoom,
    phase: room.phase, number: 1,
    players: room.players.map(({ id, name, score }) => ({ id, name, score })),
  };
  return { ...state, night: {
    queue, index, results, revision, maxGames: nightLimit, labels: queue.map(game => nightGames[game].name),
    ready: active && nightLegReady(leg, state),
    ...(active ? {} : { games: nightCatalog, issue: nightIssue(queue, room.players.length) }),
    standings: room.players.map(({ id, name, score }) => ({ id, name, score })).sort((a, b) => b.score - a.score),
  } };
}

export function actNight(room, player, data) {
  const night = room.night;
  const host = player === room.players[0];
  requireGame(data.nightRevision === night.revision, 'A Noite de Jogos já avançou. Aguarde a atualização da sala.');
  if (room.phase === 'lobby') {
    requireGame(host, 'Só o anfitrião pode organizar a Noite de Jogos.');
    if (data.action === 'night-queue') {
      requireGame(Array.isArray(data.queue) && data.queue.length <= nightLimit &&
        data.queue.every(game => typeof game === 'string' && Object.hasOwn(nightGames, game)), 'Escolha jogos válidos para a sequência.');
      const { capacity } = nightRules(data.queue);
      requireGame(room.players.length <= capacity, 'Um dos jogos da sequência comporta menos pessoas do que já estão na sala.');
      night.queue = [...data.queue];
      night.capacity = capacity;
    } else if (data.action === 'visibility') {
      requireGame(typeof data.publicRoom === 'boolean', 'Escolha uma visibilidade válida.');
      room.publicRoom = data.publicRoom;
    } else {
      requireGame(data.action === 'night-start', 'Escolha a sequência antes de começar.');
      const issue = nightIssue(night.queue, room.players.length);
      requireGame(!issue, issue);
      night.leg = nightOpenLeg(room, 0);
      room.phase = 'night-playing';
    }
    night.revision++;
    return;
  }
  if (room.phase === 'finished') {
    requireGame(host && data.action === 'night-reset', 'A Noite de Jogos terminou.');
    initializeNight(room);
    room.night.queue = [...night.queue];
    room.night.capacity = night.capacity;
    room.night.revision = night.revision + 1;
    for (const member of room.players) member.score = 0;
    room.phase = 'lobby';
    return;
  }
  const leg = night.leg;
  const member = leg.players.find(candidate => candidate.id === player.id);
  const snapshot = view(leg, member);
  if (data.action === 'night-next') {
    requireGame(host && nightLegReady(leg, snapshot), 'O anfitrião pode avançar quando o jogo terminar.');
    const nextIndex = night.index + 1;
    const next = nextIndex < night.queue.length ? nightOpenLeg(room, nextIndex) : undefined;
    // Os jogos de lista e palavra podem projetar um resultado antes de consolidar o cronômetro.
    if (leg.phase !== snapshot.phase && snapshot.phase === 'result') {
      act(leg, member, { action: 'next', number: snapshot.number });
    }
    const awards = nightAwards(leg, view(leg, member));
    for (const participant of room.players) participant.score += awards[participant.id];
    night.results.push({ game: leg.game, awards });
    night.leg = next;
    night.index = nextIndex;
    night.revision++;
    if (!next) room.phase = 'finished';
    return;
  }
  requireGame(!['reset', 'finish', 'start'].includes(data.action) && !nightLegReady(leg, snapshot),
    'Use o painel da Noite de Jogos para passar à próxima etapa.');
  act(leg, member, data);
}
