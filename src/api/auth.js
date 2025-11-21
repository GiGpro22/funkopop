import { obrabotat_otvet, obrabotat_setevuiu_oshibku } from './utils.js';

const API_URL = 'http://localhost:3001/api';

// Отправляем email и пароль для входа
export async function vkhod(email, password) {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

// Отправляем данные для регистрации на сервер
export async function registraciya(userData) {
  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

