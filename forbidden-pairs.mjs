const legacyForbiddenPairs = {
  'Comidas e bebidas': 'massa,tomate|leite condensado,festa|Minas,assado|alga,salmão|panela,manteiga|grão,coado|creme,freezer|caldo,bacon|massa,catupiry|beiju,recheio|ovo,farinha|casca,verde',
  'Animais e natureza': 'lago,herbívoro|Antártida,nadar|savana,folhas|ventosa,tinta|rapina,penas|réptil,língua|Sol,arco|cratera,magma|floresta,fruta|cascata,rocha|inseto,rainha|escamas,mandíbula',
  'Objetos do dia a dia': 'cabo,varetas|relógio,gargalo|imagem,refletir|Bluetooth,áudio|agulha,sul|metal,trancar|metal,corrente|alças,zíper|girar,refrescar|cerdas,escovar|enchimento,encosto|pilha,aparelho',
  'Esportes': 'aro,arremesso|chute,goleiro|manchete,cortada|luta,ippon|surfar,remo|mesa,rede|duelo,estocada|maratonista,distância|varrer,alvo|quadra,saque|raia,mergulho|túnel,adversário',
  'Tecnologia e internet': 'roteador,conexão|caracteres,conta|imagem,humor|rosto,WhatsApp|teclas,escrever|programação,andróide|toner,cartucho|código de barras,celular|entrevista,programa|celular,autorretrato|energia,fio|músicas,Spotify',
  'Profissões': 'resgate,quartel|consultório,canal|NASA,órbita|empréstimo,leitura|encomenda,carteira|lente,retrato|farinha,massa|ferrovia,vagão|chef,receita|dublagem,estúdio|rega,poda|marcenaria,ferramenta',
  'Lugares e viagem': 'terminal,pista|litoral,Sol|acervo,galeria|prateleira,estante|gramado,placar|roda gigante,atração|tanque,marinho|diária,cama|camping,tenda|túnel,linha|gado,terra|lanterna,torre',
  'Festas e cultura': 'presente,idade|folia,desfile|bandeirinhas,arraial|sessão,ingresso|canção,voz|plateia,figurino|traje,convenção|gibi,quadro|ilusionismo,segredo|bolo,parabéns|coleção,prazer|lente,retrato',
};

const thematicForbiddenPairs = {
  'Dia a dia': 'vareta,cabo|sofá,pilha|livro,zíper|dentista,higiene|pregador,corda|cabeceira,manhã|imagem,refletir|chaveiro,trancar|tecido,sacola|Bluetooth,áudio|isolar,bebida|cabo,eletricidade',
  'Música brasileira': 'Tempo Perdido,banda|Polícia,paulista|Racionais,grupo|Meu Erro,banda|Nordeste,chapéu|cantora,Lee|Regina,cantora|Lô Borges,MPB|maracatu,Ciência|samba,Estação Primeira|Salvador,axé|Xororó,dupla',
  'Sabores e lanches': 'aniversário,recheio|padaria,forno|massa,barraca|festa,docinho|recheio,beiju|limão,açúcar|chapa,café|banana,tigela|grão,panela|churrasco,espeto|pão,tostado|doce,pedaço',
  'TV brasileira': 'Silva,Beiçola|Rita,Tufão|colégio,jovens|clonagem,Marrocos|morte,novela|sertão,compadecida|pimenta,danilo|prova,reality|Globo,telejornal|TV Cultura,bruxaria|emissora,TV|quiz,prêmio',
  'Festas e tradições': 'milho,forró|revelar,colegas|embrulho,domingo|meia-noite,ano|rua,folia|brasas,madeira|farofa,espetinho|doce,aniversário|enredo,avenida|jantar,dezembro|refrão,folia|folclore,Maranhense',
  'Pokémon': 'bochecha,raio|Kanto,Venusaur|chama,lagarto|inicial,Wartortle|Jolteon,Flareon|Poké Flauta,bloquear|psíquico,amarelo|Gastly,sorriso|asas,Dragonair|Splash,carpa|canto,microfone|Jessie,James',
  'Futebol': 'Madeira,Juventus|Inter Miami,Rosário|dez,Deus|les Bleus,1998|Laranja Mecânica,camisa 14|PSG,atacante|mundial,campeonato|Real Madrid,clubes|dourado,Ballon d’Or|atacante,penúltimo|lateral,escantear|onze metros,falta',
  'Futebol brasileiro': 'Mengão,Gávea|Itaquerão,alvinegro|Verdão,Palestra|Soberano,estádio|alvinegro,litoral|Gigante da Colina,Colina|Nilton Santos,Glorioso|Fla-Flu,guerreiro|Porto Alegre,Imortal|Colorado,Porto Alegre|alvinegro,Belo Horizonte|celeste,Belo Horizonte',
  'Animes': 'saiyajin,Vegeta|Sasuke,chakra|chapéu de palha,Zoro|caçador,espada|shinigami,Kira|Mikasa,Levi|guerreira,transformação|Alphonse,metal|individualidade,Bakugo|Kageyama,rede|feiticeiro,Itadori|espião,Yor',
  'Desenhos clássicos': 'Gwen,Max|experiência,segredo|Florzinha,Lindinha|Edu,golpe|mansão,amigo|Mandy,Ceifador|Eustácio,fazenda|adultos,operações|Jack,passado|Mutano,Estelar|Elvis,camiseta|van,fantasma',
  'Basquete': 'Chicago,camisa|James,Lakers|Los Angeles,camisa|tripla,perímetro|Shaquille,Orlando|Johnson,Kareem|rivalidade,Boston|Benny,NBA|dourado,Califórnia|trevo,NBA|cobrança,bônus|dunk,mão',
  'Séries': 'Rachel,Chandler|metanfetamina,Heisenberg|Demogorgon,Will|Scranton,escritório|Peralta,Brooklyn|Stark,Daenerys|apocalipse,Pedro Pascal|máscara,456|Brooklyn,Drew|Dona Florinda,Sr Madruga|Mortícia,quarta-feira|caverna,paradoxo',
  'Filmes': 'Doc Brown,relógio|DNA,Tiranossauro|navio,oceano|Morpheus,Trinity|Pumba,Timão|pântano,verde|mergulho,Marlin|astronauta,gravidade|armadilha,assombração|Condado,Terra Média|Rony,Hermione|teia,quadrinhos',
  'ARK: Survival Evolved': 'The Island,ovo|montaria,transporte|predador,dinossauro|cabeça,pescoço|coleta,clava|pterossauro,montaria|tatu,rocha|lenha,barragem|aquático,pré-histórico|sílica,recurso|fibras,pedra|cápsula,congelar',
  'SMITE': 'congelamento,guardião|Mjölnir,Asgard|emboscada,assassino|Atenas,guardiã|trovão,feitiço|oceano,magia|olhar,caçadora|paralisia,faixas|flecha,caçadora|guardião,besouro|voo,assassino|transformação,guerreiro',
  'Mitologia': 'trovão,Hera|estratégia,azeitona|oceano,terremoto|Cérbero,inferno|Górgona,olhar|Creta,Minos|Dédalo,voar|Asgard,Valhalla|Mjölnir,Asgard|Odin,disfarce|mumificação,funerário|disco,barca',
  'Jogos de videogame': 'Steve,craft|tempestade,Vitória Royale|encaixar,Rússia|Goomba,Nintendo|Eggman,velocidade|Nintendo,Switch|arma,Aperture|sabotagem,nave|plantação,vale|Michael,Franklin|chefes,picareta|Capcom,luta',
  'Jogos de sobrevivência': '4546B,nave|sanidade,comida|floresta,filho|Jake,parasitas|PvP,metal|Valhalla,construção|plástico,oceano|inverno,isolamento|Knox,infecção|aranha,grama|horda,sobrevivência|mapa,sobrevivente',
  'Cultura geek e quadrinhos': 'Marvel,picada|Robin,batmóvel|capa,kriptonita|Themyscira,verdade|T’Challa,Marvel|risada,vilão|Palpatine,Império|gêmea,Rebelião|Força,Dagobah|feiticeiro,Marvel|ninja,tartaruga|Roma,aldeia',
};

export function expandForbiddenCards(deck) {
  return Object.fromEntries(Object.entries(deck).map(([theme, cards]) => [theme, cards.map((card, index) => {
    const pairs = legacyForbiddenPairs[theme] ?? thematicForbiddenPairs[theme];
    return [...card, ...pairs.split('|')[index].split(',')];
  })]));
}
