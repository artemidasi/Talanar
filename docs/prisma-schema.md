# Prisma: схема данных и запросы

Справочник по `apps/backend/prisma/schema.prisma`: как правильно описывать модели, какие есть типы и атрибуты, как связывать таблицы и как делать основные запросы. Все примеры — на нашей схеме `users` и `sessions`.

Курс по подключению базы (Docker, миграции, деплой) лежит в [database.md](database.md).

## Содержание

1. [Как работает схема](#1-как-работает-схема)
2. [Правила хорошей модели](#2-правила-хорошей-модели)
3. [Типы данных](#3-типы-данных)
4. [Атрибуты полей](#4-атрибуты-полей)
5. [Атрибуты блоков модели](#5-атрибуты-блоков-модели)
6. [Связи между моделями](#6-связи-между-моделями)
7. [Наша схема построчно](#7-наша-схема-построчно)
8. [Как менять схему](#8-как-менять-схему)
9. [Чтение данных](#9-чтение-данных)
10. [Запись и удаление данных](#10-запись-и-удаление-данных)
11. [Транзакции, агрегаты и ошибки](#11-транзакции-агрегаты-и-ошибки)
12. [Рецепты для Таланара](#12-рецепты-для-таланара)
13. [Частые ошибки и чек-лист](#13-частые-ошибки-и-чек-лист)

---

## 1. Как работает схема

Файл `apps/backend/prisma/schema.prisma` — единственный источник правды о структуре базы. Из него получаются две вещи:

1. **Миграции.** `prisma migrate dev` сравнивает схему с базой и пишет SQL в `prisma/migrations/`. Этот SQL создаёт и меняет таблицы.
2. **Клиент.** `prisma generate` создаёт типизированный `PrismaClient` в `src/generated/prisma`. Через него код читает и пишет данные.

Схема состоит из трёх видов блоков:

```
generator client { ... }   // как генерировать клиент
datasource db { ... }      // какая база используется
model User { ... }         // таблица и её поля
model Session { ... }      // ещё одна таблица
```

Важно помнить: **модель — это не таблица один в один**. Модель описывает, как код видит данные. Имена таблиц и столбцов задаются отдельно через `@@map` и `@map`, а связь в модели может быть полем, которого нет в таблице (например, `User.sessions`).

В нашем проекте:

- `provider = "postgresql"` — база Postgres;
- строка подключения в схеме не пишется (в Prisma 7 она лежит в `prisma7.config.ts`);
- клиент генерируется в `src/generated/prisma` в формате ESM;
- в коде импорт идёт оттуда: `import { PrismaClient } from "../generated/prisma/client.js"`.

---

## 2. Правила хорошей модели

Эти правила сложились из практики, и наша схема им следует.

**1. Модель — в единственном числе, с большой буквы. Таблица — во множественном, snake_case.**

```prisma
model User {
  // ...
  @@map("users")
}
```

В коде `prisma.user`, в SQL `users`. Так и TypeScript читается естественно, и база выглядит привычно.

**2. Поля — camelCase, столбцы — snake_case.** Мост между ними — `@map`:

```prisma
passwordHash String @map("password_hash")
```

**3. У каждой модели есть первичный ключ.** Без `@id` или `@@id` Prisma не примет схему. Мы используем UUID:

```prisma
id String @id @default(uuid()) @db.Uuid
```

**4. Необязательное поле — только если оно правда может быть пустым.** `String?` создаёт столбец `NULL`. Если логин обязателен всегда — `String`, как у нас. Лишние `?` потом приводят к проверкам `if (user.login)` по всему коду.

**5. Внешний ключ — явное поле плюс связь.** В `Session` есть и `userId` (реальный столбец), и `user` (виртуальное поле связи). Если оставить только `user`, в таблице не будет столбца с id.

**6. На внешний ключ ставь индекс.** Postgres не создаёт индекс для внешнего ключа сам. У нас `@@index([userId])`, потому что сессии ищут по пользователю (и каскадное удаление тоже идёт по нему).

**7. Правило удаления задавай явно.** `onDelete: Cascade` у нас значит: удалил пользователя — его сессии удалились. Иначе база не даст удалить пользователя, пока на него ссылаются сессии (поведение по умолчанию для обязательной связи — `Restrict`).

**8. Секреты не храни в открытом виде.** В `users` лежит `password_hash`, в `sessions` — `id_hash`. Ни пароля, ни ID сессии в базе нет.

**9. Время создания и изменения фиксируй.** `createdAt DateTime @default(now())` — база сама ставит время. Если нужно время последнего изменения, добавь `updatedAt DateTime @updatedAt` (см. ниже).

**10. Делай миграцию на каждое изменение.** Не меняй схему «на глаз» через SQL-клиент: код и база разойдутся.

---

## 3. Типы данных

### 3.1. Скалярные типы Prisma

| Тип Prisma            | Что хранит               | Как выглядит в Postgres по умолчанию | Когда использовать                              |
| --------------------- | ------------------------ | ------------------------------------ | ----------------------------------------------- |
| `String`              | строка                   | `text`                               | логины, хеши, произвольный текст                |
| `Boolean`             | `true` / `false`         | `boolean`                            | флаги: активен, подтверждён                     |
| `Int`                 | целое 32 бита            | `integer`                            | счётчики, возраст, число игроков                |
| `BigInt`              | целое 64 бита            | `bigint`                             | большие числа; в JSON напрямую не сериализуется |
| `Float`               | дробное двойной точности | `double precision`                   | физические величины                             |
| `Decimal`             | точное дробное           | `decimal(65,30)`                     | деньги, там где важна точность                  |
| `DateTime`            | дата и время             | `timestamp(3)`                       | время создания, сроки                           |
| `Json`                | JSON                     | `jsonb`                              | гибкие данные без жёсткой схемы                 |
| `Bytes`               | двоичные данные          | `bytea`                              | файлы, бинарные ключи                           |
| `enum` (перечисление) | одно значение из списка  | собственный тип Postgres             | роли, статусы                                   |

Плюс два модификатора:

- `?` — поле может быть `NULL`: `expiresAt DateTime?`;
- `[]` — список (только для связей): `sessions Session[]`.

### 3.2. Родные типы Postgres: `@db.*`

По умолчанию Prisma выбирает общий тип. Если нужен конкретный тип базы, добавь атрибут `@db.Имя`:

| Prisma     | Пример                        | Что будет в Postgres                                    |
| ---------- | ----------------------------- | ------------------------------------------------------- |
| `String`   | `String @db.Uuid`             | `uuid`                                                  |
| `String`   | `String @db.VarChar(255)`     | `varchar(255)` с ограничением длины                     |
| `String`   | `String @db.Text`             | `text`                                                  |
| `String`   | `String @db.Char(2)`          | `char(2)`                                               |
| `String`   | `String @db.Citext`           | `citext`: регистронезависимые строки (нужно расширение) |
| `Int`      | `Int @db.SmallInt`            | `smallint`                                              |
| `BigInt`   | `BigInt @db.BigInt`           | `bigint`                                                |
| `Float`    | `Float @db.Real`              | `real`                                                  |
| `Decimal`  | `Decimal @db.Decimal(10, 2)`  | `numeric(10,2)`                                         |
| `DateTime` | `DateTime @db.Timestamptz(3)` | `timestamptz`, время с часовым поясом                   |
| `DateTime` | `DateTime @db.Date`           | `date`, только дата                                     |
| `DateTime` | `DateTime @db.Time(3)`        | `time`, только время                                    |
| `Json`     | `Json @db.JsonB`              | `jsonb` (по умолчанию и так `jsonb`)                    |
| `String`   | `String @db.Inet`             | `inet`, IP-адрес                                        |

### 3.3. Дата и время: важные детали

- `DateTime` в TypeScript — это объект `Date`. Prisma превращает его в время базы и обратно.
- По умолчанию в Postgres это `timestamp(3)` **без часового пояса**. Наша миграция: `"created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP`.
- JS `Date` всегда хранит момент в UTC. Если нужен явный тип с поясом, пиши `@db.Timestamptz(3)`.
- В API мы отдаём время строкой: `user.createdAt.toISOString()`. Не отдавай `Date` напрямую в JSON — формат зависит от сериализатора.
- Сравнение сроков: `expiresAt: { gt: new Date() }` — «позже сейчас».
- Очистка мёртвых записей: `deleteMany({ where: { expiresAt: { lte: new Date() } } })`.

### 3.4. Default-значения

```prisma
id        String   @id @default(uuid()) @db.Uuid
createdAt DateTime @default(now())
```

- `@default(uuid())` — UUID версии 4. Его подставляет **Prisma** при создании записи, а не база: в SQL-миграции у столбца нет `DEFAULT` (у нас `"id" UUID NOT NULL`). Если вставить строку сырым SQL без `id`, будет ошибка. Нужен default на стороне базы — пиши `@default(dbgenerated("gen_random_uuid()"))`.
- `@default(now())` — время на стороне **базы**: в SQL это `DEFAULT CURRENT_TIMESTAMP`.
- `@default(autoincrement())` — счётчик `serial` / `identity`.
- `@default(cuid())` — компактный ID, удобно для сортировки по времени.
- `@default(true)`, `@default(0)`, `@default("PLAYER")` — обычные значения.
- `@updatedAt` — Prisma сама ставит текущее время при каждом `update`. Часто пара к `createdAt`:

```prisma
createdAt DateTime @default(now()) @map("created_at")
updatedAt DateTime @updatedAt @map("updated_at")
```

### 3.5. Перечисления (enum)

Статус или роль лучше описать перечислением, а не свободной строкой — база не даст записать опечатку:

```prisma
enum SessionStatus {
  ACTIVE
  REVOKED
}

model Session {
  // ...
  status SessionStatus @default(ACTIVE)
}
```

В миграции появится `CREATE TYPE "SessionStatus" AS ENUM ('ACTIVE', 'REVOKED')`. В коде значения доступны как `SessionStatus.ACTIVE`. Минус: добавить или удалить значение — отдельная миграция.

### 3.6. Что выбрать для денег и больших чисел

- `Float` — приблизительные числа. `0.1 + 0.2` не равно `0.3`. Для денег не подходит.
- `Decimal` — точное число. Для денег и всего, где важна копейка, бери его.
- `BigInt` — выходит за пределы 32-битного `Int`. Помни: `JSON.stringify(10n)` бросает ошибку, нужен `toString()`.

---

## 4. Атрибуты полей

Атрибуты пишутся после типа поля, через `@`.

| Атрибут          | Что делает                                                | Пример из нашей схемы                                              |
| ---------------- | --------------------------------------------------------- | ------------------------------------------------------------------ |
| `@id`            | первичный ключ                                            | `id String @id`                                                    |
| `@unique`        | уникальное значение (база сама создаёт уникальный индекс) | `login String @unique`                                             |
| `@default(...)`  | значение по умолчанию                                     | `@default(now())`                                                  |
| `@map("...")`    | имя столбца в базе                                        | `@map("password_hash")`                                            |
| `@db.X`          | родной тип Postgres                                       | `@db.Uuid`                                                         |
| `@relation(...)` | связь с другой моделью                                    | `@relation(fields: [userId], references: [id], onDelete: Cascade)` |
| `@updatedAt`     | Prisma ставит время при изменении                         | нет в нашей схеме, но частый атрибут                               |
| `@ignore`        | поле не попадает в клиент и не управляется Prisma         | для полей, которыми управляешь вручную                             |
| `@omit`          | поле не возвращается в результатах по умолчанию           | например, для тяжёлого поля                                        |

Разберём пару примеров подробнее.

**`@unique` и `@map` вместе:**

```prisma
login String @unique
```

В SQL: `CREATE UNIQUE INDEX "users_login_key" ON "users"("login")`. Уникальность гарантирует именно база. В приложении мы не делаем «проверю, нет ли такого логина, потом создам» — это гонка. Мы просто создаём и ловим ошибку `P2002`.

**`@unique` на нескольких полях сразу** — это уже блочный атрибут, см. следующую главу.

---

## 5. Атрибуты блоков модели

Пишутся после полей, начинаются с `@@` и относятся к модели или таблице целиком.

| Атрибут             | Что делает                             | Пример                                         |
| ------------------- | -------------------------------------- | ---------------------------------------------- |
| `@@map("...")`      | имя таблицы в базе                     | `@@map("users")`                               |
| `@@id([...])`       | составной первичный ключ               | `@@id([versionId, number])`                    |
| `@@unique([...])`   | составное уникальное ограничение       | `@@unique([userId, name])`                     |
| `@@index([...])`    | обычный индекс для ускорения поиска    | `@@index([userId])`                            |
| `@@ignore`          | модель не попадает в клиент            | таблицы, которые ведёт другой сервис           |
| `@@fulltext([...])` | полнотекстовый индекс (MySQL, MongoDB) | для Postgres — через `@@index(..., type: Gin)` |

Примеры:

**Составной уникальный ключ** — например, персонаж с уникальным именем внутри одного пользователя:

```prisma
model Character {
  id     String @id @default(uuid()) @db.Uuid
  userId String @map("user_id") @db.Uuid
  name   String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, name])
  @@map("characters")
}
```

В SQL появится `CREATE UNIQUE INDEX ... ON "characters"("user_id", "name")`.

**Индекс с сортировкой или фильтром:**

```prisma
@@index([expiresAt])
@@index([userId, expiresAt])
```

Порядок столбцов в индексе важен: индекс по `(userId, expiresAt)` помогает запросам с фильтром «сессии пользователя, которые ещё живы».

**Составной первичный ключ** — у нас его нет, но в таблицах-связках он естественен:

```prisma
model PostCategory {
  postId     String @map("post_id") @db.Uuid
  categoryId String @map("category_id") @db.Uuid

  @@id([postId, categoryId])
}
```

Помни: `@unique` на поле и `@@unique([...])` на модели создают индексы сами. `@@index` — только индекс, без ограничения уникальности.

---

## 6. Связи между моделями

В реляционной базе связи строятся на внешних ключах: в таблице `sessions` есть столбец `user_id`, который ссылается на `users.id`. В Prisma связь описывается **двумя полями**: реальным столбцом и виртуальным полем для чтения.

### 6.1. Один-ко-многим: `User` и `Session`

Наша схема:

```prisma
model User {
  id       String    @id @default(uuid()) @db.Uuid
  login    String    @unique
  sessions Session[]
}

model Session {
  idHash    String   @id @map("id_hash")
  userId    String   @map("user_id") @db.Uuid
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("sessions")
}
```

Кто где:

- **Сторона «один»** (`User`) имеет список: `sessions Session[]`. В базе этого поля нет — оно только для запросов вроде `include: { sessions: true }`.
- **Сторона «много»** (`Session`) имеет скаляр `userId` (столбец `user_id`) и связь `user` с атрибутами:
  - `fields: [userId]` — какое поле хранит ссылку;
  - `references: [id]` — на какое поле ссылается (оно должно быть уникальным или первичным ключом);
  - `onDelete: Cascade` — что сделать при удалении пользователя.

Правило: **связь описывается на стороне «много»**, а список на стороне «один» — просто для удобства чтения.

### 6.2. Что делает `onDelete` и `onUpdate`

Это ссылочные действия (referential actions). Их можно задать для `onDelete` и `onUpdate`:

| Действие     | При удалении/изменении родителя                                     |
| ------------ | ------------------------------------------------------------------- |
| `Cascade`    | удалить/изменить и дочерние строки                                  |
| `Restrict`   | запретить, если есть дочерние строки (ошибка)                       |
| `NoAction`   | не трогать, проверит база в конце транзакции (похоже на `Restrict`) |
| `SetNull`    | записать `NULL` в ссылку (поле должно быть `?`)                     |
| `SetDefault` | записать значение по умолчанию в ссылку                             |

В нашей миграции:

```sql
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "users"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
```

`ON DELETE CASCADE` мы указали руками. `ON UPDATE CASCADE` Prisma добавила сама: для обязательных связей это её действие по умолчанию для `onUpdate`. Изменить можно так:

```prisma
user User @relation(fields: [userId], references: [id], onDelete: Cascade, onUpdate: Restrict)
```

Когда что выбирать:

- `Cascade` — «часть целого»: сессии без пользователя не нужны; удалили персонажа — удалились его записи.
- `Restrict` — «важные справочники»: нельзя удалить класс, если на него ссылаются персонажи.
- `SetNull` — «ссылка необязательна»: удалили автора — у статьи автор стал `NULL`. Тогда `userId` должен быть `String?`.

### 6.3. Один-к-одному

Например, у пользователя одно настройки:

```prisma
model User {
  id       String  @id @default(uuid()) @db.Uuid
  settings Settings?
}

model Settings {
  id     String @id @default(uuid()) @db.Uuid
  userId String @unique @map("user_id") @db.Uuid
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

Главное отличие от «один-ко-многим»: `@unique` на внешнем ключе. Тогда у одного пользователя не может быть двух записей настроек.

### 6.4. Многие-ко-многим

**Неявная связь.** Если у каждой таблицы нет лишних полей, Prisma сама создаёт промежуточную таблицу:

```prisma
model Player {
  id   String @id @default(uuid()) @db.Uuid
  games Game[]
}

model Game {
  id      String   @id @default(uuid()) @db.Uuid
  players Player[]
}
```

В базе появится скрытая таблица связей. В коде:

```ts
const game = await prisma.game.findUnique({
  where: { id: gameId },
  include: { players: true },
});
```

**Явная таблица связей.** Нужна, когда у связи есть свои поля: кто мастер, когда присоединился, роль игрока:

```prisma
model GameParticipant {
  gameId   String   @map("game_id") @db.Uuid
  playerId String   @map("player_id") @db.Uuid
  role     String   @default("player")
  joinedAt DateTime @default(now()) @map("joined_at")

  game   Game   @relation(fields: [gameId], references: [id], onDelete: Cascade)
  player Player @relation(fields: [playerId], references: [id], onDelete: Cascade)

  @@id([gameId, playerId])
  @@map("game_participants")
}
```

И в `Game`/`Player`:

```prisma
model Game {
  participants GameParticipant[]
}

model Player {
  participations GameParticipant[]
}
```

Явная таблица — это обычная модель: с ней работают как с любой другой (`create`, `update`, `findMany`).

### 6.5. Несколько связей между двумя моделями

Если между `User` и `Game` две разные связи (мастер и игрок), их надо назвать:

```prisma
model User {
  masteredGames Game[] @relation("GameMaster")
  playedGames   Game[] @relation("GamePlayer")
}

model Game {
  masterId String @map("master_id") @db.Uuid
  master   User   @relation("GameMaster", fields: [masterId], references: [id])

  players User[] @relation("GamePlayer")
}
```

### 6.6. Связь с самой собой

Например, у персонажа есть наставник — другой персонаж:

```prisma
model Character {
  id          String      @id @default(uuid()) @db.Uuid
  mentorId    String?     @map("mentor_id") @db.Uuid
  mentor      Character?  @relation("Mentor", fields: [mentorId], references: [id], onDelete: SetNull)
  students    Character[] @relation("Mentor")
}
```

Обрати внимание на `String?` у `mentorId`: без наставника персонаж существует, поэтому ссылка необязательна и `onDelete: SetNull`.

### 6.7. Как читать связь в запросах

- Взять пользователя с сессиями: `include: { sessions: true }`.
- Взять сессию с пользователем: `include: { user: true }`.
- Отфильтровать пользователей по связи: `where: { sessions: { some: { expiresAt: { gt: new Date() } } } }`.
- Фильтры по связям: `some` (есть хотя бы одна подходящая), `every` (все подходят), `none` (ни одной).

---

## 7. Наша схема построчно

Полный вид:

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

Что получается в SQL (миграция `20261223113631_init`):

```sql
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "login" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "sessions" (
    "id_hash" TEXT NOT NULL,
    "user_id" UUID NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id_hash")
);

CREATE UNIQUE INDEX "users_login_key" ON "users"("login");
CREATE INDEX "sessions_user_id_idx" ON "sessions"("user_id");

ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "users"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
```

Почему здесь так, а не иначе:

**`User.id` — `uuid`, а не счётчик.** ID не угадывается по порядку, его можно показать в URL и логах, он не конфликтует при слиянии данных. Минус — чуть больше место, чем у `int`.

**`User.login` — `@unique`.** Это бизнес-правило «один логин — один пользователь». Ошибку дубликата ловит `AuthService.register` (код `P2002`) и отвечает `409 LOGIN_ALREADY_EXISTS`.

**`passwordHash` — `text` без ограничения длины.** Хеш вида `соль:ключ` (`scrypt`) длиннее любых «разумных» `varchar`, ограничивать нечего.

**`User.createdAt` / `Session.createdAt` — `@default(now())`.** Время ставит база, код о нём не думает.

**`Session.idHash` — `String`, а не `uuid`.** В базе лежит SHA-256 (64 шестнадцатеричных символа), а не UUID. Поэтому первичный ключ — строка. Сам ID сессии (случайные 32 байта в `base64url`) в базу не попадает, он только у клиента в cookie.

**`Session.userId` — `@db.Uuid`.** Важно совпадение типа с `User.id`: оба `uuid`, иначе Postgres не создаст внешний ключ. Если бы в `User` был `uuid`, а тут `text`, миграция упала бы.

**`Session.expiresAt` — без default.** Срок жизни вычисляет `SessionService.createSession` (`Date.now() + 7 дней`). База не может знать, сколько живёт сессия.

**`onDelete: Cascade`.** Удаление пользователя уносит его сессии. Это удобно и в жизни (убрали аккаунт — убрали входы), и в тестах.

**`@@index([userId])`.** Поиск сессий по пользователю (`findMany({ where: { userId } })`) и каскадное удаление идут по этому полю. Без индекса Postgres сканировал бы всю таблицу `sessions`.

**`@@map`.** В коде `prisma.session`, `session.expiresAt`, в SQL `sessions`, `expires_at`.

---

## 8. Как менять схему

Порядок при изменении модели:

1. Поправить `schema.prisma`.
2. Создать миграцию:

```bash
npm run prisma:migrate -w @talanar/backend -- --name add_character_model
```

3. Открыть `prisma/migrations/<timestamp>_add_character_model/migration.sql` и прочитать SQL. Особенно если Prisma предлагает `DROP` или `ALTER ... NOT NULL` — это может стереть данные.
4. Проверить, что приложение собирается и тесты идут: `npm run lint && npm run typecheck -w @talanar/backend && npm test -w @talanar/backend`.
5. Закоммитить и схему, и новую папку миграции.
6. Задеплоить: на Vercel `prisma migrate deploy` применит миграцию к облачной базе при сборке.

Правила:

- **Миграции, которые уже в `develop` или на проде, не редактируют.** Ошиблись в новой, ещё нигде не применённой — удали её папку, поправь схему, создай заново. Уже применена — создавай следующую миграцию.
- **`migrate dev` — для локальной разработки.** Он может предложить сбросить базу (`--create-only`, `migrate reset`), если изменения несовместимы с данными.
- **`migrate deploy` — для прода и сборки.** Только применяет готовые миграции, схему не меняет.
- **`prisma db push`** быстро применяет схему без миграций — удобно для черновика, но не для проекта с историей миграций.
- **Переименование поля** Prisma видит как удаление старого и создание нового, и данные потеряются. Правильно: добавить новое поле, перенести данные, потом удалить старое (или пометить `@map` на старое имя столбца, если меняется только имя в коде).

---

## 9. Чтение данных

В коде клиент доступен как `this.prisma` (наш `PrismaService`). Все методы асинхронные — жди их через `await`.

### 9.1. Найти одну запись

```ts
// по уникальному полю (id или login)
const user = await this.prisma.user.findUnique({ where: { login } });

// то же, но ошибка P2025, если не найдено
const user = await this.prisma.user.findUniqueOrThrow({ where: { id } });

// первая подходящая запись, в том числе по неуникальному полю
const session = await this.prisma.session.findFirst({
  where: { userId, expiresAt: { gt: new Date() } },
  orderBy: { expiresAt: "desc" },
});
```

`findUnique` требует уникальное поле (`@id`, `@unique`, `@@unique`). Для фильтра по обычному полю используй `findFirst`.

### 9.2. Найти много записей

```ts
const sessions = await this.prisma.session.findMany({
  where: { userId },
  orderBy: { createdAt: "desc" },
  take: 20,
  skip: 0,
});
```

Параметры `findMany`:

| Параметр        | Смысл                                                    |
| --------------- | -------------------------------------------------------- |
| `where`         | условия фильтра                                          |
| `orderBy`       | сортировка: `{ поле: "asc" \| "desc" }` или список полей |
| `take` / `skip` | сколько взять и сколько пропустить (пагинация)           |
| `cursor`        | пагинация по курсору: `cursor: { id: lastId }, skip: 1`  |
| `distinct`      | убрать повторы по полю                                   |
| `select`        | вернуть только выбранные поля                            |
| `include`       | добавить связанные записи                                |

### 9.3. Условия фильтра

```ts
where: { login }                                // точное равенство
where: { login: { not: "master" } }             // не равно
where: { login: { in: ["master", "player"] } }  // одно из списка
where: { createdAt: { gte: weekAgo } }          // >=, lte <=, gt >, lt <
where: { login: { contains: "play" } }          // подстрока
where: { login: { startsWith: "play" } }        // начинается с
where: { login: { contains: "play", mode: "insensitive" } } // без учёта регистра
```

Логика:

```ts
where: {
  AND: [{ login: { startsWith: "p" } }, { createdAt: { gte: date } }];
}
where: {
  OR: [{ login: "master" }, { login: "player" }];
}
where: {
  NOT: {
    login: "admin";
  }
}
```

`AND` можно опустить, если просто перечислить поля в объекте: `where: { userId, expiresAt: { gt: now } }` читается как «и то, и это».

### 9.4. `select` и `include`

По умолчанию Prisma возвращает **все скалярные поля** модели. Связи не возвращаются, пока их не попросишь.

```ts
// только id и login
const users = await this.prisma.user.findMany({
  select: { id: true, login: true },
});

// пользователь со всеми сессиями
const userWithSessions = await this.prisma.user.findUnique({
  where: { id: userId },
  include: { sessions: true },
});

// пользователь с последними сессиями
const user = await this.prisma.user.findUnique({
  where: { id: userId },
  include: {
    sessions: {
      orderBy: { expiresAt: "desc" },
      take: 5,
      select: { expiresAt: true, createdAt: true },
    },
  },
});

// сессия с пользователем
const sessionWithUser = await this.prisma.session.findUnique({
  where: { idHash },
  include: { user: true },
});
```

Правила:

- `select` и `include` на одном уровне вместе не ставят.
- `select` возвращает только перечисленное, поэтому если нужен весь пользователь плюс связь — бери `include`.
- Не отдавай `passwordHash` в ответ API. Либо `select` без него, либо `toAuthUser` (как у нас: сервис собирает `AuthUser` из нужных полей).

### 9.5. Фильтр по связи

```ts
// пользователи, у которых есть живая сессия
const active = await this.prisma.user.findMany({
  where: {
    sessions: {
      some: { expiresAt: { gt: new Date() } },
    },
  },
});

// пользователи без единой сессии
const withoutSessions = await this.prisma.user.findMany({
  where: { sessions: { none: {} } },
});
```

---

## 10. Запись и удаление данных

### 10.1. `create`

```ts
const user = await this.prisma.user.create({
  data: { login, passwordHash },
});
```

`id` и `createdAt` можно не указывать: их подставит Prisma и база. Возвращается созданная запись целиком.

### 10.2. `createMany`

Вставить много строк одним запросом:

```ts
const result = await this.prisma.session.createMany({
  data: [
    { idHash: hash1, userId, expiresAt },
    { idHash: hash2, userId, expiresAt },
  ],
});
console.log(result.count); // сколько вставлено
```

`createMany` не возвращает сами записи (только `count`). `skipDuplicates: true` пропустит строки с дубликатами уникальных полей. Если нужны вставленные записи — есть `createManyAndReturn` (Postgres её поддерживает).

### 10.3. `update` и `updateMany`

```ts
// одна запись по уникальному полю
const user = await this.prisma.user.update({
  where: { id: userId },
  data: { login: newLogin },
});

// много записей по условию
const result = await this.prisma.session.updateMany({
  where: { userId, expiresAt: { lt: new Date() } },
  data: { expiresAt: new Date() },
});
```

`update` требует уникальное поле в `where` и бросает `P2025`, если запись не найдена. `updateMany` работает по любому фильтру и возвращает `{ count }`.

### 10.4. `upsert`

«Обнови или создай» — одним вызовом:

```ts
const user = await this.prisma.user.upsert({
  where: { login },
  update: {},
  create: { login, passwordHash },
});
```

- `where` — по уникальному полю;
- `update` — что поменять, если запись есть (`{}` — ничего не менять);
- `create` — что создать, если записи нет.

Так у нас создаётся демо-пользователь `master` в `AuthService.onModuleInit`. Повторный запуск сервера не падает и не плодит дубли. Под капотом Prisma делает SELECT и CREATE/UPDATE; при большой нагрузке два одновременных `upsert` могут столкнуться на уникальности (`P2002`) — тогда помогает повтор или `INSERT ... ON CONFLICT` через `$executeRaw`.

### 10.5. `delete` и `deleteMany`

```ts
// удалить одну запись по уникальному полю; нет записи — ошибка P2025
await this.prisma.session.delete({ where: { idHash } });

// удалить все подходящие; возвращает { count }
await this.prisma.session.deleteMany({ where: { idHash } });
await this.prisma.session.deleteMany({
  where: { expiresAt: { lte: new Date() } },
});
await this.prisma.session.deleteMany({ where: { userId } });
```

В `SessionService` мы используем `deleteMany`: выход из системы и поиск сессии не должны падать, если запись уже удалена.

При удалении пользователя:

```ts
await this.prisma.user.delete({ where: { id: userId } });
```

Сессии удалятся сами благодаря `onDelete: Cascade`. В коде об этом думать не надо.

### 10.6. Вложенные записи

Prisma умеет писать в связанные таблицы одним вызовом:

```ts
// создать пользователя вместе с сессией
const user = await this.prisma.user.create({
  data: {
    login,
    passwordHash,
    sessions: {
      create: { idHash, expiresAt },
    },
  },
  include: { sessions: true },
});

// добавить сессию существующему пользователю
await this.prisma.user.update({
  where: { id: userId },
  data: {
    sessions: { create: { idHash, expiresAt } },
  },
});

// удалить у пользователя все просроченные сессии
await this.prisma.user.update({
  where: { id: userId },
  data: {
    sessions: { deleteMany: { expiresAt: { lte: new Date() } } },
  },
});

// привязать существующую запись через connect (полезно для связей многие-ко-многим)
await this.prisma.game.update({
  where: { id: gameId },
  data: { players: { connect: { id: playerId } } },
});
```

Операции вложенной записи: `create`, `connect`, `connectOrCreate`, `update`, `upsert`, `delete`, `deleteMany`, `disconnect`, `set`.

В нашем коде вложенные записи не нужны: `SessionService` создаёт сессию отдельным `session.create`, и это проще читать.

---

## 11. Транзакции, агрегаты и ошибки

### 11.1. Транзакции

Транзакция — «всё или ничего». Два вида.

**1. Пакетная** — список операций, которые выполняются вместе:

```ts
const [user, sessions] = await this.prisma.$transaction([
  this.prisma.user.update({ where: { id: userId }, data: { login } }),
  this.prisma.session.deleteMany({ where: { userId } }),
]);
```

**2. Интерактивная** — функция, в которой можно читать результат и принимать решения:

```ts
await this.prisma.$transaction(async (tx) => {
  const session = await tx.session.findUnique({ where: { idHash } });

  if (!session) {
    return;
  }

  await tx.session.deleteMany({ where: { idHash } });
});
```

Внутри интерактивной транзакции используй `tx`, а не `this.prisma`, иначе запрос уйдёт вне транзакции.

Где пригодится у нас: например, «войти заново» — удалить старую сессию и создать новую одним действием. Сейчас `startSession` делает это двумя запросами подряд; это допустимо, потому что сбой между ними лишь оставит старую сессию удалённой, а пользователь всё равно получит новую.

### 11.2. Агрегаты и группировка

```ts
// число пользователей
const total = await this.prisma.user.count();

// число сессий у пользователя
const sessionCount = await this.prisma.session.count({ where: { userId } });

// агрегаты
const stats = await this.prisma.session.aggregate({
  where: { userId },
  _count: { _all: true },
  _max: { expiresAt: true },
  _min: { createdAt: true },
});

// группировка: сколько сессий у каждого пользователя
const grouped = await this.prisma.session.groupBy({
  by: ["userId"],
  _count: { userId: true },
});
```

### 11.3. Ошибки Prisma

Prisma бросает `Prisma.PrismaClientKnownRequestError` с кодом в поле `code`.

| Код     | Когда возникает                                             | Что делать                           |
| ------- | ----------------------------------------------------------- | ------------------------------------ |
| `P2002` | уникальное поле уже занято                                  | `409 Conflict` или повторить попытку |
| `P2025` | запись не найдена при `update`/`delete`/`findUniqueOrThrow` | `404 Not Found`                      |
| `P2003` | нарушен внешний ключ                                        | проверить связанную запись           |
| `P1001` | база недоступна                                             | `503 Service Unavailable`            |

Пример из `AuthService.register`:

```ts
try {
  const user = await this.prisma.user.create({
    data: { login, passwordHash: hashPassword(dto.password) },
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
```

`Prisma` импортируется из сгенерированного клиента: `import { Prisma } from "../generated/prisma/client.js"`.

### 11.4. Сырой SQL

Если Prisma-запрос не выражает нужное, есть `$queryRaw` (чтение) и `$executeRaw` (изменение). Параметры передавай через шаблонную строку — так Prisma сама их экранирует:

```ts
const rows = await this.prisma.$queryRaw<{ login: string }[]>`
  SELECT login FROM users WHERE login = ${login}
`;
const result = await this.prisma.$executeRaw`
  DELETE FROM sessions WHERE expires_at <= ${new Date()}
`;
```

Не собирай SQL склейкой строк с пользовательскими данными — это SQL-инъекция.

---

## 12. Рецепты для Таланара

**Демо-пользователь при старте** (`AuthService.onModuleInit`):

```ts
await this.prisma.user.upsert({
  where: { login: normalizeLogin(DEMO_USER_LOGIN) },
  update: {},
  create: {
    login: normalizeLogin(DEMO_USER_LOGIN),
    passwordHash: hashPassword(DEMO_USER_PASSWORD),
  },
});
```

Почему `upsert`, а не `create`: сервер стартует много раз, и повторный `create` упал бы с `P2002`.

**Регистрация:** `create` + обработка `P2002` → `409`. Уникальность проверяет база, поэтому гонка двух одновременных регистраций закончится тем, что один запрос получит `409`.

**Вход:** `findUnique({ where: { login } })`, затем `verifyPassword`. Если пользователя нет или пароль неверный — один и тот же `401 INVALID_CREDENTIALS`, чтобы не подсказывать, существует ли логин.

**Поиск пользователя по id для guard:** `findUnique({ where: { id: userId } })`, возвращаем `null`, если нет.

**Создание сессии:**

```ts
const sessionId = randomBytes(32).toString("base64url");
const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

await this.prisma.session.create({
  data: {
    idHash: hashSessionId(sessionId),
    userId,
    expiresAt,
  },
});
```

В базу уходит только хеш. Клиент получает `sessionId` в cookie и возвращает его при следующих запросах.

**Поиск сессии:** `findUnique({ where: { idHash } })`. Если `expiresAt` уже прошёл — `deleteMany` и `null`. Так база сама чистится от просроченных сессий по мере обращений.

**Удаление сессии:** `deleteMany({ where: { idHash } })`. Не падает, если сессии уже нет.

**Удаление пользователя, когда появится такой сценарий:** просто `user.delete({ where: { id } })`. Сессии уйдут по `onDelete: Cascade`. Если бы каскада не было, пришлось бы сначала делать `session.deleteMany({ where: { userId } })`.

**Очистка просроченных сессий по расписанию:** `session.deleteMany({ where: { expiresAt: { lte: new Date() } } })`.

**Пользователь с активными сессиями:**

```ts
const user = await this.prisma.user.findUnique({
  where: { id: userId },
  include: {
    sessions: {
      where: { expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    },
  },
});
```

**Фейк для тестов.** `src/testing/fakePrisma.ts` повторяет ровно те методы, которые использует код: `user.findUnique/create/upsert`, `session.create/findUnique/deleteMany`. Если в коде появится новый вызов (например, `update`), тесты подскажут, что фейк надо дополнить. Это полезное свойство: фейк показывает, от каких операций реально зависит сервис.

---

## 13. Частые ошибки и чек-лист

**Ошибки:**

| Ошибка                                                       | Причина                                                    | Как исправить                                               |
| ------------------------------------------------------------ | ---------------------------------------------------------- | ----------------------------------------------------------- |
| `Argument where of type ... needs at least one unique field` | `findUnique` с неуникальным полем                          | использовать `findFirst`                                    |
| `Unknown argument ...`                                       | опечатка в имени поля или `where`                          | смотреть подсказки типов, обновить клиент `prisma generate` |
| `P2002` не обрабатывается                                    | `create` без `catch`                                       | ловить `PrismaClientKnownRequestError`                      |
| `P2025` в `delete`                                           | запись уже удалена                                         | использовать `deleteMany`, если это нормально               |
| `Cannot return null for non-nullable`                        | в базе `NULL` в поле, которое TypeScript ждёт обязательным | привести схему и типы в соответствие                        |
| Модель изменилась, а типы старые                             | не запущен `prisma generate`                               | `npm run prisma:generate -w @talanar/backend`               |
| `PrismaClientInitializationError`                            | нет `DATABASE_URL`                                         | проверить `.env` или переменные Vercel                      |
| Данные пропали после миграции                                | переименование поля как drop + add                         | добавлять новое поле и переносить данные                    |

**Чек-лист при добавлении модели:**

- [ ] Имя модели в единственном числе, `@@map` на snake_case-множественное.
- [ ] Есть `@id`, для UUID — `@db.Uuid`.
- [ ] Поля camelCase с `@map`, обязательные без `?`, необязательные с `?`.
- [ ] Секреты хранятся хешами, а не открытым текстом.
- [ ] Внешние ключи того же типа, что и ключ родителя; есть `@@index` на них.
- [ ] `onDelete` и `onUpdate` заданы явно и осознанно.
- [ ] На бизнес-уникальность есть `@unique` или `@@unique`.
- [ ] Время создания — `createdAt @default(now())`.
- [ ] Сделана миграция с понятным именем, SQL прочитан.
- [ ] `npm run lint && npm run typecheck -w @talanar/backend && npm test -w @talanar/backend` проходят.
- [ ] Если нужны тесты без базы — фейк в `src/testing/fakePrisma.ts` дополнен.
