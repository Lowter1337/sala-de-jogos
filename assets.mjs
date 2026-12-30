import {art as forestArt} from './public/sete/feira.mjs';
import { seteFiles } from './sete-files.mjs';
import { artworkAssets } from './artwork.mjs';
import { atlasCards } from './atlas.mjs';

const salaCardGames = ['nota-secreta', 'resposta-falsa', 'quem-sou-eu', 'palavra-proibida', 'respostas-sem-perguntas',
  'duvido', 'impostor', 'jogo-do-limite', 'top-5', 'leilao-de-conhecimento', 'quem-mente-melhor', 'corrida-das-pistas',
  'linha-do-tempo', 'o-intruso', 'expedicao-ao-arquivo', 'cidade-dorme'];

const oitoNaipesCards = ['pendulo', 'osso', 'sangue', 'cova', 'cadeado', 'faca', 'dente', 'olho'].flatMap(suit =>
  ['a', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'j', 'q', 'k'].map(rank => suit + '-' + rank));

export const assets = [
  ['/friends.js','friends.js','text/javascript'],
  ['/friends.css','friends.css','text/css'],
  ['/dado.svg','dado.svg','image/svg+xml'],
  ['/convite-qr.js','convite-qr.js','text/javascript'],
  ["/lounge.js","lounge.js","text/javascript"],
  ["/lounge.css","lounge.css","text/css"],
  ["/clube.css","clube.css","text/css"],
  ...[
    "mesa-arquivo-de-alibis.webp",
    "mesa-desenha-e-distorce.webp",
    "mesa-expedicao-ao-arquivo.webp",
    "mesa-feira-da-madrugada.webp",
    "mesa-impostor.webp",
    "mesa-mesa-dos-oito-naipes.webp",
    "mesa-noite-de-jogos.webp",
    "mesa-nota-secreta.webp",
    "mesa-operacao-gambiarra.webp",
    "mesa-palavra-proibida.webp",
    "mesa-quem-sou-eu.webp",
    "mesa-resposta-falsa.webp",
    "mesa-duvido.webp",
    "mesa-respostas-sem-perguntas.webp",
    "mesa-jogo-do-limite.webp",
    "mesa-top-5.webp",
    "mesa-leilao-de-conhecimento.webp",
    "mesa-quem-mente-melhor.webp",
    "mesa-o-intruso.webp",
    "mesa-linha-do-tempo.webp",
    "mesa-corrida-das-pistas.webp",
    "mesa-cidade-dorme.webp",
    "mesa-sala.webp"
  ].flatMap(file => file === 'mesa-sala.webp' ? [file] : [file, 'mini-' + file])
    .map(file => ['/midia/jogos/'+file, 'midia/jogos/'+file, 'image/webp']),
  ['/sete-encantos','sete/index.html','text/html'],
  ...[...seteFiles,
    "tesouros.mjs","tesouro-B-01.webp","tesouro-B-02.webp","tesouro-B-04.webp","tesouro-B-05.webp","tesouro-B-06.webp","tesouro-B-08.webp","tesouro-J-01.webp","tesouro-J-05.webp","tesouro-J-06.webp","tesouro-J-07.webp","tesouro-J-09.webp","tesouro-J-12.webp","tesouro-RJ-01.webp","tesouro-RJ-02.webp","tesouro-RJ-03.webp","tesouro-RJ-04.webp","tesouro-RJ-05.webp","tesouro-RJ-06.webp","tesouro-RJ-07.webp","tesouro-RJ-08.webp","tesouro-RJ-09.webp",
    ...['rasga','boto','bumba','cuca','vitoria','sol','cristal','sombra'].map(id=>'mini-'+id+'.webp'),'local.mjs','bots.mjs','sete.mjs','duelo-sete.mjs','ofertas-sete.mjs','eventos-sete.mjs','progresso.mjs','promessas.mjs','lendas.mjs','finale.mjs','prestigio.mjs',...Array.from({length:30},(_,i)=>'missao-'+String(i+1).padStart(2,'0')+'.webp'),...Object.values(forestArt).map(id=>id+'.webp'),'feira.mjs','naia.mjs','c96.webp','c97.webp','cidade.webp','lago-lunar.webp','lago-noite.webp','sertao.webp','caatinga.js','bestiario.js','mapas.mjs','jogo.js','mesa.js','peoes.js','mata.js','arena.js','biomas.png','sons.js','musica.js','mata.mp3','duelo.mp3','estilo.css'].map(f=>['/sete/'+f,'sete/'+f,f.endsWith('.png')?'image/png':f.endsWith('.mp3')?'audio/mpeg':f.endsWith('.webp')?'image/webp':f.endsWith('.css')?'text/css':f.endsWith('.txt')?'text/plain':'text/javascript']),
  ['/mesa-dos-oito-naipes', 'oito-naipes-duelo.html', 'text/html'],
  ['/mesa-dos-oito-naipes-previa', 'oito-naipes.html', 'text/html'],
  ['/oito-naipes-ui.js', 'oito-naipes-ui.js', 'text/javascript'],
  ['/oito-naipes.css', 'oito-naipes.css', 'text/css'],
  ['/oito-naipes.js', 'oito-naipes.js', 'text/javascript'],
  ...['verso','fundo-tabuleiro-taverna', ...oitoNaipesCards].map(card => {
    const file = 'midia/oito-naipes/' + card + '.webp';
    return ['/' + file, file, 'image/webp'];
  }),
  ['/arquivo-de-alibis', 'arquivo-de-alibis.html', 'text/html'],
  ['/alibis-ui.js', 'alibis-ui.js', 'text/javascript'],
  ['/alibis.css', 'alibis.css', 'text/css'],
  ['/feira-da-madrugada', 'feira-da-madrugada.html', 'text/html'],
  ['/feira-ui.js', 'feira-ui.js', 'text/javascript'],
  ['/feira.css', 'feira.css', 'text/css'],
  ['/operacao-gambiarra', 'operacao-gambiarra.html', 'text/html'],
  ['/gambiarra-ui.js', 'gambiarra-ui.js', 'text/javascript'],
  ['/gambiarra.css', 'gambiarra.css', 'text/css'],
  ['/noite-de-jogos', 'noite-de-jogos.html', 'text/html'],
  ['/desenha-e-distorce', 'desenha-e-distorce.html', 'text/html'],
  ['/distorcao-ui.js', 'distorcao-ui.js', 'text/javascript'],
  ['/distorcao.css', 'distorcao.css', 'text/css'],
  ['/sala-presentation.js', 'sala-presentation.js', 'text/javascript'],
  ['/sala-presentation.css', 'sala-presentation.css', 'text/css'],
  ...salaCardGames.map(key => {
    const file = 'midia/sala/cartas/' + key + '.jpg';
    return ['/' + file, file, 'image/jpeg'];
  }),
  ...salaCardGames.flatMap(key => {
    const path = 'midia/sala/tutoriais/' + key;
    return [['/' + path + '.mp4', path + '.mp4', 'video/mp4'], ['/' + path + '.jpg', path + '.jpg', 'image/jpeg']];
  }),
  ...[...salaCardGames, 'atlas-dos-vinculos'].map(key => {
    const file = 'midia/sala/guias/' + key + '.mp3';
    return ['/' + file, file, 'audio/mpeg'];
  }),
  ...['inicio', 'ponto', 'fim', 'sua-vez', 'votacao-aberta', 'contagem-retomada'].map(key => {
    const file = 'midia/sala/locucao/' + key + '.mp3';
    return ['/' + file, file, 'audio/mpeg'];
  }),
  ['/cidade-dorme', 'cidade-dorme.html', 'text/html'],
  ['/cidade.css', 'cidade.css', 'text/css'],
  ['/cidade-ui.js', 'cidade-ui.js', 'text/javascript'],
  ['/midia/jogos/capa-cidade-dorme.jpg', 'midia/jogos/capa-cidade-dorme.jpg', 'image/jpeg'],
  ['/midia/cidade/amanhecer.jpg', 'midia/cidade/amanhecer.jpg', 'image/jpeg'],
  ...['citizen', 'mafia', 'doctor', 'detective', 'witch', 'cupid', 'jester'].map(role => {
    const file = 'midia/cidade/papeis/' + role + '.jpg';
    return ['/' + file, file, 'image/jpeg'];
  }),
  ...['noite', 'mafia', 'medico', 'detetive', 'dia', 'votacao', 'cupido', 'bruxa', 'amanhecer'].map(cue => {
    const file = 'midia/cidade/narracao/' + cue + '.mp3';
    return ['/' + file, file, 'audio/mpeg'];
  }),
  ['/atlas-dos-vinculos', 'atlas.html', 'text/html'],
  ['/atlas.css', 'atlas.css', 'text/css'],
  ['/atlas-ui.js', 'atlas-ui.js', 'text/javascript'],
  ['/midia/atlas/tutorial/como-jogar.mp4', 'midia/atlas/tutorial/como-jogar.mp4', 'video/mp4'],
  ['/midia/atlas/tutorial/capa.jpg', 'midia/atlas/tutorial/capa.jpg', 'image/jpeg'],
  ['/midia/atlas/tutorial/mapa42.vtt', 'midia/atlas/tutorial/mapa42.vtt', 'text/vtt; charset=utf-8'],
  ['/midia/jogos/atlas-capa.png', 'midia/jogos/atlas-capa.png', 'image/png'],
  ...atlasCards.filter(card => !card.icon).map(({ id }) => {
    const file = 'midia/atlas/cartas/' + id + '.jpg';
    return ['/' + file, file, 'image/jpeg'];
  }),
  ...['raiz', 'mare', 'forja', 'eter', 'evolucao', 'duelo'].map(cue => {
    const file = 'midia/atlas/som/' + cue + '.wav';
    return ['/' + file, file, 'audio/wav'];
  }),
  ...['costa', 'mata', 'mare', 'forja', 'eter'].map(region => {
    const file = 'midia/atlas/musica/' + region + '.mp3';
    return ['/' + file, file, 'audio/mpeg'];
  }),
  ...['costa', 'mata', 'mare', 'forja', 'eter'].map(region => {
    const file = 'midia/atlas/regioes/' + region + '.jpg';
    return ['/' + file, file, 'image/jpeg'];
  }),
  ['/', 'catalogo.html', 'text/html'],
  ['/nota-secreta', 'index.html', 'text/html'],
  ['/resposta-falsa', 'resposta-falsa.html', 'text/html'],
  ['/quem-sou-eu', 'quem-sou-eu.html', 'text/html'],
  ['/palavra-proibida', 'palavra-proibida.html', 'text/html'],
  ['/respostas-sem-perguntas', 'respostas-sem-perguntas.html', 'text/html'],
  ['/duvido', 'duvido.html', 'text/html'],
  ['/impostor', 'impostor.html', 'text/html'],
  ['/quem-mente-melhor', 'quem-mente-melhor.html', 'text/html'],
  ['/expedicao-ao-arquivo', 'expedicao-ao-arquivo.html', 'text/html'],
  ['/o-intruso', 'o-intruso.html', 'text/html'],
  ['/linha-do-tempo', 'linha-do-tempo.html', 'text/html'],
  ['/corrida-das-pistas', 'corrida-das-pistas.html', 'text/html'],
  ['/jogo-do-limite', 'jogo-do-limite.html', 'text/html'],
  ['/top-5', 'top-5.html', 'text/html'],
  ['/leilao-de-conhecimento', 'leilao-de-conhecimento.html', 'text/html'],
  ['/creditos-imagens', 'creditos-imagens.html', 'text/html'],
  ...[...Array(51).keys()].filter(cue => cue !== 16).map(cue => ['/midia/sala/treino/' + cue + '.mp3', 'midia/sala/treino/' + cue + '.mp3', 'audio/mpeg']),
  ['/app.js', 'app.js', 'text/javascript'],
  ['/text-match.mjs', 'text-match.mjs', 'text/javascript'],
  ['/catalogo.js', 'catalogo.js', 'text/javascript'],
  ['/style.css', 'style.css', 'text/css'],
  ['/midia/noite-de-jogos.webp', 'midia/noite-de-jogos.webp', 'image/webp'],
  ['/midia/dado.gif', 'midia/dado.gif', 'image/gif'],
  ...artworkAssets,
];
