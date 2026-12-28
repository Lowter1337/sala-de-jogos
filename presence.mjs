// Ephemeral presence is separate from saved matches. Never write player tokens,
// roles, hands, scores, or a private room's ID to the public directory.
export function createPresence(lifetime = 45000) {
  const active = new Map();
  function seen(room, player, preferences = {}, now = Date.now()) {
    if (room.practice) return;
    const code = room.code;
    let item = active.get(code);
    if (!item) {
      item = { seats: new Map() };
      active.set(code, item);
    }
    item.public = !!room.publicRoom;
    item.game = room.game;
    item.waiting = room.phase === 'lobby';
    const ids = new Set(room.players.map(p => p.id));
    for (const id of item.seats.keys()) if (!ids.has(id)) item.seats.delete(id);
    if (preferences.visible !== false) {
      item.seats.set(player.id, {
        last: now, name: player.name, listed: !!preferences.listed,
        host: player.id === room.players[0].id,
      });
    } else if (item.seats.has(player.id)) {
      item.seats.get(player.id).listed = !!preferences.listed;
    }
    return [...item.seats].filter(([, s]) => now - s.last < lifetime).map(([id])=>id);
  }
  function prune(now = Date.now()) {
    for (const [code, item] of active) {
      for (const [id, s] of item.seats) if (now - s.last >= lifetime) item.seats.delete(id);
      if (!item.seats.size) active.delete(code);
    }
  }
  function directory(rooms, now = Date.now()) {
    prune(now);
    const open = new Map(rooms.map(r=>[r.code, r]));
    const players = [];
    let count = 0;
    for (const [code, item] of active) {
      if (!item.public) continue;
      const link = item.waiting && open.get(code)?.game === item.game;
      for (const s of item.seats.values()) {
        count++;
        if (!(s.listed || (link && s.host))) continue;
        players.push({name:s.name, game:item.game, waiting:item.waiting, ...(link && {code})});
      }
    }
    return {count,players};
  }
  return {seen, directory, prune};
}
