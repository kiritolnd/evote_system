# Sistema de Votos — Documentación

Este README contiene instrucciones de instalación, endpoints principales, cómo ejecutar pruebas y credenciales de ejemplo para roles `admin` y `operador`.

**Prerequisitos**:
- Node.js (>=18 recomendado)
- MySQL o servidor compatible (la conexión se configura con `DATABASE_URL` en `.env`)
- `npx` disponible

**Estructura relevante**:
- Backend: [backend](backend)
- Frontend: [Frontend](Frontend)

**Instalación (Backend)**

1. Abrir terminal y entrar a la carpeta del backend:

   ```bash
   cd Sistema_De_Votos/backend
   npm install
   ```

2. Configurar variables de entorno: copiar/editar `backend/.env`. Ejemplo mínimo:

   ```env
   DATABASE_URL="mysql://root:password@localhost:3306/evote_system"
   ```

3. Aplicar migraciones / sincronizar esquema Prisma (usar la que prefieras):

   ```bash
   # aplicar migrations existentes (producción) o
   npx prisma migrate deploy

   # o para desarrollo rápido
   npx prisma db push

   # opcional: abrir Prisma Studio
   npx prisma studio
   ```

4. Ejecutar servidor en modo desarrollo:

   ```bash
   npm run start:dev
   ```

El backend corre por defecto en `http://localhost:3000`.

**Instalación (Frontend)**

1. Entrar a la carpeta del frontend e instalar dependencias:

   ```bash
   cd Sistema_De_Votos/Frontend
   npm install
   ```

2. Levantar el servidor de desarrollo:

   ```bash
   npm run dev
   ```

El frontend por defecto se sirve en `http://localhost:5173` (Vite), revisa la salida del comando.

**Endpoints principales (Base URL: http://localhost:3000)**

- GET `/` — Salud / saludo.

- Auth
  - POST `/auth/login` — body: `{ "email": "...", "password": "..." }`.
    - Respuesta: `{ token, user }` donde `token` es una cadena simple con el `id` del usuario.
  - POST `/auth/register` — body: `{ "name": "..", "email": "..", "password": ".." }`.

- Users
  - POST `/users/register` — crear usuario (equivalente a registro simple).
  - GET `/users` — listar usuarios.
  - GET `/users/:id` — obtener usuario por id.

- Voters
  - POST `/voters` — crear voter: `{ "name": "..", "dni": "..", "role": "admin|operador|votar" }`.
  - GET `/voters` — listar.
  - GET `/voters/:id`, PATCH `/voters/:id`, DELETE `/voters/:id`.

- Elections
  - POST `/elections` (REQUIERE ROLE `ADMIN`) — body: `{ "name": "..", "date": "YYYY-MM-DDTHH:MM:SSZ", "status": "upcoming|active|closed" }`.
  - GET `/elections` — obtener lista, soporta query params: `status`, `name`, `startDate`, `endDate`.
  - GET `/elections/:id` — detalles.
  - GET `/elections/:id/results?role=` — resultados (opcional `role` para ajustar vista).
  - PATCH `/elections/:id`, DELETE `/elections/:id`.

- Candidates
  - POST `/candidates` (REQUIERE ROLE `ADMIN`) — `{ "name": "..", "electionId": 1 }`.
  - GET `/candidates` — admite `?electionId=`.
  - GET `/candidates/:id`, PATCH `/candidates/:id`, DELETE `/candidates/:id`.

- Votes
  - POST `/votes` (REQUIERE ROLE `VOTER`) — `{ "voterId": 1, "electionId": 1, "candidateId": 1 }`.
  - GET `/votes` (REQUIERE ROLE `ADMIN`) — admite `?electionId=`.
  - GET `/votes/:id`, DELETE `/votes/:id`.

Nota sobre autenticación / roles: el `RolesGuard` espera un header `x-auth-token` o `authorization` cuyo valor es el `id` numérico del usuario (string). Por ejemplo:

```bash
curl -H "x-auth-token: 5" http://localhost:3000/elections
```

Si un endpoint requiere `ADMIN` o `VOTER`, el guard validará el campo `role` en la tabla `user` (`ADMIN` | `VOTER`).

**Ejemplos de uso (curl)**

- Registrar usuario y obtener token:

  ```bash
  curl -X POST http://localhost:3000/auth/register \
    -H "Content-Type: application/json" \
    -d '{"name":"Admin Example","email":"admin@example.com","password":"AdminPass123"}'
  ```

  Respuesta ejemplo: `{ "token": "7", "user": { ... } }` — usar `token` en `x-auth-token`.

- Login:

  ```bash
  curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{"email":"admin@example.com","password":"AdminPass123"}'
  ```

**Credenciales de ejemplo / pasos para obtener roles**

- 1) Cuenta `admin` (usuario con role `ADMIN`):

  - Crear un usuario (registro): POST `/users/register` o `/auth/register` con email `admin@example.com` y contraseña.
  - Asignar role `ADMIN`: abrir `Prisma Studio` para editar el registro o ejecutar SQL directo en la base de datos.

    SQL ejemplo (MySQL):

    ```sql
    UPDATE `user` SET role='ADMIN' WHERE email='admin@example.com';
    ```

  - Hacer login: POST `/auth/login` → obtener `token` (será el `id` del usuario). Usar ese token en `x-auth-token` para llamadas protegidas.

  Ejemplo de credenciales (de prueba):
  - Email: `admin@example.com`
  - Password: `AdminPass123`

- 2) Cuenta `operador` (rol dentro de la tabla `voter`):

  - Crear voter mediante POST `/voters` con body `{ "name": "Operador Uno", "dni": "OP123456", "role": "operador" }`.
  - Nota: el modelo `voter` mantiene roles tipo `admin|operador|votar` para la entidad `voter`.

  - Si necesitas que el operador tenga token para endpoints protegidos por `RolesGuard`, crea también un `user` con role `VOTER` (por ejemplo `operador@example.com`) y haz login para obtener `token`.

  Ejemplo de credenciales de operador (usuario asociado):
  - Email: `operador@example.com`
  - Password: `OperadorPass123`

Resumen: para endpoints protegidos por `RolesGuard` usa cuentas en la tabla `user` y asigna `role='ADMIN'` o `role='VOTER'`. Para la entidad `voter` (dominio) usa `role` con valores `admin|operador|votar` según corresponda.

**Ejecutar pruebas**

- Backend:

  ```bash
  cd Sistema_De_Votos/backend
  npm run test         # unit tests
  npm run test:e2e     # pruebas e2e
  ```

- Frontend:

  ```bash
  cd Sistema_De_Votos/Frontend
  npm run lint
  npm run build
  ```

**Notas adicionales**
- El token usado por la aplicación es actualmente un identificador simple (el `id` del usuario). Esto es intencional para facilitar pruebas locales; evita usar esta estrategia en producción.
- Para administrar datos manualmente puedes usar `npx prisma studio` o ejecutar consultas directas en la base de datos.
- Si quieres que genere ejemplos curl más específicos o un script de seed para crear `admin`/`operador`, dímelo y lo añado.

---

Documento generado automáticamente: `READMEFINAL.md`.
