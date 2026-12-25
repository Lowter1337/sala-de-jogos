import { alibiAct, alibiView } from './alibis.mjs';
import { feiraAct, feiraView } from './feira.mjs';
import { gambAct, gambView } from './gambiarra.mjs';
import { distortAct, distortView } from './distorcao.mjs';
import { configureRoomGroups, handlePairInvite, prepareRoomGroups, roomGroupsView } from './room-groups.mjs';
import { atlasAct, atlasView } from './atlas.mjs';
import { cityAct, cityView } from './cidade.mjs';
import { activeThemes, drawThemedCard, setGameThemes } from './theme-selection.mjs';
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

export function roomGame(game) {
  if (game === 'cidade-dorme' || game === 'desenha-e-distorce' || game === 'noite-de-jogos' || game === 'operacao-gambiarra' || game === 'feira-da-madrugada' || game === 'arquivo-de-alibis') return game;
  if (game === 'atlas-dos-vinculos') return game;
  return ['resposta-falsa', 'quem-sou-eu', 'palavra-proibida', 'respostas-sem-perguntas', 'duvido', 'impostor', 'jogo-do-limite',
    'top-5', 'leilao-de-conhecimento', 'quem-mente-melhor', 'corrida-das-pistas', 'linha-do-tempo', 'o-intruso', 'expedicao-ao-arquivo'].includes(game)
    ? game : 'nota-secreta';
}

function votingGame(game) {
  return game === 'resposta-falsa' || game === 'respostas-sem-perguntas';
}

export function roomCapacity(room) {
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
];
const noteCategories = ['Misturar temas', 'Dia a dia', ...Object.keys(themedNote)];
const noteDeck = { 'Dia a dia': noteEveryday, ...themedNote };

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
  const available = categories.flatMap(theme => noteDeck[theme]
    .filter(prompt => !room.used.has(prompt)).map(prompt => ({ theme, prompt })));
  const { prompt: theme, theme: category } = drawThemedCard(room, available, randomInt);
  room.used.add(theme);
  room.round = {
    guesser: room.players[room.index].id,
    note: randomInt(11),
    theme, category,
    clues: new Map(),
  };
  room.phase = 'clues';
}

export function view(room, player) {
  const state = gameView(room, player);
  return { ...state, ...roomGroupsView(room, state, player) };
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
  if (common.game === 'cidade-dorme') return { ...common, ...cityView(room, player) };
  if (common.game === 'o-intruso') return { ...common, ...intruderView(room, player) };
  if (common.game === 'linha-do-tempo') return { ...common, ...timelineView(room) };
  if (common.game === 'corrida-das-pistas') return { ...common, ...raceView(room, player) };
  if (common.game === 'top-5') return { ...common, ...top5View(room, player) };
  return {
    ...common,
    categories: noteCategories,
    round: round && {
      guesser: round.guesser, theme: round.theme, category: round.category,
      note: revealed || player.id !== round.guesser ? round.note : undefined,
      guess: round.guess, points: round.points,
      clues: Array.from(round.clues, ([id, clue]) => ({
        id, clue: room.phase !== 'clues' || id === player.id ? clue : undefined,
      })),
    },
  };
}

export function act(room, player, data) {
  if (['pair-send', 'pair-accept', 'pair-decline', 'pair-cancel', 'pair-leave'].includes(data.action)) {
    return handlePairInvite(room, player, data, requireGame);
  }
  if (['group-mode', 'group-method', 'group-shuffle', 'group-assign'].includes(data.action)) {
    return configureRoomGroups(room, player, data, { requireGame, randomInt });
  }
  if (data.action === 'start' && player === room.players[0] && room.phase === 'lobby') {
    const setup = prepareRoomGroups(room, data, { requireGame, randomInt });
    const nativeGroups = ['arquivo-de-alibis', 'top-5', 'expedicao-ao-arquivo', 'atlas-dos-vinculos'].includes(room.game);
    gameAct(room, player, {
      ...data,
      archiveMode: room.game === 'expedicao-ao-arquivo' && room.groupSetup ? setup.mode : data.archiveMode,
      groupMembers: nativeGroups ? setup.groups?.map(group => group.members) : undefined,
    });
    room.matchGroups = nativeGroups ? undefined : setup.groups;
    return;
  }
  return gameAct(room, player, data);
}

function gameAct(room, player, data) {
  if (data.action === 'visibility') {
    requireGame(player === room.players[0] && room.phase === 'lobby' && typeof data.publicRoom === 'boolean',
      'Só o anfitrião pode mudar a visibilidade na sala de espera.');
    room.publicRoom = data.publicRoom;
    return;
  }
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
      setGameThemes(room, data, noteCategories, requireGame, 'Dia a dia');
      startRound(room);
      break;
    case 'clue': {
      requireGame(room.phase === 'clues' && data.number === room.index + 1 && player.id !== round.guesser, 'A rodada não está aceitando pistas.');
      const clue = typeof data.clue === 'string' ? data.clue.trim() : '';
      requireGame(clue.length && clue.length <= 160, 'Escreva uma pista de até 160 caracteres.');
      round.clues.set(player.id, clue);
      if (round.clues.size === room.players.length - 1) room.phase = 'guess';
      break;
    }
    case 'guess':
      requireGame(room.phase === 'guess' && data.number === room.index + 1 && player.id === round.guesser, 'Ainda não é sua vez de palpitar.');
      requireGame(Number.isInteger(data.guess) && data.guess >= 0 && data.guess <= 10, 'Escolha uma nota de 0 a 10.');
      round.guess = data.guess;
      round.points = Math.max(0, 5 - Math.abs(round.note - round.guess));
      player.score += round.points;
      room.phase = 'result';
      break;
    case 'next':
      requireGame(host && room.phase === 'result' && data.number === room.index + 1, 'A rodada ainda não pode avançar.');
      if (room.index + 1 === room.players.length) {
        room.round = null;
        room.phase = 'finished';
      } else {
        room.index++;
        startRound(room);
      }
      break;
    case 'reset':
      requireGame(host && room.phase === 'finished', 'A partida ainda não terminou.');
      room.phase = 'lobby';
      room.index = 0;
      room.used.clear();
      for (const member of room.players) member.score = 0;
      break;
    default:
      throw new GameError('Ação inválida.');
  }
}
