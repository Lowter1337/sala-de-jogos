import {personalities,botSettings,rollBots} from './public/sete/bots.mjs';
import {levels,prepareBots} from './public/sete/local.mjs';
import { seteView, seteAct } from './public/sete/sete.mjs';
import { eightAct, eightView } from './oito-naipes.mjs';
import { alibiAct, alibiView } from './alibis.mjs';
import { feiraAct, feiraView } from './feira.mjs';
import { gambAct, gambView } from './gambiarra.mjs';
import { distortAct, distortView } from './distorcao.mjs';
import { configureRoomGroups, handlePairInvite, prepareRoomGroups, roomGroupsView } from './room-groups.mjs';
import { atlasAct, atlasView } from './atlas.mjs';
import { cityAct, cityView } from './cidade.mjs';
import { activeThemes, applyLobbyThemeAction, drawThemedCard, lobbyThemeView, setGameThemes } from './theme-selection.mjs';
import { bluffAct, bluffView } from './bluff.mjs';
import { identityAct, identityView } from './identity.mjs';
import { forbiddenAct, forbiddenView } from './forbidden.mjs';
import { duvidoAct, duvidoView } from './duvido.mjs';
import { spyAct, spyView } from './impostor.mjs';
import { limitAct, limitView } from './limite.mjs';
import { top5Act, top5View } from './top5.mjs';

import { truthAct, truthView } from './mentira.mjs';

import { raceAct, raceView } from './corrida.mjs';
import { timelineAct, timelineView } from './timeline.mjs';
import { intruderAct, intruderView } from './intruder.mjs';
import { archiveAct, archiveView } from './arquivo.mjs';
import { themedNote } from './thematic-decks.mjs';
import { noteQuestionKey, noteQuestionRepeated } from './public/text-match.mjs';

export function roomGame(game) {
  if (game === 'sete-encantos') return game;
  if (game === 'cidade-dorme' || game === 'desenha-e-distorce' || game === 'noite-de-jogos' || game === 'operacao-gambiarra' || game === 'feira-da-madrugada' || game === 'arquivo-de-alibis') return game;
  if (game === 'atlas-dos-vinculos' || game === 'mesa-dos-oito-naipes') return game;
  return ['resposta-falsa', 'quem-sou-eu', 'palavra-proibida', 'respostas-sem-perguntas', 'duvido', 'impostor', 'jogo-do-limite',
    'top-5', 'leilao-de-conhecimento', 'quem-mente-melhor', 'corrida-das-pistas', 'linha-do-tempo', 'o-intruso', 'expedicao-ao-arquivo'].includes(game)
    ? game : 'nota-secreta';
}

function votingGame(game) {
  return game === 'resposta-falsa' || game === 'respostas-sem-perguntas';
}

export function roomCapacity(room) {
  if (room.game === 'sete-encantos') return 4;
  if (room.game === 'mesa-dos-oito-naipes') return 2;
  if (room.game === 'arquivo-de-alibis') return 8;
  if (room.game === 'noite-de-jogos') return room.night?.capacity ?? 10;
  if (['atlas-dos-vinculos', 'operacao-gambiarra', 'feira-da-madrugada'].includes(room.game)) return 6;
  return votingGame(room.game) || ['duvido', 'impostor', 'top-5', 'leilao-de-conhecimento', 'quem-mente-melhor', 'corrida-das-pistas', 'linha-do-tempo', 'o-intruso', 'expedicao-ao-arquivo'].includes(room.game) ? 8 : 10;
}

export const roomListLifetime = 2 * 60_000;
export const roomHeartbeatInterval = 30_000;

export function publicRoomSummary(room) {
  const capacity = roomCapacity(room);
  if (!room.publicRoom || room.phase !== 'lobby' || room.players.length >= capacity) return null;
  return {
    code: room.code, game: roomGame(room.game), host: room.players[0].name,
    players: room.players.length, capacity,
  };
}

export function randomInt(max) {
  const values = new Uint32Array(1);
  const limit = Math.floor(2 ** 32 / max) * max;
  do {
    crypto.getRandomValues(values);
  } while (values[0] >= limit);
  return values[0] % max;
}

const noteEveryday = [
  'Um motivo para cancelar um encontro', 'Um presente de aniversário', 'Uma desculpa para chegar atrasado',
  'Uma cobertura de pizza', 'Um programa de domingo', 'Uma mensagem para receber às três da manhã',
  'Um lugar para ficar sem bateria', 'Uma habilidade para ter num apocalipse', 'Um nome para uma banda',
  'Um item para levar para uma ilha deserta', 'Um emprego de verão', 'Um vizinho para se ter',
  'Uma maneira de gastar cem reais', 'Um assunto para puxar no elevador', 'Uma comida para levar numa viagem',
  'Uma fantasia de festa', 'Um superpoder no dia a dia', 'Um lugar para fazer um piquenique',
  'Um motivo para sair de um grupo', 'Uma coisa para achar no bolso de um casaco',
  'Uma desculpa para chegar atrasado no churrasco', 'Um prato que rouba a cena na festa junina',
  'Uma reação quando a bola acerta a trave no último minuto', 'Um perrengue clássico no ônibus lotado',
  'Uma mensagem que só aparece no grupo da família', 'Uma surpresa no pote de sorvete da geladeira',
  'Uma coisa para fazer durante uma queda de energia', 'Um pedido que você faria ao gênio da lâmpada',
  'Uma forma de comemorar uma boa notícia', 'Uma coisa para guardar numa cápsula do tempo',
  'Algo para levar a um amigo que ficou doente', 'Um nome para uma loja de bairro',
  'Uma coisa para comprar numa feira de domingo', 'Uma tarefa para fazer antes que comece a chover',
  'Um objeto que merece estar num museu do cotidiano', 'Uma coisa que dá para consertar com fita adesiva',
];
const noteCategories = ['Misturar temas', ...Object.keys(themedNote)];
const noteDeck = { ...themedNote, 'Dia a dia': [...noteEveryday, ...themedNote['Dia a dia']] };
const noteCommon = {
  'Música brasileira': ['Uma música para cantar no karaokê', 'Um sertanejo que todo mundo conhece', 'Um samba para domingo de manhã', 'Uma banda brasileira de rock', 'Uma música para dançar num churrasco', 'Uma cantora brasileira', 'Um rap brasileiro', 'Uma música de Carnaval', 'Uma trilha de novela brasileira', 'Uma música para viajar de carro', 'Um refrão que gruda na cabeça', 'Um pagode para cantar com os amigos'],
  'Sabores e lanches': ['Um recheio de pastel', 'Um salgado de aniversário', 'Uma bebida de padaria', 'Um lanche de madrugada', 'Um sabor de sorvete', 'Uma cobertura de bolo', 'Uma sobremesa de domingo', 'Um doce de festa junina', 'Uma fruta para fazer suco', 'Uma coisa para colocar no cachorro-quente', 'Um sabor de pizza', 'Um lanche de praia'],
  'TV brasileira': ['Uma novela brasileira', 'Um vilão de novela', 'Um apresentador de auditório', 'Um programa para ver no domingo', 'Um personagem de comédia da TV', 'Um reality show para participar', 'Um quadro de programa de auditório', 'Uma dupla famosa da televisão', 'Um bordão de novela', 'Uma abertura de programa', 'Um programa infantil que marcou sua infância', 'Uma novela para maratonar'],
  'Festas e tradições': ['Uma fantasia de Carnaval', 'Uma comida de festa junina', 'Um presente de amigo secreto', 'Uma coisa para levar ao churrasco', 'Um prato de ceia de Natal', 'Uma promessa de Ano-Novo', 'Uma brincadeira de festa', 'Um tema de aniversário', 'Uma música para o bloco', 'Um enfeite de festa junina', 'Uma coisa para fazer no feriado', 'Um sabor de ovo de Páscoa'],
  'Dia a dia': ['Um jogo de PS2', 'Um jogador do Vasco', 'Um objeto gamer', 'Um sabor de sorvete', 'Uma fruta', 'Um refrigerante', 'Um salgado de festa', 'Um doce de padaria', 'Um prato de churrasco', 'Uma comida de festa junina', 'Um recheio de pastel', 'Uma marca de tênis', 'Uma peça de roupa', 'Um objeto da cozinha', 'Um móvel de casa', 'Uma coisa que tem na mochila', 'Um aplicativo de celular', 'Um presente de amigo secreto', 'Um lugar para passear', 'Uma brincadeira de infância', 'Um jogo de tabuleiro', 'Um desenho animado', 'Um personagem de videogame', 'Um filme de comédia', 'Uma série para maratonar', 'Uma banda brasileira', 'Um animal de estimação', 'Um esporte', 'Um time brasileiro', 'Uma cidade brasileira', 'Um programa de TV', 'Um lanche de madrugada'],
  'Jogos de videogame': ['Um jogo de PS2', 'Um objeto gamer', 'Um jogo de PS1', 'Um jogo de Super Nintendo', 'Um jogo de fliperama', 'Um jogo de corrida', 'Um jogo de luta', 'Um jogo de futebol', 'Um jogo pra jogar no sofá com amigos', 'Um jogo de mundo aberto', 'Um personagem de videogame', 'Um chefe de videogame', 'Um console', 'Um jogo de celular', 'Uma trilha sonora de videogame', 'Um item de Minecraft'],
  'Futebol brasileiro': ['Um jogador do Vasco', 'Um jogador do Flamengo', 'Um jogador do Corinthians', 'Um jogador do Palmeiras', 'Um jogador do Santos', 'Um jogador do São Paulo', 'Um jogador do Grêmio', 'Um jogador do Internacional', 'Um time do Brasileirão', 'Um goleiro brasileiro', 'Um estádio brasileiro', 'Um clássico brasileiro', 'Uma camisa de time brasileiro', 'Um atacante da Seleção', 'Um técnico brasileiro', 'Um jogador que passou pelo seu time'],
  'Futebol': ['Um craque de Copa do Mundo', 'Um time da Champions', 'Um goleiro famoso', 'Uma seleção campeã', 'Um atacante famoso', 'Um estádio de futebol', 'Um camisa 10', 'Um jogador que bate falta', 'Um time inglês', 'Um jogador que já jogou na Espanha'],
  'Pokémon': ['Um Pokémon inicial', 'Um Pokémon de fogo', 'Um Pokémon de água', 'Um Pokémon elétrico', 'Um Pokémon lendário', 'Um Pokémon que voa', 'Uma evolução do Eevee', 'Um Pokémon da primeira geração'],
  'Animes': ['Um protagonista de anime', 'Um vilão de anime', 'Um anime de luta', 'Um personagem de Naruto', 'Um personagem de Dragon Ball', 'Um personagem de One Piece', 'Um anime dos anos 2000', 'Um poder de anime'],
  'Desenhos clássicos': ['Um desenho do Cartoon Network', 'Um desenho da TV Globinho', 'Um personagem de Bob Esponja', 'Um vilão de desenho', 'Uma dupla de desenho animado', 'Um desenho dos anos 2000'],
  'Séries': ['Uma série de comédia', 'Uma série de suspense', 'Uma série de escola', 'Um personagem de sitcom', 'Uma série brasileira', 'Uma série dos anos 2000'],
  'Filmes': ['Um filme de comédia', 'Um filme de terror', 'Um filme da Disney', 'Um filme de super-herói', 'Um filme brasileiro', 'Um filme de aventura', 'Um personagem de cinema', 'Um filme pra ver com os amigos'],
  'Basquete': ['Um jogador da NBA', 'Um time da NBA', 'Um jogador brasileiro de basquete', 'Um armador famoso', 'Um jogador bom nas enterradas'],
  'ARK: Survival Evolved': ['Um dinossauro do ARK', 'Uma criatura voadora', 'Um mapa do ARK', 'Um recurso de construção', 'Uma criatura boa para domesticar'],
  'SMITE': ['Um deus de SMITE', 'Um caçador de SMITE', 'Um guardião de SMITE', 'Um assassino de SMITE', 'Um modo de jogo de SMITE'],
  'Mitologia': ['Um deus grego', 'Um deus nórdico', 'Um deus egípcio', 'Uma criatura mitológica', 'Um herói da mitologia'],
  'Cultura geek e quadrinhos': ['Um herói da Marvel', 'Um vilão da DC', 'Uma HQ brasileira', 'Um personagem de Star Wars', 'Um personagem para fazer cosplay'],
  'Jogos de sobrevivência': ['Um jogo de sobrevivência', 'Um recurso para coletar', 'Uma ferramenta para construir', 'Um lugar para montar uma base', 'Um inimigo de jogo de sobrevivência'],
};
const noteLengths = Array.from({ length: 29 }, (_, index) => index + 2);

export class GameError extends Error {}
export function requireGame(ok, message) {
  if (!ok) throw new GameError(message);
}

export function addPlayer(room, name) {
  const player = { id: crypto.randomUUID(), token: crypto.randomUUID(), name, score: 0 };
  room.players.push(player);
  return player;
}

function startRound(room) {
  const categories = activeThemes(room, noteCategories, 'Dia a dia');
  const available = categories.flatMap(theme => {
    const common = (noteCommon[theme] ?? []).filter(prompt => !room.used.has(prompt));
    return (common.length ? common : noteDeck[theme].filter(prompt => !room.used.has(prompt))).map(prompt => ({ theme, prompt }));
  });
  const { prompt: theme, theme: category } = drawThemedCard(room, available, randomInt);
  room.used.add(theme);
  room.round = {
    holder: room.players[room.index % room.players.length].id,
    asker: room.players[(room.index + 1) % room.players.length].id,
    noteGuesses: new Map(),
    note: randomInt(11),
    theme, category,
    clues: new Map(),
    questions: new Map(),
    peerClues: new Map(),
  };
  room.phase = 'note-questions';
}

function notePartner(room, id, direction) {
  const count = room.players.length;
  const index = room.players.findIndex(member => member.id === id);
  const offset = 1 + room.index % (count - 1);
  return room.players[(index + count + direction * offset) % count].id;
}

function noteQuestionHistory(room) {
  return [...new Set([...Array.from(room.used, noteQuestionKey), ...(room.noteUsedQuestions ?? [])])];
}

function noteSuggestions(room, player, history) {
  const themes = activeThemes(room, noteCategories, 'Dia a dia');
  const seen = new Set();
  const offset = room.index * 4 + room.players.indexOf(player);
  const decks = themes.map(theme => ({
    theme,
    cards: [noteCommon[theme] ?? [], noteDeck[theme]].flatMap(deck => {
      const start = offset % (deck.length || 1);
      return [...deck.slice(start), ...deck.slice(0, start)];
    }),
    cursor: 0,
  }));
  const suggestions = [];
  for (let pick = 0; pick < 4; pick++) {
    for (const deck of decks) {
      while (deck.cursor < deck.cards.length) {
        const question = deck.cards[deck.cursor++];
        const key = noteQuestionKey(question);
        if (seen.has(key) || noteQuestionRepeated(key, history)) continue;
        seen.add(key);
        suggestions.push({ theme: deck.theme, question });
        break;
      }
    }
  }
  return suggestions;
}
export function view(room, player) {
  if (room.game === 'sete-encantos') {
    const state=seteView(room,player);
    for(const [i,q] of room.players.entries()){
      if(q.bot)Object.assign(state.players[i],botSettings(q,room.phase));
    }
    return state;
  }
  const state = gameView(room, player);
  if (room.openingAt > Date.now()) state.openingAt = room.openingAt;
  const themeLobby = lobbyThemeView(room, state.categories, player);
  if (themeLobby) state.themeLobby = themeLobby;
  Object.assign(state, roomGroupsView(room, state, player));
  state.scoreboard = {
    ...scoreboardSnapshot(state),
    history: state.phase === 'lobby' ? [] : room.scoreboardHistory ?? [],
  };
  return state;
}

function scoreboardSnapshot(state) {
  const name = id => state.players.find(player => player.id === id)?.name ?? 'Jogador';
  const board = (rows, unit = 'pontos', ranked = true, status = '') => ({ rows, unit, ranked, status });
  const progress = (name, score, unit, status) => board([{ id: 'progress', name, score }], unit, false, status);
  const teams = (groups, score, label = 'Equipe') => groups.map((team, index) => ({
    id: 'team-' + index, name: team.name ?? label + ' ' + (index + 1),
    members: team.members.map(name), memberIds: team.members, score: score(team, index),
  }));
  if (state.phase === 'lobby') return board([], 'pontos', false);
  if (state.eight) return board(state.eight.seats.map(seat => ({ id: seat.id, name: name(seat.id), score: seat.coins })), 'moedas');
  if (state.city) return progress('Pessoas na cidade', state.city.alive.length, 'sobreviventes',
    { cidade: 'A cidade venceu', mafia: 'A máfia venceu', jester: 'O Bobo da Corte venceu' }[state.city.winner]);
  if (state.ops) return progress('Progresso da missão', state.ops.progress, 'etapas',
    state.ops.success === undefined ? `${state.ops.total} etapas na missão` : state.ops.success ? 'Missão concluída' : 'Tempo esgotado');
  if (state.distort) {
    const submitted = state.distort.books
      ? state.distort.books.reduce((total, book) => total + book.entries.length, 0)
      : (state.number - 1) * state.distort.total + state.distort.ready;
    return progress('Produções entregues', submitted, 'entregas', state.distort.books ? 'Correntes reveladas' : '');
  }
  if (state.alibi) return board(teams(state.alibi.teams, team => team.clues), 'pistas', false,
    state.alibi.winner == null ? '' : `Equipe ${state.alibi.winner + 1} resolveu o caso`);
  if (state.archive) {
    const rows = state.archive.teams ? teams(state.archive.teams, team => team.documents, 'Dupla') : state.players;
    return board(rows, 'documentos', true, state.archive.winners?.length ? 'Missão cumprida por ' + state.archive.winners.map(name).join(' e ') : '');
  }
  if (state.atlas) return board(
    state.atlas.teams?.length ? teams(state.atlas.teams, team => team.score) : state.players,
    'pontos', state.atlas.scenario !== 'relic',
    state.atlas.winners?.length ? 'Vitória de ' + state.atlas.winners.join(' e ') : state.atlas.scenario === 'relic' ? 'Objetivo da partida: entregar a relíquia' : '',
  );
  if (state.teams) return board(teams(state.teams, team => team.score, 'Dupla'));
  return board(state.groupScores ? teams(state.groupScores, team => team.score) : state.players,
    state.game === 'corrida-das-pistas' ? 'casas' : 'pontos');
}

function gameView(room, player) {
  const round = room.round;
  const revealed = room.phase === 'result';
  const common = {
    code: room.code, phase: room.phase, me: player.id, host: room.players[0].id,
    game: roomGame(room.game),
    publicRoom: room.publicRoom === true,
    number: room.index + 1,
    players: room.players.map(({ id, name, score }) => ({ id, name, score })),
  };
  if (votingGame(common.game)) return { ...common, ...bluffView(room, player) };
  if (common.game === 'quem-sou-eu') return { ...common, ...identityView(room, player) };
  if (common.game === 'palavra-proibida') return { ...common, ...forbiddenView(room, player) };
  if (['duvido', 'leilao-de-conhecimento'].includes(common.game)) return { ...common, ...duvidoView(room, player) };
  if (common.game === 'impostor') return { ...common, ...spyView(room, player) };
  if (common.game === 'jogo-do-limite') return { ...common, ...limitView(room, player) };
  if (common.game === 'quem-mente-melhor') return { ...common, ...truthView(room, player) };
  if (common.game === 'expedicao-ao-arquivo') return { ...common, ...archiveView(room, player) };
  if (common.game === 'atlas-dos-vinculos') return { ...common, ...atlasView(room, player) };
  if (common.game === 'arquivo-de-alibis') return { ...common, ...alibiView(room, player) };
  if (common.game === 'feira-da-madrugada') return { ...common, ...feiraView(room, player) };
  if (common.game === 'operacao-gambiarra') return { ...common, ...gambView(room, player) };
  if (common.game === 'desenha-e-distorce') return { ...common, ...distortView(room, player) };
  if (common.game === 'mesa-dos-oito-naipes') return { ...common, ...eightView(room, player) };
  if (common.game === 'cidade-dorme') return { ...common, ...cityView(room, player) };
  if (common.game === 'o-intruso') return { ...common, ...intruderView(room, player) };
  if (common.game === 'linha-do-tempo') return { ...common, ...timelineView(room) };
  if (common.game === 'corrida-das-pistas') return { ...common, ...raceView(room, player) };
  if (common.game === 'top-5') return { ...common, ...top5View(room, player) };
  const questionHistory = room.phase === 'note-questions' && (!round.holder || round.asker === player.id)
    ? noteQuestionHistory(room) : undefined;
  const noteState = { ...common, categories: noteCategories, lengths: noteLengths, total: room.noteRounds ?? room.players.length };
  if (round?.holder) {
    const { holder, asker, theme, category, noteGuesses } = round;
    return { ...noteState, round: {
      holder, asker, theme, category, twoQuestions: true, recipient: holder, peerAuthor: asker,
      note: revealed || player.id === holder ? round.note : undefined,
      questionHistory, suggestions: questionHistory ? noteSuggestions(room, player, questionHistory) : undefined,
      peerQuestion: round.questions.get(asker),
      clues: Array.from(round.clues, ([id, clue]) => ({ id, clue, peerClue: round.peerClues.get(id) })),
      guessCount: noteGuesses.size, ownGuess: noteGuesses.get(player.id),
      results: revealed ? round.results : undefined,
    } };
  }
  // Uma rodada salva antes da mudança ainda pode terminar no formato antigo.
  return {
    ...noteState,
    round: round && {
      guesser: round.guesser, theme: round.theme, category: round.category,
      note: revealed || player.id !== round.guesser ? round.note : undefined,
      guess: round.guess, points: round.points,
      clues: Array.from(round.clues, ([id, clue]) => ({
        id, clue: room.phase !== 'clues' || id === player.id ? clue : undefined,
        ...(round.questions && { peerClue: room.phase !== 'clues' || id === player.id ? round.peerClues.get(id) : undefined }),
      })).filter(entry => !round.questions || revealed || entry.id !== round.guesser || entry.id === player.id),
      ...(round.questions && {
        twoQuestions: true, questionCount: round.questions.size, answerCount: round.clues.size,
        ownQuestion: round.questions.get(player.id), recipient: notePartner(room, player.id, 1),
        suggestions: questionHistory ? noteSuggestions(room, player, questionHistory) : undefined,
        questionHistory,
        peerAuthor: notePartner(room, player.id, -1),
        peerQuestion: room.phase !== 'note-questions' ? round.questions.get(notePartner(room, player.id, -1)) : undefined,
        answerQuestions: ['guess', 'result'].includes(room.phase) ? Object.fromEntries(room.players.map(member =>
          [member.id, round.questions.get(notePartner(room, member.id, -1))])) : undefined,
      }),
    },
  };
}

export function act(room, player, data, record) {
  if (room.game === 'sete-encantos') {
    const rules={requireGame,randomInt,record};
    requireGame(!player.bot,'Este lugar é controlado pelo servidor.');
    if(['bot-add','bot-remove','bot-level','bot-style'].includes(data.action)){
      requireGame(room.phase==='lobby'&&room.players[0]===player,'Só o anfitrião pode ajustar bots antes da partida.');
      const {difficulty='normal',personality='balanced',target}=data;
      requireGame(typeof personality==='string'&&(personality==='random'||Object.hasOwn(personalities,personality)),'Personalidade inválida.');
      requireGame(typeof difficulty==='string'&&(difficulty==='random'||Object.hasOwn(levels,difficulty)),'Dificuldade inválida.');
      if(data.action==='bot-add'){
        requireGame(room.players.length<roomCapacity(room),'A sala está cheia.');
        const name=['Jaci','Tupã','Guará','Araci'].map(n=>'Bot '+n).find(n=>
          !room.players.some(q=>q.name.toLowerCase()===n.toLowerCase()));
        Object.assign(addPlayer(room,name),{bot:true,difficulty,personality});
      }else{
        const bot=room.players.find(q=>q.id===target&&q.bot);
        requireGame(bot,'Esse bot já saiu da mesa.');
        if(data.action==='bot-level')bot.difficulty=difficulty;
        else if(data.action==='bot-style')bot.personality=personality;
        else{
          room.players.splice(room.players.indexOf(bot),1);
          for(const dict of [room.setePicks,room.questDraw,room.questChoice])if(dict)delete dict[target];
        }
      }
    }else seteAct(room,player,data,rules);
    if(data.action==='start'||data.action==='reset')rollBots(room,randomInt);
    prepareBots(room,rules);
    return;
  }
  const before = room.phase === 'lobby' ? null : view(room, player);
  // Duel views can project a timeout award before an action commits it.
  const beforeBoard = before && committedScoreboard(room, before, player);
  const result = scoreableAct(room, player, data);
  if (room.phase === 'lobby') {
    delete room.scoreboardHistory;
  } else if (before) {
    const state = view(room, player);
    const after = committedScoreboard(room, state, player);
    const previous = new Map(beforeBoard.rows.map(row => [row.id, row.score]));
    const individual = individualScoreParts(before, state, data.action);
    const changes = after.rows.flatMap(({ id, name, memberIds, score }) => {
      const start = previous.get(id);
      if (!Number.isFinite(start) || !Number.isFinite(score)) return [];
      const delta = score - start;
      const parts = (memberIds ?? [id]).flatMap(member => individual.get(member) ?? []);
      if (parts.reduce((sum, part) => sum + part.delta, 0) !== delta) {
        parts.splice(0, parts.length, ...baseScoreParts(state, id, data.action, delta));
      }
      return parts.length ? [{ id, name, score, delta, parts }] : [];
    });
    const status = after.status !== beforeBoard.status ? after.status : '';
    if (changes.length || status) {
      const history = room.scoreboardHistory ??= [];
      history.push({ round: before.city?.day ?? before.number, action: data.action, changes, status });
    }
  }
  return result;
}

const scoreReasons = {
  'nota-secreta': 'Proximidade da nota secreta',
  'quem-sou-eu': 'Identidade descoberta',
  'jogo-do-limite': 'Palpite mais próximo dentro do limite',
  'corrida-das-pistas': 'Acerto nas pistas',
  'linha-do-tempo': 'Posição correta na linha do tempo',
  'top-5': 'Resposta encontrada no painel',
  'duvido': 'Duelo vencido',
  'leilao-de-conhecimento': 'Desafio do leilão vencido',
};

function baseScoreParts(state, id, action, delta) {
  if (!delta) return [];
  if (state.game === 'nota-secreta' && state.round?.holder === id) {
    return [{ kind: 'Bônus', reason: 'Acertos exatos do grupo nas suas respostas', delta }];
  }
  if (state.game === 'o-intruso' && action === 'intruder-explain') {
    return [{ kind: 'Bônus', reason: 'Regra do grupo identificada', delta }];
  }
  if (state.game === 'o-intruso') return [{ kind: 'Acertos', reason: 'Intruso identificado', delta }];
  if (state.game === 'quem-mente-melhor') return [id === state.round?.presenter
    ? { kind: 'Bônus', reason: 'Votos que caíram nas mentiras', delta }
    : { kind: 'Acertos', reason: 'Afirmação verdadeira identificada', delta }];
  if (state.game === 'palavra-proibida') return [id === state.round?.giver
    ? { kind: 'Bônus', reason: 'A palavra foi descoberta com suas pistas', delta }
    : { kind: 'Acertos', reason: 'Palavra secreta descoberta', delta }];
  if (state.archive || state.alibi || state.ops || state.city || state.distort) return [{
    kind: 'Progresso',
    reason: state.archive ? 'Documento reivindicado' : state.alibi ? 'Pista encontrada'
      : state.ops ? 'Etapa da missão concluída' : state.city ? 'Mudança no número de sobreviventes' : 'Frase ou desenho entregue',
    delta,
  }];
  if (state.game === 'respostas-sem-perguntas') return [state.duo
    ? { kind: 'Acertos', reason: 'Pergunta do colega identificada', delta }
    : { kind: 'Bônus', reason: 'Votos recebidos pela sua pergunta', delta }];
  return [{
    kind: delta < 0 ? 'Penalidades' : 'Acertos',
    reason: scoreReasons[state.game] ?? 'Variação no placar', delta,
  }];
}

function individualScoreParts(before, after, action) {
  const byPlayer = new Map();
  const previous = new Map(before.players.map(player => [player.id, player]));
  const parts = (kind, reason, delta) => delta ? [{ kind, reason, delta }] : [];
  for (const { id, name, score } of after.players) {
    const delta = score - previous.get(id)?.score;
    if (!Number.isFinite(delta)) continue;
    let detail;
    if (after.game === 'resposta-falsa' && after.phase === 'result' && action === 'vote') {
      const options = after.round.options;
      detail = [
        ...parts('Acertos', 'Resposta verdadeira identificada', options.some(option => !option.author && option.voters.includes(id)) ? 2 : 0),
        ...parts('Bônus', 'Votos recebidos pelo seu blefe', options.find(option => option.author === id)?.voters.length ?? 0),
      ];
    } else if (after.game === 'impostor' && after.phase === 'result' && ['spy-guess', 'spy-skip'].includes(action)) {
      const { spy, caught, guessed } = after.round;
      detail = id === spy ? [
        ...parts('Bônus', 'Escapou da votação', caught ? 0 : 2),
        ...parts('Acertos', 'Palavra secreta descoberta', guessed ? 2 : 0),
      ] : parts('Acertos', 'Voto no impostor identificado', delta);
    } else if (before.atlas && after.atlas) {
      const old = before.atlas.members?.find(member => member.id === id);
      const current = after.atlas.members?.find(member => member.id === id);
      if (old && current) {
        const bank = current.banked - old.banked;
        const contracts = current.contractPoints - old.contractPoints;
        detail = [
          ...parts('Acertos', 'Carga registrada no porto ou abrigo', bank),
          ...parts('Bônus', 'Contratos concluídos', contracts),
          ...parts('Bônus', 'Carga convertida no fim da partida', delta - bank - contracts),
        ];
      }
    } else if (before.feira && after.feira) {
      const coins = after.feira.traders.find(member => member.id === id).coins
        - before.feira.traders.find(member => member.id === id).coins;
      const reason = {
        'feira-buy': 'Moedas gastas na compra', 'feira-sell': 'Moedas recebidas pela venda',
        'feira-accept': 'Moedas transferidas na troca', 'feira-deliver': 'Moedas recebidas pela entrega',
      }[action] ?? 'Movimentação de moedas';
      detail = [...parts('Movimentações', reason, coins), ...parts('Bônus', 'Encomenda entregue', delta - coins)];
    }
    const items = detail ?? baseScoreParts(after, id, action, delta);
    if (items.length) byPlayer.set(id, items.map(part => ({ ...part, name })));
  }
  return byPlayer;
}

function committedScoreboard(room, state, player) {
  if (!['duvido', 'leilao-de-conhecimento'].includes(state.game) || state.phase === room.phase) return state.scoreboard;
  const committed = { ...state, players: room.players };
  return scoreboardSnapshot({ ...committed, ...roomGroupsView(room, committed, player) });
}

function scoreableAct(room, player, data) {
  requireGame(!(room.openingAt > Date.now()), 'Aguarde a contagem para começar a partida.');
  if (room.openingAt !== undefined) delete room.openingAt;
  if (data.action === 'theme-select' || data.action === 'theme-vote') {
    return applyLobbyThemeAction(room, gameView(room, player).categories, player, data, requireGame);
  }
  if (['pair-send', 'pair-accept', 'pair-decline', 'pair-cancel', 'pair-leave'].includes(data.action)) {
    return handlePairInvite(room, player, data, requireGame);
  }
  if (['group-mode', 'group-method', 'group-shuffle', 'group-assign'].includes(data.action)) {
    return configureRoomGroups(room, player, data, { requireGame, randomInt });
  }
  if (data.action === 'start' && player === room.players[0] && room.phase === 'lobby') {
    const themes = lobbyThemeView(room, gameView(room, player).categories, player);
    const categories = data.categories !== undefined ? data.categories : data.category === undefined ? themes?.selected : undefined;
    const setup = prepareRoomGroups(room, data, { requireGame, randomInt });
    const nativeGroups = ['arquivo-de-alibis', 'top-5', 'expedicao-ao-arquivo', 'atlas-dos-vinculos'].includes(room.game);
    gameAct(room, player, {
      ...data,
      categories,
      archiveMode: room.game === 'expedicao-ao-arquivo' && room.groupSetup ? setup.mode : data.archiveMode,
      groupMembers: nativeGroups ? setup.groups?.map(group => group.members) : undefined,
    });
    room.matchGroups = nativeGroups ? undefined : setup.groups;
    if (themes && Array.isArray(room.categories)) room.lobbyThemes = [...room.categories];
    delete room.lobbyThemeVotes;
    if (!room.practice && room.phase !== 'atlas-starter') scheduleMatchOpening(room);
    return;
  }
  const choosingAtlasStarter = room.phase === 'atlas-starter';
  const result = gameAct(room, player, data);
  if (choosingAtlasStarter && room.phase === 'atlas-play' && !room.practice) scheduleMatchOpening(room);
  return result;
}

function scheduleMatchOpening(room) {
  // Leave one polling interval for the room to receive the countdown.
  const delay = 6300;
  room.openingAt = Date.now() + delay;
  if (room.game === 'palavra-proibida') room.round.deadline += delay;
  if (room.atlas) {
    room.atlas.until += delay;
    room.atlas.startedAt += delay;
  }
  if (room.city) room.city.until += delay;
  if (room.ops) room.ops.until += delay;
  if (room.alibi) room.alibi.startedAt += delay;
}

function gameAct(room, player, data) {
  if (data.action === 'visibility') {
    requireGame(player === room.players[0] && room.phase === 'lobby' && typeof data.publicRoom === 'boolean',
      'Só o anfitrião pode mudar a visibilidade na sala de espera.');
    room.publicRoom = data.publicRoom;
    return;
  }
  if (room.game === 'mesa-dos-oito-naipes') return eightAct(room, player, data, { requireGame, randomInt });
  if (room.game === 'atlas-dos-vinculos') return atlasAct(room, player, data, { requireGame, randomInt });
  if (room.game === 'arquivo-de-alibis') return alibiAct(room, player, data, { requireGame, randomInt });
  if (room.game === 'feira-da-madrugada') return feiraAct(room, player, data, { requireGame, randomInt });
  if (room.game === 'operacao-gambiarra') return gambAct(room, player, data, { requireGame, randomInt });
  if (room.game === 'desenha-e-distorce') return distortAct(room, player, data, { requireGame, randomInt });
  if (room.game === 'cidade-dorme') return cityAct(room, player, data, { requireGame, randomInt });
  if (votingGame(room.game)) {
    return bluffAct(room, player, data, { requireGame, randomInt });
  }
  if (roomGame(room.game) === 'quem-sou-eu') {
    return identityAct(room, player, data, { requireGame, randomInt });
  }
  if (roomGame(room.game) === 'palavra-proibida') {
    return forbiddenAct(room, player, data, { requireGame, randomInt });
  }
  if (['duvido', 'leilao-de-conhecimento'].includes(room.game)) {
    return duvidoAct(room, player, data, { requireGame, randomInt });
  }
  if (roomGame(room.game) === 'impostor') {
    return spyAct(room, player, data, { requireGame, randomInt });
  }
  if (roomGame(room.game) === 'jogo-do-limite') {
    return limitAct(room, player, data, { requireGame, randomInt });
  }
  if (roomGame(room.game) === 'quem-mente-melhor') {
    return truthAct(room, player, data, { requireGame, randomInt });
  }
  if (roomGame(room.game) === 'expedicao-ao-arquivo') {
    return archiveAct(room, player, data, { requireGame, randomInt });
  }
  if (roomGame(room.game) === 'o-intruso') {
    return intruderAct(room, player, data, { requireGame, randomInt });
  }
  if (roomGame(room.game) === 'linha-do-tempo') {
    return timelineAct(room, player, data, { requireGame, randomInt });
  }
  if (roomGame(room.game) === 'corrida-das-pistas') {
    return raceAct(room, player, data, { requireGame, randomInt });
  }
  if (roomGame(room.game) === 'top-5') {
    return top5Act(room, player, data, { requireGame, randomInt });
  }
  const host = player === room.players[0];
  const round = room.round;
  switch (data.action) {
    case 'start':
      requireGame(host && room.phase === 'lobby' && room.players.length >= 2, 'A sala precisa de pelo menos 2 jogadores.');
      requireGame(data.noteRounds === undefined || noteLengths.includes(data.noteRounds), 'Escolha de 2 a 30 rodadas.');
      setGameThemes(room, data, noteCategories, requireGame, 'Dia a dia');
      room.noteRounds = data.noteRounds ?? room.players.length;
      startRound(room);
      break;
    case 'note-question': {
      requireGame(room.phase === 'note-questions' && data.number === room.index + 1 && round.questions, 'A rodada não está aceitando perguntas.');
      requireGame(!round.holder || player.id === round.asker, 'Só a pessoa escolhida pode fazer a pergunta.');
      const question = typeof data.question === 'string' ? data.question.trim() : '';
      requireGame(question.length >= 3 && question.length <= 160, 'Escreva uma pergunta ou um tema de 3 a 160 caracteres.');
      round.questions.set(player.id, question);
      if (round.holder || round.questions.size === room.players.length) room.phase = 'clues';
      break;
    }
    case 'clue': {
      requireGame(!round?.holder || player.id === round.holder, 'Só quem recebeu a nota pode responder.');
      requireGame(room.phase === 'clues' && data.number === room.index + 1 && (round.questions || player.id !== round.guesser), 'A rodada não está aceitando pistas.');
      const clue = typeof data.clue === 'string' ? data.clue.trim() : '';
      requireGame(clue.length && clue.length <= 160, 'Escreva uma pista de até 160 caracteres.');
      if (round.questions) {
        const peerClue = typeof data.peerClue === 'string' ? data.peerClue.trim() : '';
        requireGame(peerClue.length && peerClue.length <= 160, 'Responda também à pergunta do outro jogador, com até 160 caracteres.');
        round.peerClues.set(player.id, peerClue);
      }
      round.clues.set(player.id, clue);
      if (round.holder || round.clues.size === room.players.length - (round.questions ? 0 : 1)) room.phase = 'guess';
      break;
    }
    case 'guess':
      requireGame(room.phase === 'guess' && data.number === room.index + 1 &&
        (round.holder ? player.id !== round.holder : player.id === round.guesser), 'Você não pode palpitar agora.');
      requireGame(Number.isInteger(data.guess) && data.guess >= 0 && data.guess <= 10, 'Escolha uma nota de 0 a 10.');
      if (round.holder) {
        requireGame(!round.noteGuesses.has(player.id), 'Você já confirmou seu palpite.');
        round.noteGuesses.set(player.id, data.guess);
        if (round.noteGuesses.size < room.players.length - 1) break;
        // Só pontue na revelação para que o placar não dê pistas sobre a nota.
        const exact = [...round.noteGuesses.values()].filter(n => n === round.note).length;
        round.results = room.players.map(member => {
          const guess = round.noteGuesses.get(member.id);
          const points = member.id === round.holder ? exact : Math.max(0, 5 - Math.abs(round.note - guess));
          member.score += points;
          return { id: member.id, guess, points };
        });
        room.phase = 'result';
        break;
      }
      round.guess = data.guess;
      round.points = Math.max(0, 5 - Math.abs(round.note - round.guess));
      player.score += round.points;
      room.phase = 'result';
      break;
    case 'next':
      requireGame(host && room.phase === 'result' && data.number === room.index + 1, 'A rodada ainda não pode avançar.');
      if (room.index + 1 >= (room.noteRounds ?? room.players.length)) {
        room.round = null;
        room.phase = 'finished';
      } else {
        if (round.questions) {
          const usedQuestions = room.noteUsedQuestions ??= new Set();
          for (const question of round.questions.values()) usedQuestions.add(noteQuestionKey(question));
        }
        room.index++;
        startRound(room);
      }
      break;
    case 'reset':
      requireGame(host && room.phase === 'finished', 'A partida ainda não terminou.');
      room.phase = 'lobby';
      room.index = 0;
      room.used.clear();
      delete room.noteRounds;
      delete room.noteUsedQuestions;
      for (const member of room.players) member.score = 0;
      break;
    default:
      throw new GameError('Ação inválida.');
  }
}
