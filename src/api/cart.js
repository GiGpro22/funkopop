import { obrabotat_otvet, obrabotat_setevuiu_oshibku } from './utils.js';

const API_URL = 'http://localhost:3001/api';

// Добавляем товар в корзину с нужным количеством
export async function dobavit_v_korzinu(user_id, product_id, quantity) {
  try {
    const response = await fetch(`${API_URL}/cart/${user_id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id, quantity }),
    });
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

// Получаем все товары из корзины пользователя
export async function poluchit_korzinu(user_id) {
  try {
    const response = await fetch(`${API_URL}/cart/${user_id}`);
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

// Удаляем товар из корзины
export async function udalit_iz_korziny(user_id, cart_item_id) {
  try {
    const response = await fetch(`${API_URL}/cart/${user_id}/${cart_item_id}`, {
      method: 'DELETE',
    });
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

// Меняем количество товара в корзине
export async function obnovit_element_korziny(user_id, cart_item_id, quantity) {
  try {
    const response = await fetch(`${API_URL}/cart/${user_id}/${cart_item_id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity }),
    });
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

// Удаляем все товары из корзины
export async function ochistit_korzinu(user_id) {
  try {
    const response = await fetch(`${API_URL}/cart/${user_id}`, {
      method: 'DELETE',
    });
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

