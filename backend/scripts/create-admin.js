require('dotenv').config();

const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function main() {
  const username = (process.env.ADMIN_USERNAME || 'jorgeamartinez@royalstaysystem.co').trim();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD || '';
  const firstName = (process.env.ADMIN_FIRST_NAME || 'Jorge').trim();
  const lastName = (process.env.ADMIN_LAST_NAME || 'Martinez').trim();
  const email = (process.env.ADMIN_EMAIL || username).trim();
  const sex = process.env.ADMIN_SEX || 'M';

  if (password.length < 12)
    throw new Error('BOOTSTRAP_ADMIN_PASSWORD debe tener al menos 12 caracteres.');
  if (password.length > 200) throw new Error('La contraseña excede el límite permitido.');
  if (!username || username.length > 80 || !email || email.length > 100)
    throw new Error('El usuario o correo no es válido.');
  if (!['M', 'F'].includes(sex)) throw new Error('ADMIN_SEX debe ser M o F.');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'bd_hotel_system_pms',
    charset: 'utf8mb4',
  });

  try {
    const [existing] = await connection.execute(
      'SELECT id_usuario FROM usuario WHERE username = ? LIMIT 1',
      [username],
    );
    if (existing.length)
      throw new Error(`El usuario ${username} ya existe; no se hicieron cambios.`);

    const [managers] = await connection.execute(
      'SELECT id_cargo FROM cargo WHERE nombre = ? LIMIT 1',
      ['Gerente'],
    );
    if (!managers.length)
      throw new Error(
        'No existe el cargo Gerente; ejecuta primero las migraciones y el esquema base.',
      );

    const hash = await bcrypt.hash(password, Number(process.env.BCRYPT_ROUNDS || 12));
    await connection.beginTransaction();
    try {
      const [employee] = await connection.execute(
        `INSERT INTO empleado (nombres_e, apellidos_e, sexo_e, email_e, id_cargo, salario, fecha_contratacion)
         VALUES (?, ?, ?, ?, ?, 0, CURRENT_DATE)`,
        [firstName, lastName, sex, email, managers[0].id_cargo],
      );
      await connection.execute(
        'INSERT INTO usuario (id_empleado, username, password) VALUES (?, ?, ?)',
        [employee.insertId, username, hash],
      );
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    }
    console.log(
      `Administrador creado: ${username}. La contraseña no se muestra ni se guarda en archivos del proyecto.`,
    );
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error(`db:create-admin: ${error.message}`);
  process.exitCode = 1;
});
