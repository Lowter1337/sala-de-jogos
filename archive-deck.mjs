import { themedCards } from './thematic-decks.mjs';
import { thematicTrivia } from './thematic-trivia.mjs';
import { timelineDeck } from './timeline-deck.mjs';

export const archiveDeck = Object.fromEntries(Object.entries(themedCards).map(([theme, cards]) => [
  theme, [
    ...cards.map(card => ({
      prompt: 'Qual opção corresponde à descrição?',
      detail: card.clues[2] + '.',
      hint: card.clues[1] + '.',
      answer: card.answer,
      alternatives: cards.filter(other => other !== card).map(other => other.answer),
    })),
    ...thematicTrivia[theme].map(([prompt, answer, unit]) => ({
      prompt,
      year: unit === 'ano',
      answer,
      unit,
    })),
  ],
]));

archiveDeck['Futebol internacional'] = timelineDeck['Futebol internacional'].trim().split('\n').map(row => {
  const [year, detail] = row.trim().split('|');
  return { prompt: 'Em que ano aconteceu?', detail, year: true, answer: Number(year), unit: 'ano' };
});
