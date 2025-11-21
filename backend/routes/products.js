import express from 'express';
import { pool } from '../server.js';

const router = express.Router();

// Получаем список всех категорий
router.get('/categories/all', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Categories ORDER BY category_name');
    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка получения категорий:', error);
    res.status(500).json({ error: 'Ошибка при получении категорий' });
  }
});

// Получаем все товары вместе с их категориями
router.get('/', async (req, res) => {
  try {
    const { category_id, min_price, max_price } = req.query;

    let query = `
      SELECT 
        p.product_id,
        p.product_name,
        p.description,
        p.price,
        p.image_url,
        p.stock_quantity,
        c.category_id,
        c.category_name
      FROM Products p
      JOIN Categories c ON p.category_id = c.category_id
      WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;

    // Если выбрана категория - фильтруем
    if (category_id) {
      query += ` AND p.category_id = $${paramIndex}`;
      params.push(category_id);
      paramIndex++;
    }

    // Если указана минимальная цена - фильтруем
    if (min_price) {
      query += ` AND p.price >= $${paramIndex}`;
      params.push(min_price);
      paramIndex++;
    }

    // Если указана максимальная цена - фильтруем
    if (max_price) {
      query += ` AND p.price <= $${paramIndex}`;
      params.push(max_price);
      paramIndex++;
    }

    query += ` ORDER BY p.product_name`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка получения товаров:', error);
    res.status(500).json({ error: 'Ошибка при получении товаров' });
  }
});

// Получаем конкретный товар по id вместе с его категорией
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT 
        p.product_id,
        p.product_name,
        p.description,
        p.price,
        p.image_url,
        p.stock_quantity,
        c.category_id,
        c.category_name
       FROM Products p
       JOIN Categories c ON p.category_id = c.category_id
       WHERE p.product_id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка получения товара:', error);
    res.status(500).json({ error: 'Ошибка при получении товара' });
  }
});

export default router;

