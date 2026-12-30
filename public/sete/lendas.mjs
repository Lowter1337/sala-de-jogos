export const livro={
  "mapas": {
    "M": "Mata dos Encantos",
    "L": "Lago da Lua",
    "S": "Sertão das Almas"
  },
  "regras": [
    "A mesa escolhe um mapa. Cada jogador recebe em segredo 3 missões compatíveis, escolhe uma e devolve as demais. Na primeira partida, sugerimos oferecer uma Comum, uma Rara e uma Épica ou Lendária. No sorteio normal, as três têm de ser diferentes e ainda possíveis.",
    "Cumpra I, II e III em ordem. A ação que fecha um capítulo nunca conta para o próximo. Condições de posse valem no início da etapa. Receba o prêmio após resolver a ação inteira. Se o turno já terminou ou for de outra pessoa, movimentos, Compra e compras de cartas ficam para a abertura do seu turno seguinte.",
    "Ao fechar III, receba o artefato assinado da missão e, se cumpriu o feito opcional, o segundo artefato indicado. Anote as Moedas de Encanto e 10 XP por missão para o encerramento. Em seguida, escolha outra entre 3 novas missões. Não existe limite por partida.",
    "Mantenha uma pilha pessoal de missões já concluídas. Só as repita depois de esgotar as opções possíveis do mapa. Se restarem menos de três, complete com repetições, evitando a que acabou de terminar. Uma missão impossível de concluir por esgotamento permanente pode ser trocada sem prêmio final. Conserve os capítulos pagos, sem os receber de novo ao retomar a mesma missão.",
    "A duração padrão de um artefato é até o fim da partida. Cada jogador tem uma coleção própria. Equipe até 3 artefatos, trocando os ativos apenas no começo do seu turno. Um artefato recém-obtido pode ocupar uma vaga livre imediatamente. Efeitos passivos exigem que esteja equipado. Guardar ou reequipar não restaura usos gastos.",
    "Um segundo exemplar idêntico vira a escolha de 1 artefato ainda não obtido entre 3 sorteados dos que faltam. Se já tem os 40, receba 3 de ouro por repetição. Artefatos pertencem à missão, não são vendidos, roubados nem descartados ao morrer. Relíquias de comerciante e de jarro continuam sujeitas às regras normais.",
    "Toda escolha de relíquia ou poção usa o baralho dos comerciantes da categoria indicada. Revele sem reposição e descarte as recusadas. Se faltar carta, embaralhe o descarte e complete o possível. Nunca ultrapasse 3 poções. Para abrir espaço, descarte uma antes de aceitar. Se não houver nenhuma opção legal, receba 2 de ouro por carta de prêmio em falta.",
    "Movimento paga rotas. Compra paga interações e ofertas. Ouro paga itens. Moedas de Encanto ficam na conta para a loja visual. Prêmios de Compra e movimento não acumulam entre turnos, salvo texto expresso. Descontos não reduzem o custo abaixo de 1, exceto quando o texto disser grátis. Respeite limites de Preparo, de equipe e de evolução por turno.",
    "Uma ação exclusiva de missão paga somente o custo descrito. Ações normais de mapa continuam com seus custos e riscos. Em caminhos empatados, quem se desloca escolhe. Atração não atravessa santuários e para antes de uma batalha obrigatória. Teleporte não ativa casas intermediárias. Se o destino for obrigatório e inválido, escolha outro permitido. Sem destino, encerre o efeito.",
    "A missão é secreta. Anuncie apenas os marcadores, efeitos, alvos e janelas de interferência que exigem resposta. Interferências específicas ocorrem uma vez por capítulo, salvo quando o texto disser outra frequência. Nenhum duelo ocorre em santuários. Bots seguem os mesmos custos. As provas especiais não entram nas pilhas selvagens.",
    "Boitatá da Cinza • Fogo • 6 Poder / 12 Resistência / 1 Esquiva. Sempre ataca. No início de cada terceira troca, ganha +1 Poder nessa troca por foco aceso, até +2. Por 1 de Preparo, apague um foco antes do cálculo. O fechamento de I exige apagar pessoalmente um foco. Se não houver mais nenhum, restaure um descanso por 1 de Compra. Os focos só se espalham se houver uma casa neutra adjacente livre. Apague todos ao concluir, substituir ou encerrar a missão.",
    "Reflexo de Naiá • Água • 5 Poder / 9 Resistência / 3 Esquiva. Sempre ataca. A primeira esquiva bem-sucedida do Reflexo cura 2 dele. Para o feito extra, 5 de dano ao Reflexo também valem. O desafio custa 2 de Compra. A vida compartilhada de Naiá permanece intacta.",
    "Eco do Areal • Vento • 6 Poder / 10 Resistência / 0 Esquiva. Sempre ataca. Na primeira troca, recebe +2 de Poder, a menos que você gaste 1 água. Entrada por 1 de Compra. As provas do Boitatá, do Reflexo e do Eco usam o combate selvagem normal, sem captura nem saque adicional. Uma tentativa por turno. Após fuga ou derrota, a prova reinicia com vida cheia. Repetir o Boitatá custa 1 de Compra, assim como a primeira tentativa.",
    "Se uma marca for perdida junto com uma criatura específica, capture uma substituta elegível. Em missões de confronto, se o alvo sair definitivamente da mesa, sorteie outro rival. Se só restar você, substitua o duelo por vitória selvagem. A vitória da partida tem prioridade. Se a última entrega também concluir uma missão, pague a recompensa antes de fechar o placar, sem uma nova escolha.",
    "Este volume é uma expansão autoral para teste. As narrativas misturam personagens da tradição oral a invenções do jogo. Os valores são propostas de balanceamento. As missões 01 a 05 mantêm os prêmios combinados e recebem os novos artefatos. O ouro, os artefatos e as vantagens táticas não passam para outra partida."
  ],
  "missoes": [
    {
      "id": 1,
      "nome": "O chamado da floresta",
      "dificuldade": "Comum",
      "mapas": "MLS",
      "tema": "Captura",
      "moedas": 15,
      "lore": "Por três noites, uma pegada miúda apareceu dentro da sua bota. Hoje, na beira do igarapé, o dono dela espera. Quando você estende a mão, ele larga uma folha com o desenho de um santuário.",
      "capitulos": [
        {
          "titulo": "Um pedido de socorro",
          "objetivo": "Capture uma criatura selvagem. Marque a carta como sua protegida.",
          "recompensa": "+2 movimentos, +1 de evolução e +2 de captura para a próxima criatura selvagem."
        },
        {
          "titulo": "Laços de confiança",
          "objetivo": "Vença uma batalha com a protegida como líder.",
          "recompensa": "Cure-a completamente, compre 2 cartas e ganhe 3 de Compra."
        },
        {
          "titulo": "A bênção dos antigos",
          "objetivo": "Termine o turno em um santuário com a protegida como líder.",
          "recompensa": "+3 de evolução, uma poção aleatória e uma relíquia grátis entre 3 dos comerciantes."
        }
      ],
      "interferencia": "Ao iniciar III, anuncie a escolta. Rivais podem ferir a protegida ou desafiar o portador. Se perdê-la de vez, capture uma substituta sem repetir capítulos.",
      "artefato": 1,
      "extra": {
        "artefato": 31,
        "feito": "Chegue ao santuário com a protegida ilesa."
      },
      "capa": "capas/01.png"
    },
    {
      "id": 2,
      "nome": "O preço da ambição",
      "dificuldade": "Rara",
      "mapas": "MLS",
      "tema": "Economia",
      "moedas": 25,
      "lore": "Um comerciante lhe entrega uma balança sem pratos. A cada moeda que você junta, um dos braços se inclina. Só a Mãe-do-Ouro sabe o que pesa do outro lado.",
      "capitulos": [
        {
          "titulo": "O brilho da riqueza",
          "objetivo": "Tenha 8 de ouro de uma só vez.",
          "recompensa": "+3 de Compra, +2 movimentos e desconto de 2 de ouro na próxima compra com comerciante."
        },
        {
          "titulo": "Negócios perigosos",
          "objetivo": "Compre um item em cada uma de duas casas de comerciante diferentes.",
          "recompensa": "+4 de ouro, compre 2 cartas e receba uma poção aleatória."
        },
        {
          "titulo": "A cobiça da Mãe-do-Ouro",
          "objetivo": "Em um santuário, ofereça 10 de ouro. A balança enfim se equilibra.",
          "recompensa": "Escolha 1 relíquia grátis entre 3 dos comerciantes. Receba 20 de ouro e 3 de Compra."
        }
      ],
      "interferencia": "Ao iniciar III, anuncie a cobiça. Cada rival que derrubar uma criatura sua em duelo rouba até 3 de ouro de você, uma vez por rival por rodada.",
      "artefato": 2,
      "extra": {
        "artefato": 32,
        "feito": "Após a oferta, conserve ao menos 3 de ouro, antes de receber o prêmio."
      },
      "capa": "capas/02.png"
    },
    {
      "id": 3,
      "nome": "A caçada do Curupira",
      "dificuldade": "Rara",
      "mapas": "MLS",
      "tema": "Perseguição",
      "moedas": 30,
      "lore": "As pegadas saem do rio, sobem uma árvore e reaparecem no seu bornal. Alguém feriu a mata e o Curupira quer que você aprenda a seguir uma pista que anda para trás.",
      "capitulos": [
        {
          "titulo": "Pegadas invertidas",
          "objetivo": "Derrote 2 criaturas selvagens.",
          "recompensa": "+3 movimentos, +2 de Preparo e +2 de Poder na próxima batalha contra outro jogador."
        },
        {
          "titulo": "A marca do guardião",
          "objetivo": "Sorteie e marque um rival. Ganhe 2 passos por turno só para se aproximar dele. Derrube uma criatura dele.",
          "recompensa": "Cure toda a equipe, ganhe 3 de evolução e compre 3 cartas."
        },
        {
          "titulo": "A ira da floresta",
          "objetivo": "Derrube mais 2 criaturas de jogadores sem perder um coração entre as quedas. Perder um coração zera esta sequência.",
          "recompensa": "Escolha 1 relíquia entre 3, ganhe 5 de evolução e 3 de Preparo. Teleporte-se já para um Encanto no chão, ignorando custos e bloqueios, se houver. A coleta é paga e a identidade continua oculta."
        }
      ],
      "interferencia": "Em II, o alvo avisado ganha 5 de ouro ao derrubar sua criatura. Em III, todos são avisados. Quem quebrar uma sequência iniciada ganha 3 de ouro e 2 de evolução.",
      "artefato": 3,
      "extra": null,
      "capa": "capas/03.png"
    },
    {
      "id": 4,
      "nome": "O pacto do Saci",
      "dificuldade": "Épica",
      "mapas": "MLS",
      "tema": "Sabotagem",
      "moedas": 35,
      "lore": "Uma garrafa assobia mesmo tampada. Do gargalo escapa a voz do Saci, prometendo um segredo a cada travessura. A letra miúda do pacto está escrita por dentro do vidro.",
      "capitulos": [
        {
          "titulo": "Dentro da garrafa",
          "objetivo": "Abra um Jarro do Saci.",
          "recompensa": "+3 movimentos e +3 de Compra. Receba mais uma recompensa do mesmo jarro de graça, se ainda houver."
        },
        {
          "titulo": "Uma oferta irrecusável",
          "objetivo": "Tenha uma relíquia de jarro e conserve-a por 3 turnos seus completos.",
          "recompensa": "Anule a maldição dessa relíquia enquanto continuar com você. Receba 5 de ouro e compre 2 cartas."
        },
        {
          "titulo": "O último redemoinho",
          "objetivo": "Abra jarros em outras 2 casas distintas. Em cada abertura, aplique uma das travessuras abaixo a um rival.",
          "recompensa": "Escolha 1 relíquia grátis entre 3 e 2 poções entre 4 dos comerciantes. Receba 10 de ouro."
        }
      ],
      "interferencia": "Em II, perder a relíquia reinicia a contagem. Em III, avise a mesa. Escolha tirar até 4 de ouro, zerar Preparo, reduzir em 2 o movimento ou a mão inicial do próximo turno do alvo. Rivais podem esvaziar os jarros.",
      "artefato": 4,
      "extra": null,
      "capa": "capas/04.png"
    },
    {
      "id": 5,
      "nome": "O canto proibido da Iara",
      "dificuldade": "Épica",
      "mapas": "ML",
      "tema": "Encantamento",
      "moedas": 35,
      "lore": "A voz se ouve melhor debaixo d’água. Na pedra junto à queda, Iara penteia os cabelos e ensina a primeira nota. Para ouvir a segunda, você terá de encontrar um aluno do rio.",
      "capitulos": [
        {
          "titulo": "O chamado das águas",
          "objetivo": "Percorra 5 rotas de Água diferentes.",
          "recompensa": "+4 movimentos, +2 de evolução e travessias de Água sem penalidade até o fim da missão."
        },
        {
          "titulo": "O encanto da sereia",
          "objetivo": "Capture uma criatura de Água. Neste capítulo, em encontro de pilha, veja até 3 cartas, enfrente uma e devolva as demais ao fundo.",
          "recompensa": "Evolua uma criatura gratuitamente, mesmo longe do santuário. Ganhe 3 de Compra e o Canto da Iara."
        },
        {
          "titulo": "A melodia irresistível",
          "objetivo": "Em casa de Água, uma vez por turno, atraia um rival a até 5 casas. Consiga 2 deslocamentos. O alvo rola D12. De 1 a 6 anda até 3 casas em sua direção, de 7 a 9 anda 1 e de 10 a 12 resiste.",
          "recompensa": "Escolha 1 relíquia entre 3 e 1 poção entre 3. Ganhe 4 de evolução e 10 de ouro."
        }
      ],
      "interferencia": "Anuncie III. O canto não custa passos, não afeta santuários nem atravessa bloqueios. Ao se encontrarem, pode desafiar. Quem derrubar uma criatura sua silencia o canto no seu próximo turno. O canto acaba com a missão.",
      "artefato": 5,
      "extra": null,
      "capa": "capas/05.png"
    },
    {
      "id": 6,
      "nome": "O julgamento do Boitatá",
      "dificuldade": "Lendária",
      "mapas": "M",
      "tema": "Guardião",
      "moedas": 50,
      "lore": "Uma serpente de mil olhos guarda o último ipê verde. Cada olho reflete um lugar que ainda pode ser salvo. Quando a árvore pega fogo por dentro, você entende por que o Boitatá chamou justamente você.",
      "capitulos": [
        {
          "titulo": "Aceiro de folhas",
          "objetivo": "Marque os 2 descansos mais próximos com fogo. Em uma dessas casas, gaste 1 de Compra para apagar o foco.",
          "recompensa": "Receba um cantil de chuva com 2 usos. Cada uso apaga um foco adjacente de graça."
        },
        {
          "titulo": "A língua da chama",
          "objetivo": "Vença uma selvagem de Fogo. Para esta prova, revele a primeira de Fogo da pilha básica num encontro de pilha e reembaralhe o restante.",
          "recompensa": "Cure toda a equipe. Escolha uma líder para resistir aos primeiros 2 de dano do guardião."
        },
        {
          "titulo": "O olho que não dorme",
          "objetivo": "No primeiro foco apagado por você, desafie e vença o Boitatá da Cinza. Use a ficha de prova do livro.",
          "recompensa": "Apague os focos. Escolha entre evoluir de graça no próximo santuário ou receber 1 relíquia entre 4."
        }
      ],
      "interferencia": "Anuncie os focos. A cada rodada, o fogo se espalha para uma vizinha neutra, até 4 focos. A entrada custa +1 passo. Outros podem apagar por 1 de Compra e ganhar 2 de ouro, ou ocupar a clareira e desafiá-lo.",
      "artefato": 6,
      "extra": {
        "artefato": 33,
        "feito": "Vença o guardião com no máximo uma casa em chamas."
      },
      "capa": "capas/06.png"
    },
    {
      "id": 7,
      "nome": "O minuto do uirapuru",
      "dificuldade": "Comum",
      "mapas": "ML",
      "tema": "Exploração",
      "moedas": 15,
      "lore": "Dona Nena consegue ouvir o uirapuru uma vez por ano. Desta vez o relógio da cozinha engoliu o minuto do canto. Ela lhe empresta o ponteiro mais fino para buscá-lo.",
      "capitulos": [
        {
          "titulo": "A mata prende o fôlego",
          "objetivo": "Passe por 2 casas neutras distintas sem iniciar duelo entre elas.",
          "recompensa": "Espie as 3 cartas do topo do baralho de ação e reorganize-as."
        },
        {
          "titulo": "A nota roubada",
          "objetivo": "Termine um turno em um descanso sem ter atacado um jogador nesse turno.",
          "recompensa": "Cure 2 de uma reserva e guarde até 2 movimentos não usados para o próximo turno."
        },
        {
          "titulo": "De volta ao relógio",
          "objetivo": "Visite um comerciante e pague 1 de Compra adicional para consertar o ponteiro.",
          "recompensa": "Escolha uma carta de ação de custo até 4 da vitrine. Coloque-a no topo do seu baralho sem pagar."
        }
      ],
      "interferencia": "Um rival que terminar o turno no descanso escolhido espanta o pássaro dali até a rodada seguinte. Marque outro descanso ou espere o canto voltar.",
      "artefato": 7,
      "extra": null,
      "capa": "capas/07.png"
    },
    {
      "id": 8,
      "nome": "O novelo da Matinta",
      "dificuldade": "Rara",
      "mapas": "MLS",
      "tema": "Informação",
      "moedas": 25,
      "lore": "Três telhas quebradas, três nós em uma linha e um assobio que muda de janela. A Matinta virá de manhã cobrar o que lhe prometeram. O problema é descobrir quem fez a promessa.",
      "capitulos": [
        {
          "titulo": "Um fio na janela",
          "objetivo": "Use uma carta ou habilidade que revele o topo de um baralho. Em vez disso, pode pagar 2 de Compra num comerciante para espiar seu próprio topo.",
          "recompensa": "Marque até duas ofertas. Até seu próximo turno, cada uma custa 1 a menos para você."
        },
        {
          "titulo": "A promessa",
          "objetivo": "Adquira uma das ofertas marcadas ou a reposição de uma delas.",
          "recompensa": "Ao entrar em III, passe uma carta de ação da sua mão para o topo do seu baralho e compre outra do fundo."
        },
        {
          "titulo": "Antes do amanhecer",
          "objetivo": "Termine um turno com a carta adquirida no descarte pessoal. Use-a ou descarte-a legalmente.",
          "recompensa": "Retire do seu baralho de ação uma penalidade inicial que esteja no descarte ou ganhe 6 de ouro."
        }
      ],
      "interferencia": "Os rivais veem as marcas e podem comprar antes de você. Se uma oferta marcada sair, o espaço continua marcado para a reposição, sem o desconto.",
      "artefato": 8,
      "extra": null,
      "capa": "capas/08.png"
    },
    {
      "id": 9,
      "nome": "O chapéu no remanso",
      "dificuldade": "Rara",
      "mapas": "L",
      "tema": "Travessia",
      "moedas": 25,
      "lore": "O Boto deixou um chapéu na canoa e um convite costurado no forro. A festa acontece na outra margem, mas o endereço só se lê quando a água baixa.",
      "capitulos": [
        {
          "titulo": "O bilhete molhado",
          "objetivo": "Na cheia, atravesse de canoa.",
          "recompensa": "Guarde uma passagem gratuita de canoa, válida para uma cheia futura."
        },
        {
          "titulo": "Tinta de vazante",
          "objetivo": "Na vazante, faça uma busca em uma margem ainda não explorada.",
          "recompensa": "Escolha 1 entre 3 poções. Pode beber a escolhida agora se o efeito for válido."
        },
        {
          "titulo": "O par que faltava",
          "objetivo": "Chegue a pé a um porto fora do par usado em I e pague 2 de ouro aos músicos.",
          "recompensa": "Recupere uma ação de custo até 6 do descarte para a mão e ganhe 1 de movimento para deixar o porto."
        }
      ],
      "interferencia": "Um rival pode vasculhar a margem antes de você. A marca desaparece na próxima vazante. A passagem de I pode ser usada para mudar de plano.",
      "artefato": 9,
      "extra": {
        "artefato": 34,
        "feito": "Chegue ao último porto sem sofrer dano na líder durante III."
      },
      "capa": "capas/09.png"
    },
    {
      "id": 10,
      "nome": "As luzes do barqueiro",
      "dificuldade": "Épica",
      "mapas": "L",
      "tema": "Escolta",
      "moedas": 35,
      "lore": "Cada lanterna carrega um nome que o lago esqueceu. O barqueiro só aceita passageiros que prometam levar uma luz acesa até a margem onde aquele nome nasceu.",
      "capitulos": [
        {
          "titulo": "O pavio",
          "objetivo": "Acenda a lanterna em um porto por 1 de Compra. Escolha como destino um porto que não seja o seu par de canoa.",
          "recompensa": "Ganhe 1 de Preparo e escolha uma reserva para curar 3."
        },
        {
          "titulo": "A travessia escura",
          "objetivo": "Com a luz acesa, vença uma batalha fora de santuário ou atravesse 3 trechos diferentes de Água.",
          "recompensa": "Por uma vez, atravesse uma rota de Água por 0 movimento. Resolva o encontro de chegada."
        },
        {
          "titulo": "A outra margem",
          "objetivo": "Chegue ao porto marcado com a lanterna acesa e entregue-a por 1 de Compra.",
          "recompensa": "Consulte 4 cartas de ação do topo do baralho de ofertas. Compre uma delas com desconto de 4 e devolva o restante ao fundo."
        }
      ],
      "interferencia": "Um rival que o derrote em duelo apaga o pavio. Reacenda-o em qualquer porto por 1 de Compra sem perder etapas concluídas. O destino fica público em III.",
      "artefato": 10,
      "extra": null,
      "capa": "capas/10.png"
    },
    {
      "id": 11,
      "nome": "O sino que bebeu a chuva",
      "dificuldade": "Rara",
      "mapas": "S",
      "tema": "Ofício",
      "moedas": 25,
      "lore": "A vila tem sino, mas ninguém ouve o toque desde a última estiagem. Um artesão lhe mostra a rachadura no bronze. Lá no fundo corre um fio de água, cantando baixo.",
      "capitulos": [
        {
          "titulo": "Bronze rachado",
          "objetivo": "Escave em uma duna. Guarde o fragmento de bronze da missão, além do resultado da escavação.",
          "recompensa": "Esvazie 1 água, se quiser, para ganhar 2 de Preparo. A próxima escavação não custa Compra."
        },
        {
          "titulo": "A têmpera",
          "objetivo": "Reabasteça numa fonte ativa e destine 1 água ao bronze. Um santuário não conta.",
          "recompensa": "Escolha um segundo fragmento. Cobre dá 4 de ouro, prata recupera uma ação do descarte para o topo."
        },
        {
          "titulo": "A primeira badalada",
          "objetivo": "Leve o bronze a um comerciante, abra a banca e entregue 3 de ouro ao artesão.",
          "recompensa": "Ganhe o direito de tocar o sino uma vez. No início de um turno, reative todas as fontes secas para todos até o fim da rodada e encha seu cantil."
        }
      ],
      "interferencia": "Ao entrar em III, anuncie o comerciante escolhido. Um rival pode ocupar a oficina até sair da casa. Espere ou leve o reparo a outra banca por mais 1 de ouro.",
      "artefato": 11,
      "extra": null,
      "capa": "capas/11.png"
    },
    {
      "id": 12,
      "nome": "A flor que abre ao meio-dia",
      "dificuldade": "Comum",
      "mapas": "S",
      "tema": "Sobrevivência",
      "moedas": 15,
      "lore": "A coruja guarda uma flor de mandacaru que desabrocha por um único instante. Levar a flor seria matá-la. Leve a cor dela até a rendeira que perdeu a visão.",
      "capitulos": [
        {
          "titulo": "A sede",
          "objetivo": "Beba do cantil e percorra ao menos uma rota nesse turno, depois de beber.",
          "recompensa": "Guarde 1 água de emergência fora do cantil. Use-a apenas quando ele estiver vazio."
        },
        {
          "titulo": "Pólen de sol",
          "objetivo": "De dia, termine o turno em uma casa neutra e marque a casa da flor.",
          "recompensa": "Receba 2 de Compra exclusivamente para interações no próximo turno."
        },
        {
          "titulo": "Renda amarela",
          "objetivo": "Em uma casa de descanso, pague 1 de Compra e entregue o pólen à rendeira.",
          "recompensa": "Receba 4 de ouro ou recupere uma poção usada, à escolha entre as duas primeiras do descarte."
        }
      ],
      "interferencia": "Se um rival alcançar a flor antes da entrega, o vento dispersa parte do pólen. A entrega passa a custar 1 água adicional, no máximo uma vez.",
      "artefato": 12,
      "extra": null,
      "capa": "capas/12.png"
    },
    {
      "id": 13,
      "nome": "O cavalo das sete velas",
      "dificuldade": "Rara",
      "mapas": "MLS",
      "tema": "Resgate",
      "moedas": 25,
      "lore": "Um cavalo sem cavaleiro espera diante da porteira. Onde bate o casco, acende uma vela. Uma mãe deixou no rancho o retrato do filho que procura. No verso, alguém desenhou sete pontos de luz.",
      "capitulos": [
        {
          "titulo": "Rastro de cera",
          "objetivo": "Visite 3 casas distintas a pé. Acenda nelas as primeiras velas.",
          "recompensa": "Escolha uma dessas casas para voltar de graça ao fim deste capítulo, se estiver a até 2 rotas abertas e sem combate obrigatório no trajeto."
        },
        {
          "titulo": "O que se perdeu",
          "objetivo": "Recupere uma ação do descarte por um efeito ou pague 2 de Compra em um descanso para pôr a carta do topo do descarte na mão. Acenda mais 3 velas.",
          "recompensa": "Guarde uma proteção que cancela a próxima perda de ouro causada por rival."
        },
        {
          "titulo": "A sétima vela",
          "objetivo": "Acenda a última vela em um santuário diferente daquele em que começou a partida, por 1 de Compra.",
          "recompensa": "Escolha 1 de 3 poções e retire uma ação de custo até 2 do descarte pessoal, se quiser."
        }
      ],
      "interferencia": "Em II, os rivais veem as três primeiras luzes. O primeiro que apagar uma ao passar recebe 1 de ouro. Para repô-la, visite uma quarta casa antes do ritual final.",
      "artefato": 13,
      "extra": null,
      "capa": "capas/13.png"
    },
    {
      "id": 14,
      "nome": "A estrela do meu boi",
      "dificuldade": "Rara",
      "mapas": "MLS",
      "tema": "Ritmo",
      "moedas": 25,
      "lore": "Sumiu a estrela da testa do boi. A costureira jura que viu a estrela dançar sozinha no terreiro. Para trazê-la de volta, a toada precisa atravessar o mapa sem perder o compasso.",
      "capitulos": [
        {
          "titulo": "Marcação",
          "objetivo": "Jogue, no mesmo turno, uma carta que dê movimento e outra que dê Compra, nessa ordem.",
          "recompensa": "Pegue a primeira carta do descarte pessoal que dê movimento e coloque-a no topo do baralho."
        },
        {
          "titulo": "O couro do tambor",
          "objetivo": "Gaste 1 de Preparo e 2 de ouro em um descanso para chamar os músicos.",
          "recompensa": "Compre até 3 cartas e devolva ao topo, em qualquer ordem, tantas quantas comprou menos uma."
        },
        {
          "titulo": "A volta do boi",
          "objetivo": "No mesmo turno, jogue 3 cartas, caminhe e termine em uma casa de comerciante ou santuário.",
          "recompensa": "Faça uma apresentação. Ganhe 2 de ouro por tipo de casa diferente visitado nesse turno, até 8. Cure 2 de cada reserva."
        }
      ],
      "interferencia": "Revele a casa de destino escolhida no começo de III. Na primeira vez que um rival ocupar o destino exato antes de você, desvie para outra casa do mesmo tipo ou pague 1 de Compra extra.",
      "artefato": 14,
      "extra": {
        "artefato": 35,
        "feito": "Na apresentação, use três cartas com nomes diferentes em sequência."
      },
      "capa": "capas/14.png"
    },
    {
      "id": 15,
      "nome": "A nascente de ouro frio",
      "dificuldade": "Épica",
      "mapas": "MS",
      "tema": "Gestão",
      "moedas": 35,
      "lore": "No fundo da serra, o ouro corre como água. Uma guardiã lhe oferece um punhado. Ao fechar a mão, você sente o frio das fontes que secariam se levasse tudo.",
      "capitulos": [
        {
          "titulo": "A pedra oca",
          "objetivo": "Compre uma ação de custo impresso 5 ou mais na vitrine.",
          "recompensa": "Ganhe uma ficha de troca. Uma vez, troque de graça uma oferta pela carta do topo da pilha."
        },
        {
          "titulo": "O peso da água",
          "objetivo": "Em uma casa neutra, enterre 4 de ouro por 1 de Compra. Coloque o marcador de nascente.",
          "recompensa": "Recupere 1 coração perdido, sem ultrapassar o total inicial, ou ganhe 2 de evolução."
        },
        {
          "titulo": "A promessa da serra",
          "objetivo": "Saia da nascente, passe por um comerciante e volte a ela sem ter comprado relíquias nesse percurso. Se comprar uma, reinicie só o percurso.",
          "recompensa": "Transforme até 6 de ouro em pontos de evolução na proporção de 2 para 1. Depois escolha uma ação de custo até 5 da vitrine gratuitamente."
        }
      ],
      "interferencia": "Um rival pode garimpar a nascente por 1 de Compra e receber 2 de ouro. Só o primeiro garimpo conta. Você deve devolver 1 de ouro à fonte antes de encerrar III.",
      "artefato": 15,
      "extra": null,
      "capa": "capas/15.png"
    },
    {
      "id": 16,
      "nome": "A trilha que volta sozinha",
      "dificuldade": "Comum",
      "mapas": "M",
      "tema": "Rotas",
      "moedas": 15,
      "lore": "Toda manhã a trilha termina na cozinha de seu Antero. Ele não se importa com o barro. O que o incomoda é servir café a caçadores que ainda nem saíram de casa.",
      "capitulos": [
        {
          "titulo": "Calcanhar na frente",
          "objetivo": "Cruze uma rota de Mata Fechada e marque a casa de onde saiu.",
          "recompensa": "Ganhe 1 de movimento agora e 1 no início do turno seguinte."
        },
        {
          "titulo": "O atalho errado",
          "objetivo": "Visite 3 casas distintas sem voltar à marcada. Se voltar cedo, reinicie as três visitas.",
          "recompensa": "Olhe a próxima selvagem básica. Você pode mandá-la ao fundo da pilha."
        },
        {
          "titulo": "Café passado",
          "objetivo": "Volte à casa marcada por uma rota diferente da primeira. Se ela só tiver uma entrada, retorne pela mesma.",
          "recompensa": "Ganhe um passe que paga a próxima abertura de baú e compre uma carta de ação."
        }
      ],
      "interferencia": "Um rival na casa marcada pode inverter uma placa. Para voltar, pague 1 passo a mais ou revele a primeira carta da mão. A placa só pode ser invertida uma vez.",
      "artefato": 16,
      "extra": null,
      "capa": "capas/16.png"
    },
    {
      "id": 17,
      "nome": "O pomar nas costas do mundo",
      "dificuldade": "Rara",
      "mapas": "M",
      "tema": "Suporte",
      "moedas": 25,
      "lore": "Um muçuã imenso cruza o vale tão devagar que uma floresta cresceu no casco. Seus frutos amadurecem quando duas criaturas diferentes dividem o trabalho de carregar as sementes.",
      "capitulos": [
        {
          "titulo": "Mãos na terra",
          "objetivo": "Termine um turno em um descanso. Escolha uma criatura para levar a semente.",
          "recompensa": "Cure a portadora em até 4 e receba um passe de captura comum com +1."
        },
        {
          "titulo": "A muda",
          "objetivo": "Troque a portadora por uma reserva na liderança. Se estiver sozinho, capture uma segunda criatura primeiro.",
          "recompensa": "A primeira troca de líder de seu próximo turno não consome a troca normal."
        },
        {
          "titulo": "O primeiro fruto",
          "objetivo": "Visite duas casas de Mata Fechada diferentes com líderes distintas, uma por casa.",
          "recompensa": "Escolha uma colheita. Cure até 5 de Resistência distribuídos entre a equipe ou ganhe 1 de evolução por criatura de pé."
        }
      ],
      "interferencia": "Se um rival derrubar a portadora, a semente passa à outra criatura. Se só sobrar uma, recupere ou capture uma companheira. As casas já visitadas continuam valendo.",
      "artefato": 17,
      "extra": {
        "artefato": 36,
        "feito": "Mantenha duas criaturas diferentes na equipe do início de II até a colheita."
      },
      "capa": "capas/17.png"
    },
    {
      "id": 18,
      "nome": "As irmãs da correnteza",
      "dificuldade": "Comum",
      "mapas": "L",
      "tema": "Resgate",
      "moedas": 15,
      "lore": "Uma ariranha bate uma pedra no casco da canoa. A irmã mergulhou atrás de uma bússola e ainda não voltou. Lá embaixo, a agulha aponta para a raiz que a prendeu.",
      "capitulos": [
        {
          "titulo": "O aviso",
          "objetivo": "Passe por um porto e marque seu par de canoa.",
          "recompensa": "Receba 2 passos que só podem ser usados em rotas de Água."
        },
        {
          "titulo": "O mergulho",
          "objetivo": "Atravesse uma rota de Água com uma criatura de pé na reserva ou gaste 1 de Preparo na travessia.",
          "recompensa": "Solte a raiz. Cure 3 de uma criatura e ganhe 1 de Compra para uma ação de porto."
        },
        {
          "titulo": "O norte",
          "objetivo": "Chegue ao porto marcado e pague 1 de Compra para reunir as irmãs.",
          "recompensa": "Uma vez nesta partida, faça uma busca na vazante sem marcar a margem. Ela precisa estar livre. Ganhe também 3 de ouro."
        }
      ],
      "interferencia": "Um rival que chegue primeiro pode cobrar 1 de ouro para emprestar a canoa. Recuse e chegue a pé. A cobrança não impede a entrega.",
      "artefato": 18,
      "extra": null,
      "capa": "capas/18.png"
    },
    {
      "id": 19,
      "nome": "O nome que a lua esqueceu",
      "dificuldade": "Lendária",
      "mapas": "L",
      "tema": "Naiá",
      "moedas": 50,
      "lore": "Nas noites de lua cheia, a vitória-régia escreve um nome na água. Cada remo apaga uma letra. Naiá pede que você guarde o reflexo até que ela consiga ler o próprio nome.",
      "capitulos": [
        {
          "titulo": "Um espelho partido",
          "objetivo": "Visite dois portos de pares diferentes. Recolha uma metade do espelho em cada um.",
          "recompensa": "No próximo confronto com Naiá, reduza o primeiro dano recebido em 2."
        },
        {
          "titulo": "A flor desperta",
          "objetivo": "Com Naiá desperta, cause dano a ela. Se já tiver sido vencida neste ciclo ou a espera passar de 2 rodadas, enfrente e vença o Reflexo de Naiá em um porto.",
          "recompensa": "Recupere a líder em até 5 e ganhe 2 de Preparo para a travessia final."
        },
        {
          "titulo": "O nome inteiro",
          "objetivo": "Na vazante, entregue as metades em dois portos distintos, por 1 de Compra cada. Não é uma busca.",
          "recompensa": "Receba a passagem da lua. Uma vez, troque de porto com seu par sem pagar, na cheia ou vazante. Escolha ainda uma relíquia entre 3."
        }
      ],
      "interferencia": "Outros podem derrubar Naiá antes de você. Se isso ocorrer, use a prova do Reflexo. Rivais também podem desafiar você nos portos. Entregas já feitas não se perdem.",
      "artefato": 19,
      "extra": {
        "artefato": 37,
        "feito": "Cause ao menos 5 de dano a Naiá antes do fim do confronto."
      },
      "capa": "capas/19.png"
    },
    {
      "id": 20,
      "nome": "A medida do dilúvio",
      "dificuldade": "Épica",
      "mapas": "L",
      "tema": "Risco",
      "moedas": 35,
      "lore": "Os moradores riscaram na parede a altura de cada cheia. Esta manhã, a última marca estava no teto. Um pirarucu de escamas rubras passou pela janela da escola levando o livro de chamada.",
      "capitulos": [
        {
          "titulo": "A régua",
          "objetivo": "Na vazante, faça uma busca e escolha uma das recompensas normais.",
          "recompensa": "Receba uma segunda recompensa de busca diferente da escolhida, se legal. Caso contrário, ganhe 1 de Preparo."
        },
        {
          "titulo": "A onda",
          "objetivo": "Na cheia, vença uma batalha iniciada em um porto ou em uma casa ligada a uma rota de Água.",
          "recompensa": "Ganhe uma escama de missão. Descarte-a para reduzir em 3 o dano de um golpe até concluir III."
        },
        {
          "titulo": "A escola flutuante",
          "objetivo": "Após a vitória, chegue a um santuário com 2 criaturas de pé ou com uma única criatura de vida cheia.",
          "recompensa": "Escolha uma carta de oferta de custo até 6 para o descarte ou uma poção e 5 de ouro. A escama não usada vale 2 de ouro."
        }
      ],
      "interferencia": "Ao iniciar III, revele o santuário escolhido. Um rival que vencer uma disputa de Poder contra você nesse trajeto pode inutilizar a escama. Você conserva o livro.",
      "artefato": 20,
      "extra": null,
      "capa": "capas/20.png"
    },
    {
      "id": 21,
      "nome": "O mapa do carcará",
      "dificuldade": "Comum",
      "mapas": "S",
      "tema": "Orientação",
      "moedas": 15,
      "lore": "O carcará voa em círculos sobre a mesma pedra. De perto, ela é só uma pedra. Vista do céu, sua sombra aponta para a única cacimba que ainda canta.",
      "capitulos": [
        {
          "titulo": "Voo baixo",
          "objetivo": "De dia, visite uma fonte ativa e deixe ali uma pena. Não precisa encher o cantil.",
          "recompensa": "Revele a próxima selvagem básica. Se a mantiver no topo, ganhe 1 de Preparo."
        },
        {
          "titulo": "Dois horizontes",
          "objetivo": "Passe de uma duna a outra de nome diferente, sem voltar à fonte entre as visitas.",
          "recompensa": "Na próxima vez que beber água, ganhe também 1 de Compra."
        },
        {
          "titulo": "A sombra da pedra",
          "objetivo": "À noite, regresse à fonte da pena ou a uma fonte permanente e pague 1 de Compra para traçar o mapa.",
          "recompensa": "Encha seu cantil. Marque uma fonte que você poderá usar mesmo na seca até o fim da partida."
        }
      ],
      "interferencia": "Um rival que visitar a fonte marcada pode levar a pena e ganhar 1 água. Se isso ocorrer, você precisará de uma fonte permanente em III.",
      "artefato": 21,
      "extra": null,
      "capa": "capas/21.png"
    },
    {
      "id": 22,
      "nome": "Os ossos que tocam sino",
      "dificuldade": "Lendária",
      "mapas": "S",
      "tema": "Cidade Soterrada",
      "moedas": 50,
      "lore": "Dois ossos batem um no outro debaixo da areia. O vaqueiro reconhece o toque do sino de sua vila, soterrada há trinta anos. Seu boi ainda faz a ronda pelas ruas.",
      "capitulos": [
        {
          "titulo": "Duas costelas",
          "objetivo": "Escave em 2 dunas diferentes. Guarde uma costela de missão por escavação, seja qual for o resultado.",
          "recompensa": "Uma vez nesta missão, escolha o resultado de sua escavação entre duas rolagens legais."
        },
        {
          "titulo": "O endereço enterrado",
          "objetivo": "Descubra a Cidade Soterrada ou visite a entrada já descoberta. Se após 2 turnos seus não houver entrada, marque a última duna escavada como ruína de prova.",
          "recompensa": "Receba 1 água e 2 de Preparo. A primeira tentativa de acesso ao guardião tem o custo de Compra pago."
        },
        {
          "titulo": "O vaqueiro e o boi",
          "objetivo": "Vença o Boi do Areal na cidade. Se já foi vencido, a cidade fechar ou você só tiver a ruína, vença o Eco do Areal na entrada marcada.",
          "recompensa": "Troque uma poção à sua escolha por uma relíquia grátis entre 4 ou escolha 1 poção entre 3 e 8 de ouro."
        }
      ],
      "interferencia": "O primeiro rival que chegar à entrada pode levar o combate principal. A prova do Eco não entrega o sino do mapa. Quem vencer a prova conserva o prêmio da missão.",
      "artefato": 22,
      "extra": {
        "artefato": 38,
        "feito": "Leve os dois ossos à cidade sem beber do cantil durante III."
      },
      "capa": "capas/22.png"
    },
    {
      "id": 23,
      "nome": "O último fole da caravana",
      "dificuldade": "Rara",
      "mapas": "S",
      "tema": "Caravana",
      "moedas": 25,
      "lore": "O sanfoneiro vendeu o fole para comprar água e agora a caravana anda fora do compasso. Cada burro carrega uma nota. O mais teimoso se recusa a sair do lugar antes da última.",
      "capitulos": [
        {
          "titulo": "Dois goles",
          "objetivo": "Reabasteça em uma fonte durante o dia e termine o turno com pelo menos 2 águas.",
          "recompensa": "Ganhe uma cantilena. Use-a uma vez para beber sem consumir água, respeitando o limite do turno."
        },
        {
          "titulo": "Preço de feira",
          "objetivo": "Troque 2 águas com a caravana pelo benefício normal de escambo.",
          "recompensa": "Reserve gratuitamente uma poção da banca atual, se aberta. Se não, revele 1 poção e reserve-a para III."
        },
        {
          "titulo": "O baile de volta",
          "objetivo": "Encontre a caravana em outra casa de comerciante e pague 2 de ouro para resgatar o fole.",
          "recompensa": "Receba a poção reservada e 1 de evolução por água no seu cantil, até 3. A água permanece com você."
        }
      ],
      "interferencia": "Durante III, um rival pode fazer escambo antes de você nessa rodada. Nesse caso, o músico já partiu. Pague 1 movimento para alcançá-lo ou espere a próxima parada.",
      "artefato": 23,
      "extra": null,
      "capa": "capas/23.png"
    },
    {
      "id": 24,
      "nome": "O risco branco no céu",
      "dificuldade": "Épica",
      "mapas": "MLS",
      "tema": "Previsão",
      "moedas": 35,
      "lore": "O lençol rasgado no varal anuncia desgraça, diz a vizinhança. A costureira discorda. As pontas da renda desenham exatamente o voo da coruja que viu a tempestade chegar.",
      "capitulos": [
        {
          "titulo": "A bainha",
          "objetivo": "Antes de uma disputa de Poder, anuncie se o seu primeiro D12 natural será baixo, de 1 a 6, ou alto, de 7 a 12. Acerte uma vez.",
          "recompensa": "Espie o topo de seu baralho e da pilha de ofertas. Escolha uma delas para mover a carta ao fundo."
        },
        {
          "titulo": "A asa que falta",
          "objetivo": "Escolha Defender e sobreviva a um golpe com redução de dano ou esquiva. Também vale vencer a disputa defendendo.",
          "recompensa": "Guarde uma pluma para repetir um D20 de Esquiva uma vez. Fique com a segunda rolagem."
        },
        {
          "titulo": "Depois do trovão",
          "objetivo": "Vença uma batalha depois de usar duas ações de combate diferentes nela. Se vencer na primeira troca, guarde uma meia vitória. Duas meias também servem.",
          "recompensa": "Escolha 2 entre 4 poções ou uma carta de ação à venda, de custo até 7, diretamente na mão."
        }
      ],
      "interferencia": "Em III, um rival pode fugir para negar a batalha. Uma fuga bem-sucedida do rival depois de duas trocas concede meia vitória. Você nunca precisa de um rival para avançar.",
      "artefato": 24,
      "extra": null,
      "capa": "capas/24.png"
    },
    {
      "id": 25,
      "nome": "A casa de uma porta só",
      "dificuldade": "Comum",
      "mapas": "MLS",
      "tema": "Construção",
      "moedas": 15,
      "lore": "O joão-de-barro escolheu um galho baixo para erguer a casa. Quando o vento vira, a entrada fica de frente para a chuva. Ele precisa levantar uma parede por dentro antes do próximo temporal.",
      "capitulos": [
        {
          "titulo": "Primeiro barro",
          "objetivo": "Visite uma casa neutra e gaste 1 de Compra para marcar o ninho.",
          "recompensa": "Reserve 1 ponto de Compra para uma interação de casa em um turno posterior."
        },
        {
          "titulo": "O corredor",
          "objetivo": "Saia do ninho, cruze 2 rotas distintas e use uma casa de descanso.",
          "recompensa": "Cure 2 da líder e olhe a carta do topo da pilha de poções. Deixe-a ou mande-a ao fundo."
        },
        {
          "titulo": "Uma porta seca",
          "objetivo": "Volte ao ninho por uma rota legal e descarte uma carta da mão como telha. Não ative seu texto.",
          "recompensa": "Por uma vez, ao encerrar seu turno numa casa neutra, resolva uma ação de descanso gratuita."
        }
      ],
      "interferencia": "Uma vez em II, um rival no ninho pode levar barro para ganhar 1 de Compra. Em III, entregue mais 1 de Compra ou uma segunda carta como telha.",
      "artefato": 25,
      "extra": null,
      "capa": "capas/25.png"
    },
    {
      "id": 26,
      "nome": "As três panelas da Cuca",
      "dificuldade": "Épica",
      "mapas": "MLS",
      "tema": "Alquimia",
      "moedas": 35,
      "lore": "O bilhete da Cuca manda ferver uma lembrança, uma mentira e uma coisa que ainda não aconteceu. As três panelas estão vazias, mas uma já cheira à sua infância.",
      "capitulos": [
        {
          "titulo": "A lembrança",
          "objetivo": "Em um descanso, pague 1 de Compra para separar do descarte uma carta de ação de valor impresso até 4. Iniciais valem 0. Ela fica na panela.",
          "recompensa": "Coloque uma poção aleatória na mochila. Se não houver espaço, pode trocá-la por outra."
        },
        {
          "titulo": "A mentira",
          "objetivo": "Em seu turno, descarte uma carta da mão sem ativá-la e anuncie um número de 0 a 9 como custo. Revele depois das apostas dos rivais.",
          "recompensa": "Recupere a carta de I para a mão. Quem acertar a aposta recebe o prêmio indicado abaixo."
        },
        {
          "titulo": "O amanhã",
          "objetivo": "Antes da compra de início de turno, nomeie uma carta presente no baralho pessoal. Se vier na mão inicial, conclua. Depois de duas tentativas sem acerto, escolha uma carta da mão e pague 2 de Compra para concluir.",
          "recompensa": "Escolha uma entre 3 ações da vitrine, sem limite de custo. Jogue-a agora e depois coloque-a em seu descarte."
        }
      ],
      "interferencia": "Em II, cada rival pode apostar 1 ouro em verdade ou mentira. Acerto devolve a aposta e rende 1 de ouro. Erro perde a aposta. Se alguém acertar, você deve revelar o nome escolhido em III.",
      "artefato": 26,
      "extra": {
        "artefato": 39,
        "feito": "Complete a receita sem descartar nenhuma carta de penalidade como ingrediente."
      },
      "capa": "capas/26.png"
    },
    {
      "id": 27,
      "nome": "A margem do Anhangá",
      "dificuldade": "Rara",
      "mapas": "ML",
      "tema": "Proteção",
      "moedas": 25,
      "lore": "Na margem oposta, um veado branco pisa onde as flechas iriam cair. O caçador baixa o arco e pede que você leve os filhotes para longe. Nenhum deles aceita cruzar primeiro.",
      "capitulos": [
        {
          "titulo": "O arco no chão",
          "objetivo": "Resolva uma batalha selvagem escolhendo Defender na primeira troca e mantendo a líder de pé. Fugir depois da primeira troca também vale.",
          "recompensa": "Na próxima fuga contra selvagem, some 2 às faces favoráveis do D12, até o limite de 12."
        },
        {
          "titulo": "A travessia",
          "objetivo": "Cruze uma rota de Água e uma de Mata Fechada sem iniciar um duelo entre elas. Se iniciar, repita as travessias.",
          "recompensa": "Receba um escudo de missão. Uma vez, reduza em 2 o dano a uma reserva."
        },
        {
          "titulo": "O último filhote",
          "objetivo": "Termine o turno em um descanso sem ter derrubado nenhuma criatura nesse turno. Se for desafiado, a defesa do território não conta como caça.",
          "recompensa": "Distribua 6 de cura entre criaturas de pé. Converta cada 2 de cura não usada em 1 de evolução."
        }
      ],
      "interferencia": "Um rival pode segui-lo até o descanso e desafiá-lo. Se fugir, procure outro descanso ou volte no turno seguinte. Santuários continuam protegidos.",
      "artefato": 27,
      "extra": null,
      "capa": "capas/27.png"
    },
    {
      "id": 28,
      "nome": "A volta do mundo",
      "dificuldade": "Rara",
      "mapas": "MLS",
      "tema": "Duelo",
      "moedas": 30,
      "lore": "O mestre risca um círculo na terra e pendura o berimbau no galho mais baixo. Quem entrar na roda precisará ouvir primeiro. A batida final pertence a quem souber mudar de ideia.",
      "capitulos": [
        {
          "titulo": "A ginga",
          "objetivo": "Em uma batalha, use Atacar e Defender em trocas diferentes. Se a batalha acabar antes, continue a sequência no próximo combate.",
          "recompensa": "Ganhe 2 de Preparo e veja a primeira carta da pilha selvagem básica."
        },
        {
          "titulo": "O contrapé",
          "objetivo": "Vença uma disputa de Poder ao defender ou esquive de um golpe. Guarde o marcador de ritmo.",
          "recompensa": "Na próxima batalha, sua primeira ação de Golpe preparado custa 1 de Preparo a menos."
        },
        {
          "titulo": "A roda aberta",
          "objetivo": "Desafie um rival e vença uma troca de Poder sem usar a mesma ação da sua troca anterior. Se ainda não houver troca nesse duelo, jogue uma primeiro. Um nocaute imediato também vale.",
          "recompensa": "Ganhe 5 de ouro e escolha uma carta do seu descarte para colocar na mão. Pode trocá-la pelo topo do baralho."
        }
      ],
      "interferencia": "O rival pode sair da roda fugindo. Após duas fugas de rivais em III, cumpra a mesma condição em um combate selvagem. Não há confronto em santuários.",
      "artefato": 28,
      "extra": null,
      "capa": "capas/28.png"
    },
    {
      "id": 29,
      "nome": "O rio que corre por baixo",
      "dificuldade": "Épica",
      "mapas": "MLS",
      "tema": "Cartografia",
      "moedas": 35,
      "lore": "Os peixes da vila começaram a cair nos poços das casas. Debaixo do chão, o Minhocão escava o leito de um segundo rio. Para salvá-lo, é preciso descobrir por onde ele respira.",
      "capitulos": [
        {
          "titulo": "Ouvido no chão",
          "objetivo": "Pague 1 de Compra em uma casa neutra para marcar a entrada. Caminhe por pelo menos 3 rotas diferentes e marque a saída em outra casa neutra.",
          "recompensa": "Ganhe um mapa sísmico. Revele as próximas 2 cartas de uma pilha selvagem liberada e escolha a ordem."
        },
        {
          "titulo": "A descarga",
          "objetivo": "Vença um encontro selvagem ou sobreviva a 3 trocas em uma mesma batalha. Depois, gaste 1 de Preparo em qualquer uma das marcas.",
          "recompensa": "Receba 2 de movimento que só valem para voltar à entrada ou saída, reduzindo a distância a cada passo."
        },
        {
          "titulo": "A passagem",
          "objetivo": "Parta de uma das marcas e chegue à outra por terra, sem teleportes nem canoas. Use pelo menos um trecho com penalidade impressa.",
          "recompensa": "Abra uma passagem pessoal de uso único entre as marcas. A viagem custa 1 movimento, respeita a chegada e não abre acessos trancados."
        }
      ],
      "interferencia": "Um rival pode fechar uma das saídas pagando 1 de Compra ali. Pague 1 de Preparo na chegada para reabri-la ou volte no próximo turno. Apenas um bloqueio por missão.",
      "artefato": 29,
      "extra": null,
      "capa": "capas/29.png"
    },
    {
      "id": 30,
      "nome": "A porta dos sete nomes",
      "dificuldade": "Lendária",
      "mapas": "MLS",
      "tema": "Encantos",
      "moedas": 50,
      "lore": "Na pedra mais velha do santuário há sete cavidades e uma frase que ninguém terminou de escrever. Toda vez que um Encanto encontra seu lugar, uma sílaba do nome da terra volta a soar.",
      "capitulos": [
        {
          "titulo": "A primeira sílaba",
          "objetivo": "Visite os dois santuários. Em cada um, gaste 1 de Compra para obter uma impressão do relevo.",
          "recompensa": "Espie em segredo a identidade de um Encanto no mapa. Se não houver nenhum no chão, ganhe 3 de ouro."
        },
        {
          "titulo": "A voz emprestada",
          "objetivo": "Consiga um Encanto ou, se já estiver carregando um, atravesse 2 rotas com ele. Se todos estiverem em mãos rivais, vença uma troca de Poder contra um portador para obter uma cópia do nome.",
          "recompensa": "Receba 1 de Preparo por santuário visitado em I e um passo extra no próximo turno."
        },
        {
          "titulo": "A porta aberta",
          "objetivo": "Em qualquer santuário, gaste 3 de Compra para fazer o ritual com o Encanto ou a cópia. O ritual não entrega nem consome o Encanto. Faça-o antes da entrega que encerraria o jogo.",
          "recompensa": "Escolha um destino neutro livre e teleporte-se já ou permaneça e receba 5 de Compra. Não revele o nome aos rivais."
        }
      ],
      "interferencia": "Anuncie III. Rivais podem interceptar o portador fora dos santuários. Se perder o Encanto, use a impressão que ficou na pedra e pague mais 2 de ouro no ritual. O adversário mantém o saque.",
      "artefato": 30,
      "extra": {
        "artefato": 40,
        "feito": "Conclua o ritual com os 3 corações iniciais intactos ou, em mesa personalizada, com o máximo inicial."
      },
      "capa": "capas/30.png"
    }
  ],
  "artefatos": [
    {
      "id": 1,
      "nome": "Nó de tucum",
      "tipo": "Vínculo",
      "efeito": "Após capturar uma criatura, cure até 3 de Resistência dela. Se já estiver ilesa, ganhe 1 de Preparo. Uma vez por turno.",
      "origem": 1
    },
    {
      "id": 2,
      "nome": "Balança de pedrinhas",
      "tipo": "Comércio",
      "efeito": "Na primeira compra de cada visita ao comerciante, pague 1 ouro a mais para reservar uma poção da banca. Na próxima visita, ela volta como quarta opção pelo preço normal. Só uma reserva.",
      "origem": 2
    },
    {
      "id": 3,
      "nome": "Calcanhar de imburana",
      "tipo": "Duelo",
      "efeito": "Quando um rival fugir de você, marque a casa. No seu próximo turno, o primeiro passo que encurtar a distância até esse rival custa 0. Depois, apague a marca.",
      "origem": 3
    },
    {
      "id": 4,
      "nome": "Rolha de redemoinho",
      "tipo": "Trapaça",
      "efeito": "Uma vez por rodada, quando um rival lhe impor perda de movimento, Compra ou Preparo, converta até 2 dessa perda em descarte de uma carta da mão. Sem carta, não há troca.",
      "origem": 4
    },
    {
      "id": 5,
      "nome": "Concha de duas vozes",
      "tipo": "Água",
      "efeito": "Uma vez por turno, ao cruzar uma rota de Água, escolha entre olhar a carta do topo do seu baralho ou ganhar 1 de movimento restrito à próxima rota de Água.",
      "origem": 5
    },
    {
      "id": 6,
      "nome": "Olho da última brasa",
      "tipo": "Batalha",
      "efeito": "Uma vez por batalha, após sofrer dano de um golpe, guarde 1 ponto desse dano como brasa, sem reduzir o dano recebido. Some a brasa ao seu próximo golpe nessa batalha.",
      "origem": 6
    },
    {
      "id": 7,
      "nome": "Pena de silêncio",
      "tipo": "Baralho",
      "efeito": "Uma vez por turno, após jogar sua terceira carta de ação, olhe as duas do topo do seu baralho. Devolva uma ao topo e a outra ao fundo.",
      "origem": 7
    },
    {
      "id": 8,
      "nome": "Carretel da Matinta",
      "tipo": "Trapaça",
      "efeito": "Uma vez por rodada, quando um rival olhar sua mão ou o topo do seu baralho, oculte uma dessas cartas à sua escolha. Compre 1 carta no início do seu próximo turno.",
      "origem": 8
    },
    {
      "id": 9,
      "nome": "Botão de madrepérola",
      "tipo": "Comércio",
      "efeito": "Após pagar por uma travessia ou uma ação de casa, troque até 2 de Compra restante por igual quantidade de ouro. Uma vez por turno.",
      "origem": 9
    },
    {
      "id": 10,
      "nome": "Lamparina de proa",
      "tipo": "Viagem",
      "efeito": "Uma vez por turno, antes de cruzar uma rota, declare a luz. Ignore a penalidade de Escuridão desse trecho ou olhe a primeira carta da pilha selvagem de primeira forma.",
      "origem": 10
    },
    {
      "id": 11,
      "nome": "Badalo de barro",
      "tipo": "Suporte",
      "efeito": "No começo do seu turno, se houver uma criatura ferida na reserva, cure 1 dela. Você pode abrir mão da cura para ganhar 1 de Preparo.",
      "origem": 11
    },
    {
      "id": 12,
      "nome": "Flor de um dia",
      "tipo": "Baralho",
      "efeito": "Uma vez por turno, ao comprar uma carta da vitrine que custe 5 ou mais pelo preço impresso, coloque-a no topo do seu baralho em vez do descarte.",
      "origem": 12
    },
    {
      "id": 13,
      "nome": "Ferradura de cera",
      "tipo": "Viagem",
      "efeito": "Uma vez por rodada, se terminar seu turno com movimento sobrando, guarde 1 passo. Use-o no próximo turno apenas para revisitar uma casa por onde já passou.",
      "origem": 13
    },
    {
      "id": 14,
      "nome": "Fita do amo",
      "tipo": "Duelo",
      "efeito": "Uma vez por duelo, antes da escolha das ações, anuncie Atacar em voz alta. Se atacar e o rival defender, receba 2 de Preparo após a troca, mesmo se perder a disputa.",
      "origem": 14
    },
    {
      "id": 15,
      "nome": "Veio de ouro frio",
      "tipo": "Comércio",
      "efeito": "Uma vez por visita, ao comprar uma relíquia, recupere 2 de ouro se ficar com saldo zero após pagar. A devolução ocorre depois de todos os descontos.",
      "origem": 15
    },
    {
      "id": 16,
      "nome": "Sola de volta",
      "tipo": "Viagem",
      "efeito": "Uma vez por turno, refaça seu último trecho no sentido inverso por 1 passo. A passagem precisa continuar legal. Resolva encontros obrigatórios normalmente.",
      "origem": 16
    },
    {
      "id": 17,
      "nome": "Casco de jardim",
      "tipo": "Defesa",
      "efeito": "Uma vez por rodada, quando sua líder sofreria dano fora de batalha, reduza-o em até 2. Este efeito não paga custos voluntários nem protege corações.",
      "origem": 17
    },
    {
      "id": 18,
      "nome": "Bússola das irmãs",
      "tipo": "Vínculo",
      "efeito": "Ao trocar a líder por uma reserva de elemento diferente, dê à nova líder +2 de Esquiva só na primeira troca da próxima batalha deste turno.",
      "origem": 18
    },
    {
      "id": 19,
      "nome": "Pétala que guarda a lua",
      "tipo": "Suporte",
      "efeito": "Uma vez por turno, após curar uma criatura, transfira até 2 pontos de cura excedente para outra criatura ferida da sua equipe.",
      "origem": 19
    },
    {
      "id": 20,
      "nome": "Escama da enchente",
      "tipo": "Defesa",
      "efeito": "Uma vez por batalha, se o adversário rolar dois D4 por vantagem elemental, force a repetição do maior antes de aplicar o dano. Recalcule o maior com o novo resultado.",
      "origem": 20
    },
    {
      "id": 21,
      "nome": "Cabaça de orvalho",
      "tipo": "Viagem",
      "efeito": "Uma vez por turno, após pagar uma penalidade de terreno, receba 1 de Compra, ou 1 água no Sertão. A água respeita o limite do cantil.",
      "origem": 21
    },
    {
      "id": 22,
      "nome": "Vértebra de marfim",
      "tipo": "Batalha",
      "efeito": "Uma vez por batalha, se a líder iniciar uma troca com até 2 de Resistência, escolha +2 de Poder ou +3 de Esquiva para essa troca, antes das ações.",
      "origem": 22
    },
    {
      "id": 23,
      "nome": "Alforje de duas bocas",
      "tipo": "Comércio",
      "efeito": "Na primeira compra de poção de cada visita, você pode devolver outra poção da mochila ao descarte do comerciante para abater 2 de ouro. Preço mínimo de 1.",
      "origem": 23
    },
    {
      "id": 24,
      "nome": "Pluma de trovão",
      "tipo": "Batalha",
      "efeito": "Uma vez por batalha, após empatar no D12 de Poder, ganhe +1 de Poder somente no relançamento seguinte. Se o empate persistir, o bônus acaba.",
      "origem": 24
    },
    {
      "id": 25,
      "nome": "Tijolo de canto",
      "tipo": "Baralho",
      "efeito": "Uma vez por turno, depois de descartar uma carta da mão por um efeito, guarde 1 de Compra para o turno seguinte. Esse ponto só paga uma interação de casa.",
      "origem": 25
    },
    {
      "id": 26,
      "nome": "Colher dos sonhos",
      "tipo": "Baralho",
      "efeito": "Uma vez por turno, antes de jogar a primeira carta, troque uma carta da mão pela do fundo do baralho. A carta devolvida vai para o fundo e não ativa seu efeito.",
      "origem": 26
    },
    {
      "id": 27,
      "nome": "Galhada de névoa",
      "tipo": "Defesa",
      "efeito": "Uma vez por rodada, ao aceitar um desafio sem carregar Encanto, receba 1 de Preparo. Se vencer a primeira troca de Poder, cure 1 da líder após a troca.",
      "origem": 27
    },
    {
      "id": 28,
      "nome": "Caxixi do contrapé",
      "tipo": "Duelo",
      "efeito": "Uma vez por batalha, ao esquivar com Defender, guarde o ritmo. Se escolher Atacar na troca seguinte dessa batalha, some +2 de Poder. Qualquer outra ação perde o ritmo.",
      "origem": 28
    },
    {
      "id": 29,
      "nome": "Dente do barranco",
      "tipo": "Viagem",
      "efeito": "Uma vez por turno, pague 1 de Preparo em vez do passo adicional de um trecho de Mata Fechada ou Escuridão. A entrada continua custando o movimento básico.",
      "origem": 29
    },
    {
      "id": 30,
      "nome": "Rosácea dos sete caminhos",
      "tipo": "Estratégia",
      "efeito": "No início do turno escolha um voto. Sem desafiar rivais, receba +1 de movimento. Sem comprar ofertas, receba +2 de Compra para casas. Você deve respeitar o voto até o fim do turno.",
      "origem": 30
    },
    {
      "id": 31,
      "nome": "Agulha do primeiro laço",
      "tipo": "Captura",
      "efeito": "Uma vez por turno, se uma captura comum falhar por exatamente 1 e você tiver 2 de Preparo, gaste-os para completar a captura. Não se aplica a míticas.",
      "origem": 1
    },
    {
      "id": 32,
      "nome": "Lacre do mascate",
      "tipo": "Comércio",
      "efeito": "Ao sair de um comerciante, pague 1 ouro para enviar uma relíquia não comprada ao fundo da pilha em vez do descarte. Receba 1 de movimento. Uma vez por turno.",
      "origem": 2
    },
    {
      "id": 33,
      "nome": "Cinza da chuva",
      "tipo": "Defesa",
      "efeito": "Uma vez por rodada, ao terminar uma batalha em pé, retire Sangramento ou Enraizamento de uma criatura da equipe. Se não houver nenhum dos dois, não gaste o uso.",
      "origem": 6
    },
    {
      "id": 34,
      "nome": "Apito de taquara",
      "tipo": "Vínculo",
      "efeito": "Uma vez por turno, depois de uma captura, você pode colocar a nova criatura na liderança sem consumir a troca normal. Respeite bloqueios de troca.",
      "origem": 9
    },
    {
      "id": 35,
      "nome": "Máscara de miçangas",
      "tipo": "Duelo",
      "efeito": "Uma vez por duelo, se o rival escolher Golpe preparado e você Defender, recupere 1 de Resistência da líder após a troca, apenas se ela continuar de pé.",
      "origem": 14
    },
    {
      "id": 36,
      "nome": "Peneira de estrelas",
      "tipo": "Baralho",
      "efeito": "Uma vez por turno, ao renovar uma oferta por efeito de carta, veja duas reposições. Escolha qual ocupa a vaga e coloque a outra no fundo da pilha.",
      "origem": 17
    },
    {
      "id": 37,
      "nome": "Semente da espera",
      "tipo": "Suporte",
      "efeito": "Quando encerrar o turno numa casa de descanso com toda a equipe de pé e ilesa, ganhe 1 ponto de evolução. Uma vez por rodada.",
      "origem": 19
    },
    {
      "id": 38,
      "nome": "Lenço do vaqueiro",
      "tipo": "Viagem",
      "efeito": "Uma vez por rodada, ao entrar numa casa ocupada por um rival fora de santuário, você pode renunciar a desafiá-lo pelo resto do turno para ganhar 1 passo.",
      "origem": 22
    },
    {
      "id": 39,
      "nome": "Cadarço de prata",
      "tipo": "Estratégia",
      "efeito": "Uma vez por turno, se gastar seu último ponto de movimento chegando a um santuário, ganhe 1 de Compra que só pode ser usado ali neste turno.",
      "origem": 26
    },
    {
      "id": 40,
      "nome": "Chave de quatro ventos",
      "tipo": "Estratégia",
      "efeito": "Uma vez por partida, em qualquer casa neutra, pague 2 de Compra e 2 de evolução para evoluir ali. Pague ainda o custo de evolução da criatura e respeite o limite por turno.",
      "origem": 30
    }
  ]
}
