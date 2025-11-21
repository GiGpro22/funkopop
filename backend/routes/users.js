import express from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../server.js';

const router = express.Router();

// Получаем данные профиля пользователя по его id
router.get('/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;

    const result = await pool.query(
      `SELECT 
        u.user_id,
        u.email,
        u.full_name,
        u.phone,
        u.default_address,
        u.created_at,
        r.role_name
       FROM Users u
       JOIN Roles r ON u.role_id = r.role_id
       WHERE u.user_id = $1`,
      [user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка получения пользователя:', error);
    res.status(500).json({ error: 'Ошибка при получении информации о пользователе' });
  }
});

// Сохраняем изменения в профиле (имя, email, телефон, адрес)
router.put('/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const { full_name, email, phone, default_address } = req.body;

    // Если меняется email - проверяем что он правильный
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: 'Некорректный формат email' });
      }

      // Проверяем что такого email еще нет у другого пользователя
      const emailCheck = await pool.query(
        'SELECT user_id FROM Users WHERE email = $1 AND user_id != $2',
        [email, user_id]
      );

      if (emailCheck.rows.length > 0) {
        return res.status(400).json({ error: 'Email уже используется другим пользователем' });
      }
    }

    // Формируем SQL запрос для обновления только измененных полей
    const updateFields = [];
    const params = [];
    let paramIndex = 1;

    if (full_name !== undefined) {
      updateFields.push(`full_name = $${paramIndex}`);
      params.push(full_name);
      paramIndex++;
    }

    if (email !== undefined) {
      updateFields.push(`email = $${paramIndex}`);
      params.push(email);
      paramIndex++;
    }

    if (phone !== undefined) {
      updateFields.push(`phone = $${paramIndex}`);
      params.push(phone);
      paramIndex++;
    }

    if (default_address !== undefined) {
      updateFields.push(`default_address = $${paramIndex}`);
      params.push(default_address);
      paramIndex++;
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'Нет данных для обновления' });
    }

    params.push(user_id);

    await pool.query(
      `UPDATE Users SET ${updateFields.join(', ')} WHERE user_id = $${paramIndex}`,
      params
    );

    // Возвращаем обновленный профиль
    const updatedUser = await pool.query(
      `SELECT 
        u.user_id,
        u.email,
        u.full_name,
        u.phone,
        u.default_address,
        u.created_at,
        r.role_name
       FROM Users u
       JOIN Roles r ON u.role_id = r.role_id
       WHERE u.user_id = $1`,
      [user_id]
    );

    res.json({
      message: 'Информация обновлена',
      user: updatedUser.rows[0]
    });
  } catch (error) {
    console.error('Ошибка обновления пользователя:', error);
    res.status(500).json({ error: 'Ошибка при обновлении информации' });
  }
});

// Меняем пароль (нужен старый пароль для подтверждения)
router.put('/:user_id/password', async (req, res) => {
  try {
    const { user_id } = req.params;
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({ error: 'Текущий и новый пароль обязательны' });
    }

    if (new_password.length < 6) {
      return res.status(400).json({ error: 'Новый пароль должен быть не менее 6 символов' });
    }

    // Получаем хеш пароля из базы
    const userResult = await pool.query(
      'SELECT password_hash FROM Users WHERE user_id = $1',
      [user_id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    // Проверяем что старый пароль правильный (сравниваем хеши)
    const passwordMatch = await bcrypt.compare(
      current_password,
      userResult.rows[0].password_hash
    );

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Неверный текущий пароль' });
    }

    // Хешируем новый пароль перед сохранением
    const saltRounds = 10;
    const newPasswordHash = await bcrypt.hash(new_password, saltRounds);

    // Сохраняем новый пароль в базе
    await pool.query(
      'UPDATE Users SET password_hash = $1 WHERE user_id = $2',
      [newPasswordHash, user_id]
    );

    res.json({ message: 'Пароль успешно изменен' });
  } catch (error) {
    console.error('Ошибка изменения пароля:', error);
    res.status(500).json({ error: 'Ошибка при изменении пароля' });
  }
});

export default router;

