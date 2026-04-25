const express = require('express');
const router = express.Router();
const pool = require('../db');

function getCookie(req, name) {
  const cookies = req.headers.cookie || '';
  const cookie = cookies.split('; ').find(item => item.startsWith(name + '='));
  if (!cookie) return null;
  return decodeURIComponent(cookie.split('=')[1]);
}

router.get('/my', async (req, res) => {
  try {
    const userId = getCookie(req, 'user_id');
    if (!userId) return res.status(401).json({ message: 'Не авторизован' });

    const result = await pool.query(
      `SELECT 
        o.id_order, o.order_date, o.total_amount, o.phone_number, o.payment_method, o.status,
        s.id_session, s.date_session, s.session_start, s.session_end, rt.record_type, rm.room_name,
        e.equipment_name, r.start_date, r.end_date,
        sv.service_name
       FROM orders o
       LEFT JOIN sessions s ON s.order_id = o.id_order
       LEFT JOIN record_types rt ON rt.id_record_type = s.record_type_id
       LEFT JOIN rooms rm ON rm.id_room = s.room_id
       LEFT JOIN rents r ON r.order_id = o.id_order
       LEFT JOIN equipments e ON e.id_equipment = r.equipment_id
       LEFT JOIN orders_services os ON os.order_id = o.id_order
       LEFT JOIN services sv ON sv.id_service = os.service_id
       WHERE o.user_id = $1
       ORDER BY o.id_order DESC`,
      [userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения заказов' });
  }
});

router.get('/all', async (req, res) => {
  try {
    const role = getCookie(req, 'role');
    if (role !== 'Администратор') return res.status(403).json({ message: 'Нет доступа' });

    const result = await pool.query(
      `SELECT o.*, u.username, u.phone, u.email
       FROM orders o
       JOIN users u ON u.id_user = o.user_id
       ORDER BY o.id_order DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения заказов' });
  }
});

router.post('/service', async (req, res) => {
  const client = await pool.connect();
  try {
    const userId = getCookie(req, 'user_id');
    if (!userId) return res.redirect('/login.html');

    const { service_id, payment_method, phone_number } = req.body;

    await client.query('BEGIN');

    const serviceResult = await client.query(
      'SELECT service_price FROM services WHERE id_service = $1 AND status = TRUE',
      [service_id]
    );

    if (serviceResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.send('Услуга не найдена');
    }

    const price = serviceResult.rows[0].service_price;

    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_amount, phone_number, payment_method, status)
       VALUES ($1, $2, $3, $4, TRUE)
       RETURNING id_order`,
      [userId, price, phone_number || null, payment_method]
    );

    await client.query(
      `INSERT INTO orders_services (order_id, service_id, order_service_total_price)
       VALUES ($1, $2, $3)`,
      [orderResult.rows[0].id_order, service_id, price]
    );

    await client.query('COMMIT');
    res.redirect('/order.html');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(500).send('Ошибка оформления услуги');
  } finally {
    client.release();
  }
});

module.exports = router;
