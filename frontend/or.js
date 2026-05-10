async function loadOrders() {
  const response = await fetch('/api/orders/my');

  if (response.status === 401) {
    window.location.href = '/login.html';
    return;
  }

  const orders = await response.json();
  const block = document.getElementById('orders');

  if (orders.length === 0) {
    block.innerHTML = '<p>У вас пока нет заказов</p>';
    return;
  }

  block.innerHTML = orders.map(order => {
    let type = 'Заказ';
    let details = '';

    if (order.service_name) {
      type = 'Услуга';
      details = order.service_name;
    }

    if (order.id_session) {
      type = 'Запись на сессию';
      details = `
        ${order.room_name || ''}
        ${order.record_type ? ', ' + order.record_type : ''}
        ${order.date_session || ''}
        ${order.session_start || ''} - ${order.session_end || ''}
      `;
    }

    if (order.equipment_name) {
      type = 'Аренда оборудования';
      details = `
        ${order.equipment_name},
        ${order.start_date || ''} - ${order.end_date || ''}
      `;
    }

    return `
      <div class="card">
        <h3>Заказ №${order.id_order}</h3>

        <p><b>Тип:</b> ${type}</p>

        <p><b>Детали:</b> ${details}</p>

        <p><b>Сумма:</b> ${order.total_amount} ₽</p>

        <p><b>Дата:</b> ${order.order_date}</p>

        <p><b>Оплата:</b> ${order.payment_method}</p>

        <p><b>Статус:</b> ${order.status ? 'Активен' : 'Закрыт'}</p>
      </div>
    `;
  }).join('');
}

loadOrders();