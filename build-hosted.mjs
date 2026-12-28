import { readFile, mkdir, writeFile, copyFile } from 'node:fs/promises';
import { assets } from './assets.mjs';
const files = await Promise.all(assets.map(async ([path, file, type]) => [
  path, { type, body: await readFile('public/' + file, type.startsWith('text/') ? 'utf8' : 'base64') },
]));
const ruleFiles = ['public/text-match.mjs', 'thematic-trivia.mjs', 'forbidden-pairs.mjs', 'forbidden-regional.mjs', 'auction-answers-extra.mjs', 'auction-answers.mjs', 'auction-spelling.mjs', 'theme-selection.mjs', 'thematic-entries.mjs', 'thematic-decks.mjs', 'creative-revisions.mjs', 'thematic-lists.mjs', 'bluff-expansion.mjs', 'answer-prompts.mjs', 'identity-expansion.mjs', 'bluff.mjs', 'identity-deck.mjs', 'artwork.mjs',
  'identity.mjs', 'forbidden.mjs', 'duvido.mjs', 'impostor.mjs', 'limit-questions.mjs', 'limite.mjs',
  'top5-questions.mjs', 'top5.mjs', 'truth-cards.mjs', 'mentira.mjs', 'race-deck.mjs', 'corrida.mjs', 'timeline-deck.mjs', 'timeline.mjs', 'intruder-deck.mjs', 'intruder-challenges.mjs', 'intruder-hard.mjs', 'intruder.mjs', 'archive-deck.mjs', 'arquivo.mjs', 'room-groups.mjs', 'match-pause.mjs', 'oito-naipes.mjs', 'atlas-expansion.mjs', 'atlas.mjs', 'cidade.mjs', 'distorcao.mjs', 'gambiarra.mjs', 'feira.mjs', 'alibis.mjs', 'public/sete/dados.mjs', 'sete.mjs', 'game.mjs', 'noite.mjs', 'atlas-bots.mjs', 'training.mjs'];
const rules = (await Promise.all(ruleFiles.map(file => readFile(file, 'utf8'))))
  .join('\n').replace(/\r\n/g, '\n').replace(/^import .*\n/gm, '').replace(/^export /gm, '');
const handler = await readFile('worker.mjs', 'utf8');

await mkdir('dist/server', { recursive: true });
await mkdir('dist/.openai', { recursive: true });
await writeFile('dist/server/index.js', 'const files = new Map(' + JSON.stringify(files) + ');\n' + rules + '\n' + handler);
await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json');
