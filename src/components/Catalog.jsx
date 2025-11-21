// Страница каталога - здесь показываем все товары
// Можно фильтровать по категориям и цене, добавлять в корзину
import { useState, useEffect } from 'react';
import { poluchit_tovary, poluchit_kategorii } from '../api/products';
import { dobavit_v_korzinu } from '../api/cart';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import SuccessMessage from './SuccessMessage';

export default function Catalog({ currentUser, onNavigateToCart, onProductClick }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [addingToCart, setAddingToCart] = useState(null);
  const [imageErrors, setImageErrors] = useState(new Set());
  
  // Состояние фильтров
  const [selectedCategory, setSelectedCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [appliedMinPrice, setAppliedMinPrice] = useState('');
  const [appliedMaxPrice, setAppliedMaxPrice] = useState('');

  // Когда меняется категория или цена - обновляем список товаров
  useEffect(() => {
      zagruzit_dannye();
    }, [selectedCategory, appliedMinPrice, appliedMaxPrice]);

  // Просто загружаем товары и категории с бэкенда, применяя фильтры
  async function zagruzit_dannye() {
    try {
      setLoading(true);
      setError(null);
      
      // Сначала получаем все категории
      const categoriesData = await poluchit_kategorii();
      setCategories(categoriesData);
      
      // Потом товары, учитывая выбранные фильтры
      const productsData = await poluchit_tovary(
        selectedCategory || null,
        appliedMinPrice || null,
        appliedMaxPrice || null
      );
      setProducts(productsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Добавляем товар в корзину, если пользователь залогинен
  async function dobavit_v_korzinu_obrabotka(product) {
    if (!currentUser) {
      alert('Необходимо войти в систему для добавления товаров в корзину');
      return;
    }

    try {
      setAddingToCart(product.product_id);
      setError(null);
      setSuccess(null);
      await dobavit_v_korzinu(currentUser.user_id, product.product_id, 1);
      setSuccess(`Товар "${product.product_name}" добавлен в корзину`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage = err.message || 'Ошибка при добавлении товара в корзину';
      setError(errorMessage);
      setTimeout(() => setError(null), 5000);
    } finally {
      setAddingToCart(null);
    }
  }


  if (loading) {
    return <LoadingSpinner message="Загрузка каталога..." />;
  }

  return (
    <section className="surface-card catalog-wrapper">
      <div className="section-heading">
        <p className="eyebrow">Проводник коллекционера</p>
        <h1>Каталог товаров</h1>
      </div>

      <ErrorMessage error={error} onDismiss={() => setError(null)} />
      <SuccessMessage message={success} onDismiss={() => setSuccess(null)} />

      <div className="filters-panel">
        <h3>Фильтры</h3>
        <div className="filters-grid">
          <div className="filter-field">
            <label>Категория</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="form-input"
            >
              <option value="">Все категории</option>
              {categories.map((cat) => (
                <option key={cat.category_id} value={cat.category_id}>
                  {cat.category_name}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label>Мин. цена</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setAppliedMinPrice(minPrice);
                }
              }}
              className="form-input"
              placeholder="0"
            />
          </div>

          <div className="filter-field">
            <label>Макс. цена</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setAppliedMaxPrice(maxPrice);
                }
              }}
              className="form-input"
              placeholder="Без ограничений"
            />
          </div>
        </div>

        <div className="filters-actions">
          <button
            className="btn btn-secondary"
            onClick={() => {
              setAppliedMinPrice(minPrice);
              setAppliedMaxPrice(maxPrice);
            }}
          >
            Применить
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => {
              setSelectedCategory('');
              setMinPrice('');
              setMaxPrice('');
              setAppliedMinPrice('');
              setAppliedMaxPrice('');
            }}
          >
            Сбросить
          </button>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <p>Радар молчит — подходящих фигурок пока нет.</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <article key={product.product_id} className="product-card">
              <div className="product-card__media">
                {product.image_url && !imageErrors.has(product.product_id) ? (
                  <img
                    src={product.image_url}
                    alt={product.product_name}
                    onError={() =>
                      setImageErrors((prev) => new Set([...prev, product.product_id]))
                    }
                    loading="lazy"
                  />
                ) : (
                  <div className="media-fallback">
                    <span role="img" aria-label="placeholder">
                      👾
                    </span>
                    <p>Нет изображения</p>
                  </div>
                )}
                <span className="media-overlay" />
              </div>

              <h3 className="product-card__title">{product.product_name}</h3>
              <p className="product-card__description">
                {product.description || 'Описание отсутствует'}
              </p>

              <div className="product-card__meta">
                <span className="meta-label">Категория</span>
                <span>{product.category_name}</span>
              </div>

              <div className="product-card__pricing">
                <span className="price">{parseFloat(product.price).toFixed(2)} ₽</span>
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

              <div className="product-card__actions">
                <button
                  className="btn btn-ghost"
                  onClick={() => onProductClick && onProductClick(product.product_id)}
                >
                  Подробнее
                </button>
                <button
                  className="btn btn-primary"
                  disabled={
                    !currentUser || product.stock_quantity === 0 || addingToCart === product.product_id
                  }
                  onClick={() => dobavit_v_korzinu_obrabotka(product)}
                >
                  {addingToCart === product.product_id
                    ? 'Добавление...'
                    : !currentUser
                      ? 'Войти'
                      : product.stock_quantity === 0
                        ? 'Нет'
                        : 'В корзину'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

