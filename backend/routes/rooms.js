const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM rooms WHERE status = TRUE ORDER BY id_room');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения помещений' });
  }
});

router.get('/all', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM rooms ORDER BY id_room');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения помещений' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { room_name, price_per_hour, capacity } = req.body;
    await pool.query(
      `INSERT INTO rooms (room_name, price_per_hour, capacity, status)
       VALUES ($1, $2, $3, TRUE)`,
      [room_name, price_per_hour, capacity]
    );
    res.redirect('/admin');
  } catch (error) {
    console.error(error);
    res.status(500).send('Ошибка добавления помещения');
  }
});

router.post('/edit/:id', async (req, res) => {
  try {
    const { room_name, price_per_hour, capacity, status } = req.body;
    await pool.query(
      `UPDATE rooms
       SET room_name = $1, price_per_hour = $2, capacity = $3, status = $4
       WHERE id_room = $5`,
      [room_name, price_per_hour, capacity, status === 'true', req.params.id]
    );
    res.redirect('/admin');
  } catch (error) {
    console.error(error);
    res.status(500).send('Ошибка редактирования помещения');
  }
});

router.post('/delete/:id', async (req, res) => {
  try {
    await pool.query('UPDATE rooms SET status = FALSE WHERE id_room = $1', [req.params.id]);
    res.redirect('/admin');
  } catch (error) {
    console.error(error);
    res.status(500).send('Ошибка удаления помещения');
  }
});

module.exports = router;
