// IDs da ilustração física. Os valores e as regras seguem o motor digital.
const cartas = [
  ['B-01','Moedas de cobre','+2 de ouro','Use as moedas para comprar itens no comerciante.'],
  ['B-02','Semente da mata','+1 ponto de evolução','Guarde o ponto para evoluir uma criatura no santuário.'],
  ['B-04','Atalho de anta','+2 movimentos','Use os passos extras até o fim deste turno.'],
  ['B-05','Vale da feira','+1 de poder de compra','Use na vitrine ou nas interações deste turno.'],
  ['B-08','Roda de folhas','Cura de até 2 por criatura','Recupere vida de cada criatura de pé e remova o sangramento.'],
  ['B-06','Carta na garrafa','Compre 1 carta','A carta vem do seu baralho de ações.'],
  ['J-01','Fortuna do Saci','+6 de ouro','Use as moedas para comprar itens no comerciante.'],
  ['J-05','Semente encantada','+3 pontos de evolução','Guarde os pontos para evoluir suas criaturas.'],
  ['J-06','Vento na estrada','+4 movimentos','Ignore os custos extras de terreno até o fim deste turno.'],
  ['J-07','Feira encantada','+5 de poder de compra','Use na vitrine ou nas interações deste turno.'],
  ['J-09','Cachoeira de prata','Cura de até 3 por criatura','Recupere vida de cada criatura de pé e remova o sangramento.'],
  ['J-12','Buraco no tempo','Compre 2 cartas','As cartas vêm do seu baralho de ações.']
];

export function treasureView(list,index,{esc,image,pact,act,C,cards,decision,canChoose}){
  const drop=list[index];
  if(!drop||!cartas[drop.n])return '';
  const [art,title,gain,rule]=cartas[drop.n];
  const source=drop.n<6?'Baú pequeno':'Jarro do Saci';
  const extra=drop.origin==='dig'?' · Escavação':drop.origin==='mission'?' · Missão':'';
  const blocked=drop.gold===0;
  const healing=drop.healing?.filter(u=>u.hp>0).map(u=>esc(C[u.id].name)+' +'+u.hp).join(' · ');
  const results=drop.healing?'<p class="lootResult">'+(healing||'Nenhuma criatura recuperou vida.')+'</p>':'';
  const draws=drop.actions?.map(k=>'<div class="lootDraw">'+image(k)+'<div><b>'+esc(cards[k][0])+'</b><p>'+esc(cards[k][4])+'</p></div></div>').join('')||'';
  const missing=drop.actions&&drop.actions.length<(drop.n===11?2:1);
  const relic=drop.pact&&pact(drop.pact);
  const pending=relic&&index===0&&drop.accepted==null&&canChoose;
  const next=(i,label)=>'<button data-treasure="'+i+'">'+label+'</button>';
  return `<article class="lootSheet">
    <small>${source}${extra} · Casa ${drop.site} · Turno ${drop.turn}</small>
    <div class="lootMain">
      <figure>${image('tesouro-'+art)}<figcaption>${esc(title)}</figcaption></figure>
      <div><small>${blocked?'Efeito bloqueado':'Recompensa revelada'}</small><h2>${esc(title)}</h2>
        <strong>${blocked?'0 de ouro':gain}</strong>
        <p>${blocked?'A Moeda do Avesso impediu o recebimento de ouro.':rule}</p>${results}</div>
    </div>
    ${draws}${missing?'<p>'+(decision?'Conclua a escolha no tabuleiro para continuar a compra.':'Sem mais cartas disponíveis para comprar.')+'</p>':''}
    ${relic?`<section class="lootRelic">${image('tesouro-'+drop.pact)}<div>
      <small>Relíquia do jarro · ${drop.accepted===true?'Aceita':drop.accepted===false?'Recusada':'Opcional'}</small>
      <h3>${esc(relic[2])}</h3><p>${esc(relic[3])}</p><p class="warn">${esc(relic[4])}</p>
      ${pending?'<p>Você mantém a recompensa mesmo se recusar o pacto.</p>':''}</div></section>`:''}
    <footer>${pending?act('pact','Aceitar o pacto',{},false,'gold')+act('decline','Recusar o pacto'):'<button class="gold" data-close>Continuar</button>'}
      ${index+1<list.length?next(index+1,'‹ Anterior'):''}${index>0?next(index-1,'Mais recente ›'):''}
    </footer>
  </article>`;
}
