import express from 'express';
import { pool } from '../server.js';

const router = express.Router();

// Проверяем что пользователь - админ
const proverit_admina = async (req, res, next) => {
  const { user_id } = req.body;
  
  if (!user_id) {
    return res.status(401).json({ error: 'Требуется авторизация' });
  }

  try {
    const result = await pool.query(
      `SELECT r.role_name
       FROM Users u
       JOIN Roles r ON u.role_id = r.role_id
       WHERE u.user_id = $1`,
      [user_id]
    );

    if (result.rows.length === 0 || result.rows[0].role_name !== 'admin') {
      return res.status(403).json({ error: 'Доступ запрещен. Требуются права администратора' });
    }

    next();
  } catch (error) {
    res.status(500).json({ error: 'Ошибка проверки прав доступа' });
  }
};

// РАБОТА С ТОВАРАМИ

// Добавляем новый товар в каталог
router.post('/products', proverit_admina, async (req, res) => {
  try {
    const { category_id, product_name, description, price, image_url, stock_quantity } = req.body;

    if (!category_id || !product_name || !price) {
      return res.status(400).json({ error: 'Категория, название и цена обязательны' });
    }

    const result = await pool.query(
      `INSERT INTO Products (category_id, product_name, description, price, image_url, stock_quantity)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [category_id, product_name, description || null, price, image_url || null, stock_quantity || 0]
    );

    res.status(201).json({ message: 'Товар создан', product: result.rows[0] });
  } catch (error) {
    console.error('Ошибка создания товара:', error);
    res.status(500).json({ error: 'Ошибка при создании товара' });
  }
});

// Изменяем данные существующего товара
router.put('/products/:id', proverit_admina, async (req, res) => {
  try {
    const { id } = req.params;
    const { category_id, product_name, description, price, image_url, stock_quantity } = req.body;

    const updateFields = [];
    const params = [];
    let paramIndex = 1;

    if (category_id !== undefined) {
      updateFields.push(`category_id = $${paramIndex}`);
      params.push(category_id);
      paramIndex++;
    }
    if (product_name !== undefined) {
      updateFields.push(`product_name = $${paramIndex}`);
      params.push(product_name);
      paramIndex++;
    }
    if (description !== undefined) {
      updateFields.push(`description = $${paramIndex}`);
      params.push(description);
      paramIndex++;
    }
    if (price !== undefined) {
      updateFields.push(`price = $${paramIndex}`);
      params.push(price);
      paramIndex++;
    }
    if (image_url !== undefined) {
      updateFields.push(`image_url = $${paramIndex}`);
      params.push(image_url);
      paramIndex++;
    }
    if (stock_quantity !== undefined) {
      updateFields.push(`stock_quantity = $${paramIndex}`);
      params.push(stock_quantity);
      paramIndex++;
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'Нет данных для обновления' });
    }

    params.push(id);

    await pool.query(
      `UPDATE Products SET ${updateFields.join(', ')} WHERE product_id = $${paramIndex}`,
      params
    );

    res.json({ message: 'Товар обновлен' });
  } catch (error) {
    console.error('Ошибка обновления товара:', error);
    res.status(500).json({ error: 'Ошибка при обновлении товара' });
  }
});

// Удаляем товар из каталога
router.delete('/products/:id', proverit_admina, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query('DELETE FROM Products WHERE product_id = $1', [id]);

    res.json({ message: 'Товар удален' });
  } catch (error) {
    console.error('Ошибка удаления товара:', error);
    res.status(500).json({ error: 'Ошибка при удалении товара' });
  }
});

// РАБОТА С КАТЕГОРИЯМИ

// Добавляем новую категорию
router.post('/categories', proverit_admina, async (req, res) => {
  try {
    const { category_name } = req.body;

    if (!category_name) {
      return res.status(400).json({ error: 'Название категории обязательно' });
    }

    const result = await pool.query(
      'INSERT INTO Categories (category_name) VALUES ($1) RETURNING *',
      [category_name]
    );

    res.status(201).json({ message: 'Категория создана', category: result.rows[0] });
  } catch (error) {
    console.error('Ошибка создания категории:', error);
    res.status(500).json({ error: 'Ошибка при создании категории' });
  }
});

// Меняем название категории
router.put('/categories/:id', proverit_admina, async (req, res) => {
  try {
    const { id } = req.params;
    const { category_name } = req.body;

    if (!category_name) {
      return res.status(400).json({ error: 'Название категории обязательно' });
    }

    await pool.query(
      'UPDATE Categories SET category_name = $1 WHERE category_id = $2',
      [category_name, id]
    );

    res.json({ message: 'Категория обновлена' });
  } catch (error) {
    console.error('Ошибка обновления категории:', error);
    res.status(500).json({ error: 'Ошибка при обновлении категории' });
  }
});

// Удаляем категорию
router.delete('/categories/:id', proverit_admina, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query('DELETE FROM Categories WHERE category_id = $1', [id]);

    res.json({ message: 'Категория удалена' });
  } catch (error) {
    console.error('Ошибка удаления категории:', error);
    res.status(500).json({ error: 'Ошибка при удалении категории' });
  }
});

// РАБОТА С ЗАКАЗАМИ

// Меняем статус заказа (например, "в обработке" -> "отправлен")
router.put('/orders/:id/status', proverit_admina, async (req, res) => {
  try {
    const { id } = req.params;
    const { order_status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(order_status)) {
      return res.status(400).json({ error: 'Некорректный статус заказа' });
    }

    await pool.query(
      'UPDATE Orders SET order_status = $1 WHERE order_id = $2',
      [order_status, id]
    );

    res.json({ message: 'Статус заказа обновлен' });
  } catch (error) {
    console.error('Ошибка обновления статуса заказа:', error);
    res.status(500).json({ error: 'Ошибка при обновлении статуса заказа' });
  }
});

// Получаем все заказы всех пользователей
router.post('/orders', proverit_admina, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        o.order_id,
        o.user_id,
        u.full_name,
        u.email,
        o.order_date,
        o.shipping_address,
        o.total_amount,
        o.order_status,
        p.payment_status
       FROM Orders o
       JOIN Users u ON o.user_id = u.user_id
       LEFT JOIN Payments p ON o.order_id = p.order_id
       ORDER BY o.order_date DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка получения заказов:', error);
    res.status(500).json({ error: 'Ошибка при получении заказов' });
  }
});

// РАБОТА С ОТЗЫВАМИ

// Удаляем отзыв (только админ может удалять чужие отзывы)
router.delete('/reviews/:id', proverit_admina, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query('DELETE FROM Reviews WHERE review_id = $1', [id]);

    res.json({ message: 'Отзыв удален' });
  } catch (error) {
    console.error('Ошибка удаления отзыва:', error);
    res.status(500).json({ error: 'Ошибка при удалении отзыва' });
  }
});

export default router;

