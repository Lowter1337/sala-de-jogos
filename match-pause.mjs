const matchResumeDelay = 5000;

export function matchPauseView(match) {
  return {
    pausedAt: match.pausedAt,
    resumeAt: match.resumeAt > Date.now() ? match.resumeAt : undefined,
    ready: match.pausedAt !== undefined ? match.ready ?? [] : undefined,
  };
}

export function applyMatchPause(room, match, player, data, prefix, requireGame, now = Date.now()) {
  const paused = match.pausedAt !== undefined;
  if (data.action === prefix + '-ready') {
    requireGame(!room.practice && paused && typeof data.ready === 'boolean',
      'Marque sua disponibilidade enquanto a partida estiver pausada.');
    const ready = match.ready ?? [];
    match.ready = data.ready ? [...new Set([...ready, player.id])] : ready.filter(id => id !== player.id);
    return true;
  }
  requireGame(!(match.resumeAt > now), 'Aguarde a contagem para retomar a partida.');
  if (data.action === prefix + '-pause') {
    requireGame(player === room.players[0] && !room.practice, 'Só o anfitrião pode pausar uma partida multiplayer.');
    requireGame(!paused && (match.until === undefined || now < match.until), 'Só é possível pausar um turno em andamento.');
    match.pausedAt = now;
    match.ready = [];
    delete match.resumeAt;
    return true;
  }
  if (data.action === prefix + '-resume') {
    requireGame(player === room.players[0] && !room.practice, 'Só o anfitrião pode retomar uma partida multiplayer.');
    requireGame(paused, 'A partida já está em andamento.');
    match.resumeAt = now + matchResumeDelay;
    if (match.until !== undefined) {
      const pause = matchResumeDelay + Math.max(0, now - match.pausedAt);
      match.until += pause;
      match.pausedDuration = (match.pausedDuration ?? 0) + pause;
    }
    delete match.pausedAt;
    delete match.ready;
    return true;
  }
  requireGame(!paused, 'A partida está pausada. Aguarde o anfitrião retomar.');
  return false;
}
