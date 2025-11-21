import express from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../server.js';

const router = express.Router();

// Вход - проверяем email и пароль
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Проверяем что email и пароль есть
    if (!email || !password) {
      return res.status(400).json({ error: 'Email и пароль обязательны' });
    }

    // Ищем пользователя по email
    const result = await pool.query(
      `SELECT u.user_id, u.email, u.password_hash, u.full_name, u.phone, 
              u.default_address, u.created_at, r.role_name
       FROM Users u
       JOIN Roles r ON u.role_id = r.role_id
       WHERE u.email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    const user = result.rows[0];

    // Проверяем что пароль правильный (сравниваем хеши)
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    // Убираем хеш пароля из ответа (безопасность)
    delete user.password_hash;

    res.json({
      message: 'Авторизация успешна',
      user: user
    });
  } catch (error) {
    console.error('Ошибка авторизации:', error);
    res.status(500).json({ error: 'Ошибка при авторизации' });
  }
});

// Регистрация - создаем нового пользователя
router.post('/register', async (req, res) => {
  try {
    const { email, password, full_name, phone, default_address } = req.body;

    // Проверяем что все нужные поля заполнены
    if (!email || !password || !full_name) {
      return res.status(400).json({ error: 'Email, пароль и полное имя обязательны' });
    }

    // Проверяем что email правильный (есть @ и точка)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Некорректный формат email' });
    }

    // Проверяем что такого email еще нет в базе
    const userCheck = await pool.query(
      'SELECT user_id FROM Users WHERE email = $1',
      [email]
    );

    if (userCheck.rows.length > 0) {
      return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
    }

    // Хешируем пароль чтобы не хранить его в открытом виде
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Получаем роль обычного пользователя (админ имеет другую роль)
    const roleResult = await pool.query(
      'SELECT role_id FROM Roles WHERE role_name = $1',
      ['user']
    );

    let role_id = 2; // По умолчанию роль пользователя
    if (roleResult.rows.length > 0) {
      role_id = roleResult.rows[0].role_id;
    }

    // Создаем нового пользователя в базе
    const result = await pool.query(
      `INSERT INTO Users (role_id, email, password_hash, full_name, phone, default_address)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING user_id, email, full_name, phone, default_address, created_at`,
      [role_id, email, password_hash, full_name, phone || null, default_address || null]
    );

    res.status(201).json({
      message: 'Пользователь успешно зарегистрирован',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка регистрации:', error);
    res.status(500).json({ error: 'Ошибка при регистрации пользователя' });
  }
});

export default router;

