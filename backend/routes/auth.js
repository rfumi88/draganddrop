const express = require('express');
const router = express.Router();
const pool = require('../db');

router.post('/register', async (req, res) => {
  try {
    const { username, password, email, phone, name, surname, last_name, card_number } = req.body;

    const result = await pool.query(
      'SELECT register_user($1, $2, $3, $4, $5, $6, $7, $8) AS message',
      [username, password, email, phone, name, surname, last_name || null, card_number || null]
    );

    const message = result.rows[0].message;

    if (!String(message).toLowerCase().includes('успеш')) {
      return res.send(`<h1>${message}</h1><a href="/register.html">Назад к регистрации</a>`);
    }

    return res.redirect('/login.html');
  } catch (error) {
    console.error(error);
    return res.status(500).send('Ошибка регистрации');
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const result = await pool.query(
      'SELECT * FROM authorize_user($1, $2)',
      [username, password]
    );

    const user = result.rows[0];

    if (!user || !user.user_id) {
      return res.send('<h1>Неверный логин или пароль</h1><a href="/login.html">Попробовать снова</a>');
    }

    res.cookie('user_id', user.user_id, { httpOnly: true, sameSite: 'lax' });
    res.cookie('role', user.role_name, { httpOnly: true, sameSite: 'lax' });

    if (user.role_name === 'Администратор') {
      return res.redirect('/admin');
    }

    return res.redirect('/profile');
  } catch (error) {
    console.error(error);
    return res.status(500).send('Ошибка авторизации');
  }
});

router.get('/logout', (req, res) => {
  res.clearCookie('user_id');
  res.clearCookie('role');
  return res.redirect('/login.html');
});

module.exports = router;
