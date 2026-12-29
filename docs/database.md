# Таланар. База данных

Справочник по базе проекта: локальный Postgres в Docker, схема Prisma, миграции, работа backend с базой и деплой на Vercel + Neon.

Общий контракт API — в [contracts.md](contracts.md).

---

## Содержание

1. [Обзор](#1-обзор)
2. [Локальная база в Docker](#2-локальная-база-в-docker)
3. [Схема данных](#3-схема-данных)
4. [Миграции](#4-миграции)
5. [Prisma 7 в проекте](#5-prisma-7-в-проекте)
6. [Код backend](#6-код-backend)
7. [Сборка и прод: Vercel и Neon](#7-сборка-и-прод-vercel-и-neon)
8. [Проверка](#8-проверка)
9. [Шпаргалка](#9-шпаргалка)

---

## 1. Обзор

Пользователи и сессии хранятся в PostgreSQL. Локально база работает в Docker, на проде — Neon (Vercel Marketplace). Код один и тот же: строка подключения приходит из переменной окружения `DATABASE_URL`.

| Файл                                        | Роль                                                 |
| ------------------------------------------- | ---------------------------------------------------- |
| `compose.yaml`                              | локальный Postgres в Docker                          |
| `apps/backend/.env`                         | локальная строка подключения (не в git)              |
| `apps/backend/.env.example`                 | шаблон переменных окружения                          |
| `apps/backend/prisma/schema.prisma`         | модели, связи, индексы                               |
| `apps/backend/prisma/migrations/`           | SQL-миграции (в git)                                 |
| `apps/backend/prisma7.config.ts`            | конфиг Prisma CLI, прямой URL для миграций           |
| `apps/backend/src/prisma/prisma.service.ts` | `PrismaClient` с драйвером `pg`                      |
| `apps/backend/src/prisma/prisma.module.ts`  | глобальный модуль для DI                             |
| `apps/backend/src/auth/auth.service.ts`     | пользователи: upsert демо, register, login, findById |
| `apps/backend/src/auth/session.service.ts`  | сессии: create, find, delete                         |
| `apps/backend/src/testing/fakePrisma.ts`    | фейк Prisma для тестов без базы                      |
| `vercel.json`                               | сборка backend с `prisma:deploy`                     |

---

## 2. Локальная база в Docker

### 2.1. `compose.yaml`

```yaml
services:
  db:
    image: postgres:17-alpine
    container_name: talanar-db
    restart: unless-stopped
    environment:
      POSTGRES_USER: talanar
      POSTGRES_PASSWORD: talanar
      POSTGRES_DB: talanar
    ports:
      - "5432:5432"
    volumes:
      - talanar-db-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U talanar -d talanar"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  talanar-db-data:
```

- Контейнер `talanar-db`: Postgres 17 на Alpine.
- Данные лежат в volume `talanar-db-data`, а не в контейнере. `docker compose down` данные не удаляет, `docker compose down -v` — удаляет всё.
- Пароль `talanar` только для локальной разработки. На проде строка подключения приходит из Neon.
- Подключение: `localhost:5432`, база `talanar`, пользователь `talanar`.

### 2.2. Команды Docker

Из корня проекта:

```bash
docker compose up -d        # создать и запустить контейнер в фоне
docker compose ps           # статус: Up ... (healthy)
docker compose logs db      # логи Postgres
docker compose stop db      # остановить
docker compose start db     # запустить снова
docker compose down         # остановить и удалить контейнер (данные в volume остаются)
docker compose down -v      # удалить контейнер и volume — ВСЕ ДАННЫЕ ПРОПАДУТ
docker exec talanar-db psql -U talanar -d talanar   # подключиться к базе
```

После `down -v` нужно снова применить миграции: `npm run prisma:migrate -w @talanar/backend`.

### 2.3. Переменные окружения

`apps/backend/.env` (не коммитится):

```
DATABASE_URL="postgresql://talanar:talanar@localhost:5432/talanar?schema=public"
```

`apps/backend/.env.example` (коммитится):

```
# Локально: база в Docker (pooled и unpooled не нужны)
DATABASE_URL="postgresql://talanar:talanar@localhost:5432/talanar?schema=public"

# На Vercel эти две переменные добавляет интеграция Neon:
# DATABASE_URL           — pooled, для приложения
# DATABASE_URL_UNPOOLED  — direct, для prisma migrate deploy
```

| Переменная              | Где есть                   | Значение                                                                               |
| ----------------------- | -------------------------- | -------------------------------------------------------------------------------------- |
| `DATABASE_URL`          | локально `.env`, на Vercel | локально: Docker; на Vercel: pooled-строка с `-pooler`                                 |
| `DATABASE_URL_UNPOOLED` | только на Vercel           | direct-строка, её читает `prisma7.config.ts` для миграций                              |
| `CORS_ORIGIN`           | необязательно              | локально по умолчанию `http://localhost:5173,http://127.0.0.1:5173`; на проде не нужен |

Правила: `.env` в `.gitignore` (корневом и в `apps/backend/.gitignore`); секреты только в переменных окружения.

---

## 3. Схема данных

Схема — `apps/backend/prisma/schema.prisma`. Из неё получаются миграции (`prisma migrate`) и типизированный клиент (`prisma generate` в `src/generated/prisma`).

Текущая схема:

```prisma
generator client {
  provider            = "prisma-client"
  output              = "../src/generated/prisma"
  moduleFormat        = "esm"
  importFileExtension = "js"
}

datasource db {
  provider = "postgresql"
}

enum SessionFormat {
  oneShot  @map("one_shot")
  campaign @map("campaign")

  @@map("session_format")
}

model User {
  id           String        @id @default(uuid()) @db.Uuid
  login        String        @unique
  passwordHash String        @map("password_hash")
  email        String        @unique @map("email")
  createdAt    DateTime      @default(now()) @map("created_at")
  authSessions   AuthSession[]
  sessions       Session[]
  sessionPlayers SessionPlayer[]

  @@map("users")
}

model AuthSession {
  idHash    String   @id @map("id_hash")
  userId    String   @map("user_id") @db.Uuid
  expiresAt DateTime @map("expires_at")
  createdAt DateTime @default(now()) @map("created_at")
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("sessions")
}

model Session {
  id              String        @id @default(uuid()) @db.Uuid
  masterId        String        @map("master_id") @db.Uuid
  format          SessionFormat
  title           String
  description     String        @default("")
  maxPlayers      Int           @map("max_players")
  plannedSessions Int?          @map("planned_sessions")
  startDate       DateTime      @map("start_date") @db.Date
  endDate         DateTime?     @map("end_date") @db.Date
  createdAt       DateTime      @default(now()) @map("created_at")
  updatedAt       DateTime      @updatedAt @map("updated_at")
  master          User          @relation(fields: [masterId], references: [id], onDelete: Cascade)
  players         SessionPlayer[]

  @@index([masterId])
  @@map("game_sessions")
}

model SessionPlayer {
  id        String   @id @default(uuid()) @db.Uuid
  sessionId String   @map("session_id") @db.Uuid
  userId    String   @map("user_id") @db.Uuid
  joinedAt  DateTime @default(now()) @map("joined_at")
  session   Session  @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([sessionId, userId])
  @@index([userId])
  @@map("session_players")
}
```

В `datasource db` нет `url`: в Prisma 7 строка подключения задаётся в `prisma7.config.ts`.

### 3.1. Таблица `users` (модель `User`)

| Поле           | Тип             | Атрибуты                             | Смысл                                               |
| -------------- | --------------- | ------------------------------------ | --------------------------------------------------- |
| `id`           | `String`        | `@id @default(uuid()) @db.Uuid`      | первичный ключ, UUID подставляет Prisma             |
| `login`        | `String`        | `@unique`                            | уникальный логин, уникальность проверяет база       |
| `passwordHash` | `String`        | `@map("password_hash")`              | scrypt-хеш пароля (`salt:hash`), не открытый пароль |
| `email`        | `String`        | `@unique @map("email")`              | уникальная почта, хранится в нижнем регистре        |
| `createdAt`    | `DateTime`      | `@default(now()) @map("created_at")` | время создания, ставит база                         |
| `authSessions` | `AuthSession[]` | —                                    | виртуальное поле связи, в таблице его нет           |
| `sessions`     | `Session[]`     | —                                    | игровые сессии мастера                              |

### 3.2. Таблица `sessions` (модель `AuthSession`)

| Поле        | Тип        | Атрибуты                             | Смысл                                            |
| ----------- | ---------- | ------------------------------------ | ------------------------------------------------ |
| `idHash`    | `String`   | `@id @map("id_hash")`                | первичный ключ — SHA-256 от ID сессии, не сам ID |
| `userId`    | `String`   | `@map("user_id") @db.Uuid`           | ссылка на `users.id`                             |
| `expiresAt` | `DateTime` | `@map("expires_at")`                 | когда сессия истекает (без default, считает код) |
| `createdAt` | `DateTime` | `@default(now()) @map("created_at")` | когда создана                                    |
| `user`      | `User`     | `@relation(...)`                     | связь с пользователем                            |

### 3.3. Таблица `game_sessions` (модель `Session`)

| Поле              | Тип             | Атрибуты                             | Смысл                                            |
| ----------------- | --------------- | ------------------------------------ | ------------------------------------------------ |
| `id`              | `String`        | `@id @default(uuid()) @db.Uuid`      | первичный ключ игровой сессии                    |
| `masterId`        | `String`        | `@map("master_id") @db.Uuid`         | ссылка на `users.id` — мастер-владелец           |
| `format`          | `SessionFormat` | —                                    | формат игры: `oneShot` или `campaign`            |
| `title`           | `String`        | —                                    | название сессии                                  |
| `description`     | `String`        | `@default("")`                       | описание, может быть пустым                      |
| `maxPlayers`      | `Int`           | `@map("max_players")`                | допустимое число игроков                         |
| `plannedSessions` | `Int?`          | `@map("planned_sessions")`           | число встреч для сценария, для one-shot — `null` |
| `startDate`       | `DateTime`      | `@map("start_date") @db.Date`        | дата начала игры, обязательна                    |
| `endDate`         | `DateTime?`     | `@map("end_date") @db.Date`          | дата окончания игры, необязательна               |
| `createdAt`       | `DateTime`      | `@default(now()) @map("created_at")` | когда создана                                    |
| `updatedAt`       | `DateTime`      | `@updatedAt @map("updated_at")`      | когда изменена, ставит Prisma                    |
| `master`          | `User`          | `@relation(...)`                     | связь с мастером                                 |

- Формат хранится enum-типом `session_format`: новый формат добавляется значением в `SessionFormat` без изменения колонки.
- Игроки хранятся в таблице `session_players` (модель `SessionPlayer`): связь многие-ко-многим между `users` и `game_sessions`. Уникальный индекс `(session_id, user_id)` не даёт добавить игрока дважды, внешние ключи удаляют участников вместе с сессией или пользователем. Сервис дополнительно проверяет лимит `maxPlayers` и не даёт добавить мастера как игрока.
- В ответе API у `Session` есть `players: [{ userId, login, joinedAt }]`; email и другие данные пользователей не отдаются.
- Старая модель авторизации переименована в `AuthSession` и по-прежнему хранится в таблице `sessions` (`@@map`), поэтому данные и внешние ключи не менялись.

### 3.4. Ключевые решения

- **Секреты только хешами.** Пароль — `scrypt` с солью, проверка через `timingSafeEqual`. В базе хранится SHA-256 от ID сессии; сам ID (случайные 32 байта в `base64url`) только в cookie клиента.
- **`@map` / `@@map`.** В TypeScript camelCase (`passwordHash`), в Postgres snake_case (`password_hash`); модели `User`/`AuthSession`/`Session`, таблицы `users`/`sessions`/`game_sessions`.
- **UUID.** `User.id` — `uuid` (`@db.Uuid`); `AuthSession.userId` и `Session.masterId` того же типа, иначе внешний ключ не создать. `AuthSession.idHash` — `text`, потому что это SHA-256, а не UUID.
- **Уникальность.** `login` и `email` — `@unique`: база не даст дубль. Код ловит `P2002` и отвечает `409` с кодом `LOGIN_ALREADY_EXISTS` или `EMAIL_ALREADY_EXISTS`.
- **Связь и каскад.** Один `User` — много `AuthSession` и много игровых `Session` (`masterId`). `onDelete: Cascade`: удалили пользователя — база удалила и сессии авторизации, и игровые сессии. `@@index([userId])` и `@@index([masterId])` ускоряют поиск и каскадное удаление.
- **`@default(uuid())`** подставляет Prisma, а не база: в SQL у `id` нет `DEFAULT`. `@default(now())` — время на стороне базы (`DEFAULT CURRENT_TIMESTAMP`).

---

## 4. Миграции

Миграция — папка с `migration.sql`, который переводит базу из одной версии схемы в другую. Папки миграций и `migration_lock.toml` коммитятся: это история изменений схемы.

### 4.1. История миграций

| Миграция                            | Что делает                                                                                              |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `20261223113631_init`               | таблицы `users`, `sessions`, индексы, внешний ключ с `ON DELETE CASCADE`                                |
| `20261224144600_add_user_email`     | добавляет необязательную колонку `email`, уникальный индекс и почту демо-мастеру (`master@example.com`) |
| `20261226185426_require_user_email` | делает `email` обязательной (`NOT NULL`)                                                                |
| `20261228205301_add_game_sessions`  | enum `session_format` и таблица `game_sessions` для игровых сессий                                      |
| `20261228213707_add_session_dates`  | колонки `start_date` (обязательная, с backfill) и `end_date` в `game_sessions`                          |
| `20261229112711_add_session_players` | таблица `session_players`, уникальный индекс `(session_id, user_id)` и внешние ключи с каскадом |

Поле `email` добавляли по схеме **expand → migrate → contract**: сначала необязательная колонка и backfill, потом отдельной миграцией — `NOT NULL`. Так миграция не падает на существующих строках и не выдумывает данные. Это стандартный приём для изменения схемы на живой базе.

### 4.2. Скрипты

| Скрипт            | Команда                 | Когда использовать                                           |
| ----------------- | ----------------------- | ------------------------------------------------------------ |
| `prisma:generate` | `prisma generate`       | пересоздать клиент после правки схемы                        |
| `prisma:migrate`  | `prisma migrate dev`    | локальная разработка: создать и применить миграцию           |
| `prisma:deploy`   | `prisma migrate deploy` | прод и сборка: применить готовые миграции без создания новых |
| `prisma:studio`   | `prisma studio`         | веб-интерфейс для просмотра данных                           |

В `apps/backend/package.json`:

```json
"build": "prisma generate && nest build && node ./scripts/writeDistPackage.mjs",
"prisma:generate": "prisma generate",
"prisma:migrate": "prisma migrate dev",
"prisma:deploy": "prisma migrate deploy",
"prisma:studio": "prisma studio"
```

`migrate dev` — только локально. `migrate deploy` — для прода и сборки: не меняет схему сам, применяет то, что лежит в `migrations`, уже применённые миграции пропускает.

### 4.3. Как изменить схему

1. Поправить `apps/backend/prisma/schema.prisma`.
2. Создать миграцию:

```bash
npm run prisma:migrate -w @talanar/backend -- --name <короткое_имя>
```

Для несовместимых изменений (новые обязательные колонки, backfill) — сначала только файл, без применения:

```bash
npm run prisma:migrate -w @talanar/backend -- --name <имя> --create-only
```

Затем дописать backfill в `migration.sql` и применить: `npm run prisma:migrate -w @talanar/backend`. 3. Прочитать SQL в новой папке `prisma/migrations/.../migration.sql`. Особенно если Prisma предлагает `DROP` или `ALTER ... NOT NULL`. 4. Проверить: `npm run lint && npm run typecheck -w @talanar/backend && npm test -w @talanar/backend`. 5. Закоммитить и `schema.prisma`, и новую папку миграции. 6. Задеплоить: на Vercel `prisma migrate deploy` применит миграцию к базе окружения при сборке.

Правила:

- Миграции не редактируют после того, как они попали в `develop` или на прод. Ошибся в новой, ещё нигде не применённой — удали её папку, поправь схему и создай заново. Уже применена — создавай следующую.
- `prisma db push` — только для черновика, не для проекта с историей миграций.
- Переименование поля Prisma видит как удаление и создание (данные потеряются). Правильно: добавить новое поле, перенести данные, удалить старое (или поменять только имя в коде через `@map`).

---

## 5. Prisma 7 в проекте

### 5.1. Пакеты

Версия Prisma закреплена: **7.10.1** (не ставь `prisma@latest` без проверки). В `apps/backend/package.json`:

```json
"dependencies": {
  "@prisma/adapter-pg": "^7.10.1",
  "@prisma/client": "^7.10.1",
  "dotenv": "^18.0.10",
  "pg": "^8.23.1"
},
"devDependencies": {
  "prisma": "^7.10.1"
}
```

| Пакет                | Роль                                                |
| -------------------- | --------------------------------------------------- |
| `prisma` (dev)       | CLI: `generate`, `migrate`, `studio`                |
| `@prisma/client`     | рантайм Prisma Client                               |
| `@prisma/adapter-pg` | драйвер-адаптер `PrismaPg`, связывает Prisma с `pg` |
| `pg`                 | клиент Postgres для Node.js                         |
| `dotenv`             | читает `.env` в `process.env`                       |

В Prisma 7 клиент подключается через драйвер-адаптер (`PrismaPg`); соединение открывает `pg` под управлением адаптера.

### 5.2. Генератор клиента

```prisma
generator client {
  provider            = "prisma-client"
  output              = "../src/generated/prisma"
  moduleFormat        = "esm"
  importFileExtension = "js"
}
```

- `provider = "prisma-client"` — генератор Prisma 7.
- Клиент пишется в `apps/backend/src/generated/prisma` в формате ESM, импорты с `.js` (проект на `nodenext`).
- Сгенерированные файлы не коммитятся: `.gitignore` (`apps/backend/src/generated/`), `apps/backend/.gitignore` (`/src/generated/prisma`), `.prettierignore`, `.oxlintrc.json` (`**/src/generated/**`).
- Импорт в коде: `import { PrismaClient } from "../generated/prisma/client.js";`.

### 5.3. Конфиг `prisma7.config.ts`

```ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL_UNPOOLED ?? env("DATABASE_URL"),
  },
});
```

- Prisma 7 не читает `.env` сама, поэтому первая строка — `import "dotenv/config"`.
- `datasource.url` — строка подключения для CLI: на Vercel задана `DATABASE_URL_UNPOOLED` (direct, для миграций), локально её нет и срабатывает `env("DATABASE_URL")` — база в Docker.
- `env()` падает, если переменной нет, поэтому она справа в `??` и вычисляется только когда слева `undefined`.

Файл исключён из `apps/backend/tsconfig.json`:

```json
"include": ["src"],
"exclude": ["node_modules", "dist", "prisma7.config.ts"]
```

`tsconfig.json` собирает backend из `rootDir: "./src"`, а конфиг лежит в корне пакета. Без исключения `tsc` падает с `TS6059: prisma7.config.ts is not under rootDir`. Prisma CLI читает конфиг сама.

### 5.4. `PrismaService` и `PrismaModule`

`apps/backend/src/prisma/prisma.service.ts`:

```ts
import "dotenv/config";

import { Injectable } from "@nestjs/common";
import type { OnModuleDestroy, OnModuleInit } from "@nestjs/common";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client.js";

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    super({
      adapter: new PrismaPg({
        connectionString: process.env.DATABASE_URL,
      }),
    });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
```

- Сервис сам является клиентом, поэтому в сервисах доступно `this.prisma.user.findUnique(...)`.
- `DATABASE_URL` — pooled-строка (на проде с `-pooler`).
- `onModuleInit` / `onModuleDestroy` — `$connect()` / `$disconnect()` при старте и остановке.
- Если база недоступна, запросы возвращают `500`, но процесс не падает: пул `pg` восстанавливается, когда база вернулась.

`apps/backend/src/prisma/prisma.module.ts`:

```ts
import { Global, Module } from "@nestjs/common";

import { PrismaService } from "./prisma.service.js";

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

`@Global()` — `PrismaService` доступен во всех модулях. `AppModule` подключает `PrismaModule` один раз в `imports`.

`import "dotenv/config"` стоит в трёх местах, потому что Prisma 7 не читает `.env` сама:

| Файл                           | Зачем                                      |
| ------------------------------ | ------------------------------------------ |
| `src/main.ts`                  | точка входа приложения, первая строка      |
| `src/prisma/prisma.service.ts` | сервис может использоваться без `main.ts`  |
| `prisma7.config.ts`            | Prisma CLI (`migrate`, `deploy`, `studio`) |

В `.oxlintrc.json` импорт без присваивания разрешён правилом: `"import/no-unassigned-import": ["warn", { "allow": ["**/*.css", "dotenv/config"] }]`.

---

## 6. Код backend

Путь запроса:

```
HTTP → Controller (auth.controller.ts)
     → Guard (sessionAuth.guard.ts)
     → Service (auth.service.ts, session.service.ts)
     → PrismaService → Postgres
```

### 6.1. `AuthService`

Файл `apps/backend/src/auth/auth.service.ts`.

- **Демо-пользователь при старте** через `upsert`: логин `master`, почта `master@example.com`, пароль `talanar123` (константы в `auth.constants.ts`). `update: {}` — существующую запись не трогаем, дубль не создаётся.

```ts
await this.prisma.user.upsert({
  where: { login: normalizeLogin(DEMO_USER_LOGIN) },
  update: {},
  create: {
    login: normalizeLogin(DEMO_USER_LOGIN),
    email: DEMO_USER_EMAIL,
    passwordHash: hashPassword(DEMO_USER_PASSWORD),
  },
});
```

- **Регистрация:** нормализует `login` и `email` (`trim().toLowerCase()`), создаёт запись, ловит `Prisma.PrismaClientKnownRequestError` с кодом `P2002`. Чтобы понять, что именно занято, `findConflictField` проверяет `findUnique` по логину, потом по почте. Ответ — `409` с кодом `AUTH_ERROR_CODES.loginAlreadyExists` или `AUTH_ERROR_CODES.emailAlreadyExists`. Проверка «есть ли такой» отдельным запросом не делается: её заменило ограничение базы, поэтому нет гонки.
- **Вход:** `findUnique({ where: { login } })` + `verifyPassword`; при ошибке — один и тот же `401 INVALID_CREDENTIALS`.
- **`findById`** для guard: `findUnique({ where: { id: userId } })`, возвращает `null`, если нет.
- **`toAuthUser`** собирает `AuthUser` (`id`, `login`, `email`, `createdAt: ISO-строка`) и не отдаёт `passwordHash`.

### 6.2. `SessionService`

Файл `apps/backend/src/auth/session.service.ts`:

- **Создание:** `randomBytes(32).toString("base64url")` — ID уходит в cookie; в базу пишется `hashSessionId(sessionId)` (SHA-256), `userId`, `expiresAt` (сейчас + 7 дней).
- **Поиск:** `findUnique({ where: { idHash } })`. Если `expiresAt` в прошлом — `deleteMany` и `null`. Просроченные сессии удаляются по мере обращений.
- **Удаление:** `deleteMany({ where: { idHash } })` — не падает, если записи уже нет.

### 6.3. Guard и контроллер

- Guard `SessionAuthGuard` асинхронный: читает cookie `talanar_sid`, ищет сессию, потом пользователя. Нет сессии, истекла или пользователь удалён — `401`. При успехе кладёт пользователя в `request.user`.
- `AuthController`: все методы `async`. `startSession` удаляет предыдущую сессию из cookie, создаёт новую и ставит cookie: `httpOnly`, `sameSite: "lax"`, `secure` только при `NODE_ENV=production`, `path: "/"`, `maxAge` 7 дней. У пользователя одна активная сессия в браузере.

### 6.4. Тесты без базы

`apps/backend/src/testing/fakePrisma.ts` повторяет методы, которые использует код: `user.findUnique/create/upsert`, `authSession.create/findUnique/deleteMany`, `session.create/findMany/findFirst/update/delete` и `sessionPlayer.create`. Хранит данные в `Map`; на дубль логина, почты или игрока в сессии бросает настоящую `Prisma.PrismaClientKnownRequestError` с кодом `P2002`. В тестах: `createFakePrisma() as unknown as PrismaService`. Если код начнёт использовать новый метод Prisma, фейк нужно дополнить.

Проверка владельца сущности вынесена в `common/ownership.ts` (`requireOwnedResource`): чужая и несуществующая запись дают одинаковую ошибку `404`. Тесты помощника — `common/ownership.spec.ts`; тесты сервиса сессий проверяют, что чужой мастер не может прочитать или изменить сессию.

Тесты: `auth.service.spec.ts`, `session.service.spec.ts`, `auth.controller.spec.ts`, `auth.validation.spec.ts`, `sessions/sessions.service.spec.ts`, `sessions/sessions.validation.spec.ts`, `common/ownership.spec.ts`.

---

## 7. Сборка и прод: Vercel и Neon

### 7.1. Две строки подключения

У Neon два адреса к одной базе:

| Переменная              | Тип                            | Кто использует                       | Зачем                                                          |
| ----------------------- | ------------------------------ | ------------------------------------ | -------------------------------------------------------------- |
| `DATABASE_URL`          | pooled, в хосте есть `-pooler` | приложение (`PrismaService`)         | пул соединений: у serverless-функций много коротких соединений |
| `DATABASE_URL_UNPOOLED` | direct, без `-pooler`          | Prisma CLI (`prisma migrate deploy`) | прямое соединение для миграций, пул для них не подходит        |

### 7.2. Подключение Neon

1. Vercel Dashboard → проект → **Storage** → **Create Database** → **Neon**.
2. План **Free**, регион **Frankfurt (`fra1`)**, как у функций проекта.
3. Environments: **Production** и **Preview** (локально Docker).
4. **Connect** — Vercel сам добавит `DATABASE_URL` и `DATABASE_URL_UNPOOLED`.

Проверка: Project → **Settings → Environment Variables**. `DATABASE_URL` — с `-pooler` в хосте, `DATABASE_URL_UNPOOLED` — без.

Каждый preview-деплой получает отдельную ветку Neon с пустой схемой, поэтому миграции применяются при сборке.

### 7.3. `vercel.json`

Backend-сервис:

```json
"backend": {
  "root": "apps/backend",
  "framework": "nestjs",
  "buildCommand": "npm run build -w @talanar/contracts && npm run prisma:deploy && npm run build",
  "outputDirectory": "dist"
}
```

- На сборке есть `DATABASE_URL_UNPOOLED`, поэтому `prisma migrate deploy` применяет миграции к базе нужного окружения (прод или ветка preview). Повторный запуск безопасен.
- `npm run build` делает `prisma generate`, `nest build` и кладёт `dist/package.json` с `{"type": "module"}` (`scripts/writeDistPackage.mjs`). Без своего `package.json` Node считает `dist/*.js` CommonJS и падает на `import`.
- Rewrites: `/api/(.*)` → backend, остальное → frontend. Фронтенд и API на одном домене, поэтому CORS на проде не нужен, cookie работает как same-origin.

### 7.4. Деплой

1. Закоммитить и запушить в `develop`.
2. Vercel → Deployments: в логах backend должны быть `prisma migrate deploy` → `prisma generate` → `nest build`.
3. После зелёного preview — релиз из `production` (`npm run release`) и деплой прода.

Если сборка падает на `prisma migrate deploy` с ошибкой подключения — проверить, что `DATABASE_URL_UNPOOLED` задана в нужном окружении и интеграция подключена до сборки.

---

## 8. Проверка

### 8.1. Локальная проверка API

Backend запущен (`npm run dev`), база поднята. Cookie храним в `/tmp/talanar-cookies.txt`.

```bash
# 1. Регистрация — 201, Set-Cookie и пользователь с email
curl -s -i -c /tmp/talanar-cookies.txt -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"login":"db_check","email":"db_check@example.com","password":"secret123"}'

# 2. Текущий пользователь — 200
curl -s -i -b /tmp/talanar-cookies.txt http://localhost:3000/api/auth/me

# 3. Повторная регистрация — 409 LOGIN_ALREADY_EXISTS или EMAIL_ALREADY_EXISTS
curl -s -i -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"login":"db_check","email":"db_check@example.com","password":"secret123"}'

# 4. Неверный пароль — 401
curl -s -i -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"db_check","password":"wrong"}'

# 5. Запрос без cookie — 401
curl -s -i http://localhost:3000/api/auth/me

# 6. Выход — 204 и очищенная cookie
curl -s -i -b /tmp/talanar-cookies.txt -c /tmp/talanar-cookies.txt \
  -X POST http://localhost:3000/api/auth/logout

# 7. После выхода /me — снова 401
curl -s -i -b /tmp/talanar-cookies.txt http://localhost:3000/api/auth/me
```

Проверка базы:

```bash
docker exec talanar-db psql -U talanar -d talanar -c '\dt'
docker exec talanar-db psql -U talanar -d talanar -c '\d users'
docker exec talanar-db psql -U talanar -d talanar -c '\d sessions'
docker exec talanar-db psql -U talanar -d talanar -c 'select login, email from users;'
docker exec talanar-db psql -U talanar -d talanar -c 'select count(*) from sessions;'
```

Ожидаем: таблицы `users`, `sessions`, `game_sessions`, `_prisma_migrations`; у `users` — уникальные индексы по `login` и `email`, `email NOT NULL`; у `sessions` — первичный ключ по `id_hash`, индекс по `user_id`, внешний ключ `sessions_user_id_fkey` с `ON DELETE CASCADE`; у `game_sessions` — внешний ключ на `users.id` с `ON DELETE CASCADE`.

В браузере (`npm run dev`, `http://127.0.0.1:5173`): войти как `master` / `talanar123`, обновить страницу — пользователь остался. Перезапустить backend (`Ctrl+C`, снова `npm run dev`) и обновить — сессия жива. Перезапустить контейнер (`docker compose stop db && docker compose start db`) — данные на месте.

Уборка тестового пользователя (сессии уйдут по каскаду):

```bash
docker exec talanar-db psql -U talanar -d talanar -c "delete from users where login = 'db_check';"
```

### 8.2. Проверка прода

```bash
curl -s https://<домен>/api/health

curl -s -i -c /tmp/prod-cookies.txt -X POST https://<домен>/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"master","password":"talanar123"}'

curl -s -i -b /tmp/prod-cookies.txt https://<домен>/api/auth/me
curl -s -i -b /tmp/prod-cookies.txt -X POST https://<домен>/api/auth/logout
```

Neon Dashboard → Tables: таблицы `users`, `sessions`, `game_sessions`, `_prisma_migrations` на месте, в `users` есть `master`.

---

## 9. Шпаргалка

### 9.1. Команды

| Задача                          | Команда                                                                    |
| ------------------------------- | -------------------------------------------------------------------------- |
| Запустить базу                  | `docker compose up -d`                                                     |
| Статус базы                     | `docker compose ps`                                                        |
| Подключиться к базе             | `docker exec talanar-db psql -U talanar -d talanar`                        |
| Список таблиц                   | `docker exec talanar-db psql -U talanar -d talanar -c '\dt'`               |
| Создать миграцию локально       | `npm run prisma:migrate -w @talanar/backend -- --name <имя>`               |
| Создать миграцию без применения | `npm run prisma:migrate -w @talanar/backend -- --name <имя> --create-only` |
| Применить миграции              | `npm run prisma:deploy -w @talanar/backend`                                |
| Пересоздать клиент              | `npm run prisma:generate -w @talanar/backend`                              |
| Открыть данные в браузере       | `npm run prisma:studio -w @talanar/backend`                                |
| Запустить оба приложения        | `npm run dev`                                                              |
| Проверки                        | `npm run lint && npm run typecheck && npm test`                            |
| Сборка                          | `npm run build`                                                            |

### 9.2. Чек-лист «поднять базу с нуля»

1. `docker compose up -d` — контейнер `healthy`.
2. Скопировать `apps/backend/.env.example` в `apps/backend/.env`, проверить `DATABASE_URL`.
3. `npm run prisma:migrate -w @talanar/backend` — применить миграции.
4. `npm run dev` — backend и frontend запустились.
5. Войти как `master` / `talanar123` или зарегистрироваться с логином, почтой и паролем.

### 9.3. Что уже защищено в проекте

- Пароль — `scrypt`-хеш с солью (`salt:hash`), сравнение через `timingSafeEqual`.
- В базе — SHA-256 от ID сессии, не сам ID.
- Cookie: `httpOnly`, `sameSite: lax`, `secure` на проде, срок 7 дней.
- `onDelete: Cascade` у сессий, `@@index([userId])`.
- Уникальность `login` и `email` проверяет база, код переводит `P2002` в `409`.
- Секреты только в переменных окружения, `.env` не в git.
- Сгенерированный клиент не в git, пересоздаётся `prisma generate`.

### 9.4. Типичные ошибки

| Ошибка                                                       | Причина                                                       | Решение                                                 |
| ------------------------------------------------------------ | ------------------------------------------------------------- | ------------------------------------------------------- |
| `Environment variable not found: DATABASE_URL`               | нет `.env` или нет `import "dotenv/config"`                   | создать `.env` из `.env.example`, проверить импорт      |
| `Can't reach database server at localhost:5432`              | контейнер не запущен                                          | `docker compose up -d`                                  |
| `TS6059: ... is not under rootDir`                           | `prisma7.config.ts` попал в сборку                            | исключить в `tsconfig.json`                             |
| `P1012` про `url` в `datasource`                             | попытка указать `url` в схеме                                 | в Prisma 7 URL задаётся только в `prisma7.config.ts`    |
| `Cannot find module '../generated/prisma/client.js'`         | не запущен `prisma generate`                                  | `npm run prisma:generate -w @talanar/backend`           |
| Nest не может внедрить `PrismaService`                       | сервис импортирован как `import type` или модуль не подключён | value-импорт, `PrismaModule` в `imports`                |
| Модель изменилась, а типы старые                             | не запущен `prisma generate`                                  | `npm run prisma:generate -w @talanar/backend`           |
| `Argument where ... needs at least one unique field`         | `findUnique` с неуникальным полем                             | использовать `findFirst`                                |
| `P2025` в `delete`                                           | запись уже удалена                                            | использовать `deleteMany`, если это нормально           |
| `P2002` не обрабатывается                                    | `create` без `catch`                                          | ловить `PrismaClientKnownRequestError`                  |
| Данные пропали после миграции                                | переименование поля как drop + add                            | новое поле + перенос данных + удаление старого          |
| На проде `Environment variable not found: DATABASE_URL`      | интеграция не подключена к окружению                          | проверить Environments в настройках Neon-интеграции     |
| `prisma migrate deploy` падает на подключении                | CLI пошёл через pooled-строку                                 | проверить `DATABASE_URL_UNPOOLED` и `prisma7.config.ts` |
| `500` на `/api/auth/login` после деплоя                      | миграции не применены к базе окружения                        | проверить логи сборки, запустить `prisma:deploy`        |
| Вход проходит, но сессия пропадает после обновления страницы | cookie с `secure` не сохраняется по HTTP                      | на проде только HTTPS, проверять `https://<домен>`      |

### 9.5. Чек-лист при добавлении модели

- Имя модели в единственном числе, `@@map` на snake_case-множественное; поля camelCase с `@map`.
- Есть `@id`, для UUID — `@db.Uuid`.
- Секреты хранятся хешами, а не открытым текстом.
- Внешние ключи того же типа, что ключ родителя; на них есть `@@index`.
- `onDelete` / `onUpdate` заданы явно; бизнес-уникальность — `@unique` или `@@unique`.
- Время создания — `createdAt @default(now())`.
- Сделана миграция с понятным именем, SQL прочитан.
- `npm run lint && npm run typecheck -w @talanar/backend && npm test -w @talanar/backend` проходят.
- Если тесты без базы используют новый метод Prisma — фейк в `src/testing/fakePrisma.ts` дополнен.
