// Обрабатываем ответ от сервера - если ошибка, показываем понятное сообщение
export async function obrabotat_otvet(response) {
  if (!response.ok) {
    let errorMessage = 'Произошла ошибка при выполнении запроса';
    try {
      const error = await response.json();
      errorMessage = error.error || errorMessage;
    } catch (e) {
      // Если ответ не JSON, определяем ошибку по коду статуса
      if (response.status === 404) {
        errorMessage = 'Ресурс не найден';
      } else if (response.status === 500) {
        errorMessage = 'Ошибка сервера. Попробуйте позже';
      } else if (response.status === 401) {
        errorMessage = 'Неверные учетные данные';
      } else if (response.status === 403) {
        errorMessage = 'Доступ запрещен';
      } else if (response.status === 400) {
        errorMessage = 'Некорректные данные запроса';
      }
    }
    throw new Error(errorMessage);
  }
  return await response.json();
}

// Если не удалось подключиться к серверу - показываем понятную ошибку
export function obrabotat_setevuiu_oshibku(error) {
  if (error.name === 'TypeError' && error.message.includes('fetch')) {
    throw new Error('Ошибка подключения к серверу. Проверьте подключение к интернету');
  }
  throw error;
}

