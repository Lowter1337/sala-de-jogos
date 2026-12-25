const alibiCases = {
  taça: {
    title: 'A taça da várzea', place: 'Estádio da Vila', brief: 'Às 21h, a taça desapareceu da sala do clube. O registro indica uma única pessoa na sala na hora.',
    suspects: [
      ['Nara', 'Às 21h eu estava na bilheteria, fechando o caixa.'],
      ['Davi', 'Eu estava no vestiário às 21h. Depois fui procurar meu casaco.'],
      ['Celina', 'Fiquei na rádio narrando a premiação entre 20h55 e 21h05.'],
      ['Breno', 'Estava no portão, recebendo o ônibus das 21h.'],
    ],
    rooms: [
      ['Recepção', 'Registro da sala', 'A taça ainda estava na estante às 20h58. Foi dada como desaparecida às 21h02.'],
      ['Bilheteria', 'Recibo do caixa', 'O fechamento das 21h tem a assinatura de Nara e da tesoureira.'],
      ['Vestiário', 'Aviso do zelador', 'O vestiário foi trancado entre 20h50 e 21h10 enquanto o piso secava.'],
      ['Rádio', 'Gravação da premiação', 'Celina falou ao vivo às 21h e respondeu a uma pergunta enviada naquele minuto.'],
      ['Portão', 'Chegada do ônibus', 'A folha de embarque registra Breno no portão às 21h.'],
      ['Sala do clube', 'Foto da premiação', 'Na foto das 20h45, Davi estava de casaco. A imagem foi feita antes do desaparecimento.'],
    ],
    suspect: 1, evidence: 2,
    why: 'Davi disse que estava no vestiário às 21h. O aviso mostra que ele não podia estar ali naquele horário.',
  },
  rolo: {
    title: 'O rolo da estreia', place: 'Cine Aurora', brief: 'O único rolo da cena final sumiu da cabine às 19h30.',
    suspects: [
      ['Lia', 'Ajudei na sessão de autógrafos no saguão às 19h30.'],
      ['Caio', 'Passei as 19h30 na sala de ensaio, fazendo teste de voz.'],
      ['Helena', 'Eu estava no café, atendendo o pedido da mesa 4.'],
      ['Ícaro', 'Estava no pátio recebendo os cartazes às 19h30.'],
    ],
    rooms: [
      ['Saguão', 'Foto autografada', 'A foto instantânea das 19h30 mostra Lia distribuindo os cartazes no saguão.'],
      ['Café', 'Pedido da mesa 4', 'O pedido foi registrado por Helena às 19h30, na presença do cliente e do gerente.'],
      ['Pátio', 'Guia da entrega', 'Ícaro recebeu os cartazes no pátio às 19h30. O entregador confirmou o local.'],
      ['Sala de ensaio', 'Agenda do ensaio', 'Houve um ensaio às 18h, encerrado antes de 18h40. Não há nomes no documento.'],
      ['Arquivo', 'Ordem de interdição', 'A sala de ensaio ficou fechada e vazia de 19h a 20h por causa da troca do forro.'],
      ['Cabine', 'Capa vazia', 'A capa do rolo permaneceu no lugar. A lista da cabine não informa quem a abriu.'],
    ],
    suspect: 1, evidence: 4,
    why: 'Caio afirmou que testava a voz na sala de ensaio às 19h30. A sala estava fechada e vazia durante todo o intervalo.',
  },
  quadro: {
    title: 'O quadro trocado', place: 'Centro Cultural da Praça', brief: 'Um quadro original foi substituído por uma cópia às 15h10.',
    suspects: [
      ['Fátima', 'Estava dando a oficina de encadernação às 15h10.'],
      ['Rui', 'Eu estava no jardim fazendo a leitura de poesia das 15h10.'],
      ['Malu', 'Fiz a visita guiada no salão do piso superior às 15h10.'],
      ['João', 'Eu estava no balcão conferindo a devolução de um livro.'],
    ],
    rooms: [
      ['Recepção', 'Canhoto de devolução', 'O leitor e a recepcionista viram João registrar a devolução às 15h10.'],
      ['Oficina', 'Gravação da aula', 'Fátima ensinava a costurar a lombada em uma transmissão ao vivo às 15h10.'],
      ['Jardim', 'Planta da montagem', 'A cadeira que Rui usaria foi colocada ali às 13h. A planta não confirma a leitura.'],
      ['Salão superior', 'Diário da visita', 'A turma anotou uma pergunta feita a Malu às 15h10, durante a visita no salão.'],
      ['Biblioteca', 'Boletim da chuva', 'Às 14h50, o jardim foi esvaziado e fechado até 16h. A leitura foi cancelada.'],
      ['Galeria', 'Etiqueta da cópia', 'O papel da etiqueta da cópia é do mesmo tipo usado nas oficinas e na recepção.'],
    ],
    suspect: 1, evidence: 4,
    why: 'Rui disse que fazia uma leitura no jardim às 15h10. O boletim registra que o jardim estava fechado e a leitura foi cancelada.',
  },
  disco: {
    title: 'O disco da meia-noite', place: 'Estação Rádio Sertão', brief: 'O disco comemorativo desapareceu da discoteca às 23h40.',
    suspects: [
      ['Sol', 'Eu estava no estúdio externo às 23h40 gravando uma vinheta.'],
      ['Rosa', 'Eu atendia ligações ao vivo no estúdio principal às 23h40.'],
      ['Gil', 'Estava imprimindo a pauta na redação às 23h40.'],
      ['Cris', 'Recebi um convidado na recepção às 23h40.'],
    ],
    rooms: [
      ['Recepção', 'Ficha de visita', 'O convidado e a porteira anotaram que Cris o recebeu às 23h40.'],
      ['Estúdio principal', 'Registro da transmissão', 'Rosa atendeu a ligação das 23h40 e leu o horário no ar.'],
      ['Estúdio externo', 'Roteiro da vinheta', 'O roteiro foi entregue a Sol pela manhã. Ele não informa quando aconteceu a gravação.'],
      ['Redação', 'Prova da pauta', 'A redatora revisou a pauta com Gil às 23h40, na redação.'],
      ['Controle técnico', 'Registro de mudança', 'O estúdio externo estava vazio e fechado entre 23h e 0h. As gravações foram transferidas para o dia seguinte.'],
      ['Discoteca', 'Ficha do disco', 'O disco tinha uma etiqueta laranja. Nenhuma retirada foi registrada.'],
    ],
    suspect: 0, evidence: 4,
    why: 'Sol disse que estava gravando no estúdio externo às 23h40, mas o registro confirma que ele estava fechado e vazio.',
  },
  bandeira: {
    title: 'A bandeira do desfile', place: 'Arraial do Mercado', brief: 'A bandeira principal sumiu do depósito às 18h20, pouco antes do desfile.',
    suspects: [
      ['Jéssica', 'Estava no caixa da barraca de milho às 18h20.'],
      ['Vítor', 'Eu estava no palco testando o microfone às 18h20.'],
      ['Cida', 'Eu ensaiava com o trio no camarim às 18h20.'],
      ['Leo', 'Eu entregava o mapa do cortejo na guarita às 18h20.'],
    ],
    rooms: [
      ['Entrada', 'Mapa do cortejo', 'O mapa circulou entre várias pessoas. Uma cópia ficou na entrada desde as 17h.'],
      ['Barraca de milho', 'Turno do caixa', 'Jéssica atendeu a compra das 18h20. A cliente e a supervisora estavam no caixa com ela.'],
      ['Palco', 'Roteiro de som', 'O roteiro previa microfones para as 18h20, mas a folha foi impressa no dia anterior.'],
      ['Camarim', 'Vídeo do trio', 'No vídeo das 18h20, Cida toca triângulo com o trio dentro do camarim.'],
      ['Depósito', 'Relato da desmontagem', 'A montagem do palco atrasou. O palco ficou isolado e vazio de 18h a 18h35.'],
      ['Guarita', 'Protocolo de entrega', 'A responsável da guarita assinou pelo mapa que Leo entregou às 18h20.'],
    ],
    suspect: 1, evidence: 4,
    why: 'Vítor alegou um teste no palco às 18h20. O relato confirma que o palco estava isolado e vazio nesse horário.',
  },
  origami: {
    title: 'O origami de ouro', place: 'Festival de Jogos de Mesa', brief: 'O troféu de origami desapareceu da vitrine às 16h05.',
    suspects: [
      ['Bia', 'Eu estava no auditório explicando o regulamento às 16h05.'],
      ['Nino', 'Eu estava na oficina de dobradura às 16h05.'],
      ['Aline', 'Conferia a semifinal na mesa principal às 16h05.'],
      ['Tomás', 'Fazia a troca de ingressos no credenciamento às 16h05.'],
    ],
    rooms: [
      ['Credenciamento', 'Comprovante da troca', 'A participante e a coordenadora registraram que Tomás fez a troca dos ingressos às 16h05.'],
      ['Auditório', 'Pergunta do público', 'Às 16h05, Bia respondeu a uma pergunta durante a transmissão do regulamento.'],
      ['Oficina de dobradura', 'Lista de materiais', 'Nino retirou papel às 14h. A lista registra material, não presença na oficina.'],
      ['Mesa principal', 'Súmula da semifinal', 'Às 16h05, Aline assinou a súmula junto dos dois finalistas na mesa principal.'],
      ['Sala de apoio', 'Aviso aos oficineiros', 'Às 15h50, todos saíram da oficina e a porta foi trancada até 16h30.'],
      ['Vitrine', 'Marca de papel', 'A marca de papel do suporte é comum em todo o festival. Não indica quem passou ali.'],
    ],
    suspect: 1, evidence: 4,
    why: 'Nino disse que estava na oficina às 16h05. O aviso mostra que ninguém podia entrar nesse intervalo.',
  },
};

const alibiLinks = [[1, 2], [0, 3, 4], [0, 4, 5], [1, 4], [1, 2, 3, 5], [2, 4]];
const alibiAttempts = 3;

export function alibiView(room, player) {
  if (room.phase === 'lobby') return { alibi: {
    cases: Object.entries(alibiCases).map(([id, item]) => ({ id, title: item.title, place: item.place })),
  } };
  const match = room.alibi;
  const dossier = alibiCases[match.case];
  const mine = match.teams.findIndex(team => team.members.includes(player.id));
  const team = match.teams[mine];
  const finished = room.phase === 'finished';
  return {
    alibi: {
      title: dossier.title, place: dossier.place, brief: dossier.brief, suspects: match.suspects.map(index => dossier.suspects[index]),
      rooms: dossier.rooms.map(([name], index) => ({ name, links: alibiLinks[index] })),
      team: mine, position: team.position, attempts: team.attempts, limit: alibiAttempts,
      clues: (finished ? dossier.rooms.map((_, i) => i) : team.clues).map(id => ({
        id, room: dossier.rooms[id][0], title: dossier.rooms[id][1], text: dossier.rooms[id][2],
      })),
      notes: team.notes.slice(-30),
      teams: match.teams.map(({ members, clues, attempts }) => ({ members, clues: clues.length, attempts })),
      winner: finished ? match.winner : undefined,
      solution: finished ? { suspect: match.suspects.indexOf(dossier.suspect), evidence: dossier.evidence, why: dossier.why } : undefined,
    },
  };
}

export function alibiAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  if (data.action === 'start') {
    requireGame(host && room.phase === 'lobby' && [4, 6, 8].includes(room.players.length) &&
      data.groupMembers?.length === 2, 'Forme duas equipes com 4, 6 ou 8 pessoas.');
    const ids = Object.keys(alibiCases);
    const id = data.alibiCase === undefined || data.alibiCase === 'random' ? ids[randomInt(ids.length)] : data.alibiCase;
    requireGame(typeof id === 'string' && Object.hasOwn(alibiCases, id), 'Escolha um caso válido.');
    const indices = alibiCases[id].suspects.map((_, index) => index);
    const suspects = Array.from({ length: indices.length }, () => indices.splice(randomInt(indices.length), 1)[0]);
    room.alibi = { case: id, suspects, winner: null, teams: data.groupMembers.map(members => ({
      members, position: 0, clues: [0], attempts: 0, notes: [], tried: [],
    })) };
    room.index = 0;
    room.phase = 'alibi-active';
    return;
  }
  if (data.action === 'reset') {
    requireGame(host && room.phase === 'finished', 'Só o anfitrião pode abrir outro caso.');
    room.phase = 'lobby';
    room.index = 0;
    room.alibi = undefined;
    for (const member of room.players) member.score = 0;
    return;
  }
  requireGame(room.phase === 'alibi-active', 'O caso já foi encerrado.');
  const match = room.alibi;
  const team = match.teams.find(group => group.members.includes(player.id));
  const dossier = alibiCases[match.case];
  switch (data.action) {
    case 'alibi-move':
      requireGame(data.from === team.position && alibiLinks[team.position].includes(data.destination),
        'A equipe mudou de sala. Escolha um local vizinho no mapa.');
      team.position = data.destination;
      if (!team.clues.includes(team.position)) team.clues.push(team.position);
      break;
    case 'alibi-note': {
      const text = typeof data.text === 'string' ? data.text.trim() : '';
      requireGame(text && text.length <= 180, 'Escreva uma nota de até 180 caracteres.');
      team.notes.push({ player: player.id, text });
      if (team.notes.length > 40) team.notes.shift();
      break;
    }
    case 'alibi-verdict': {
      requireGame(team.clues.length >= 3 && team.attempts < alibiAttempts, 'Colete pelo menos três pistas e confira as tentativas restantes.');
      requireGame(Number.isInteger(data.suspect) && dossier.suspects[data.suspect] &&
        Number.isInteger(data.evidence) && team.clues.includes(data.evidence), 'Escolha um suspeito e uma pista que a sua equipe encontrou.');
      const pair = data.suspect + ':' + data.evidence;
      requireGame(!team.tried.includes(pair), 'A equipe já apresentou esse suspeito com essa pista.');
      team.tried.push(pair);
      team.attempts++;
      if (match.suspects[data.suspect] === dossier.suspect && data.evidence === dossier.evidence) {
        match.winner = match.teams.indexOf(team);
        for (const member of room.players.filter(candidate => team.members.includes(candidate.id))) member.score = 1;
        room.phase = 'finished';
      } else if ((room.practice && team.attempts >= alibiAttempts) || match.teams.every(group => group.attempts >= alibiAttempts)) room.phase = 'finished';
      break;
    }
    default:
      requireGame(false, 'Escolha uma ação de investigação.');
  }
}
