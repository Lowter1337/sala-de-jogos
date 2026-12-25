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
  maquete: {
    difficulty: 'intermediate', title: 'A maquete do coreto', place: 'Feira de Ciências',
    brief: 'A maquete da praça saiu do laboratório às 17h10. A equipe precisa verificar os registros antes de acusar alguém.',
    suspects: [
      ['Luana', 'Estava no planetário explicando Saturno às 17h10.'],
      ['Miguel', 'Fiquei na sala de impressão preparando etiquetas às 17h10.'],
      ['Tânia', 'Às 17h10 eu recebia o grupo na entrada.'],
      ['Joel', 'Eu estava no pátio acompanhando o teste do carrinho às 17h10.'],
    ],
    rooms: [
      ['Entrada', 'Foto da recepção', 'A foto marcada às 17h10 mostra Tânia entregando crachás ao grupo.'],
      ['Planetário', 'Ficha anônima', 'Sem assinatura ou horário: “Vi um casaco prateado perto da maquete. Devia ser Luana.” A feira emprestou vários casacos iguais.'],
      ['Pátio', 'Vídeo do carrinho', 'Joel aparece ao lado do cronômetro do teste às 17h10.'],
      ['Cabine de som', 'Gravação sobre Saturno', 'Luana respondia a uma pergunta no planetário às 17h10. O relógio da cabine identifica o minuto.'],
      ['Sala de impressão', 'Ata da manutenção', 'A equipe da manutenção lacrou e esvaziou a sala de impressão das 17h às 17h25.'],
      ['Laboratório', 'Etiqueta da maquete', 'A etiqueta diz “Praça do Coreto”. A recepção usava o mesmo modelo de etiqueta para todas as exposições.'],
    ],
    suspect: 1, evidence: 4, falseClues: [[1, 'O bilhete tira uma conclusão pela roupa, que não identificava uma única pessoa. A gravação confirma onde Luana estava.']],
    why: 'Miguel disse que imprimia etiquetas às 17h10. A ata atesta que a sala permaneceu lacrada e vazia nesse horário.',
  },
  receita: {
    difficulty: 'intermediate', title: 'O caderno da festa', place: 'Festival da Cocada',
    brief: 'O caderno de receitas da família sumiu da exposição às 12h15.',
    suspects: [
      ['Ada', 'Eu estava na oficina de degustação às 12h15.'],
      ['Luan', 'Ajudava a fila do salão às 12h15.'],
      ['Neli', 'Às 12h15 entreguei o troféu do concurso no palco.'],
      ['Ravi', 'Detalhava as fichas do concurso na biblioteca às 12h15.'],
    ],
    rooms: [
      ['Recepção', 'Folha da fila', 'A coordenadora confirmou que Luan organizava a fila do salão às 12h15.'],
      ['Biblioteca', 'Agenda de reserva', 'Ravi reservou a mesa às 11h40. A agenda registra reservas, não confirma presença.'],
      ['Corredor', 'Bilhete no avental', 'Um bilhete afirma: “Ada saiu da degustação às 12h05.” O papel não tem assinatura e não explica quem escreveu.'],
      ['Palco', 'Vídeo da entrega', 'A transmissão mostra Neli entregando o troféu no palco às 12h15.'],
      ['Degustação', 'Vídeo da oficina', 'Ada apresentou a receita em uma transmissão contínua entre 12h05 e 12h20.'],
      ['Secretaria', 'Registro da reforma', 'Às 12h a biblioteca foi esvaziada e ficou fechada até as 13h. Nenhum participante permaneceu no local.'],
    ],
    suspect: 3, evidence: 5, falseClues: [[2, 'A transmissão mostra Ada na oficina durante todo o período. O bilhete contradiz o registro contínuo.']],
    why: 'Ravi afirmou que preenchia fichas na biblioteca às 12h15, quando o registro oficial aponta que ela estava vazia e fechada.',
  },
  medalha: {
    difficulty: 'intermediate', title: 'A medalha de papel', place: 'Festival do Bairro',
    brief: 'A medalha artesanal saiu da vitrine durante o intervalo das 14h20.',
    suspects: [
      ['Eva', 'Às 14h20 eu estava na sala de ensaio guardando os instrumentos.'],
      ['Vera', 'Eu montava as prateleiras da loja às 14h20.'],
      ['Ísis', 'Estava apresentando o concurso no pátio às 14h20.'],
      ['Dora', 'Eu distribuía as senhas no saguão às 14h20.'],
    ],
    rooms: [
      ['Saguão', 'Controle de senhas', 'Dora registrou a senha 42 às 14h20 na presença da coordenação.'],
      ['Pátio', 'Vídeo do concurso', 'A gravação das 14h20 mostra Ísis falando com o júri do pátio.'],
      ['Loja', 'Foto reenviada', 'Uma mensagem acusa Vera de aparecer ao fundo da vitrine às 14h20. No canto da própria foto consta o dia da montagem, dois dias antes do festival.'],
      ['Sala de ensaio', 'Aviso do encarregado', 'A sala foi lacrada às 14h e aberta às 14h45. A inspeção confirmou que estava vazia.'],
      ['Exposição', 'Recibo de devolução', 'A medalha foi retirada na semana anterior para uma foto e devolvida no mesmo dia.'],
      ['Estoque', 'Registro da montagem', 'Uma funcionária e a supervisora registraram Vera montando a prateleira da loja às 14h20.'],
    ],
    suspect: 0, evidence: 3, falseClues: [[2, 'A data na imagem é da montagem. Ela não mostra onde Vera estava no dia do sumiço.']],
    why: 'Eva disse que guardava instrumentos na sala de ensaio às 14h20. O encarregado registrou que ela estava lacrada e vazia.',
  },
  selo: {
    difficulty: 'advanced', title: 'O selo da inauguração', place: 'Arquivo Ferroviário',
    brief: 'O selo comemorativo sumiu da sala de arquivo às 20h10. Os registros usam códigos, e há anotações sem assinatura.',
    suspects: [
      ['Lina', 'Eu atendia a fila da bilheteria às 20h10.'],
      ['Neto', 'Eu estava no palco fazendo o anúncio das 20h10.'],
      ['Ari', 'Eu estava no café às 20h10 preparando a bandeja.'],
      ['Sueli', 'Eu organizava os mapas da sala de leitura às 20h10.'],
    ],
    rooms: [
      ['Recepção', 'Bilhete sem assinatura', '“A credencial C-7 era de Lina. Procurem na bilheteria.” O bilhete não traz número de protocolo.'],
      ['Bilheteria', 'Gravação do caixa', 'Lina aparece na filmagem contínua da bilheteria das 20h05 às 20h15.'],
      ['Sala de arquivo', 'Livro de entrada', 'Às 20h10, o portador da credencial C-7 assinou entrada na sala de arquivo. A arquivista conferiu o rosto com a foto da credencial. O livro não registra o nome.'],
      ['Palco', 'Áudio da programação', 'Neto fez o anúncio no palco às 20h10. A transmissão foi ao vivo.'],
      ['Administração', 'Cadastro assinado das credenciais', 'C-7 corresponde a Ari, com foto conferida. A emissão foi única naquele dia. A credencial de Lina foi B-2.'],
      ['Sala de leitura', 'Protocolo de mapas', 'Sueli e a atendente assinaram a conferência dos mapas na sala de leitura às 20h10.'],
    ],
    suspect: 2, evidence: [2, 4], falseClues: [[0, 'O cadastro assinado contradiz o bilhete. A credencial de Lina era B-2.']],
    why: 'O livro localiza a pessoa de credencial C-7 na sala de arquivo às 20h10. O cadastro identifica essa pessoa como Ari, que afirmou estar no café.',
  },
  cartaz: {
    difficulty: 'advanced', title: 'O cartaz desaparecido', place: 'Mostra da Meia-Noite',
    brief: 'O cartaz original sumiu da galeria às 18h30 pelo horário oficial. Algumas câmeras usam o relógio local.',
    suspects: [
      ['Téo', 'Às 18h30 eu estava no café entregando o pedido da mesa 2.'],
      ['Iara', 'Eu cheguei à galeria só às 18h42. Às 18h30 estava no pátio.'],
      ['Moara', 'Eu mediava a conversa na sala de leitura às 18h30.'],
      ['Dinho', 'Às 18h30 eu conferia os bilhetes na entrada.'],
    ],
    rooms: [
      ['Entrada', 'Conferência de bilhetes', 'Dinho e a coordenadora registraram juntos o último grupo às 18h30.'],
      ['Pátio', 'Captura cortada', 'Uma foto reenviada diz “Iara no pátio às 18h30”, mas no calendário visível no canto aparece a data do ensaio de ontem.'],
      ['Galeria', 'Imagem original da galeria', 'Uma gravação mostra Iara entrando na galeria quando o relógio da câmera exibe 18h42. A data é a de hoje.'],
      ['Café', 'Canhoto da mesa 2', 'Às 18h30, Téo entregou o pedido na mesa. O gerente e a cliente confirmaram o horário oficial.'],
      ['Sala de leitura', 'Áudio da conversa', 'Moara respondia ao público às 18h30, horário indicado na transmissão ao vivo.'],
      ['Controle', 'Relatório de sincronização', 'Comparada ao relógio oficial, a câmera da galeria estava adiantada exatamente 12 minutos durante toda a mostra.'],
    ],
    suspect: 1, evidence: [2, 5], falseClues: [[1, 'A data visível é a do ensaio. A foto não serve como álibi para o dia do sumiço.']],
    why: 'A imagem mostra Iara na galeria às 18h42 da câmera. O relatório manda subtrair 12 minutos: eram 18h30 oficiais, quando Iara disse estar no pátio.',
  },
  fita: {
    difficulty: 'advanced', title: 'A fita da final', place: 'Festival do Fliperama',
    brief: 'A fita com a gravação da final desapareceu da cabine às 22h20. Os acompanhantes foram orientados a usar apelidos de crachá.',
    suspects: [
      ['Beto', 'Fiquei na sala da final comemorando às 22h20. Nem fui à cabine.'],
      ['Jana', 'Às 22h20 eu estava na praça de alimentação distribuindo água.'],
      ['Noa', 'Às 22h20 eu avisava os resultados na sala da final.'],
      ['Gil', 'Estava na mesa de troféus fazendo a entrega das 22h20.'],
    ],
    rooms: [
      ['Saguão', 'Mapa dos apelidos', 'Mapa improvisado sem carimbo: “Faísca = Jana”. Há um aviso na recepção para consultar o credenciamento oficial.'],
      ['Credenciamento', 'Cadastro oficial dos crachás', 'Faísca é o apelido exclusivo de Beto. Jana usava Sete, e os crachás foram conferidos contra as fotos.'],
      ['Praça de alimentação', 'Depoimento da copeira', 'Às 22h20, Jana entregou a última caixa de água ao balcão da praça.'],
      ['Cabine', 'Depoimento do técnico', 'Às 22h20, a pessoa com crachá Faísca entrou na cabine. O técnico reconheceu a pessoa da foto no crachá, mas não sabia o nome.'],
      ['Sala da final', 'Transmissão do resultado', 'Noa anunciou os resultados às 22h20. A gravação mostra apenas a área do microfone.'],
      ['Mesa de troféus', 'Recibo do troféu', 'Gil assinou a entrega às 22h20 na mesa de troféus, junto da vencedora.'],
    ],
    suspect: 0, evidence: [1, 3], falseClues: [[0, 'A informação do mapa improvisado diverge do cadastro oficial. Jana usava o apelido Sete.']],
    why: 'O técnico situou Faísca na cabine às 22h20. O cadastro prova que Faísca era Beto, que afirmou estar na sala da final.',
  },
};

const alibiLinks = [[1, 2], [0, 3, 4], [0, 4, 5], [1, 4], [1, 2, 3, 5], [2, 4]];
const alibiAttempts = 3;
const alibiRelations = new Set(['question', 'supports', 'contradicts']);
const alibiLevels = { beginner: 'Iniciante', intermediate: 'Intermediário', advanced: 'Avançado' };
const alibiLevel = dossier => dossier.difficulty ?? 'beginner';
const alibiProof = dossier => Array.isArray(dossier.evidence) ? dossier.evidence : [dossier.evidence];

const alibiReconstructions = {
  taça: { support: [[0, 1], [2, 3], [3, 4]], events: [
    ['20:45', 'Davi aparece de casaco na foto da premiação.', [5]],
    ['20:50', 'O zelador tranca o vestiário. A sala fica fechada até 21h10.', [2]],
    ['20:58', 'A taça ainda está na estante.', [0]],
    ['21:00', 'A taça desaparece. Nara fecha o caixa, Celina está no ar e Breno recebe o ônibus.', [1, 3, 4]],
    ['21:02', 'A ausência da taça é registrada.', [0]],
  ] },
  rolo: { support: [[0, 0], [2, 1], [3, 2]], events: [
    ['18:00', 'O ensaio começa. Ele termina antes das 18h40.', [3]],
    ['19:00', 'A sala de ensaio é fechada e fica vazia até 20h.', [4]],
    ['19:30', 'O rolo some. Lia está no saguão, Helena atende no café e Ícaro recebe os cartazes no pátio.', [0, 1, 2]],
    ['20:00', 'Termina a interdição da sala de ensaio.', [4]],
  ] },
  quadro: { support: [[0, 1], [2, 3], [3, 0]], events: [
    ['13:00', 'A cadeira prevista para a leitura é colocada no jardim.', [2]],
    ['14:50', 'A chuva fecha o jardim e cancela a leitura.', [4]],
    ['15:10', 'O quadro é trocado. Fátima está na oficina, Malu guia a visita e João atende no balcão.', [0, 1, 3]],
    ['16:00', 'Termina o fechamento do jardim.', [4]],
  ] },
  disco: { support: [[1, 1], [2, 3], [3, 0]], events: [
    ['23:00', 'O estúdio externo é fechado e fica vazio até a meia-noite.', [4]],
    ['23:40', 'O disco some. Rosa atende no ar, Gil revisa a pauta e Cris recebe o convidado.', [0, 1, 3]],
  ] },
  bandeira: { support: [[0, 1], [2, 3], [3, 5]], events: [
    ['17:00', 'Uma cópia do mapa do cortejo já está na entrada.', [0]],
    ['18:00', 'O palco é isolado por atraso na montagem.', [4]],
    ['18:20', 'A bandeira some. Jéssica está no caixa, Cida toca no camarim e Leo entrega o mapa.', [1, 3, 5]],
    ['18:35', 'Termina o isolamento do palco.', [4]],
  ] },
  origami: { support: [[0, 1], [2, 3], [3, 0]], events: [
    ['14:00', 'Nino retira papel. A lista registra apenas o material.', [2]],
    ['15:50', 'A oficina é esvaziada e trancada.', [4]],
    ['16:05', 'O troféu some. Bia está no auditório, Aline assina a súmula e Tomás troca os ingressos.', [0, 1, 3]],
    ['16:30', 'Termina o fechamento da oficina.', [4]],
  ] },
  maquete: { support: [[0, 3], [2, 0], [3, 2]], events: [
    ['17:00', 'A manutenção fecha a sala de impressão.', [4]],
    ['17:10', 'A maquete sai do laboratório. Luana está no planetário, Tânia na entrada e Joel no pátio.', [0, 2, 3]],
    ['17:25', 'Termina o fechamento da sala de impressão.', [4]],
  ] },
  receita: { support: [[0, 4], [1, 0], [2, 3]], events: [
    ['11:40', 'Ravi reserva uma mesa. A reserva não registra presença.', [1]],
    ['12:00', 'A biblioteca é esvaziada e fechada.', [5]],
    ['12:05', 'Ada começa a apresentação na oficina.', [4]],
    ['12:15', 'O caderno some. Ada segue na oficina, Luan atende o salão e Neli entrega o troféu.', [0, 3, 4]],
    ['12:20', 'Termina a transmissão da oficina.', [4]],
    ['13:00', 'Termina o fechamento da biblioteca.', [5]],
  ] },
  medalha: { support: [[1, 5], [2, 1], [3, 0]], events: [
    ['14:00', 'A sala de ensaio é lacrada e fica vazia.', [3]],
    ['14:20', 'A medalha some. Vera está na loja, Ísis apresenta o concurso e Dora distribui senhas.', [0, 1, 5]],
    ['14:45', 'A sala de ensaio é aberta.', [3]],
  ] },
  selo: { support: [[0, 1], [1, 3], [3, 5]], events: [
    ['20:05', 'Começa o trecho contínuo da filmagem de Lina na bilheteria.', [1]],
    ['20:10', 'O selo some. Ari entra no arquivo com a credencial C-7. Neto anuncia no palco e Sueli confere mapas.', [2, 3, 4, 5]],
    ['20:15', 'Termina o trecho da filmagem da bilheteria.', [1]],
  ] },
  cartaz: { support: [[0, 3], [2, 4], [3, 0]], clock: [2, '18:42', '18:30'], events: [
    ['18:30', 'O cartaz some. Iara entra na galeria. A câmera marca 18h42 porque está 12 minutos adiantada.', [2, 5]],
    ['18:30', 'Téo entrega o pedido, Moara responde ao público e Dinho confere os bilhetes.', [0, 3, 4]],
  ] },
  fita: { support: [[1, 2], [2, 4], [3, 5]], events: [
    ['22:20', 'A fita some. Beto, registrado como Faísca, entra na cabine.', [1, 3]],
    ['22:20', 'Jana entrega água, Noa anuncia o resultado e Gil entrega o troféu.', [2, 4, 5]],
  ] },
};

function alibiAssessLink(link, dossier, reconstruction, suspects) {
  const suspect = suspects[link.suspect];
  const proof = alibiProof(dossier);
  const falseClue = dossier.falseClues?.find(([id]) => id === link.clue);
  const support = reconstruction.support.find(([, id]) => id === link.clue);
  const result = (status, reason) => ({ id: link.id, status, reason });
  if (falseClue) return result(link.relation === 'question' ? 'good' : 'revise', falseClue[1]);
  if (proof.includes(link.clue) && suspect === dossier.suspect) {
    if (link.relation === 'supports') return result('revise', 'A evidência faz parte da contradição do depoimento, em vez de sustentar o álibi.');
    return proof.length > 1 ? result('partial', 'A pista é parte da prova. Ela precisa ser cruzada com a outra evidência destacada na revelação.')
      : result('good', dossier.why);
  }
  if (support?.[0] === suspect) return link.relation === 'contradicts'
    ? result('revise', 'O registro confirma a presença desta pessoa no local e horário declarados.')
    : result('good', 'O registro sustenta o álibi desta pessoa no horário investigado.');
  if (support) return result('open', 'O registro confirma o álibi de outra pessoa. Sozinho, ele não resolve este vínculo.');
  return result('open', 'O dossiê não permite confirmar essa ligação entre a pista e a pessoa.');
}

function alibiAssessTime(event, reconstruction, dossier) {
  if (event.clue === null) return { id: event.id, status: 'open', reason: 'Compare a anotação com a cronologia oficial. Nenhuma fonte foi vinculada.' };
  const [clockId, reported, official] = reconstruction.clock ?? [];
  if (event.clue === clockId && event.time === reported) {
    return { id: event.id, status: 'revise', reason: 'O relógio da câmera estava adiantado. No horário oficial, eram ' + official + '.' };
  }
  const falseClue = dossier.falseClues?.find(([id]) => id === event.clue);
  if (falseClue) return { id: event.id, status: 'revise', reason: falseClue[1] };
  const matches = reconstruction.events.some(([time, , clues]) => time === event.time && clues.includes(event.clue));
  return { id: event.id, status: matches ? 'good' : 'open', reason: matches
    ? 'O horário coincide com o registro ligado a essa pista. Compare a descrição com o acontecimento oficial.'
    : 'O dossiê não confirma esse horário para a pista vinculada. Confira se é outro acontecimento ou apenas uma estimativa.' };
}

function alibiReplayRecord(match, team, kind, player, details = {}) {
  const replay = team.replay;
  if (!replay) return;
  if (replay.steps.length >= 150) {
    replay.steps.splice(1, 1);
    replay.omitted++;
  }
  replay.steps.push({ kind, elapsed: Math.max(0, Date.now() - match.startedAt), player, ...details });
}

function alibiReconstruct(match, team, dossier) {
  const narrative = alibiReconstructions[match.case];
  const proof = alibiProof(dossier);
  const board = team.board ?? { links: [], timeline: [] };
  return {
    replay: team.replay ? {
      omitted: team.replay.omitted,
      steps: [...team.replay.steps, { kind: 'finish', elapsed: Math.max(0, (match.finishedAt ?? Date.now()) - match.startedAt) }],
    } : undefined,
    events: narrative.events.map(([time, text, clues]) => ({ time, text, clues })),
    links: board.links.map(link => alibiAssessLink(link, dossier, narrative, match.suspects)),
    timeline: board.timeline.map(event => alibiAssessTime(event, narrative, dossier)),
    verdicts: team.tried.map(entry => {
      const [index, values] = entry.split(':');
      const suspect = Number(index);
      const evidence = values.split(',').map(Number);
      const correctSuspect = match.suspects[suspect] === dossier.suspect;
      return { suspect, evidence, correctSuspect, correctEvidence: proof.every(id => evidence.includes(id)) };
    }),
  };
}

export function alibiView(room, player) {
  if (room.phase === 'lobby') return { alibi: {
    cases: Object.entries(alibiCases).map(([id, item]) => ({ id, title: item.title, place: item.place, difficulty: alibiLevel(item) })),
    levels: alibiLevels,
  } };
  const match = room.alibi;
  const dossier = alibiCases[match.case];
  const mine = match.teams.findIndex(team => team.members.includes(player.id));
  const team = match.teams[mine];
  const finished = room.phase === 'finished';
  return {
    alibi: {
      title: dossier.title, place: dossier.place, brief: dossier.brief, difficulty: alibiLevels[alibiLevel(dossier)],
      proofCount: alibiProof(dossier).length, suspects: match.suspects.map(index => dossier.suspects[index]),
      rooms: dossier.rooms.map(([name], index) => ({ name, links: alibiLinks[index] })),
      team: mine, position: team.position, attempts: team.attempts, limit: alibiAttempts,
      clues: (finished ? dossier.rooms.map((_, i) => i) : team.clues).map(id => ({
        id, room: dossier.rooms[id][0], title: dossier.rooms[id][1], text: dossier.rooms[id][2],
      })),
      notes: team.notes.slice(-30),
      board: {
        links: team.board?.links ?? [],
        timeline: [...(team.board?.timeline ?? [])].sort((a, b) => a.time.localeCompare(b.time) || a.id - b.id),
      },
      teams: match.teams.map(({ members, clues, attempts }) => ({ members, clues: clues.length, attempts })),
      winner: finished ? match.winner : undefined,
      reconstruction: finished ? alibiReconstruct(match, team, dossier) : undefined,
      solution: finished ? { suspect: match.suspects.indexOf(dossier.suspect), evidence: dossier.evidence, why: dossier.why, falseClues: dossier.falseClues ?? [] } : undefined,
    },
  };
}

export function alibiAct(room, player, data, { requireGame, randomInt }) {
  const host = player === room.players[0];
  if (data.action === 'start') {
    requireGame(host && room.phase === 'lobby' && [4, 6, 8].includes(room.players.length) &&
      data.groupMembers?.length === 2, 'Forme duas equipes com 4, 6 ou 8 pessoas.');
    const level = data.alibiDifficulty ?? 'all';
    requireGame(level === 'all' || (typeof level === 'string' && Object.hasOwn(alibiLevels, level)), 'Escolha uma dificuldade válida.');
    const ids = Object.keys(alibiCases).filter(id => level === 'all' || alibiLevel(alibiCases[id]) === level);
    const id = data.alibiCase === undefined || data.alibiCase === 'random' ? ids[randomInt(ids.length)] : data.alibiCase;
    requireGame(typeof id === 'string' && Object.hasOwn(alibiCases, id) && ids.includes(id), 'Escolha um caso dessa dificuldade.');
    const indices = alibiCases[id].suspects.map((_, index) => index);
    const suspects = Array.from({ length: indices.length }, () => indices.splice(randomInt(indices.length), 1)[0]);
    room.alibi = { case: id, suspects, winner: null, startedAt: Date.now(), teams: data.groupMembers.map(members => ({
      members, position: 0, clues: [0], attempts: 0, notes: [], tried: [],
      replay: { steps: [{ kind: 'start', elapsed: 0, clue: 0 }], omitted: 0 },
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
      if (!team.clues.includes(team.position)) {
        team.clues.push(team.position);
        alibiReplayRecord(match, team, 'clue', player.id, { clue: team.position });
      }
      break;
    case 'alibi-note': {
      const text = typeof data.text === 'string' ? data.text.trim() : '';
      requireGame(text && text.length <= 180, 'Escreva uma nota de até 180 caracteres.');
      team.notes.push({ player: player.id, text });
      if (team.notes.length > 40) team.notes.shift();
      break;
    }
    case 'alibi-link': {
      const { suspect, clue, relation } = data;
      const text = typeof data.text === 'string' ? data.text.trim() : '';
      requireGame(Number.isInteger(suspect) && match.suspects[suspect] !== undefined &&
        Number.isInteger(clue) && team.clues.includes(clue) && alibiRelations.has(relation) && text.length <= 140,
        'Escolha um suspeito, uma pista encontrada e o tipo de vínculo.');
      const board = team.board ??= { links: [], timeline: [], sequence: 0 };
      const existing = board.links.find(item => item.suspect === suspect && item.clue === clue);
      if (existing) {
        if (existing.relation !== relation || existing.text !== text) {
          alibiReplayRecord(match, team, 'revise', player.id, { suspect, clue, relation, previous: existing.relation, text });
        }
        Object.assign(existing, { relation, text, player: player.id, review: undefined });
      } else {
        board.links.push({ id: ++board.sequence, suspect, clue, relation, text, player: player.id });
        alibiReplayRecord(match, team, 'link', player.id, { suspect, clue, relation, text });
      }
      break;
    }
    case 'alibi-board-review': {
      const link = team.board?.links.find(item => item.id === data.entry);
      const text = typeof data.text === 'string' ? data.text.trim() : '';
      requireGame(room.practice && !host && link?.relation === 'contradicts' && text && text.length <= 140,
        'Essa revisão é exclusiva do parceiro do treino.');
      link.review = { player: player.id, text };
      alibiReplayRecord(match, team, 'revise', player.id, { suspect: link.suspect, clue: link.clue, relation: link.relation, review: true, text });
      break;
    }
    case 'alibi-event': {
      const text = typeof data.text === 'string' ? data.text.trim() : '';
      const { time, clue } = data;
      requireGame(typeof time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) &&
        text && text.length <= 140 && (clue === null || Number.isInteger(clue) && team.clues.includes(clue)),
        'Informe um horário válido, descreva o evento e escolha apenas pistas encontradas.');
      const board = team.board ??= { links: [], timeline: [], sequence: 0 };
      requireGame(board.timeline.length < 30, 'O quadro já tem 30 eventos. Remova algum para adicionar outro.');
      if (!board.timeline.some(event => event.time === time && event.text === text && event.clue === clue)) {
        board.timeline.push({ id: ++board.sequence, time, text, clue, player: player.id });
        alibiReplayRecord(match, team, 'timeline', player.id, { time, text, clue });
      }
      break;
    }
    case 'alibi-board-remove': {
      const board = team.board;
      const collection = data.kind === 'link' ? board?.links : data.kind === 'event' ? board?.timeline : undefined;
      const position = collection?.findIndex(item => item.id === data.entry) ?? -1;
      requireGame(position >= 0, 'Esse item já saiu do quadro da equipe.');
      const [removed] = collection.splice(position, 1);
      alibiReplayRecord(match, team, data.kind === 'link' ? 'revise' : 'timeline', player.id, {
        suspect: removed.suspect, clue: removed.clue, relation: removed.relation, time: removed.time, text: removed.text, removed: true,
      });
      break;
    }
    case 'alibi-verdict': {
      requireGame(team.clues.length >= 3 && team.attempts < alibiAttempts, 'Colete pelo menos três pistas e confira as tentativas restantes.');
      const proof = alibiProof(dossier);
      const evidence = Array.isArray(data.evidence) ? data.evidence : [data.evidence];
      requireGame(Number.isInteger(data.suspect) && dossier.suspects[data.suspect] &&
        evidence.length === proof.length && new Set(evidence).size === proof.length &&
        evidence.every(id => Number.isInteger(id) && team.clues.includes(id)),
        proof.length === 2 ? 'Escolha um suspeito e duas pistas diferentes que a equipe encontrou.' : 'Escolha um suspeito e uma pista que a equipe encontrou.');
      const pair = data.suspect + ':' + [...evidence].sort((a, b) => a - b).join(',');
      requireGame(!team.tried.includes(pair), 'A equipe já apresentou esse suspeito com essa pista.');
      team.tried.push(pair);
      team.attempts++;
      const correct = match.suspects[data.suspect] === dossier.suspect && proof.every(id => evidence.includes(id));
      alibiReplayRecord(match, team, 'verdict', player.id, { suspect: data.suspect, evidence: [...evidence], correct });
      if (correct) {
        match.winner = match.teams.indexOf(team);
        for (const member of room.players.filter(candidate => team.members.includes(candidate.id))) member.score = 1;
        room.phase = 'finished';
      } else if ((room.practice && team.attempts >= alibiAttempts) || match.teams.every(group => group.attempts >= alibiAttempts)) room.phase = 'finished';
      if (room.phase === 'finished') match.finishedAt = Date.now();
      break;
    }
    default:
      requireGame(false, 'Escolha uma ação de investigação.');
  }
}
