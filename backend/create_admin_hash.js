import bcrypt from 'bcrypt';

// Создаем хеш для пароля "admin123"
const password = 'admin123';
const saltRounds = 10;

bcrypt.hash(password, saltRounds).then(hash => {
  console.log('Хеш пароля для admin123:');
  console.log(hash);
  console.log('\nSQL запрос для создания администратора:');
  console.log(`INSERT INTO Users (role_id, email, password_hash, full_name, phone)`);
  console.log(`SELECT`);
  console.log(`  (SELECT role_id FROM Roles WHERE role_name = 'admin' LIMIT 1),`);
  console.log(`  'admin@funpop.com',`);
  console.log(`  '${hash}',`);
  console.log(`  'Администратор',`);
  console.log(`  '+1234567890'`);
  console.log(`WHERE NOT EXISTS (SELECT 1 FROM Users WHERE email = 'admin@funpop.com');`);
});

