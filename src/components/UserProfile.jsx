// Личный кабинет - тут можно посмотреть свои данные, заказы и поменять пароль
import { useState, useEffect } from 'react';
import { poluchit_info_polzovatelya, obnovit_info_polzovatelya, smenit_parol } from '../api/users';
import { poluchit_zakazy_polzovatelya } from '../api/orders';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import SuccessMessage from './SuccessMessage';

export default function UserProfile({ currentUser, onUserUpdate }) {
  const [userInfo, setUserInfo] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [activeTab, setActiveTab] = useState('profile');

  // Данные для редактирования профиля
  const [profileForm, setProfileForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    default_address: ''
  });

  // Данные для смены пароля
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });

  // При открытии страницы загружаем профиль и заказы
  useEffect(() => {
    if (currentUser) {
      zagruzit_dannye();
    }
  }, [currentUser]);

  // Получаем данные профиля и список заказов одновременно
  async function zagruzit_dannye() {
    try {
      setLoading(true);
      setError(null);
      
      const [userData, ordersData] = await Promise.all([
        poluchit_info_polzovatelya(currentUser.user_id),
        poluchit_zakazy_polzovatelya(currentUser.user_id)
      ]);
      
      setUserInfo(userData);
      setProfileForm({
        full_name: userData.full_name || '',
        email: userData.email || '',
        phone: userData.phone || '',
        default_address: userData.default_address || ''
      });
      setOrders(ordersData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Сохраняем изменения в профиле (имя, email и т.д.)
  async function obnovit_profil(e) {
    e.preventDefault();
    try {
      setError(null);
      setSuccess(null);
      const response = await obnovit_info_polzovatelya(currentUser.user_id, profileForm);
      setUserInfo(response.user);
      setSuccess('Профиль успешно обновлен');
      if (onUserUpdate) {
        onUserUpdate(response.user);
      }
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.message);
    }
  }

  // Меняем пароль - проверяем что новый пароль совпадает с подтверждением
  async function smenit_parol_komponent(e) {
    e.preventDefault();
    
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setError('Новые пароли не совпадают');
      return;
    }

    if (passwordForm.new_password.length < 6) {
      setError('Пароль должен содержать минимум 6 символов');
      return;
    }

    try {
      setError(null);
      setSuccess(null);
      await smenit_parol(
        currentUser.user_id,
        passwordForm.current_password,
        passwordForm.new_password
      );
      setSuccess('Пароль успешно изменен');
      setPasswordForm({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return <LoadingSpinner message="Загрузка данных..." />;
  }

  if (!userInfo) {
    return (
      <section className="surface-card profile-wrapper">
        <ErrorMessage error="Ошибка загрузки данных пользователя" />
      </section>
    );
  }

  return (
    <section className="surface-card profile-wrapper">
      <div className="section-heading">
        <p className="eyebrow">Профиль призывателя</p>
        <h1>Личный кабинет</h1>
      </div>

      <div className="tabs">
        <button
          className={`tab-button ${activeTab === 'profile' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          Профиль
        </button>
        <button
          className={`tab-button ${activeTab === 'orders' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Мои заказы
        </button>
        <button
          className={`tab-button ${activeTab === 'password' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('password')}
        >
          Сменить пароль
        </button>
      </div>

      <ErrorMessage error={error} onDismiss={() => setError(null)} />
      <SuccessMessage message={success} onDismiss={() => setSuccess(null)} />

      {activeTab === 'profile' && (
        <div className="panel">
          <h2>Редактирование профиля</h2>
          <form onSubmit={obnovit_profil} className="form-grid">
            <div className="form-group">
              <label>Полное имя</label>
              <input
                type="text"
                value={profileForm.full_name}
                onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                required
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                required
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>Телефон</label>
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>Адрес по умолчанию</label>
              <textarea
                rows="3"
                value={profileForm.default_address}
                onChange={(e) => setProfileForm({ ...profileForm, default_address: e.target.value })}
                className="form-textarea"
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Сохранить изменения
            </button>
          </form>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="panel">
          <h2>Мои заказы</h2>
          {orders.length === 0 ? (
            <div className="empty-state">
              <p>У вас пока нет заказов</p>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <article className="order-card" key={order.order_id}>
                  <div className="order-card__header">
                    <div>
                      <h3>Заказ #{order.order_id}</h3>
                      <span>{new Date(order.order_date).toLocaleDateString('ru-RU')}</span>
                    </div>
                    <div className="order-card__meta">
                      <strong>{parseFloat(order.total_amount).toFixed(2)} ₽</strong>
                      <span className={`status-chip status-chip--${order.order_status}`}>
                        {order.order_status === 'pending'
                          ? 'Ожидает'
                          : order.order_status === 'confirmed'
                            ? 'Подтвержден'
                            : order.order_status === 'shipped'
                              ? 'Отправлен'
                              : order.order_status === 'delivered'
                                ? 'Доставлен'
                                : 'Отменен'}
                      </span>
                    </div>
                  </div>

                  {order.items && order.items.length > 0 && (
                    <div className="order-card__items">
                      <h4>Товары</h4>
                      {order.items.map((item, idx) => (
                        <div className="order-item" key={`${order.order_id}-${idx}`}>
                          <span>
                            {item.product_name} × {item.quantity}
                          </span>
                          <span>{parseFloat(item.unit_price * item.quantity).toFixed(2)} ₽</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="order-card__address">Адрес доставки: {order.shipping_address}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'password' && (
        <div className="panel">
          <h2>Смена пароля</h2>
          <form onSubmit={smenit_parol_komponent} className="form-grid">
            <div className="form-group">
              <label>Текущий пароль</label>
              <input
                type="password"
                value={passwordForm.current_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                required
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>Новый пароль</label>
              <input
                type="password"
                value={passwordForm.new_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                required
                minLength={6}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>Подтвердите новый пароль</label>
              <input
                type="password"
                value={passwordForm.confirm_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                required
                minLength={6}
                className="form-input"
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Изменить пароль
            </button>
          </form>
        </div>
      )}
    </section>
  );
}

