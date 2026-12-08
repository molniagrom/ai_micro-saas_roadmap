### Результат урока

В phychology.flow психолог создаёт аккаунт, входит, обновляет страницу и выходит. После входа открывается рабочая страница с пустым состоянием «Здесь появится шкала Т‑0». Аккаунтов клиентов в этом уроке нет: доступ к Т‑0 психолог даст позже.

Шаг 1 — подготовка окружения, шаги 2–6 — бэкенд, шаги 7–9 — фронтенд, шаги 10–11 — совместная проверка. После каждой контрольной точки сохраняй рабочий результат отдельным коммитом. Все команды и файлы ниже относятся к продукту phychology.flow, а не к репозиторию сайта курса.

Примеры показывают отдельные части реализации. Полные файлы отмечены явно; SQL-фрагменты и функции нужно связать через описанные Controller, Service и Repository. Не переходи к формам, пока четыре auth-маршрута не проходят проверку HTTP-клиентом.

### Шаг 1. Подготовь минимальный запуск

**1.1. Используй текущую структуру проекта.** Репозиторий называется `phychology.flow_mono-repo`. В его корне уже находятся `phychology.flow_back` (API/backend) и `phychology.flow_front` (frontend); `.idea` — настройки IDE. Работай в этих папках на их текущих местах; не переименовывай и не переноси проекты ради примеров. Отдельная `.git` внутри backend не нужна. FSD остаётся внутри исходников frontend, серверный код группируется по модулям.

```text
phychology.flow_back/
  package.json
  tsconfig.json
  .env.example
  .env                 # только локально, исключён из Git
  migrations/
  src/
    app.ts             # middleware, маршруты, общие ошибки
    server.ts          # проверка конфигурации и listen
    db/pool.ts         # один Pool на процесс API
    modules/auth/
      auth.routes.ts
      auth.controller.ts
      auth.service.ts
      auth.repository.ts
      auth.schemas.ts
      session.ts
```

**1.2. Подготовь инструменты.** Нужны Node.js поддерживаемой LTS-ветки, pnpm и локальная PostgreSQL. Сверь engines выбранных пакетов с node --version. Команды ниже используют pnpm; не смешивай lockfiles разных менеджеров. DBeaver — необязательный SQL-клиент: он подключается к отдельно запущенной PostgreSQL.

Если используешь pnpm workspace, в корневом `pnpm-workspace.yaml` явно добавь существующие `phychology.flow_back` и `phychology.flow_front` в `packages`. В уже существующий workspace добавь эти пути, сохранив другие настройки. Например:

```yaml
packages:
  - 'phychology.flow_back'
  - 'phychology.flow_front'
```

**1.3. Настрой API-пакет.** Открой терминал WebStorm именно в phychology.flow_back. Если package.json ещё нет, выполни pnpm init. Затем установи зависимости продукта; в самом сайте курса они не нужны.

```powershell
pnpm add express@5 pg zod@4 argon2 cookie-parser express-rate-limit
pnpm add -D typescript tsx @types/node @types/express @types/pg @types/cookie-parser node-pg-migrate dotenv
```

Это выбранные библиотеки урока: Express принимает HTTP, pg выполняет SQL, Zod проверяет input, argon2 хеширует пароли, cookie-parser разбирает Cookie, express-rate-limit ограничивает попытки. dotenv здесь нужен CLI миграций для чтения .env. Не добавляй JWT, Redis и ORM для этой задачи.

Добавь в package.json API поле type со значением module и scripts ниже, сохранив остальные поля и зависимости. Команды запускай из phychology.flow_back.

```json
{
  "type": "module",
  "scripts": {
    "dev": "node --env-file=.env --import tsx --watch src/server.ts",
    "typecheck": "tsc --noEmit",
    "build": "tsc",
    "start": "node dist/server.js",
    "migrate": "node-pg-migrate"
  }
}
```

Для нового API создай tsconfig.json со следующим содержимым. При существующем конфиге согласуй эти настройки с ним.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "noEmitOnError": true
  },
  "include": ["src/**/*.ts"]
}
```

В относительных импортах серверных TypeScript-файлов указывай расширение .js: например, import { pool } from './db/pool.js'. NodeNext сохранит рабочие пути после сборки. Не переноси frontend-алиас @/ на API без отдельной настройки.

**1.4. Подключи PostgreSQL.** В DBeaver подключись к локальному серверу, создай отдельные базы phychology_flow_dev и phychology_flow_test. Для приложения используй отдельного локального пользователя с правами только на эти учебные базы, без superuser. Имя, пароль и порт подставь свои. DATABASE_URL указывает на уже существующую БД; миграция её не создаёт.

Создай phychology.flow_back/.env.example с шаблоном ниже. Скопируй его в .env, замени YOUR_LOCAL_PASSWORD локальным паролем. В URL специальные символы credentials нужно percent-encode. Не коммить .env. Для pnpm start передавай переменные окружения отдельно: этот script сам .env не загружает.

```dotenv
DATABASE_URL=postgresql://flow_app:YOUR_LOCAL_PASSWORD@localhost:5432/phychology_flow_dev
PORT=3000
APP_ORIGIN=http://localhost:5173
NODE_ENV=development
```

В корневом .gitignore исключи .env и .env.*, сохранив исключение !.env.example; также исключи node_modules и dist. Эти правила действуют и на вложенные apps. DATABASE_URL нельзя помещать в VITE_*: такие переменные могут попасть в браузер.

Создай полный файл src/db/pool.ts. Это одно переиспользуемое соединение-пул на процесс, а не новый Pool на каждый запрос.

```ts
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL is required');

export const pool = new Pool({ connectionString });
```

Создай начальный полный файл src/app.ts. На следующих шагах ты дополнишь его middleware, authRouter и errorHandler; сейчас проверь запуск без них.

```ts
import express from 'express';
import { pool } from './db/pool.js';

export const app = express();
app.disable('x-powered-by');

app.get('/api/v1/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch {
    res.status(503).json({ status: 'unavailable' });
  }
});
```

Создай полный файл src/server.ts. Не выводи DATABASE_URL при ошибке подключения. Проверка APP_ORIGIN понадобится для защиты POST на шаге 5.

```ts
import { app } from './app.js';
import { pool } from './db/pool.js';

const port = Number(process.env.PORT ?? 3000);
const origin = process.env.APP_ORIGIN;
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Invalid PORT');
}
if (!origin || new URL(origin).origin !== origin) {
  throw new Error('APP_ORIGIN must be an exact origin without a trailing slash');
}
if (!['development', 'test', 'production'].includes(process.env.NODE_ENV ?? '')) {
  throw new Error('Set NODE_ENV explicitly');
}

try {
  await pool.query('SELECT 1');
  app.listen(port, () => console.info('API started'));
} catch {
  console.error('API failed to start');
  await pool.end();
  process.exitCode = 1;
}
```

**1.5. Запусти и проверь.** Выполни pnpm dev в API и открой http://localhost:3000/api/v1/health. Ожидается 200 и {"status":"ok"}. В существующий defineConfig в vite.config.ts фронтенда добавь server; plugins и alias сохрани.

```ts
server: {
  port: 5173,
  strictPort: true,
  proxy: {
    '/api': { target: 'http://localhost:3000' },
  },
},
```

Запусти web отдельной конфигурацией WebStorm и открой http://localhost:5173/api/v1/health: ответ должен быть тот же. Браузер обращается к относительному /api, Vite передаёт запрос API. Для этой локальной схемы CORS-middleware не нужен. Не смешивай localhost и 127.0.0.1. strictPort не даст Vite незаметно выбрать другой origin.

**Контрольная точка:** оба приложения запускаются отдельно, health работает напрямую и через proxy. БД подключена, секретов в Git нет. Если здесь ошибка, сначала исправь её.

### Шаг 2. Опиши контракт и путь запроса

При регистрации создаётся только аккаунт; затем психолог отдельно входит. Сессия — запись в БД, которая связывает случайный cookie-токен с пользователем. JWT в этом варианте не нужен. После перезагрузки браузер сам отправляет Cookie, а GET /me узнаёт психолога.

Все пути в таблице добавляются к /api/v1/auth.

| Маршрут | Вход | Успех | Ошибки сценария |
| --- | --- | --- | --- |
| POST /register | JSON: displayName, email, password | 201, { user }, без cookie | 422 неверные поля; 409 занят email |
| POST /login | JSON: email, password | 200, { user } и Set-Cookie | 422 неверный формат; 401 неверные credentials |
| GET /me | Cookie pf_session | 200, { user } | 401 отсутствующая, некорректная, истёкшая или отозванная сессия |
| POST /logout | Cookie pf_session, тело не требуется | 204 без тела, очистка cookie | Также 204 при отсутствующей или уже отозванной сессии |

Дополнительно все POST могут вернуть 403 при недопустимом Origin; register/login — 415 при неподдерживаемом Content-Type, 400 при сломанном JSON, 413 при слишком большом теле и 429 при превышении лимита. Сбой БД возвращает нейтральный 500, а не «Неверный пароль» или «Вы не вошли».

```json
{
  "user": {
    "id": "UUID",
    "displayName": "Учебный психолог",
    "email": "psychologist@example.test",
    "role": "PSYCHOLOGIST"
  }
}
```

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Проверьте поля формы",
    "fields": { "email": "Проверьте адрес почты" }
  }
}
```

user — DTO: выбери перечисленные поля явно. password_hash, token_hash и остальные внутренние поля никогда не возвращай, даже через spread строки БД.

| Слой | Задача на примере регистрации |
| --- | --- |
| Route | Связывает POST /register с middleware и controller |
| Controller | Проверяет input, вызывает service, формирует HTTP-ответ |
| Service | Нормализует email, хеширует пароль, применяет бизнес-правила |
| Repository | Выполняет параметризованный SQL и возвращает нужные данные |
| PostgreSQL | Обеспечивает constraints, включая уникальность email |
| Error handler | Превращает ожидаемые ошибки в стабильный JSON; неизвестные — в 500 |

Не передавай req/res в repository. Service не должен знать, откуда пришёл запрос. Так регистрацию можно проверить без формы, а SQL — отдельно от HTTP.

**Контрольная точка:** сохрани контракт, например в docs/auth-api.md продукта. Для учебного демо оставь 409 для занятого email; перед публичным пилотом согласуй политику раскрытия существования аккаунта.

### Шаг 3. Создай и проверь миграцию

**3.1. Создай файл.** Из phychology.flow_back выполни команду. Пример использует .mjs, чтобы формат ESM миграции был явным.

```powershell
pnpm exec node-pg-migrate create init-auth --migration-file-language mjs
```

В созданном файле migrations/<timestamp>_init-auth.mjs замени up на пример ниже. Применённую миграцию не редактируй: для следующих изменений создавай новую.

```js
export const up = (pgm) => {
  pgm.sql(
    'CREATE TABLE users (' +
      'id UUID PRIMARY KEY,' +
      'email_normalized TEXT NOT NULL,' +
      'display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 100),' +
      'password_hash TEXT NOT NULL,' +
      "role TEXT NOT NULL DEFAULT 'PSYCHOLOGIST' CHECK (role = 'PSYCHOLOGIST')," +
      'created_at TIMESTAMPTZ NOT NULL DEFAULT now(),' +
      'CONSTRAINT users_email_normalized_key UNIQUE (email_normalized)' +
    ');'
  );

  pgm.sql(
    'CREATE TABLE auth_sessions (' +
      'id UUID PRIMARY KEY,' +
      'user_id UUID NOT NULL REFERENCES users(id),' +
      'token_hash TEXT NOT NULL UNIQUE CHECK (char_length(token_hash) = 64),' +
      'expires_at TIMESTAMPTZ NOT NULL,' +
      'revoked_at TIMESTAMPTZ,' +
      'created_at TIMESTAMPTZ NOT NULL DEFAULT now(),' +
      'CHECK (expires_at > created_at)' +
    ');' +
    'CREATE INDEX auth_sessions_user_id_idx ON auth_sessions(user_id);'
  );
};
```

UUID генерируй в API через crypto.randomUUID(). Это не требует расширения PostgreSQL. TIMESTAMPTZ хранит момент времени: отображаемый часовой пояс выбирает клиент. NULL в revoked_at означает, что сессия ещё не отозвана. Индекс по token_hash уже создаётся ограничением UNIQUE.

Для этого урока оставь down с явным запретом автоматического отката. Он не обещает восстановить удалённые аккаунты.

```js
export const down = () => {
  throw new Error('Destructive rollback requires a separate reviewed plan');
};
```

**3.2. Примени миграцию.** Убедись, что DATABASE_URL в .env указывает на phychology_flow_dev, затем выполни команду. CLI читает .env из текущего каталога при установленном dotenv.

```powershell
pnpm migrate up
```

В DBeaver обнови схему public: должны появиться users, auth_sessions и служебная таблица миграций. Миграции создают структуру; DBeaver позволяет её увидеть, но не заменяет миграционный файл.

**3.3. Зафиксируй правила.** Email обрабатывай trim и lowercase одинаково при регистрации и входе; имя — trim. Пароль не преобразуй. Для регистрации выбери пароль 15–128 символов, поскольку MFA ещё нет; используй ту же границу на фронтенде. Это уточнение прежнего учебного минимума 12 символов по рекомендациям OWASP для входа без MFA. Не обрезай длинные пароли молча.

Тесты должны использовать отдельную phychology_flow_test. Перед их запуском проверь окружение и примени к ней те же миграции. Никогда не меняй DATABASE_URL работающего приложения на тестовую БД ради теста.

**Контрольная точка:** повторное pnpm migrate up ничего не создаёт повторно. Constraints видны в DBeaver. Откат с удалением таблиц в уроке не запускается.

### Шаг 4. Реализуй регистрацию на бэкенде

**4.1. Сначала проверяй поля.** В auth.schemas.ts создай схемы Zod 4. Они отклоняют неизвестные поля; фронтенд не может передать себе role. Вход имеет отдельную схему: изменение правил новых паролей не должно блокировать вход в уже созданный аккаунт.

```ts
import { z } from 'zod';

const email = z.string().trim().toLowerCase()
  .max(254).pipe(z.email());

export const registerSchema = z.strictObject({
  displayName: z.string().trim().min(1).max(100),
  email,
  password: z.string().min(15).max(128),
});

export const loginSchema = z.strictObject({
  email,
  password: z.string().min(1).max(128),
});
```

Controller вызывает safeParse(req.body). При неуспехе верни 422 с VALIDATION_ERROR; из issues сформируй fields только для известных полей. Ошибку неизвестного role помести в общее message. Не включай исходный input в ответ или лог.

**4.2. Получи хеш.** В service используй асинхронный hash; библиотека сама создаёт соль. Ниже фрагмент хеширования, который вызывается только после валидации.

```ts
import * as argon2 from 'argon2';

const passwordHash = await argon2.hash(input.password, {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
});
```

Это стартовые параметры Argon2id: memoryCost задаётся в KiB. Перед пилотом измерь время и нагрузку на своём сервере. SHA-256 подходит для случайного session token, но не для пользовательского пароля. Основание параметров — [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

**4.3. Сохрани пользователя.** В auth.repository.ts реализуй createPsychologist. Ниже SQL и значения для pool.query; input уже прошёл schema, passwordHash пришёл из service. Передай параметры отдельным массивом.

```ts
const result = await pool.query(
  "INSERT INTO users (id, email_normalized, display_name, password_hash, role) " +
  "VALUES ($1, $2, $3, $4, 'PSYCHOLOGIST') " +
  'RETURNING id, email_normalized AS email, display_name AS "displayName", role',
  [randomUUID(), input.email, input.displayName, passwordHash],
);
```

Импортируй randomUUID из node:crypto и pool из своего db/pool.js с подходящим относительным путём. Возвращай явно выбранный DTO. Если используешь тип строки для result.rows, помни: generic TypeScript описывает ожидаемую схему, но не валидирует произвольные данные во время исполнения.

Не делай SELECT перед INSERT единственной проверкой уникальности: два запроса могут одновременно не найти пользователя. Обработай PostgreSQL code 23505 только при constraint users_email_normalized_key как EMAIL_TAKEN/409. Сначала сузь unknown-ошибку, не используй any; другие SQL-ошибки передай общей обработке.

**4.4. Свяжи маршрут.** В auth.routes.ts создай Router, зарегистрируй POST /register и смонтируй router в app.ts на /api/v1/auth. Controller вызывает registerSchema → service → repository и возвращает res.status(201).json({ user }). Cookie здесь не устанавливается. Express 5 передаёт rejected Promise из async handler в errorHandler; если уже используешь Express 4, нужен явный next(error) или существующий async-wrapper.

**Контрольная точка:** валидный запрос даёт 201 и одну строку users. Неверные поля и role дают 422. Email с другим регистром даёт 409. Пароля в ответе нет; в БД password_hash начинается с маркера Argon2id.

### Шаг 5. Реализуй вход и безопасную сессию

**5.1. Проверь пароль.** Repository findUserByEmail выполняет SELECT с WHERE email_normalized = $1. Внутренний результат включает password_hash только для service. Service вызывает argon2.verify(storedHash, input.password).

Если пользователя нет, проверь пароль против заранее созданного dummy Argon2id-хеша с такими же параметрами и всё равно верни 401. Dummy-хеш подготовь один раз при запуске, а не на каждый запрос. Это уменьшает различие во времени ответа. Не заявляй, что HTTP-время становится строго одинаковым. Для неизвестного email и неверного пароля возвращай одинаковые code INVALID_CREDENTIALS и message «Неверный email или пароль».

**5.2. Подготовь токен.** В session.ts выдели небольшие функции. Полный случайный токен передаётся только в cookie; в БД находится его хеш.

```ts
import { createHash, randomBytes } from 'node:crypto';

export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export const newSessionToken = () => randomBytes(32).toString('hex');
export const hashSessionToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');
```

Такой токен — 64 hex-символа. Перед lookup проверь его формат: неверный формат обрабатывается как отсутствие сессии. UUID пользователя или email не подходят вместо случайного токена.

**5.3. Сохрани сессию атомарно.** После проверки пароля создай token, tokenHash и expiresAt = new Date(Date.now() + SESSION_TTL_MS). В repository запусти одну транзакцию на выделенном client: BEGIN → отзыв предъявленной прежней сессии, если она есть → INSERT новой → COMMIT. При ошибке — ROLLBACK, затем release в finally. Не выполняй части транзакции через pool.query.

В UPDATE используй token_hash = $1 и user_id = $2: прежняя сессия отзывается только для входящего пользователя. INSERT записывает id через randomUUID(), user_id, token_hash и expires_at параметрами. Cookie выставляй лишь после COMMIT. Иначе ошибка вставки может оставить старую сессию отозванной без новой. Это замена сессии текущего браузера, а не выход со всех устройств. Пример механики транзакции — [node-postgres Transactions](https://node-postgres.com/features/transactions).

**5.4. Верни cookie.** После успешной транзакции controller возвращает 200 с безопасным user и устанавливает pf_session. Общие options выдели в session.ts; отсутствие Domain делает cookie привязанной к текущему host.

```ts
export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
} as const;

// Фрагмент login controller, после сохранения сессии:
res.cookie('pf_session', token, {
  ...sessionCookieOptions,
  maxAge: SESSION_TTL_MS,
});
res.status(200).json({ user });
```

Express принимает maxAge в миллисекундах. В production требуется HTTPS; в локальном HTTP Secure=false. Cookie живёт 24 часа, и независимо от неё сервер проверяет expires_at: изменение cookie не продлевает сессию. HttpOnly запрещает чтение из document.cookie, но не решает все риски XSS.

**5.5. Настрой middleware в app.ts.** Для auth соблюдай порядок в таблице. Добавь errorHandler последним и не подключай express-session поверх собственной таблицы auth_sessions.

| Порядок | Middleware / route | Что сделать |
| --- | --- | --- |
| 1 | Заголовки auth | Cache-Control: no-store для /api/v1/auth, включая ошибки |
| 2 | Проверка Origin для auth POST | Разрешить только точный APP_ORIGIN; отсутствующий, null и чужой — 403 |
| 3 | Rate limit register/login | До хеширования и SQL; ограничить по IP, возвращать JSON 429 и Retry-After |
| 4 | Content-Type register/login | Разрешить application/json; другое — 415 |
| 5 | express.json({ limit: '16kb' }) | Разобрать тело; неверный JSON — 400, слишком большой — 413 |
| 6 | cookieParser() | Разобрать Cookie в req.cookies |
| 7 | authRouter | /register, /login, /me, /logout |
| 8 | Обработка 404 и errorHandler | Стабильный JSON без stack trace и исходного тела запроса |

Для учебной same-origin схемы используй строгую проверку Origin на каждом auth POST, включая login и logout. Не сравнивай startsWith: http://localhost:5173.evil.example не является допустимым origin. HTTP-клиент должен явно отправлять Origin: http://localhost:5173; исключение для него не делай. GET /me не меняет данные. При другой схеме размещения вернись к CSRF-модели; SameSite и CORS сами по себе не заменяют её. Подробнее — [OWASP CSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).

В качестве локального стартового лимита можно выбрать 20 запросов на 15 минут по IP для каждого из register/login, standardHeaders=true и legacyHeaders=false. Счётчик одного процесса сбрасывается при рестарте; это ограничение демо, не защита распределённого развёртывания. При 429 не отключай limiter ради теста: используй отдельную тестовую конфигурацию и проверь сам лимит отдельным сценарием.

Нейтральный errorHandler имеет четыре аргумента (error, req, res, next). Различай валидацию, ожидаемые auth/SQL-конфликты, ошибки JSON и неизвестный сбой. При res.headersSent передай ошибку дальше. Логируй только безопасный код события и request ID; не req.body, Cookie, токены, connection strings или всю ошибку БД.

**Контрольная точка:** вход создаёт auth_sessions, возвращает 200 и Set-Cookie. В таблице нет исходного токена, в JSON нет password_hash. Чужой Origin получает 403 до изменения данных. Остановка БД вызывает 500, а не 401.

### Шаг 6. Добавь /me, выход и проверь API без фронтенда

**6.1. Восстанови идентичность.** В requirePsychologist прочитай pf_session, проверь 64 hex-символа и вычисли token_hash. Repository выбирает пользователя только через активную сессию. Вставь значения через параметры, а не конкатенацию.

```sql
SELECT u.id,
       u.display_name AS "displayName",
       u.email_normalized AS email,
       u.role
FROM auth_sessions AS s
JOIN users AS u ON u.id = s.user_id
WHERE s.token_hash = $1
  AND s.revoked_at IS NULL
  AND s.expires_at > now();
```

Если cookie нет, она некорректна или SELECT не вернул строку, ответь 401 UNAUTHENTICATED. Сбой запроса передай в errorHandler как 500. Если сессия есть, но роль не разрешена, ответь 403 FORBIDDEN. Серверный результат присвой, например, типизированному res.locals.user; GET /me возвращает { user: res.locals.user }. Не бери user_id или role из query/body.

В будущем requirePsychologist будет стоять перед операциями с Т‑0; отдельно потребуется проверять владельца конкретной карточки. Сам вход не даёт права читать данные другого психолога.

**6.2. Реализуй logout.** Не ставь requirePsychologist на POST /logout: иначе повторный выход получил бы 401 вопреки контракту. Проверку Origin сохрани. При корректном формате cookie выполни параметризованный UPDATE auth_sessions SET revoked_at = now() WHERE token_hash = $1 AND revoked_at IS NULL. Отсутствие строки — нормальный результат. Затем вызови res.clearCookie('pf_session', sessionCookieOptions) и res.status(204).end().

Для clearCookie передай те же настройки, кроме maxAge/expires. При ошибке БД верни 500; не сообщай об успешном выходе, когда серверный отзыв не подтверждён. При отсутствующей cookie SQL не требуется: очисти cookie и ответь 204.

**6.3. Проверь сценарий в HTTP-клиенте WebStorm.** Создай локальный auth.http в продукте. Пароль подставляй приватной переменной, не сохраняй его в коммитах. WebStorm может хранить такие значения в исключённом из Git http-client.private.env.json. Обозначение {{authPassword}} ниже — ссылка на эту переменную, а не готовый пароль.

Cookie jar HTTP-клиента должен быть включён: после login он автоматически отправит pf_session на /me. Cookie jar и артефакты .idea/httpRequests с секретами не коммить.

```http
### 1. Создать аккаунт: 201
POST http://localhost:3000/api/v1/auth/register
Origin: http://localhost:5173
Content-Type: application/json

{
  "displayName": "Учебный психолог",
  "email": "psychologist@example.test",
  "password": "{{authPassword}}"
}

### 2. Войти: 200 и Set-Cookie
POST http://localhost:3000/api/v1/auth/login
Origin: http://localhost:5173
Content-Type: application/json

{
  "email": "psychologist@example.test",
  "password": "{{authPassword}}"
}

### 3. Получить текущего пользователя: 200
GET http://localhost:3000/api/v1/auth/me

### 4. Выйти: 204 без тела
POST http://localhost:3000/api/v1/auth/logout
Origin: http://localhost:5173

### 5. Проверить отсутствие входа: 401
GET http://localhost:3000/api/v1/auth/me
```

Для пароля с кавычками или обратной косой чертой проверь корректное JSON-экранирование в своём HTTP-клиенте. Работай с вымышленными данными. В DBeaver проверь только безопасные поля:

```sql
SELECT id, email_normalized, display_name, role FROM users;
SELECT user_id, created_at, expires_at, revoked_at FROM auth_sessions;
```

**6.4. Проверь отрицательные сценарии до frontend.** Для каждого запроса запиши ожидаемый и фактический статус. В чистом cookie jar сначала вызови /me, затем пройди регистрацию → вход → /me → выход → /me.

| Проверка | Результат |
| --- | --- |
| Повторный email, включая другой регистр и пробелы по краям | 409, один пользователь в БД |
| Две одновременные регистрации одного нового email | Один 201, один 409, одна строка |
| Сломанный JSON / не JSON / тело больше 16 KiB | 400 / 415 / 413 |
| Неизвестный role при регистрации | 422, роль не изменяется |
| Неверный пароль и неизвестный email с валидным форматом | Одинаковые 401 и JSON, без Set-Cookie |
| Неверный или отсутствующий Origin на auth POST | 403; аккаунт/сессия не создаётся и не отзывается |
| Повторный logout с корректным Origin | 204 |
| Истёкшая / отозванная / некорректная cookie на /me | 401 |
| Старая cookie, сохранённая приватно до logout и отправленная после | 401: проверяется отзыв на сервере, а не только удаление cookie |
| Превышение лимита register/login | 429, Argon2 и SQL для заблокированного запроса не вызываются |
| Отказ БД при /me или logout с действующей cookie | 500; ложного успешного выхода нет |

Истечение сессии проверяй на отдельной тестовой БД с тестовыми часами/TTL или подготовленной просроченной записью. В рабочей реализации оставь 24 часа. Не понижай защиту и не меняй пользовательские записи вручную ради теста.

**Контрольная точка:** все четыре маршрута проверены без React. Только теперь переходи к шагу 7. При регистрации аккаунта приложение ещё не подтверждает, что человек является квалифицированным психологом: в этом MVP это тип аккаунта, проверка квалификации — отдельное продуктовое решение.


### Шаг 7. Подготовь frontend, HTTP-клиент и модель сессии

**7.1. Проверь исходную точку.** Работай в phychology.flow_front продукта phychology.flow. У тебя должны запускаться React/Vite и API из шагов 1–6. В браузере по адресу http://localhost:5173/api/v1/health ожидается 200. Все запросы ниже идут через относительный /api, поэтому используют Vite proxy и origin фронтенда. Сам сайт курса не подключается к твоей БД.

Проверь package.json фронтенда. Примеры рассчитаны на TanStack Query 5, React Router 7 в declarative mode, React Hook Form 7, Zod 4 и совместимую версию @hookform/resolvers. Если эти библиотеки уже используются, сохрани установленные совместимые версии и существующие providers. Не создавай второй Router или QueryClient. Если пакетов нет, установи их в phychology.flow_front:

```powershell
pnpm add @tanstack/react-query@5 react-router@7 react-hook-form@7 @hookform/resolvers@5 zod@4
```

Это команды для учебного продукта; выполнять их в репозитории курса не нужно. Для существующего React Router 6 используй его react-router-dom и соответствующую документацию; смена роутера ради урока не требуется. Версии примеров — учебная совместимая комбинация, не требование обновить рабочий проект.

**7.2. Разложи ответственность по FSD.** Создай только необходимые файлы; готовые HTTP-клиент, form controls и обработку ошибок переиспользуй. Не заводи Redux для текущего пользователя.

```text
src/
  shared/api/
    http.ts
    index.ts
  entities/session/
    model/session.ts
    index.ts
  features/auth/
    api/auth.ts
    model/forms.ts
    ui/RegisterForm.tsx
    ui/LoginForm.tsx
    ui/LogoutButton.tsx
    index.ts
  pages/auth/
    ui/AuthPage.tsx
    index.ts
  pages/workspace/
    ui/WorkspacePage.tsx
    index.ts
  app/
    providers.tsx
    routes.tsx
```

shared не знает о психологах. entities/session хранит контракт пользователя и запрос /me. features/auth отправляет register/login/logout и управляет формами. pages собирают экран. app соединяет providers и маршруты. Между слайсами используй @/ и публичные index.ts, внутри слайса — относительные импорты.

Если alias ещё нет, в tsconfig.app.json добавь compilerOptions.paths со значением {"@/*":["./src/*"]}. В существующий Vite resolve.alias добавь '@': fileURLToPath(new URL('./src', import.meta.url)), импортировав fileURLToPath и URL из node:url. Одних TS paths недостаточно для разрешения импорта в Vite. Сохрани уже настроенный proxy и остальные параметры.

**7.3. Сделай HTTP-клиент.** Ниже полный пример shared/api/http.ts. Функция возвращает unknown: превращение JSON в пользователя произойдёт после проверки схемой. Network error и отмена запроса остаются исходными ошибками fetch, HTTP error получает отдельный тип.

```ts
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string>;

  constructor(status: number, code: string, fields: Record<string, string> = {}) {
    super(code);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export class ProtocolError extends Error {
  constructor() {
    super('Unexpected API response');
    this.name = 'ProtocolError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readError(status: number, data: unknown): ApiError {
  const detail = isRecord(data) && isRecord(data.error) ? data.error : {};
  const fields: Record<string, string> = {};
  if (isRecord(detail.fields)) {
    for (const [name, message] of Object.entries(detail.fields)) {
      if (typeof message === 'string') fields[name] = message;
    }
  }
  const code = typeof detail.code === 'string' ? detail.code : 'HTTP_ERROR';
  return new ApiError(status, code, fields);
}

export async function request(path: string, init: RequestInit = {}): Promise<unknown> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body !== undefined) headers.set('Content-Type', 'application/json');

  const response = await fetch(path, {
    ...init,
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  if (response.status === 204) return undefined;

  const text = await response.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    if (!response.ok) throw new ApiError(response.status, 'HTTP_ERROR');
    throw new ProtocolError();
  }

  if (!response.ok) throw readError(response.status, data);
  return data;
}
```

В shared/api/index.ts экспортируй request, ApiError и ProtocolError из ./http. Пароль передаётся в JSON по защищённому соединению при публикации; в локальном уроке используется HTTP localhost. Не добавляй пароль, email или токен в URL. Не логируй init.body и заголовки.

credentials: include разрешает браузеру работать с cookie. Заголовки Cookie и Origin вручную из React не выставляй: ими управляет браузер. HttpOnly-cookie не нужно читать через JavaScript. У logout нет JSON-тела, поэтому клиент не добавляет лишний Content-Type и не пытается разобрать пустой ответ.

**7.4. Опиши и проверяй сессию.** Создай полный entities/session/model/session.ts. Некорректный JSON или неожиданный user дают ProtocolError; только реальный HTTP 401 от /me означает отсутствие входа.

```ts
import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod';
import { ApiError, ProtocolError, request } from '@/shared/api';

const userSchema = z.object({
  id: z.uuid(),
  displayName: z.string().min(1),
  email: z.email(),
  role: z.literal('PSYCHOLOGIST'),
});

const userResponseSchema = z.object({ user: userSchema });

export type SessionUser = z.infer<typeof userSchema>;
export const SESSION_KEY = ['session', 'me'] as const;

export function decodeUserResponse(data: unknown): SessionUser {
  const result = userResponseSchema.safeParse(data);
  if (!result.success) throw new ProtocolError();
  return result.data.user;
}

async function getSession(signal: AbortSignal): Promise<SessionUser | null> {
  try {
    return decodeUserResponse(
      await request('/api/v1/auth/me', { signal }),
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export const sessionOptions = queryOptions({
  queryKey: SESSION_KEY,
  queryFn: ({ signal }) => getSession(signal),
  retry: false,
  staleTime: 0,
  refetchOnMount: 'always',
  refetchOnWindowFocus: true,
});
```

В entities/session/index.ts экспортируй sessionOptions, SESSION_KEY, decodeUserResponse и тип SessionUser из ./model/session. Передача AbortSignal в fetch позволит отменить старый /me при login/logout. null — проверенное отсутствие сессии; undefined — данные ещё не получены. Это разные состояния.

При refetch может оставаться прежний user; ниже защитный экран учитывает isFetching и isError до чтения этих данных. Поэтому имя из старого кеша не показывается во время повторной проверки или после её ошибки. Небольшая пауза при возврате на вкладку — осознанный компромисс этого учебного варианта.

**7.5. Подключи providers один раз.** Если их ещё нет, создай app/providers.tsx. QueryClient должен существовать дольше отдельного render, иначе кеш будет сбрасываться.

```tsx
import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{children}</BrowserRouter>
    </QueryClientProvider>
  );
}
```

Позже оберни AppRoutes в AppProviders в существующей точке входа. Сохрани StrictMode. Не отправляй login из useEffect: регистрация и вход происходят только при отправке формы. Не подключай persist для auth-кеша и не записывай user или пароль в localStorage.

**Контрольная точка:** код собирается, есть один QueryClient и один Router. Ручной GET /me через shared request различает 200, 401 и недоступность API. На этом шаге ещё не требуется рабочая форма.

### Шаг 8. Сделай формы и подключи register/login

**8.1. Выдели API-функции.** Создай features/auth/api/auth.ts. Формат requestBody задавай явно, чтобы confirmPassword и role не попали на сервер.

```ts
import { request } from '@/shared/api';
import { decodeUserResponse } from '@/entities/session';

export type RegisterInput = {
  displayName: string;
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export async function registerPsychologist(input: RegisterInput) {
  const data = await request('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      displayName: input.displayName,
      email: input.email,
      password: input.password,
    }),
  });
  return decodeUserResponse(data);
}

export async function loginPsychologist(input: LoginInput) {
  const data = await request('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: input.email, password: input.password }),
  });
  return decodeUserResponse(data);
}

export async function logoutPsychologist(): Promise<void> {
  await request('/api/v1/auth/logout', { method: 'POST' });
}
```

**8.2. Опиши схемы форм.** В features/auth/model/forms.ts создай схемы ниже. Backend повторяет валидацию независимо от React. Минимум регистрации — 15 символов, верхняя граница — 128. Login не применяет минимальную длину нового пароля к существующему аккаунту.

```ts
import { z } from 'zod';
import { ApiError, ProtocolError } from '@/shared/api';

const email = z.string().trim().toLowerCase()
  .max(254, 'Email слишком длинный')
  .pipe(z.email('Проверьте адрес почты'));

export const registerFormSchema = z.strictObject({
  displayName: z.string().trim().min(1, 'Введите имя').max(100, 'Не более 100 символов'),
  email,
  password: z.string().min(15, 'Минимум 15 символов').max(128, 'Не более 128 символов'),
  confirmPassword: z.string().min(1, 'Повторите пароль'),
}).refine(data => data.password === data.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Пароли не совпадают',
});

export const loginFormSchema = z.strictObject({
  email,
  password: z.string().min(1, 'Введите пароль').max(128, 'Не более 128 символов'),
});

export type RegisterFields = z.infer<typeof registerFormSchema>;
export type LoginFields = z.infer<typeof loginFormSchema>;

export function authErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'Неверный email или пароль';
    if (error.status === 409) return 'Этот email уже зарегистрирован. Попробуйте войти';
    if (error.status === 422) return 'Проверьте поля формы';
    if (error.status === 429) return 'Слишком много попыток. Подождите и повторите';
    if (error.status === 403) return 'Запрос отклонён. Проверьте адрес приложения';
    if (error.status >= 500) return 'Сервис временно недоступен. Попробуйте позже';
    return 'Не удалось выполнить запрос';
  }
  if (error instanceof ProtocolError) return 'Неожиданный ответ сервера. Повторите позже';
  if (error instanceof TypeError) return 'Нет соединения с сервером. Проверьте подключение';
  return 'Не удалось выполнить запрос. Попробуйте ещё раз';
}
```

Сообщения здесь приведены по-русски для читаемости примеров. В продукте с уже подключённой локализацией передавай эти строки через свой translator, в том числе сообщения схем. Не показывай напрямую неизвестный error.message от сервера. Не меняй пароль через trim, lowercase или автозамену.

**8.3. Реализуй регистрацию.** Создай features/auth/ui/RegisterForm.tsx. Пример — полный минимальный компонент; оформление подключи через существующие UI-компоненты и токены дизайна продукта.

```tsx
import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApiError } from '@/shared/api';
import { registerPsychologist } from '../api/auth';
import {
  authErrorMessage,
  registerFormSchema,
  type RegisterFields,
} from '../model/forms';

export function RegisterForm({ onRegistered, onPendingChange, pending }: {
  onRegistered: () => void;
  onPendingChange: (pending: boolean) => void;
  pending: boolean;
}) {
  const sending = useRef(false);
  const {
    register, handleSubmit, setError, clearErrors, reset, setFocus,
    formState: { errors },
  } = useForm<RegisterFields>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { displayName: '', email: '', password: '', confirmPassword: '' },
  });

  const submit = handleSubmit(async values => {
    if (sending.current) return;
    sending.current = true;
    onPendingChange(true);
    clearErrors();
    try {
      await registerPsychologist(values);
      reset();
      onRegistered();
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setError('email', { message: authErrorMessage(error) }, { shouldFocus: true });
      } else if (error instanceof ApiError && error.status === 422) {
        const allowed = ['displayName', 'email', 'password'] as const;
        for (const name of allowed) {
          if (error.fields[name]) setError(name, { message: 'Проверьте это поле' });
        }
        const firstInvalid = allowed.find(name => error.fields[name]);
        if (firstInvalid) setFocus(firstInvalid);
        setError('root.server', { message: authErrorMessage(error) });
      } else {
        setError('root.server', { message: authErrorMessage(error) });
      }
    } finally {
      sending.current = false;
      onPendingChange(false);
    }
  });

  return (
    <form onSubmit={submit} noValidate aria-busy={pending}>
      <label htmlFor="register-name">Имя</label>
      <input id="register-name" autoComplete="name"
        {...register('displayName')}
        aria-invalid={Boolean(errors.displayName)}
        aria-describedby="register-name-error" />
      <p id="register-name-error">{errors.displayName?.message}</p>

      <label htmlFor="register-email">Email</label>
      <input id="register-email" type="email" autoComplete="email"
        {...register('email')}
        aria-invalid={Boolean(errors.email)}
        aria-describedby="register-email-error" />
      <p id="register-email-error">{errors.email?.message}</p>

      <label htmlFor="register-password">Пароль</label>
      <input id="register-password" type="password" autoComplete="new-password"
        {...register('password')}
        aria-invalid={Boolean(errors.password)}
        aria-describedby="register-password-hint register-password-error" />
      <p id="register-password-hint">От 15 до 128 символов; пробелы допустимы.</p>
      <p id="register-password-error">{errors.password?.message}</p>

      <label htmlFor="register-confirm">Повторите пароль</label>
      <input id="register-confirm" type="password" autoComplete="new-password"
        {...register('confirmPassword')}
        aria-invalid={Boolean(errors.confirmPassword)}
        aria-describedby="register-confirm-error" />
      <p id="register-confirm-error">{errors.confirmPassword?.message}</p>

      <p role="alert">{errors.root?.server?.message}</p>
      <button type="submit" disabled={pending}>
        {pending ? 'Создаём аккаунт…' : 'Зарегистрироваться'}
      </button>
    </form>
  );
}
```

Почему две защиты от повторной отправки: pending в родительской странице управляет кнопками, а ref немедленно блокирует второй вызов async submit. Только первый активный вызов снимает pending в finally; короткий повторный вызов не включает кнопки раньше завершения запроса. noValidate отключает встроенные всплывающие сообщения браузера, чтобы ошибки последовательно показывала схема. Enter должен отправлять форму. Роль не выбирается: backend назначает PSYCHOLOGIST.

Регистрация не создаёт сессию. После 201 форма очищается, экран переключается на login и сообщает «Аккаунт создан. Войдите». Не заполняй session/me пользователем из register и не открывай /workspace.

**8.4. Реализуй вход.** Создай features/auth/ui/LoginForm.tsx. Здесь успешный login обновляет единственную копию пользователя в TanStack Query. Старый запрос /me отменяется до обновления кеша, чтобы его поздний 401 не затёр успешный вход.

```tsx
import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { ApiError } from '@/shared/api';
import { SESSION_KEY } from '@/entities/session';
import { loginPsychologist } from '../api/auth';
import { authErrorMessage, loginFormSchema, type LoginFields } from '../model/forms';

export function LoginForm({ onPendingChange, pending }: {
  onPendingChange: (pending: boolean) => void;
  pending: boolean;
}) {
  const sending = useRef(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const {
    register, handleSubmit, setError, clearErrors, reset, setFocus,
    formState: { errors },
  } = useForm<LoginFields>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const submit = handleSubmit(async values => {
    if (sending.current) return;
    sending.current = true;
    onPendingChange(true);
    clearErrors();
    try {
      const user = await loginPsychologist(values);
      await queryClient.cancelQueries({ queryKey: SESSION_KEY });
      queryClient.setQueryData(SESSION_KEY, user);
      reset();
      navigate('/workspace', { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        const allowed = ['email', 'password'] as const;
        for (const name of allowed) {
          if (error.fields[name]) setError(name, { message: 'Проверьте это поле' });
        }
        const firstInvalid = allowed.find(name => error.fields[name]);
        if (firstInvalid) setFocus(firstInvalid);
      }
      setError('root.server', { message: authErrorMessage(error) });
    } finally {
      sending.current = false;
      onPendingChange(false);
    }
  });

  return (
    <form onSubmit={submit} noValidate aria-busy={pending}>
      <label htmlFor="login-email">Email</label>
      <input id="login-email" type="email" autoComplete="username"
        {...register('email')}
        aria-invalid={Boolean(errors.email)}
        aria-describedby="login-email-error" />
      <p id="login-email-error">{errors.email?.message}</p>

      <label htmlFor="login-password">Пароль</label>
      <input id="login-password" type="password" autoComplete="current-password"
        {...register('password')}
        aria-invalid={Boolean(errors.password)}
        aria-describedby="login-password-error" />
      <p id="login-password-error">{errors.password?.message}</p>

      <p role="alert">{errors.root?.server?.message}</p>
      <button type="submit" disabled={pending}>
        {pending ? 'Входим…' : 'Войти'}
      </button>
    </form>
  );
}
```

При 401 показывай общее сообщение, не уточняя существование email. При сетевой ошибке не переходи на /workspace и не создавай фальшивого пользователя. Пароль остаётся только в локальной форме и выполняющемся запросе; при успехе и размонтировании форма очищается. Не сохраняй его для автоматического повторного входа.

Для register/login здесь достаточно async handleSubmit React Hook Form и локального pending: мы сознательно не помещаем credentials в variables кеша мутаций. TanStack Query хранит серверную сессию, а для logout без пароля ниже используется useMutation. Если применяешь useMutation к login в своём варианте, учитывай время хранения variables, вызывай reset и не включай persistence для credentials.

**8.5. Подготовь тексты и вид формы.** Один экран /auth, два режима «Вход» и «Регистрация». Переключатель имеет type=button. Пока форма отправляется, блокируй переключатель: это не даст случайно размонтировать её посередине запроса. Формы передают pending в страницу через onPendingChange; ниже готовый пример этой связи.

Ошибки полей связаны с input через aria-describedby, общая ошибка объявляется через role=alert. После 422 код переводит focus на первое известное ошибочное поле через setFocus. Не делай ошибку различимой только по цвету. Сохрани видимый focus, работу с клавиатуры и разреши вставку из менеджера паролей.

Используй текущие компоненты и согласованную дизайн-систему продукта: читаемый основной текст, контрастные поля и одну основную кнопку. Не копируй стили страницы курса как обязательный дизайн продукта. Проверь светлую/тёмную темы и узкий экран 360 px. Пустые параграфы ошибок в минимальном примере можно скрывать стилями без удаления связанных id.

Если интерфейс продукта поддерживает RU/EN/PL, добавь ключи в существующий i18n; не создавай второй механизм переводов. Пример базовых строк:

| Смысл | RU | EN | PL |
| --- | --- | --- | --- |
| Режим входа | Вход психолога | Psychologist sign-in | Logowanie psychologa |
| Кнопка регистрации | Зарегистрироваться | Create account | Utwórz konto |
| Кнопка входа | Войти | Sign in | Zaloguj się |
| Имя | Имя | Name | Imię |
| Подтверждение | Повторите пароль | Confirm password | Powtórz hasło |
| Неверные данные | Неверный email или пароль | Invalid email or password | Nieprawidłowy email lub hasło |
| Нет соединения | Нет соединения с сервером | Cannot connect to the server | Brak połączenia z serwerem |
| Повторная проверка | Повторить | Retry | Spróbuj ponownie |
| Выход | Выйти | Sign out | Wyloguj się |

Это стартовые ключи: перенеси также подсказки, ошибки схем, pending, конфликт email и сообщение после регистрации. Исходный урок остаётся на русском, как и остальные учебные материалы.

**Контрольная точка:** в Network при register отправляются только displayName, email, password; при login — email, password. confirmPassword отсутствует. Исправление полей после ошибки позволяет повторить запрос. При двойном нажатии отправляется один POST. Ответ 201 не открывает рабочую страницу.

### Шаг 9. Собери экраны, восстановление сессии и выход

**9.1. Защити рабочую страницу.** Создай pages/workspace/ui/WorkspacePage.tsx. Все hooks вызываются до условных return. Обрати внимание на порядок проверок: stale user не должен скрывать ошибку повторного /me.

```tsx
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router';
import { sessionOptions } from '@/entities/session';
import { LogoutButton } from '@/features/auth';

export function WorkspacePage() {
  const session = useQuery(sessionOptions);

  if (session.isPending || session.isFetching) {
    return <p role="status">Проверяем сессию…</p>;
  }
  if (session.isError) {
    return (
      <div role="alert">
        <p>Не удалось проверить сессию.</p>
        <button type="button" onClick={() => void session.refetch()}>Повторить</button>
      </div>
    );
  }
  if (!session.data) return <Navigate to="/auth" replace />;

  return (
    <main>
      <h1>Рабочая страница психолога</h1>
      <p>Здравствуйте, {session.data.displayName}</p>
      <p>Здесь появится шкала Т‑0</p>
      <LogoutButton />
    </main>
  );
}
```

После login /workspace заново проверяет cookie через /me. Если браузер заблокировал Set-Cookie, придёт 401 и страница вернёт пользователя на /auth; один объект user из login не доказывает, что cookie сохранена. Если API недоступен, будет экран ошибки с повтором, а не сообщение о неверном пароле.

Guard управляет отображением, а backend проверяет сессию на каждой защищённой операции. Код страницы и HTML-заглушка не являются защитой данных.

**9.2. Добавь выход.** Создай features/auth/ui/LogoutButton.tsx. Без успешного ответа сервера не сообщай, что сессия отозвана.

```tsx
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { SESSION_KEY } from '@/entities/session';
import { logoutPsychologist } from '../api/auth';
import { authErrorMessage } from '../model/forms';

export function LogoutButton() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const logout = useMutation({
    mutationFn: logoutPsychologist,
    retry: false,
    onSuccess: async () => {
      await queryClient.cancelQueries();
      queryClient.clear();
      queryClient.setQueryData(SESSION_KEY, null);
      navigate('/auth', { replace: true });
    },
  });

  return (
    <div>
      <button type="button" disabled={logout.isPending}
        onClick={() => logout.mutate()}>
        {logout.isPending ? 'Выходим…' : 'Выйти'}
      </button>
      {logout.isError && <p role="alert">{authErrorMessage(logout.error)}</p>}
    </div>
  );
}
```

В этом маленьком приложении QueryClient содержит только приватную сессию, поэтому clear очищает кеш целиком. Когда появятся публичные данные, выдели политику очистки авторизованных query keys, не удаляя нужный публичный кеш. Все приватные queryFn должны учитывать signal, иначе отмена не остановит их HTTP-запросы.

Не очищай сессию оптимистично до POST /logout. Если сервер вернул 500 или сеть оборвалась, покажи ошибку и возможность повторить. Если ответ потерялся после успешного отзыва, повторный logout безопасен: backend возвращает 204. После успеха старый /me не должен возвращать пользователя в кеш.

**9.3. Собери экран входа.** В features/auth/index.ts экспортируй RegisterForm, LoginForm и LogoutButton из соответствующих ui-файлов. Не экспортируй внутренние API-функции без необходимости. В pages/auth/ui/AuthPage.tsx совмести формы и проверку сессии.

Для переключения используй небольшой локальный компонент AuthForms, который размонтируется целиком после успешного входа. Он принимает pending от формы и блокирует переключатель до завершения запроса.

```tsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router';
import { sessionOptions } from '@/entities/session';
import { LoginForm, RegisterForm } from '@/features/auth';

function AuthForms() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);

  return (
    <main>
      <h1>{mode === 'login' ? 'Вход психолога' : 'Регистрация психолога'}</h1>
      <p role="status">{notice}</p>
      {mode === 'register' ? (
        <RegisterForm pending={pending} onPendingChange={setPending} onRegistered={() => {
          setMode('login');
          setNotice('Аккаунт создан. Войдите');
        }} />
      ) : <LoginForm pending={pending} onPendingChange={setPending} />}
      <button type="button" disabled={pending} onClick={() => {
        setNotice('');
        setMode(mode === 'login' ? 'register' : 'login');
      }}>
        {mode === 'login' ? 'Создать аккаунт' : 'Уже есть аккаунт'}
      </button>
    </main>
  );
}

export function AuthPage() {
  const session = useQuery(sessionOptions);
  if (session.isPending) {
    return <p role="status">Проверяем сессию…</p>;
  }
  if (session.isError) {
    return (
      <div role="alert">
        <p>Не удалось проверить сессию.</p>
        <button type="button" onClick={() => void session.refetch()}>Повторить</button>
      </div>
    );
  }
  if (session.data) return <Navigate to="/workspace" replace />;
  return <AuthForms />;
}
```

Обрати внимание на различие guard-ов: AuthPage показывает начальную загрузку по isPending, сохраняя форму при обычном фоновом isFetching. Поэтому возврат фокуса не стирает набранный пароль. Ошибка повторной проверки показывает отдельный экран ошибки. WorkspacePage, напротив, скрывает приватные данные и при isFetching. После login маршруты и кеш меняются, поэтому AuthForms размонтируется; пароль больше не нужен.

**9.4. Подключи маршруты.** В публичных index.ts страниц экспортируй компоненты. Если маршрутизация уже есть, добавь эти routes в неё. Для нового приложения app/routes.tsx выглядит так:

```tsx
import { Navigate, Route, Routes } from 'react-router';
import { AuthPage } from '@/pages/auth';
import { WorkspacePage } from '@/pages/workspace';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/workspace" element={<WorkspacePage />} />
      <Route path="*" element={<Navigate to="/auth" replace />} />
    </Routes>
  );
}
```

В существующей точке входа отобрази AppProviders с AppRoutes внутри. Не меняй роутер сайта курса с hash-маршрутами: эти примеры относятся к отдельному продукту. Для BrowserRouter при публикации потребуется SPA fallback на index.html для /auth и /workspace, а /api должен попадать в API. Развёртывание выполняется в своём этапе курса.

**9.5. Проверь реальный браузер.** Запусти web и API из WebStorm. Открой localhost:5173/auth в чистой сессии. Первое /me должно вернуть 401, но экран входа не должен показывать это как ошибку. Выполни регистрацию, затем вход. В DevTools → Network проверь статусы и payload без публикации секретов. В Application → Cookies проверь наличие pf_session и HttpOnly, Path=/, SameSite=Lax; для локального HTTP Secure выключен.

После обновления /workspace браузер отправляет cookie автоматически. document.cookie не содержит pf_session — это ожидаемое поведение HttpOnly. После выхода cookie исчезает и /me возвращает 401. В новой вкладке вход доступен до logout или истечения сессии. Если выйти в другой вкладке, исходная вкладка узнаёт об этом при следующей проверке, например при возвращении фокуса; мгновенная синхронизация вкладок пока не реализуется.

**Контрольная точка:** можно пройти регистрацию → отдельный вход → /workspace → обновление → выход. Обновление не теряет вход, возврат назад после logout не показывает приватные данные. При отказе API есть понятная ошибка и повтор. Чек-лист следующих шагов фиксирует эти сценарии подробнее.


### Шаг 10. Пройди ручной сценарий

| Действие | Ожидаемый результат |
| --- | --- |
| Открыть /workspace в чистой сессии браузера | Проверка /me, затем экран входа |
| Зарегистрировать вымышленного психолога | 201, один пользователь в БД, сообщение с предложением войти |
| Повторить регистрацию с тем же email | 409, ошибка на форме, новой записи нет |
| Войти с неверным паролем или неизвестным email | Одинаковый 401, рабочая страница закрыта |
| Войти с правильным паролем | 200, cookie сессии, открылась заглушка Т‑0 |
| Обновить страницу | /me возвращает того же пользователя |
| Остановить API и обновить страницу | Ошибка соединения с повтором |
| Выйти, затем запросить /me со старой cookie | 204 при выходе и 401 при проверке |
| Отправить role=ADMIN или CLIENT при регистрации | 422, повышения роли нет |
| Повторить logout | 204, сессия остаётся отозванной |

Дополнительно проверь frontend отдельно от успешного сценария. Для Throttling/Offline используй DevTools, а некорректные ответы подменяй только в тестовом окружении через существующий mock/interception-инструмент. Не меняй контракт рабочего API ради проверки UI.

| Действие в браузере | Ожидаемый результат и что проверить |
| --- | --- |
| Отправить пустую регистрацию | Ошибки рядом с полями, focus на первом поле, POST не отправлен |
| Ввести пароль короче 15 символов или отличающееся подтверждение | Ошибка схемы, POST не отправлен |
| Ввести валидный email с пробелами и верхним регистром | Email нормализован; пароль остаётся без изменений |
| Нажать Enter и быстро повторить отправку на медленной сети | Один POST, кнопка и переключатель заблокированы до завершения |
| Получить 409 при регистрации | Ошибка email и предложение войти; поля не превращаются в успешную сессию |
| Получить 422 с полем email и неизвестным полем role | Подсвечено только известное поле; неизвестное не добавлено в форму |
| Получить 429, 500 или отключить сеть | Понятные разные ошибки; нет автоматического повтора POST |
| Получить 200 с HTML или JSON без корректного user | Ошибка протокола, переход в рабочую область не происходит |
| Повторить корректную отправку после ошибки | Старое сообщение очищается, новый запрос работает |
| Набрать часть формы и вернуться на вкладку после переключения | Фоновый успешный /me с null не стирает ввод |
| Войти, обновить /workspace, открыть его в новой вкладке | /me восстанавливает того же психолога по cookie |
| Отключить API после предыдущего успешного /me и вернуться на /workspace | Старый user скрыт; есть ошибка проверки и кнопка повтора |
| Успешно выйти и нажать Back | Приватные данные не появляются, повторный /me даёт 401 |
| Получить сбой POST /logout, затем повторить | Нет ложного сообщения об успехе; повторный запрос возможен |
| Пройти обе формы клавиатурой на экране 360 px | Все поля, ошибки и кнопки доступны, горизонтального обрезания нет |

Запиши результаты в docs/auth-checks.md продукта: сценарий, ожидаемое, фактическое и статус. Не прикладывай Network payload с паролем или скриншот значения cookie. Для тестирования 401 используй неизвестный email корректного формата и непустой пароль: неверный формат должен остановиться на клиентской схеме или вернуть 422 на сервере.

Сначала воспроизведи сценарий с HTTP-клиентом и его cookie jar, затем через браузер. При отладке смотри статус в Network, атрибуты Cookie в Application и строки тестовой БД. Пароли и токены не включай в отчёт или скриншоты.

### Шаг 11. Закрепи результат автоматическими проверками

1. Интеграционными тестами API с тестовой PostgreSQL проверь регистрацию, дубли, валидацию, вход, /me, отзыв и истечение сессии.
2. Отдельно отправь две одновременные регистрации одного email. Должен появиться один пользователь, второй запрос получает обработанный конфликт.
3. Сквозным тестом браузера пройди регистрацию, вход, обновление страницы и выход. Добавь неверный пароль и прямое открытие защищённого маршрута.
4. Запусти lint, проверку типов, тесты и сборку в проекте продукта. Запиши команды и результаты в описание изменения.

Для frontend используй уже принятые в продукте инструменты тестирования. Если их ещё нет, сначала заверши ручной сценарий и отдельно выбери тестовый набор; не устанавливай все возможные библиотеки ради урока. Ниже поведение, которое должны проверять тесты, независимо от выбранного инструмента.

| Уровень | Сценарии | Что проверять |
| --- | --- | --- |
| HTTP-клиент | 200 JSON, 204 без тела, 401 JSON, 500 с HTML, network rejection и AbortSignal | Не читается JSON у 204; HTTP status сохраняется; отмена не превращается в 401 |
| Модель сессии | Корректный user, 401, 500, неверный role/UUID | Только 401 превращается в null; некорректный DTO отклонён |
| Формы | Валидация, несовпадение паролей, 409/422, pending и повтор | Нет POST при неверных полях; отправлены только поля контракта; ошибка доступна пользователю |
| Страницы и кеш | Начальная загрузка, refetch с устаревшим user, фоновой /me у формы | Приватный user скрыт при проверке/ошибке; успешный фоновый запрос не сбрасывает ввод |
| Выход и гонки | Медленный /me в момент logout, 204, ошибка logout | Старый ответ не возвращает user после очистки; при ошибке выход не объявлен успешным |
| E2E с тестовым API и БД | Регистрация → вход → reload → logout → прямой /workspace | Реальная cookie работает; после выхода доступ закрыт сервером |

Моки подходят для ошибок формы и HTTP-клиента; проверку cookie и настоящего входа хотя бы один раз выполни с реальными web/API и тестовой PostgreSQL. У каждого теста должны быть свежие QueryClient и изолированные данные. Не сохраняй реальный пароль в fixtures, trace или видео.

Из phychology.flow_front выполни существующие pnpm lint и pnpm build. Запусти pnpm typecheck, если такой script настроен; в Vite-шаблоне build часто уже включает tsc. Команду тестов возьми из package.json продукта. Если script отсутствует или проверка не запускалась, явно укажи это в отчёте, не отмечай её пройденной.

### Если что-то не работает

| Симптом | Что проверить |
| --- | --- |
| Вход успешен, но /me получает 401 | Сохранилась ли cookie, совпадают ли host и Path, проходит ли /api через прокси |
| В localhost cookie не появилась | Нет ли Secure=true при обычном HTTP |
| После выхода интерфейс всё ещё показывает имя | Отозвана ли сессия, отменены ли запросы и очищен ли кеш |
| Повторный email вызывает 500 | Обработан ли конфликт ограничения UNIQUE |
| Выход падает при чтении ответа | Не пытается ли HTTP-клиент разобрать JSON у 204 |
| Сервер недоступен, а показывается «Неверный пароль» | Разделены ли сетевой сбой, 500 и 401 |
| POST из React получает 403, а ручной запрос работал | Совпадает ли адрес web с APP_ORIGIN, нет ли смены порта или host; Origin браузер выставляет сам |
| HTML вместо JSON в auth-запросе | Правилен ли относительный /api путь и Vite proxy; не ответил ли SPA fallback вместо API |
| Invalid hook call / No QueryClient set / useNavigate вне Router | Нет ли второго React, есть ли нужные providers над компонентом |
| При возврате на вкладку стирается ввод | Не размонтирует ли AuthPage форму при каждом фоновом isFetching |
| После login снова открывается /auth | Был ли Set-Cookie принят браузером и отправлен на последующий /me |

### Критерии готовности

- Психолог самостоятельно регистрируется, входит, обновляет страницу и выходит.
- Сервер защищает рабочие операции, проверяет срок сессии и отзывает доступ при выходе.
- В формах обработаны поля, отправка, конфликт email, неверные данные и сетевой сбой.
- Вход клиента не требуется. Рабочий экран пока содержит заглушку Т‑0.
- Ручной сценарий пройден, интеграционные и сквозной тесты проходят на вымышленных данных.

### Документация для выполнения

- Cookie и очистка cookie; используй res.cookie/res.clearCookie, не подключай express-session к собственной таблице сессий. [Express API](https://expressjs.com/en/5x/api.html)
- Асинхронные ошибки и общий обработчик. [Express Error Handling](https://expressjs.com/en/guide/error-handling/)
- Команды создания и применения миграций. [node-pg-migrate CLI](https://salsita.github.io/node-pg-migrate/cli)
- SQL-параметры вместо конкатенации input. [node-postgres Queries](https://node-postgres.com/features/queries)
- Схемы strictObject и safeParse. [Zod](https://zod.dev/api)
- Хеширование и verify. [node-argon2](https://github.com/ranisalt/node-argon2)
- Требования к паролю без MFA. [OWASP Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- Серверный пользователь и ключи запросов. [Query Keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys)
- Обновление серверных данных после операций. [Invalidations from Mutations](https://tanstack.com/query/latest/docs/framework/react/guides/invalidations-from-mutations)
- Подключение маршрутов declarative mode; для примеров React Router 7. [React Router 7 Routing](https://reactrouter.com/7.18.7/start/declarative/routing)
- Инициализация и отправка формы. [React Hook Form useForm](https://react-hook-form.com/docs/useform)
- Связь Zod со схемой формы. [React Hook Form Resolvers](https://github.com/react-hook-form/resolvers)
- Ошибки полей после ответа сервера. [React Hook Form setError](https://react-hook-form.com/docs/useform/seterror)
- Cookie, response.ok и отмена fetch. [MDN Using Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- Передача AbortSignal в queryFn. [TanStack Query Cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)

В этом уроке выбран учебный вариант регистрации с отдельным входом и сессией на 24 часа. Для следующего допуска с ментором уточни подтверждение почты, восстановление доступа и окончательные сроки сессий.
