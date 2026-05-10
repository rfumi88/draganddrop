async function loadRooms() {
  const response = await fetch('/api/rooms');
  const rooms = await response.json();

  const block = document.getElementById('rooms');

  if (rooms.length === 0) {
    block.innerHTML = '<p>Помещений пока нет</p>';
    return;
  }

  block.innerHTML = rooms.map(r => `
    <div class="card">
      <h3>${r.room_name}</h3>
      <p><b>Цена:</b> ${r.price_per_hour} ₽/час</p>
      <p><b>Вместимость:</b> ${r.capacity}</p>
      <a class="button" href="/sessions.html">Записаться</a>
    </div>
  `).join('');
}

loadRooms();