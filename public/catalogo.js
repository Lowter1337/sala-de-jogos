const resumeRoom = document.getElementById('resume-room');
const roomFilter = document.getElementById('room-filter');
const gameNames = new Map(Array.from(roomFilter.options, option => [option.value, option.textContent]));
function refreshResumeRoom() {
  const url = salaResumeUrl();
  const game = url && new URL(url, location.href).pathname.slice(1);
  const listed = gameNames.has(game);
  resumeRoom.hidden = !listed;
  if (listed) resumeRoom.href = url;
  else resumeRoom.removeAttribute('href');
}
window.addEventListener('pageshow', refreshResumeRoom);
window.addEventListener('storage', refreshResumeRoom);
refreshResumeRoom();

const roomList = document.getElementById('room-list');
const roomStatus = document.getElementById('room-status');
let rooms = [];
let pending = false;
let loaded = false;
let failed = false;

function renderRooms() {
  const visible = rooms.filter(room => !roomFilter.value || room.game === roomFilter.value);
  roomList.hidden = !visible.length;
  roomStatus.hidden = visible.length > 0;
  roomStatus.textContent = failed ? 'Não foi possível carregar as salas. Vamos tentar novamente.'
    : !loaded ? 'Carregando salas abertas…'
    : roomFilter.value ? 'Nenhuma sala aberta para este jogo.' : 'Nenhuma sala aberta agora. Escolha um jogo para criar a primeira.';

  roomList.replaceChildren(...visible.map(room => {
    const row = document.createElement('li');
    const game = gameNames.get(room.game);
    const content = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = 'Sala de ' + room.host;
    const label = document.createElement('span');
    label.textContent = game + ' · ' + room.players + '/' + room.capacity + ' jogadores';
    content.append(title, label);
    const link = document.createElement('a');
    link.className = 'secondary play-link';
    link.href = '/' + room.game + '?sala=' + encodeURIComponent(room.code);
    link.textContent = 'Entrar';
    link.setAttribute('aria-label', 'Entrar na sala de ' + room.host + ' em ' + game);
    row.append(content, link);
    return row;
  }));
}

async function refreshRooms() {
  if (pending || document.hidden) return;
  pending = true;
  try {
    const response = await fetch('/api/rooms', { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('Lista indisponível');
    const data = await response.json();
    const next = data.rooms.filter(room => room.game && gameNames.has(room.game));
    const changed = !loaded || failed || JSON.stringify(next) !== JSON.stringify(rooms);
    rooms = next;
    loaded = true;
    failed = false;
    if (changed) renderRooms();
  } catch {
    if (!failed) {
      failed = true;
      rooms = [];
      renderRooms();
    }
  } finally {
    pending = false;
  }
}

roomFilter.addEventListener('change', renderRooms);
document.addEventListener('visibilitychange', refreshRooms);
setInterval(refreshRooms, 5000);
refreshRooms();
