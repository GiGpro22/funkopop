import { obrabotat_otvet, obrabotat_setevuiu_oshibku } from './utils.js';

const API_URL = 'http://localhost:3001/api';

// Получаем конкретный заказ по его id
export async function poluchit_zakaz_po_id(user_id, order_id) {
  try {
    const response = await fetch(`${API_URL}/orders/${user_id}/${order_id}`);
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

// Получаем все заказы этого пользователя
export async function poluchit_zakazy_polzovatelya(user_id) {
  try {
    const response = await fetch(`${API_URL}/orders/${user_id}`);
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

// Оформляем заказ - все товары из корзины превращаются в заказ
export async function sozdat_zakaz(user_id, shipping_address, shipping_date) {
  try {
    const response = await fetch(`${API_URL}/orders/${user_id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shipping_address, shipping_date }),
    });
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

