import { obrabotat_otvet, obrabotat_setevuiu_oshibku } from './utils.js';

const API_URL = 'http://localhost:3001/api';

// Меняем пароль (нужен старый пароль для подтверждения)
export async function smenit_parol(user_id, current_password, new_password) {
  try {
    const response = await fetch(`${API_URL}/users/${user_id}/password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ current_password, new_password }),
    });
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

// Сохраняем изменения в профиле (имя, email, телефон, адрес)
export async function obnovit_info_polzovatelya(user_id, userData) {
  try {
    const response = await fetch(`${API_URL}/users/${user_id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

// Получаем данные профиля пользователя
export async function poluchit_info_polzovatelya(user_id) {
  try {
    const response = await fetch(`${API_URL}/users/${user_id}`);
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

