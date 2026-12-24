function cityHud(state, escape, message) {
  const { city, phase, players, me, host, code } = state;
  const { role, alive, log, targets, chosen } = city;
  const active = alive.includes(me);
  const nameOf = id => escape(players.find(player => player.id === id)?.name ?? 'Jogador');
  const hostCanAdvance = me === host && phase === 'city-discuss';
  const heading = {
    'city-night': 'A cidade dorme',
    'city-discuss': 'A cidade acorda',
    'city-vote': 'Hora de votar',
    finished: city.winner === 'mafia' ? 'A máfia venceu' : 'A cidade venceu',
  }[phase];
  const latest = log[0];
  const death = event => event.eliminated ? nameOf(event.eliminated) + ' saiu da partida. Papel revelado: ' + escape(city.roster[event.eliminated]) + '.' :
    event.kind === 'night' ? 'Ninguém saiu durante a noite.' : 'A votação não eliminou ninguém.';
  const button = (label, action, target = '') =>
    `<button class="secondary city-action" type="button" data-city-action="${action}" data-city-target="${target}">${label}</button>`;
  const choiceButtons = action => `<div class="city-choices">${targets.map(id => button(nameOf(id), action, id)).join('')}</div>`;
  return `<div class="city-hud" data-city-phase="${phase}">
    <div class="city-hero">
      <div><p class="eyebrow">Cidade Dorme · Sala ${escape(code)}</p><h1>${heading}</h1>
        <p>${phase === 'finished' ? 'Confira os papéis revelados na lista de jogadores.' : `Rodada ${city.day} · <span id="city-clock" data-until="${city.until}"></span>`}</p></div>
      ${phase === 'finished' && me === host ? button('Voltar à sala', 'reset') : ''}
      ${phase !== 'finished' ? `<button class="secondary city-action" type="button" data-city-action="city-advance" id="city-advance" ${hostCanAdvance ? '' : 'hidden'}>${hostCanAdvance ? 'Abrir votação' : 'Avançar fase'}</button>` : ''}
    </div>
    <div class="city-grid">
      <section class="city-panel">
        ${latest ? `<p class="city-outcome">${death(latest)}</p>` : ''}
        ${!active && phase !== 'finished' ? '<p class="city-outcome">Você saiu da partida. Acompanhe como espectador.</p>' : ''}
        ${phase === 'city-night' ? `<h2>Ações da noite</h2>${!active || !targets.length ?
          '<p>Aguarde a cidade acordar.</p>' : chosen ? '<p>Sua ação está registrada. Aguarde o amanhecer.</p>' :
          `<p>${role.name === 'Máfia' ? 'Escolha um alvo.' : role.name === 'Médico' ? 'Quem você vai proteger?' : 'Quem você quer investigar?'}</p>${choiceButtons('city-night-action')}`}` : ''}
        ${phase === 'city-discuss' ? `<h2>Discussão</h2><p>Compartilhem suspeitas. Os votos abrem ao final da discussão.</p>
          <div class="city-chat" id="city-chat" role="log" aria-label="Discussão da cidade">${city.chat.filter(line => line.day === city.day).map(line =>
            `<p><strong>${nameOf(line.id)}</strong> ${escape(line.text)}</p>`).join('') || '<p>Ainda não há mensagens nesta rodada.</p>'}</div>
          ${active ? `<form id="city-chat-form"><label for="city-message">Sua mensagem</label><div><input id="city-message" maxlength="180" required value="${escape(message ?? '')}" autocomplete="off"><button class="primary">Enviar</button></div></form>` : ''}` : ''}
        ${phase === 'city-vote' ? `<h2>Votação secreta</h2>
          ${active && !chosen ? `<p>Vote em quem deve sair ou se abstenha.</p>${choiceButtons('city-vote')}${button('Abster-se', 'city-vote', 'abstain')}` :
          `<p>${chosen ? 'Seu voto foi registrado.' : 'Aguarde o resultado da votação.'}</p>`}` : ''}
        ${phase === 'finished' ? '<h2>Partida encerrada</h2>' : ''}
        ${log.length ? `<details class="city-history"><summary>Histórico da partida</summary><ul>${log.map(event =>
          `<li><strong>${event.kind === 'night' ? 'Noite' : 'Votação'} ${event.day}</strong><p>${death(event)}</p>
            ${event.tally ? `<small>${Object.entries(event.tally).map(([id, total]) => (id === 'abstain' ? 'Abstenções' : nameOf(id)) + ' · ' + total).join(' / ') || 'Nenhum voto.'}</small>` : ''}</li>`).join('')}</ul></details>` : ''}
      </section>
      <aside>
        <section class="city-panel city-role" data-team="${role.team}">
          <p class="eyebrow">Seu papel</p><h2>${escape(role.name)}</h2><p>${escape(role.text)}</p>
          ${city.mafia.length > 1 ? `<p>Aliados: ${city.mafia.filter(id => id !== me).map(nameOf).join(', ')}.</p>` : ''}
          ${city.reports.length ? `<h3>Investigações</h3><ul>${city.reports.map(report =>
            `<li>Noite ${report.day} · ${nameOf(report.target)} ${report.mafia ? 'é da máfia' : 'é da cidade'}.</li>`).join('')}</ul>` : ''}
        </section>
        <section class="city-panel"><h2>Jogadores</h2><ul class="city-roster">${players.map(player =>
          `<li><strong>${nameOf(player.id)}${player.id === me ? ' (você)' : ''}</strong><span>${city.roster[player.id] ? escape(city.roster[player.id]) + ' · ' : ''}${alive.includes(player.id) ? 'Na partida' : 'Espectador'}</span></li>`).join('')}</ul></section>
      </aside>
    </div>
  </div>`;
}
