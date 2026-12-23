import { auctionAnswerDeck } from './auction-answers.mjs';

export function duelItemKey(text) {
  return text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '')
    .replaceAll('♀', 'f').replaceAll('♂', 'm').replace(/[^\p{L}\p{N}]/gu, '');
}

function answerEditDistance(input, label) {
  let twoRowsBack;
  let previous = Array.from({ length: label.length + 1 }, (_, index) => index);
  for (let i = 1; i <= input.length; i++) {
    const current = [i];
    for (let j = 1; j <= label.length; j++) {
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1,
        previous[j - 1] + (input[i - 1] === label[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && input[i - 1] === label[j - 2] && input[i - 2] === label[j - 1]) {
        current[j] = Math.min(current[j], twoRowsBack[j - 2] + 1);
      }
    }
    twoRowsBack = previous;
    previous = current;
  }
  return previous[label.length];
}

export function answerLabels(entries, keyFor = duelItemKey) {
  const labels = new Map();
  for (const [canonical, ...aliases] of entries) {
    for (const name of [canonical, ...aliases]) {
      const key = keyFor(name);
      if (!key) continue;
      if (!labels.has(key)) labels.set(key, new Set());
      labels.get(key).add(canonical);
    }
  }
  return labels;
}

const auctionKnownKeys = new Map();
const auctionKeysByTheme = new Map(Object.entries(auctionAnswerDeck).map(([theme, cards]) => {
  const all = cards.flatMap(([, contents]) => contents.split(';').map(entry => entry.split('|')));
  const names = answerLabels(all);
  const aliases = new Map();
  for (const [canonical, ...variants] of all) {
    if (!aliases.has(canonical)) aliases.set(canonical, new Set());
    for (const name of [canonical, ...variants]) {
      if (names.get(duelItemKey(name)).size === 1) aliases.get(canonical).add(name);
    }
  }
  auctionKnownKeys.set(theme, { names, aliases });
  const prompts = new Map(cards.map(([prompt, contents]) => {
    const answers = contents.split(';').map(answer => answer.split('|'));
    return [prompt, { count: answers.length, labels: answerLabels(answers) }];
  }));
  return [theme, prompts];
}));

export function auctionAnswerCard(theme, prompt) {
  return auctionKeysByTheme.get(theme)?.get(prompt);
}

export function knownAnswerKeys(theme) {
  return auctionKnownKeys.get(theme)?.names;
}

export function knownAnswerAliases(theme, name) {
  const catalog = auctionKnownKeys.get(theme);
  const matches = catalog?.names.get(duelItemKey(name));
  return matches?.size === 1 ? catalog.aliases.get(matches.values().next().value) : [];
}

export function matchAuctionAnswer(theme, card, input) {
  return matchSpelledAnswer(card.labels, input, knownAnswerKeys(theme));
}

export function matchSpelledAnswer(labels, input, known) {
  const exact = labels.get(input);
  if (exact) return exact.size === 1 ? exact.values().next().value : undefined;
  if (input.length < 5 || known?.has(input)) return undefined;

  const digits = input.replace(/\D/g, '');
  let best = Infinity;
  const matches = new Set();
  for (const [label, answers] of labels) {
    const length = Math.min(input.length, label.length);
    const allowed = length >= 11 ? 2 : length >= 5 ? 1 : 0;
    if (allowed === 0 || Math.abs(label.length - input.length) > allowed || label.replace(/\D/g, '') !== digits) continue;
    const distance = answerEditDistance(input, label);
    if (distance > allowed || distance > best) continue;
    if (distance < best) matches.clear();
    best = distance;
    for (const answer of answers) matches.add(answer);
  }
  return matches.size === 1 ? matches.values().next().value : undefined;
}
