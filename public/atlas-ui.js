function atlasStarterHud(state, escape) {
  const { atlas, players, me } = state;
  const { options, selected, ready, deck, draw } = atlas.starter;
  const picked = atlas.cards[selected];
  const counts = new Map();
  for (const id of deck) counts.set(id, (counts.get(id) ?? 0) + 1);
  return `<section class="atlas-site atlas-starter" aria-labelledby="atlas-starter-title">
    <div class="atlas-section-heading"><div><p class="atlas-kicker">Antes da expedição</p>
      <h2 id="atlas-starter-title">Escolha sua criatura inicial</h2></div><span>${ready.length}/${players.length} prontos</span></div>
    <p>Sua escolha será a primeira líder do seu baralho de batalha. Estas três criaturas só podem ser adquiridas nesta seleção. Cada pessoa escolhe livremente, inclusive a mesma criatura de outra pessoa.</p>
    <div class="atlas-starter-cards">${options.map(id => {
      const card = atlas.cards[id];
      const type = atlas.types[card.era];
      const advantage = atlas.types[(card.era + 1) % atlas.types.length];
      return `<article class="atlas-card" data-era="${card.era}">
        <img class="atlas-art" src="/midia/atlas/cartas/${id}.jpg" alt="" width="384" height="288" decoding="async">
        <span class="atlas-era">${escape(type.name)}</span><strong>${escape(card.name)}</strong>
        <p>Vantagem contra ${escape(advantage.name)}. Esquiva cancela a penalidade de ataque por desvantagem de tipo.</p>
        <p>Evolui para ${escape(atlas.cards[card.evolution.id].name)}.</p>
        <button class="secondary" type="button" data-atlas-action="atlas-starter" data-atlas-value="${id}" ${picked ? 'disabled' : ''}>
          ${selected === id ? 'Escolhida' : 'Escolher ' + escape(card.name)}
        </button>
      </article>`;
    }).join('')}</div>
    <p role="status">${picked ? 'Você escolheu ' + escape(picked.name) + '. Aguardando os demais jogadores.' : 'Escolha uma criatura para confirmar sua participação.'}</p>
    <ul class="atlas-starter-ready">${players.map(player => `<li>${escape(player.name)}${player.id === me ? ' (você)' : ''} · ${ready.includes(player.id) ? 'Pronto' : 'Escolhendo'}</li>`).join('')}</ul>
    <p><strong>Baralho de ações</strong> · ${deck.length} cartas iguais para todos, embaralhadas individualmente. Compre ${draw} no início de cada turno.</p>
    <p>${Array.from(counts, ([id, copies]) => copies + '× ' + escape(atlas.cards[id].name)).join(' · ')}</p>
  </section>`;
}

function atlasHud(state, escape, now) {
  const { atlas, me, phase, host } = state;
  const mine = atlas.members.find(member => member.id === me);
  const active = atlas.members.find(member => member.id === atlas.active);
  const current = atlas.places[mine.place];
  const leading = atlas.cards[mine.lead];
  const finished = phase === 'finished';
  const playing = atlas.active === me;
  const paused = atlas.pausedAt !== undefined;
  const counting = atlas.resumeAt > now;
  const ready = new Set(atlas.ready ?? []);
  const canManagePause = !finished && me === host && !state.practice;
  const safe = ['porto', 'abrigo'].includes(current.kind);
  const canEvolveHere = safe || current.kind === 'santuário';
  const nextSurvey = atlas.gathered[current.id] ?? atlas.round;
  const deckTotal = Object.values(atlas.collection).reduce((sum, count) => sum + count, 0);
  const resources = atlas.resources;
  const icons = { porto: '⚓', abrigo: '⌂', rota: '◇', jazida: '◆', 'santuário': '✦', covil: '♜' };
  const pawns = ['☀','❧','♆','♜','✦','☾'];
  const traits = {
    impeto: 'Ímpeto · +1 ao ataque.',
    casco: 'Casco · Reduz o dano recebido em 1.',
    cura: 'Cura · Recupere 1 de vida ao ferir um rival ou vencer um guardião.',
    esquiva: 'Esquiva · Cancela a penalidade ao atacar com desvantagem de tipo.',
  };
  const playerNames = ids => ids.map(id => escape(atlas.members.find(member => member.id === id).name)).join(' e ');
  const button = (label, action, enabled, value = '', style = 'secondary') =>
    `<button type="button" class="${style}" data-atlas-action="${action}" data-atlas-value="${value}" ${enabled && !counting && (!paused || action === 'atlas-resume') ? '' : 'disabled'}>${label}</button>`;
  const effects = ['Passos', 'Pesquisa', 'Força', 'Guarda'];
  const typeOf = card => atlas.types[card?.era];
  const canUse = playing && !finished;
  const cardArt = card => card.icon
    ? `<div class="atlas-art atlas-equipment-art" data-skill="${card.skill}" aria-hidden="true"><span>${card.icon}</span></div>`
    : `<img class="atlas-art" src="/midia/atlas/cartas/${card.id}.jpg" alt="" width="384" height="288" loading="lazy" decoding="async">`;
  const artPair = (base, evolved) => `<div class="atlas-art-pair">${[base, evolved].map(card =>
    `<figure>${cardArt(card)}<figcaption>${escape(card.name)}</figcaption></figure>`).join('')}</div>`;
  const cardView = (id, marketSlot, supply = false) => {
    const card = atlas.cards[id];
    const type = typeOf(card);
    const inMarket = marketSlot !== undefined;
    const battleOnly = atlas.expanded && Boolean(type);
    const family = card.cost <= 3 ? 'Comum' : card.cost <= 5 ? 'Especial' : 'Rara';
    return `<article class="atlas-card" data-era="${card.era}" data-evolved="${card.evolvedFrom !== undefined}">
      ${cardArt(card)}
      <span class="atlas-era">${type?.name ?? (card.icon ? 'Equipamento · ' + family : 'Equipamento')}${card.evolvedFrom !== undefined ? ' · Evoluída' : ''}</span>
      <strong>${escape(card.name)}</strong>
      ${battleOnly ? `<p class="atlas-card-role">${traits[card.trait]}</p>` : `<ul>${card.effect.map((value, index) => value ? `<li>+${value} ${effects[index]}</li>` : '').join('')}
      ${card.bonus ? `<li>${card.bonus === 'draw' ? 'Compre uma carta' : 'Recupere 2 de vida'}</li>` : ''}</ul>`}
      ${card.text ? `<p class="atlas-ability">${escape(card.text)}</p>` : ''}
      ${card.evolvedFrom !== undefined ? `<p class="atlas-ability"><strong>${escape(type.ability)}</strong>${escape(type.text)}</p>` : ''}
      ${inMarket && card.evolution ? `<details class="atlas-card-preview" data-atlas-preview="${card.id}"><summary>Ver evolução</summary>
        ${cardArt(atlas.cards[card.evolution.id])}<small>${escape(atlas.cards[card.evolution.id].name)}</small></details>` : ''}
      ${inMarket ? button(`${supply ? 'Comprar' : 'Recrutar'} · ${card.cost}`, supply ? 'atlas-buy' : 'atlas-recruit', playing &&
        resources.pesquisa >= card.cost && (supply ? atlas.gear.bought < 2 : !atlas.gear?.recruited), marketSlot + ':' + id)
        : button('Jogar carta', 'atlas-play', playing, id)}
    </article>`;
  };
  const linked = (a, b) => atlas.links.some(([from,to]) => (from === a && to === b) || (from === b && to === a));
  const contenders = atlas.members.filter(member => Object.hasOwn(atlas.duels, member.id));
  const relic = atlas.relic;
  const carrier = relic && atlas.members.find(member => member.id === relic.carrier);
  const relay = relic && carrier?.id === me && current.kind === 'abrigo' && mine.team >= 0
    ? atlas.members.filter(member => member.id !== me && member.team === mine.team && member.place === mine.place) : [];
  const relicStatus = relic && (relic.deliveredBy
    ? 'Relíquia entregue por ' + escape(carrier.name) + '.'
    : finished ? 'A relíquia não chegou ao porto antes do limite de rodadas.'
    : carrier ? escape(carrier.name) + ' leva a relíquia · ' + escape(atlas.places[relic.place].name)
    : 'Relíquia disponível em ' + escape(atlas.places[relic.place].name));
  const relicPanel = relic ? `<section class="atlas-relic">
    <div><p class="atlas-kicker">Cenário</p><h2>A Relíquia do Porto</h2><p role="status">${relicStatus}</p></div>
    ${finished ? '' : '<p>Entregue no Porto-Aurora para vencer. Se o portador cair em duelo, a relíquia fica na casa. Aliados podem revezar no mesmo abrigo.</p>'}
    <div class="atlas-site-actions">${!finished && !carrier && mine.place === relic.place ? button('Pegar relíquia', 'atlas-relic-take', canUse, '', 'primary') : ''}
      ${!finished ? relay.map(member => button('Passar para ' + escape(member.name), 'atlas-relic-pass', canUse, member.id)).join('') : ''}</div>
  </section>` : '';
  const playedCreatures = [...new Set(atlas.played)].map(id => atlas.cards[id]).filter(card => card.era >= 0);
  const atlasTileByPosition = new Map(atlas.places.map(place => [place.column + ',' + place.row, place.id]));
  const encounter = atlas.encounter;
  return `<div class="atlas-hud">
    <section class="atlas-top">
      <div><p class="atlas-kicker">${escape(current.region)} · Sala ${escape(state.code)}</p>
        <h1>${state.practice?.done ? 'Treino concluído' : finished ? (atlas.winners.length === 0 ? 'Expedição encerrada' : atlas.winners.length > 1 ? 'Empate' : 'Vitória de ' + escape(atlas.winners[0])) : paused ? 'Partida pausada' : counting ? 'Retomando partida' : playing ? 'Sua vez de explorar' : 'Vez de ' + escape(active.name)}</h1>
        ${finished ? `<p>${atlas.winners.length ? atlas.winners.map(escape).join(' · ') + ' · ' : ''}${Math.max(1, Math.round((atlas.finishedAt - atlas.startedAt - (atlas.pausedDuration ?? 0)) / 60000))} min de partida</p>` : `<p>${escape(atlas.timing.label)}${atlas.timing.minutes ? ' (~' + atlas.timing.minutes + ' min)' : ''} · Rodada ${atlas.round} de ${atlas.limit} · <span id="atlas-clock" data-until="${atlas.until}"></span></p>${paused ? `<p class="atlas-pause-note" role="status">${canManagePause ? 'O relógio está parado. Você pode retomar quando o grupo estiver pronto.' : 'O relógio está parado. Aguarde o anfitrião retomar.'}</p>` : ''}`}
      </div>
      ${counting ? '<p class="atlas-pause-note" role="status">O turno volta em <strong id="atlas-resume-count"></strong> s.</p>' : ''}
      <div class="atlas-top-actions">
        ${finished ? '' : '<a class="atlas-shortcut" href="#atlas-hand">Mão</a>' + (atlas.expanded
          ? '<a class="atlas-shortcut" href="#atlas-gear">Loja</a><a class="atlas-shortcut" href="#atlas-battle">Batalha</a>'
          : '<a class="atlas-shortcut" href="#atlas-market">Mercado</a>')}
        ${finished ? '' : '<button type="button" class="secondary" id="atlas-timeout" data-atlas-action="atlas-timeout" data-atlas-value="" hidden>Avançar turno expirado</button>'}
        ${paused ? `<button type="button" class="secondary" data-atlas-action="atlas-ready" data-atlas-value="${!ready.has(me)}" aria-pressed="${ready.has(me)}">Estou pronto</button>` : ''}
        ${canManagePause && !counting ? (paused ? button('Retomar partida', 'atlas-resume', true, '', 'primary') : button('Pausar partida', 'atlas-pause', true)) : ''}
        ${finished && me === host ? button('Voltar à sala', 'reset', true, '', 'primary') : ''}
        ${playing ? button('Encerrar turno', 'atlas-end', true, '', 'primary') : ''}
      </div>
    </section>
    ${paused ? `<section class="atlas-ready-panel" aria-label="Jogadores prontos">
      <strong role="status">${ready.size} de ${atlas.members.length} prontos</strong>
      <ul>${atlas.members.map(member => `<li><span>${escape(member.name)}</span><strong data-ready="${ready.has(member.id)}">${ready.has(member.id) ? 'Pronto' : 'Aguardando'}</strong></li>`).join('')}</ul>
    </section>` : ''}
    ${relicPanel}
    <div class="atlas-status">
      ${Object.entries(resources).map(([name, value]) => `<div><span>${name}</span><strong>${value}</strong></div>`).join('')}
      <div><span>Vida</span><strong>${mine.life}/${atlas.maxLife}</strong></div>
      <div><span>Carga</span><strong>${mine.cargo}</strong></div>
      <div><span>Pontos</span><strong>${mine.score}</strong></div>
    </div>
    <div class="atlas-main">
      <section class="atlas-board-panel">
        <div class="atlas-section-heading"><div><p class="atlas-kicker">${escape(atlas.weather[0])}</p><h2>Arquipélago</h2>
          ${atlas.expanded ? `<p>${atlas.places.length} locais · Covis marcados com ♜</p>` : ''}</div>
          <p>${escape(atlas.weather[1])}</p></div>
        <div class="atlas-map-scroll" tabindex="0" aria-label="Mapa do arquipélago"><div class="atlas-map" data-expanded="${atlas.expanded}">
          ${[...atlas.places].sort((a, b) => a.row - b.row || a.column - b.column).map(place => {
            const occupants = atlas.members.filter(member => member.place === place.id);
            const east = linked(place.id, atlasTileByPosition.get((place.column + 1) + ',' + place.row));
            const south = linked(place.id, atlasTileByPosition.get(place.column + ',' + (place.row + 1)));
            const available = canUse && !paused && !counting && resources.passos > 0 && linked(mine.place, place.id);
            return `<div class="atlas-tile ${east ? 'atlas-east' : ''} ${south ? 'atlas-south' : ''}" data-atlas-place="${place.id}" data-relic-place="${Boolean(relic && relic.place === place.id)}">
              <button type="button" class="atlas-node" data-region="${place.region}" data-current="${mine.place === place.id}"
                data-atlas-action="atlas-move" data-atlas-value="${place.id}" ${available ? '' : 'disabled'}>
                <span class="atlas-symbol" aria-hidden="true">${icons[place.kind]}</span>
                <strong>${escape(place.name)}</strong><small>${place.kind}</small>
                ${place.kind === 'covil' ? `<small class="atlas-wild-marker">${atlas.wildSites[place.id].readyAt ? 'Em descanso' : 'Guardião ativo'}</small>` : ''}
                ${relic?.place === place.id ? '<small class="atlas-relic-marker">Relíquia</small>' : ''}
              </button>
              <div class="atlas-tokens">${occupants.map(member => {
                const seat = atlas.members.indexOf(member);
                return `<span class="atlas-pawn" data-player="${seat}" data-atlas-token="${member.id}" title="${escape(member.name)}" aria-label="${escape(member.name)}">${pawns[seat]}</span>`;
              }).join('')}</div>
            </div>`;
          }).join('')}
        </div></div>
      </section>
      <aside class="atlas-sidebar">
        <section class="atlas-site"><p class="atlas-kicker">Você está aqui · ${current.region}</p><h2>${escape(current.name)}</h2>
          ${safe ? '<p>Área segura. Registre a carga ou recupere 3 de vida descansando.</p>' : ''}
          ${current.kind === 'jazida' ? `<p>${nextSurvey > atlas.round ? (nextSurvey > atlas.limit ? 'Esta jazida não se recupera antes do fim da partida.' : 'Disponível novamente na rodada ' + nextSurvey + '.') : 'Colete carga. A jazida leva três rodadas para se recuperar para você.'}</p>` : ''}
          ${current.kind === 'santuário' ? '<p>Conquiste o selo deste santuário para ganhar 7 de carga.</p>' : ''}
          ${current.kind === 'rota' ? '<p>Use as ligações do mapa para continuar a expedição.</p>' : ''}
          ${encounter ? `<div class="atlas-encounter">
            ${cardArt(atlas.cards[encounter.card])}<div><strong>${escape(atlas.cards[encounter.card].name)}</strong>
            ${encounter.readyAt ? `<p>O covil volta na rodada ${encounter.readyAt}.</p>` :
              `<p>Seu ataque ${encounter.power} · Defesa ${encounter.threat}</p>
               ${state.practice?.atlasStarterLesson && !encounter.tried && encounter.modifier > 0 ? `<p><strong>${escape(typeOf(leading).name)} tem vantagem sobre ${escape(typeOf(atlas.cards[encounter.card]).name)}.</strong> Sem vantagem, ${encounter.power - encounter.modifier} de ataque não vence a defesa ${encounter.threat}. Com vantagem, ${encounter.power - encounter.modifier} + ${encounter.modifier} = ${encounter.power} e você vence.</p>` : ''}
               <p>${encounter.power >= encounter.threat ? '+' + encounter.reward + ' de carga se atacar.' : encounter.damage + ' de dano se atacar.'} A criatura avança no baralho após o confronto.</p>
               ${button('Batalhar · 2 força', 'atlas-hunt', canUse && !encounter.tried && resources.força >= 2)}`}
            </div></div>` : ''}
          <div class="atlas-site-actions">
            ${safe ? button('Registrar carga', 'atlas-bank', playing && mine.cargo > 0) + button('Descansar · 1 pesquisa', 'atlas-rest', playing && resources.pesquisa >= 1 && mine.life < atlas.maxLife && !atlas.rested) : ''}
            ${current.kind === 'jazida' ? button('Explorar · 2 pesquisa', 'atlas-survey', playing && resources.pesquisa >= 2 && nextSurvey <= atlas.round) : ''}
            ${current.kind === 'santuário' ? button(mine.seals.includes(current.id) ? 'Selo conquistado' : 'Conquistar selo · 3 força', 'atlas-seal', playing && resources.força >= 3 && !mine.seals.includes(current.id)) : ''}
          </div>
        </section>
        <section class="atlas-duels" id="atlas-battle">
          <h2>Duelos</h2>
          ${leading ? `<div class="atlas-leader">${cardArt(leading)}<p>Líder<br><strong>${escape(leading.name)}</strong> · ${escape(typeOf(leading).name)}</p></div>` : '<p>Jogue uma criatura para definir seu líder.</p>'}
          ${atlas.battle ? `<p>${traits[leading?.trait] ?? ''}</p><p>${atlas.battle.deck} no baralho de batalha · ${atlas.battle.discard} no descarte. ${atlas.battle.deck + atlas.battle.discard ? 'Após cada combate, outra criatura assume a frente.' : 'Recrute outra criatura no mercado para poder trocar de líder.'}</p>
            <div class="atlas-site-actions">
              ${button('Trocar líder · 1 pesquisa', 'atlas-rotate', canUse && !atlas.battle.rotated && resources.pesquisa >= 1 && atlas.battle.deck + atlas.battle.discard > 0)}
              ${leading?.evolution ? button('Evoluir · ' + leading.evolution.cost + ' pesquisa', 'atlas-evolve', canUse && canEvolveHere && !atlas.evolved && resources.pesquisa >= leading.evolution.cost, leading.id) : ''}
            </div>
            ${leading?.evolution ? `<details class="atlas-card-preview" data-atlas-preview="battle-${leading.id}"><summary>Ver evolução do líder</summary>
              ${artPair(leading, atlas.cards[leading.evolution.id])}<p>Evoluções ganham +1 no ataque e reduzem em 1 o dano recebido em duelo.</p></details>` : ''}
            <details class="atlas-card-preview"><summary>Criaturas do seu baralho de batalha</summary>
              <p>${atlas.battle.roster.map(id => escape(atlas.cards[id].name)).join(' · ')}</p></details>` : ''}
          <ul>${contenders.map(member => {
            const rival = atlas.cards[member.lead];
            const { modifier, blocked, damage, bonus, armor } = atlas.duels[member.id];
            const matchup = modifier > 0 ? 'Vantagem +1' : modifier < 0 ? 'Desvantagem −1' : 'Neutro';
            return `<li><strong>${escape(member.name)}${rival ? ' · ' + escape(typeOf(rival).name) : ''}</strong>
              <p>${matchup} · ${damage} de dano${blocked ? ' após ' + blocked + ' de guarda' : ''}
                ${bonus ? ' · bônus de ataque +' + bonus : ''}${armor ? ' · proteção da criatura −' + armor : ''}</p>
              ${button('Duelar · 3 força', 'atlas-duel', canUse && resources.força >= 3 && !atlas.dueled.includes(member.id), member.id)}</li>`;
          }).join('')}</ul>
          <details class="atlas-types"><summary>Vantagens de tipo</summary><ul>${atlas.types.map(({ name }, index) =>
            `<li>${escape(name)} vence ${escape(atlas.types[(index + 1) % atlas.types.length].name)}.</li>`).join('')}</ul></details>
        </section>
        <section class="atlas-contracts"><div class="atlas-section-heading"><h2>Seus contratos</h2><span>+${mine.contractPoints} pts</span></div>
          <ul>${atlas.contracts.map(contract => `<li><strong>${escape(contract.name)}</strong><p>${escape(contract.text)}</p>
            <progress aria-label="${escape(contract.name)}" value="${contract.progress}" max="${contract.goal}"></progress>
            <small>${contract.claimed ? 'Concluído' : contract.progress + '/' + contract.goal} · ${contract.points} pts</small></li>`).join('')}</ul>
        </section>
        <section class="atlas-ranking sala-scoreboard"><div class="atlas-section-heading"><h2>Placar</h2><span>${mine.seals.length}/${atlas.places.filter(place => place.kind === 'santuário').length} selos</span></div>
          ${atlas.teams.length ? `<ul>${[...atlas.teams].sort((a,b) => b.score - a.score).map(team => `<li><span>${salaScoreName('team-' + atlas.teams.indexOf(team), team.name, escape)} · ${playerNames(team.members)}</span>${salaScoreMarkup('team-' + atlas.teams.indexOf(team), team.score)}</li>`).join('')}</ul>` : ''}
          <ul>${[...atlas.members].sort((a,b) => b.score - a.score).map(member => `<li>
            <span>${atlas.teams.length ? `<strong>${escape(member.name)}</strong>` : salaScoreName(member.id, member.name, escape)}${member.id === me ? ' (você)' : ''}<small>${member.life} vida · ${member.guard} guarda · ${member.cargo} carga</small></span>
            ${salaScoreMarkup('player-' + member.id, member.score)}</li>`).join('')}</ul>
        </section>
        <details class="atlas-log"><summary>Diário de bordo</summary><ul>${atlas.log.map(event => `<li>${escape(event)}</li>`).join('')}</ul></details>
      </aside>
    </div>
    ${finished ? '' : `<div class="atlas-deck" data-expanded="${atlas.expanded}">
      <section class="atlas-hand" id="atlas-hand"><div class="atlas-section-heading"><div><h2>Sua mão</h2><p>${mine.deck} no baralho · ${mine.discard} no descarte</p></div>
        ${playing && atlas.hand.length ? button('Jogar todas', 'atlas-play-all', true) : ''}</div>
        ${atlas.hand.length ? `<div class="atlas-cards">${atlas.hand.map(id => cardView(id)).join('')}</div>`
          : `<p>${playing ? 'Você jogou todas as cartas. Use os recursos antes de encerrar.' : 'Você compra cinco cartas quando sua vez começa.'}</p>`}
        ${atlas.played.length ? `<p>Em jogo: ${atlas.played.map(id => escape(atlas.cards[id].name)).join(', ')}</p>` : ''}
        ${playedCreatures.length ? `<section class="atlas-creatures"><h3>Criaturas jogadas</h3><ul>${playedCreatures.map(card => {
          const next = card.evolution;
          const type = typeOf(card);
          return `<li><strong>${escape(card.name)} · ${escape(type.name)}</strong>
            ${next ? artPair(card, atlas.cards[next.id]) : artPair(atlas.cards[card.evolvedFrom], card)}
            ${next ? `<p>Evolução: ${escape(atlas.cards[next.id].name)} · ${escape(type.ability)}. ${escape(type.text)}</p>` : ''}
            <div class="atlas-site-actions">
              ${button(mine.lead === card.id ? 'Líder atual' : 'Escolher como líder', 'atlas-lead', canUse && mine.lead !== card.id, card.id)}
              ${next ? button('Evoluir · ' + next.cost + ' pesquisa', 'atlas-evolve', canUse && canEvolveHere && !atlas.evolved && resources.pesquisa >= next.cost, card.id) : ''}
            </div></li>`;
        }).join('')}</ul>${!canEvolveHere ? '<p>Evolua no porto, em um abrigo ou santuário.</p>' : ''}</section>` : ''}
        ${playing && safe && !atlas.trimmed && deckTotal > 7 && atlas.played.some(id => atlas.cards[id].era === -1) ? `<details class="atlas-trim"><summary>Aposentar equipamento · 2 pesquisa</summary>
          <div class="atlas-site-actions">${[...new Set(atlas.played)].filter(id => atlas.cards[id].era === -1).map(id => button('Retirar ' + escape(atlas.cards[id].name), 'atlas-trim', resources.pesquisa >= 2, id)).join('')}</div></details>` : ''}
        <details class="atlas-collection"><summary>Ver composição do baralho</summary>
          <ul>${Object.entries(atlas.collection).map(([id, count]) => `<li>${cardArt(atlas.cards[id])}<span>${count}× ${escape(atlas.cards[id].name)}</span></li>`).join('')}</ul></details>
      </section>
      ${atlas.gear ? `<section class="atlas-market" id="atlas-gear"><div class="atlas-section-heading"><div><h2>Loja de equipamentos</h2>
        <p>Use pesquisa para melhorar seu baralho de ações. Até duas compras por turno.</p></div><span>${atlas.gear.stock} em estoque</span></div>
        <div class="atlas-cards">${atlas.gear.market.map((id, slot) => id === null ? '' : cardView(id, slot, true)).join('') || '<p>A loja está vazia.</p>'}</div>
      </section>` : ''}
      <section class="atlas-market" id="atlas-market"><div class="atlas-section-heading"><div><h2>Mercado de criaturas</h2>
        <p>${atlas.expanded ? 'Recrute uma criatura por turno para seu baralho de batalha.' : 'As cartas recrutadas vão para o descarte.'}</p></div></div>
        <div class="atlas-cards">${atlas.market.map((id, slot) => id === null ? '' : cardView(id, slot)).join('') || '<p>O mercado está vazio.</p>'}</div>
      </section>
    </div>`}
  </div>`;
}

const atlasEffectQueue = [];
let atlasEffectTimer;
const atlasAtmosphere = document.getElementById('atlas-atmosphere');
const atlasReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const atlasMotionGroups = new Map([['token', new Set()], ['scene', new Set()], ['card', new Set()]]);
let atlasActionTimer;
let atlasSceneFade;

function atlasAttachAtmosphere(game) {
  if (!atlasAtmosphere) return;
  const scene = game.querySelector('.atlas-top');
  if (!scene) return;
  atlasAtmosphere.hidden = false;
  scene.prepend(atlasAtmosphere);
  if (atlasSceneFade) scene.prepend(atlasSceneFade);
}

function atlasSetupMotion(name, dataKey, storageKey) {
  const toggle = document.getElementById('atlas-' + name + '-motion');
  if (!toggle) return;
  try { toggle.checked = localStorage.getItem(storageKey) !== 'off'; } catch { /* Optional persistence. */ }
  const apply = () => { document.body.dataset[dataKey] = toggle.checked ? 'on' : 'off'; };
  apply();
  toggle.addEventListener('change', () => {
    apply();
    if (!toggle.checked) for (const animation of atlasMotionGroups.get(name) ?? []) animation.cancel();
    try { localStorage.setItem(storageKey, document.body.dataset[dataKey]); } catch { /* Optional persistence. */ }
  });
}

atlasSetupMotion('background', 'atlasMotion', 'atlas:background-motion');
atlasSetupMotion('token', 'atlasTokenMotion', 'atlas:token-motion');
atlasSetupMotion('card', 'atlasCardMotion', 'atlas:card-motion');
atlasSetupMotion('scene', 'atlasSceneMotion', 'atlas:scene-motion');
atlasReducedMotion.addEventListener('change', event => {
  if (event.matches) for (const group of atlasMotionGroups.values()) for (const animation of group) animation.cancel();
});

function atlasRecordTokens(board) {
  if (atlasReducedMotion.matches || document.body.dataset.atlasTokenMotion !== 'on') return undefined;
  return new Map(Array.from(board.querySelectorAll('[data-atlas-token]'), token => [token.dataset.atlasToken, {
    place: Number(token.closest('[data-atlas-place]').dataset.atlasPlace), rect: token.getBoundingClientRect(),
  }]));
}

function atlasTrackMotion(group, element, keyframes, options, cleanup = () => {}) {
  const animation = element.animate(keyframes, options);
  const animations = atlasMotionGroups.get(group);
  animations.add(animation);
  const complete = () => { animations.delete(animation); cleanup(); };
  animation.finished.then(complete, complete);
}

function atlasAnimateTokens(board, previous, links) {
  if (!previous?.size) return;
  for (const token of board.querySelectorAll('[data-atlas-token]')) {
    const old = previous.get(token.dataset.atlasToken);
    if (!old) continue;
    const place = Number(token.closest('[data-atlas-place]').dataset.atlasPlace);
    if (!links.some(([a, b]) => (a === old.place && b === place) || (b === old.place && a === place))) continue;
    const next = token.getBoundingClientRect();
    const x = old.rect.left - next.left;
    const y = old.rect.top - next.top;
    atlasTrackMotion('token', token, [
      { transform: `translate(${x}px, ${y}px) scale(.85)`, offset: 0 },
      { transform: `translate(${x * .42}px, ${y * .42 - 13}px) rotate(-12deg) scale(1.18)`, offset: .58 },
      { transform: 'translate(0, 0) scale(.9)', offset: .87 },
      { transform: 'translate(0, 0) scale(1)', offset: 1 },
    ], { duration: 520, easing: 'ease-out' });
  }
}

function atlasTransitionScene(from, to) {
  if (from === to) return;
  for (const animation of atlasMotionGroups.get('scene')) animation.cancel();
  if (!from || !to || atlasReducedMotion.matches || document.body.dataset.atlasSceneMotion !== 'on') return;
  const hero = document.querySelector('.atlas-top');
  if (!hero) return;
  for (const [parent, className] of [[document.body, 'atlas-page-fade'], [hero, 'atlas-scene-fade']]) {
    const layer = document.createElement('div');
    layer.className = className;
    layer.dataset.atlasRegion = from;
    layer.setAttribute('aria-hidden', 'true');
    parent.prepend(layer);
    if (parent === hero) atlasSceneFade = layer;
    atlasTrackMotion('scene', layer, [{ opacity: 1 }, { opacity: 0 }], { duration: 640, easing: 'ease-out' }, () => {
      if (atlasSceneFade === layer) atlasSceneFade = undefined;
      layer.remove();
    });
  }
}
const atlasSoundFiles = ['raiz', 'mare', 'forja', 'eter', 'evolucao', 'duelo'];
const atlasSoundSettings = { volume: 45, muted: false };
const atlasMusicSettings = { volume: 25, muted: false };
const atlasSoundBuffers = new Map();
const atlasMusicBuffers = new Map();
const atlasRegionKeys = new Map([['Costa', 'costa'], ['Mata', 'mata'], ['Maré', 'mare'], ['Forja', 'forja'], ['Éter', 'eter']]);
let atlasAudio;
let atlasGain;
let atlasMusicGain;
let atlasMusicTrack;
let atlasMusicRegion;
let atlasMusicPending;
let atlasTutorialPlaying = false;
let atlasPlayingSound;
let atlasAudioVersion = 0;

function atlasStopSound() {
  atlasAudioVersion++;
  atlasPlayingSound?.stop();
  atlasPlayingSound = undefined;
}

function atlasApplyVolume() {
  if (atlasGain) atlasGain.gain.value = atlasSoundSettings.muted ? 0 : atlasSoundSettings.volume / 100;
}

function atlasUnlockSound() {
  if (!atlasAudio) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    atlasAudio = new Context();
    atlasGain = atlasAudio.createGain();
    atlasGain.connect(atlasAudio.destination);
    atlasMusicGain = atlasAudio.createGain();
    atlasMusicGain.connect(atlasAudio.destination);
    atlasApplyVolume();
    atlasApplyMusicVolume();
    if (!atlasSoundSettings.muted) for (const cue of atlasSoundFiles) atlasLoadSound(cue).catch(() => {});
  }
  if (atlasAudio.state === 'suspended') atlasAudio.resume().catch(() => {});
  atlasRefreshMusic();
}

function atlasLoadSound(cue) {
  if (!atlasSoundBuffers.has(cue)) {
    const buffer = fetch('/midia/atlas/som/' + cue + '.wav').then(response => {
      if (!response.ok) throw new Error('Som indisponível');
      return response.arrayBuffer();
    }).then(data => atlasAudio.decodeAudioData(data)).catch(error => {
      atlasSoundBuffers.delete(cue);
      throw error;
    });
    atlasSoundBuffers.set(cue, buffer);
  }
  return atlasSoundBuffers.get(cue);
}

async function atlasPlaySound(cue) {
  if (!atlasAudio || atlasSoundSettings.muted || atlasSoundSettings.volume === 0 || !cue) return;
  atlasStopSound();
  const version = atlasAudioVersion;
  try {
    if (atlasAudio.state === 'suspended') await atlasAudio.resume();
    const buffer = await atlasLoadSound(cue);
    if (version !== atlasAudioVersion || atlasSoundSettings.muted || atlasSoundSettings.volume === 0) return;
    const source = atlasAudio.createBufferSource();
    source.buffer = buffer;
    source.connect(atlasGain);
    source.onended = () => { if (atlasPlayingSound === source) atlasPlayingSound = undefined; };
    source.start();
    atlasPlayingSound = source;
  } catch { /* The game remains usable if audio is unavailable. */ }
}

function atlasApplyMusicVolume() {
  if (atlasMusicGain) atlasMusicGain.gain.value = atlasMusicSettings.muted ? 0 : atlasMusicSettings.volume / 100 * (atlasTutorialPlaying ? .18 : 1);
}

function atlasFadeMusicOut() {
  if (!atlasMusicTrack) return;
  const { source, layer } = atlasMusicTrack;
  const now = atlasAudio.currentTime;
  if (typeof layer.gain.cancelAndHoldAtTime === 'function') layer.gain.cancelAndHoldAtTime(now);
  else {
    const level = layer.gain.value;
    layer.gain.cancelScheduledValues(now);
    layer.gain.setValueAtTime(level, now);
  }
  layer.gain.linearRampToValueAtTime(0, now + .8);
  source.stop(now + .82);
  atlasMusicTrack = undefined;
}

function atlasRefreshMusic() {
  const cue = atlasMusicRegion;
  if (!atlasAudio || !cue || atlasMusicSettings.muted || atlasMusicSettings.volume === 0) {
    atlasMusicPending = undefined;
    atlasFadeMusicOut();
    return;
  }
  if (atlasMusicTrack?.cue === cue) {
    atlasMusicPending = undefined;
    return;
  }
  if (atlasMusicPending?.cue === cue) return;
  const pending = { cue };
  atlasMusicPending = pending;
  if (!atlasMusicBuffers.has(cue)) {
    const buffer = fetch('/midia/atlas/musica/' + cue + '.mp3').then(response => {
      if (!response.ok) throw new Error('Trilha indisponível');
      return response.arrayBuffer();
    }).then(data => atlasAudio.decodeAudioData(data)).catch(error => {
      atlasMusicBuffers.delete(cue);
      throw error;
    });
    atlasMusicBuffers.set(cue, buffer);
  }
  atlasMusicBuffers.get(cue).then(buffer => {
    if (atlasMusicPending !== pending) return;
    atlasMusicPending = undefined;
    atlasFadeMusicOut();
    const source = atlasAudio.createBufferSource();
    const layer = atlasAudio.createGain();
    const now = atlasAudio.currentTime;
    source.buffer = buffer;
    source.loop = true;
    source.connect(layer).connect(atlasMusicGain);
    layer.gain.setValueAtTime(0, now);
    layer.gain.linearRampToValueAtTime(1, now + .8);
    source.onended = () => { source.disconnect(); layer.disconnect(); };
    source.start();
    atlasMusicTrack = { cue, source, layer };
  }).catch(() => { if (atlasMusicPending === pending) atlasMusicPending = undefined; });
}

function atlasRegionKey(state) {
  const atlas = state?.phase === 'atlas-play' || state?.phase === 'finished' ? state.atlas : undefined;
  const player = atlas?.members.find(member => member.id === state.me);
  return atlasRegionKeys.get(atlas?.places[player?.place]?.region);
}

function atlasSyncRegion(state) {
  const region = atlasRegionKey(state);
  const previous = document.body.dataset.atlasRegion;
  if (region) document.body.dataset.atlasRegion = region;
  else delete document.body.dataset.atlasRegion;
  atlasTransitionScene(previous, region);
  atlasMusicRegion = state?.phase === 'atlas-play' ? region : undefined;
  atlasRefreshMusic();
}

function atlasReadSoundPreference(key, settings) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Number.isInteger(saved?.volume) && saved.volume >= 0 && saved.volume <= 100) settings.volume = saved.volume;
    if (typeof saved?.muted === 'boolean') settings.muted = saved.muted;
  } catch { /* Private browsing can disable local storage. */ }
}

function atlasSaveSoundPreference(key, settings) {
  try { localStorage.setItem(key, JSON.stringify(settings)); } catch { /* Optional persistence. */ }
}

function atlasSetupMusic() {
  const volume = document.getElementById('atlas-music-volume');
  const mute = document.getElementById('atlas-music-mute');
  const output = document.getElementById('atlas-music-volume-value');
  if (!volume || !mute || !output) return;
  atlasReadSoundPreference('atlas:music', atlasMusicSettings);
  volume.value = atlasMusicSettings.volume;
  mute.checked = atlasMusicSettings.muted;
  output.value = atlasMusicSettings.volume + '%';
  const save = () => {
    atlasMusicSettings.volume = Number(volume.value);
    atlasMusicSettings.muted = mute.checked;
    output.value = atlasMusicSettings.volume + '%';
    atlasApplyMusicVolume();
    atlasUnlockSound();
    atlasSaveSoundPreference('atlas:music', atlasMusicSettings);
  };
  volume.addEventListener('input', save);
  mute.addEventListener('change', save);
}

function atlasSetupSound() {
  const volume = document.getElementById('atlas-volume');
  const mute = document.getElementById('atlas-mute');
  const output = document.getElementById('atlas-volume-value');
  const test = document.getElementById('atlas-sound-test');
  if (!volume || !mute || !output || !test) return;
  atlasReadSoundPreference('atlas:sound', atlasSoundSettings);
  volume.value = atlasSoundSettings.volume;
  mute.checked = atlasSoundSettings.muted;
  const update = () => {
    output.value = atlasSoundSettings.volume + '%';
    test.disabled = atlasSoundSettings.muted || atlasSoundSettings.volume === 0;
    if (test.disabled) atlasStopSound();
    atlasApplyVolume();
  };
  const save = () => {
    atlasSoundSettings.volume = Number(volume.value);
    atlasSoundSettings.muted = mute.checked;
    update();
    atlasSaveSoundPreference('atlas:sound', atlasSoundSettings);
  };
  update();
  volume.addEventListener('input', save);
  mute.addEventListener('change', save);
  test.addEventListener('click', () => { atlasUnlockSound(); atlasPlaySound('duelo'); });
  for (const gesture of ['pointerdown', 'keydown']) document.addEventListener(gesture, atlasUnlockSound, { passive: true });
}

atlasSetupSound();
atlasSetupMusic();

const atlasTutorial = document.querySelector('.atlas-tutorial');
if (atlasTutorial) {
  const updateTutorialAudio = () => {
    atlasTutorialPlaying = !atlasTutorial.paused && !atlasTutorial.ended;
    atlasApplyMusicVolume();
  };
  for (const event of ['play', 'pause', 'ended']) atlasTutorial.addEventListener(event, updateTutorialAudio);
}

function atlasClearEffects() {
  atlasStopSound();
  atlasEffectQueue.length = 0;
  clearTimeout(atlasEffectTimer);
  atlasEffectTimer = undefined;
  document.getElementById('atlas-effects')?.replaceChildren();
  clearTimeout(atlasActionTimer);
  const flash = document.getElementById('atlas-action-flash');
  if (flash) flash.hidden = true;
}

function atlasShowAction(event, atlas) {
  const flash = document.getElementById('atlas-action-flash');
  if (!flash) return;
  const card = atlas.cards[event.card];
  const player = atlas.members.find(member => member.id === event.player);
  flash.textContent = event.kind === 'hunt' ? card.name + (event.won ? ' · Guardião vencido' : ' · Ataque defendido')
    : player.name + ' jogou ' + (event.count === 1 ? card.name : event.count + ' cartas');
  flash.hidden = false;
  const group = atlasMotionGroups.get('card');
  for (const animation of group) animation.cancel();
  if (!atlasReducedMotion.matches && document.body.dataset.atlasCardMotion === 'on') {
    atlasTrackMotion('card', flash, [
      { opacity: 0, transform: 'translateY(20px) scale(.92)' },
      { opacity: 1, transform: 'translateY(0) scale(1)' },
    ], { duration: 330, easing: 'ease-out' });
    const token = [...document.querySelectorAll('[data-atlas-token]')].find(item => item.dataset.atlasToken === event.player);
    if (token) atlasTrackMotion('card', token, [
      { filter: 'drop-shadow(0 0 0 transparent)' },
      { filter: 'drop-shadow(0 0 11px #ffdf7b) brightness(1.42)' },
      { filter: 'drop-shadow(0 0 0 transparent)' },
    ], { duration: 630 });
  }
  clearTimeout(atlasActionTimer);
  atlasActionTimer = setTimeout(() => { flash.hidden = true; }, 1450);
}

function atlasSyncEffects(previous, next, escape) {
  if (!next.atlas.startedAt || previous?.atlas?.startedAt !== next.atlas.startedAt) {
    atlasClearEffects();
    return;
  }
  const latest = previous.atlas.effects?.at(-1)?.id ?? 0;
  for (const event of next.atlas.effects ?? []) {
    if (event.id <= latest) continue;
    if (event.kind === 'gear' || event.kind === 'hunt') {
      atlasShowAction(event, next.atlas);
      if (event.kind === 'hunt') atlasPlaySound('duelo');
    } else atlasEffectQueue.push({ event, atlas: next.atlas });
  }
  if (atlasEffectTimer === undefined) atlasNextEffect(escape);
}

function atlasNextEffect(escape) {
  const queued = atlasEffectQueue.shift();
  if (!queued) return;
  const { event, atlas } = queued;
  if (event.kind === 'duel') {
    atlasPlaySound('duelo');
    atlasEffectTimer = setTimeout(() => {
      atlasEffectTimer = undefined;
      atlasNextEffect(escape);
    }, 700);
    return;
  }
  const stage = document.getElementById('atlas-effects');
  if (!stage) return;
  const playerName = id => escape(atlas.members.find(member => member.id === id)?.name ?? 'Jogador');
  const cardImage = id => `<img src="/midia/atlas/cartas/${id}.jpg" width="384" height="288" alt="" decoding="async">`;
  const evolution = event.kind === 'evolution';
  const card = atlas.cards[evolution ? event.to : event.attackerCard];
  const type = atlas.types[card.era].name;
  stage.innerHTML = `<div class="atlas-effect atlas-effect--${event.kind}" data-era="${card.era}">
    ${evolution ? `<div class="atlas-effect-art" aria-hidden="true">
      <span class="atlas-effect-before">${cardImage(event.from)}</span>
      <span class="atlas-effect-after">${cardImage(event.to)}</span><span class="atlas-effect-ring"></span>
    </div>
    <p><strong>Evolução</strong><span>${playerName(event.player)}: ${escape(atlas.cards[event.from].name)} → ${escape(card.name)}</span></p>` :
    `<div class="atlas-effect-impact" aria-hidden="true">${cardImage(event.attackerCard)}<span class="atlas-effect-ring"></span></div>
    <p><strong>Vantagem de tipo</strong><span>${escape(type)} sobre ${escape(atlas.types[atlas.cards[event.defenderCard].era].name)} · +1 ao ataque</span>
      <span>${playerName(event.target)} recebeu ${event.damage} de dano${event.blocked ? ' · ' + event.blocked + ' bloqueado pela guarda' : ''}</span></p>`}
  </div>`;
  const frame = stage.firstElementChild;
  const tile = evolution ? null : document.querySelector(`[data-atlas-place="${event.place}"]`);
  const start = () => {
    if (!frame.isConnected || frame.dataset.running) return;
    frame.dataset.running = 'true';
    atlasPlaySound(evolution ? 'evolucao' : atlasSoundFiles[card.era]);
    tile?.setAttribute('data-atlas-hit', card.era);
    clearTimeout(atlasEffectTimer);
    atlasEffectTimer = setTimeout(() => {
      tile?.removeAttribute('data-atlas-hit');
      stage.replaceChildren();
      atlasEffectTimer = undefined;
      atlasNextEffect(escape);
    }, evolution ? 2550 : 2150);
  };
  atlasEffectTimer = setTimeout(start, 420);
  Promise.allSettled(Array.from(frame.querySelectorAll('img'), image => image.decode())).then(start);
}
