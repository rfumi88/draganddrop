async function loadOptions() {
  const roomsResponse = await fetch('/api/rooms');
  const rooms = await roomsResponse.json();

  const typesResponse = await fetch('/api/sessions/record-types');
  const types = await typesResponse.json();

  const roomSelect = document.getElementById('roomSelect');
  const typeSelect = document.getElementById('typeSelect');

  roomSelect.innerHTML = rooms.map(room => `
    <option value="${room.id_room}">
      ${room.room_name} — ${room.price_per_hour} ₽/час
    </option>
  `).join('');

  typeSelect.innerHTML = types.map(type => `
    <option value="${type.id_record_type}">
      ${type.record_type}
    </option>
  `).join('');
}

loadOptions();