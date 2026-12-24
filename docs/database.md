# Таланар. Подключение базы данных

Курс-справочник: от пустого проекта до Postgres в облаке.

Здесь собраны все шаги, которые мы прошли: локальная база в Docker, схема и миграции Prisma, перевод backend на базу, проверка и деплой на Vercel с Neon. Каждая глава устроена одинаково: сначала зачем это нужно, потом что делать, потом как проверить.

Курс можно перечитать целиком или открыть нужную главу как инструкцию.

---

## Содержание

0. [Подготовка](#глава-0-подготовка)
1. [Postgres в Docker](#глава-1-postgres-в-docker)
2. [Prisma: схема и миграции](#глава-2-prisma-схема-и-миграции)
3. [Код backend: перевод на базу](#глава-3-код-backend-перевод-на-базу)
4. [Локальная проверка](#глава-4-локальная-проверка)
5. [Прод: Vercel и Neon](#глава-5-прод-vercel-и-neon)
6. [Шпаргалка и чек-листы](#глава-6-шпаргалка-и-чек-листы)

---

# Глава 0. Подготовка

## 0.1. Что мы строим

В проекте два приложения в одном репозитории (npm workspaces):

- `apps/frontend` — React 19, Vite, MobX. Сайт.
- `apps/backend` — NestJS 12, ESM. API: регистрация, вход, сессии.

До курса пользователи и сессии хранились в памяти сервера (в `Map`). Это значит: после перезапуска сервера все пользователи и сессии исчезали. Задача курса — перенести данные в Postgres и настроить так, чтобы одно и то же приложение работало и локально, и на проде.

Главная идея: **бизнес-логика не знает, где лежит база**. Строка подключения приходит из переменной окружения. Локально это Docker, на проде — Neon. Код один и тот же.

## 0.2. Что нужно установить

| Инструмент         | Зачем               | Проверка           |
| ------------------ | ------------------- | ------------------ |
| Node.js 25+        | запуск проекта      | `node -v`          |
| npm 11+            | пакеты и workspaces | `npm -v`           |
| Docker Desktop     | локальный Postgres  | `docker --version` |
| Git Bash (Windows) | команды курса       | `git --version`    |

В курсе проверялось на Windows, Node v25.9.0, npm 11.12.1, Git Bash. Все команды запускаются из корня репозитория, кроме отдельно отмеченных.

## 0.3. Карта курса

| Глава | Что появляется                                        | Результат                      |
| ----- | ----------------------------------------------------- | ------------------------------ |
| 1     | `compose.yaml`                                        | Postgres работает в Docker     |
| 2     | `prisma/schema.prisma`, `prisma7.config.ts`, миграция | таблицы `users`, `sessions`    |
| 3     | `PrismaService`, `AuthService`, `SessionService`      | API читает и пишет в базу      |
| 4     | —                                                     | данные переживают перезапуск   |
| 5     | Neon, переменные Vercel, `vercel.json`                | прод работает на облачной базе |

## 0.4. Философия курса

На каждом шаге мы делаем маленькое изменение и сразу проверяем его. Если проверка не прошла, мы не идём дальше, пока не поймём причину. Так база не превращается в чёрный ящик: ты всегда знаешь, где лежат данные и почему.

---

# Глава 1. Postgres в Docker

## 1.1. Зачем Docker

Postgres — отдельная программа (сервер базы данных). Её можно поставить прямо в систему, но тогда на каждой машине будет своя версия и свои настройки. Docker запускает Postgres в изолированном контейнере с одинаковыми настройками на любой машине.

Важно сразу запомнить два разных понятия:

- **Контейнер** — запущенный процесс Postgres. Его можно остановить и запустить заново.
- **Volume** — постоянное хранилище на диске. Данные лежат в volume, а не в контейнере. Поэтому остановка контейнера данные не удаляет.

## 1.2. Файл `compose.yaml`

В корне проекта лежит `compose.yaml`:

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

Разберём каждую строку:

| Строка                                              | Что делает                                                                       |
| --------------------------------------------------- | -------------------------------------------------------------------------------- |
| `image: postgres:17-alpine`                         | образ Postgres 17 на лёгком Alpine Linux                                         |
| `container_name: talanar-db`                        | имя контейнера, по нему мы обращаемся в `docker exec`                            |
| `restart: unless-stopped`                           | контейнер поднимается вместе с Docker, пока его не остановят вручную             |
| `POSTGRES_USER/PASSWORD/DB`                         | логин, пароль и имя базы при первом запуске                                      |
| `ports: "5432:5432"`                                | порт контейнера доступен на `localhost:5432`                                     |
| `volumes: talanar-db-data:/var/lib/postgresql/data` | данные базы лежат в volume и живут после перезапуска                             |
| `healthcheck`                                       | Docker проверяет `pg_isready` каждые 5 секунд и помечает контейнер как `healthy` |

Пароль `talanar` подходит только для локальной разработки. На проде пароль другой и лежит в переменных окружения Neon.

## 1.3. Команды Docker

Из корня проекта:

```bash
docker compose up -d        # создать и запустить контейнер в фоне
docker compose ps           # статус: должно быть Up ... (healthy)
docker compose logs db      # логи Postgres
docker compose stop db      # остановить
docker compose start db     # запустить снова
docker compose down         # остановить и удалить контейнер (данные в volume остаются)
docker compose down -v      # удалить и контейнер, и volume — ВСЕ ДАННЫЕ ПРОПАДУТ
```

## 1.4. Проверка базы

Подключаемся к базе через `psql` внутри контейнера:

```bash
docker exec talanar-db psql -U talanar -d talanar -c 'select version();'
```

Ожидаем строку с `PostgreSQL 17`. Дальше полезно проверять список таблиц:

```bash
docker exec talanar-db psql -U talanar -d talanar -c '\dt'
```

Пока таблиц нет — это нормально: их создаст Prisma в главе 2.

## 1.5. Переменные окружения

Строка подключения нужна и приложению, и Prisma CLI. В этом проекте она лежит в `apps/backend/.env`:

```
DATABASE_URL="postgresql://talanar:talanar@localhost:5432/talanar?schema=public"
```

Правила, которые мы соблюдаем:

- `.env` **не коммитится** — он в `.gitignore` (и в корневом, и в `apps/backend/.gitignore`).
- `.env.example` **коммитится** — это шаблон для нового разработчика. В нём те же имена переменных, но без настоящих секретов.

`apps/backend/.env.example` после курса:

```
# Локально: база в Docker (pooled и unpooled не нужны)
DATABASE_URL="postgresql://talanar:talanar@localhost:5432/talanar?schema=public"

# На Vercel эти две переменные добавляет интеграция Neon:
# DATABASE_URL           — pooled, для приложения
# DATABASE_URL_UNPOOLED  — direct, для prisma migrate deploy
```

## 1.6. Проверка главы 1

1. `docker compose ps` показывает `talanar-db` в статусе `Up ... (healthy)`.
2. `select version();` возвращает PostgreSQL 17.
3. `git status` не показывает `.env` (он игнорируется), но показывает `.env.example`.

---

# Глава 2. Prisma: схема и миграции

## 2.1. Зачем ORM

Postgres понимает SQL. Можно писать SQL руками, но тогда придётся вручную следить за типами, экранированием и безопасностью. ORM (Prisma) даёт слой между TypeScript и базой:

- схема в одном файле `schema.prisma` описывает таблицы и связи;
- Prisma генерирует TypeScript-клиент с типами: `prisma.user.findUnique(...)` проверяется компилятором;
- миграции записывают изменения схемы в SQL-файлы, которые можно применить на любой базе.

## 2.2. Версия Prisma

Мы закрепили Prisma **7.10.1** в `apps/backend/package.json`:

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

Почему именно 7.x: на момент курса тег `latest` у Prisma указывал уже на 8.0.1 RC. Мы не хотим внезапно получить другую версию, поэтому версия задана явно. Правило: **не ставь `prisma@latest` без проверки**, пиши версию явно.

Зачем пакеты:

| Пакет                | Роль                                                      |
| -------------------- | --------------------------------------------------------- |
| `prisma` (dev)       | CLI: `prisma generate`, `prisma migrate`, `prisma studio` |
| `@prisma/client`     | рантайм Prisma Client                                     |
| `@prisma/adapter-pg` | драйвер-адаптер `PrismaPg`, связывает Prisma с `pg`       |
| `pg`                 | клиент Postgres для Node.js                               |
| `dotenv`             | читает `.env` в `process.env`                             |

В Prisma 7 клиент подключается к базе через драйвер-адаптер (`PrismaPg`). Prisma Client сам больше не открывает соединение: это делает `pg` под управлением адаптера.

## 2.3. Генератор клиента

Блок `generator` в `prisma/schema.prisma`:

```
generator client {
  provider            = "prisma-client"
  output              = "../src/generated/prisma"
  moduleFormat        = "esm"
  importFileExtension = "js"
}
```

Что значит каждая строка:

- `provider = "prisma-client"` — новый генератор Prisma 7 (старый назывался `prisma-client-js`).
- `output = "../src/generated/prisma"` — клиент пишется в `apps/backend/src/generated/prisma`.
- `moduleFormat = "esm"` — проект на ESM (`"type": "module"`), поэтому и клиент в формате ESM.
- `importFileExtension = "js"` — импорты внутри сгенерированного кода с расширением `.js`, как требует Node ESM с `nodenext`.

Сгенерированные файлы **не коммитим** — их пересоздаёт `prisma generate`. Для этого добавлены три исключения:

| Файл                              | Что добавлено                 |
| --------------------------------- | ----------------------------- |
| `.gitignore`                      | `apps/backend/src/generated/` |
| `apps/backend/.gitignore`         | `/src/generated/prisma`       |
| `.prettierignore`                 | `apps/backend/src/generated`  |
| `.oxlintrc.json` (ignorePatterns) | `**/src/generated/**`         |

## 2.4. Схема данных

Полный `apps/backend/prisma/schema.prisma`:

```
generator client {
  provider            = "prisma-client"
  output              = "../src/generated/prisma"
  moduleFormat        = "esm"
  importFileExtension = "js"
}

datasource db {
  provider = "postgresql"
}

model User {
  id           String    @id @default(uuid()) @db.Uuid
  login        String    @unique
  passwordHash String    @map("password_hash")
  createdAt    DateTime  @default(now()) @map("created_at")
  sessions     Session[]

  @@map("users")
}

model Session {
  idHash    String   @id @map("id_hash")
  userId    String   @map("user_id") @db.Uuid
  expiresAt DateTime @map("expires_at")
  createdAt DateTime @default(now()) @map("created_at")
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("sessions")
}
```

Обрати внимание: в `datasource db` нет поля `url`. В Prisma 7 строка подключения задаётся в `prisma7.config.ts`, а не в схеме.

Что означают поля и атрибуты:

**Таблица `users` (модель `User`):**

| Поле           | Тип         | Атрибуты                             | Смысл                                         |
| -------------- | ----------- | ------------------------------------ | --------------------------------------------- |
| `id`           | `String`    | `@id @default(uuid()) @db.Uuid`      | первичный ключ, UUID подставляет Prisma       |
| `login`        | `String`    | `@unique`                            | уникальный логин; уникальность проверяет база |
| `passwordHash` | `String`    | `@map("password_hash")`              | хеш пароля, в базе столбец `password_hash`    |
| `createdAt`    | `DateTime`  | `@default(now()) @map("created_at")` | время создания, ставит база                   |
| `sessions`     | `Session[]` | —                                    | виртуальное поле связи: сессии пользователя   |

`@@map("users")` — имя таблицы в базе. В коде модель называется `User`, в SQL — `users`.

**Таблица `sessions` (модель `Session`):**

| Поле        | Тип        | Атрибуты                             | Смысл                                              |
| ----------- | ---------- | ------------------------------------ | -------------------------------------------------- |
| `idHash`    | `String`   | `@id @map("id_hash")`                | первичный ключ — SHA-256 от ID сессии, а не сам ID |
| `userId`    | `String`   | `@map("user_id") @db.Uuid`           | ссылка на `users.id`                               |
| `expiresAt` | `DateTime` | `@map("expires_at")`                 | когда сессия истекает                              |
| `createdAt` | `DateTime` | `@default(now()) @map("created_at")` | когда создана                                      |
| `user`      | `User`     | `@relation(...)`                     | связь с пользователем                              |

Ключевые приёмы схемы:

- **Не хранить секреты в открытом виде.** В базе лежит не ID сессии из cookie, а его SHA-256. Если базу украдут, войти по этим хешам нельзя. Так же пароль хранится как `scrypt`-хеш с солью (`salt:hash`), а не открытым текстом.
- **`@map` и `@@map`.** В TypeScript — camelCase (`passwordHash`), в Postgres — snake_case (`password_hash`). Это стандартная практика: и код читаемый, и SQL в стиле Postgres.
- **Связь один-ко-многим.** У одного `User` много `Session`. Связь описана на стороне `Session`: `@relation(fields: [userId], references: [id], onDelete: Cascade)`.
- **`onDelete: Cascade`.** Удалили пользователя — база сама удалит его сессии. Не останется «сиротских» строк.
- **`@@index([userId])`.** Индекс ускоряет поиск сессий по пользователю и делает внешний ключ быстрым.
- **`@db.Uuid`.** Используем настоящий тип `uuid` Postgres вместо текста: меньше места, быстрее сравнение, база сама проверяет формат.

## 2.5. Конфиг Prisma 7: `prisma7.config.ts`

В Prisma 7 CLI читает настройки из `apps/backend/prisma7.config.ts`:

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

Почему так:

- Prisma 7 **не читает `.env` сама**. Поэтому первая строка — `import "dotenv/config"`. Без неё CLI не видит `DATABASE_URL` и падает с ошибкой.
- `schema` и `migrations.path` — где лежат схема и миграции.
- `datasource.url` — строка подключения для CLI. Здесь важная хитрость:
  - на Vercel задана `DATABASE_URL_UNPOOLED` (прямая строка для миграций) — CLI берёт её;
  - локально её нет — срабатывает запасной вариант `env("DATABASE_URL")`, то есть база в Docker.

Функция `env()` читает переменную и падает, если её нет. Поэтому она стоит справа в `??`: вычисляется только когда слева `undefined`.

## 2.6. Миграции

Миграция — это папка с SQL-файлом, который переводит базу из одной версии схемы в другую. Создаём первую миграцию:

```bash
npm run prisma:migrate -w @talanar/backend -- --name init
```

Что происходит:

1. Prisma сравнивает `schema.prisma` с базой.
2. Создаёт папку `apps/backend/prisma/migrations/20261223113631_init/migration.sql`.
3. Применяет SQL к локальной базе.
4. Записывает факт применения в таблицу `_prisma_migrations`.
5. Перегенерирует клиент.

Структура:

```
apps/backend/prisma/
  schema.prisma
  migrations/
    migration_lock.toml                 # провайдер: postgresql
    20261223113631_init/
      migration.sql                     # CREATE TABLE "users", "sessions", ...
```

`migration_lock.toml` и папки миграций **коммитятся** — это история изменений схемы.

Скрипты в `apps/backend/package.json`:

| Скрипт            | Команда                 | Когда использовать                                           |
| ----------------- | ----------------------- | ------------------------------------------------------------ |
| `prisma:generate` | `prisma generate`       | пересоздать клиент после правки схемы                        |
| `prisma:migrate`  | `prisma migrate dev`    | разработка: создать и применить миграцию локально            |
| `prisma:deploy`   | `prisma migrate deploy` | прод и сборка: применить готовые миграции без создания новых |
| `prisma:studio`   | `prisma studio`         | веб-интерфейс для просмотра данных                           |

`migrate dev` — только для локальной разработки. `migrate deploy` — для прода: он не меняет схему сам, а только применяет то, что уже лежит в папке `migrations`. Повторный запуск безопасен: уже применённые миграции пропускаются.

## 2.7. Почему `prisma7.config.ts` исключён из `tsconfig.json`

В `apps/backend/tsconfig.json`:

```json
"include": ["src"],
"exclude": ["node_modules", "dist", "prisma7.config.ts"]
```

`tsconfig.json` собирает backend из `rootDir: "./src"`. Конфиг Prisma лежит в корне пакета, вне `src`. Если его не исключить, `tsc` падает с ошибкой `TS6059: prisma7.config.ts is not under rootDir`. Prisma CLI при этом читает конфиг сама и TypeScript-сборке он не нужен.

## 2.8. Проверка главы 2

```bash
docker exec talanar-db psql -U talanar -d talanar -c '\dt'
```

Ожидаем таблицы: `users`, `sessions`, `_prisma_migrations`.

```bash
docker exec talanar-db psql -U talanar -d talanar -c '\d sessions'
```

Ожидаем внешний ключ `sessions_user_id_fkey` с `ON DELETE CASCADE`, первичный ключ по `id_hash`, индекс по `user_id`.

Типичные ошибки этой главы:

| Ошибка                                          | Причина                                             | Решение                                            |
| ----------------------------------------------- | --------------------------------------------------- | -------------------------------------------------- |
| `Environment variable not found: DATABASE_URL`  | нет `.env` или нет `import "dotenv/config"`         | создать `.env` из `.env.example`, проверить импорт |
| `Can't reach database server at localhost:5432` | контейнер не запущен                                | `docker compose up -d`                             |
| `TS6059: ... is not under rootDir`              | `prisma7.config.ts` попал в сборку                  | исключить в `tsconfig.json`                        |
| `P1012` про `url` в `datasource`                | попытка указать `url = env("DATABASE_URL")` в схеме | в Prisma 7 URL задаётся только в конфиге           |

---

# Глава 3. Код backend: перевод на базу

## 3.1. Как устроен NestJS-запрос

Путь запроса в нашем backend:

```
HTTP-запрос
  → Controller (auth.controller.ts) — принимает запрос, ставит cookie
    → Guard (sessionAuth.guard.ts) — проверяет сессию для защищённых маршрутов
    → Service (auth.service.ts, session.service.ts) — правила и логика
      → PrismaService — запрос в Postgres через Prisma Client
```

NestJS сам создаёт объекты и передаёт их в конструкторы — это DI (внедрение зависимостей). Поэтому `PrismaService` должен быть провайдером в модуле, а `AuthService` — получить его через конструктор.

## 3.2. `PrismaService` и `PrismaModule`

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

Разбор:

- `extends PrismaClient` — сервис сам является клиентом Prisma. Поэтому в сервисах можно писать `this.prisma.user.findUnique(...)`.
- `new PrismaPg({ connectionString: process.env.DATABASE_URL })` — подключение через драйвер `pg`. Сюда приходит **pooled** строка (на проде — с `-pooler`).
- `import "dotenv/config"` — сервис может импортироваться в тестах или скриптах без `main.ts`, поэтому `.env` загружается и здесь.
- `onModuleInit` / `onModuleDestroy` — Nest вызывает эти методы при старте и остановке приложения. `$connect()` открывает соединение, `$disconnect()` закрывает. Если база недоступна на старте, приложение не «падает молча»: ошибка видна в логах.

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

`@Global()` значит: модуль регистрируется один раз, и `PrismaService` доступен во всех модулях без повторного импорта. `AppModule` подключает его один раз:

```ts
@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

## 3.3. `.env` в трёх местах

Prisma 7 не читает `.env` сама. Поэтому `import "dotenv/config"` стоит там, где нужен `process.env.DATABASE_URL`:

| Файл                           | Зачем                                      |
| ------------------------------ | ------------------------------------------ |
| `src/main.ts`                  | точка входа приложения, первая строка      |
| `src/prisma/prisma.service.ts` | сервис может использоваться без `main.ts`  |
| `prisma7.config.ts`            | Prisma CLI (`migrate`, `deploy`, `studio`) |

Импорт без присваивания (`import "dotenv/config"`) — это импорт ради побочного эффекта. В `.oxlintrc.json` для него сделано исключение в правиле `import/no-unassigned-import`:

```json
"import/no-unassigned-import": [
  "warn",
  { "allow": ["**/*.css", "dotenv/config"] }
]
```

## 3.4. `AuthService`: пользователи в базе

Файл `apps/backend/src/auth/auth.service.ts`. Главное:

```ts
type UserRecord = {
  id: string;
  login: string;
  createdAt: Date;
};

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit(): Promise<void> {
    const login = normalizeLogin(DEMO_USER_LOGIN);

    await this.prisma.user.upsert({
      where: { login },
      update: {},
      create: {
        login,
        passwordHash: hashPassword(DEMO_USER_PASSWORD),
      },
    });
  }
```

Что здесь важно понять:

- **Демо-пользователь создаётся при старте через `upsert`.** `upsert` = «обнови, если есть, иначе создай». Логин `master` уникален, поэтому повторный старт сервера не создаёт дубль и не падает с ошибкой уникальности. `update: {}` — существующую запись не трогаем.
- **`UserRecord` — ручной тип.** Prisma возвращает `createdAt` как `Date`, а `AuthUser` (ответ API) содержит `createdAt: string`. Мост между ними — `toAuthUser`:

```ts
  private toAuthUser(user: UserRecord): AuthUser {
    return {
      id: user.id,
      login: user.login,
      createdAt: user.createdAt.toISOString(),
    };
  }
```

- **Регистрация и ошибка уникальности:**

```ts
  async register(dto: RegisterDto): Promise<AuthUser> {
    const login = normalizeLogin(dto.login);

    try {
      const user = await this.prisma.user.create({
        data: {
          login,
          passwordHash: hashPassword(dto.password),
        },
      });

      return this.toAuthUser(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException({
          code: "LOGIN_ALREADY_EXISTS",
          message: "A user with this login already exists",
        });
      }

      throw error;
    }
  }
```

`P2002` — код Prisma «нарушено ограничение уникальности». Мы не проверяем логин отдельным запросом «есть ли такой», а ловим ошибку базы: так нет гонки, когда два запроса одновременно регистрируют один логин. Ошибка превращается в HTTP `409 Conflict` с понятным кодом.

- **Вход:**

```ts
  async login(dto: LoginDto): Promise<AuthUser> {
    const login = normalizeLogin(dto.login);
    const user = await this.prisma.user.findUnique({ where: { login } });

    if (!user || !verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException({
        code: "INVALID_CREDENTIALS",
        message: "Invalid login or password",
      });
    }

    return this.toAuthUser(user);
  }
```

- **Поиск по id** для guard:

```ts
  async findById(userId: string): Promise<AuthUser | null> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    return user ? this.toAuthUser(user) : null;
  }
}
```

## 3.5. `SessionService`: сессии в базе

Файл `apps/backend/src/auth/session.service.ts`:

```ts
@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) {}

  async createSession(userId: string): Promise<string> {
    const sessionId = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

    await this.prisma.session.create({
      data: {
        idHash: hashSessionId(sessionId),
        userId,
        expiresAt,
      },
    });

    return sessionId;
  }

  async findSession(sessionId: string): Promise<SessionRecord | null> {
    const idHash = hashSessionId(sessionId);
    const session = await this.prisma.session.findUnique({ where: { idHash } });

    if (!session) {
      return null;
    }

    if (session.expiresAt.getTime() <= Date.now()) {
      await this.prisma.session.deleteMany({ where: { idHash } });
      return null;
    }

    return { userId: session.userId, expiresAt: session.expiresAt };
  }

  async deleteSession(sessionId: string): Promise<void> {
    await this.prisma.session.deleteMany({
      where: { idHash: hashSessionId(sessionId) },
    });
  }
}
```

Приёмы, которые стоит запомнить:

- **В базу пишем хеш, браузеру отдаём ID.** `randomBytes(32)` даёт 256 бит случайности. ID уходит в cookie, в базе лежит только `sha256(id)`. Проверить сессию можно: берём ID из cookie, хешируем, ищем по `idHash`.
- **Срок жизни проверяет код.** Если `expiresAt` в прошлом, сессию удаляем и возвращаем `null`. Просроченные сессии в базе долго не живут.
- **`deleteMany` вместо `delete`.** `delete` падает с ошибкой, если записи нет. `deleteMany` просто удаляет 0 строк — выход из системы всегда безопасен, даже если сессия уже удалена или истекла.

## 3.6. Guard: проверка сессии

`apps/backend/src/auth/guards/sessionAuth.guard.ts`:

```ts
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const cookies = parseCookieHeader(request.headers.cookie);
    const sessionId = cookies[SESSION_COOKIE_NAME];
    const session = sessionId
      ? await this.sessionService.findSession(sessionId)
      : null;
    const user = session
      ? await this.authService.findById(session.userId)
      : null;

    if (!user) {
      throw new UnauthorizedException({
        code: "UNAUTHORIZED",
        message: "Authentication required",
      });
    }

    request.user = user;
    return true;
  }
```

Guard стал `async`: теперь это два запроса в базу (сессия, потом пользователь). Если сессии нет, она истекла или пользователь удалён — `401`. Если всё хорошо, пользователь кладётся в `request.user`, и контроллер достаёт его декоратором `@CurrentUser()`.

## 3.7. Контроллер: сессия и cookie

`apps/backend/src/auth/auth.controller.ts`. Все методы стали `async`, потому что ждут базу. Создание сессии вынесено в `startSession`:

```ts
  private async startSession(
    user: AuthUser,
    previousSessionId: string | undefined,
    response: unknown,
  ): Promise<AuthResponse> {
    if (previousSessionId) {
      await this.sessionService.deleteSession(previousSessionId);
    }

    const sessionId = await this.sessionService.createSession(user.id);
    const cookieOptions: CookieSerializeOptions = {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: SESSION_COOKIE_PATH,
      maxAge: SESSION_TTL_SECONDS,
    };

    this.adapterHost.httpAdapter.setCookie(
      response,
      SESSION_COOKIE_NAME,
      sessionId,
      cookieOptions,
    );

    return { user };
  }
```

Что важно в cookie:

- `httpOnly: true` — JavaScript в браузере не может прочитать cookie. Это защищает от кражи сессии через XSS.
- `sameSite: "lax"` — cookie уходит только на свой сайт, что снижает риск CSRF.
- `secure: production` — на проде cookie передаётся только по HTTPS. Локально `secure` выключен, иначе браузер не сохранит cookie по `http://localhost`.
- `maxAge` — 7 дней (`SESSION_TTL_SECONDS = 60 * 60 * 24 * 7`), столько же живёт сессия в базе.
- Перед новым входом старая сессия удаляется: у пользователя в браузере одна активная сессия.

## 3.8. Сборка под ESM и Vercel

`apps/backend/package.json`:

```json
"build": "prisma generate && nest build && node ./scripts/writeDistPackage.mjs"
```

Почему три шага:

1. `prisma generate` — пересоздать клиент из схемы перед сборкой (сгенерированный код не в git).
2. `nest build` — собрать TypeScript в `dist`.
3. `writeDistPackage.mjs` — положить `dist/package.json` с `{"type": "module"}`.

Последний шаг нужен для Vercel: там NestJS запускается как ESM-модуль, а `dist` лежит отдельно от `apps/backend/package.json`. Без своего `package.json` Node считает `dist/*.js` обычным CommonJS и падает на `import`.

## 3.9. Тесты без базы

Тесты не должны требовать запущенный Postgres: они должны идти быстро и работать где угодно. Поэтому в `apps/backend/src/testing/fakePrisma.ts` сделан фейк Prisma:

- хранит пользователей и сессии в `Map`;
- повторяет нужные методы: `user.findUnique/create/upsert`, `session.create/findUnique/deleteMany`;
- на дубликат логина бросает настоящую `Prisma.PrismaClientKnownRequestError` с кодом `P2002` — поэтому ветка `catch` в `AuthService` проверяется по-настоящему.

Тесты:

- `auth.service.spec.ts` — вход демо-пользователя, неверный пароль, регистрация и дубликат, пароль не хранится открытым текстом;
- `session.service.spec.ts` — создание/поиск/удаление сессии, срок жизни, неизвестная сессия;
- `auth.controller.spec.ts` — cookie при входе, замена старой сессии новой, выход.

В тестах `prisma` приводится к типу сервиса: `createFakePrisma() as unknown as PrismaService`. Всего в backend 10 тестов, они покрывают новую логику на базе.

## 3.10. Проверка главы 3

```bash
npm run lint
npm run typecheck -w @talanar/backend
npm test -w @talanar/backend
npm run build -w @talanar/backend
```

Ожидаем: lint без замечаний, типы без ошибок, 10 тестов зелёные, сборка проходит. После `build` в `apps/backend/dist/` есть `package.json` с `"type": "module"`.

Типичные ошибки этой главы:

| Ошибка                                               | Причина                                                       | Решение                                             |
| ---------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------- |
| Nest не может внедрить `PrismaService`               | сервис не провайдер модуля или импортирован как `import type` | `PrismaModule` в `imports`, value-импорт сервисов   |
| `Cannot find module '../generated/prisma/client.js'` | не запущен `prisma generate`                                  | `npm run prisma:generate -w @talanar/backend`       |
| Тесты падают на `P2002`                              | в фейке не та ошибка                                          | использовать `Prisma.PrismaClientKnownRequestError` |

---

# Глава 4. Локальная проверка

## 4.1. Зачем отдельная глава

Код на базе отличается от кода в памяти тем, что данные живут **дольше процесса**. Проверять надо не «отвечает ли API», а «переживает ли состояние перезапуск». Если после рестарта сервера сессия пропадает — значит, где-то остался `Map`, и на Vercel это сломается.

Перед проверкой: `docker compose up -d`, backend запущен (`npm run dev -w @talanar/backend` или весь `npm run dev`).

## 4.2. API руками через curl

Cookie удобно хранить в файле `/tmp/talanar-cookies.txt` (`-c` — записать cookie, `-b` — отправить cookie).

**1. Регистрация** — ждём `201`, `Set-Cookie` и пользователя в теле:

```bash
curl -s -i -c /tmp/talanar-cookies.txt -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"login":"db_check","password":"secret123"}'
```

**2. Текущий пользователь** — ждём `200` и `"login":"db_check"`:

```bash
curl -s -i -b /tmp/talanar-cookies.txt http://localhost:3000/api/auth/me
```

**3. Повторная регистрация** — ждём `409` и `"code":"LOGIN_ALREADY_EXISTS"`:

```bash
curl -s -i -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"login":"db_check","password":"secret123"}'
```

**4. Неверный пароль** — ждём `401`:

```bash
curl -s -i -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"db_check","password":"wrong"}'
```

**5. Запрос без cookie** — ждём `401`:

```bash
curl -s -i http://localhost:3000/api/auth/me
```

**6. Выход** — ждём `204` и очищенную cookie:

```bash
curl -s -i -b /tmp/talanar-cookies.txt -c /tmp/talanar-cookies.txt \
  -X POST http://localhost:3000/api/auth/logout
```

**7. После выхода `/me` с тем же файлом** — снова `401`:

```bash
curl -s -i -b /tmp/talanar-cookies.txt http://localhost:3000/api/auth/me
```

**8. Взгляд в базу** — пользователь есть, его сессия после выхода исчезла:

```bash
docker exec talanar-db psql -U talanar -d talanar -c "select login from users;"
docker exec talanar-db psql -U talanar -d talanar -c "select count(*) from sessions;"
```

## 4.3. Проверка в браузере

Запусти оба приложения из корня:

```bash
npm run dev
```

Открой `http://127.0.0.1:5173`, войди как `master` / `talanar123` или зарегистрируй нового пользователя. Обнови страницу (F5): ты должен остаться залогиненным. Это значит: фронтенд пошёл в `/api/auth/me` с cookie, backend нашёл сессию в Postgres и вернул пользователя.

## 4.4. Перезапуск backend — сессия жива

Это главный тест главы:

1. Останови backend (`Ctrl+C`) и запусти снова.
2. Обнови страницу в браузере.

Ожидаем: ты всё ещё вошёл. Раньше сессии лежали в `Map`, и после рестарта тебя бы выкинуло на логин.

Демо-пользователь не должен задублироваться:

```bash
docker exec talanar-db psql -U talanar -d talanar -c "select count(*) from users where login = 'master';"
```

Должна быть `1` — это работает `upsert` в `onModuleInit`.

## 4.5. Перезапуск контейнера — данные живы

```bash
docker compose stop db
docker compose start db
```

Проверь, что данные на месте:

```bash
docker exec talanar-db psql -U talanar -d talanar -c "select login from users;"
```

Пользователи на месте: они лежат в volume `talanar-db-data`, а не в памяти контейнера. После старта базы обнови страницу — сессия тоже жива.

Напоминание: `docker compose down -v` удаляет volume вместе со всеми данными. После него нужно заново применить миграции (`npm run prisma:migrate -w @talanar/backend` или `prisma:deploy`).

## 4.6. Если база недоступна

Если остановить базу и отправить запрос, backend вернёт `500`: запрос к Postgres не проходит, и Prisma бросает ошибку соединения. Это нормальное поведение, и главное здесь две вещи:

1. **Сервер не падает.** Процесс продолжает работать, следующий запрос после поднятия базы снова проходит.
2. **Соединение не зашито на старте.** Пул `pg` берёт соединение на запрос и восстанавливается, когда база вернулась.

Если захочешь сделать сообщение аккуратнее, можно позже добавить фильтр исключений Nest, который превращает ошибки соединения Prisma в `503 Service Unavailable`. Для текущего курса это не обязательно.

## 4.7. Уборка тестовых пользователей

То, что создали руками в уроках 4.2–4.3, можно удалить. Сессии удалятся сами — `onDelete: Cascade`:

```bash
docker exec talanar-db psql -U talanar -d talanar -c "delete from users where login = 'db_check';"
```

Пользователя `master` не трогай. Если регистрировал кого-то ещё через браузер — удали по логину так же.

## 4.8. Итоговая проверка

```bash
npm run typecheck -w @talanar/backend && npm test -w @talanar/backend && npm run lint
docker exec talanar-db psql -U talanar -d talanar -c "\dt"
docker exec talanar-db psql -U talanar -d talanar -c "select login from users;"
```

Ожидаем: типы ок, 10 тестов зелёные, lint без замечаний, таблицы `users`, `sessions`, `_prisma_migrations` на месте.

---

# Глава 5. Прод: Vercel и Neon

## 5.1. Что меняется на проде

Локальная база и продовая база — два разных экземпляра Postgres. Код один, строка подключения приходит из окружения. На проде нужно:

1. Создать облачную базу.
2. Дать приложению её адрес.
3. Применить к ней миграции.

Бизнес-логика при этом не меняется.

Почему Neon: Vercel Postgres закрыт в декабре 2024, вместо него в Vercel Marketplace предлагается Neon. Neon — это Postgres в облаке с бесплатным планом и ветками (отдельная база под каждый preview-деплой).

## 5.2. Две строки подключения

У Neon два адреса к одной и той же базе:

| Переменная              | Тип                            | Кто использует                       | Зачем                                                                                                           |
| ----------------------- | ------------------------------ | ------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`          | pooled, в хосте есть `-pooler` | приложение (`PrismaService`)         | пул соединений: у serverless-функций много коротких соединений, без пула база упрётся в лимит `max_connections` |
| `DATABASE_URL_UNPOOLED` | direct, без `-pooler`          | Prisma CLI (`prisma migrate deploy`) | прямое соединение: миграции меняют схему, и пул для них не подходит                                             |

В проекте это разделение уже заложено:

- `PrismaService` читает `process.env.DATABASE_URL` — pooled;
- `prisma7.config.ts` читает `process.env.DATABASE_URL_UNPOOLED ?? env("DATABASE_URL")` — direct на проде, локальная база в Docker дома.

## 5.3. Подключаем Neon к Vercel

1. Открой Vercel Dashboard → свой проект → вкладка **Storage** → **Create Database** → **Neon**.
2. План — **Free**, регион — **Frankfurt (`fra1`)**, как у функций проекта.
3. На шаге подключения выбери environments: **Production** и **Preview** (Development не нужен — локально Docker).
4. Нажми **Connect**. Vercel сам добавит переменные окружения в проект, включая `DATABASE_URL` и `DATABASE_URL_UNPOOLED`. Копировать их вручную не нужно.

Проверка: Project → **Settings → Environment Variables**. Там должны быть `DATABASE_URL` (с `-pooler` в хосте) и `DATABASE_URL_UNPOOLED` (без `-pooler`).

Важно про Preview: интеграция даёт каждому preview-деплою отдельную ветку Neon. Схема в новой ветке пустая, поэтому миграции должны применяться при сборке.

## 5.4. Правка `vercel.json`

Backend-сервис в `vercel.json`:

```json
"backend": {
  "root": "apps/backend",
  "framework": "nestjs",
  "buildCommand": "npm run prisma:deploy && npm run build",
  "outputDirectory": "dist"
}
```

Почему так:

- Во время сборки у Vercel уже есть `DATABASE_URL_UNPOOLED`, поэтому `prisma migrate deploy` применит миграции к базе нужного окружения: к продовой на продакшене, к ветке preview на превью.
- `prisma:deploy` безопасно запускать повторно: уже применённые миграции пропускаются.
- `npm run build` затем делает `prisma generate`, `nest build` и кладёт `dist/package.json` (см. главу 3).

Остальные поля `vercel.json` остаются как были: сервис `frontend` (Vite) и rewrites, которые отправляют `/api/(.*)` в backend, а всё остальное — во frontend. Благодаря rewrites фронтенд и API живут на одном домене, поэтому CORS на проде не нужен, а cookie работает как same-origin.

## 5.5. Проверка конфига локально

Перед пушем убедись, что ничего не сломалось дома:

```bash
npm run prisma:generate -w @talanar/backend
npm run prisma:migrate -w @talanar/backend -- --name check_noop
```

Вторая команда должна сказать, что схема в актуальном состоянии (или создать пустую миграцию — тогда удали её папку из `prisma/migrations`). Это доказывает, что запасной вариант `env("DATABASE_URL")` работает и локальная база по-прежнему видна CLI. Плюс обычные проверки:

```bash
npm run lint && npm run typecheck -w @talanar/backend
```

## 5.6. Деплой

1. Закоммить изменения и запушь их в `develop` обычным порядком.
2. Открой Vercel → Deployments. В логах сборки backend должны быть шаги `prisma migrate deploy` → `prisma generate` → `nest build`.
3. Когда preview зелёный, запусти релиз обычным способом (`npm run release:patch` или `minor` из `production`) и сделай деплой продакшена.

Если сборка падает на `prisma migrate deploy` с ошибкой подключения — проверь, что `DATABASE_URL_UNPOOLED` задана в нужном окружении и что сборка запускалась после подключения интеграции.

## 5.7. Проверка прода

Замени `<домен>` на адрес проекта на Vercel.

**1. Здоровье:**

```bash
curl -s https://<домен>/api/health
```

**2. Логин демо-пользователя** (его создаст `upsert` при первом старте функции) — ждём `200` и `Set-Cookie`:

```bash
curl -s -i -c /tmp/prod-cookies.txt -X POST https://<домен>/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"master","password":"talanar123"}'
```

В браузере открой `https://<домен>`, войди и обнови страницу — сессия должна сохраниться.

**3. Текущий пользователь и выход:**

```bash
curl -s -i -b /tmp/prod-cookies.txt https://<домен>/api/auth/me
curl -s -i -b /tmp/prod-cookies.txt -X POST https://<домен>/api/auth/logout
```

**4. Neon Dashboard** → проект → Tables: таблицы `users`, `sessions`, `_prisma_migrations` на месте, в `users` есть `master`.

Типичные проблемы прода:

| Симптом                                                            | Причина                                  | Решение                                                 |
| ------------------------------------------------------------------ | ---------------------------------------- | ------------------------------------------------------- |
| `Environment variable not found: DATABASE_URL` при сборке          | интеграция не подключена к окружению     | проверить Environments в настройках Neon-интеграции     |
| `prisma migrate deploy` падает на подключении                      | CLI пошёл через pooled-строку            | проверить `DATABASE_URL_UNPOOLED` и `prisma7.config.ts` |
| `500` на `/api/auth/login` после деплоя                            | миграции не применены к базе окружения   | проверить логи сборки, запустить `prisma:deploy`        |
| Вход проходит, но после обновления страницы пользователь пропадает | cookie с `secure` не сохраняется по HTTP | на проде только HTTPS; проверять `https://<домен>`      |

## 5.8. Что в итоге получилось

- Данные лежат в Postgres: локально — Docker, на проде — Neon.
- Схема меняется миграциями и применяется при сборке.
- Сессии живут в базе и переживают перезапуск.
- Секретов в коде нет — только переменные окружения.

---

# Глава 6. Шпаргалка и чек-листы

## 6.1. Файлы, которые отвечают за базу

| Файл                                        | Роль                                                 |
| ------------------------------------------- | ---------------------------------------------------- |
| `compose.yaml`                              | локальный Postgres в Docker                          |
| `apps/backend/.env`                         | локальная строка подключения (не в git)              |
| `apps/backend/.env.example`                 | шаблон переменных окружения                          |
| `apps/backend/prisma/schema.prisma`         | модели, связи, индексы                               |
| `apps/backend/prisma/migrations/`           | SQL-миграции (в git)                                 |
| `apps/backend/prisma7.config.ts`            | конфиг Prisma CLI, прямой URL для миграций           |
| `apps/backend/src/prisma/prisma.service.ts` | PrismaClient с драйвером `pg`                        |
| `apps/backend/src/prisma/prisma.module.ts`  | глобальный модуль для DI                             |
| `apps/backend/src/auth/auth.service.ts`     | пользователи: upsert демо, register, login, findById |
| `apps/backend/src/auth/session.service.ts`  | сессии: create, find, delete                         |
| `apps/backend/src/testing/fakePrisma.ts`    | фейк Prisma для тестов без базы                      |
| `vercel.json`                               | сборка backend с `prisma:deploy`                     |
| `docs/database.md`                          | этот справочник                                      |

## 6.2. Команды

| Задача                    | Команда                                                      |
| ------------------------- | ------------------------------------------------------------ |
| Запустить базу            | `docker compose up -d`                                       |
| Статус базы               | `docker compose ps`                                          |
| Подключиться к базе       | `docker exec talanar-db psql -U talanar -d talanar`          |
| Список таблиц             | `docker exec talanar-db psql -U talanar -d talanar -c '\dt'` |
| Создать миграцию локально | `npm run prisma:migrate -w @talanar/backend -- --name <имя>` |
| Применить миграции        | `npm run prisma:deploy -w @talanar/backend`                  |
| Пересоздать клиент        | `npm run prisma:generate -w @talanar/backend`                |
| Открыть данные в браузере | `npm run prisma:studio -w @talanar/backend`                  |
| Запустить оба приложения  | `npm run dev`                                                |
| Проверки                  | `npm run lint && npm run typecheck && npm test`              |
| Сборка                    | `npm run build`                                              |

## 6.3. Переменные окружения

| Переменная              | Где есть                   | Значение                                                                                           |
| ----------------------- | -------------------------- | -------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`          | локально `.env`, на Vercel | локально: Docker; на Vercel: pooled-строка с `-pooler`                                             |
| `DATABASE_URL_UNPOOLED` | только на Vercel           | direct-строка, её читает `prisma7.config.ts` для миграций                                          |
| `CORS_ORIGIN`           | необязательно              | локально по умолчанию `http://localhost:5173,http://127.0.0.1:5173`; на проде не нужен, домен один |

## 6.4. Чек-лист «поднять базу с нуля»

1. `docker compose up -d` — контейнер `healthy`.
2. Скопировать `apps/backend/.env.example` в `apps/backend/.env`, проверить `DATABASE_URL`.
3. `npm run prisma:migrate -w @talanar/backend` — применить существующие миграции.
4. `npm run dev` — backend и frontend запустились.
5. Войти как `master` / `talanar123`.

## 6.5. Чек-лист «изменить схему»

1. Поправить `apps/backend/prisma/schema.prisma`.
2. `npm run prisma:migrate -w @talanar/backend -- --name <короткое_имя>` — миграция создана и применена локально, клиент пересоздан.
3. Проверить SQL в новой папке `prisma/migrations/.../migration.sql` — он делает то, что ты ожидаешь.
4. `npm run lint && npm run typecheck -w @talanar/backend && npm test -w @talanar/backend`.
5. Закоммитить и `schema.prisma`, и папку новой миграции.
6. Запушить и задеплоить: на Vercel `prisma migrate deploy` применит миграцию к облачной базе при сборке.

Правило: миграции не редактируют после того, как они попали в `develop` или на прод. Если ошибся в новой миграции, которая ещё нигде не применялась, — удали её папку, поправь схему и создай заново. Если уже применена — создавай следующую миграцию.

## 6.6. Правила безопасности, которые уже в проекте

- Пароль хранится как `scrypt`-хеш с солью (`salt:hash`), проверка — через `timingSafeEqual`.
- В базе лежит SHA-256 от ID сессии, а не сам ID.
- Cookie: `httpOnly`, `sameSite: lax`, `secure` на проде, срок 7 дней.
- `onDelete: Cascade` у сессий — нет сиротских строк.
- Уникальность логина проверяет база (`@unique`), приложение ловит `P2002` и отвечает `409`.
- Секреты — только в переменных окружения, `.env` не в git.
- Сгенерированный клиент не в git, пересоздаётся командой `prisma generate`.

## 6.7. Что можно изучить дальше

- Подробнее про `schema.prisma` и запросы: статья [prisma-schema.md](prisma-schema.md) (типы полей, `@db.*`, `@default`, `@@id`, `@@unique`, связи многие-ко-многим, `onUpdate`, составные индексы; `where`, `select`, `include`, `createMany`, `updateMany`, `upsert`, транзакции).
- Обработка ошибок соединения с базой: фильтр исключений Nest, ответ `503`.
- Очистка просроченных сессий по расписанию вместо удаления при чтении.
