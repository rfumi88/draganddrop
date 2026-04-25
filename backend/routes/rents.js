const express = require('express');
const router = express.Router();
const pool = require('../db');

function getCookie(req, name) {
  const cookies = req.headers.cookie || '';
  const cookie = cookies.split('; ').find(item => item.startsWith(name + '='));
  if (!cookie) return null;
  return decodeURIComponent(cookie.split('=')[1]);
}

router.get('/all', async (req, res) => {
  try {
    const role = getCookie(req, 'role');
    if (role !== 'Администратор') return res.status(403).json({ message: 'Нет доступа' });

    const result = await pool.query(
      `SELECT r.*, e.equipment_name, o.user_id, u.username
       FROM rents r
       JOIN equipments e ON e.id_equipment = r.equipment_id
       JOIN orders o ON o.id_order = r.order_id
       JOIN users u ON u.id_user = o.user_id
       ORDER BY r.id_rent DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения аренд' });
  }
});

router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const userId = getCookie(req, 'user_id');
    if (!userId) return res.redirect('/login.html');

    const { equipment_id, start_date, end_date, deposit_paid, payment_method, phone_number } = req.body;

    await client.query('BEGIN');

    const eqResult = await client.query(
      'SELECT deposit_amount, available_amount, min_per FROM equipments WHERE id_equipment = $1 AND status = TRUE',
      [equipment_id]
    );

    if (eqResult.rows.length === 0 || Number(eqResult.rows[0].available_amount) <= 0) {
      await client.query('ROLLBACK');
      return res.send('Оборудование недоступно');
    }

    const start = new Date(start_date);
    const end = new Date(end_date);
    const days = Math.max(Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1, 1);
    const dayPrice = Number(eqResult.rows[0].deposit_amount) / Math.max(Number(eqResult.rows[0].min_per), 1);
    const totalCost = dayPrice * days;

    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_amount, phone_number, payment_method, status)
       VALUES ($1, $2, $3, $4, TRUE)
       RETURNING id_order`,
      [userId, totalCost, phone_number || null, payment_method]
    );

    await client.query(
      `INSERT INTO rents (equipment_id, order_id, start_date, end_date, total_cost, deposit_paid, status)
       VALUES ($1,$2,$3,$4,$5,$6,TRUE)`,
      [equipment_id, orderResult.rows[0].id_order, start_date, end_date, totalCost, deposit_paid === 'on']
    );

    await client.query(
      'UPDATE equipments SET available_amount = available_amount - 1 WHERE id_equipment = $1',
      [equipment_id]
    );

    await client.query('COMMIT');
    res.redirect('/order.html');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(500).send('Ошибка аренды оборудования');
  } finally {
    client.release();
  }
});

module.exports = router;
