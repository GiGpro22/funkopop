// Регистрация - создаем новый аккаунт (имя, email, пароль)
import { useState } from 'react';
import { registraciya } from '../api/auth';
import ErrorMessage from './ErrorMessage';
import SuccessMessage from './SuccessMessage';

export default function Register({ onRegister, onSwitchToLogin }) {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [success, setSuccess] = useState(false);

  function validirovat_formu() {
    const newErrors = {};

    if (!formData.full_name.trim()) {
      newErrors.full_name = 'Полное имя обязательно для заполнения';
    } else if (formData.full_name.trim().length < 2) {
      newErrors.full_name = 'Имя должно содержать минимум 2 символа';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email обязателен для заполнения';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = 'Некорректный формат email';
      }
    }

    if (!formData.password) {
      newErrors.password = 'Пароль обязателен для заполнения';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Пароль должен содержать минимум 6 символов';
    }

    if (formData.phone && formData.phone.trim()) {
      const phoneRegex = /^[\d\s\-\+\(\)]+$/;
      if (!phoneRegex.test(formData.phone)) {
        newErrors.phone = 'Некорректный формат телефона';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function otpravit_formu(e) {
    e.preventDefault();
    setApiError(null);
    setErrors({});
    setSuccess(false);

    if (!validirovat_formu()) {
      return;
    }

    try {
      setLoading(true);
      const response = await registraciya({
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        phone: formData.phone.trim() || null,
      });

      setSuccess(true);
      if (onRegister && response.user) {
        setTimeout(() => {
          onRegister(response.user);
        }, 1500);
      }
    } catch (err) {
      setApiError(err.message || 'Ошибка при регистрации. Попробуйте еще раз.');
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
    if (success) {
      setSuccess(false);
    }
  }

  if (success) {
    return (
      <div className="auth-card surface-card success-card">
        <SuccessMessage message="Регистрация успешна! Перенаправляем на страницу входа..." />
      </div>
    );
  }

  return (
    <div className="auth-card surface-card">
      <h2>Регистрация</h2>

      <ErrorMessage error={apiError} onDismiss={() => setApiError(null)} />

      <form onSubmit={otpravit_formu} className="form-grid">
        <div className="form-group">
          <label>
            Полное имя <span className="required">*</span>
          </label>
          <input
            type="text"
            name="full_name"
            value={formData.full_name}
            onChange={obrabotat_izmenenie}
            required
            className={`form-input ${errors.full_name ? 'has-error' : ''}`}
            placeholder="Иван Иванов"
          />
          {errors.full_name && <span className="form-error">{errors.full_name}</span>}
        </div>

        <div className="form-group">
          <label>
            Email <span className="required">*</span>
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={obrabotat_izmenenie}
            required
            className={`form-input ${errors.email ? 'has-error' : ''}`}
            placeholder="example@email.com"
          />
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label>
            Пароль <span className="required">*</span>
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={obrabotat_izmenenie}
            required
            className={`form-input ${errors.password ? 'has-error' : ''}`}
            placeholder="Минимум 6 символов"
          />
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>

        <div className="form-group">
          <label>Телефон</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={obrabotat_izmenenie}
            className={`form-input ${errors.phone ? 'has-error' : ''}`}
            placeholder="+7 (999) 123-45-67"
          />
          {errors.phone && <span className="form-error">{errors.phone}</span>}
          <small className="helper-text">Необязательное поле</small>
        </div>

        <button type="submit" className="btn btn-primary btn-large" disabled={loading}>
          {loading ? 'Регистрация...' : 'Зарегистрироваться'}
        </button>
      </form>

      {onSwitchToLogin && (
        <div className="auth-switch">
          <p>Уже есть аккаунт?</p>
          <button type="button" className="btn btn-link" onClick={onSwitchToLogin}>
            Войти
          </button>
        </div>
      )}
    </div>
  );
}

