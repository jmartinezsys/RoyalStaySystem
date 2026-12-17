# Guía de instalación

## Requisitos

- Node.js 24 y npm (la versión incluida con Node.js 24).
- MySQL 8.0 con permiso para crear tablas y triggers.
- Docker Compose opcional.

## Instalación local

Desde la raíz del repositorio:

```bash
cd backend
npm install
```

Copia `backend/.env.example` como `backend/.env` y configura `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` y un `JWT_SECRET` aleatorio de al menos 32 caracteres. Desde `backend/`, ejecuta:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

`db:migrate` instala el esquema base en una base vacía y aplica únicamente migraciones aún no registradas. No borra ni reconstruye bases existentes. `db:seed` aplica los datos de ejemplo una vez; si detecta clientes existentes, conserva la base y no inserta el seed. El frontend queda en `http://localhost:3000/app`.

## Crear el primer administrador

El seed conserva usuarios de ejemplo antiguos con contraseñas de marcador que no son válidas para autenticación. Después de instalar dependencias y aplicar migraciones, crea la cuenta de Jorge desde `backend/`. La contraseña se recibe por variable de entorno, se guarda con bcrypt y nunca se imprime ni se añade al repositorio.

En PowerShell:

```powershell
$securePassword = Read-Host 'Contraseña (mínimo 12 caracteres)' -AsSecureString
$env:BOOTSTRAP_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $securePassword).Password
npm run db:create-admin
Remove-Item Env:BOOTSTRAP_ADMIN_PASSWORD
Remove-Variable securePassword
```

El usuario predeterminado es `jorgeamartinez@royalstaysystem.co`; el empleado queda asociado al cargo `Gerente`, al que la migración asigna permisos de administración. La herramienta rechaza contraseñas de menos de 12 caracteres y no altera una cuenta existente. Configura `ADMIN_FIRST_NAME`, `ADMIN_LAST_NAME`, `ADMIN_EMAIL` y `ADMIN_SEX` si necesitas ajustar los datos del empleado.

## Docker Compose

Desde la raíz:

```bash
docker compose up --build
```

El contenedor aplica migraciones incrementales, ejecuta el seed idempotente y arranca la API. Reiniciar los contenedores conserva el volumen MySQL; no se usa `--fresh` automáticamente. Para reconstruir una base local de desarrollo, ejecuta explícitamente `npm run db:migrate -- --fresh` desde `backend/`. Esta operación elimina todos los datos de esa base y está deshabilitada cuando `NODE_ENV=production`.

## Configuración de impuestos

Después de iniciar sesión como administrador, abre **Configuración** y establece `impuesto_porcentaje` según la configuración del hotel. El valor inicial es `0`; las facturas calculan impuesto con esa tasa. El sistema no fija una tasa legal.

## Verificación rápida

- `GET http://localhost:3000/` devuelve información del servicio.
- `GET http://localhost:3000/api/health` no requiere autenticación.
- `http://localhost:3000/app` muestra el inicio de sesión del panel.
- Los endpoints de negocio requieren un usuario válido y permiso para la acción.
