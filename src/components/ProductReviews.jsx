// Отзывы на товар - можно посмотреть что пишут другие и написать свой
import { useState, useEffect } from 'react';
import { poluchit_otzyvy_po_tovaru, sozdat_otzyv, obnovit_otzyv, udalit_otzyv } from '../api/reviews';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';

export default function ProductReviews({ productId, currentUser }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: ''
  });

  // Когда открываем товар - загружаем его отзывы
  useEffect(() => {
    if (productId) {
      zagruzit_otzyvy();
    }
  }, [productId]);

  // Получаем все отзывы для этого товара
  async function zagruzit_otzyvy() {
    try {
      setLoading(true);
      setError(null);
      const data = await poluchit_otzyvy_po_tovaru(productId);
      setReviews(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Отправляем новый отзыв (оценка + комментарий)
  async function otpravit_otzyv(e) {
    e.preventDefault();
    if (!currentUser) {
      alert('Необходимо войти в систему для оставления отзыва');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await sozdat_otzyv(
        currentUser.user_id,
        productId,
        reviewForm.rating,
        reviewForm.comment
      );
      setReviewForm({ rating: 5, comment: '' });
      setShowForm(false);
      await zagruzit_otzyvy();
    } catch (err) {
      const errorMessage = err.message || 'Ошибка при создании отзыва';
      setError(errorMessage);
      setTimeout(() => setError(null), 5000);
    } finally {
      setSubmitting(false);
    }
  }

  // Удаляем свой отзыв (только свой можно удалить)
  async function udalit_otzyv_komponent(reviewId) {
    if (!window.confirm('Удалить отзыв?')) return;

    try {
      setError(null);
      await udalit_otzyv(reviewId, currentUser.user_id);
      await zagruzit_otzyvy();
    } catch (err) {
      const errorMessage = err.message || 'Ошибка при удалении отзыва';
      setError(errorMessage);
      setTimeout(() => setError(null), 5000);
    }
  }

  // Проверяем, писал ли уже этот пользователь отзыв (чтобы не дублировать)
  const userReview = currentUser ? reviews.find(r => r.user_id === currentUser.user_id) : null;

  if (loading) {
    return <LoadingSpinner message="Загрузка отзывов..." />;
  }

  return (
    <div className="panel reviews-panel">
      <h2>Отзывы</h2>

      <ErrorMessage error={error} onDismiss={() => setError(null)} />

      {currentUser && !userReview && !showForm && (
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Оставить отзыв
        </button>
      )}

      {showForm && (
        <form onSubmit={otpravit_otzyv} className="form-grid review-form">
          <div className="form-group">
            <label>Оценка</label>
            <select
              value={reviewForm.rating}
              onChange={(e) => setReviewForm({ ...reviewForm, rating: parseInt(e.target.value, 10) })}
              className="form-input"
            >
              <option value="5">5 - Отлично</option>
              <option value="4">4 - Хорошо</option>
              <option value="3">3 - Удовлетворительно</option>
              <option value="2">2 - Плохо</option>
              <option value="1">1 - Очень плохо</option>
            </select>
          </div>

          <div className="form-group">
            <label>Комментарий</label>
            <textarea
              rows="4"
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="form-textarea"
              placeholder="Поделитесь впечатлениями..."
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Отправка...' : 'Отправить'}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setShowForm(false);
                setReviewForm({ rating: 5, comment: '' });
              }}
            >
              Отмена
            </button>
          </div>
        </form>
      )}

      {reviews.length === 0 ? (
        <div className="empty-state">
          <p>Пока нет отзывов. Будьте первым!</p>
        </div>
      ) : (
        <div className="reviews-list">
          {reviews.map((review) => (
            <article key={review.review_id} className="review-card">
              <div className="review-card__header">
                <div>
                  <strong>{review.full_name}</strong>
                  <span>{new Date(review.created_at).toLocaleDateString('ru-RU')}</span>
                </div>
                <div className="review-card__meta">
                  <span className="rating-chip">{review.rating} ⭐</span>
                  {currentUser && currentUser.user_id === review.user_id && (
                    <button className="btn btn-danger btn-small" onClick={() => udalit_otzyv_komponent(review.review_id)}>
                      Удалить
                    </button>
                  )}
                </div>
              </div>
              {review.comment && <p>{review.comment}</p>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

