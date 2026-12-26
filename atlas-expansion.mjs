export const atlasExpansionSites = [
  [5,0,'Serra das Garças','rota','Mata'], [6,0,'Mata dos Sinos','covil','Mata'],
  [5,1,'Feira da Ferrugem','abrigo','Forja'], [6,1,'Trouxa de Brasa','covil','Forja'],
  [5,2,'Oficina do Horizonte','rota','Forja'], [6,2,'Oásis de Sílica','jazida','Forja'],
  [5,3,'Olho da Aurora','santuário','Éter'], [6,3,'Ninho do Eclipse','covil','Éter'],
  [0,4,'Cais da Lua','abrigo','Maré'], [1,4,'Recife da Lua','covil','Maré'],
  [2,4,'Fonte dos Veios','jazida','Éter'], [3,4,'Portal da Vigília','rota','Éter'],
  [4,4,'Mirante dos Astros','rota','Éter'], [5,4,'Caverna Prismática','jazida','Éter'],
  [6,4,'Passagem do Astro','rota','Éter'], [0,5,'Vila da Restinga','rota','Maré'],
  [1,5,'Jardim Submerso','santuário','Maré'], [2,5,'Cais das Andorinhas','abrigo','Maré'],
  [3,5,'Campina das Lanternas','rota','Mata'], [4,5,'Raiz da Encosta','covil','Mata'],
  [5,5,'Ponte do Quartzo','rota','Éter'], [6,5,'Torre das Nuvens','abrigo','Éter'],
].map(([column,row,name,kind,region], index) => ({ id: 20 + index, column,row,name,kind,region }));

export const atlasExpansionLinks = [
  [4,20],[20,21],[20,22],[21,23],[9,22],[22,23],[22,24],[24,25],[23,25],[14,24],
  [24,26],[26,27],[25,27],[19,26],[15,28],[16,29],[17,30],[18,31],[19,32],[26,33],[27,34],
  [28,29],[29,30],[30,31],[31,32],[32,33],[33,34],[28,35],[35,36],[29,36],[36,37],[37,38],
  [31,38],[38,39],[32,39],[39,40],[33,40],[40,41],[34,41],
];

export const atlasGearCatalog = [
  ['Botas de Trilha',3,[3,0,0,0],'wild-path','+1 passo em um local fora de porto ou abrigo.','⌁'],
  ['Bússola de Bronze',4,[2,1,0,0],'first-visit','+1 pesquisa ao jogar num local que você visitou pela primeira vez neste turno.','✥'],
  ['Estandarte de Desafio',4,[0,0,3,0],'duelist','+1 guarda se um rival estiver na mesma casa.','⚑'],
  ['Lente de Âmbar',3,[0,2,0,0],'prospector','+1 pesquisa numa jazida.','◆'],
  ['Capa da Restinga',4,[1,0,0,2],'carrier','+1 guarda se estiver carregando pontos.','◈'],
  ['Caderno de Marés',4,[0,2,0,0],'tide','Compre uma carta se estiver na Maré.','≋'],
  ['Kit de Primeiros Socorros',4,[0,1,0,0],'heal','Recupere 2 de vida.','✚'],
  ['Mochila de Cordas',5,[2,0,0,1],'loaded','+1 passo se estiver carregando pontos.','⧉'],
  ['Batedor Mecânico',5,[0,0,2,0],'draw','Compre uma carta.','⚙'],
  ['Farol de Bolso',4,[1,1,0,0],'beacon','+2 guarda se tiver 4 de vida ou menos.','✦'],
  ['Medalhão de Brasa',5,[0,0,3,0],'shrine','+1 força num santuário ou covil.','☀'],
  ['Mapa das Estrelas',6,[2,1,0,0],'astral','+1 pesquisa no Éter e +1 guarda se você já conquistou um selo.','✧'],
  ['Manto do Refúgio',5,[0,0,0,3],'shelter','Recupere 1 de vida em porto ou abrigo.','⌂'],
  ['Sino de Partida',3,[1,1,0,0],'opening','+1 passo se for a primeira carta que você jogou neste turno.','◬'],
];
