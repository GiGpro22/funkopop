import express from 'express';
import { pool } from '../server.js';

const router = express.Router();

// Оформляем заказ - все товары из корзины превращаются в заказ
router.post('/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const { shipping_address, shipping_date } = req.body;

    // Проверяем что адрес и дата указаны
    if (!shipping_address) {
      return res.status(400).json({ error: 'Адрес доставки обязателен' });
    }

    if (!shipping_date) {
      return res.status(400).json({ error: 'Дата доставки обязательна' });
    }

    // Проверяем что дата доставки не в прошлом (логика)
    const shippingDate = new Date(shipping_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    shippingDate.setHours(0, 0, 0, 0);

    if (shippingDate < today) {
      return res.status(400).json({ error: 'Дата доставки не может быть в прошлом' });
    }

    // Получаем все товары из корзины
    const cartResult = await pool.query(
      `SELECT ci.product_id, ci.quantity, p.price
       FROM Cart_Items ci
       JOIN Products p ON ci.product_id = p.product_id
       WHERE ci.user_id = $1`,
      [user_id]
    );

    if (cartResult.rows.length === 0) {
      return res.status(400).json({ error: 'Корзина пуста' });
    }

    // Считаем общую стоимость заказа
    let totalAmount = 0;
    cartResult.rows.forEach(item => {
      totalAmount += parseFloat(item.price) * item.quantity;
    });

    // Начинаем транзакцию (чтобы если что-то пойдет не так - откатить все)
    await pool.query('BEGIN');

    try {
      // Создаем запись заказа в базе
      const orderResult = await pool.query(
        `INSERT INTO Orders (user_id, shipping_address, total_amount, order_status)
         VALUES ($1, $2, $3, 'pending')
         RETURNING order_id`,
        [user_id, shipping_address, totalAmount.toFixed(2)]
      );

      const order_id = orderResult.rows[0].order_id;

      // Добавляем каждый товар из корзины в заказ
      for (const item of cartResult.rows) {
        await pool.query(
          `INSERT INTO Order_Items (order_id, product_id, quantity, unit_price)
           VALUES ($1, $2, $3, $4)`,
          [order_id, item.product_id, item.quantity, item.price]
        );

        // Уменьшаем количество товара на складе
        await pool.query(
          'UPDATE Products SET stock_quantity = stock_quantity - $1 WHERE product_id = $2',
          [item.quantity, item.product_id]
        );
      }

      // Удаляем все товары из корзины (они уже в заказе)
      await pool.query('DELETE FROM Cart_Items WHERE user_id = $1', [user_id]);

      // Создаем запись о платеже (пока статус "ожидает")
      await pool.query(
        `INSERT INTO Payments (order_id, payment_method, amount, payment_status)
         VALUES ($1, 'online', $2, 'pending')`,
        [order_id, totalAmount.toFixed(2)]
      );

      await pool.query('COMMIT');

      res.status(201).json({
        message: 'Заказ успешно создан',
        order_id: order_id,
        total_amount: totalAmount.toFixed(2)
      });
    } catch (error) {
      await pool.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Ошибка создания заказа:', error);
    res.status(500).json({ error: 'Ошибка при создании заказа' });
  }
});

// Получаем конкретный заказ по его id (только владелец может смотреть)
router.get('/:user_id/:order_id', async (req, res) => {
  try {
    const { user_id, order_id } = req.params;

    const orderResult = await pool.query(
      `SELECT 
        o.order_id,
        o.order_date,
        o.shipping_address,
        o.total_amount,
        o.order_status,
        p.payment_status,
        p.payment_method,
        p.payment_date
       FROM Orders o
       LEFT JOIN Payments p ON o.order_id = p.order_id
       WHERE o.order_id = $1 AND o.user_id = $2`,
      [order_id, user_id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    const order = orderResult.rows[0];

    // Получаем список всех товаров в этом заказе
    const items = await pool.query(
      `SELECT 
        oi.quantity,
        oi.unit_price,
        p.product_id,
        p.product_name,
        p.image_url,
        c.category_name
       FROM Order_Items oi
       JOIN Products p ON oi.product_id = p.product_id
       JOIN Categories c ON p.category_id = c.category_id
       WHERE oi.order_id = $1`,
      [order_id]
    );

    res.json({
      ...order,
      items: items.rows
    });
  } catch (error) {
    console.error('Ошибка получения заказа:', error);
    res.status(500).json({ error: 'Ошибка при получении заказа' });
  }
});

// Получаем все заказы этого пользователя вместе с товарами
router.get('/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;

    const result = await pool.query(
      `SELECT 
        o.order_id,
        o.order_date,
        o.shipping_address,
        o.total_amount,
        o.order_status,
        p.payment_status,
        p.payment_method
       FROM Orders o
       LEFT JOIN Payments p ON o.order_id = p.order_id
       WHERE o.user_id = $1
       ORDER BY o.order_date DESC`,
      [user_id]
    );

    // Для каждого заказа загружаем список товаров
    const ordersWithItems = await Promise.all(
      result.rows.map(async (order) => {
        const items = await pool.query(
          `SELECT 
            oi.quantity,
            oi.unit_price,
            p.product_name,
            p.image_url
           FROM Order_Items oi
           JOIN Products p ON oi.product_id = p.product_id
           WHERE oi.order_id = $1`,
          [order.order_id]
        );

        return {
          ...order,
          items: items.rows
        };
      })
    );

    res.json(ordersWithItems);
  } catch (error) {
    console.error('Ошибка получения заказов:', error);
    res.status(500).json({ error: 'Ошибка при получении заказов' });
  }
});

export default router;

