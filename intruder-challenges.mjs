import { intruderDeck } from './intruder-deck.mjs';

// Each fourth option shares the same subject as the group, but fails its specific rule.
const nearby = {
  'Pokémon': ['Pikachu', 'Pichu', 'Ralts', 'Shinx', 'Pansage', 'Espeon', 'Lugia', 'Relicanth'],
  'Futebol brasileiro': ['Ponte Preta', 'Botafogo-SP', 'Chapecoense', 'América-RN', 'Joinville', 'Sampaio Corrêa', 'Coritiba', 'Náutico'],
  'Futebol internacional': ['Brighton', 'Getafe', 'Juventus', 'Galatasaray', 'Chile', 'Países Baixos', 'Swansea City', 'Peñarol'],
  'Animes': ['Kakashi', 'Barba Negra', 'Lelouch', 'Rengoku', 'Mirio', 'Oikawa', 'Shinji Ikari', 'Damian Desmond'],
  'Desenhos clássicos': ['Johnny Bravo', 'Princesa Mais Grana', 'Kevin Levin', 'Katz', 'Eris', 'Terra', 'Red', 'Scooby-Doo'],
  'Basquete': ['Washington Wizards', 'Philadelphia 76ers', 'New Orleans Pelicans', 'Sacramento Kings', 'Portland Trail Blazers', 'Oklahoma City Thunder', 'Karl Malone', 'Iziane Castro'],
  'Séries': ['Gunther', 'Kim Wexler', 'Max Mayfield', 'David Wallace', 'Doug Judy', 'Greg Wuliger', 'Clausen', 'Hwang In-ho'],
  'Filmes': ['O Expresso Polar', 'A Vingança dos Sith', 'O Hobbit: Uma Jornada Inesperada', 'The Batman', 'O Espetacular Homem-Aranha', 'Lightyear', 'Como Treinar o Seu Dragão: A Lenda do Quebra-Ossos', 'Matrix Resurrections'],
  'ARK: Survival Evolved': ['Manticore', 'King Titan', 'Ice Wyvern', 'Jerboa', 'Aberration', 'Crystal Isles', 'Dimorphodon', 'Diplodocus'],
  'SMITE': ['Mercúrio', 'Cernunnos', 'Hades', 'Ra', 'Susano', 'Achilles', 'Odin', 'Nu Wa'],
  'Mitologia': ['Héstia', 'Pégaso', 'Nêmesis', 'Sleipnir', 'Fenrir', 'Valhalla', 'Hórus', 'Rá'],
  'Jogos de videogame': ['Kyo Kusanagi', 'Ryu', 'Niko Bellic', 'Crash Bandicoot', 'Pit', 'Tom Nook', 'Bokoblin', 'Ms. Pac-Man'],
  'Cultura geek e quadrinhos': ['Homem-Aranha', 'Magneto', 'Coringa', 'Capitão América', 'Sandman', 'Chico Bento', 'Mestre Splinter', 'Júlio César'],
};

const replacements = {
  'Futebol brasileiro': { 0: ['São clubes do município de São Paulo', 'Palmeiras', 'Corinthians', 'São Paulo'], },
  'Desenhos clássicos': { 4: ['Formam o trio protagonista de As Terríveis Aventuras de Billy e Mandy', 'Billy', 'Mandy', 'Puro Osso'], 5: ['Formam parte da equipe principal dos Jovens Titãs no desenho de 2003', 'Ravena', 'Estelar', 'Mutano'], 6: ['São personagens recorrentes da casa em A Mansão Foster', 'Mac', 'Bloo', 'Eduardo'] },
  'Animes': { 3: ['Formam o trio central de jovens caçadores em Demon Slayer', 'Tanjiro', 'Zenitsu', 'Inosuke'] },
  'Séries': {
    0: ['Fazem parte do grupo central de seis amigos de Friends', 'Rachel Green', 'Monica Geller', 'Chandler Bing'],
    1: ['São personagens centrais de Breaking Bad', 'Walter White', 'Jesse Pinkman', 'Skyler White'],
    4: ['São policiais da 99ª delegacia em Brooklyn Nine-Nine', 'Jake Peralta', 'Amy Santiago', 'Raymond Holt'],
    5: ['Moram na casa da família de Chris em Todo Mundo Odeia o Chris', 'Chris Rock', 'Julius', 'Rochelle'],
    6: ['Aparecem na primeira temporada de Dark', 'Jonas Kahnwald', 'Martha Nielsen', 'Ulrich Nielsen'],
  },
  'Filmes': { 5: ['São longas-metragens numerados da série principal Toy Story', 'Toy Story', 'Toy Story 2', 'Toy Story 3'] },
  'Mitologia': { 4: ['São os animais de Odin que atuam como seus corvos ou montaria', 'Huginn', 'Muninn', 'Sleipnir'] },
  'Cultura geek e quadrinhos': { 5: ['São do grupo principal da turma do Bairro do Limoeiro', 'Mônica', 'Cebolinha', 'Cascão'] },
};

const authored = {
  'Dia a dia': [
    ['Servem para medir o comprimento', 'Régua milimetrada', 'Trena', 'Fita métrica', 'Balança de cozinha', 'A balança mede massa, enquanto os outros são usados para medir comprimento.', 'Servem para medir massa', 'Servem para medir volume'],
    ['São instrumentos para medir o tempo', 'Relógio de pulso', 'Ampulheta', 'Cronômetro', 'Calendário de parede', 'O calendário organiza datas, enquanto os outros medem intervalos de tempo.', 'São instrumentos para medir temperatura', 'Exibem datas do ano'],
    ['Têm lâmina usada para cortar papel', 'Estilete', 'Guilhotina de papel', 'Tesoura escolar', 'Furador de fichário', 'O furador abre furos em vez de separar o papel com um corte contínuo.', 'Servem para prender folhas juntas', 'Fazem furos circulares no papel'],
    ['Acendem com uma chama visível', 'Vela comum', 'Lampião a querosene', 'Isqueiro a gás', 'Lanterna de LED', 'A lanterna ilumina com um LED, sem chama.', 'Iluminam com uma lâmpada elétrica', 'Aquecem água ao ferver'],
    ['Prendem peças de roupa em um varal', 'Pregador de plástico', 'Pregador metálico de mola', 'Pregador de madeira', 'Cabide de arame', 'O cabide sustenta a roupa pelos ombros. Os pregadores a apertam contra o varal.', 'Servem para suspender roupas pelos ombros', 'Servem para passar roupas com calor'],
    ['Têm rodas e servem para levar compras ou bagagens à mão', 'Mala de rodinhas', 'Carrinho de supermercado', 'Carrinho dobrável de feira', 'Cesta de mão', 'A cesta de mão precisa ser carregada e não tem rodas.', 'São carregados somente pelo ombro', 'Servem para armazenar alimentos sob refrigeração'],
    ['Armazenam energia e alimentam aparelhos sem tomada durante o uso', 'Pilha alcalina', 'Bateria recarregável de celular', 'Carregador portátil com bateria', 'Extensão elétrica sem bateria', 'A extensão só leva a energia de uma tomada até outro ponto.', 'Apenas distribuem energia de uma tomada', 'São instrumentos para medir energia'],
    ['São recipientes que dispensam líquido diretamente na boca', 'Copo', 'Caneca', 'Taça', 'Jarra de servir', 'Normalmente a jarra transfere a bebida para um recipiente individual.', 'São usados para preparar infusões', 'Servem para encher outros recipientes à mesa'],
    ['Removem a casca de um alimento ao fatiar uma camada fina', 'Descascador de legumes', 'Faca de legumes', 'Descascador em Y', 'Espremedor de alho', 'O espremedor prensa o alho em vez de cortar uma camada da casca.', 'Esmagam o alimento contra furos', 'Servem para bater misturas'],
    ['Peneiram sólidos ou separam partículas de tamanhos diferentes', 'Peneira de farinha', 'Peneira de areia', 'Peneira de chá para folhas', 'Tampa de panela sem furos', 'A tampa sem furos impede a passagem, enquanto as peneiras deixam parte do material passar.', 'Vedam os recipientes', 'Servem para triturar alimentos'],
    ['Fecham uma abertura com duas fileiras que se encaixam', 'Zíper de casaco', 'Zíper de mochila', 'Fecho de correr de mala', 'Botão de pressão', 'O botão de pressão une duas peças em um só ponto.', 'Fecham com um gancho preso numa argola', 'Fecham com duas peças presas num só ponto'],
    ['São peças usadas diretamente para transmitir ou encaixar áudio por cabo', 'Plugue P2 estéreo', 'Cabo RCA de áudio', 'Plugue XLR de microfone', 'Cabo de energia IEC', 'O cabo IEC transporta energia, não o sinal de áudio.', 'Servem apenas para alimentação elétrica', 'São conectores de vídeo sem áudio'],
    ['Servem para remover água de uma superfície por absorção', 'Pano de prato', 'Toalha de banho', 'Papel-toalha', 'Rodo de borracha', 'O rodo empurra a água em vez de absorvê-la.', 'Removem água empurrando-a com uma lâmina', 'Removem água aquecendo a superfície'],
    ['Permitem apagar marcas de grafite do papel por fricção', 'Borracha escolar', 'Borracha na ponta do lápis', 'Caneta-borracha de grafite', 'Corretivo líquido', 'O corretivo cobre a marca com tinta em vez de apagá-la por fricção.', 'Cobrem marcas com uma camada branca', 'Removem tinta com solvente'],
    ['Têm teclas físicas para digitar números ou operações', 'Calculadora de bolso', 'Telefone fixo com teclado numérico', 'Teclado numérico USB', 'Mouse óptico comum', 'O mouse comum move o ponteiro. Os outros permitem digitar números com teclas.', 'Movem o ponteiro na tela', 'Exibem números e dispensam teclas físicas'],
    ['Protegem a cabeça em caso de impacto', 'Capacete de ciclista', 'Capacete de moto', 'Capacete rígido de obra', 'Boné de tecido', 'O boné faz sombra, mas não tem estrutura de proteção contra impacto.', 'Servem para fazer sombra sem casco rígido', 'Protegem principalmente os olhos'],
    ['Guardam objetos dentro de compartimentos rígidos com tampa', 'Caixa de ferramentas rígida', 'Marmita plástica com tampa', 'Pote de vidro com tampa', 'Sacola de tecido aberta', 'A sacola é flexível e aberta. Os outros têm corpo rígido e tampa.', 'São embalagens flexíveis sem tampa', 'Espremem o conteúdo do recipiente'],
    ['Usam rosca encaixada para fixar uma peça girando', 'Parafuso de madeira', 'Parafuso de máquina', 'Parafuso autoatarraxante', 'Prego liso', 'O prego liso costuma ser cravado, sem uma rosca que o faça avançar ao girar.', 'Fixam peças ao serem cravados por impacto', 'Colam peças com adesivo'],
    ['Permitem determinar o norte usando o campo magnético', 'Bússola de bolso', 'Bússola náutica magnética', 'Bússola de base transparente', 'Mapa impresso', 'O mapa mostra direções, mas precisa ser orientado com uma referência externa.', 'Indicam direções com mapas impressos', 'Determinam posição usando satélites'],
    ['Mostram a imagem de quem está à frente por reflexão', 'Espelho de banheiro', 'Espelho de mão', 'Espelho de corpo inteiro', 'Moldura com fotografia', 'A fotografia mostra uma imagem registrada. Os espelhos refletem a imagem atual.', 'Mostram imagens capturadas anteriormente', 'Corrigem a visão através de lentes'],
  ],
  'Geografia': [
    ['Fazem fronteira terrestre com o Brasil', 'Colômbia', 'Peru', 'Bolívia', 'Equador', 'Equador fica na América do Sul, mas seus vizinhos terrestres são Colômbia e Peru.', 'Têm costa no Pacífico', 'São países sem litoral'],
    ['São capitais nacionais cortadas pelo Danúbio', 'Viena', 'Budapeste', 'Bratislava', 'Praga', 'Praga é cortada pelo rio Moldava, não pelo Danúbio.', 'São capitais às margens do Reno', 'São cidades que ficam na Áustria'],
    ['São países da América Central com costa no Pacífico', 'Guatemala', 'Costa Rica', 'Panamá', 'Belize', 'Belize tem costa no Caribe e não chega ao Pacífico.', 'São países sem acesso ao Caribe', 'São países que fazem fronteira com o México'],
    ['São ilhas do Mediterrâneo', 'Sicília', 'Creta', 'Chipre', 'Madeira', 'Madeira fica no Atlântico, a oeste da costa africana.', 'São ilhas do mar Egeu', 'São ilhas pertencentes à Itália'],
    ['São países que atravessam a linha do Equador', 'Brasil', 'Equador', 'Quênia', 'Uruguai', 'O Uruguai fica inteiramente no Hemisfério Sul.', 'São países sul-americanos cortados pelo Trópico de Capricórnio', 'São países sem costa marítima'],
    ['São estados do Nordeste do Brasil', 'Sergipe', 'Alagoas', 'Piauí', 'Tocantins', 'Tocantins pertence à Região Norte.', 'São estados da Região Norte', 'São estados nordestinos sem litoral'],
    ['São países que fazem fronteira terrestre com a Alemanha', 'Polônia', 'Dinamarca', 'Áustria', 'Itália', 'A Itália faz fronteira com a Áustria, mas não com a Alemanha.', 'São países com costa no mar Báltico', 'São países que fazem fronteira com a Suíça'],
    ['São capitais oficiais de seus países', 'Canberra', 'Ottawa', 'Wellington', 'Auckland', 'A capital da Nova Zelândia é Wellington.', 'São as cidades mais populosas de seus países', 'São cidades australianas'],
  ],
  'Ciência e natureza': [
    ['São planetas rochosos do Sistema Solar', 'Mercúrio', 'Vênus', 'Marte', 'Netuno', 'Netuno é um gigante de gelo.', 'São planetas mais próximos do Sol que a Terra', 'São planetas gigantes'],
    ['São mamíferos cetáceos', 'Baleia-jubarte', 'Golfinho-nariz-de-garrafa', 'Orca', 'Peixe-boi', 'O peixe-boi é mamífero aquático, mas pertence à ordem dos sirênios.', 'São mamíferos da ordem dos carnívoros', 'São peixes que respiram por brânquias'],
    ['São elementos metálicos', 'Cobre', 'Ferro', 'Zinco', 'Enxofre', 'O enxofre é um elemento não metálico.', 'São elementos do grupo dos gases nobres', 'São elementos metálicos líquidos à temperatura ambiente'],
    ['São moluscos cefalópodes', 'Polvo', 'Lula', 'Náutilo', 'Lesma', 'A lesma também é um molusco, mas é gastrópode.', 'São moluscos gastrópodes', 'São moluscos bivalves'],
    ['São unidades de energia', 'Joule', 'Caloria', 'Quilowatt-hora', 'Watt', 'Watt mede potência, não energia.', 'São unidades de potência', 'São unidades de força'],
    ['São rochas ígneas', 'Granito', 'Basalto', 'Obsidiana', 'Mármore', 'O mármore é metamórfico.', 'São rochas sedimentares', 'São rochas metamórficas'],
    ['São insetos', 'Libélula', 'Louva-a-deus', 'Gafanhoto', 'Escorpião', 'O escorpião é um aracnídeo, com quatro pares de pernas.', 'São aracnídeos', 'São insetos com apenas um par de asas'],
    ['São órgãos do sistema digestório humano', 'Estômago', 'Fígado', 'Pâncreas', 'Baço', 'O baço participa do sistema linfático e não integra o aparelho digestório.', 'São órgãos que armazenam bile', 'São partes do tubo digestório'],
  ],
  'Música brasileira': [
    ['Integraram os Tribalistas', 'Marisa Monte', 'Arnaldo Antunes', 'Carlinhos Brown', 'Nando Reis', 'Nando Reis integrou os Titãs, assim como Arnaldo, mas não os Tribalistas.', 'Integraram os Titãs', 'Integraram Os Mutantes'],
    ['Integraram a formação clássica de Os Mutantes', 'Rita Lee', 'Arnaldo Baptista', 'Sérgio Dias', 'Roberto de Carvalho', 'Roberto colaborou com Rita Lee, mas não formava o trio clássico da banda.', 'Integraram o trio dos Tribalistas', 'Integraram a formação clássica do Barão Vermelho'],
    ['Foram vocalistas do Barão Vermelho', 'Cazuza', 'Frejat', 'Rodrigo Suricato', 'Renato Russo', 'Renato Russo foi vocalista da Legião Urbana, não do Barão Vermelho.', 'Foram vocalistas da Legião Urbana', 'Foram vocalistas do Capital Inicial'],
    ['Formam o trio de Os Paralamas do Sucesso', 'Herbert Vianna', 'Bi Ribeiro', 'João Barone', 'Dado Villa-Lobos', 'Dado tocou na Legião Urbana. O trio d’Os Paralamas é Herbert, Bi e João.', 'Integraram a Legião Urbana', 'Integraram os Titãs'],
    ['São instrumentos de sopro', 'Flauta', 'Clarinete', 'Trompete', 'Cavaquinho', 'Cavaquinho produz som por cordas.', 'São instrumentos de cordas', 'São instrumentos de percussão'],
    ['São instrumentos de cordas dedilhadas', 'Cavaquinho', 'Violão', 'Bandolim', 'Rabeca', 'A rabeca é tocada tipicamente com arco.', 'São instrumentos normalmente tocados com arco', 'São instrumentos de sopro'],
    ['São instrumentos de percussão com membrana', 'Surdo', 'Pandeiro', 'Tamborim', 'Agogô', 'O agogô produz som pela vibração do próprio corpo metálico.', 'São instrumentos de cordas', 'São instrumentos de percussão sem membrana'],
    ['São estilos musicais com raízes no Nordeste do Brasil', 'Baião', 'Maracatu', 'Frevo', 'Tango', 'O tango se desenvolveu na região do Rio da Prata.', 'São estilos originários do Rio da Prata', 'São gêneros musicais surgidos no Caribe'],
  ],
  'História do Brasil': [
    ['Foram presidentes do Brasil após a Constituição de 1988', 'Itamar Franco', 'Fernando Henrique Cardoso', 'Fernando Collor', 'Tancredo Neves', 'Tancredo foi eleito em 1985, mas não chegou a tomar posse.', 'Foram presidentes durante o Estado Novo', 'Foram todos eleitos em segundo turno'],
    ['Foram movimentos ocorridos no período regencial', 'Cabanagem', 'Balaiada', 'Sabinada', 'Guerra de Canudos', 'Canudos ocorreu já na República, de 1896 a 1897.', 'Ocorreram no início da República', 'Ocorreram durante a Era Vargas'],
    ['Foram capitais do Brasil em algum momento', 'Salvador', 'Rio de Janeiro', 'Brasília', 'São Paulo', 'São Paulo é capital estadual e nunca foi capital federal.', 'Foram capitais do Brasil no século XIX', 'São cidades planejadas para serem capitais'],
    ['Foram leis brasileiras anteriores à abolição da escravidão', 'Lei Eusébio de Queirós', 'Lei do Ventre Livre', 'Lei dos Sexagenários', 'Lei Áurea', 'A Lei Áurea foi a lei que aboliu a escravidão em 1888.', 'Foram assinadas depois de 1888', 'Aboliram imediatamente a escravidão'],
    ['Ocorreram no período republicano', 'Revolta da Vacina', 'Revolta da Chibata', 'Semana de Arte Moderna', 'Inconfidência Mineira', 'A Inconfidência ocorreu no período colonial.', 'Ocorreram durante o período colonial', 'Ocorreram em 1922'],
    ['Foram constituições brasileiras do século XX', 'Constituição de 1934', 'Constituição de 1946', 'Constituição de 1988', 'Constituição de 1891', 'A Constituição de 1891 é do século XIX.', 'São constituições do século XIX', 'Foram promulgadas durante o governo Vargas'],
    ['Aconteceram durante o século XIX', 'Independência do Brasil', 'Proclamação da República', 'Abolição da escravidão', 'Inauguração de Brasília', 'Brasília foi inaugurada em 1960.', 'Aconteceram durante o século XX', 'Aconteceram antes do fim do período colonial'],
    ['Foram presidentes na Primeira República', 'Deodoro da Fonseca', 'Floriano Peixoto', 'Prudente de Morais', 'Getúlio Vargas', 'Vargas assumiu o poder em 1930, quando terminou a Primeira República.', 'Foram presidentes durante o Estado Novo', 'Foram imperadores do Brasil'],
  ],
  'Esportes olímpicos': [
    ['São modalidades disputadas com raquete', 'Tênis', 'Badminton', 'Tênis de mesa', 'Beisebol', 'No beisebol o implemento de rebatida é o taco.', 'São disputadas com taco', 'São modalidades de luta'],
    ['São tipos de armas da esgrima olímpica', 'Florete', 'Espada', 'Sabre', 'Lança', 'A lança não integra a esgrima olímpica.', 'São implementos de arremesso do atletismo', 'São aparelhos da ginástica'],
    ['São provas de salto do atletismo', 'Salto em altura', 'Salto com vara', 'Salto triplo', 'Arremesso de peso', 'O peso é uma prova de arremesso.', 'São provas de pista com barreiras', 'São provas de lançamento'],
    ['São estilos individuais de natação em piscina', 'Peito', 'Costas', 'Borboleta', 'Polo aquático', 'Polo aquático é um esporte coletivo na piscina.', 'São modalidades aquáticas coletivas', 'São provas de salto ornamental'],
    ['São cidades que já sediaram Jogos Olímpicos de Verão', 'Rio de Janeiro', 'Cidade do México', 'Barcelona', 'Buenos Aires', 'Buenos Aires sediou os Jogos Olímpicos da Juventude, não os Jogos Olímpicos de Verão principais.', 'São cidades europeias', 'São cidades sul-americanas'],
    ['São modalidades de combate olímpico', 'Judô', 'Boxe', 'Taekwondo', 'Sumô', 'O sumô não faz parte do programa olímpico principal.', 'São esportes de combate com luvas de boxe', 'São modalidades coletivas'],
    ['São provas de lançamento no atletismo', 'Dardo', 'Disco', 'Martelo', 'Salto com vara', 'A vara é usada para saltar, não para lançar um implemento.', 'São provas de salto', 'São corridas de pista'],
    ['São aparelhos da ginástica artística masculina', 'Argolas', 'Cavalo com alças', 'Barra fixa', 'Trave de equilíbrio', 'A trave faz parte das provas femininas.', 'São aparelhos exclusivos da ginástica artística feminina', 'São implementos da ginástica rítmica'],
  ],
};

const deeper = {
  'Pokémon': [
    ['Estrearam na segunda geração já com o tipo Aço', 'Scizor', 'Steelix', 'Skarmory', 'Magneton', 'Magneton estreou na primeira geração e só ganhou o tipo Aço na segunda.', 'Estrearam na primeira geração', 'São evoluções obtidas por troca segurando Metal Coat'],
    ['Evoluem por troca simples em Pokémon Red e Blue', 'Kadabra', 'Machoke', 'Graveler', 'Dragonair', 'Dragonair evolui por nível, sem troca.', 'Evoluem com uma Pedra da Lua', 'Evoluem a partir do nível 55'],
  ],
  'Futebol brasileiro': [
    ['Já haviam conquistado a Libertadores até o fim de 1999', 'Flamengo', 'Grêmio', 'São Paulo', 'Corinthians', 'O Corinthians conquistou sua primeira Libertadores em 2012.', 'Conquistaram sua primeira Libertadores depois de 1999', 'Já tinham vencido a Copa do Brasil até o fim de 1999'],
  ],
  'Futebol internacional': [
    ['Venceram a Copa do Mundo masculina pelo menos uma vez antes de 1970', 'Uruguai', 'Alemanha', 'Inglaterra', 'Argentina', 'A Argentina venceu pela primeira vez em 1978.', 'Tiveram o primeiro título mundial na década de 1950', 'São seleções sul-americanas campeãs mundiais'],
  ],
  'Filmes': [
    ['São longas do Studio Ghibli dirigidos por Hayao Miyazaki', 'A Viagem de Chihiro', 'Meu Amigo Totoro', 'Princesa Mononoke', 'Túmulo dos Vagalumes', 'Túmulo dos Vagalumes foi dirigido por Isao Takahata.', 'São longas dirigidos por Isao Takahata', 'Foram lançados originalmente em 1988'],
  ],
  'Jogos de videogame': [
    ['Estrearam originalmente no Nintendo 64', 'Super Mario 64', 'The Legend of Zelda: Ocarina of Time', 'The Legend of Zelda: Majora’s Mask', 'The Legend of Zelda: The Wind Waker', 'The Wind Waker estreou no GameCube.', 'Estrearam originalmente no GameCube', 'Foram lançados originalmente como jogos de The Legend of Zelda'],
  ],
  'Animes': [
    ['São irmãos de Tanjiro Kamado por nascimento', 'Nezuko', 'Takeo', 'Hanako', 'Kanao', 'Kanao é uma caçadora de demônios e não pertence à família Kamado.', 'São integrantes da família de Kanao', 'São três caçadores de demônios do mesmo grupo'],
  ],
};
function authoredCard([rule, a, b, c, odd, reason, ...decoys]) {
  return { rule, members: [a, b, c], odd, reason, decoys };
}

export const intruderChallenges = Object.fromEntries([
  ...Object.entries(intruderDeck).map(([theme, rows]) => [theme, [
    ...rows.map((original, index) => {
      const [rule, ...members] = replacements[theme]?.[index] ?? original;
      return { rule, members, odd: nearby[theme][index] };
    }),
    ...(deeper[theme] ?? []).map(authoredCard),
  ]]),
  ...Object.entries(authored).map(([theme, rows]) => [theme, rows.map(authoredCard)]),
]);
