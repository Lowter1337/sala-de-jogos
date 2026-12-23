import { auctionAnswerDeck } from './auction-answers.mjs';

export function duelItemKey(text) {
  return text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '')
    .replaceAll('♀', 'f').replaceAll('♂', 'm').replace(/[^\p{L}\p{N}]/gu, '');
}

function auctionEditDistance(input, label) {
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

const auctionKnownKeys = new Map();
const auctionKeysByTheme = new Map(Object.entries(auctionAnswerDeck).map(([theme, cards]) => {
  const names = new Set();
  auctionKnownKeys.set(theme, names);
  const prompts = new Map(cards.map(([prompt, contents]) => {
    const labels = new Map();
    const answers = contents.split(';');
    for (const answer of answers) {
      const [canonical, ...aliases] = answer.split('|');
      for (const label of [canonical, ...aliases]) {
        const key = duelItemKey(label);
        names.add(key);
        if (!labels.has(key)) labels.set(key, new Set());
        labels.get(key).add(canonical);
      }
    }
    return [prompt, { count: answers.length, labels }];
  }));
  return [theme, prompts];
}));

export function auctionAnswerCard(theme, prompt) {
  return auctionKeysByTheme.get(theme)?.get(prompt);
}

export function matchAuctionAnswer(theme, card, input) {
  const exact = card.labels.get(input);
  if (exact) return exact.size === 1 ? exact.values().next().value : undefined;
  if (input.length < 5 || auctionKnownKeys.get(theme)?.has(input)) return undefined;

  const digits = input.replace(/\D/g, '');
  let best = Infinity;
  const matches = new Set();
  for (const [label, answers] of card.labels) {
    const length = Math.min(input.length, label.length);
    const allowed = length >= 11 ? 2 : length >= 5 ? 1 : 0;
    if (allowed === 0 || Math.abs(label.length - input.length) > allowed || label.replace(/\D/g, '') !== digits) continue;
    const distance = auctionEditDistance(input, label);
    if (distance > allowed || distance > best) continue;
    if (distance < best) matches.clear();
    best = distance;
    for (const answer of answers) matches.add(answer);
  }
  return matches.size === 1 ? matches.values().next().value : undefined;
}
