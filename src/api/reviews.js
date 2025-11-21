import { obrabotat_otvet, obrabotat_setevuiu_oshibku } from './utils.js';

const API_URL = 'http://localhost:3001/api';

// Удаляем свой отзыв
export async function udalit_otzyv(review_id, user_id) {
  try {
    const response = await fetch(`${API_URL}/reviews/${review_id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id }),
    });
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

// Получаем все отзывы для конкретного товара
export async function poluchit_otzyvy_po_tovaru(product_id) {
  try {
    const response = await fetch(`${API_URL}/reviews/product/${product_id}`);
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

// Меняем свой отзыв
export async function obnovit_otzyv(review_id, user_id, rating, comment) {
  try {
    const response = await fetch(`${API_URL}/reviews/${review_id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id, rating, comment }),
    });
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

// Добавляем новый отзыв (оценка + комментарий)
export async function sozdat_otzyv(user_id, product_id, rating, comment) {
  try {
    const response = await fetch(`${API_URL}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id, product_id, rating, comment }),
    });
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

