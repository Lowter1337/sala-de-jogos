import { applyMatchPause, matchPauseView } from './match-pause.mjs';

const gambScenes = {
  fliperama: {
    name: 'Última ficha', place: 'Fliperama da Vila', palette: 'arcade',
    objective: 'Recupere a fita com o recorde da casa antes da final do campeonato.',
    controls: ['Joystick azul', 'Botão turbo', 'Ficha dourada', 'Alavanca lilás', 'Tecla de pausa'],
    dial: ['Raio', 'Pixel', 'Coroa'], route: [['Azul', 'Rosa'], ['Estrela', 'Raio'], ['Mezanino', 'Térreo']],
    routeHeaders: ['Cor', 'Símbolo', 'Andar'], destination: 'armário da fita',
  },
  museu: {
    name: 'A vitrine apagada', place: 'Museu do Bairro', palette: 'museum',
    objective: 'Encontre a miniatura da exposição antes de o museu reabrir as portas.',
    controls: ['Moldura oval', 'Relógio de bolso', 'Chave de latão', 'Lupa verde', 'Lanterna âmbar'],
    dial: ['Cometa', 'Concha', 'Âncora'], route: [['Cobre', 'Prata'], ['Lua', 'Sol'], ['Galeria', 'Oficina']],
    routeHeaders: ['Acabamento', 'Brasão', 'Sala'], destination: 'vitrine da miniatura',
  },
  festa: {
    name: 'O São João sem som', place: 'Arraial da Praça', palette: 'festival',
    objective: 'Ache a caixa com os adereços antes de a quadrilha entrar na praça.',
    controls: ['Balão de papel', 'Chapéu de palha', 'Triângulo', 'Bandeira roxa', 'Sanfona'],
    dial: ['Milho', 'Estrela', 'Fogueira'], route: [['Verde', 'Amarela'], ['Xadrez', 'Listrada'], ['Palco', 'Barraca']],
    routeHeaders: ['Cor', 'Estampa', 'Local'], destination: 'caixa de adereços',
  },
  estadio: {
    name: 'Cadê a taça?', place: 'Estádio do Bairro', palette: 'field',
    objective: 'Encontre a taça cenográfica antes da cerimônia na quadra.',
    controls: ['Apito', 'Bola laranja', 'Colete verde', 'Cartão azul', 'Bandeira de escanteio'],
    dial: ['Rede', 'Taça', 'Bola'], route: [['Verde', 'Branco'], ['Número 5', 'Número 9'], ['Vestiário', 'Arquibancada']],
    routeHeaders: ['Cor', 'Número', 'Local'], destination: 'estojo da taça',
  },
  estacao: {
    name: 'Desvio em Órbita', place: 'Estação Jatobá', palette: 'orbit',
    objective: 'Localize a cápsula de sementes antes de ela sair no próximo transporte.',
    controls: ['Cristal azul', 'Miniantena', 'Bobina de luz', 'Disco fosco', 'Ampola verde'],
    dial: ['Lua', 'Saturno', 'Cometa'], route: [['Índigo', 'Laranja'], ['Círculo', 'Triângulo'], ['Módulo Leste', 'Módulo Oeste']],
    routeHeaders: ['Cor', 'Emblema', 'Módulo'], destination: 'cápsula de sementes',
  },
  estudio: {
    name: 'O rolo trocado', place: 'Estúdio de Cinema', palette: 'studio',
    objective: 'Recupere a cena final antes de começar a sessão de estreia.',
    controls: ['Claquete', 'Filtro azul', 'Rolo verde', 'Miniholofote', 'Cavalete'],
    dial: ['Lente', 'Rolo', 'Câmera'], route: [['Azul', 'Dourada'], ['Fita', 'Claquete'], ['Estúdio A', 'Estúdio B']],
    routeHeaders: ['Cor', 'Marca', 'Local'], destination: 'lata da cena final',
  },
};

const gambTimes = [8, 14, 22];
const gambRoles = ['Mapa', 'Inventário', 'Controle', 'Arquivo', 'Sinalização', 'Rádio'];
const gambMarks = ['A', 'B', 'C'];

function gambSample(items, count, randomInt) {
  const pool = [...items];
  return Array.from({ length: count }, () => pool.splice(randomInt(pool.length), 1)[0]);
}

function gambBuild(scene, randomInt) {
  const sequence = gambSample(scene.controls, 3, randomInt);
  const order = gambSample(gambMarks, 3, randomInt);
  const dialOrder = gambSample(scene.dial, 3, randomInt);
  const digits = gambSample(Array.from({ length: 10 }, (_, digit) => String(digit)), 3, randomInt);
  const routes = scene.route[0].flatMap(first => scene.route[1].flatMap(second =>
    scene.route[2].map(third => [first, second, third])));
  const options = gambSample(routes, routes.length, randomInt);
  const exit = randomInt(options.length);
  const routeMarks = gambSample(gambMarks, 3, randomInt);
  return [
    {
      kind: 'sequence', title: 'Monte a sequência', briefing: 'Escolham três controles e acionem na ordem indicada pelas pistas.',
      tiles: scene.controls, answer: sequence,
      clues: [
        ...order.map((mark, index) => 'Posição ' + (index + 1) + ': use o controle com a marca ' + mark + '.'),
        ...order.map((mark, index) => 'A marca ' + mark + ' corresponde a ' + sequence[index] + '.'),
      ],
    },
    {
      kind: 'dial', title: 'Ajuste o disco', briefing: 'Juntem a ordem dos símbolos e os números anotados para montar um código de três dígitos.',
      answer: digits.join(''),
      clues: [
        ...dialOrder.map((symbol, index) => 'O símbolo no espaço ' + (index + 1) + ' é ' + symbol + '.'),
        ...dialOrder.map((symbol, index) => 'O símbolo ' + symbol + ' vale ' + digits[index] + '.'),
      ],
    },
    {
      kind: 'route', title: 'Localize o destino', briefing: 'Identifiquem o ' + scene.destination + ' combinando as três características.',
      headers: scene.routeHeaders, options, answer: exit,
      clues: [
        ...scene.routeHeaders.map((header, index) => 'A marca ' + routeMarks[index] + ' diz qual deve ser o atributo ' + header.toLowerCase() + '.'),
        ...options[exit].map((value, index) => 'A instrução da marca ' + routeMarks[index] + ' é: ' + value + '.'),
      ],
    },
  ];
}

export function gambView(room, player, now = Date.now()) {
  if (room.phase === 'lobby') return {
    ops: { scenes: Object.entries(gambScenes).map(([id, { name, place, objective }]) => ({ id, name, place, objective })), times: gambTimes },
  };
  const match = room.ops;
  const { name, place, palette, objective } = gambScenes[match.scene];
  const playerIndex = room.players.indexOf(player);
  const finished = room.phase === 'finished' || (match.pausedAt === undefined && now >= match.until);
  const step = match.steps[room.index];
  const operator = room.players[(match.first + room.index) % room.players.length].id;
  const clues = step.clues.filter((_, index) => index % room.players.length === playerIndex);
  return {
    phase: finished ? 'finished' : room.phase,
    ops: {
      name, place, palette, objective, until: match.until, ...matchPauseView(match), attempts: match.attempts,
      progress: match.completed, total: match.steps.length,
      success: finished ? match.completed === match.steps.length : undefined,
      endedAt: finished ? match.endedAt ?? match.until : undefined,
      operator: room.practice ? room.players[0].id : operator,
      role: gambRoles[playerIndex], clues: finished ? [] : clues,
      kind: step.kind, title: step.title, briefing: step.briefing,
      tiles: step.tiles, headers: step.headers, options: step.options,
      chat: match.chat.slice(-55), log: match.log.slice(-12),
    },
  };
}

export function gambAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  const now = Date.now();
  if (data.action === 'start') {
    requireGame(host && room.phase === 'lobby' && room.players.length >= 3 && room.players.length <= 6,
      'A missão precisa de três a seis pessoas.');
    const id = data.opsScene ?? 'fliperama';
    const time = data.opsMinutes ?? 14;
    requireGame(typeof id === 'string' && Object.hasOwn(gambScenes, id) && gambTimes.includes(time),
      'Escolha um cenário e um tempo válidos.');
    room.ops = {
      scene: id, until: now + time * 60_000, steps: gambBuild(gambScenes[id], randomInt),
      first: randomInt(room.players.length), chat: [], log: [], attempts: 0, completed: 0,
    };
    room.index = 0;
    room.phase = 'ops-active';
    return;
  }
  const match = room.ops;
  if (data.action === 'reset') {
    requireGame(host && match && (room.phase === 'finished' || (match.pausedAt === undefined && now >= match.until)),
      'Só o anfitrião pode preparar outra missão depois do fim.');
    room.index = 0;
    room.phase = 'lobby';
    room.ops = undefined;
    return;
  }
  requireGame(room.phase === 'ops-active' && data.number === room.index + 1, 'Esta etapa já terminou.');
  if (applyMatchPause(room, match, player, data, 'ops', requireGame, now)) return;
  requireGame(now < match.until, 'Esta etapa já terminou.');
  if (data.action === 'ops-talk') {
    const text = typeof data.text === 'string' ? data.text.trim() : '';
    requireGame(text.length && text.length <= 180, 'Escreva uma mensagem de até 180 caracteres.');
    match.chat.push({ player: player.id, step: room.index + 1, text });
    if (match.chat.length > 70) match.chat.shift();
    return;
  }
  requireGame(data.action === 'ops-submit', 'Escolha uma ação da missão.');
  const operator = room.players[(match.first + room.index) % room.players.length];
  requireGame(player === (room.practice ? room.players[0] : operator), 'Só a pessoa no painel pode confirmar.');
  const current = match.steps[room.index];
  const value = data.value;
  let correct;
  if (current.kind === 'sequence') {
    requireGame(Array.isArray(value) && value.length === 3 && new Set(value).size === 3 &&
      value.every(item => current.tiles.includes(item)), 'Escolha três controles diferentes.');
    correct = value.every((item, index) => current.answer[index] === item);
  } else if (current.kind === 'dial') {
    requireGame(typeof value === 'string' && /^\d{3}$/.test(value), 'Digite três dígitos.');
    correct = value === current.answer;
  } else {
    requireGame(Number.isInteger(value) && value >= 0 && value < current.options.length, 'Escolha um destino no mapa.');
    correct = value === current.answer;
  }
  match.attempts++;
  match.log.push({ step: room.index + 1, correct });
  if (!correct) {
    match.until = Math.max(now, match.until - 30_000);
    if (match.until === now) {
      room.phase = 'finished';
      match.endedAt = now;
    }
    return;
  }
  match.completed++;
  if (match.completed === match.steps.length) {
    match.endedAt = now;
    room.phase = 'finished';
  } else {
    room.index++;
    delete match.resumeAt;
  }
}
