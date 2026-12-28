let feiraDraft = {};
let feiraDraftRoom;

function feiraHud(state, escape) {
  const { feira, players, me, host, phase, code } = state;
  const key = code + ':' + (state.night?.revision ?? '');
  if (feiraDraftRoom !== key) { feiraDraftRoom = key; feiraDraft = {}; }
  const { mine, stalls, traders, offers } = feira;
  const finished = phase === 'finished';
  const turn = !finished && feira.turn === me;
  const canAct = turn && feira.actions > 0;
  const name = id => escape(players.find(player => player.id === id)?.name ?? 'Jogador');
  const goodName = id => id === 'coins' ? 'moedas' : escape(stalls.find(stall => stall.id === id)?.name ?? '');
  const assetLabel = asset => asset.quantity + ' × ' + goodName(asset.good);
  const icon = { manga: '🥭', cafe: '☕', queijo: '🧀', farinha: '🌾', flor: '🌷', tempero: '🌶' };
  const button = (action, label, value, enabled = true) => `<button type="button" class="secondary" data-feira-action="${action}" data-feira-value="${value}" ${enabled ? '' : 'disabled'}>${label}</button>`;
  const ranking = [...players].sort((a, b) => b.score - a.score);
  const best = ranking.filter(player => player.score === ranking[0].score).map(player => name(player.id));
  const title = finished ? best.length === 1 ? best[0] + ' venceu a feira' : 'Empate na feira' : turn ? 'É a sua vez' : 'Vez de ' + name(feira.turn);
  const stock = stalls.filter(stall => mine.stock[stall.id] > 0).map(stall => `<li>${goodName(stall.id)} <strong>×${mine.stock[stall.id]}</strong></li>`).join('');
  const missing = {};
  for (const order of mine.orders) {
    for (const [good, units] of Object.entries(order.needs)) missing[good] = (missing[good] || 0) + units;
  }
  for (const good of Object.keys(missing)) missing[good] -= mine.stock[good] ?? 0;
  const orders = mine.orders.map(order => {
    const requirements = Object.entries(order.needs);
    const ready = requirements.every(([good, units]) => mine.stock[good] >= units);
    return `<article class="feira-order" data-ready="${ready}"><h3>${escape(order.name)}</h3>${ready && !finished ? '<strong>✓ Produtos reunidos</strong>' : ''}<p>${requirements.map(([good, units]) =>
      `<span>${goodName(good)} ${Math.min(mine.stock[good], units)}/${units}</span>`).join(' · ')}</p>
      <p>+${order.reward} pontos e 2 moedas</p>
      ${finished ? '' : button('feira-deliver', 'Entregar encomenda', order.id, ready && canAct)}</article>`;
  }).join('');
  const market = stalls.map(stall => `<article class="feira-stall" data-feira-good="${stall.id}">
    <div><span class="feira-icon" aria-hidden="true">${icon[stall.id]}</span><h3>${escape(stall.stall)}</h3></div>
    <p><strong>${escape(stall.name)}</strong> · ${stall.stock} na banca · ${mine.stock[stall.id] ?? 0} com você</p>
    ${!finished && missing[stall.id] > 0 ? '<span class="feira-need">Encomendas · falta' + (missing[stall.id] === 1 ? ' ' : 'm ') + missing[stall.id] + '</span>' : ''}
    <small>${stall.change > 0 ? 'Demanda em alta' : stall.change < 0 ? 'Demanda em baixa' : 'Preço de referência'}</small>
    ${finished ? '' : `<div class="feira-actions">${button('feira-buy', 'Comprar · ' + stall.buy, stall.id, canAct && stall.stock > 0 && mine.coins >= stall.buy)}
      ${button('feira-sell', 'Vender · ' + stall.sell, stall.id, canAct && mine.stock[stall.id] > 0)}</div>`}</article>`).join('');
  const messages = offers.map(offer => `<article class="feira-offer"><p><strong>${name(offer.from)}</strong> oferece ${assetLabel(offer.give)}
    para <strong>${name(offer.to)}</strong> em troca de ${assetLabel(offer.want)}.</p><div class="feira-actions">
    ${offer.to === me ? button('feira-accept', 'Aceitar', offer.id, (offer.want.good === 'coins' ? mine.coins : mine.stock[offer.want.good]) >= offer.want.quantity) +
      button('feira-decline', 'Recusar', offer.id) : button('feira-cancel', 'Cancelar proposta', offer.id)}</div></article>`).join('');
  const selects = (field, title, items) => `<label>${title}<select name="${field}">${items.map(([id, label]) =>
    `<option value="${id}" ${feiraDraft[field] === id ? 'selected' : ''}>${label}</option>`).join('')}</select></label>`;
  const goods = [['coins', 'Moedas'], ...stalls.map(stall => [stall.id, escape(stall.name)])];
  const trades = !finished ? `<section class="feira-panel feira-trades"><h2>Propostas de troca</h2>
    <p>Negocie em qualquer turno. Aceitar transfere os dois lados de uma vez.</p>
    ${messages || '<p class="muted">Nenhuma proposta pendente.</p>'}
    ${offers.some(offer => offer.from === me) ? '' : `<form id="feira-trade">
      ${selects('to', 'Enviar para', players.filter(player => player.id !== me).map(player => [player.id, name(player.id)]))}
      <div class="feira-trade-line">${selects('give', 'Eu ofereço', goods)}
        <label>Quantidade<input name="giveQty" type="number" min="1" max="30" value="${escape(feiraDraft.giveQty || '1')}" required></label></div>
      <div class="feira-trade-line">${selects('want', 'Eu peço', [...goods.slice(1), goods[0]])}
        <label>Quantidade<input name="wantQty" type="number" min="1" max="30" value="${escape(feiraDraft.wantQty || '1')}" required></label></div>
      <button class="primary">Enviar proposta</button></form>`}</section>` : '';
  const recap = feira.log.slice().reverse().map(item => `<li><strong>${name(item.player)}</strong> ${item.kind === 'trade'
    ? 'fechou uma troca com ' + name(item.partner)
    : item.kind === 'delivery' ? 'entregou uma encomenda'
    : (item.kind === 'buy' ? 'comprou ' : 'vendeu ') + goodName(item.good) + ' por ' + item.price + ' moedas'}</li>`).join('');
  return `<div class="feira-hud">
    <section class="feira-hero"><div><p class="eyebrow">Feira da Madrugada · Sala ${code}</p><h1>${title}</h1>
      <p>${finished ? 'Placar final · moeda em caixa + recompensas de encomendas' : 'Rodada ' + feira.round + ' de ' + feira.rounds + ' · ' + (turn ? feira.actions === 1 ? '1 ação restante' : feira.actions + ' ações restantes' : 'Você pode negociar enquanto espera')}</p></div>
      <div class="feira-wallet"><strong>${mine.coins}</strong> moedas</div>
      ${turn ? button('feira-end', 'Encerrar turno', '') : ''}
      ${finished && me === host && !state.practice && !state.night ? '<button class="primary" data-action="reset">Reabrir a feira</button>' : ''}</section>
    <p id="word-feedback" class="error" role="status" hidden></p>
    <div class="feira-layout">
      <section class="feira-panel feira-market"><h2>Barracas</h2><p>Compras encarecem o produto, vendas baixam a demanda. O estoque recebe reposição a cada rodada.</p>
        <div class="feira-board">${market}</div></section>
      <section class="feira-panel feira-inventory"><h2>Seu estoque</h2>${stock ? '<ul class="feira-stock">' + stock + '</ul>' : '<p>Estoque vazio.</p>'}
        <h2>Encomendas secretas</h2>${orders || '<p>Você completou suas encomendas.</p>'}</section>
      ${trades}
      <section class="feira-panel feira-results"><h2>Placar da feira</h2><ol class="feira-ranking">${ranking.map(player => {
        const trader = traders.find(item => item.id === player.id);
        return `<li>${state.groupScores ? `<strong>${name(player.id)}</strong>` : salaScoreName(player.id, player.name, escape)}<small>${trader.delivered} entregas · ${trader.units} produtos</small><strong>${player.score} pts</strong></li>`;
      }).join('')}</ol>
      <details><summary>Movimento da feira</summary><ul>${recap || '<li>Nenhuma movimentação.</li>'}</ul></details></section></div></div>`;
}

function feiraMount(container, send) {
  for (const button of container.querySelectorAll('[data-feira-action]')) {
    button.onclick = () => {
      const { feiraAction, feiraValue } = button.dataset;
      const data = ['feira-buy', 'feira-sell'].includes(feiraAction) ? { good: feiraValue }
        : feiraAction === 'feira-deliver' ? { order: Number(feiraValue) }
        : feiraValue ? { offer: Number(feiraValue) } : {};
      send(feiraAction, data);
    };
  }
  const form = container.querySelector('#feira-trade');
  if (!form) return;
  form.oninput = () => { feiraDraft = Object.fromEntries(new FormData(form)); };
  form.onsubmit = event => {
    event.preventDefault();
    const data = new FormData(form);
    send('feira-offer', {
      to: data.get('to'), give: { good: data.get('give'), quantity: Number(data.get('giveQty')) },
      want: { good: data.get('want'), quantity: Number(data.get('wantQty')) },
    });
  };
}
