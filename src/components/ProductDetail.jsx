// Страница конкретного товара - тут вся инфа о нем
// Можно посмотреть описание, отзывы и добавить в корзину
import { useState, useEffect } from 'react';
import { poluchit_tovar_po_id } from '../api/products';
import { dobavit_v_korzinu } from '../api/cart';
import ProductReviews from './ProductReviews';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import SuccessMessage from './SuccessMessage';

export default function ProductDetail({ productId, currentUser, onNavigateToCart, onNavigateToCatalog }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);

  // Когда открываем страницу товара - загружаем его данные
  useEffect(() => {
    if (productId) {
      zagruzit_tovar();
    }
  }, [productId]);

  // Получаем данные товара по его id
  async function zagruzit_tovar() {
    try {
      setLoading(true);
      setError(null);
      const data = await poluchit_tovar_po_id(productId);
      setProduct(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Добавляем товар в корзину с нужным количеством
  async function dobavit_v_korzinu_obrabotka() {
    if (!currentUser) {
      alert('Необходимо войти в систему для добавления товаров в корзину');
      return;
    }

    try {
      setAddingToCart(true);
      setError(null);
      setSuccess(null);
      await dobavit_v_korzinu(currentUser.user_id, product.product_id, quantity);
      setSuccess(`Товар "${product.product_name}" добавлен в корзину`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage = err.message || 'Ошибка при добавлении товара в корзину';
      setError(errorMessage);
      setTimeout(() => setError(null), 5000);
    } finally {
      setAddingToCart(false);
    }
  }

  if (loading) {
    return <LoadingSpinner message="Загрузка товара..." />;
  }

  if (error || !product) {
    return (
      <section className="surface-card detail-layout">
        <ErrorMessage error={error || 'Товар не найден'} />
        <button className="btn btn-primary" onClick={() => window.history.back()}>
          Вернуться к каталогу
        </button>
      </section>
    );
  }

  return (
    <section className="surface-card detail-layout">
      <button
        className="btn btn-ghost"
        onClick={() => {
          if (onNavigateToCatalog) {
            onNavigateToCatalog();
          } else {
            window.history.back();
          }
        }}
      >
        ← Назад к каталогу
      </button>

      <ErrorMessage error={error} onDismiss={() => setError(null)} />
      <SuccessMessage message={success} onDismiss={() => setSuccess(null)} />

      <div className="detail-columns">
        <div className="detail-media">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.product_name}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/600x600?text=DandaDan+style';
              }}
            />
          ) : (
            <div className="media-fallback">
              <span role="img" aria-label="placeholder">
                🌌
              </span>
              <p>Изображение отсутствует</p>
            </div>
          )}
        </div>

        <div className="detail-info">
          <h1>{product.product_name}</h1>
          <p className="detail-category">
            Категория: <span>{product.category_name}</span>
          </p>

          <div className="detail-price">
            <span>{parseFloat(product.price).toFixed(2)} ₽</span>
            <span
              className={`stock-chip ${
                product.stock_quantity > 0 ? 'stock-chip--positive' : 'stock-chip--negative'
              }`}
            >
              {product.stock_quantity > 0
                ? `В наличии (${product.stock_quantity})`
                : 'Нет в наличии'}
            </span>
          </div>

          {product.description && (
            <div className="detail-description">
              <h3>Описание</h3>
              <p>{product.description}</p>
            </div>
          )}

          {product.stock_quantity > 0 && currentUser && (
            <>
              <div className="quantity-control">
                <label>Количество</label>
                <div className="quantity-control__actions">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={product.stock_quantity}
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10) || 1;
                      setQuantity(Math.max(1, Math.min(val, product.stock_quantity)));
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                className="btn btn-primary btn-large"
                onClick={dobavit_v_korzinu_obrabotka}
                disabled={addingToCart}
              >
                {addingToCart ? 'Добавление...' : 'Добавить в корзину'}
              </button>
            </>
          )}

          {!currentUser && (
            <p className="detail-hint">Войдите, чтобы собрать артефакт в свою коллекцию.</p>
          )}
        </div>
      </div>

      <ProductReviews productId={productId} currentUser={currentUser} />
    </section>
  );
}

