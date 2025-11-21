const API_URL = 'http://localhost:3001/api';

// РАБОТА С ТОВАРАМИ

// Удаляем товар из каталога
export async function udalit_tovar(productId, user_id) {
  const response = await fetch(`${API_URL}/admin/products/${productId}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка при удалении товара');
  }
  return await response.json();
}

// Добавляем новый товар в каталог
export async function sozdat_tovar(productData, user_id) {
  const response = await fetch(`${API_URL}/admin/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...productData, user_id }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка при создании товара');
  }
  return await response.json();
}

// Изменяем данные существующего товара
export async function obnovit_tovar(productId, productData, user_id) {
  const response = await fetch(`${API_URL}/admin/products/${productId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...productData, user_id }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка при обновлении товара');
  }
  return await response.json();
}

// РАБОТА С КАТЕГОРИЯМИ

// Меняем название категории
export async function obnovit_kategoriiu(categoryId, categoryData, user_id) {
  const response = await fetch(`${API_URL}/admin/categories/${categoryId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...categoryData, user_id }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка при обновлении категории');
  }
  return await response.json();
}

// Удаляем категорию
export async function udalit_kategoriiu(categoryId, user_id) {
  const response = await fetch(`${API_URL}/admin/categories/${categoryId}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка при удалении категории');
  }
  return await response.json();
}

// Добавляем новую категорию
export async function sozdat_kategoriiu(categoryData, user_id) {
  const response = await fetch(`${API_URL}/admin/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...categoryData, user_id }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка при создании категории');
  }
  return await response.json();
}

// РАБОТА С ОТЗЫВАМИ

// Удаляем отзыв (только админ может)
export async function udalit_otzyv(reviewId, user_id) {
  const response = await fetch(`${API_URL}/admin/reviews/${reviewId}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка при удалении отзыва');
  }
  return await response.json();
}

// РАБОТА С ЗАКАЗАМИ

// Меняем статус заказа (например, "в обработке" -> "отправлен")
export async function obnovit_status_zakaza(orderId, orderStatus, user_id) {
  const response = await fetch(`${API_URL}/admin/orders/${orderId}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ order_status: orderStatus, user_id }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка при обновлении статуса заказа');
  }
  return await response.json();
}

// Получаем все заказы всех пользователей
export async function poluchit_vse_zakazy(user_id) {
  const response = await fetch(`${API_URL}/admin/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка при получении заказов');
  }
  return await response.json();
}

