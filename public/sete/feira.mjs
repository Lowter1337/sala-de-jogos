import {seteData as D} from './dados.mjs';

// Identificadores separados preservam as listas e os arquivos da edição física.
export const cards={...D.cards}, art={}, encounters={};
export const isAltar=k=>k?.startsWith('AL-');
export const isEncounter=k=>k?.startsWith('EN-');
const key=(group,n)=>group+'-'+String(n).padStart(2,'0');
function add(group,n,name,cost,pc,text){
  const id=key(group,n);
  cards[id]=[name,cost,pc,1,text];art[id]=id;
}
[
  ['Vento de Popa',4,1,'Ganhe 2 movimentos, ou 3 se já atravessou água neste turno.'],
  ['Vereda do Curupira',5,1,'Ganhe 2 movimentos. Se já andou neste turno, ganhe também 1 Preparo.'],
  ['Passo da Onça',5,1,'Ganhe 1 movimento. Pode descartar uma carta para ganhar mais 2 e 1 Preparo.'],
  ['Remada da Iara',5,1,'Ganhe 2 movimentos. Se estiver em Água, compre 1 carta.'],
  ['Caravana das Folhas',6,1,'Ganhe 1 movimento por criatura de pé. Com três, ganhe 1 ouro.'],
  ['Atalho da Vitória',6,1,'Escolha entre 3 movimentos ou 1 movimento e 2 de Compra extra.'],
  ['Roda de Viola',4,1,'Compre 1 carta. Se já pagou um descarte neste turno, compre 2 no lugar.'],
  ['Correio da Gralha',5,1,'Pode descartar 1 carta para comprar 2. Descartar uma penalidade inicial rende 1 ouro.'],
  ['Peneira de Palha',5,1,'Compre 2 cartas e coloque uma da mão no fundo do baralho.'],
  ['Fogueira das Promessas',7,1,'Pode remover uma penalidade inicial da mão pelo resto da partida. Se fizer isso, ganhe 1 evolução.'],
  ['Canto de Volta',6,1,'Recupere uma ação inicial sem penalidade do descarte para a mão, se ainda não a jogou ou recuperou neste turno.'],
  ['Espelho do Boto',6,2,'Pode devolver uma carta da mão ao topo para ganhar mais 2 de Compra e 1 ouro.'],
  ['Finta do Saci',5,1,'Ganhe 1 Preparo e +2 Esquiva na primeira troca da próxima batalha iniciada neste turno.'],
  ['Couraça do Muçuã',6,1,'Reduza em 2 o próximo golpe recebido na próxima batalha deste turno. Se estiver carregando um objetivo, ganhe 1 Preparo.'],
  ['Uivo das Sete Trilhas',6,1,'Ganhe +2 Poder na primeira disputa da próxima batalha deste turno, ou +3 se já pagou um descarte.'],
  ['Laço do Pastoreio',5,1,'Ganhe +1 na captura e +2 Poder na primeira disputa do próximo encontro selvagem deste turno.'],
  ['Brado do Guardião',7,2,'Escolha entre 2 Preparo e +1 Poder na primeira disputa ou 3 de escudo para o próximo golpe. Vale para a próxima batalha deste turno.'],
  ['Colheita do Combate',5,1,'Se já venceu uma selvagem neste turno, compre 2 cartas. Caso contrário, ganhe 1 Preparo.'],
  ['Feira de São João',4,1,'Ganhe 1 ouro. Na casa de comerciante, ganhe também 2 de Compra extra.'],
  ['Luz do Santuário',5,1,'Ganhe 1 evolução, ou 2 se estiver no santuário.'],
  ['Rede de Tucum',5,1,'Cure 2 de uma criatura de pé. No descanso, cure 2 de cada criatura de pé.'],
  ['Caminho das Cinzas',6,1,'Ganhe 2 movimentos e, se estiver na Escuridão, 2 de Compra extra.'],
  ['Segredo do Jarro',6,1,'Ganhe 2 ouro. Se já abriu um jarro neste turno, compre 2 cartas.'],
  ['Eco do Baú',5,1,'Ganhe 1 movimento. Se já abriu algum tesouro neste turno, ganhe também 1 evolução e 1 ouro.'],
  ['Pacto do Colecionador',8,1,'Uma vez por turno, pode pagar 5 ouro para receber uma relíquia aleatória do comerciante. Limite compartilhado com as outras ações de relíquia.'],
  ['Tributo da Caipora',8,1,'Se venceu uma selvagem neste turno, pode pagar 3 ouro por uma relíquia aleatória do comerciante. Limite de uma ação de relíquia por turno.'],
  ['Dízimo de Ouro',7,1,'No santuário, pode gastar 3 evolução por uma relíquia aleatória do comerciante. Limite de uma ação de relíquia por turno.'],
  ['Museu da Mata',6,1,'Escolha 2 ouro ou 1 de Compra extra por relíquia que possui, até 3.'],
  ['Pregão de Belém',5,2,'Pode trocar uma carta da vitrine. Se fizer isso, ganhe 1 ouro.'],
  ['Barganha do Tutu',6,2,'Pode descartar uma carta para ganhar 1 de Compra extra, ou 3 se o custo impresso dela for 6 ou mais.'],
  ['Trama do Cipó',7,1,'Escolha entre 2 movimentos e 1 evolução ou 2 de Compra extra e uma carta.'],
  ['Círculo dos Encantos',8,2,'Com três ações diferentes já jogadas neste turno, ganhe 2 movimentos, 1 evolução e 1 Preparo.'],
  ['Pipa de São João',4,1,'Ganhe 2 movimentos. Se já comprou uma ação neste turno, compre 1 carta do seu baralho.'],
  ['Cuia da Chuva',5,1,'Cure 1 de cada criatura de pé. Se já atravessou água neste turno, ganhe também 2 de Compra.'],
  ['Caderno do Beija-flor',6,1,'Compre 1 carta. Se enviou uma carta ao fundo do seu baralho neste turno, ganhe 2 movimentos.'],
  ['Sino da Neblina',6,1,'Ganhe 1 Preparo. Pode gastar 1 Preparo para olhar o topo do seu baralho e ganhar 2 de Compra.'],
  ['Flechas de Brasa',6,1,'Ganhe +1 Poder na primeira disputa da próxima batalha deste turno. Pode descartar uma carta para receber mais +2 Poder nessa disputa.'],
  ['Escudo de Embaúba',5,1,'Reduza em 1 o próximo golpe recebido na próxima batalha deste turno. Se já usou dois tipos de rota, reduza em 3 no lugar.'],
  ['Balsa do Ribeirinho',6,1,'Ganhe 1 movimento e ignore o adicional de terreno da próxima rota de Água neste turno. Se carregar um objetivo, ganhe mais 1 movimento.'],
  ['Ladeiras da Bahia',5,2,'Se já gastou ouro neste turno, ganhe 2 movimentos. Caso contrário, receba 1 ouro.'],
  ['Roda de Cristais',7,1,'Ganhe 1 evolução. Pode gastar 1 Preparo para ganhar mais 2 evolução.'],
  ['Olho do Artífice',7,1,'Se tiver ao menos 2 relíquias, pode pagar 4 ouro por outra do comerciante. Limite de uma ação de relíquia por turno.'],
  ['Revoada de Araras',6,1,'Ganhe 2 movimentos. Se tiver ao menos duas criaturas de elementos diferentes de pé, compre 1 carta.'],
  ['Chaves da Vila',5,2,'Se já abriu um tesouro neste turno, compre 1 carta. Caso contrário, pode trocar uma oferta.'],
  ['Corte do Mau-Olhado',5,1,'Pode descartar uma carta para ganhar 1 movimento e 1 Preparo. Se for uma penalidade inicial, ganhe também 2 de Compra.'],
  ['Gruta das Águas',7,1,'Escolha entre 3 ouro ou 2 evolução. Se já atravessou água neste turno, receba ambos.']
].forEach((row,i)=>add('AC',i+1,...row));
[
  ['Ventos',4,'Ganhe 4 movimentos.'],
  ['Ancestrais',5,'Ganhe 3 evolução.'],
  ['Águas',4,'Cure 3 de cada criatura de pé.'],
  ['Brasa',4,'Ganhe 2 Preparo e +2 Poder na primeira disputa da próxima batalha deste turno.'],
  ['Esquecimento',5,'Remova uma carta da mão pelo resto da partida. Requer uma carta na mão.'],
  ['Fortuna',6,'Ganhe 5 ouro.'],
  ['Recomeço',4,'Compre 3 cartas e depois descarte uma da mão, se houver.'],
  ['Tesouros',9,'Receba uma relíquia aleatória do comerciante.'],
  ['Caçadores',4,'Ganhe +2 na captura e 1 Preparo neste turno.'],
  ['Escolhas',5,'Escolha entre 3 movimentos e 1 ouro ou 2 evolução e 1 Preparo.'],
  ['Lembranças',5,'Recupere uma ação de custo até 6 do descarte para a mão. Não pode ter sido jogada nem recuperada neste turno.'],
  ['Lua Nova',4,'Troque até duas cartas diferentes da vitrine. Ganhe 1 movimento.'],
  ['Tempo',4,'Ganhe 1 movimento agora e mais 3 no início do próximo turno.'],
  ['Forja',5,'Escolha entre 3 Preparo ou 1 Preparo e 3 de escudo contra o próximo golpe da próxima batalha deste turno.']
,
  ['Travessia',4,'Ganhe 2 movimentos. Ignore o custo adicional das próximas duas rotas de Água neste turno.'],
  ['Jaguar',5,'Ganhe +3 Poder na primeira disputa da próxima batalha deste turno. Se já venceu uma selvagem neste turno, ganhe também 1 Preparo.'],
  ['Ervas',4,'Remova uma condição negativa de uma criatura de pé e cure 1 de resistência dela. Se não houver condições, escolha uma criatura de pé para curar 2.'],
  ['Vaga-lumes',4,'Ganhe 2 movimentos e +3 Esquiva na primeira troca da próxima batalha deste turno.'],
  ['Redemoinho',4,'Compre 2 cartas. Escolha uma carta da mão para devolver ao topo ou ao fundo do seu baralho.'],
  ['Balança',5,'Escolha entre 3 ouro e 1 evolução ou 1 ouro e 2 evolução.'],
  ['Cartógrafo',5,'Ganhe 2 movimentos. Se já visitou um tesouro neste turno, ganhe 2 ouro. Caso contrário, compre 1 carta.'],
  ['Trovão',6,'Escolha entre +4 Poder na primeira disputa da próxima batalha deste turno ou +2 na captura e 2 Preparo.'],
  ['Semente',5,'Ganhe 1 evolução por criatura de pé. Com a equipe completa de pé, cure também 1 de cada criatura.'],
  ['Araras',5,'Ganhe 1 movimento por elemento diferente entre suas criaturas de pé. Com pelo menos dois elementos, compre 1 carta.'],
  ['Ecos',4,'Olhe a carta do topo e escolha se quer enviá-la ao fundo. Depois, compre 2 cartas.'],
  ['Amanhecer',6,'Escolha entre 4 movimentos agora ou 2 evolução agora e 3 movimentos no próximo turno.']
].forEach(([name,cost,text],i)=>add('AL',i+1,'Altar · '+name,cost,0,text));
for(const [id,cost] of [[24,3],[13,3],[84,3],[17,4],[42,3],[27,4],[28,3],[64,5],[37,3],[51,4],[65,5],[90,4],
  [9,3],[20,3],[29,3],[31,4],[38,4],[49,4],[54,4],[60,3],[72,5],[75,3],[79,3],[92,3]]){
  const c=D.creatures[id];
  add('EN',id,c.name,cost,0,'Enfrente esta selvagem agora. Se vencer, pode tentar a captura. Recompensa · '+c.reward);
  encounters[key('EN',id)]=id;
}

// Pop from the end. Exhibit every design before the second copies.
export function forestStock(shuffle){
  const designs=Object.keys(cards).filter(k=>/^(OF|AC|AL|EN)-/.test(k));
  const repeats=shuffle(designs.filter(k=>!isAltar(k)&&!isEncounter(k))).slice(0,240-designs.length);
  return repeats.concat(shuffle(designs));
}
export function replenish(g,slot,swap=false){
  const old=g.offer[slot];
  let i=g.stock.length-1;
  if(g.variety){
    const full=g.offer.filter((k,j)=>j!==slot&&isEncounter(k)).length>=2;
    while(i>=0&&(g.offer.includes(g.stock[i])||(full&&isEncounter(g.stock[i]))))i--;
    if(i<0&&full)i=g.stock.findLastIndex(k=>!isEncounter(k));
  }
  if(i<0)i=g.stock.length-1;
  const next=i<0?[]:g.stock.splice(i,1);
  if(swap)g.stock.unshift(old);
  g.offer.splice(slot,1,...next);
  return old;
}
