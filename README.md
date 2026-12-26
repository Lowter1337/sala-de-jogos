# Nota Secreta

Jogo de festa para 2 a 10 pessoas no navegador. Em cada rodada, todos recebem o mesmo tema. Só quem vai adivinhar fica sem ver a nota. Os demais escrevem exemplos que valem aquela nota. O anfitrião pode escolher de 2 a 30 rodadas ou manter uma vez por pessoa. A vez de adivinhar circula entre os jogadores.

O catálogo também inclui **Resposta Falsa**, para 3 a 8 pessoas. Todos inventam respostas para a mesma pergunta, votam na opção que acham verdadeira e ganham pontos por acertar ou enganar os amigos. O anfitrião pode escolher entre onze temas ou misturá-los e definir partidas de 4, 6 ou 8 rodadas.

Em **Quem Sou Eu?**, de 2 a 10 pessoas, cada jogador tenta adivinhar sua identidade com perguntas, palpites e dicas dos amigos. A vez continua rodando até o anfitrião encerrar a partida. As 312 cartas estão divididas em 14 temas, que podem ser combinados livremente.

Cada carta do Quem Sou Eu? tem uma imagem própria. As pessoas que dão dicas veem a imagem durante a rodada. Quem adivinha só a recebe na revelação. As licenças dos retratos e dos ícones estão em [Créditos das imagens](public/creditos-imagens.html).

No **Palavra Proibida**, de 2 a 10 pessoas, quem dá pistas vê uma palavra secreta e cinco termos proibidos. O anfitrião escolhe 4, 6, 8, 10 ou 12 rodadas de 45, 60, 90 ou 120 segundos.

No **Respostas Sem Perguntas**, de 2 a 8 pessoas, todos inventam uma pergunta para a mesma resposta. Em dupla, identificar a pergunta do outro entre duas da casa vale 1 ponto. A partir de três pessoas, todos votam anonimamente na favorita. A sala pode combinar temas e escolher 4, 6 ou 8 rodadas.

No **Duvido**, de 3 a 8 pessoas, os jogadores aumentam o lance sobre quantos itens conseguem citar. Quando alguém desafia, quem deu o último lance tem cinco segundos de preparação e depois monta a lista contra o relógio. As cartas com gabarito usam a mesma validação de apelidos e erros de digitação do Leilão. Nas demais, a sala vota. As partidas podem ter 4, 6 ou 8 rodadas.

No **Impostor**, de 4 a 8 pessoas, a turma recebe a mesma palavra secreta e uma pessoa blefa com a carta de impostor. Todos enviam três dicas, uma palavra por etapa, votam em um suspeito e o impostor tem um palpite antes da revelação. São 96 cartas em oito temas, com partidas de 4, 6 ou 8 rodadas.

No **Jogo do Limite**, de 2 a 10 pessoas, cada jogador escreve um palpite numérico em sua lousa. O melhor palpite sem ultrapassar a resposta recebe 1 ponto, incluindo cada jogador empatado. Há perguntas de curiosidades por tema, com partidas de 4, 6 ou 8 rodadas.

No **Jogo do Top 5**, com 4, 6 ou 8 pessoas, as duplas tentam revelar as cinco respostas antes de errar pela segunda vez. São 60 perguntas de variedades e futebol. O painel pode usar a Seleção da casa ou os votos das outras duplas.

No **Leilão de Conhecimento**, de 2 a 8 pessoas, cada jogador aumenta o lance ou passa. O maior lance tem 30 segundos para montar a lista. As cartas com gabarito aceitam apelidos cadastrados e pequenas diferenças de digitação quando há uma única correspondência provável. As demais usam votação da sala. Em caso de falha, o ponto vai para o segundo maior lance ou, se só houve um lance, para o último a passar.

As salas públicas aparecem no catálogo enquanto aguardam jogadores e o anfitrião está ativo. Quem entra pela lista só precisa informar um apelido. O anfitrião pode criar uma sala só por convite ou alterar a visibilidade na sala de espera.

## Rodar no computador

Com Node.js 22 ou superior, execute na pasta do app:

```powershell
node server.mjs
```

Abra o [catálogo em localhost:3000](http://localhost:3000) e escolha Nota Secreta. Para testar sozinho, use outra aba anônima para entrar na sala com um segundo apelido.

## Jogar com amigos pela internet

Hospede a pasta `nota-secreta` em um serviço que mantenha um processo Node.js ativo. Use `npm start` como comando de início. O app lê a porta da variável `PORT` fornecida pelo serviço. Use uma única instância e abra o endereço HTTPS do serviço para criar a sala. O botão **Copiar convite** usa esse mesmo endereço.

As salas ficam na memória e expiram após seis horas sem atividade de jogo. Reiniciar o servidor encerra as salas abertas. Durante a partida, recarregar a aba mantém o jogador na mesma sala.

**Quem Mente Melhor?** Para 3 a 8 pessoas. Cada participante apresenta duas mentiras e uma verdade, com afirmações próprias ou uma das 48 cartas da casa. O grupo pode fazer perguntas antes do voto secreto. Acertar vale 2 pontos e cada pessoa enganada vale 1 ponto para quem apresentou.

**Corrida das Pistas** para 2 a 8 pessoas. São 48 cartas originais com 5 pistas de valor decrescente. Cada pessoa pode passar ou usar seu único palpite, e cada acerto avança de 1 a 5 casas no tabuleiro. A sala pode escolher 15 ou 25 casas e um tema ou todos misturados.

**Temas em todos os jogos.** Escolha Pokémon, Futebol, Futebol brasileiro, Animes, Desenhos clássicos, Basquete, Séries, Filmes, ARK: Survival Evolved, SMITE, Mitologia, Jogos de videogame, Jogos de sobrevivência ou Cultura geek e quadrinhos. Na sala de espera, o anfitrião pode marcar um, vários ou todos os temas. A partida sorteia cartas dos temas marcados e alterna entre eles conforme há cartas disponíveis. O conteúdo é adaptado às regras de cada jogo. No Limite, os baralhos temáticos trazem curiosidades com respostas numéricas. Contas e Medidas pode ser selecionado separadamente. No Top 5, o ranking pode vir da seleção da casa ou da votação da sala.

**Linha do Tempo** para 2 a 8 pessoas. São 354 acontecimentos em 14 temas combináveis. Mitologia reúne 60 cartas de tradições grega, nórdica e egípcia, com anos de descobertas, publicações e adaptações. Posicione cada carta numa linha compartilhada antes do ano aparecer. Cada acerto vale 1 ponto e cartas do mesmo ano admitem mais de uma posição.

**O Intruso** para 2 a 8 pessoas. São 104 grupos em 13 temas combináveis, com o intruso sorteado. Vote na opção que foge da regra e ganhe 1 ponto. Quem acerta pode ganhar mais 1 ponto ao identificar a regra.

**Expedição ao Arquivo** para 2 a 8 pessoas. São 316 desafios em 15 temas combináveis. Navegue por seis salas, investigue em segredo, gaste fichas para publicar pistas ou reivindique documentos. No modo individual, vence quem cumprir primeiro a própria missão. O modo em duplas aceita 4, 6 ou 8 pessoas, permite montar ou sortear os pares e compartilha a missão, a coleção e as pistas das investigações apenas entre os parceiros.

**Duplas e equipes.** O anfitrião pode formar duplas ou duas equipes equilibradas nos jogos com placar individual. O placar coletivo soma os pontos de cada integrante. A Expedição ao Arquivo e o Top 5 usam as duplas nas próprias regras de jogo.

Em **Convites entre jogadores**, cada pessoa pode convidar alguém da sala. A dupla se forma quando o convite é aceito. Dá para recusar ou cancelar um convite e desfazer uma dupla até a partida começar. O sorteio continua disponível na sala de espera.

**Atlas dos Vínculos** é um jogo original de estratégia online para 2 a 6 pessoas, em disputa individual ou em duas equipes de 2 ou 3. Recrute 48 criaturas de quatro gerações e aposente equipamentos iniciais em áreas seguras. Conquiste selos, cumpra contratos pessoais, dispute carga em duelos e registre pontos nos abrigos. A mesma jazida volta a ficar disponível para o jogador três rodadas após a exploração. As partidas têm estimativas de 40, 75 ou 120 minutos, com número de rodadas ajustado ao tamanho da sala. O HUD foi pensado para computador, com rolagem no mapa para telas estreitas.

Cada uma das 48 criaturas tem uma evolução, que substitui a carta de origem no baralho e desbloqueia a habilidade de seu tipo. Os jogadores podem escolher uma criatura já jogada como líder para os duelos. A relação entre os tipos Raiz, Maré, Forja e Éter altera o dano antes da guarda.

## Salvar partidas entre reinícios do Render

Use um banco PostgreSQL externo para guardar as salas. O [Neon Free](https://neon.com/docs/introduction/plans) tem cotas de armazenamento, processamento e tráfego que permitem começar no plano gratuito. O [PostgreSQL gratuito do Render](https://render.com/docs/free#free-postgres) vence após 30 dias.

No serviço existente da Sala de Jogos no Render, configure o **Build Command** como `npm ci && node --check server.mjs`. Em **Environment**, crie a variável secreta `DATABASE_URL` com a URL de conexão fornecida pelo PostgreSQL e faça um deploy. O app cria a tabela na primeira operação. Salas criadas com o banco ligado podem ser retomadas pelo mesmo navegador após até sete dias sem atividade. Salas anteriores guardadas em memória ficam fora dessa migração.

Para teste local, execute `npm ci` e forneça `DATABASE_URL` ao iniciar o servidor. Sem essa variável, o servidor usa sessões em memória.
