import express from 'express';
import { pool } from '../server.js';

const router = express.Router();

// Получаем все товары из корзины вместе с их данными (название, цена, категория)
router.get('/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;

    const result = await pool.query(
      `SELECT 
        ci.cart_item_id,
        ci.quantity,
        ci.added_at,
        p.product_id,
        p.product_name,
        p.description,
        p.price,
        p.image_url,
        p.stock_quantity,
        c.category_name,
        (ci.quantity * p.price) as item_total
       FROM Cart_Items ci
       JOIN Products p ON ci.product_id = p.product_id
       JOIN Categories c ON p.category_id = c.category_id
       WHERE ci.user_id = $1
       ORDER BY ci.added_at DESC`,
      [user_id]
    );

    // Считаем общую стоимость всех товаров в корзине
    const total = result.rows.reduce((sum, item) => {
      return sum + parseFloat(item.item_total);
    }, 0);

    res.json({
      items: result.rows,
      total: total.toFixed(2)
    });
  } catch (error) {
    console.error('Ошибка получения корзины:', error);
    res.status(500).json({ error: 'Ошибка при получении корзины' });
  }
});

// Добавляем товар в корзину (или увеличиваем количество если уже есть)
router.post('/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const { product_id, quantity } = req.body;

    if (!product_id || !quantity || quantity <= 0) {
      return res.status(400).json({ error: 'Товар и количество обязательны' });
    }

    // Проверяем что товар существует и есть на складе
    const productCheck = await pool.query(
      'SELECT stock_quantity FROM Products WHERE product_id = $1',
      [product_id]
    );

    if (productCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    const stockQuantity = productCheck.rows[0].stock_quantity;
    if (quantity > stockQuantity) {
      return res.status(400).json({ error: 'Недостаточно товара на складе' });
    }

    // Проверяем есть ли уже этот товар в корзине
    const existingItem = await pool.query(
      'SELECT cart_item_id, quantity FROM Cart_Items WHERE user_id = $1 AND product_id = $2',
      [user_id, product_id]
    );

    if (existingItem.rows.length > 0) {
      // Если товар уже есть - увеличиваем количество
      const newQuantity = existingItem.rows[0].quantity + quantity;
      if (newQuantity > stockQuantity) {
        return res.status(400).json({ error: 'Недостаточно товара на складе' });
      }

      await pool.query(
        'UPDATE Cart_Items SET quantity = $1 WHERE cart_item_id = $2',
        [newQuantity, existingItem.rows[0].cart_item_id]
      );

      res.json({ message: 'Количество товара в корзине обновлено' });
    } else {
      // Если товара нет - добавляем новый элемент
      await pool.query(
        'INSERT INTO Cart_Items (user_id, product_id, quantity) VALUES ($1, $2, $3)',
        [user_id, product_id, quantity]
      );

      res.status(201).json({ message: 'Товар добавлен в корзину' });
    }
  } catch (error) {
    console.error('Ошибка добавления в корзину:', error);
    res.status(500).json({ error: 'Ошибка при добавлении товара в корзину' });
  }
});

// Меняем количество товара в корзине (например, с 1 на 2)
router.put('/:user_id/:cart_item_id', async (req, res) => {
  try {
    const { user_id, cart_item_id } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({ error: 'Количество должно быть больше 0' });
    }

    // Получаем данные о товаре чтобы проверить наличие на складе
    const cartItem = await pool.query(
      `SELECT ci.product_id, p.stock_quantity
       FROM Cart_Items ci
       JOIN Products p ON ci.product_id = p.product_id
       WHERE ci.cart_item_id = $1 AND ci.user_id = $2`,
      [cart_item_id, user_id]
    );

    if (cartItem.rows.length === 0) {
      return res.status(404).json({ error: 'Элемент корзины не найден' });
    }

    if (quantity > cartItem.rows[0].stock_quantity) {
      return res.status(400).json({ error: 'Недостаточно товара на складе' });
    }

    await pool.query(
      'UPDATE Cart_Items SET quantity = $1 WHERE cart_item_id = $2 AND user_id = $3',
      [quantity, cart_item_id, user_id]
    );

    res.json({ message: 'Количество обновлено' });
  } catch (error) {
    console.error('Ошибка обновления корзины:', error);
    res.status(500).json({ error: 'Ошибка при обновлении корзины' });
  }
});

// Удаляем товар из корзины
router.delete('/:user_id/:cart_item_id', async (req, res) => {
  try {
    const { user_id, cart_item_id } = req.params;

    const result = await pool.query(
      'DELETE FROM Cart_Items WHERE cart_item_id = $1 AND user_id = $2 RETURNING cart_item_id',
      [cart_item_id, user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Элемент корзины не найден' });
    }

    res.json({ message: 'Товар удален из корзины' });
  } catch (error) {
    console.error('Ошибка удаления из корзины:', error);
    res.status(500).json({ error: 'Ошибка при удалении товара из корзины' });
  }
});

// Удаляем все товары из корзины (очищаем полностью)
router.delete('/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;

    await pool.query('DELETE FROM Cart_Items WHERE user_id = $1', [user_id]);

    res.json({ message: 'Корзина очищена' });
  } catch (error) {
    console.error('Ошибка очистки корзины:', error);
    res.status(500).json({ error: 'Ошибка при очистке корзины' });
  }
});

export default router;

