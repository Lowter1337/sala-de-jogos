const salaGuides = {
  'nota-secreta': ['Nota Secreta', ['Só uma pessoa vê a nota de zero a dez. Outra envia uma pergunta além da pergunta do jogo.', 'Quem recebeu a nota responde às duas perguntas sem dizer o número.', 'Todos os demais, inclusive quem perguntou, dão um palpite secreto. A nota e a vez de perguntar circulam pela sala.'], 'Se as respostas forem coxinha e brigadeiro, qual será a nota?'],
  'resposta-falsa': ['Resposta Falsa', ['Leia a pergunta e invente uma resposta que pareça verdadeira.', 'Vote na opção que acha certa.', 'Ganhe pontos por acertar ou por fazer alguém cair no seu blefe.'], 'Uma resposta sobre o futebol de várzea pode soar convincente até para quem acompanha o campeonato.'],
  'quem-sou-eu': ['Quem Sou Eu?', ['As outras pessoas veem sua carta. Faça perguntas para descobrir sua identidade.', 'Peça dicas e tente adivinhar. O jogo aceita alguns apelidos e pequenos erros de digitação.', 'A imagem da carta aparece para você na revelação.'], '“Sou de um desenho que passava de manhã?” é uma boa primeira pergunta.'],
  'palavra-proibida': ['Palavra Proibida', ['Quem dá pistas vê a palavra secreta e cinco palavras proibidas.', 'Evite sinônimos, gírias, apelidos, expressões regionais e palavras parecidas. Se uma pista for bloqueada, reformule e tente de novo.', 'No individual, todos podem acertar até o tempo acabar. Só passe antes do primeiro acerto. Em grupos, o primeiro acerto encerra a rodada.'], 'Tente explicar “festa junina” sem depender de bandeirinha, fogueira ou quadrilha.'],
  'respostas-sem-perguntas': ['Respostas Sem Perguntas', ['Leia a resposta pronta e invente uma pergunta que combine com ela.', 'Com duas pessoas, descubra a pergunta do colega entre as opções.', 'Em grupo, vote anonimamente na pergunta favorita.'], 'Se a resposta é “foi de arrasta”, que pergunta faria o grupo rir?'],
  'duvido': ['Duvido', ['Aumente o lance sobre quantos itens consegue listar ou desafie quem acabou de dar um lance.', 'A pessoa desafiada tem cinco segundos de preparação. Depois, precisa cumprir a meta contra o relógio.', 'O jogo confere as respostas pelo gabarito ou abre votação.'], 'Quantos estádios do futebol brasileiro você consegue citar sem repetir?'],
  'impostor': ['Impostor', ['Todos recebem a mesma palavra secreta, exceto o impostor.', 'Cada pessoa dá três pistas, uma em cada etapa. Depois, vote em um suspeito.', 'Antes da revelação, o impostor ainda pode tentar acertar a palavra.'], 'Se a palavra é “carnaval”, uma pista muito óbvia pode entregar o tema a quem está blefando.'],
  'jogo-do-limite': ['Jogo do Limite', ['Leia a curiosidade e escreva seu palpite numérico em segredo.', 'Compare com a resposta quando os palpites forem revelados.', 'Ganha ponto quem chega mais perto sem ultrapassar, incluindo quem empatar.'], 'Num palpite sobre o público de um estádio, passar do número certo elimina seu palpite da rodada.'],
  'top-5': ['Jogo do Top 5', ['A dupla da vez tenta adivinhar as cinco respostas do painel.', 'O ranking vem da seleção da casa ou dos votos da sala.', 'Revelem o máximo de respostas antes de errar pela segunda vez.'], 'Em “comidas de festa junina”, sua dupla precisa pensar no que o grupo mais lembraria.'],
  'leilao-de-conhecimento': ['Leilão de Conhecimento', ['Leia a categoria. Aumente o lance ou passe.', 'Quem deu o maior lance tem trinta segundos para citar a quantidade prometida.', 'O gabarito ou a votação da sala decide se a meta foi cumprida.'], '“Clubes que já jogaram na elite do futebol brasileiro” vale um lance de quantos nomes?'],
  'quem-mente-melhor': ['Quem Mente Melhor?', ['Apresente duas mentiras e uma verdade.', 'Os outros jogadores fazem perguntas e depois votam em segredo.', 'Você pontua ao descobrir a verdade ou enganar quem está votando.'], 'Uma história de perrengue em viagem fica mais convincente com detalhes, até quando é inventada.'],
  'corrida-das-pistas': ['Corrida das Pistas', ['Leia as pistas e decida se quer arriscar ou esperar outra.', 'Você tem um palpite por carta. Acertar nas primeiras pistas vale mais casas.', 'Vence quem alcançar a chegada primeiro.'], 'Se você acha que as pistas apontam para Brasília, vale arriscar agora ou esperar mais uma?'],
  'linha-do-tempo': ['Linha do Tempo', ['Leia o acontecimento da carta. O ano fica escondido.', 'Encaixe a carta no lugar certo da linha do tempo.', 'O ano aparece depois do palpite. Acertar a posição vale um ponto.'], 'Em qual intervalo entrou a primeira Copa do Mundo vencida pelo Brasil?'],
  'o-intruso': ['O Intruso', ['Observe as opções e procure a que foge da regra.', 'Vote em segredo na opção que acha diferente.', 'Quem acertar o intruso pode ganhar outro ponto descobrindo a regra do grupo.'], 'Tente pensar no que une três opções antes de escolher a que ficou de fora.'],
  'expedicao-ao-arquivo': ['Expedição ao Arquivo', ['Use as ligações do mapa para visitar as salas.', 'Investigue, compartilhe pistas ou arrisque um palpite para reivindicar um documento.', 'Cumpra a missão secreta. Em duplas, os parceiros compartilham missão, coleção e pistas privadas.'], 'Se o documento fala de futebol brasileiro, uma pista sobre o estádio pode valer mais que um palpite apressado.'],
  'atlas-dos-vinculos': ['Atlas dos Vínculos', ['Jogue cartas para ganhar recursos e recrute criaturas durante a partida.', 'Explore, evolua criaturas e dispute santuários usando os tipos a seu favor.', 'Registre sua carga no porto ou num abrigo. Os contratos também rendem pontos.'], 'Leve a carga de volta antes de entrar em outro confronto.'],
  'cidade-dorme': ['Cidade Dorme', ['Leia sua carta em segredo. À noite, espere o narrador chamar o seu papel.', 'De dia, discuta com a cidade e vote em segredo.', 'A cidade tenta eliminar a máfia. Os papéis opcionais podem mudar as condições de vitória.'], 'No debate, peça que a pessoa explique a suspeita antes de seguir o voto da turma.'],
};

function salaGuideArt(key, fallback) {
  return key === 'atlas-dos-vinculos' ? fallback : '/midia/sala/cartas/' + key + '.jpg';
}

function salaSetupGuide(key, cover) {
  const guide = salaGuides[key];
  const dialog = document.getElementById('rules');
  if (!guide || !dialog) return;
  const [name, steps, example] = guide;
  const panel = document.createElement('section');
  panel.className = 'sala-guide';
  const image = document.createElement('img');
  image.src = salaGuideArt(key, cover);
  image.alt = '';
  image.width = 320;
  image.height = 320;
  image.loading = 'lazy';
  panel.append(image);

  const content = document.createElement('div');
  const heading = document.createElement('h3');
  heading.textContent = 'Guia rápido';
  content.append(heading);
  const list = document.createElement('ol');
  for (const step of steps) {
    const item = document.createElement('li');
    item.textContent = step;
    list.append(item);
  }
  const exampleText = document.createElement('p');
  exampleText.textContent = example;
  const audio = document.createElement('audio');
  audio.src = '/midia/sala/guias/' + key + '.mp3';
  audio.controls = true;
  audio.preload = 'none';
  audio.setAttribute('aria-label', 'Ouvir como jogar ' + name);
  content.append(list, exampleText, audio);
  panel.append(content);
  const oldRules = [...dialog.children].find(child => child.tagName === 'OL');
  if (oldRules) {
    const detail = document.createElement('details');
    detail.className = 'sala-guide-details';
    const summary = document.createElement('summary');
    summary.textContent = 'Regras completas';
    oldRules.before(panel, detail);
    detail.append(summary, oldRules);
  } else dialog.querySelector('h2')?.after(panel);
  const video = dialog.querySelector('video') ?? document.createElement('video');
  if (!video.parentElement) {
    video.className = 'sala-video-tutorial';
    video.src = '/midia/sala/tutoriais/' + key + '.mp4';
    video.poster = '/midia/sala/tutoriais/' + key + '.jpg';
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    video.setAttribute('aria-label', 'Rodada de exemplo narrada de ' + name);
    panel.before(video);
  }
  video.addEventListener('play', () => audio.pause());
  audio.addEventListener('play', () => video.pause());
  dialog.addEventListener('close', () => { audio.pause(); video.pause(); });
}

function salaScoreMarkup(id, score, unit = 'pts') {
  return `<strong class="sala-score-number" data-sala-score="${id}" data-score-value="${score}">${score} <small>${unit}</small></strong>`;
}

function salaShowScoreChanges(game, previous, next) {
  if (!previous || previous.code !== next.code || previous.phase === 'lobby' || next.phase === 'lobby') return false;
  const before = salaScoreValues(previous);
  let scored = false;
  for (const element of game.querySelectorAll('[data-sala-score]')) {
    const previousScore = before.get(element.dataset.salaScore);
    const value = Number(element.dataset.scoreValue);
    if (previousScore === undefined || previousScore === value) continue;
    const delta = value - previousScore;
    if (delta > 0) scored = true;
    element.dataset.scoreDelta = delta > 0 ? '+' + delta : String(delta);
    element.classList.add('sala-score-changed');
    element.setAttribute('aria-label', value + ' agora, alteração de ' + delta);
  }
  return scored;
}

let salaMatchNarration = true;
let salaMatchAudio;
function salaSetupMatchNarration(key) {
  if (key === 'cidade-dorme') return;
  const nav = document.querySelector('.site-nav');
  if (!nav) return;
  try { salaMatchNarration = localStorage.getItem('sala:match-narration') !== 'off'; } catch { /* Optional preference. */ }
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'text-button sala-match-toggle';
  const apply = () => {
    toggle.setAttribute('aria-pressed', salaMatchNarration);
    toggle.textContent = salaMatchNarration ? 'Locução ligada' : 'Locução desligada';
  };
  toggle.addEventListener('click', () => {
    salaMatchNarration = !salaMatchNarration;
    if (!salaMatchNarration) salaMatchAudio?.pause();
    apply();
    try { localStorage.setItem('sala:match-narration', salaMatchNarration ? 'on' : 'off'); } catch { /* Optional preference. */ }
  });
  apply();
  const rules = document.getElementById('rules-button');
  rules?.addEventListener('click', () => salaMatchAudio?.pause());
  nav.insertBefore(toggle, rules);
}

function salaNarrateMatch(previous, next, scored) {
  if (salaTurnSpeechSnapshot === next || !salaMatchNarration || next.game === 'cidade-dorme' || !previous || previous.code !== next.code || document.getElementById('rules')?.open) return;
  const cue = previous.phase === 'lobby' && next.phase !== 'lobby' ? 'inicio' :
    previous.phase !== 'finished' && next.phase === 'finished' ? 'fim' : scored ? 'ponto' : undefined;
  if (!cue) return;
  salaMatchAudio ??= new Audio();
  salaMatchAudio.pause();
  salaMatchAudio.volume = .6;
  salaMatchAudio.src = '/midia/sala/locucao/' + cue + '.mp3';
  salaMatchAudio.play().catch(() => {});
}

function salaScoreValues(state) {
  if (state.eight) return new Map(state.eight.seats.map(seat => ['player-' + seat.id, seat.coins]));
  const rows = new Map(state.players.map(player => ['player-' + player.id, player.score]));
  const teams = state.atlas?.teams?.length ? state.atlas.teams : state.archive?.teams ?? state.teams ?? state.groupScores;
  for (const [index, team] of (teams ?? []).entries()) rows.set('team-' + index, team.documents ?? team.score);
  return rows;
}

const salaScoringRules = {
  'nota-secreta': ['Cada palpite exato vale 5 pontos. Cada número de diferença tira 1 ponto, até zero.', 'Quem respondeu recebe 1 ponto por acerto exato do grupo. Se a nota for 8 e os palpites forem 8, 8 e 6, os palpites valem 5, 5 e 3 pontos. Quem respondeu ganha 2.'],
  'resposta-falsa': ['Acertar a resposta verdadeira vale 2 pontos.', 'Cada pessoa que vota no seu blefe rende mais 1 ponto para você.'],
  'quem-sou-eu': ['Acertar de primeira vale 3 pontos. Acertar na segunda vale 2, e nas seguintes vale 1.', 'Passar ou revelar sem acertar vale zero. Você pode continuar tentando até decidir revelar.'],
  'palavra-proibida': ['No individual, cada pessoa que acertar ganha 2 pontos uma vez por rodada. Em grupos, só o primeiro acerto vale 2 pontos. Quem dá pistas ganha 1 ponto por pessoa que acertar.', 'Se ninguém acertar antes de passar ou acabar o tempo, a rodada fecha sem pontos.'],
  'respostas-sem-perguntas': ['Com duas pessoas, você ganha 1 ponto ao identificar a pergunta que seu colega escreveu.', 'Em grupo, cada voto recebido pela sua pergunta vale 1 ponto.'],
  'duvido': ['O duelo vale 2 pontos. Quem deu o lance ganha se cumprir a quantidade de respostas válidas.', 'Se a meta falhar, os 2 pontos vão para quem desafiou.'],
  'leilao-de-conhecimento': ['O desafio vale 1 ponto. Quem deu o lance ganha se cumprir a quantidade prometida.', 'Se a tentativa falhar, o ponto vai para o adversário indicado pelo jogo, quando houver.'],
  'impostor': ['O impostor ganha 2 pontos se escapar da votação e mais 2 se acertar a palavra.', 'Quem votou no impostor ganha 2 pontos quando a turma o identifica.'],
  'jogo-do-limite': ['Quem chegar mais perto sem ultrapassar a resposta ganha 1 ponto. Empates nessa posição rendem 1 ponto para cada pessoa.', 'Se todos ultrapassarem, ninguém pontua.'],
  'top-5': ['Cada resposta nova do painel vale 1 ponto para a dupla da vez.', 'A vez termina após dois erros ou quando as cinco respostas forem reveladas.'],
  'quem-mente-melhor': ['Descobrir a afirmação verdadeira vale 2 pontos.', 'Quem apresentou as histórias ganha 1 ponto por pessoa que votar numa mentira.'],
  'corrida-das-pistas': ['Um acerto avança tantas casas quantas pistas ainda faltavam revelar, mais uma pela pista atual.', 'Errar vale zero casas. Vence quem alcançar a chegada.'],
  'linha-do-tempo': ['Encaixar a carta no intervalo correto vale 1 ponto.', 'O ano só aparece depois do palpite. Quem somar mais pontos vence.'],
  'o-intruso': ['Encontrar o intruso vale 1 ponto. Quem acerta pode ganhar mais 1 se identificar a regra do grupo.', 'O histórico registra a votação e o bônus como mudanças separadas.'],
  'expedicao-ao-arquivo': ['Cada documento reivindicado com um acerto entra na coleção. Em dupla, a coleção é compartilhada.', 'A vitória também exige cumprir a missão secreta. A quantidade de documentos é um indicador de progresso.'],
  'mesa-dos-oito-naipes': ['Cada jogador começa com 15 moedas. A aposta é de 2 por rodada. Cada espaço extra custa 1 moeda.', 'Vence o melhor total até 21. O vencedor recupera a aposta e metade da aposta rival, arredondada para cima. Blackjack vence um 21 comum. Estouro duplo devolve as apostas.'],
  'atlas-dos-vinculos': ['Na expedição clássica, a pontuação soma a carga registrada e os pontos de contratos. No fim, cada duas unidades de carga transportada valem mais 1 ponto.', 'Na Relíquia do Porto, entregar a relíquia no Porto-Aurora define a vitória.'],
  'cidade-dorme': ['A cidade vence ao eliminar a máfia. A máfia vence ao igualar ou superar os demais sobreviventes.', 'Se o Bobo da Corte for eliminado pela votação, ele vence. O painel acompanha pessoas vivas e o desfecho da partida.'],
  'desenha-e-distorce': ['O painel acompanha quantas frases e desenhos a sala já entregou.', 'A rodada termina com a revelação das correntes. Na Noite de Jogos, participar vale 1 ponto.'],
  'operacao-gambiarra': ['Cada etapa concluída avança o progresso da equipe.', 'A missão é vencida ao concluir todas as etapas antes do fim do tempo.'],
  'feira-da-madrugada': ['O total soma as moedas disponíveis e os bônus de encomendas entregues.', 'Comprar pode baixar o total. Vender, negociar e entregar encomendas pode aumentá-lo.'],
  'arquivo-de-alibis': ['O painel acompanha as pistas encontradas por cada equipe.', 'Vence quem aponta o suspeito correto e entrega as evidências necessárias para contradizer o álibi.'],
  'noite-de-jogos': ['Cada vencedor de uma etapa recebe 3 pontos no placar geral, inclusive em empate.', 'Em Desenha e Distorce, cada participante recebe 1 ponto. Os totais somam ao longo da noite.'],
};

const salaScoreEvents = {
  'intruder-guess': 'Votação do intruso', 'intruder-explain': 'Bônus da regra do grupo',
  'timeline-place': 'Posição na linha do tempo', 'top5-guess': 'Resposta do painel',
  'atlas-bank': 'Registro de carga', 'atlas-contract': 'Contrato', 'atlas-move': 'Movimento no mapa',
  'feira-buy': 'Compra na feira', 'feira-sell': 'Venda na feira', 'feira-deliver': 'Entrega de encomenda',
  'feira-accept': 'Troca concluída', 'archive-claim': 'Palpite por documento',
  'distort-submit': 'Produção entregue', 'alibi-verdict': 'Veredito da equipe', 'alibi-move': 'Exploração do caso',
  'word-guess': 'Palpite da palavra', vote: 'Resultado da votação', guess: 'Palpite revelado',
};

function salaNightScoreboard(snapshot) {
  return {
    rows: snapshot.night.standings, unit: 'pontos', ranked: true, status: '',
    history: snapshot.night.results.map(({ game, awards }, index) => ({
      round: index + 1, label: salaScoringRules[game] ? (salaGuides[game]?.[0] ?? game.replaceAll('-', ' ')) : 'Etapa concluída',
      changes: snapshot.players.flatMap(player => awards[player.id] > 0
        ? [{ id: player.id, name: player.name, delta: awards[player.id], parts: [{
          kind: game === 'desenha-e-distorce' ? 'Bônus' : 'Acertos',
          reason: game === 'desenha-e-distorce' ? 'Participação na etapa' : 'Vitória na etapa',
          delta: awards[player.id],
        }] }] : []),
      status: Object.values(awards).some(Boolean) ? '' : 'Etapa concluída sem pontos.',
    })),
  };
}

function salaScoreName(id, name, escapeText) {
  return `<button class="sala-hud-name" type="button" data-hud-player="${escapeText(id)}">${escapeText(name)}</button>`;
}

function salaScoreStage(key) {
  return {
    'noite-de-jogos': 'Etapa', 'operacao-gambiarra': 'Etapa', 'cidade-dorme': 'Dia',
    'atlas-dos-vinculos': 'Turno', 'feira-da-madrugada': 'Turno', 'expedicao-ao-arquivo': 'Turno',
  }[key] ?? 'Rodada';
}

function salaScoreRoundParts(board, row) {
  const rounds = new Map();
  const uniqueName = board.rows.filter(item => item.name === row.name).length === 1;
  for (const event of board.history) {
    const change = event.changes.find(entry => entry.id === row.id ||
      (!entry.id && entry.name === row.name && uniqueName));
    if (!change) continue;
    const buckets = rounds.get(event.round) ?? new Map();
    rounds.set(event.round, buckets);
    for (const part of change.parts ?? [{
      kind: 'Registro anterior', reason: event.label ?? salaScoreEvents[event.action] ?? 'Variação no placar', delta: change.delta,
    }]) {
      const items = buckets.get(part.kind) ?? [];
      items.push(part);
      buckets.set(part.kind, items);
    }
  }
  return rounds;
}

function salaScoreSigned(delta) {
  return delta > 0 ? '+' + delta : String(delta);
}

function salaScoreDetail(board, key, row, escapeText) {
  const rounds = salaScoreRoundParts(board, row);
  const totals = new Map();
  for (const groups of rounds.values()) for (const [kind, entries] of groups) {
    totals.set(kind, (totals.get(kind) ?? 0) + entries.reduce((sum, part) => sum + part.delta, 0));
  }
  const initial = row.score - [...totals.values()].reduce((sum, value) => sum + value, 0);
  const stage = salaScoreStage(key);
  return `<section class="sala-score-detail">
    <h3 tabindex="-1" data-score-detail-title>${escapeText(row.name)} · ${row.score} ${board.unit}</h3>
    ${initial ? `<p>Saldo inicial ou anterior ao histórico · ${initial}</p>` : ''}
    ${totals.size ? `<p>${[...totals].map(([kind, delta]) => `${escapeText(kind)} ${salaScoreSigned(delta)}`).join(' · ')}</p>` : ''}
    ${rounds.size ? `<ol class="sala-hud-history">${[...rounds].reverse().map(([round, groups]) => `<li><strong>${stage} ${round}</strong>
      ${[...groups].map(([kind, entries]) => `<div><b>${escapeText(kind)}</b><ul>${entries.map(({ name, reason, delta }) =>
        `<li>${name && row.members?.length ? escapeText(name) + ' · ' : ''}${escapeText(reason)} · <strong>${salaScoreSigned(delta)}</strong></li>`).join('')}</ul></div>`).join('')}
    </li>`).join('')}</ol>` : '<p>Nenhuma alteração registrada para esta seleção.</p>'}
    <button class="text-button" type="button" data-hud-tab="placar">Voltar ao placar</button>
  </section>`;
}

function salaScoreTimeline(board, picks, groups, through) {
  const totals = groups.map(rounds => new Map([...rounds].map(([round, kinds]) => [
    round, [...kinds.values()].flat().reduce((sum, part) => sum + part.delta, 0),
  ])));
  const scores = picks.map((row, index) =>
    row.score - [...totals[index].values()].reduce((sum, delta) => sum + delta, 0));
  const lastRound = Math.max(through, 0, ...board.history.map(event => event.round));
  let lastLeader = Math.sign(scores[0] - scores[1]);
  return Array.from({ length: lastRound + 1 }, (_, round) => {
    for (let index = 0; index < scores.length; index++) scores[index] += totals[index].get(round) ?? 0;
    const leader = Math.sign(scores[0] - scores[1]);
    const passed = Boolean(lastLeader && leader && lastLeader !== leader);
    if (leader) lastLeader = leader;
    return { round, scores: [...scores], leader, passed };
  });
}

let salaReplaySpeed = 1;
function salaScoreChart(timeline, picks, groups, key, escapeText) {
  if (timeline.length < 2) return '';
  const stage = salaScoreStage(key);
  const swaps = timeline.filter(point => point.passed);
  return `<figure class="sala-score-chart" data-sala-score-chart data-timeline="${escapeText(JSON.stringify(timeline))}">
    <figcaption>Placar acumulado</figcaption>
    <ul class="sala-chart-legend">${picks.map((row, index) =>
      `<li><span class="sala-chart-line sala-chart-line-${index}" aria-hidden="true"></span><span data-chart-name>${escapeText(row.name)}</span></li>`).join('')}</ul>
    <canvas width="480" height="212" aria-hidden="true"></canvas>
    <div class="sala-chart-replay">
      <button type="button" class="secondary" data-score-replay>Reproduzir replay</button>
      <label for="sala-replay-speed">Velocidade</label>
      <select id="sala-replay-speed">${[0.5, 1, 1.5, 2].map(speed =>
        `<option value="${speed}"${speed === salaReplaySpeed ? ' selected' : ''}>${String(speed).replace('.', ',')}×</option>`).join('')}</select>
      <button type="button" class="secondary" data-replay-previous disabled>Virada anterior</button>
      <button type="button" class="secondary" data-replay-next disabled>Próxima virada</button>
      <span data-replay-status role="status"></span>
    </div>
    <label for="sala-chart-round">Consultar ${stage.toLowerCase()}</label>
    <select id="sala-chart-round">${timeline.map(({ round }) =>
      `<option value="${round}" ${round === timeline.at(-1).round ? 'selected' : ''}>${round ? stage + ' ' + round : 'Saldo inicial'}</option>`).join('')}</select>
    <output for="sala-chart-round" data-chart-readout></output>
    ${swaps.length ? `<ul class="sala-chart-swaps">${swaps.map(({ round, leader }) =>
      `<li><button class="sala-hud-name" type="button" data-chart-swap="${round}" aria-pressed="false"
        aria-controls="sala-chart-swap-${round}">${stage} ${round} · ${escapeText(picks[leader > 0 ? 0 : 1].name)} passou à frente</button></li>`).join('')}</ul>
      ${swaps.map(({ round, scores }) => `<section class="sala-chart-swap-detail" id="sala-chart-swap-${round}" data-chart-swap-detail="${round}" hidden>
        <h3>${stage} ${round} · de ${timeline[round - 1].scores.join(' × ')} para ${scores.join(' × ')}</h3>
        <div class="sala-chart-swap-rows">${picks.map((row, index) => {
          const categories = groups[index].get(round);
          const change = scores[index] - timeline[round - 1].scores[index];
          return `<div><strong>${escapeText(row.name)} · ${salaScoreSigned(change)}</strong>
            ${categories?.size ? `<ul>${[...categories].map(([kind, parts]) => `<li><b>${escapeText(kind)}</b>
              <ul>${parts.map(({ name, reason, delta }) => `<li>${row.members?.length && name ? escapeText(name) + ' · ' : ''}
                ${escapeText(reason)} · <strong>${salaScoreSigned(delta)}</strong></li>`).join('')}</ul></li>`).join('')}</ul>`
              : '<p>Saldo igual ao da rodada anterior.</p>'}</div>`;
        }).join('')}</div>
      </section>`).join('')}`
      : '<p>Nenhuma troca de liderança registrada.</p>'}
  </figure>`;
}

function salaMountScoreChart(panel) {
  const chart = panel.querySelector('[data-sala-score-chart]');
  if (!chart) return;
  const timeline = JSON.parse(chart.dataset.timeline);
  const canvas = chart.querySelector('canvas');
  const pen = canvas.getContext('2d');
  const roundPicker = chart.querySelector('#sala-chart-round');
  const output = chart.querySelector('[data-chart-readout]');
  const replayButton = chart.querySelector('[data-score-replay]');
  const replayStatus = chart.querySelector('[data-replay-status]');
  const speedPicker = chart.querySelector('#sala-replay-speed');
  const previousSwap = chart.querySelector('[data-replay-previous]');
  const nextSwap = chart.querySelector('[data-replay-next]');
  const turns = timeline.filter(point => point.passed);
  const swapButtons = [...chart.querySelectorAll('[data-chart-swap]')];
  const swapDetails = [...chart.querySelectorAll('[data-chart-swap-detail]')];
  const names = [...chart.querySelectorAll('[data-chart-name]')].map(node => node.textContent);
  const scores = timeline.flatMap(point => point.scores);
  const min = Math.min(...scores);
  const max = Math.max(min + 1, ...scores);
  const x = round => 48 + round * (canvas.width - 72) / (timeline.length - 1);
  const y = score => 18 + (max - score) * (canvas.height - 48) / (max - min);
  const colors = ['#70e2ef', '#ffcf70'];
  const lastRound = timeline.length - 1;
  let timer = null;
  let replay = false;
  function draw(round) {
    const point = timeline[round];
    output.textContent = names.map((name, index) => `${name} · ${point.scores[index]}`).join(' | ') +
      (point.passed ? ' · Troca de liderança' : '');
    for (const detail of swapDetails) detail.hidden = Number(detail.dataset.chartSwapDetail) !== round;
    for (const button of swapButtons) button.setAttribute('aria-pressed', Number(button.dataset.chartSwap) === round);
    previousSwap.disabled = !turns.some(turn => turn.round < round);
    nextSwap.disabled = !turns.some(turn => turn.round > round);
    if (!pen) return;
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.font = '14px system-ui';
    const labels = [...new Set([min, Math.round((max + min) / 2), max])];
    for (const score of labels) {
      pen.strokeStyle = '#fff3';
      pen.beginPath(); pen.moveTo(x(0), y(score)); pen.lineTo(x(timeline.length - 1), y(score)); pen.stroke();
      pen.fillStyle = '#fff6dd';
      pen.fillText(String(score), 6, y(score) + 5);
    }
    pen.strokeStyle = '#fff8';
    pen.beginPath(); pen.moveTo(x(round), y(max)); pen.lineTo(x(round), y(min)); pen.stroke();
    const interval = Math.ceil((timeline.length - 1) / 6);
    for (const { round: index } of timeline) if (index % interval === 0 || index === timeline.length - 1) {
      if (interval > 1 && index !== timeline.length - 1 && timeline.length - 1 - index < interval / 2) continue;
      pen.fillText(String(index), x(index) - 4, canvas.height - 8);
    }
    for (const [index, color] of colors.entries()) {
      pen.strokeStyle = color;
      pen.lineWidth = 3;
      pen.setLineDash(index ? [7, 4] : []);
      pen.beginPath();
      const visible = replay ? timeline.slice(0, round + 1) : timeline;
      visible.forEach((entry, i) => {
        if (i === 0) pen.moveTo(x(i), y(entry.scores[index]));
        else pen.lineTo(x(i), y(entry.scores[index]));
      });
      pen.stroke();
      pen.setLineDash([]);
      pen.lineWidth = 1;
      pen.fillStyle = color;
      for (const entry of visible) {
        if (entry.round !== round && !(entry.passed && index === (entry.leader > 0 ? 0 : 1))) continue;
        pen.beginPath(); pen.arc(x(entry.round), y(entry.scores[index]), 5, 0, 2 * Math.PI); pen.fill();
      }
    }
  }
  function stopTimer() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  }
  function updateReplayButton() {
    replayButton.textContent = timer !== null ? 'Pausar replay' : !replay ? 'Reproduzir replay'
      : Number(roundPicker.value) === lastRound ? 'Rever replay' : 'Continuar replay';
  }
  function scheduleReplay() {
    timer = setTimeout(() => {
      timer = null;
      const round = Number(roundPicker.value) + 1;
      roundPicker.value = String(round);
      draw(round);
      if (timeline[round].passed) {
        replayStatus.textContent = round === lastRound ? 'Replay concluído com uma virada.' : 'Replay pausado na virada.';
      } else if (round === lastRound) {
        replayStatus.textContent = 'Replay concluído.';
      } else {
        scheduleReplay();
      }
      updateReplayButton();
    }, 900 / salaReplaySpeed);
  }
  function pauseReplay() {
    stopTimer();
    replayStatus.textContent = 'Replay pausado.';
    updateReplayButton();
  }
  replayButton.addEventListener('click', () => {
    if (timer !== null) { pauseReplay(); return; }
    if (!replay || Number(roundPicker.value) === lastRound) {
      replay = true;
      roundPicker.value = '0';
      draw(0);
    }
    replayStatus.textContent = 'Replay em andamento.';
    scheduleReplay();
    updateReplayButton();
  });
  speedPicker.addEventListener('change', () => {
    salaReplaySpeed = Number(speedPicker.value);
    if (timer !== null) {
      stopTimer();
      scheduleReplay();
    }
  });
  function jumpToSwap(point) {
    if (!point) return;
    stopTimer();
    replay = true;
    roundPicker.value = String(point.round);
    draw(point.round);
    replayStatus.textContent = 'Replay pausado na virada.';
    updateReplayButton();
  }
  previousSwap.addEventListener('click', () => jumpToSwap(turns.findLast(turn => turn.round < Number(roundPicker.value))));
  nextSwap.addEventListener('click', () => jumpToSwap(turns.find(turn => turn.round > Number(roundPicker.value))));
  function inspectRound() {
    stopTimer();
    replay = false;
    replayStatus.textContent = '';
    updateReplayButton();
    draw(Number(roundPicker.value));
  }
  const pauseWhenClosed = () => {
    if (!panel.open && timer !== null) pauseReplay();
  };
  panel.addEventListener('toggle', pauseWhenClosed);
  roundPicker.addEventListener('change', inspectRound);
  for (const button of swapButtons) button.addEventListener('click', () => {
    roundPicker.value = button.dataset.chartSwap;
    inspectRound();
  });
  canvas.addEventListener('click', event => {
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * canvas.width / rect.width;
    let hit, nearest = 12;
    for (const point of turns) {
      const centerX = rect.left + x(point.round) * rect.width / canvas.width;
      const centerY = rect.top + y(point.scores[point.leader > 0 ? 0 : 1]) * rect.height / canvas.height;
      const distance = Math.hypot(event.clientX - centerX, event.clientY - centerY);
      if (distance < nearest) { nearest = distance; hit = point.round; }
    }
    roundPicker.value = String(hit ?? Math.max(0, Math.min(timeline.length - 1,
      Math.round((px - x(0)) / (x(1) - x(0))))));
    inspectRound();
  });
  draw(Number(roundPicker.value));
  return () => {
    stopTimer();
    panel.removeEventListener('toggle', pauseWhenClosed);
  };
}

function salaScoreComparison(board, key, pair, escapeText, through = 0) {
  if (board.rows.length < 2) return '<p>A comparação fica disponível quando o placar tiver duas pessoas ou equipes.</p>';
  const picks = pair.map(id => board.rows.find(row => row.id === id));
  const [left, right] = picks.map(row => salaScoreRoundParts(board, row));
  const rounds = [...new Set([...left.keys(), ...right.keys()])].sort((a, b) => a - b);
  const sum = entries => entries?.reduce((total, part) => total + part.delta, 0) ?? 0;
  const controls = picks.map((pick, index) => `<div><label for="sala-score-pick-${index}">${index === 0 ? 'Primeira seleção' : 'Segunda seleção'}</label>
    <select id="sala-score-pick-${index}" data-score-pick="${index}">${board.rows.map(row =>
      `<option value="${escapeText(row.id)}"${row.id === pick.id ? ' selected' : ''}${row.id === picks[1 - index].id ? ' disabled' : ''}>${escapeText(row.name)}</option>`).join('')}</select></div>`).join('');
  return `<div class="sala-score-picks">${controls}</div>
    ${salaScoreChart(salaScoreTimeline(board, picks, [left, right], through), picks, [left, right], key, escapeText)}
    ${rounds.length ? `<div class="sala-comparison-scroll" role="region" aria-label="Comparação por rodada" tabindex="0"><table class="sala-comparison-table">
      <caption>Variação em ${escapeText(board.unit)} por categoria</caption>
      <thead><tr><th scope="col">${salaScoreStage(key)}</th><th scope="col">Categoria</th>
        ${picks.map(row => `<th scope="col">${escapeText(row.name)}<small>Saldo atual · ${row.score}</small></th>`).join('')}</tr></thead>
      ${rounds.map(round => {
        const a = left.get(round) ?? new Map();
        const b = right.get(round) ?? new Map();
        const kinds = [...new Set([...a.keys(), ...b.keys()])];
        return `<tbody>${kinds.map((kind, index) => `<tr>${index === 0 ? `<th scope="rowgroup" rowspan="${kinds.length + 1}">${round}</th>` : ''}
          <th scope="row">${escapeText(kind)}</th><td>${salaScoreSigned(sum(a.get(kind)))}</td><td>${salaScoreSigned(sum(b.get(kind)))}</td></tr>`).join('')}
          <tr class="sala-comparison-total"><th scope="row">Total</th><td>${salaScoreSigned(sum([...a.values()].flat()))}</td>
          <td>${salaScoreSigned(sum([...b.values()].flat()))}</td></tr></tbody>`;
      }).join('')}
    </table></div>` : '<p>As alterações das duas seleções aparecem aqui conforme a partida avança.</p>'}`;
}

function salaScoreboardBody(board, key, tab, escapeText, selected, pair, through) {
  if (tab === 'comparar') return salaScoreComparison(board, key, pair, escapeText, through);
  if (tab === 'regras') return `<ul class="sala-hud-rules">${(salaScoringRules[key] ?? []).map(rule =>
    `<li>${escapeText(rule)}</li>`).join('')}</ul>`;
  if (tab === 'historico') {
    const row = board.rows.find(item => item.id === selected);
    if (row) return salaScoreDetail(board, key, row, escapeText);
    if (!board.history.length) return '<p>Nenhuma alteração registrada nesta partida.</p>';
    const stage = salaScoreStage(key);
    return `<ol class="sala-hud-history">${[...board.history].reverse().map(event => `<li>
      <strong>${key === 'arquivo-de-alibis' ? '' : stage + ' ' + event.round + ' · '}${escapeText(event.label ?? salaScoreEvents[event.action] ?? 'Atualização da partida')}</strong>
      ${event.status ? `<p>${escapeText(event.status)}</p>` : ''}
      ${event.changes.length ? `<ul>${event.changes.map(({ name, delta, score }) =>
        `<li>${escapeText(name)} · <strong>${delta > 0 ? '+' : ''}${delta}</strong>${Number.isFinite(score) ? ` · saldo de ${score}` : ''}</li>`).join('')}</ul>` : ''}
    </li>`).join('')}</ol>`;
  }
  if (!board.rows.length) return '<p>O placar começa quando a partida inicia.</p>';
  const rows = board.ranked ? [...board.rows].sort((a, b) => b.score - a.score) : board.rows;
  let position = 0;
  return `<ol class="sala-hud-standings">${rows.map((row, index) => {
    if (!index || row.score !== rows[index - 1].score) position = index + 1;
    const gap = rows[0].score - row.score;
    return `<li>
      ${board.ranked ? `<span class="sala-hud-position" aria-label="${position}º lugar">${position}º</span>` : ''}
      <div>${salaScoreName(row.id, row.name, escapeText)}${row.members?.length ? `<small>${row.members.map(escapeText).join(' · ')}</small>` : ''}
        ${board.ranked && gap > 0 ? `<small>Diferença para a liderança · ${gap}</small>` : ''}</div>
      ${salaScoreMarkup('hud-' + escapeText(row.id), row.score, board.unit)}
    </li>`;
  }).join('')}</ol>`;
}

let salaScoreboardPanel;
function salaRenderScoreboard(game, snapshot, escapeText) {
  const key = snapshot.game;
  const board = key === 'noite-de-jogos' ? salaNightScoreboard(snapshot) : snapshot.scoreboard;
  if (!board || !salaScoringRules[key]) {
    if (salaScoreboardPanel) salaScoreboardPanel.panel.hidden = true;
    return;
  }
  if (!salaScoreboardPanel) {
    const panel = document.createElement('details');
    panel.className = 'sala-hud';
    panel.innerHTML = `<summary><strong>Placar da partida</strong><span data-hud-summary></span></summary>
      <div class="sala-hud-tabs" role="group" aria-label="Informações do placar">
        <button type="button" data-hud-tab="placar">Placar</button>
        <button type="button" data-hud-tab="regras">Como pontua</button>
        <button type="button" data-hud-tab="historico">Histórico</button>
        <button type="button" data-hud-tab="comparar">Comparar</button>
      </div><div class="sala-hud-body" data-hud-body></div>`;
    const controller = { panel, tab: 'placar', key: '', stamp: '', selected: null, pair: [] };
    const openPlayer = event => {
      const button = event.target.closest('[data-hud-player]');
      if (!button) return;
      controller.panel.open = true;
      controller.selected = button.dataset.hudPlayer;
      controller.tab = 'historico';
      controller.paint();
      controller.panel.querySelector('[data-score-detail-title]')?.focus();
    };
    panel.addEventListener('click', event => {
      openPlayer(event);
      const button = event.target.closest('[data-hud-tab]');
      if (!button) return;
      controller.selected = null;
      controller.tab = button.dataset.hudTab;
      controller.paint();
    });
    panel.addEventListener('change', event => {
      const pick = event.target;
      if (pick.dataset.scorePick === undefined) return;
      const index = Number(pick.dataset.scorePick);
      if (pick.value === controller.pair[1 - index]) return;
      controller.pair[index] = pick.value;
      controller.paint();
    });
    game.addEventListener('click', openPlayer);
    game.addEventListener('click', event => {
      if (!event.target.closest('[data-review-match]')) return;
      panel.open = true;
      const history = panel.querySelector('[data-hud-tab="historico"]');
      history.click();
      history.focus();
      panel.scrollIntoView({ block: 'start' });
    });
    salaScoreboardPanel = controller;
    game.before(panel);
  }
  const hud = salaScoreboardPanel;
  hud.panel.hidden = false;
  const scope = snapshot.code + '/' + key + '/' + (snapshot.night?.index ?? '');
  const before = scope === hud.key && snapshot.phase !== 'lobby' ? hud.board : null;
  if (scope !== hud.key || (snapshot.phase === 'lobby' && hud.phase !== 'lobby')) {
    hud.selected = null;
    hud.tab = 'placar';
    hud.pair = [];
    hud.panel.open = false;
  }
  hud.phase = snapshot.phase;
  const allowed = board.rows.map(row => row.id);
  hud.pair = hud.pair.filter(id => allowed.includes(id));
  for (const id of allowed) if (hud.pair.length < 2 && !hud.pair.includes(id)) hud.pair.push(id);
  hud.key = scope;
  hud.board = board;
  hud.paint = () => {
    const { panel, tab } = hud;
    const through = key === 'noite-de-jogos' ? snapshot.night.results.length : snapshot.city?.day ?? snapshot.number ?? 0;
    const stamp = JSON.stringify([scope, tab, hud.selected, hud.pair, board, through]);
    if (hud.stamp === stamp) return;
    hud.stamp = stamp;
    for (const button of panel.querySelectorAll('[data-hud-tab]')) button.setAttribute('aria-pressed', button.dataset.hudTab === tab);
    const leader = board.rows.reduce((best, row) => !best || row.score > best.score ? row : best, null);
    const tied = board.ranked && leader && board.rows.filter(row => row.score === leader.score).length > 1;
    panel.querySelector('[data-hud-summary]').textContent = board.status || (leader
      ? board.ranked ? `${tied ? 'Empate na liderança' : leader.name} · ${leader.score} ${board.unit}`
        : board.rows.length === 1 ? `${leader.score} ${board.unit}` : '' : 'Regras de pontuação');
    const focused = document.activeElement?.dataset.scorePick;
    const remembered = panel.querySelector('#sala-chart-round');
    const chartRound = remembered?.selectedIndex === remembered?.options.length - 1 ? null : remembered?.value;
    const chartFocused = document.activeElement === remembered;
    hud.unmountChart?.();
    panel.querySelector('[data-hud-body]').innerHTML = salaScoreboardBody(board, key, tab, escapeText, hud.selected, hud.pair, through);
    const chartPicker = panel.querySelector('#sala-chart-round');
    if (chartRound != null && chartPicker?.options[Number(chartRound)]) chartPicker.value = chartRound;
    hud.unmountChart = salaMountScoreChart(panel);
    if (chartFocused) chartPicker?.focus({ preventScroll: true });
    if (focused !== undefined) panel.querySelector('#sala-score-pick-' + focused)?.focus({ preventScroll: true });
  };
  hud.paint();
  if (hud.tab !== 'placar' || !before) return;
  const previous = new Map(before.rows.map(row => ['hud-' + row.id, row.score]));
  for (const node of hud.panel.querySelectorAll('[data-sala-score]')) {
    const old = previous.get(node.dataset.salaScore);
    const delta = Number(node.dataset.scoreValue) - old;
    if (!Number.isFinite(delta) || !delta) continue;
    node.dataset.scoreDelta = delta > 0 ? '+' + delta : String(delta);
    node.classList.add('sala-score-changed');
  }
}

const salaDepthGames = new Set(['corrida-das-pistas', 'linha-do-tempo', 'expedicao-ao-arquivo', 'atlas-dos-vinculos']);
function salaSetupDepth(key) {
  if (!salaDepthGames.has(key)) return;
  const nav = document.querySelector('.site-nav');
  if (!nav) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'text-button sala-depth-toggle';
  button.textContent = 'Tabuleiro 3D';
  let enabled = true;
  try { enabled = localStorage.getItem('sala:board-depth') !== 'off'; } catch { /* Optional preference. */ }
  const apply = () => {
    document.body.dataset.salaDepth = enabled ? 'on' : 'off';
    button.setAttribute('aria-pressed', enabled);
  };
  apply();
  button.addEventListener('click', () => {
    enabled = !enabled;
    apply();
    try { localStorage.setItem('sala:board-depth', enabled ? 'on' : 'off'); } catch { /* Optional preference. */ }
  });
  nav.insertBefore(button, document.getElementById('rules-button'));
}

function salaRoomToken(code) {
  const key = 'nota-secreta:' + code;
  try {
    const token = localStorage.getItem(key);
    if (token) return token;
  } catch { /* Storage may be disabled. */ }
  try { return sessionStorage.getItem(key); } catch { return null; }
}

function salaRememberRoom(session, snapshot) {
  const key = 'nota-secreta:' + session.code;
  try { sessionStorage.setItem(key, session.token); } catch { /* Storage may be disabled. */ }
  try {
    localStorage.setItem(key, session.token);
    if (!snapshot.practice) {
      const game = snapshot.night ? 'noite-de-jogos' : snapshot.game;
      localStorage.setItem('sala:resume-room', JSON.stringify({ code: session.code, game }));
    }
  } catch { /* Keep playing if the browser blocks storage. */ }
}

function salaForgetRoom({ code, token }) {
  const key = 'nota-secreta:' + code;
  for (const name of ['localStorage', 'sessionStorage']) {
    try {
      const storage = window[name];
      if (storage.getItem(key) === token) storage.removeItem(key);
    } catch { /* Storage may be disabled. */ }
  }
}

function salaResumeUrl() {
  try {
    const { code, game } = JSON.parse(localStorage.getItem('sala:resume-room'));
    if (/^[A-Z0-9]{6}$/.test(code) && /^[a-z0-9-]+$/.test(game) && salaRoomToken(code)) {
      return '/' + game + '?sala=' + code;
    }
  } catch { /* Nothing to resume. */ }
  return null;
}

function salaTurnSignal(state) {
  const { game, phase, round = {}, me, players } = state;
  if (state.openingAt > matchClockNow()) return;
  if (state.night?.ready) return ['Etapa concluída. ' + (state.host === me ? 'Você pode iniciar o próximo jogo.' : 'Aguarde o próximo jogo.'), state.host === me];
  if (['lobby', 'result', 'finished'].includes(phase) || state.practice?.done) return;
  const timed = state.atlas ?? state.city ?? state.ops ?? state.archive;
  if (timed?.pausedAt !== undefined || timed?.resumeAt > matchClockNow()) return;
  const ownTurn = message => [message, true, undefined, 'sua-vez'];
  const voting = (message, audible = true) => [message, audible, undefined, 'votacao-aberta'];
  const turn = (id, instruction) => {
    if (id === me) return ownTurn('Sua vez. ' + instruction);
    const player = players.find(member => member.id === id);
    if (player) return [`Vez de ${player.name}.`, false];
  };
  const team = state.teams?.[round.team];
  switch (phase) {
    case 'eight-play': {
      const actor = state.eight.effect?.owner ?? state.eight.turn;
      return turn(state.eight.seats[actor].id, state.eight.effect ? 'Resolva a decisão da carta.' : 'Compre uma carta ou pare.');
    }
    case 'atlas-play': return turn(state.atlas.active, 'Explore o arquipélago.');
    case 'archive-turn': return turn(state.archive.turn, 'Explore o arquivo.');
    case 'feira-active': return turn(state.feira.turn, 'Escolha sua próxima ação na feira.');
    case 'timeline-place': return turn(round.turn, 'Posicione a carta na linha do tempo.');
    case 'identity':
      return round.guesser === me ? ownTurn('Sua vez de adivinhar quem você é.') : ['Nova carta. Ajude quem está adivinhando com uma dica.', true];
    case 'note-questions': return round.holder ? turn(round.asker, 'Faça a segunda pergunta.') : ['Envie uma pergunta para outro jogador.', !round.ownQuestion];
    case 'clues':
      if (game === 'nota-secreta') {
        if (round.holder) return turn(round.holder, 'Responda às duas perguntas sem revelar a nota.');
        if (round.twoQuestions) return ['Responda às duas perguntas da rodada.', !round.clues.some(clue => clue.id === me)];
        return round.guesser === me ? ['Aguarde as pistas para dar seu palpite.', false] : ['Envie uma pista para esta rodada.', !round.clues.some(clue => clue.id === me)];
      }
      return [game === 'respostas-sem-perguntas' ? 'Escreva uma pergunta para a resposta da rodada.' : 'Escreva seu blefe para esta rodada.', true];
    case 'guess':
      if (round.holder) return round.holder === me || round.ownGuess !== undefined
        ? ['Aguarde os palpites da sala.', false] : ownTurn('Leia as respostas e confirme seu palpite.');
      return turn(round.guesser, 'Leia as pistas e dê seu palpite.');
    case 'vote': return voting('Votação aberta. Escolha uma opção.', round.ownVote === undefined);
    case 'word-live': return round.winners?.includes(me) ? ['Você acertou! Aguarde os demais.', false] : round.giver === me ? ownTurn('Sua vez de dar pistas.') : ['Rodada aberta. Tente adivinhar a palavra.', true];
    case 'duel-bid': return turn(round.turn, 'Escolha seu lance.');
    case 'duel-list': {
      const bidder = round.bids.at(-1)?.player;
      return round.preparing ? (bidder === me ? ['Prepare-se para listar os itens.', true, 'preparação'] : ['Aguarde o início da lista.', false, 'preparação'])
        : turn(bidder, 'Comece a listar os itens.');
    }
    case 'duel-vote': return voting('Votação aberta. Confira os itens da lista.', round.bids.at(-1)?.player !== me && !round.ownVote);
    case 'spy-clues': return [`Dica ${round.wave} de ${round.waveCount}. Envie uma palavra.`, !round.clues.some(clue => clue.id === me), round.wave];
    case 'spy-vote': return voting('Votação aberta. Escolha um suspeito.', !round.ownVote);
    case 'spy-guess': return ['Etapa do palpite final.', true];
    case 'limit-guess': return ['Nova pergunta. Envie sua estimativa.', true];
    case 'top5-poll': return round.plays ? ['Aguarde a votação para abrir o painel.', false] : voting('Votação aberta. Escolha as respostas do painel.', !round.ownVote);
    case 'top5-play':
      return round.plays ? ownTurn('Vez da sua dupla. Tente uma resposta do painel.') :
        [team ? `Vez da dupla de ${team.members.map(id => players.find(player => player.id === id)?.name).join(' e ')}.` : 'A vez é da outra dupla.', false];
    case 'truth-prepare': return turn(round.presenter, 'Prepare suas três afirmações.');
    case 'truth-interview': return [round.presenter === me ? 'Interrogatório aberto. Responda às perguntas.' : 'Interrogatório aberto. Faça suas perguntas.', true];
    case 'truth-vote': return round.presenter === me ? ['Aguarde o resultado da votação.', false] : voting('Votação aberta. Escolha a afirmação verdadeira.', !round.ownVote);
    case 'race-clue': return [`Pista ${round.stage} revelada. Você pode arriscar ou esperar.`, !round.attempt && !round.replied, round.stage];
    case 'intruder-vote': return voting('Nova carta. Escolha a opção intrusa.', round.ownGuess === undefined);
    case 'intruder-bonus':
      return round.ownGuess === round.odd ? ['Bônus aberto. Identifique a regra do grupo.', round.ownExplanation === undefined] : ['O bônus começou. Aguarde o resultado.', false];
    case 'city-night': {
      // A chamada é pública. O texto e o som nunca dependem do papel privado do espectador.
      const calls = { opening: 'A cidade dorme.', mafia: 'Chamada da máfia.', doctor: 'Chamada do médico.',
        detective: 'Chamada do detetive.', witch: 'Chamada da bruxa.', cupid: 'Chamada do Cupido.' };
      return [calls[state.city.nightRole] ?? 'Fase da noite.', true];
    }
    case 'city-discuss': return ['A cidade acordou. A discussão está aberta.', true];
    case 'city-vote': return voting('A votação da cidade está aberta.', state.city.alive.includes(me) && !state.city.chosen);
    case 'distort-turn':
      return [state.number % 2 === 0 ? 'Sua vez de desenhar.' : 'Sua vez de escrever.', !state.distort.submitted, undefined, 'sua-vez'];
    case 'ops-active':
      return state.ops.operator === me ? ownTurn('Sua vez de operar o painel.') : ['Nova etapa. Confira suas pistas privadas.', true];
    case 'alibi-active': return ['A investigação começou. Confira o caso da sua equipe.', true];
  }
}

let salaTurnNotice;
let salaResumeTick;
let salaTurnSpeechSnapshot;
function salaSetupTurnNotice(game) {
  const nav = document.querySelector('.site-nav');
  if (!nav) return;
  const countdownCue = 'contagem-retomada';
  const cues = ['sua-vez', 'votacao-aberta', countdownCue];
  let mode = 'tone';
  let audio, output;
  let level = 100;
  let key;
  let speech;
  let version = 0;
  let countdownSpeech;
  let countdownKey;
  let lastSecond;
  let countdownVersion = 0;
  const buffers = new Map();
  try {
    const value = Number.parseInt(localStorage.getItem('sala:turn-volume'), 10);
    if (value >= 0 && value <= 100) level = value;
    const saved = localStorage.getItem('sala:turn-sound');
    mode = saved === 'voice' ? 'voice' : saved === 'off' || saved === 'mute' ? 'mute' : 'tone';
  } catch { /* Optional preference. */ }
  const loadCue = cue => {
    if (!buffers.has(cue)) buffers.set(cue, fetch('/midia/sala/locucao/' + cue + '.mp3').then(response => {
      if (!response.ok) throw new Error('Aviso de voz indisponível.');
      return response.arrayBuffer();
    }).then(data => audio.decodeAudioData(data)).catch(error => {
      buffers.delete(cue);
      throw error;
    }));
    return buffers.get(cue);
  };
  const stopSpeech = () => {
    version++;
    speech?.stop();
    speech = undefined;
  };
  const stopCountdown = () => {
    countdownVersion++;
    countdownSpeech?.stop();
    countdownSpeech = undefined;
  };
  const playTone = () => {
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    const start = audio.currentTime;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(660, start);
    oscillator.frequency.setValueAtTime(880, start + .065);
    envelope.gain.setValueAtTime(.001, start);
    envelope.gain.exponentialRampToValueAtTime(.075, start + .016);
    envelope.gain.exponentialRampToValueAtTime(.001, start + .16);
    oscillator.connect(envelope).connect(output);
    oscillator.start(start);
    oscillator.stop(start + .17);
  };
  const unlock = () => {
    if (mode === 'mute') return;
    const Context = window.AudioContext ?? window.webkitAudioContext;
    if (!Context) return;
    try {
      audio ??= new Context();
      if (!output) {
        output = audio.createGain();
        output.gain.value = level / 100;
        output.connect(audio.destination);
      }
      if (audio.state !== 'running') audio.resume().catch(() => {});
      if (mode === 'voice') for (const cue of cues) loadCue(cue).catch(() => {});
    } catch { /* Keep the written notification available. */ }
  };
  window.addEventListener('pointerup', unlock, { passive: true });
  window.addEventListener('keydown', unlock);

  const label = document.createElement('label');
  label.className = 'sala-turn-toggle';
  label.textContent = 'Som de turno';
  const select = document.createElement('select');
  for (const [value, title] of [['voice', 'Voz'], ['tone', 'Toque'], ['mute', 'Mudo']]) {
    select.add(new Option(title, value));
  }
  select.value = mode;
  select.addEventListener('change', () => {
    stopSpeech();
    stopCountdown();
    mode = select.value;
    syncPreview();
    unlock();
    try { localStorage.setItem('sala:turn-sound', mode); } catch { /* Optional preference. */ }
  });
  label.append(select);
  nav.insertBefore(label, document.getElementById('rules-button'));

  const test = document.createElement('div');
  test.className = 'turn-preview';
  test.innerHTML = '<label for="turn-volume">Volume dos avisos <span></span></label>' +
    '<input type="range" id="turn-volume" min="0" max="100" step="5">' +
    '<button type="button">Testar aviso</button><small role="status"></small>';
  const range = test.querySelector('input');
  const preview = test.querySelector('button');
  const feedback = test.querySelector('small');
  function syncPreview() {
    test.querySelector('span').textContent = level + '%';
    range.setAttribute('aria-valuetext', level + '%');
    range.disabled = mode === 'mute';
    preview.disabled = mode === 'mute' || !level;
    feedback.textContent = preview.disabled ? 'Só os avisos na tela estão ativos. A locução é independente.' : '';
  }
  range.value = level;
  range.oninput = () => {
    level = Number(range.value);
    if (output) output.gain.setTargetAtTime(level / 100, audio.currentTime, .015);
    syncPreview();
    try { localStorage.setItem('sala:turn-volume', String(level)); } catch {}
  };
  preview.onclick = async () => {
    stopSpeech();
    const request = version;
    unlock();
    try {
      if (!audio || !output) throw Error();
      if (audio.state !== 'running') await audio.resume();
      if (mode === 'tone' && request === version) {
        playTone();
        feedback.textContent = 'Teste de toque';
      } else if (mode === 'voice') {
        const buffer = await loadCue('sua-vez');
        if (request !== version || !test.closest('details')?.open) return;
        const source = audio.createBufferSource();
        source.buffer = buffer;
        const gain = audio.createGain();
        gain.gain.value = .75;
        source.connect(gain).connect(output);
        speech = source;
        source.onended = () => { if (speech === source) speech = undefined; };
        source.start();
        feedback.textContent = 'Teste de voz · É a sua vez';
      }
    } catch {
      feedback.textContent = 'Som indisponível. Os avisos na tela continuam ativos.';
    }
  };
  syncPreview();
  label.after(test);

  const status = document.createElement('p');
  status.className = 'sala-turn-notice';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-atomic', 'true');
  status.hidden = true;
  game.before(status);

  salaResumeTick = (state, resumeAt, second) => {
    const nextKey = [state.code, state.game, state.night?.revision, resumeAt].join('/');
    if (countdownKey !== nextKey) {
      countdownKey = nextKey;
      lastSecond = 6;
    }
    if (second < 1 || second >= lastSecond) return;
    lastSecond = second;
    stopCountdown();
    if (mode === 'mute' || audio?.state !== 'running' || document.getElementById('rules')?.open) return;
    if (mode === 'tone') {
      playTone();
      return;
    }
    const request = countdownVersion;
    loadCue(countdownCue).then(buffer => {
      if (request !== countdownVersion || audio.state !== 'running' || document.getElementById('rules')?.open ||
          Math.ceil((resumeAt - matchClockNow()) / 1000) !== second) return;
      const source = audio.createBufferSource();
      const volume = audio.createGain();
      volume.gain.value = .75;
      source.buffer = buffer;
      source.connect(volume).connect(output);
      source.onended = () => { if (countdownSpeech === source) countdownSpeech = undefined; };
      countdownSpeech = source;
      source.start(0, 5 - second, .94);
    }).catch(() => {});
  };

  salaTurnNotice = state => {
    const timed = state && (state.atlas ?? state.city ?? state.ops ?? state.archive);
    if (!((state?.openingAt ?? timed?.resumeAt) > matchClockNow()) && countdownKey !== undefined) {
      stopCountdown();
      countdownKey = undefined;
    }
    const signal = state && salaTurnSignal(state);
    status.hidden = !signal;
    if (!signal) {
      stopSpeech();
      if (!state || state.phase === 'lobby') key = undefined;
      return;
    }
    const [message, audible, subphase, cue] = signal;
    const nextKey = [state.code, state.game, state.night?.revision, state.number, state.phase, message, subphase].join('/');
    if (nextKey === key) return;
    key = nextKey;
    stopSpeech();
    status.textContent = message;
    status.dataset.actionable = String(audible);
    status.animate([{ opacity: .55 }, { opacity: 1 }], {
      duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200,
    });
    if (!audible || mode === 'mute' || audio?.state !== 'running' || document.getElementById('rules')?.open) return;
    if (mode === 'voice') {
      if (!cue) return;
      salaTurnSpeechSnapshot = state;
      const request = version;
      loadCue(cue).then(buffer => {
        if (request !== version || audio.state !== 'running' || document.getElementById('rules')?.open) return;
        const source = audio.createBufferSource();
        const volume = audio.createGain();
        volume.gain.value = .75;
        source.buffer = buffer;
        source.connect(volume).connect(output);
        source.onended = () => { if (speech === source) speech = undefined; };
        speech = source;
        source.start();
      }).catch(() => {});
      return;
    }

    playTone();
  };
}
