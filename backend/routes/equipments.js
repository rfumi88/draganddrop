const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT e.*, c.category_name
       FROM equipments e
       JOIN categories c ON c.id_category = e.category_id
       WHERE e.status = TRUE
       ORDER BY e.id_equipment`
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения оборудования' });
  }
});

router.get('/all', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT e.*, c.category_name
       FROM equipments e
       JOIN categories c ON c.id_category = e.category_id
       ORDER BY e.id_equipment`
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения оборудования' });
  }
});

router.get('/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY id_category'); //ORDER BY этосортировка
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка получения категорий' });
  }
});

//админ
router.post('/', async (req, res) => {
  try {
    const { category_id, equipment_name, brand, model, deposit_amount, min_per, max_per, total_amount_eq, available_amount } = req.body;
    await pool.query(
      `INSERT INTO equipments
       (category_id, equipment_name, brand, model, deposit_amount, min_per, max_per, total_amount_eq, available_amount, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,TRUE)`,
      [category_id, equipment_name, brand || null, model || null, deposit_amount, min_per, max_per, total_amount_eq, available_amount]
    );
    res.redirect('/admin');
  } catch (error) {
    console.error(error);
    res.status(500).send('Ошибка добавления оборудования');
  }
});

router.post('/delete/:id', async (req, res) => {
  try {
    await pool.query('UPDATE equipments SET status = FALSE WHERE id_equipment = $1', [req.params.id]);
    res.redirect('/admin');
  } catch (error) {
    console.error(error);
    res.status(500).send('Ошибка удаления оборудования');
  }
});

module.exports = router;
