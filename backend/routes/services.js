const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM services WHERE status = TRUE ORDER BY id_service');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения услуг' });
  }
});

router.get('/all', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM services ORDER BY id_service');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения услуг' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { service_name, description, service_price } = req.body;
    await pool.query(
      `INSERT INTO services (service_name, description, service_price, status)
       VALUES ($1, $2, $3, TRUE)`,
      [service_name, description || null, service_price]
    );
    res.redirect('/admin');
  } catch (error) {
    console.error(error);
    res.status(500).send('Ошибка добавления услуги');
  }
});

router.post('/edit/:id', async (req, res) => {
  try {
    const { service_name, description, service_price, status } = req.body;
    await pool.query(
      `UPDATE services
       SET service_name = $1, description = $2, service_price = $3, status = $4
       WHERE id_service = $5`,
      [service_name, description || null, service_price, status === 'true', req.params.id]
    );
    res.redirect('/admin');
  } catch (error) {
    console.error(error);
    res.status(500).send('Ошибка редактирования услуги');
  }
});

router.post('/delete/:id', async (req, res) => {
  try {
    await pool.query('UPDATE services SET status = FALSE WHERE id_service = $1', [req.params.id]);
    res.redirect('/admin');
  } catch (error) {
    console.error(error);
    res.status(500).send('Ошибка удаления услуги');
  }
});

module.exports = router;
