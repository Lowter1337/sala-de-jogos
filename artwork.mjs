import { originalIdentityDeck } from './identity-deck.mjs';

export const gameArtwork = {
  'nota-secreta': 'capa-nota-secreta',
  'resposta-falsa': 'capa-resposta-falsa',
  'quem-sou-eu': 'capa-quem-sou-eu',
  'palavra-proibida': 'capa-palavra-proibida',
  'respostas-sem-perguntas': 'capa-respostas-sem-perguntas',
  duvido: 'capa-duvido',
  impostor: 'capa-impostor',
  'quem-mente-melhor': 'capa-quem-mente-melhor',
  'expedicao-ao-arquivo': 'capa-expedicao-ao-arquivo',
  'o-intruso': 'capa-o-intruso',
  'linha-do-tempo': 'capa-linha-do-tempo',
  'corrida-das-pistas': 'capa-corrida-das-pistas',
  'jogo-do-limite': 'capa-jogo-do-limite',
  'top-5': 'capa-top-5',
  'leilao-de-conhecimento': 'capa-leilao-de-conhecimento',
};

export const originalIdentityArtwork = {
  'Capivara': 'capivara',
  'Pinguim': 'pinguim',
  'Girafa': 'girafa',
  'Brigadeiro': 'brigadeiro',
  'Guarda-chuva': 'guarda-chuva',
  'Ampulheta': 'ampulheta',
  'Lontra': 'lontra',
  'Tucano': 'tucano',
  'Camaleão': 'camaleao',
  'Coruja': 'coruja',
  'Pão de queijo': 'pao-de-queijo',
  'Açaí': 'acai',
  'Pastel': 'pastel',
  'Pudim': 'pudim',
  'Microfone': 'microfone',
  'Bússola': 'bussola',
  'Cadeado': 'cadeado',
  'Mochila': 'mochila',
  'Astronauta': 'astronauta',
  'Bombeiro': 'bombeiro',
  'Futebol': 'futebol',
  'Basquete': 'basquete',
};

function cardArtId(name) {
  return 'carta-' + name.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const portraitCards = new Set(originalIdentityDeck['Personagens de anime']);

export const identityArtwork = Object.fromEntries(Object.values(originalIdentityDeck).flat().map(name =>
  [name, originalIdentityArtwork[name] ?? cardArtId(name) + (portraitCards.has(name) ? '-retrato' : '')]));

export const themeArtwork = {
  'Animais': 'tema-animais',
  'Comidas': 'tema-comidas',
  'Profissões': 'tema-profissoes',
  'Objetos': 'tema-objetos',
  'Personagens': 'tema-personagens',
  'Esportes': 'tema-esportes',
  'Futebol brasileiro': 'tema-futebol-brasileiro',
  'Séries': 'tema-series',
  'Memes e cultura geek': 'tema-memes-e-geek',
  'Personagens da Disney': 'tema-disney',
  'Jogadores famosos de futebol': 'tema-jogadores',
  'Jogos de videogame': 'tema-videogame',
  'Personagens de anime': 'tema-anime',
  'Pokémon': 'tema-pokemon',
  'Futebol': 'tema-jogadores',
  'Animes': 'tema-anime',
  'Desenhos clássicos': 'tema-disney',
  'Basquete': 'tema-esportes',
  'Filmes': 'tema-series',
  'ARK: Survival Evolved': 'tema-videogame',
  'SMITE': 'tema-videogame',
  'Mitologia': 'tema-personagens',
  'Jogos de sobrevivência': 'tema-videogame',
  'Cultura geek e quadrinhos': 'tema-memes-e-geek',
};

export function artworkUrl(id) {
  return '/midia/jogos/' + id + '.webp';
}

export const artworkAssets = [...new Set([
  ...Object.values(gameArtwork), ...Object.values(identityArtwork), ...Object.values(themeArtwork),
])].map(id => [artworkUrl(id), 'midia/jogos/' + id + '.webp', 'image/webp']);
