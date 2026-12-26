import { extraAuctionAnswers } from './auction-answers-extra.mjs';

const originalAuctionAnswers = {
  'Música brasileira': [
    ['Discos de estúdio da Legião Urbana', 'Legião Urbana;Dois;Que País É Este|Que País É Este 1978/1987;As Quatro Estações;V;O Descobrimento do Brasil;A Tempestade|A Tempestade ou O Livro dos Dias;Uma Outra Estação'],
    ['Faixas com título na edição original de Sobrevivendo no Inferno dos Racionais MC’s', 'Jorge da Capadócia;Gênesis;Capítulo 4, Versículo 3|Capítulo 4 Versículo 3;Tô Ouvindo Alguém Me Chamar;Rapaz Comum;Diário de um Detento;Periferia É Periferia;Qual Mentira Vou Acreditar;Mágico de Oz;Fórmula Mágica da Paz;Salve'],
  ],
  'TV brasileira': [
    ['Personagens de Avenida Brasil', 'Carminha|Carmem Lúcia;Nina|Rita;Jorginho|Batata;Tufão;Max;Lucinda;Nilo;Leleco;Muricy;Monalisa;Ivana;Cadinho'],
    ['Personagens de A Grande Família', 'Lineu;Nenê|Dona Nenê;Agostinho Carrara|Agostinho;Bebel;Tuco;Seu Floriano|Floriano;Beiçola;Marilda'],
  ],
  'Brasil e mundo': [
    ['Capitais brasileiras', 'Rio Branco;Maceió;Macapá;Manaus;Salvador;Fortaleza;Brasília;Vitória;Goiânia;São Luís;Cuiabá;Campo Grande;Belo Horizonte|BH;Belém;João Pessoa;Curitiba;Recife;Teresina;Rio de Janeiro|Rio;Natal;Porto Alegre;Porto Velho;Boa Vista;Florianópolis|Floripa;São Paulo;Aracaju;Palmas'],
    ['Países da América do Sul', 'Argentina;Bolívia;Brasil;Chile;Colômbia;Equador;Guiana;Paraguai;Peru;Suriname;Uruguai;Venezuela'],
    ['Países que fazem fronteira com o Brasil', 'Argentina;Bolívia;Colômbia;França|Guiana Francesa;Guiana;Paraguai;Peru;Suriname;Uruguai;Venezuela'],
  ],
  'Pokémon': [
    ['Evoluções de Eevee', 'Vaporeon;Jolteon;Flareon;Espeon;Umbreon;Leafeon;Glaceon;Sylveon'],
    ['Linhas evolutivas dos três iniciais de Kanto, contando os próprios iniciais', 'Bulbasaur;Ivysaur;Venusaur;Charmander;Charmeleon;Charizard;Squirtle;Wartortle;Blastoise'],
  ],
  'Futebol': [
    ['Seleções campeãs da Copa do Mundo masculina até 2022', 'Brasil;Alemanha|Alemanha Ocidental;Itália;Argentina;França;Uruguai;Inglaterra;Espanha'],
    ['Seleções da semifinal da Copa do Mundo masculina de 2022', 'Argentina;França;Croácia;Marrocos'],
  ],
  'Futebol brasileiro': [
    ['Clubes que disputaram a Série A do Brasileirão masculino de 2024', 'Botafogo|Fogão;Palmeiras|Verdão|Porco;Flamengo|Fla|Mengão;Fortaleza|Laion|Leão do Pici;Internacional|Inter|Colorado;São Paulo|São Paulo FC|SPFC|Tricolor Paulista;Corinthians|Timão;Bahia|Bahêa|Esquadrão de Aço;Cruzeiro|Raposa;Vasco da Gama|Vasco|Vascão;Vitória|EC Vitória|Leão da Barra;Atlético Mineiro|Atlético-MG|Galo;Fluminense|Flu|Nense;Grêmio|Imortal;Juventude;Red Bull Bragantino|Bragantino;Athletico Paranaense|Athletico-PR;Criciúma;Atlético Goianiense|Atlético-GO;Cuiabá'],
    ['Clubes da Série A do Brasileirão masculino de 2024 sediados no Rio de Janeiro', 'Flamengo|Fla|Mengão;Botafogo|Fogão;Fluminense|Flu|Nense;Vasco da Gama|Vasco|Vascão'],
  ],
  'Animes': [
    ['Membros do Time 7 original de Naruto, contando o professor', 'Naruto Uzumaki|Naruto;Sasuke Uchiha|Sasuke;Sakura Haruno|Sakura;Kakashi Hatake|Kakashi'],
    ['Personagens da família Forger que moram juntos em Spy x Family, contando o cão', 'Loid Forger|Loid;Yor Forger|Yor;Anya Forger|Anya;Bond Forger|Bond'],
  ],
  'Desenhos clássicos': [
    ['Heroínas do trio original das Meninas Superpoderosas', 'Florzinha|Blossom;Lindinha|Bubbles;Docinho|Buttercup'],
    ['Integrantes recorrentes da turma da Máquina de Mistério no Scooby-Doo clássico', 'Scooby-Doo|Scooby;Salsicha|Shaggy;Fred Jones|Fred;Daphne Blake|Daphne;Velma Dinkley|Velma'],
  ],
  'Basquete': [
    ['Times da NBA', 'Atlanta Hawks|Hawks|Atlanta;Boston Celtics|Celtics|Boston;Brooklyn Nets|Nets|Brooklyn;Charlotte Hornets|Hornets|Charlotte;Chicago Bulls|Bulls|Chicago;Cleveland Cavaliers|Cavaliers|Cavs|Cleveland;Dallas Mavericks|Mavericks|Mavs|Dallas;Denver Nuggets|Nuggets|Denver;Detroit Pistons|Pistons|Detroit;Golden State Warriors|Warriors|Golden State;Houston Rockets|Rockets|Houston;Indiana Pacers|Pacers|Indiana;Los Angeles Clippers|Clippers|LA Clippers;Los Angeles Lakers|Lakers|LA Lakers;Memphis Grizzlies|Grizzlies|Memphis;Miami Heat|Heat|Miami;Milwaukee Bucks|Bucks|Milwaukee;Minnesota Timberwolves|Timberwolves|Wolves|Minnesota;New Orleans Pelicans|Pelicans|New Orleans;New York Knicks|Knicks|New York;Oklahoma City Thunder|Thunder|OKC|Oklahoma City;Orlando Magic|Magic|Orlando;Philadelphia 76ers|76ers|Sixers|Philadelphia;Phoenix Suns|Suns|Phoenix;Portland Trail Blazers|Trail Blazers|Blazers|Portland;Sacramento Kings|Kings|Sacramento;San Antonio Spurs|Spurs|San Antonio;Toronto Raptors|Raptors|Toronto;Utah Jazz|Jazz|Utah;Washington Wizards|Wizards|Washington'],
  ],
  'Séries': [
    ['Os seis amigos do elenco principal de Friends pelo nome dos personagens', 'Rachel Green|Rachel;Ross Geller|Ross;Monica Geller|Monica;Chandler Bing|Chandler;Joey Tribbiani|Joey;Phoebe Buffay|Phoebe'],
  ],
  'Filmes': [
    ['Longas da trilogia cinematográfica O Senhor dos Anéis dirigida por Peter Jackson', 'A Sociedade do Anel|O Senhor dos Anéis A Sociedade do Anel|The Fellowship of the Ring;As Duas Torres|O Senhor dos Anéis As Duas Torres|The Two Towers;O Retorno do Rei|O Senhor dos Anéis O Retorno do Rei|The Return of the King'],
    ['Longas numerados da trilogia original de Star Wars, pelo título', 'Uma Nova Esperança|Star Wars|A New Hope;O Império Contra-Ataca|The Empire Strikes Back|Império Contra Ataca;O Retorno de Jedi|O Retorno do Jedi|Return of the Jedi'],
  ],
  'ARK: Survival Evolved': [
    ['Chefes principais de The Island no ARK: Survival Evolved, incluindo o chefe final', 'Broodmother Lysrix|Broodmother|Aranha|Mãe Aranha;Megapithecus|Mega|Macaco;Dragon|Dragão;Overseer|Supervisor'],
  ],
  'SMITE': [
    ['Classes de personagens no SMITE original', 'Assassino|Assassin;Caçador|Hunter;Guardião|Guardian;Guerreiro|Warrior;Mago|Mage'],
  ],
  'Mitologia': [
    ['Irmãos e irmãs de Zeus filhos de Cronos e Reia, sem contar o próprio Zeus', 'Héstia|Hestia;Deméter|Demeter;Hera;Hades;Poseidon|Posêidon'],
  ],
  'Jogos de videogame': [
    ['Protagonistas jogáveis da história principal de GTA V', 'Michael De Santa|Michael;Franklin Clinton|Franklin;Trevor Philips|Trevor|Trevor Phillips'],
    ['Fantasmas do Pac-Man clássico pelos apelidos em inglês', 'Blinky;Pinky;Inky;Clyde'],
  ],
  'Jogos de sobrevivência': [
    ['Chefes principais da versão inicial de acesso antecipado de Valheim, de fevereiro de 2021', 'Eikthyr|Eikthyrnir;The Elder|Elder|Ancião;Bonemass|Massa Óssea;Moder;Yagluth'],
  ],
  'Cultura geek e quadrinhos': [
    ['Integrantes clássicos do Quarteto Fantástico pelo nome ou alter ego', 'Senhor Fantástico|Reed Richards|Mister Fantastic;Mulher Invisível|Sue Storm|Susan Storm|Invisible Woman;Tocha Humana|Johnny Storm|Human Torch;Coisa|O Coisa|Ben Grimm|The Thing'],
    ['As quatro Tartarugas Ninja pelo nome', 'Leonardo|Leo;Raphael|Rafael|Raph;Donatello|Donnie;Michelangelo|Michaelangelo|Mikey'],
  ],
};

export const auctionAnswerDeck = Object.fromEntries(Object.entries(originalAuctionAnswers).map(([theme, cards]) =>
  [theme, [...cards, ...(extraAuctionAnswers[theme] ?? [])]]));
