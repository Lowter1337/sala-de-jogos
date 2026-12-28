import test from 'node:test';
import assert from 'node:assert/strict';
import { act, addPlayer, view } from './game.mjs';
import { actPractice, startPractice, viewPractice } from './training.mjs';

const fresh = () => ({ game: 'nota-secreta', players: [], phase: 'lobby', index: 0, used: new Set() });
function match(size) {
  const room = fresh();
  for (let n = 0; n < size; n++) addPlayer(room, 'Pessoa ' + n);
  const play = (i, action, data = {}) => act(room, room.players[i], { action, number: room.index + 1, ...data });
  play(0, 'start', { categories: ['Dia a dia'] });
  room.openingAt = 0;
  return { room, play, state: i => view(room, room.players[i]) };
}
const question = { question: 'Um jogo de PS2' };
const answers = { clue: 'Coxinha', peerClue: 'Gran Turismo 4' };

test('só uma pessoa pergunta e só quem recebeu a nota responde', () => {
  const { room, play, state } = match(4);
  room.round.note = 8;
  assert.equal(state(0).round.note, 8);
  assert.ok(state(1).round.suggestions.length);
  assert.equal(state(2).round.suggestions, undefined);
  for (const i of [0,2,3]) assert.throws(() => play(i, 'note-question', question));
  play(1, 'note-question', question);
  assert.throws(() => play(1, 'note-question', question));
  assert.throws(() => play(0, 'clue', { clue: 'Coxinha' }));
  for (const i of [1,2,3]) assert.throws(() => play(i, 'clue', answers));
  play(0, 'clue', answers);
  assert.deepEqual(state(2).round.clues[0], { id: room.players[0].id, ...answers });
  assert.throws(() => play(0, 'guess', { guess: 8 }));
  assert.throws(() => play(1, 'guess', { guess: 11 }));
  play(1, 'guess', { guess: 8 });
  assert.throws(() => play(1, 'guess', { guess: 6 }));
  play(3, 'guess', { guess: 6 });
  assert.equal(state(1).round.ownGuess, 8);
  assert.equal(state(2).round.guessCount, 2);
  for (const key of ['ownGuess','results','note','noteGuesses']) assert.equal(state(2).round[key], undefined);
  assert.deepEqual(state(2).players.map(p => p.score), [0,0,0,0]);
  play(2, 'guess', { guess: 8 });
  assert.equal(room.phase, 'result');
  assert.deepEqual(state(0).round.results.map(p => p.points), [2,5,5,3]);
  assert.deepEqual(state(2).players.map(p => p.score), [2,5,5,3]);
  assert.equal(state(1).scoreboard.history.at(-1).changes.find(c => c.id === room.players[0].id).parts[0].kind, 'Bônus');
  play(0, 'next');
  assert.equal(state(2).round.suggestions.some(s => s.question === question.question), false);
});

for (const size of [2,4,10]) test('rodízio completo com ' + size + ' jogadores e nota zero', () => {
  const { room, play, state } = match(size);
  for (let i = 0; i < size; i++) {
    room.round.note = 0;
    const asker = (i + 1) % size;
    assert.equal(room.round.holder, room.players[i].id);
    assert.equal(room.round.asker, room.players[asker].id);
    play(asker, 'note-question', question);
    play(i, 'clue', answers);
    for (let j = 0; j < size; j++) if (j !== i) {
      play(j, 'guess', { guess: j === asker ? 0 : 10 });
      assert.equal(state(j).round.ownGuess, j === asker ? 0 : 10);
    }
    play(0, 'next');
  }
  assert.equal(room.phase, 'finished');
  assert.ok(room.players.every(p => p.score === 6));
});

test('treino permite perguntar e adivinhar sem conhecer a nota do bot', () => {
  const room = fresh();
  const human = addPlayer(room, 'Pessoa');
  startPractice(room, human);
  assert.equal(viewPractice(room, human).round.note, undefined);
  actPractice(room, human, { action: 'note-question', number: 1, ...question });
  assert.equal(room.phase, 'guess');
  assert.equal(viewPractice(room, human).round.clues[0].peerClue, 'Gran Turismo 4');
  actPractice(room, human, { action: 'guess', number: 1, guess: 8 });
  assert.equal(human.score, 5);
});
