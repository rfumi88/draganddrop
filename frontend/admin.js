async function json(url) {
      const res = await fetch(url);
      return res.json();
    }

    async function loadAdmin() {
        const categorySelect = document.getElementById('categorySelect');
        const servicesList = document.getElementById('servicesList');
        const roomsList = document.getElementById('roomsList');
        const equipmentList = document.getElementById('equipmentList');
        const ordersList = document.getElementById('ordersList');
        const sessionsList = document.getElementById('sessionsList');
        const rentsList = document.getElementById('rentsList');
      const [services, rooms, equipment, categories, orders, sessions, rents] = await Promise.all([
        json('/api/services/all'),
        json('/api/rooms/all'),
        json('/api/equipments/all'),
        json('/api/equipments/categories'),
        json('/api/orders/all'),
        json('/api/sessions/all'),
        json('/api/rents/all')
      ]);

      categorySelect.innerHTML = categories.map(c => `<option value="${c.id_category}">${c.category_name}</option>`).join('');

      servicesList.innerHTML = services.map(s => `
        <div class="card">
          <b>${s.service_name}</b> — ${s.service_price} ₽ — ${s.status ? 'активна' : 'отключена'}
          <p>${s.description || ''}</p>
          <form method="POST" action="/api/services/delete/${s.id_service}"><button>Отключить</button></form>
        </div>
      `).join('');

      roomsList.innerHTML = rooms.map(r => `
        <div class="card">
          <b>${r.room_name}</b> — ${r.price_per_hour} ₽/час — вместимость: ${r.capacity} — ${r.status ? 'активно' : 'отключено'}
          <form method="POST" action="/api/rooms/delete/${r.id_room}"><button>Отключить</button></form>
        </div>
      `).join('');

      equipmentList.innerHTML = equipment.map(e => `
        <div class="card">
          <b>${e.equipment_name}</b> ${e.brand || ''} ${e.model || ''}<br>
          Категория: ${e.category_name}, доступно: ${e.available_amount}/${e.total_amount_eq}, статус: ${e.status ? 'активно' : 'отключено'}
          <form method="POST" action="/api/equipments/delete/${e.id_equipment}"><button>Отключить</button></form>
        </div>
      `).join('');

      ordersList.innerHTML = orders.map(o => `
        <div class="card">
          Заказ №${o.id_order}, пользователь: ${o.username}, сумма: ${o.total_amount} ₽, оплата: ${o.payment_method}, дата: ${o.order_date}
        </div>
      `).join('') || '<p>Заказов нет</p>';

      sessionsList.innerHTML = sessions.map(s => `
        <div class="card">
          ${s.username}: ${s.room_name}, ${s.record_type}, ${s.date_session}, ${s.session_start}–${s.session_end}, цена: ${s.session_price} ₽
        </div>
      `).join('') || '<p>Записей нет</p>';

      rentsList.innerHTML = rents.map(r => `
        <div class="card">
          ${r.username}: ${r.equipment_name}, ${r.start_date}–${r.end_date}, сумма: ${r.total_cost} ₽
        </div>
      `).join('') || '<p>Аренд нет</p>';
    }

    loadAdmin();