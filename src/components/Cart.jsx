// Корзина - тут хранятся товары, которые пользователь хочет купить
// Можно менять количество, удалять товары и оформлять заказ
import { useState, useEffect } from 'react';
import { poluchit_korzinu, obnovit_element_korziny, udalit_iz_korziny } from '../api/cart';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';

export default function Cart({ currentUser, onNavigateToCheckout }) {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [imageErrors, setImageErrors] = useState(new Set());

  // Когда компонент загружается или меняется пользователь - подгружаем корзину
  useEffect(() => {
    if (currentUser) {
      zagruzit_korzinu_komponent();
    }
  }, [currentUser]);

  // Просто получаем все товары из корзины с бэкенда
  async function zagruzit_korzinu_komponent() {
    try {
      setLoading(true);
      setError(null);
      const data = await poluchit_korzinu(currentUser.user_id);
      setCart(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Меняем количество товара (например, увеличиваем с 1 до 2)
  async function obnovit_kolichestvo(cartItemId, newQuantity) {
    if (newQuantity <= 0) {
      udalit_element(cartItemId);
      return;
    }

    try {
      setUpdating(cartItemId);
      setError(null);
      await obnovit_element_korziny(currentUser.user_id, cartItemId, newQuantity);
      await zagruzit_korzinu_komponent(); // Обновляем список после изменения
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(null);
    }
  }

  // Удаляем товар из корзины (с подтверждением)
  async function udalit_element(cartItemId) {
    if (!window.confirm('Удалить товар из корзины?')) return;

    try {
      setUpdating(cartItemId);
      setError(null);
      await udalit_iz_korziny(currentUser.user_id, cartItemId);
      await zagruzit_korzinu_komponent(); // Обновляем список после изменения
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(null);
    }
  }

  if (!currentUser) {
    return (
      <section className="surface-card cart-wrapper">
        <p className="empty-state">Необходимо войти в систему для просмотра корзины.</p>
      </section>
    );
  }

  if (loading) {
    return <LoadingSpinner message="Загрузка корзины..." />;
  }

  return (
    <section className="surface-card cart-wrapper">
      <div className="section-heading">
        <p className="eyebrow">Станция доставки</p>
        <h1>Корзина</h1>
      </div>

      <ErrorMessage error={error} onDismiss={() => setError(null)} />

      {cart.items.length === 0 ? (
        <div className="empty-state">
          <p>Корзина пуста. Добавьте фигурки из каталога.</p>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cart.items.map((item) => (
              <article key={item.cart_item_id} className="cart-item">
                <div className="cart-item__media">
                  {item.image_url && !imageErrors.has(item.cart_item_id) ? (
                    <img
                      src={item.image_url}
                      alt={item.product_name}
                      onError={() =>
                        setImageErrors((prev) => new Set([...prev, item.cart_item_id]))
                      }
                    />
                  ) : (
                    <div className="media-fallback">
                      <span>👾</span>
                      <p>Нет фото</p>
                    </div>
                  )}
                </div>

                <div className="cart-item__info">
                  <h3>{item.product_name}</h3>
                  <p>Категория: {item.category_name}</p>
                  <span className="price-small">{parseFloat(item.price).toFixed(2)} ₽ за шт.</span>
                </div>

                <div className="cart-item__qty">
                  <label>Количество</label>
                  <div className="qty-buttons">
                    <button
                      className="btn btn-ghost"
                      onClick={() => obnovit_kolichestvo(item.cart_item_id, item.quantity - 1)}
                      disabled={updating === item.cart_item_id}
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      className="btn btn-ghost"
                      onClick={() => obnovit_kolichestvo(item.cart_item_id, item.quantity + 1)}
                      disabled={updating === item.cart_item_id || item.quantity >= item.stock_quantity}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="cart-item__total">
                  <p>{parseFloat(item.item_total).toFixed(2)} ₽</p>
                  <button
                    className="btn btn-danger btn-small"
                    onClick={() => udalit_element(item.cart_item_id)}
                    disabled={updating === item.cart_item_id}
                  >
                    Удалить
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="summary-card">
            <div className="summary-card__row">
              <h2>Итого</h2>
              <span>{parseFloat(cart.total).toFixed(2)} ₽</span>
            </div>
            <button className="btn btn-primary btn-large" onClick={onNavigateToCheckout}>
              Оформить заказ
            </button>
          </div>
        </>
      )}
    </section>
  );
}

