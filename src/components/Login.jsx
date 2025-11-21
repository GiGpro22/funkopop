// Форма входа - вводим email и пароль, чтобы войти
import { useState } from 'react';
import { vkhod } from '../api/auth';
import ErrorMessage from './ErrorMessage';

export default function Login({ onLogin, onSwitchToRegister }) {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Проверяем что email правильный и пароль есть
  function validirovat_formu() {
    const newErrors = {};

    // Проверяем email
    if (!formData.email.trim()) {
      newErrors.email = 'Email обязателен для заполнения';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = 'Некорректный формат email';
      }
    }

    // Проверяем пароль
    if (!formData.password) {
      newErrors.password = 'Пароль обязателен для заполнения';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // Отправляем данные на сервер, если все ок - логинимся
  async function otpravit_formu(e) {
    e.preventDefault();
    setApiError(null);
    setErrors({});

    // Сначала проверяем что все заполнено
    if (!validirovat_formu()) {
      return;
    }

    try {
      setLoading(true);
      const response = await vkhod(formData.email, formData.password);
      
      if (response.user) {
        onLogin(response.user);
      }
    } catch (err) {
      setApiError(err.message || 'Ошибка при авторизации. Проверьте email и пароль.');
    } finally {
      setLoading(false);
    }
  }

  function obrabotat_izmenenie(e) {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Убираем ошибку если пользователь начал исправлять
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
    if (apiError) {
      setApiError(null);
    }
  }

  return (
    <div className="auth-card surface-card">
      <h2>Вход в систему</h2>

      <ErrorMessage error={apiError} onDismiss={() => setApiError(null)} />

      <form onSubmit={otpravit_formu} className="form-grid">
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
            placeholder="Введите пароль"
          />
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>

        <button type="submit" className="btn btn-primary btn-large" disabled={loading}>
          {loading ? 'Вход...' : 'Войти'}
        </button>
      </form>

      {onSwitchToRegister && (
        <div className="auth-switch">
          <p>Нет аккаунта?</p>
          <button type="button" className="btn btn-link" onClick={onSwitchToRegister}>
            Зарегистрироваться
          </button>
        </div>
      )}
    </div>
  );
}
