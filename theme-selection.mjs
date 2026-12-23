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

export function drawThemedCard(room, available, randomInt) {
  const counts = room.themeCounts ??= {};
  const smallest = Math.min(...available.map(card => counts[card.theme] ?? 0));
  const candidates = available.filter(card => (counts[card.theme] ?? 0) === smallest);
  const card = candidates[randomInt(candidates.length)];
  counts[card.theme] = smallest + 1;
  return card;
}
