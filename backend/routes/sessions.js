const express = require('express');
const router = express.Router();
const pool = require('../db');

function getCookie(req, name) {
  const cookies = req.headers.cookie || '';
  const cookie = cookies.split('; ').find(item => item.startsWith(name + '='));
  if (!cookie) return null;
  return decodeURIComponent(cookie.split('=')[1]);
}

router.get('/record-types', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM record_types WHERE status = TRUE ORDER BY id_record_type');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения типов записи' });
  }
});

router.get('/all', async (req, res) => {
  try {
    const role = getCookie(req, 'role');
    if (role !== 'Администратор') return res.status(403).json({ message: 'Нет доступа' });

    const result = await pool.query(
      `SELECT s.*, o.user_id, u.username, rm.room_name, rt.record_type
       FROM sessions s
       JOIN orders o ON o.id_order = s.order_id
       JOIN users u ON u.id_user = o.user_id
       JOIN rooms rm ON rm.id_room = s.room_id
       JOIN record_types rt ON rt.id_record_type = s.record_type_id
       ORDER BY s.date_session DESC, s.session_start DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения сессий' });
  }
});

router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const userId = getCookie(req, 'user_id');
    if (!userId) return res.redirect('/login.html');

    const { room_id, record_type_id, date_session, session_start, session_end, discount_card, payment_method, phone_number } = req.body;

    await client.query('BEGIN');

    const roomResult = await client.query('SELECT price_per_hour FROM rooms WHERE id_room = $1 AND status = TRUE', [room_id]);
    if (roomResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.send('Помещение не найдено');
    }

    const start = Number(String(session_start).split(':')[0]) + Number(String(session_start).split(':')[1] || 0) / 60;
    const end = Number(String(session_end).split(':')[0]) + Number(String(session_end).split(':')[1] || 0) / 60;
    const hours = Math.max(end - start, 1);
    const price = Number(roomResult.rows[0].price_per_hour) * hours * (discount_card === 'on' ? 0.9 : 1);

    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_amount, phone_number, payment_method, status)
       VALUES ($1, $2, $3, $4, TRUE)
       RETURNING id_order`,
      [userId, price, phone_number || null, payment_method]
    );

    await client.query(
      `INSERT INTO sessions
       (order_id, date_session, session_start, session_end, record_type_id, room_id, discount_card, session_price)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [orderResult.rows[0].id_order, date_session, session_start, session_end, record_type_id, room_id, discount_card === 'on', price]
    );

    await client.query('COMMIT');
    res.redirect('/order.html');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(500).send('Ошибка записи на сессию');
  } finally {
    client.release();
  }
});

module.exports = router;
