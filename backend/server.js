const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const servicesRoutes = require('./routes/services');
const roomsRoutes = require('./routes/rooms');
const equipmentsRoutes = require('./routes/equipments');
const ordersRoutes = require('./routes/orders');
const sessionsRoutes = require('./routes/sessions');
const rentsRoutes = require('./routes/rents');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); //HTTP файлы
app.use(express.static(path.join(__dirname, '../frontend')));

function getCookie(req, name) {
  const cookies = req.headers.cookie || ''; //берет куки из запроса
  const cookie = cookies.split('; ').find(item => item.startsWith(name + '='));
  if (!cookie) return null;
  return decodeURIComponent(cookie.split('=')[1]);
}

function requireAuthPage(req, res, next) {
  const userId = getCookie(req, 'user_id');
  if (!userId) return res.redirect('/login.html');
  next();
}

//req - запрос, res - ответ, next - переход к следующей странице и тд

function requireAdminPage(req, res, next) {
  const role = getCookie(req, 'role');
  if (role !== 'Администратор') return res.redirect('/profile');
  next();
}

app.use('/api/auth', authRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/rooms', roomsRoutes);
app.use('/api/equipments', equipmentsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/sessions', sessionsRoutes);
app.use('/api/rents', rentsRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/register.html'));
});

app.get('/profile', requireAuthPage, (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/profile.html'));
});

app.get('/admin', requireAdminPage, (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/admin.html'));
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});
