const allThemes = 'Misturar temas';

export function activeThemes(room, options, fallback = allThemes) {
  if (room.categories) return room.categories;
  const legacy = room.category ?? fallback;
  return legacy === allThemes ? options.filter(theme => theme !== allThemes) : [legacy];
}

export function setGameThemes(room, data, options, requireGame, fallback) {
  requireGame(data.categories !== undefined || data.category !== undefined || fallback !== undefined, 'Escolha pelo menos um tema válido.');
  const themes = activeThemes({ categories: data.categories, category: data.category }, options, fallback);
  requireGame((data.categories === undefined || Array.isArray(data.categories)) &&
    themes.length > 0 && themes.length <= options.length &&
    themes.every(theme => theme !== allThemes && options.includes(theme)), 'Escolha pelo menos um tema válido.');
  room.categories = [...new Set(themes)];
  room.themeCounts = {};
}

export function lobbyThemeView(room, options, player) {
  if (room.phase !== 'lobby' || !options?.length) return;
  const themes = options.filter(theme => theme !== allThemes);
  if (!themes.length) return;
  const selected = room.lobbyThemes ?? (themes.includes(room.lobbyThemeHint) ? [room.lobbyThemeHint] :
    themes.filter(theme => room.game !== 'jogo-do-limite' || theme !== 'Contas e medidas'));
  const counts = Object.fromEntries(themes.map(theme => [theme, 0]));
  let voters = 0;
  for (const member of room.players) {
    const picks = room.lobbyThemeVotes?.[member.id] ?? [];
    if (picks.length) voters++;
    for (const theme of picks) if (Object.hasOwn(counts, theme)) counts[theme]++;
  }
  return { selected, counts, voters, own: room.lobbyThemeVotes?.[player.id] ?? [] };
}

export function applyLobbyThemeAction(room, options, player, data, requireGame) {
  requireGame(room.phase === 'lobby' && options?.length, 'Os temas são escolhidos na sala de espera.');
  requireGame(Array.isArray(data.themes) && data.themes.length <= options.length &&
    data.themes.every(theme => theme !== allThemes && options.includes(theme)), 'Escolha temas disponíveis neste jogo.');
  const themes = [...new Set(data.themes)];
  if (data.action === 'theme-select') {
    requireGame(player === room.players[0], 'Só o anfitrião pode escolher os temas da partida.');
    room.lobbyThemes = themes;
  } else {
    room.lobbyThemeVotes ??= {};
    if (themes.length) room.lobbyThemeVotes[player.id] = themes;
    else delete room.lobbyThemeVotes[player.id];
  }
}

export function drawThemedCard(room, available, randomInt) {
  const counts = room.themeCounts ??= {};
  const smallest = Math.min(...available.map(card => counts[card.theme] ?? 0));
  const candidates = available.filter(card => (counts[card.theme] ?? 0) === smallest);
  const card = candidates[randomInt(candidates.length)];
  counts[card.theme] = smallest + 1;
  return card;
}
