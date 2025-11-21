import { useState, useEffect } from 'react';
import { poluchit_tovary, poluchit_kategorii } from '../api/products';
import {
  sozdat_tovar,
  obnovit_tovar,
  udalit_tovar,
  sozdat_kategoriiu,
  obnovit_kategoriiu,
  udalit_kategoriiu,
  poluchit_vse_zakazy,
  obnovit_status_zakaza,
} from '../api/admin';
import ErrorMessage from './ErrorMessage';
import SuccessMessage from './SuccessMessage';

export default function AdminPanel({ currentUser }) {
  const [activeTab, setActiveTab] = useState('products');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [productForm, setProductForm] = useState({
    product_id: null,
    category_id: '',
    product_name: '',
    description: '',
    price: '',
    image_url: '',
    stock_quantity: '',
  });
  const [categoryForm, setCategoryForm] = useState({ category_id: null, category_name: '' });

  useEffect(() => {
    if (activeTab === 'products' || activeTab === 'categories') {
      zagruzit_kategorii();
    }
    if (activeTab === 'products') {
      zagruzit_tovary();
    }
    if (activeTab === 'orders') {
      zagruzit_zakazy();
    }
  }, [activeTab]);

  async function bezopasnoe_deistvie(action) {
    try {
      setLoading(true);
      setError(null);
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const zagruzit_kategorii = () =>
    bezopasnoe_deistvie(async () => {
      const data = await poluchit_kategorii();
      setCategories(data);
    });

  const zagruzit_tovary = () =>
    bezopasnoe_deistvie(async () => {
      const data = await poluchit_tovary();
      setProducts(data);
    });

  const zagruzit_zakazy = () =>
    bezopasnoe_deistvie(async () => {
      const data = await poluchit_vse_zakazy(currentUser.user_id);
      setOrders(data);
    });

  async function obrabotat_otpravku_tovara(e) {
    e.preventDefault();
    await bezopasnoe_deistvie(async () => {
      const payload = {
        category_id: parseInt(productForm.category_id, 10),
        product_name: productForm.product_name,
        description: productForm.description || null,
        price: parseFloat(productForm.price),
        image_url: productForm.image_url || null,
        stock_quantity: parseInt(productForm.stock_quantity, 10) || 0,
      };

      if (productForm.product_id) {
        await obnovit_tovar(productForm.product_id, payload, currentUser.user_id);
        setSuccess('Товар обновлен');
      } else {
        await sozdat_tovar(payload, currentUser.user_id);
        setSuccess('Товар создан');
      }

      setProductForm({
        product_id: null,
        category_id: '',
        product_name: '',
        description: '',
        price: '',
        image_url: '',
        stock_quantity: '',
      });
      zagruzit_tovary();
    });
  }

  function redaktirovat_tovar(product) {
    setProductForm({
      product_id: product.product_id,
      category_id: product.category_id,
      product_name: product.product_name,
      description: product.description || '',
      price: product.price,
      image_url: product.image_url || '',
      stock_quantity: product.stock_quantity,
    });
  }

  async function udalit_tovar_admin(productId) {
    if (!window.confirm('Удалить товар?')) return;
    await bezopasnoe_deistvie(async () => {
      await udalit_tovar(productId, currentUser.user_id);
      setSuccess('Товар удален');
      zagruzit_tovary();
    });
  }

  async function obrabotat_otpravku_kategorii(e) {
    e.preventDefault();
    await bezopasnoe_deistvie(async () => {
      if (categoryForm.category_id) {
        await obnovit_kategoriiu(
          categoryForm.category_id,
          { category_name: categoryForm.category_name },
          currentUser.user_id,
        );
        setSuccess('Категория обновлена');
      } else {
        await sozdat_kategoriiu({ category_name: categoryForm.category_name }, currentUser.user_id);
        setSuccess('Категория создана');
      }
      setCategoryForm({ category_id: null, category_name: '' });
      zagruzit_kategorii();
    });
  }

  function redaktirovat_kategoriiu(category) {
    setCategoryForm({ category_id: category.category_id, category_name: category.category_name });
  }

  async function udalit_kategoriiu_admin(categoryId) {
    if (!window.confirm('Удалить категорию?')) return;
    await bezopasnoe_deistvie(async () => {
      await udalit_kategoriiu(categoryId, currentUser.user_id);
      setSuccess('Категория удалена');
      zagruzit_kategorii();
    });
  }

  async function obnovit_status_zakaza_admin(orderId, newStatus) {
    await bezopasnoe_deistvie(async () => {
      await obnovit_status_zakaza(orderId, newStatus, currentUser.user_id);
      setSuccess('Статус заказа обновлен');
      zagruzit_zakazy();
    });
  }

  if (!currentUser || currentUser.role_name !== 'admin') {
    return (
      <section className="surface-card admin-panel">
        <p className="empty-state">Доступ запрещен. Требуются права администратора.</p>
      </section>
    );
  }

  return (
    <section className="surface-card admin-panel">
      <div className="section-heading">
        <p className="eyebrow">Зона оператора</p>
        <h1>Админ-панель</h1>
      </div>

      <div className="tabs">
        {[
          { id: 'products', label: 'Товары' },
          { id: 'categories', label: 'Категории' },
          { id: 'orders', label: 'Заказы' },
        ].map((tab) => (
          <button
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? 'is-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <ErrorMessage error={error} onDismiss={() => setError(null)} />
      <SuccessMessage message={success} onDismiss={() => setSuccess(null)} />
      {loading && <p className="loading-hint">Загрузка данных...</p>}

      {activeTab === 'products' && (
        <div className="panel-stack">
          <div className="panel">
            <h2>{productForm.product_id ? 'Редактировать товар' : 'Добавить товар'}</h2>
            <form onSubmit={obrabotat_otpravku_tovara} className="form-grid">
              <div className="form-group">
                <label>Категория</label>
                <select
                  value={productForm.category_id}
                  onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
                  required
                  className="form-input"
                >
                  <option value="">Выберите категорию</option>
                  {categories.map((cat) => (
                    <option key={cat.category_id} value={cat.category_id}>
                      {cat.category_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Название</label>
                <input
                  type="text"
                  value={productForm.product_name}
                  onChange={(e) => setProductForm({ ...productForm, product_name: e.target.value })}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Описание</label>
                <textarea
                  rows="3"
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="form-textarea"
                />
              </div>
              <div className="form-group">
                <label>Цена</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>URL изображения</label>
                <input
                  type="text"
                  value={productForm.image_url}
                  onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Количество на складе</label>
                <input
                  type="number"
                  min="0"
                  value={productForm.stock_quantity}
                  onChange={(e) => setProductForm({ ...productForm, stock_quantity: e.target.value })}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {productForm.product_id ? 'Обновить' : 'Создать'}
                </button>
                {productForm.product_id && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() =>
                      setProductForm({
                        product_id: null,
                        category_id: '',
                        product_name: '',
                        description: '',
                        price: '',
                        image_url: '',
                        stock_quantity: '',
                      })
                    }
                  >
                    Отмена
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="panel">
            <h2>Список товаров</h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Название</th>
                    <th>Категория</th>
                    <th>Цена</th>
                    <th>На складе</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.product_id}>
                      <td>{product.product_id}</td>
                      <td>{product.product_name}</td>
                      <td>{product.category_name}</td>
                      <td>{parseFloat(product.price).toFixed(2)} ₽</td>
                      <td>{product.stock_quantity}</td>
                      <td className="table-actions">
                        <button className="btn btn-ghost btn-small" onClick={() => redaktirovat_tovar(product)}>
                          Редактировать
                        </button>
                        <button className="btn btn-danger btn-small" onClick={() => udalit_tovar_admin(product.product_id)}>
                          Удалить
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="panel-stack">
          <div className="panel">
            <h2>{categoryForm.category_id ? 'Редактировать категорию' : 'Добавить категорию'}</h2>
            <form onSubmit={obrabotat_otpravku_kategorii} className="form-grid">
              <div className="form-group">
                <label>Название категории</label>
                <input
                  type="text"
                  value={categoryForm.category_name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, category_name: e.target.value })}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {categoryForm.category_id ? 'Обновить' : 'Создать'}
                </button>
                {categoryForm.category_id && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setCategoryForm({ category_id: null, category_name: '' })}
                  >
                    Отмена
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="panel">
            <h2>Список категорий</h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Название</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category.category_id}>
                      <td>{category.category_id}</td>
                      <td>{category.category_name}</td>
                      <td className="table-actions">
                        <button className="btn btn-ghost btn-small" onClick={() => redaktirovat_kategoriiu(category)}>
                          Редактировать
                        </button>
                        <button className="btn btn-danger btn-small" onClick={() => udalit_kategoriiu_admin(category.category_id)}>
                          Удалить
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="panel">
          <h2>Все заказы</h2>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Пользователь</th>
                  <th>Email</th>
                  <th>Дата</th>
                  <th>Сумма</th>
                  <th>Статус</th>
                  <th>Обновить</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.order_id}>
                    <td>{order.order_id}</td>
                    <td>{order.full_name}</td>
                    <td>{order.email}</td>
                    <td>{new Date(order.order_date).toLocaleDateString('ru-RU')}</td>
                    <td>{parseFloat(order.total_amount).toFixed(2)} ₽</td>
                    <td>
                      <span className={`status-chip status-chip--${order.order_status}`}>{order.order_status}</span>
                    </td>
                    <td>
                      <select
                        value={order.order_status}
                        onChange={(e) => obnovit_status_zakaza_admin(order.order_id, e.target.value)}
                        className="form-input"
                      >
                        <option value="pending">Ожидает</option>
                        <option value="confirmed">Подтвержден</option>
                        <option value="shipped">Отправлен</option>
                        <option value="delivered">Доставлен</option>
                        <option value="cancelled">Отменен</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

