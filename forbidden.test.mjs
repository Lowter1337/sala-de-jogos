import { forbiddenRegionalGroups } from './forbidden-regional.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { act, addPlayer, view } from './game.mjs';
function setup(mode = 'solo', size = 4, theme = 'Comidas e bebidas', total = 4) {
  const room = { game: 'palavra-proibida', players: [], phase: 'lobby', index: 0, used: new Set() };
  for (let i = 0; i < size; i++) addPlayer(room, 'Jogador ' + i);
  const play = (i, action, data = {}) => act(room, room.players[i], { number: room.index + 1, action, ...data });
  play(0, 'group-mode', { mode });
  play(0, 'start', { roundTime: 60, total, categories: [theme] });
  room.openingAt = 0;
  play(0, 'word-hint', { clue: 'xyzxyzxyz' });
  return { room, play, hit: i => play(i, 'word-guess', { clue: room.round.word }),
    scores: () => room.players.map(p => p.score), state: i => view(room, room.players[i]) };
}
test('individual mantém palpites privados, dá um bônus por pessoa que acertar', () => {
  const { room, play, hit, scores, state } = setup();
  play(2, 'word-guess', { clue: 'abcdefxyz' });
  hit(1);
  assert.equal(room.phase, 'word-live');
  assert.deepEqual(scores(), [1, 2, 0, 0]);
  assert.equal(state(3).round.word, undefined);
  assert.deepEqual(state(3).round.guesses, []);
  assert.deepEqual(state(1).round.winners, [room.players[1].id]);
  assert.throws(() => hit(1));
  assert.throws(() => hit(0));
  assert.throws(() => play(0, 'word-skip'));
  play(0, 'word-hint', { clue: 'xyzxyzxyz' });
  hit(2);
  assert.deepEqual(scores(), [2, 2, 2, 0]);
  hit(3);
  assert.equal(room.phase, 'result');
  assert.deepEqual(scores(), [3, 2, 2, 2]);
  const bonuses = state(2).scoreboard.history.flatMap(h => h.changes)
    .filter(change => change.id === room.players[0].id);
  assert.deepEqual(bonuses.map(change => change.delta), [1, 1, 1]);
  play(0, 'next');
  assert.deepEqual(state(2).round.winners, []);
  assert.equal(room.round.giver, room.players[1].id);
});
test('tempo esgotado preserva acertos e passa à próxima rodada', () => {
  const { room, play, hit, scores, state } = setup();
  hit(2);
  hit(3);
  room.round.deadline = 0;
  assert.equal(state(1).round.outcome, 'timeout');
  assert.deepEqual(state(1).round.winners, [room.players[2].id, room.players[3].id]);
  play(0, 'next');
  assert.deepEqual(scores(), [2, 0, 2, 2]);
});
for (const mode of ['duplas','equipes','solo']) test(mode + ' com um único acerto necessário', () => {
  const { room, hit, scores } = setup(mode, mode === 'solo' ? 2 : 4);
  hit(1);
  assert.equal(room.phase, 'result');
  assert.deepEqual(scores().slice(0,2), [1,2]);
});

test('pistas bloqueiam equivalentes, flexões, grafias próximas e disfarces', () => {
  const { room, play, state } = setup();
  Object.assign(room.round, { word: 'Futebol', forbidden: ['bola', 'goleiro', 'campo', 'chute', 'gol'], hints: [] });
  for (const clue of ['uma pelota', 'bolinhas', 'B.O.L.A', 'bo-la', 'b0la', 'boola', 'um guarda-redes',
    'goleirro', 'GOLEIROS', 'golll', 'um gramado', 'soccer', 'futeblo', 'chutou', 'arqueira']) {
    assert.throws(() => play(0, 'word-hint', { clue }), /Reformule/, clue);
  }
  assert.deepEqual(state(2).round.hints, []);
  for (const clue of ['tem onze de cada lado', 'golfinho', 'cebola', 'campanha', 'é popular no Brasil']) {
    play(0, 'word-hint', { clue });
  }
  assert.equal(state(2).round.hints.length, 5);
});
test('sinônimos brasileiros e termos compostos sem bloquear palavras isoladas', () => {
  const { room, play } = setup();
  room.round.word = 'Pizza';
  room.round.forbidden = ['mandioca', 'cachorro', 'televisão', 'leite condensado', 'pão'];
  for (const clue of ['aipim', 'macaxeira', 'cães', 'cadela', 'TV', 'leite moça', 'pães', 'pãozinho']) {
    assert.throws(() => play(0, 'word-hint', { clue }), /Reformule/, clue);
  }
  play(0, 'word-hint', { clue: 'tem leite' });
});
test('o treino do bot mantém a pista inicial válida', async () => {
  const { startPractice } = await import('./training.mjs');
  const room = { game: 'palavra-proibida', players: [], phase: 'lobby', index: 0, used: new Set() };
  startPractice(room, addPlayer(room, 'Pessoa'));
  assert.equal(room.round.hints.length, 1);
});

test('cada carta dos 27 temas bloqueia as expressões locais, mesmo nas pistas de uma frase', () => {
  const key = s => s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
  const categories = setup().state(0).categories.slice(1);
  assert.deepEqual(Object.keys(forbiddenRegionalGroups).sort(), categories.sort());
  for (const theme of categories) {
    const { room, play } = setup('solo', 2, theme, 12);
    const cards = new Set();
    for (let i = 0; i < 12; i++) {
      const { word, forbidden, hints } = room.round;
      cards.add(word);
      const terms = new Set([word, ...forbidden].map(key));
      const aliases = forbiddenRegionalGroups[theme].flatMap(group => {
        const [term, ...names] = group.split('|');
        return terms.has(key(term)) ? names : [];
      });
      assert.ok(aliases.length, theme + ' / ' + word);
      const previous = hints.length;
      for (const alias of aliases) {
        assert.throws(() => play(i % 2, 'word-hint', { clue: 'Lembra ' + alias + '!' }), /Reformule/, theme + ' / ' + word + ' / ' + alias);
      }
      assert.equal(hints.length, previous);
      play(i % 2, 'word-skip');
      play(0, 'next');
    }
    assert.equal(cards.size, 12);
  }
});

test('apelidos de outros clubes também são proibidos sem afetar outros temas', () => {
  const { room, play } = setup();
  const hint = clue => play(0, 'word-hint', { clue });
  Object.assign(room.round, { theme: 'Futebol brasileiro', word: 'Fluminense', forbidden: ['Flamengo'] });
  assert.throws(() => hint('Rival do MENGO'), /Reformule/);
  assert.throws(() => hint('Clássico com o Malvadão'), /Reformule/);
  Object.assign(room.round, { theme: 'Animais e natureza', word: 'Tucano', forbidden: ['Galo'] });
  hint('Atletico Mineiro');
  Object.assign(room.round, { theme: 'Sabores e lanches', word: 'Pão de queijo', forbidden: ['padaria'] });
  assert.throws(() => hint('Lá na padoca'), /Reformule/);
  hint('Gosto de comer no café da manhã');
});
