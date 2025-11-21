import pg from 'pg';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Загружаем .env из той же папки, где находится скрипт
dotenv.config({ path: join(__dirname, '.env') });

const { Pool } = pg;

console.log('Переменные окружения:');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : 'не установлен');
console.log('');

const pool = new Pool({
  host: String(process.env.DB_HOST || 'localhost'),
  port: parseInt(process.env.DB_PORT) || 5432,
  database: String(process.env.DB_NAME || 'funpop_db'),
  user: String(process.env.DB_USER || 'postgres'),
  password: String(process.env.DB_PASSWORD || ''),
});

async function checkConnection() {
  try {
    console.log('Проверка подключения к БД...');
    
    // Проверка подключения
    const testResult = await pool.query('SELECT NOW()');
    console.log('Подключение к БД установлено!');
    console.log('Время сервера:', testResult.rows[0].now);
    
    // Проверка существования таблиц
    console.log('\nПроверка таблиц...');
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    const expectedTables = [
      'roles', 'users', 'categories', 'products', 
      'cart_items', 'orders', 'order_items', 
      'payments', 'reviews'
    ];
    
    const existingTables = tablesResult.rows.map(row => row.table_name.toLowerCase());
    
    console.log('\nНайденные таблицы:');
    existingTables.forEach(table => {
      console.log(`  - ${table}`);
    });
    
    console.log('\nОжидаемые таблицы:');
    expectedTables.forEach(table => {
      const exists = existingTables.includes(table);
      console.log(`  ${exists ? '[OK]' : '[FAIL]'} ${table}`);
    });
    
    const missingTables = expectedTables.filter(table => !existingTables.includes(table));
    
    if (missingTables.length > 0) {
      console.log(`\n[WARNING] Отсутствуют таблицы: ${missingTables.join(', ')}`);
      console.log('Выполните SQL скрипт создания таблиц в pgAdmin');
    } else {
      console.log('\n[OK] Все таблицы созданы!');
      
      // Проверка данных в таблице Roles
      const rolesCheck = await pool.query('SELECT * FROM Roles');
      console.log(`\nРоли в БД: ${rolesCheck.rows.length}`);
      if (rolesCheck.rows.length > 0) {
        rolesCheck.rows.forEach(role => {
          console.log(`  - ${role.role_name} (ID: ${role.role_id})`);
        });
      } else {
        console.log('[WARNING] Таблица Roles пуста. Выполните init_data.sql');
      }
    }
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('[ERROR] Ошибка подключения к БД:');
    console.error(error.message);
    
    if (error.message.includes('does not exist')) {
      console.error('\n[INFO] База данных funpop_db не существует!');
      console.error('Создайте её в pgAdmin: CREATE DATABASE funpop_db;');
    } else if (error.message.includes('password')) {
      console.error('\n[INFO] Проверьте правильность пароля в .env файле');
    } else if (error.message.includes('connection')) {
      console.error('\n[INFO] Проверьте, что PostgreSQL запущен и доступен');
    }
    
    await pool.end();
    process.exit(1);
  }
}

checkConnection();

