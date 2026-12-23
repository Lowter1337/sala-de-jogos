import { extraIdentityDeck } from './identity-expansion.mjs';

import { addThemedCards, themedCards } from './thematic-decks.mjs';

export const originalIdentityDeck = {
  'Animais': [
    'Capivara', 'Lontra', 'Pinguim', 'Ornitorrinco', 'Girafa', 'Cavalo-marinho',
    'Quati', 'Tucano', 'Camaleão', 'Tamanduá', 'Coruja', 'Jacaré',
  ],
  'Comidas': [
    'Pão de queijo', 'Brigadeiro', 'Açaí', 'Tapioca', 'Pastel', 'Feijoada',
    'Pudim', 'Churros', 'Pipoca', 'Esfiha', 'Coxinha', 'Paçoca',
  ],
  'Profissões': [
    'Bombeiro', 'Dentista', 'Astronauta', 'Jardineiro', 'Cozinheiro', 'Fotógrafo',
    'Capitão de navio', 'Dublador', 'Maquinista', 'Bibliotecário', 'Carteiro', 'Padeiro',
  ],
  'Objetos': [
    'Guarda-chuva', 'Ampulheta', 'Binóculo', 'Microfone', 'Bússola', 'Mochila',
    'Abajur', 'Ventilador', 'Cadeado', 'Espelho', 'Grampeador', 'Prancha de surfe',
  ],
  'Personagens': [
    'Shrek', 'Asterix', 'Link', 'Bob Esponja', 'Homem-Aranha', 'Mulher-Maravilha',
    'Darth Vader', 'Scooby-Doo', 'Harry Potter', 'Tintim', 'Mario', 'Princesa Leia',
  ],
  'Esportes': [
    'Basquete', 'Badminton', 'Tênis de mesa', 'Judô', 'Surfe', 'Curling',
    'Esgrima', 'Vôlei de praia', 'Futebol', 'Ginástica artística', 'Remo', 'Handebol',
  ],
  ...extraIdentityDeck,
};

const newIdentityCards = Object.fromEntries(Object.entries(themedCards).map(([theme, cards]) =>
  [theme, cards.map(card => card.answer)]));
export const identityDeck = addThemedCards(originalIdentityDeck, newIdentityCards);
