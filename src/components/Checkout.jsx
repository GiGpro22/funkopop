// Оформление заказа - финальный шаг перед покупкой
// Нужно ввести адрес и дату доставки
import { useState } from 'react';
import { sozdat_zakaz } from '../api/orders';
import ErrorMessage from './ErrorMessage';

export default function Checkout({ currentUser, onOrderSuccess, onCancel }) {
  const [formData, setFormData] = useState({
    shipping_address: '',
    shipping_date: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Проверяем, что все поля заполнены правильно
  function validirovat_formu() {
    const newErrors = {};

    if (!formData.shipping_address.trim()) {
      newErrors.shipping_address = 'Адрес доставки обязателен';
    }

    if (!formData.shipping_date) {
      newErrors.shipping_date = 'Дата доставки обязательна';
    } else {
      const selectedDate = new Date(formData.shipping_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      selectedDate.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        newErrors.shipping_date = 'Дата доставки не может быть в прошлом';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // Когда отправляем форму - проверяем данные и создаем заказ
  async function otpravit_formu(e) {
    e.preventDefault();
    setApiError(null);
    setErrors({});

    if (!validirovat_formu()) {
      return;
    }

    try {
      setLoading(true);
      const response = await sozdat_zakaz(
        currentUser.user_id,
        formData.shipping_address.trim(),
        formData.shipping_date
      );
      
      if (onOrderSuccess) {
        onOrderSuccess(response);
      }
    } catch (err) {
      setApiError(err.message || 'Ошибка при оформлении заказа');
    } finally {
      setLoading(false);
    }
  }

  function obrabotat_izmenenie(e) {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
    if (apiError) {
      setApiError(null);
    }
  }

  // Дата доставки не может быть в прошлом, поэтому минимальная - сегодня
  const today = new Date().toISOString().split('T')[0];

  return (
    <section className="surface-card form-card">
      <div className="section-heading">
        <p className="eyebrow">Последний шаг</p>
        <h1>Оформление заказа</h1>
      </div>

      <ErrorMessage error={apiError} onDismiss={() => setApiError(null)} />

      <form onSubmit={otpravit_formu} className="form-grid">
        <div className="form-group">
          <label>
            Адрес доставки <span className="required">*</span>
          </label>
          <textarea
            name="shipping_address"
            value={formData.shipping_address}
            onChange={obrabotat_izmenenie}
            required
            rows="4"
            className={`form-textarea ${errors.shipping_address ? 'has-error' : ''}`}
            placeholder="Введите полный адрес доставки"
          />
          {errors.shipping_address && <span className="form-error">{errors.shipping_address}</span>}
        </div>

        <div className="form-group">
          <label>
            Дата доставки <span className="required">*</span>
          </label>
          <input
            type="date"
            name="shipping_date"
            value={formData.shipping_date}
            onChange={obrabotat_izmenenie}
            min={today}
            required
            className={`form-input ${errors.shipping_date ? 'has-error' : ''}`}
          />
          {errors.shipping_date && <span className="form-error">{errors.shipping_date}</span>}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary btn-large" disabled={loading}>
            {loading ? 'Оформление...' : 'Оформить заказ'}
          </button>
          {onCancel && (
            <button type="button" className="btn btn-ghost btn-large" onClick={onCancel} disabled={loading}>
              Отмена
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

