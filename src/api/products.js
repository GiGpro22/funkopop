import { obrabotat_otvet, obrabotat_setevuiu_oshibku } from './utils.js';

const API_URL = 'http://localhost:3001/api';

// Получаем список всех категорий
export async function poluchit_kategorii() {
  try {
    const response = await fetch(`${API_URL}/products/categories/all`);
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

// Получаем конкретный товар по его id
export async function poluchit_tovar_po_id(id) {
  try {
    const response = await fetch(`${API_URL}/products/${id}`);
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

// Получаем список всех товаров (можно фильтровать по категории и цене)
export async function poluchit_tovary(category_id = null, min_price = null, max_price = null) {
  try {
    let url = `${API_URL}/products`;
    const params = new URLSearchParams();
    
    if (category_id) params.append('category_id', category_id);
    if (min_price) params.append('min_price', min_price);
    if (max_price) params.append('max_price', max_price);
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    const response = await fetch(url);
    return await obrabotat_otvet(response);
  } catch (error) {
    throw obrabotat_setevuiu_oshibku(error);
  }
}

