const byId = id => document.getElementById(id);
const suits = [
  ['olho', 'Olho'], ['dente', 'Dente'], ['faca', 'Faca'], ['cadeado', 'Cadeado'],
  ['cova', 'Cova'], ['sangue', 'Sangue'], ['osso', 'Osso'], ['pendulo', 'Pêndulo'],
];
const ranks = ['a', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'j', 'q', 'k'];
const rankNames = { a: 'Ás', j: 'Valete', q: 'Dama', k: 'Rei' };
const cards = suits.flatMap(([suit, name]) => ranks.map(rank => ({
  id: suit + '-' + rank,
  suit,
  name: suit === 'osso' && rank === 'a' ? 'Bobo da Corte de Osso' : (rankNames[rank] ?? rank) + ' de ' + name,
})));
const moods = [
  ['meia-noite', 'Salão da Meia-Noite'],
  ['adega', 'Adega Rubra'],
  ['observatorio', 'Observatório do Pêndulo'],
  ['arquivo', 'Arquivo dos Oito Naipes'],
];
const back = './midia/oito-naipes/verso.webp';
const status = byId('table-status');
const draw = byId('draw-card');
const reveal = byId('reveal-opponent');
const stage = document.querySelector('.stage');
let mood = -1;
let deck, hand, player, opponent, revealed;

function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function cardImage(card, hidden = false, animate = false) {
  const image = document.createElement('img');
  image.className = animate ? 'playing-card dealt' : 'playing-card';
  image.alt = hidden ? 'Carta virada para baixo' : card.name;
  image.src = hidden ? back : './midia/oito-naipes/' + card.id + '.webp';
  image.width = 422;
  image.height = 632;
  image.decoding = 'async';
  return image;
}

function renderTable(newPlayer, newOpponent) {
  byId('player-cards').style.setProperty('--count', player.length);
  byId('opponent-cards').style.setProperty('--count', opponent.length);
  byId('player-cards').replaceChildren(...player.map(card => cardImage(card, false, card === newPlayer)));
  byId('opponent-cards').replaceChildren(...opponent.map(card => cardImage(card, !revealed, card === newOpponent)));
  reveal.textContent = revealed ? 'Ocultar cartas' : 'Revelar cartas';
  reveal.setAttribute('aria-pressed', revealed);
  draw.disabled = deck.length === 0;
}

function renderHand() {
  byId('hand').replaceChildren(...hand.map(card => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.card = card.id;
    button.setAttribute('aria-label', 'Jogar ' + card.name);
    const image = cardImage(card);
    image.alt = '';
    button.append(image);
    return button;
  }));
}

function startTable() {
  mood = (mood + 1) % moods.length;
  document.body.dataset.ambience = moods[mood][0];
  byId('ambience-name').textContent = moods[mood][1];
  if (mood === 0 && !deck) {
    const opening = ['osso-a', 'pendulo-8', 'faca-5', 'cadeado-7', 'olho-3', 'sangue-8'];
    deck = shuffled(cards.filter(card => !opening.includes(card.id)));
    deck.push(...opening.map(id => cards.find(card => card.id === id)));
  } else deck = shuffled(cards);
  hand = deck.splice(-3);
  player = [deck.pop()];
  opponent = [deck.pop(), deck.pop()];
  revealed = false;
  renderTable(player[0], opponent[0]);
  renderHand();
  stage.classList.remove('scene-changed');
  void stage.offsetWidth;
  stage.classList.add('scene-changed');
  status.textContent = 'Escolha uma carta para jogar na mesa.';
}

byId('hand').addEventListener('click', event => {
  const button = event.target.closest('[data-card]');
  if (!button) return;
  const index = hand.findIndex(card => card.id === button.dataset.card);
  if (index < 0) return;
  const [card] = hand.splice(index, 1);
  player.push(card);
  const reply = deck.pop();
  if (reply) opponent.push(reply);
  renderTable(card, reply);
  renderHand();
  (byId('hand').children[Math.min(index, hand.length - 1)] ?? (draw.disabled ? byId('new-table') : draw)).focus({ preventScroll: true });
  status.textContent = card.name + ' foi para a mesa.';
});

draw.addEventListener('click', () => {
  const card = deck.pop();
  if (!card) return;
  hand.push(card);
  renderHand();
  draw.disabled = deck.length === 0;
  byId('hand').lastElementChild.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  status.textContent = 'Você comprou ' + card.name + '.';
});

reveal.addEventListener('click', () => {
  revealed = !revealed;
  renderTable();
  status.textContent = revealed ? 'As cartas do adversário estão visíveis.' : 'As cartas do adversário estão viradas para baixo.';
});
byId('new-table').addEventListener('click', startTable);

const suitButtons = suits.map(([id, title]) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'quiet';
  button.textContent = title;
  button.dataset.suit = id;
  return button;
});
byId('suits').append(...suitButtons);
function showSuit(suit) {
  for (const button of suitButtons) button.setAttribute('aria-pressed', button.dataset.suit === suit);
  byId('deck-cards').replaceChildren(...cards.filter(card => card.suit === suit).map(card => cardImage(card)));
}
byId('suits').addEventListener('click', event => {
  const button = event.target.closest('[data-suit]');
  if (button) showSuit(button.dataset.suit);
});
byId('show-deck').addEventListener('click', () => {
  showSuit('olho');
  byId('deck-dialog').showModal();
});
startTable();
