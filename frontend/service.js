async function loadServices() {
  const response = await fetch('/api/services');
  const services = await response.json();

  const block = document.getElementById('services');

  if (services.length === 0) {
    block.innerHTML = '<p>Услуг пока нет</p>';
    return;
  }

  block.innerHTML = services.map(s => `
    <div class="card">
      <h3>${s.service_name}</h3>
      <p>${s.description || ''}</p>
      <p><b>Цена:</b> ${s.service_price} ₽</p>

      <form method="POST" action="/api/orders/service">
        <input type="hidden" name="service_id" value="${s.id_service}">

        <input
          type="text"
          name="phone_number"
          placeholder="Телефон для связи"
        >

        <select name="payment_method" required>
          <option value="">Выберите оплату</option>
          <option value="Наличные">Наличные</option>
          <option value="Банковская карта">Банковская карта</option>
          <option value="Онлайн">Онлайн</option>
        </select>

        <button type="submit">Оформить услугу</button>
      </form>
    </div>
  `).join('');
}

loadServices();