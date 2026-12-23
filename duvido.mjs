import { auctionAnswerDeck } from './auction-answers.mjs';
import { activeThemes, drawThemedCard, setGameThemes } from './theme-selection.mjs';
import { addThemedCards } from './thematic-decks.mjs';
import { thematicLists } from './thematic-lists.mjs';

const challengeDeck = addThemedCards({
  'Dia a dia': [
    'Objetos que cabem em uma mochila', 'Coisas que costumam ficar no banheiro',
    'Utensílios de cozinha', 'Motivos para usar um guarda-chuva', 'Objetos que funcionam com pilha',
    'Coisas que você leva para a praia', 'Objetos feitos principalmente de vidro',
    'Produtos de limpeza', 'Coisas que têm zíper', 'Itens que costumam ficar numa mesa de trabalho',
    'Presentes que cabem em uma caixa de sapatos', 'Coisas que fazem barulho quando você aperta um botão',
  ],
  'Comidas e bebidas': [
    'Frutas que têm sementes ou caroço', 'Sabores de sorvete', 'Salgados de festa',
    'Sobremesas brasileiras', 'Bebidas sem álcool', 'Coisas que podem ser colocadas em uma pizza',
    'Tipos de queijo', 'Pratos que levam arroz', 'Comidas vendidas em feira livre',
    'Ingredientes que podem ir em uma salada', 'Comidas que podem ser feitas com milho', 'Frutas cítricas',
  ],
  'Bichos e natureza': [
    'Mamíferos marinhos', 'Aves encontradas no Brasil', 'Animais que botam ovos', 'Raças de cachorro',
    'Animais que vivem na Amazônia', 'Animais com carapaça ou concha', 'Árvores frutíferas',
    'Insetos que voam', 'Felinos selvagens', 'Animais que vivem principalmente em água doce',
    'Animais que têm chifres ou galhadas', 'Flores comuns em jardins ou floriculturas',
  ],
  'Brasil e mundo': [
    'Capitais brasileiras', 'Países da América do Sul', 'Capitais da Europa',
    'Municípios do estado de São Paulo', 'Países que fazem fronteira com o Brasil',
    'Países insulares', 'Países que começam com a letra A em português',
    'Países que adotam o espanhol como língua oficial', 'Lugares turísticos famosos do Rio de Janeiro',
    'Países africanos', 'Estados brasileiros sem litoral', 'Países da Ásia',
  ],
  'Futebol brasileiro': [
    'Clubes que já ganharam a Copa do Brasil masculina', 'Clubes sediados no estado de São Paulo',
    'Clubes sediados no estado do Rio de Janeiro', 'Clubes sediados no Nordeste',
    'Clubes brasileiros que já ganharam a Libertadores masculina', 'Goleiros que defenderam a seleção brasileira masculina',
    'Brasileiros que jogaram no Real Madrid', 'Jogadoras que defenderam a seleção brasileira feminina',
    'Clubes que já ganharam o Campeonato Brasileiro masculino', 'Estádios de futebol no Brasil',
    'Jogadores da seleção brasileira masculina na Copa de 2002', 'Clubes brasileiros com vermelho no uniforme principal',
  ],
  'Esportes': [
    'Modalidades dos Jogos Olímpicos de Verão', 'Esportes praticados em duplas',
    'Times da NBA', 'Países que já sediaram Jogos Olímpicos de Verão',
    'Esportes disputados com raquete', 'Esportes praticados na água',
    'Provas individuais de atletismo', 'Tenistas que ganharam um Grand Slam de simples',
    'Técnicos brasileiros campeões da Copa do Mundo masculina', 'Esportes em que se usa capacete',
    'Seleções campeãs da Copa do Mundo masculina', 'Pilotos que venceram ao menos um Grande Prêmio de Fórmula 1',
  ],
  'Séries e cinema': [
    'Séries de comédia', 'Filmes de animação com animais falantes', 'Personagens de séries com superpoderes',
    'Séries ambientadas em escolas', 'Filmes com mais de uma continuação',
    'Séries com investigação policial', 'Séries com protagonistas adolescentes', 'Filmes com viagem no tempo',
    'Filmes que se passam no espaço', 'Séries brasileiras', 'Filmes de animação que viraram franquias',
    'Atores ou atrizes que interpretaram personagens da Marvel no cinema',
  ],
  'Cultura geek': [
    'Pokémon da primeira geração', 'Animes com torneios ou competições', 'Jogos de corrida',
    'Jogos de videogame com cooperação local', 'Personagens de Dragon Ball', 'Personagens de One Piece',
    'Jogos que dão pra jogar pelo navegador', 'Personagens que usam espada em videogames',
    'Fabricantes de consoles de videogame', 'Jogos com mundo aberto', 'Jogos de plataforma em 2D',
    'Vilões de histórias em quadrinhos',
  ],
}, thematicLists);

const auctionExtras = {
  'Dia a dia': ['Objetos que uma pessoa pode guardar num porta-luvas', 'Itens encontrados numa farmácia', 'Coisas que usam rosca para fechar'],
  'Comidas e bebidas': ['Recheios salgados de pastel', 'Ingredientes que podem entrar numa sopa', 'Tipos de massa italiana'],
  'Bichos e natureza': ['Animais que podem mudar de cor', 'Animais com nomes de duas palavras', 'Árvores encontradas no Brasil'],
  'Brasil e mundo': ['Capitais da América do Sul', 'Países que falam português oficialmente', 'Estados brasileiros que começam com a letra M'],
  'Futebol brasileiro': ['Times que já jogaram a Série A do Brasileirão', 'Clubes brasileiros que já disputaram a Série B', 'Brasileiros que disputaram a Copa do Mundo masculina de 1994'],
  'Esportes': ['Equipes que já venceram um Grande Prêmio de Fórmula 1', 'Provas de natação em piscina olímpica', 'Campeões de simples do torneio de Wimbledon'],
  'Séries e cinema': ['Filmes com Adam Sandler no elenco', 'Filmes de animação da Pixar', 'Séries que têm nome de personagem no título'],
  'Cultura geek': ['Jogos que saíram para Nintendo 64', 'Jogos com modo para dois jogadores no mesmo console', 'Personagens que aparecem em filmes de Star Wars'],
};

const duelCategories = ['Misturar temas', ...Object.keys(challengeDeck)];
const duelLengths = [4, 6, 8];
const duelTimes = [45, 60, 90];
const auctionMaxBid = 20;
const duelPreparationSeconds = 5;
const auctionSeconds = 30;

function isAuction(room) {
  return room.game === 'leilao-de-conhecimento';
}

function duelPoints(room) {
  return isAuction(room) ? 1 : 2;
}

function duelItemKey(text) {
  return text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function startDuel(room, randomInt) {
  const categories = activeThemes(room, duelCategories);
  const deck = categories.flatMap(theme => [
    ...new Set([...challengeDeck[theme], ...(isAuction(room) ? [
      ...(auctionExtras[theme] ?? []), ...(auctionAnswerDeck[theme] ?? []).map(([prompt]) => prompt),
    ] : [])]),
  ].map(prompt => ({ theme, prompt })));
  let available = deck.filter(card => !room.used.has(card.prompt) && !room.duelPrompts.includes(card.prompt));
  if (!available.length) {
    for (const card of deck) room.used.delete(card.prompt);
    available = deck.filter(card => !room.duelPrompts.includes(card.prompt));
  }
  const checked = isAuction(room) ? available.filter(card => auctionAnswerList(card)) : [];
  const card = drawThemedCard(room, checked.length ? checked : available, randomInt);
  room.used.add(card.prompt);
  room.duelPrompts.push(card.prompt);
  room.round = { ...card, turn: room.index % room.players.length, bids: [], items: [], votes: {}, passed: [] };
  room.phase = 'duel-bid';
}

function auctionAnswerList(round) {
  return auctionAnswerDeck[round.theme]?.find(([prompt]) => prompt === round.prompt)?.[1];
}

function auctionBidCap(round) {
  const answers = round && auctionAnswerList(round);
  return answers ? Math.min(auctionMaxBid, answers.split(';').length) : auctionMaxBid;
}

function beginDuelList(room, opponent) {
  room.round.challenger = opponent;
  room.round.startsAt = Date.now() + (isAuction(room) ? 0 : duelPreparationSeconds * 1000);
  room.round.deadline = room.round.startsAt + room.roundTime * 1000;
  room.phase = 'duel-list';
}

function advanceAuction(room) {
  const round = room.round;
  const leader = round.bids.at(-1).player;
  for (let offset = 1; offset <= room.players.length; offset++) {
    const index = (round.turn + offset) % room.players.length;
    const candidate = room.players[index].id;
    if (candidate !== leader && !round.passed.includes(candidate)) {
      round.turn = index;
      return;
    }
  }
  const runnerUp = round.bids.findLast(bid => bid.player !== leader)?.player ?? round.passed.at(-1);
  beginDuelList(room, runnerUp);
}

function duelExpired(room) {
  return room.phase === 'duel-list' && Date.now() >= room.round.deadline;
}

function settleDuel(room, outcome, winner) {
  room.round.outcome = outcome;
  room.round.winner = winner;
  if (winner) room.players.find(player => player.id === winner).score += duelPoints(room);
  room.phase = 'result';
}

export function duvidoView(room, player) {
  const round = room.round;
  const expired = duelExpired(room);
  const phase = expired ? 'result' : room.phase;
  const reveal = phase === 'result';
  const bidder = round?.bids.at(-1)?.player;
  const votes = Object.values(round?.votes ?? {});
  const preparing = phase === 'duel-list' && Date.now() < round.startsAt;
  const result = {
    categories: duelCategories, lengths: duelLengths, times: isAuction(room) ? [auctionSeconds] : duelTimes,
    points: duelPoints(room), total: room.total, maxBid: isAuction(room) ? auctionBidCap(round) : undefined, phase,
    round: round && {
      theme: round.theme, prompt: round.prompt, turn: room.players[round.turn].id,
      bids: round.bids, challenger: round.challenger, deadline: preparing ? round.startsAt : round.deadline,
      preparing, automatic: isAuction(room) && Boolean(auctionAnswerList(round)),
      passed: isAuction(room) ? round.passed : undefined,
      items: phase === 'duel-list' && bidder !== player.id ? undefined : round.items,
      listed: round.items.length, voted: votes.length, ownVote: round.votes[player.id],
      approvals: reveal ? votes.filter(vote => vote === 'valid').length : undefined,
      rejections: reveal ? votes.filter(vote => vote === 'invalid').length : undefined,
      outcome: expired ? 'timeout' : round.outcome,
      winner: expired ? round.challenger : round.winner,
    },
  };
  if (expired) {
    result.players = room.players.map(({ id, name, score }) => ({
      id, name, score: score + (id === round.challenger ? duelPoints(room) : 0),
    }));
  }
  return result;
}

export function duvidoAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  const { round } = room;
  const current = data.number === room.index + 1;
  const last = round?.bids.at(-1);
  const auction = isAuction(room);
  if (duelExpired(room)) settleDuel(room, 'timeout', round.challenger);
  switch (data.action) {
    case 'start':
      requireGame(host && room.phase === 'lobby' && room.players.length >= (auction ? 2 : 3),
        auction ? 'A sala precisa de pelo menos 2 jogadores.' : 'A sala precisa de pelo menos 3 jogadores.');
      requireGame(duelLengths.includes(data.total) && (auction || duelTimes.includes(data.roundTime)),
        'Escolha o tempo e o número de rodadas.');
      setGameThemes(room, data, duelCategories, requireGame);
      room.total = data.total;
      room.roundTime = auction ? auctionSeconds : data.roundTime;
      room.duelPrompts = [];
      startDuel(room, randomInt);
      break;
    case 'bid':
      requireGame(current && room.phase === 'duel-bid' && player === room.players[round.turn], 'Aguarde sua vez de dar um lance.');
      requireGame(Number.isSafeInteger(data.bid) && data.bid > (last?.count ?? 0) && (!auction || data.bid <= auctionBidCap(round)),
        auction ? 'Dê um lance maior que o anterior e dentro do limite da carta.' : 'Dê um lance inteiro maior que o anterior.');
      round.bids.push({ player: player.id, count: data.bid });
      if (auction) advanceAuction(room);
      else round.turn = (round.turn + 1) % room.players.length;
      break;
    case 'doubt':
      requireGame(!auction && current && room.phase === 'duel-bid' && player === room.players[round.turn] && last,
        'Aguarde sua vez e o primeiro lance.');
      beginDuelList(room, player.id);
      break;
    case 'auction-pass':
      requireGame(auction && current && room.phase === 'duel-bid' && player === room.players[round.turn] && last,
        'Só é possível passar na sua vez, depois de um lance.');
      round.passed.push(player.id);
      advanceAuction(room);
      break;
    case 'duel-item': {
      requireGame(current && room.phase === 'duel-list' && player.id === last.player, 'A lista não está aceitando seus itens.');
      requireGame(!(Date.now() < round.startsAt), 'Espere os cinco segundos de preparação.');
      const item = typeof data.clue === 'string' ? data.clue.trim() : '';
      const key = duelItemKey(item);
      requireGame(key && item.length <= 72, 'Escreva um item de até 72 caracteres.');
      const answers = auction ? auctionAnswerList(round) : undefined;
      const match = answers?.split(';').find(answer => answer.split('|').some(label => duelItemKey(label) === key));
      requireGame(!answers || match, 'Esse item não está no gabarito do desafio. Confira a grafia e tente outro.');
      const canonical = match?.split('|')[0] ?? item;
      requireGame(!round.items.some(existing => duelItemKey(existing) === duelItemKey(canonical)), 'Esse item já está na lista.');
      round.items.push(canonical);
      if (round.items.length === last.count) {
        if (answers) settleDuel(room, 'auto-approved', last.player);
        else room.phase = 'duel-vote';
      }
      break;
    }
    case 'duel-giveup':
      requireGame(current && room.phase === 'duel-list' && player.id === last.player, 'Só a pessoa desafiada pode desistir.');
      settleDuel(room, 'giveup', round.challenger);
      break;
    case 'duel-vote': {
      requireGame(current && room.phase === 'duel-vote' && player.id !== last.player && !round.votes[player.id],
        'Você já votou ou a lista não está em votação.');
      requireGame(data.answer === 'valid' || data.answer === 'invalid', 'Escolha se a lista é válida.');
      round.votes[player.id] = data.answer;
      const votes = Object.values(round.votes);
      if (votes.length === room.players.length - 1) {
        const approvals = votes.filter(vote => vote === 'valid').length;
        const rejections = votes.length - approvals;
        if (approvals === rejections && !auction) settleDuel(room, 'tie');
        else if (approvals > rejections) settleDuel(room, 'approved', last.player);
        else settleDuel(room, approvals === rejections ? 'unconfirmed' : 'rejected', round.challenger);
      }
      break;
    }
    case 'next':
      requireGame(host && current && room.phase === 'result', 'A rodada ainda não pode avançar.');
      if (room.index + 1 === room.total) {
        room.round = null;
        room.phase = 'finished';
      } else {
        room.index++;
        startDuel(room, randomInt);
      }
      break;
    case 'reset':
      requireGame(host && room.phase === 'finished', 'A partida ainda não terminou.');
      room.phase = 'lobby';
      room.index = 0;
      for (const member of room.players) member.score = 0;
      break;
    default:
      requireGame(false, 'Ação inválida.');
  }
}
