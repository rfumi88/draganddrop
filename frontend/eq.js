async function loadEquipment() {
  const response = await fetch('/api/equipments');
  const equipment = await response.json();

  const block = document.getElementById('equipment');

  if (equipment.length === 0) {
    block.innerHTML = '<p>Оборудования пока нет</p>';
    return;
  }

  block.innerHTML = equipment.map(e => `
    <div class="card">
      <h3>${e.equipment_name}</h3>

      <p>${e.brand || ''} ${e.model || ''}</p>

      <p><b>Категория:</b> ${e.category_name}</p>

      <p><b>Доступно:</b> ${e.available_amount}</p>

      <p><b>Залог:</b> ${e.deposit_amount} ₽</p>

      <form method="POST" action="/api/rents">
        <input
          type="hidden"
          name="equipment_id"
          value="${e.id_equipment}"
        >

        <input
          type="date"
          name="start_date"
          required
        >

        <input
          type="date"
          name="end_date"
          required
        >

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

        <label>
          <input type="checkbox" name="deposit_paid">
          Залог внесён
        </label>

        <button type="submit">Арендовать</button>
      </form>
    </div>
  `).join('');
}

loadEquipment();