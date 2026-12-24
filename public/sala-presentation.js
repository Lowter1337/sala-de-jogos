const salaGuides = {
  'nota-secreta': ['Nota Secreta', ['Uma pessoa adivinha. As outras veem a nota e escrevem uma pista que combine com ela.', 'O adivinhador lê as pistas e escolhe uma nota de zero a dez.', 'Quanto mais perto o palpite, mais pontos.'], 'Se o tema for comida de festa, “coxinha quentinha” é nota seis ou dez?'],
  'resposta-falsa': ['Resposta Falsa', ['Leia a pergunta e invente uma resposta que pareça verdadeira.', 'Vote na opção que acha certa.', 'Ganhe pontos por acertar ou por fazer alguém cair no seu blefe.'], 'Uma resposta sobre o futebol de várzea pode soar convincente até para quem acompanha o campeonato.'],
  'quem-sou-eu': ['Quem Sou Eu?', ['As outras pessoas veem sua carta. Faça perguntas para descobrir sua identidade.', 'Peça dicas e tente adivinhar. O jogo aceita alguns apelidos e pequenos erros de digitação.', 'A imagem da carta aparece para você na revelação.'], '“Sou de um desenho que passava de manhã?” é uma boa primeira pergunta.'],
  'palavra-proibida': ['Palavra Proibida', ['Quem dá pistas vê a palavra secreta e cinco palavras proibidas.', 'Ajude a turma a adivinhar sem usar nenhuma das cinco. Se o jogo bloquear uma pista, tente outra.', 'A rodada termina quando houver acerto, quando o tempo acabar ou quando você passar.'], 'Tente explicar “festa junina” sem depender de bandeirinha, fogueira ou quadrilha.'],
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
  if (!salaMatchNarration || next.game === 'cidade-dorme' || !previous || previous.code !== next.code || document.getElementById('rules')?.open) return;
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
  const rows = new Map(state.players.map(player => ['player-' + player.id, player.score]));
  const teams = state.atlas?.teams?.length ? state.atlas.teams : state.archive?.teams ?? state.teams ?? state.groupScores;
  for (const [index, team] of (teams ?? []).entries()) rows.set('team-' + index, team.documents ?? team.score);
  return rows;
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
