import { setGameThemes } from './theme-selection.mjs';

const distortDeck = {
  'Memes e cultura geek': [
    'Um cachorro tomando café enquanto tudo pega fogo', 'Um gato julgando um prato de feijão', 'Um robô levando uma bronca da avó',
    'Uma capivara de óculos fazendo uma transmissão', 'Um alienígena tentando usar um controle remoto', 'Um mago preso na fila do mercado',
    'Um dragão fazendo miojo', 'Um dinossauro usando internet discada', 'Uma torradeira em uma reunião por vídeo',
  ],
  'Futebol brasileiro': [
    'Um goleiro defendendo com um guarda-chuva', 'Um árbitro mostrando cartão amarelo para uma galinha',
    'Dois torcedores brigando pela última coxinha', 'Um time erguendo uma taça feita de panela', 'Uma capivara invadindo o campo',
    'Uma disputa de pênaltis na praia', 'Um gandula pegando a bola no telhado', 'Uma torcida cantando na chuva', 'Uma final de várzea com animais na arquibancada',
  ],
  'Desenhos clássicos': [
    'Um gato e um rato fazendo as pazes', 'Um cientista pequeno salvando o almoço', 'Um trio de heroínas chegando de bicicleta',
    'Um cachorro medroso diante de uma geladeira assombrada', 'Uma turma de detetives seguindo pegadas de gelatina',
    'Um menino com um relógio que vira monstro', 'Um esqueleto dançando samba', 'Um carteiro veloz fugindo de um foguete', 'Um urso tentando abrir uma cesta de piquenique',
  ],
  'Brasil e cotidiano': [
    'Uma capivara andando de ônibus lotado', 'Uma avó segurando a fila do pão de queijo', 'Um entregador de pizza num barco',
    'Uma escola de samba em um elevador', 'Um churrasco na chuva', 'Uma festa junina com um astronauta', 'Um vendedor de pastel fugindo de um ganso',
    'Uma professora dando aula para pinguins', 'Um cachorro tomando banho no tanque', 'Uma partida de dominó no espaço',
  ],
  'Pokémon': [
    'Pikachu tentando carregar um celular', 'Snorlax dormindo no meio da ciclovia', 'Squirtle lavando um carro com jato de água',
    'Bulbasaur cuidando de uma horta', 'Magikarp tentando saltar uma cachoeira', 'Eevee olhando seus reflexos em vários espelhos',
    'Jigglypuff cantando num karaokê', 'Charmander acendendo velas de aniversário',
  ],
  'Jogos de videogame': [
    'Um cavaleiro tentando abrir uma porta que empurra', 'Uma fazendeira colhendo abóboras gigantes', 'Um herói pulando por cima de um rio de café',
    'Um chef preparando um hambúrguer para zumbis', 'Um jogador construindo uma casa quadrada', 'Um pirata jogando corrida de carrinho',
    'Um vilão perdendo para o tutorial', 'Um personagem fazendo compras com moedas gigantes',
  ],
  'Animes': [
    'Um ninja fazendo ramen para um time inteiro', 'Um pirata de chapéu de palha preso numa banheira', 'Um guerreiro treinando em cima de uma nuvem',
    'Um caçador enfrentando um fantasma de lençol', 'Uma jogadora de vôlei saltando até a Lua',
    'Um robô gigante tentando andar de skate', 'Uma espadachim cortando um bolo enorme', 'Um estudante despertando poderes na aula de matemática',
  ],
  'Mitologia': [
    'Medusa no salão de beleza', 'Zeus carregando o celular com um raio', 'Poseidon pescando num aquário',
    'Um minotauro perdido no próprio labirinto', 'Thor tentando abrir uma lata com seu martelo',
    'Anúbis esperando a hora do recreio', 'Ícaro voando com um guarda-sol', 'Um ciclope fazendo teste de visão',
  ],
};
const distortCategories = Object.keys(distortDeck);
const distortDrawingPattern = /^[0-7][0-2](?:[0-9a-f]{4})+(?:\.[0-7][0-2](?:[0-9a-f]{4})+)*$/;

function distortChain(room, player) {
  const index = room.players.indexOf(player);
  return room.distort.books[(index - room.index + room.players.length) % room.players.length];
}

export function distortView(room, player) {
  if (room.phase === 'lobby') return { categories: distortCategories };
  const { books } = room.distort;
  const { entries, suggestion, theme } = distortChain(room, player);
  if (room.phase === 'result') return { distort: { books } };
  return {
    distort: {
      total: room.players.length,
      ready: books.filter(book => book.entries.length > room.index).length,
      submitted: entries.length > room.index,
      input: room.index ? entries[room.index - 1]?.value : undefined,
      suggestion: room.index ? undefined : suggestion,
      theme: room.index ? undefined : theme,
    },
  };
}

export function distortAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  if (data.action === 'start') {
    requireGame(host && room.phase === 'lobby' && room.players.length >= 4, 'Convide pelo menos quatro jogadores.');
    setGameThemes(room, data, distortCategories, requireGame, 'Misturar temas');
    const suggestions = room.categories.flatMap(theme => distortDeck[theme].map(suggestion => ({ theme, suggestion })));
    const available = [...suggestions];
    room.distort = { books: room.players.map(owner => {
      if (!available.length) available.push(...suggestions);
      const [card] = available.splice(randomInt(available.length), 1);
      return { owner: owner.id, entries: [], ...card };
    }) };
    room.index = 0;
    room.phase = 'distort-turn';
    return;
  }
  if (data.action === 'reset') {
    requireGame(host && room.phase === 'result', 'Só o anfitrião pode começar outra partida após a revelação.');
    room.phase = 'lobby';
    room.index = 0;
    room.distort = undefined;
    return;
  }
  requireGame(data.action === 'distort-submit' && room.phase === 'distort-turn' && data.number === room.index + 1,
    'Esta etapa já terminou.');
  const book = distortChain(room, player);
  requireGame(book.entries.length === room.index, 'Você já enviou sua contribuição.');
  const value = typeof data.value === 'string' ? data.value.trim() : '';
  const drawing = room.index % 2 === 1;
  requireGame(drawing ? value.length <= 3600 && distortDrawingPattern.test(value) : value.length > 0 && value.length <= 160,
    drawing ? 'Faça um desenho dentro do limite da tela antes de enviar.' : 'Escreva uma frase de até 160 caracteres.');
  book.entries.push({ player: player.id, kind: drawing ? 'drawing' : 'text', value });
  if (room.distort.books.every(candidate => candidate.entries.length > room.index)) {
    if (room.index + 1 === room.players.length) room.phase = 'result';
    else room.index++;
  }
}
