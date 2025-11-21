import express from 'express';
import { pool } from '../server.js';

const router = express.Router();

// Получаем все отзывы для товара вместе с данными авторов
router.get('/product/:product_id', async (req, res) => {
  try {
    const { product_id } = req.params;

    const result = await pool.query(
      `SELECT 
        r.review_id,
        r.rating,
        r.comment,
        r.created_at,
        u.user_id,
        u.full_name,
        u.email
       FROM Reviews r
       JOIN Users u ON r.user_id = u.user_id
       WHERE r.product_id = $1
       ORDER BY r.created_at DESC`,
      [product_id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка получения отзывов:', error);
    res.status(500).json({ error: 'Ошибка при получении отзывов' });
  }
});

// Добавляем новый отзыв (оценка + комментарий)
router.post('/', async (req, res) => {
  try {
    const { user_id, product_id, rating, comment } = req.body;

    // Проверяем что все нужные данные есть
    if (!user_id || !product_id || !rating) {
      return res.status(400).json({ error: 'ID пользователя, товара и рейтинг обязательны' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Рейтинг должен быть от 1 до 5' });
    }

    // Проверяем что товар существует
    const productCheck = await pool.query(
      'SELECT product_id FROM Products WHERE product_id = $1',
      [product_id]
    );

    if (productCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    // Проверяем что пользователь еще не оставлял отзыв на этот товар
    const existingReview = await pool.query(
      'SELECT review_id FROM Reviews WHERE user_id = $1 AND product_id = $2',
      [user_id, product_id]
    );

    if (existingReview.rows.length > 0) {
      return res.status(400).json({ error: 'Вы уже оставили отзыв на этот товар' });
    }

    // Сохраняем отзыв в базу
    const result = await pool.query(
      `INSERT INTO Reviews (user_id, product_id, rating, comment)
       VALUES ($1, $2, $3, $4)
       RETURNING review_id, rating, comment, created_at`,
      [user_id, product_id, rating, comment || null]
    );

    res.status(201).json({
      message: 'Отзыв успешно добавлен',
      review: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка создания отзыва:', error);
    res.status(500).json({ error: 'Ошибка при создании отзыва' });
  }
});

// Меняем свой отзыв (только автор может редактировать)
router.put('/:review_id', async (req, res) => {
  try {
    const { review_id } = req.params;
    const { user_id, rating, comment } = req.body;

    if (!user_id) {
      return res.status(400).json({ error: 'ID пользователя обязателен' });
    }

    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({ error: 'Рейтинг должен быть от 1 до 5' });
    }

    // Проверяем что пользователь - автор отзыва
    const reviewCheck = await pool.query(
      'SELECT user_id FROM Reviews WHERE review_id = $1',
      [review_id]
    );

    if (reviewCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Отзыв не найден' });
    }

    if (reviewCheck.rows[0].user_id !== parseInt(user_id)) {
      return res.status(403).json({ error: 'Нет прав на редактирование этого отзыва' });
    }

    // Сохраняем изменения в отзыве
    const updateFields = [];
    const params = [];
    let paramIndex = 1;

    if (rating !== undefined) {
      updateFields.push(`rating = $${paramIndex}`);
      params.push(rating);
      paramIndex++;
    }

    if (comment !== undefined) {
      updateFields.push(`comment = $${paramIndex}`);
      params.push(comment);
      paramIndex++;
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'Нет данных для обновления' });
    }

    params.push(review_id);

    await pool.query(
      `UPDATE Reviews SET ${updateFields.join(', ')} WHERE review_id = $${paramIndex}`,
      params
    );

    res.json({ message: 'Отзыв обновлен' });
  } catch (error) {
    console.error('Ошибка обновления отзыва:', error);
    res.status(500).json({ error: 'Ошибка при обновлении отзыва' });
  }
});

// Удаляем отзыв (может автор или админ)
router.delete('/:review_id', async (req, res) => {
  try {
    const { review_id } = req.params;
    const { user_id, is_admin } = req.body;

    if (!user_id) {
      return res.status(400).json({ error: 'ID пользователя обязателен' });
    }

    // Проверяем права - может ли этот пользователь удалить отзыв
    const reviewCheck = await pool.query(
      `SELECT r.user_id, u.role_id, ro.role_name
       FROM Reviews r
       JOIN Users u ON r.user_id = u.user_id
       JOIN Roles ro ON u.role_id = ro.role_id
       WHERE r.review_id = $1`,
      [review_id]
    );

    if (reviewCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Отзыв не найден' });
    }

    const review = reviewCheck.rows[0];
    const isOwner = review.user_id === parseInt(user_id);
    const isAdmin = is_admin || review.role_name === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Нет прав на удаление этого отзыва' });
    }

    await pool.query('DELETE FROM Reviews WHERE review_id = $1', [review_id]);

    res.json({ message: 'Отзыв удален' });
  } catch (error) {
    console.error('Ошибка удаления отзыва:', error);
    res.status(500).json({ error: 'Ошибка при удалении отзыва' });
  }
});

export default router;

