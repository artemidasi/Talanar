# Таланар. Почта пользователя

Курс-справочник: добавляем пользователю почту — от схемы и миграции до формы и тестов.

Здесь тот же порядок, что и в [курсе по базе данных](database.md): сначала зачем, потом что делать, потом как проверить. Код ты пишешь сам по шагам. Каждая глава заканчивается проверкой: не прошла проверка — не идём дальше.

Справочник по `schema.prisma` и запросам лежит в [prisma-schema.md](prisma-schema.md).

Общий пакет типов, констант, кодов ошибок, путей и схем валидации описан в [contracts.md](contracts.md). Часть кода курса ниже уже переведена на этот пакет; актуальные места отмечены в главах.

---

## Содержание

0. [Подготовка](#глава-0-подготовка)
1. [Схема и первая миграция (expand)](#глава-1-схема-и-первая-миграция-expand)
2. [Backend: константы и нормализация](#глава-2-backend-константы-и-нормализация)
3. [Backend: DTO, типы и сервис](#глава-3-backend-dto-типы-и-сервис)
4. [Backend: фейк Prisma и тесты](#глава-4-backend-фейк-prisma-и-тесты)
5. [Frontend: типы, ошибки, константы](#глава-5-frontend-типы-ошибки-константы)
6. [Frontend: форма и переводы](#глава-6-frontend-форма-и-переводы)
7. [Живая проверка](#глава-7-живая-проверка)
8. [Миграция contract: email обязателен](#глава-8-миграция-contract-email-обязателен)
9. [Шпаргалка и ошибки](#глава-9-шпаргалка-и-ошибки)

---

# Глава 0. Подготовка

## 0.1. Что добавляем

Сейчас у пользователя есть:

- `id` — UUID;
- `login` — уникальный логин;
- `passwordHash` — хеш пароля;
- `createdAt` — время создания.

Добавляем `email` — почту пользователя. Почта нужна для связи с игроком или мастером и как второй уникальный признак аккаунта.

Правила, которые мы принимаем в этом курсе:

- **Логин остаётся.** Вход по-прежнему идёт по логину и паролю. Вход по почте — отдельная задача, в этот курс не входит.
- **Почта нормализуется.** Храним в нижнем регистре без пробелов по краям: `Player@Example.com` → `player@example.com`. Так `Player@Example.com` и `player@example.com` — это один и тот же адрес, и база не пропустит дубль.
- **Почта уникальна.** Уникальность проверяет база через `@unique`, приложение переводит ошибку базы в понятный HTTP-ответ.
- **Почта обязательна для новых регистраций.** Но в базе колонка сначала будет необязательной (`NULL` разрешён): у старых строк почты нет.
- **Подтверждение почты, сброс пароля и смена почты не делаем.** Это следующие задачи. Сначала — чистое поле, миграция и форма.

## 0.2. Карта курса

| Глава | Что меняем                                 | Результат                                        |
| ----- | ------------------------------------------ | ------------------------------------------------ |
| 1     | `schema.prisma`, миграция `add_user_email` | колонка `email` и уникальный индекс в базе       |
| 2     | константы и `normalizeEmail`               | один способ приводить почту к одному виду        |
| 3     | `RegisterDto`, типы, `AuthService`         | API принимает и возвращает почту, ловит дубли    |
| 4     | `fakePrisma`, тесты backend                | тесты проверяют новый контракт без базы          |
| 5     | типы, ошибки и константы frontend          | frontend знает про `email`                       |
| 6     | форма регистрации, i18n, тесты frontend    | пользователь вводит почту, видит понятные ошибки |
| 7     | ручная проверка                            | всё работает вживую, в базе верные данные        |
| 8     | миграция `require_user_email`              | колонка `email` становится `NOT NULL`            |

## 0.3. Философия: expand → migrate → contract

Главный приём курса — **безопасное изменение схемы на живой базе**. В базе уже лежат пользователи: демо-мастер и, возможно, зарегистрированные тобой аккаунты. У них нет почты. Если просто добавить обязательную колонку `email TEXT NOT NULL`, миграция упадёт: базе нечего положить в новую колонку у старых строк. Если добавить колонку с заглушкой вроде `user-1@example.com`, мы выдумаем данные.

Поэтому изменение делим на три шага:

1. **Expand** (расширение) — добавляем колонку необязательной и уникальный индекс. Старый код продолжает работать, новый код уже может писать почту.
2. **Migrate** (перенос данных) — заполняем почту там, где знаем значение. Демо-мастеру ставим `master@example.com`. Новые пользователи получают почту из формы. Старые пользователи без почты остаются с `NULL`.
3. **Contract** (сжатие) — когда пустых строк не осталось, делаем колонку обязательной (`NOT NULL`). Это отдельная миграция и отдельный шаг, а не часть первого.

Почему так:

- **Старый и новый код работают одновременно.** Пока Vercel собирает новую версию, на проде ещё отвечает старая. Необязательная колонка никому не мешает.
- **Миграция не теряет и не выдумывает данные.** Заполняем только то, что знаем точно.
- **Каждый шаг можно проверить и откатить.** Это два маленьких изменения вместо одного рискованного.

Ещё два правила миграций:

- **Миграция — это файл в git.** Её не редактируют после того, как она ушла в `develop` или на прод. Ошибся в новой, ещё не применённой миграции — удали её папку, поправь схему и создай заново.
- **Схема и код меняются вместе, но база — раньше кода.** Сначала миграция применяется (`prisma migrate deploy`), потом стартует новый код.

## 0.4. Как проходить курс

1. Рабочая копия чистая: `git status` не показывает изменений (документацию можно закоммитить отдельно или оставить как есть).
2. Локальная база запущена: `docker compose up -d`, статус `healthy`.
3. `apps/backend/.env` на месте, миграции применены.
4. После каждой главы — проверка из её последнего раздела. Команды запускай из корня репозитория.

---

# Глава 1. Схема и первая миграция (expand)

## 1.1. Почему `email` сначала необязательный

В `apps/backend/prisma/schema.prisma` модель `User` сейчас выглядит так:

```prisma
model User {
  id           String    @id @default(uuid()) @db.Uuid
  login        String    @unique
  passwordHash String    @map("password_hash")
  createdAt    DateTime  @default(now()) @map("created_at")
  sessions     Session[]

  @@map("users")
}
```

Добавляем поле:

```prisma
  email        String?   @unique @map("email")
```

Разберём каждую часть:

- `String?` — знак вопроса значит «необязательное поле». В SQL колонка получается `TEXT` без `NOT NULL`. Старые строки получают `NULL`.
- `@unique` — Prisma создаёт уникальный индекс. В Postgres уникальный индекс на необязательной колонке разрешает **сколько угодно `NULL`** (пустая почта не считается дублем), но запрещает два одинаковых непустых значения.
- `@map("email")` — поле в коде называется `email`, столбец в базе тоже `email`. `@map` здесь формально совпадает с именем, но правило проекта — явно писать snake_case-имя столбца для всех полей.

Почему не `@default`? Почту нельзя придумать за пользователя. `@default(now())` или `@default(uuid())` — это значения, которые генерирует код или база; для почты такого значения нет.

## 1.2. Создаём миграцию без применения

Обычная команда `prisma migrate dev` сразу создаёт SQL и применяет его. Нам нужно сначала посмотреть SQL и добавить в него перенос данных. Поэтому используем флаг `--create-only`:

```bash
npm run prisma:migrate -w @talanar/backend -- --name add_user_email --create-only
```

Что произойдёт:

1. Prisma сравнит `schema.prisma` с базой.
2. Создаст папку `apps/backend/prisma/migrations/<timestamp>_add_user_email/` с файлом `migration.sql`.
3. **Не применит** его к базе. Клиент Prisma тоже ещё не пересоздан.

Открой новый `migration.sql`. Prisma должна сгенерировать примерно такое:

```sql
-- AlterTable
ALTER TABLE "users" ADD COLUMN "email" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
```

Прочитай SQL глазами. Здесь всё безопасно: колонка необязательная, данные не меняются, уникальный индекс создаётся по пустой колонке.

## 1.3. Добавляем перенос данных (backfill)

Теперь руками допиши в тот же `migration.sql` перенос почты демо-мастера:

```sql
-- Backfill demo user
UPDATE "users"
SET "email" = 'master@example.com'
WHERE "login" = 'master' AND "email" IS NULL;
```

Почему именно в миграции, а не в коде при старте:

- Миграция выполняется **один раз** на каждом окружении: локально, на проде, у коллеги. Код при старте выполнялся бы при каждом запуске.
- Почта — это данные. Их место — в базе, а не в `onModuleInit`.
- Условие `AND "email" IS NULL` делает оператор безопасным: если у мастера уже есть почта, мы её не перезапишем. Это называется **идемпотентность**: повторный запуск не меняет результат.

Почему `master@example.com`? Домен `example.com` зарезервирован международным стандартом для примеров и документации (RFC 2606). Он не настоящий ящик и никому не принадлежит. В коде эта же почта будет константой `DEMO_USER_EMAIL`.

Важная тонкость: на **чистой** базе миграции применяются до старта приложения. В этот момент пользователя `master` ещё нет, поэтому `UPDATE` обновит 0 строк. Потом `AuthService.onModuleInit` создаст мастера сразу с почтой. А на **существующей** базе `master` уже есть — и `UPDATE` заполнит ему почту. Оба варианта работают.

## 1.4. Применяем миграцию

```bash
npm run prisma:migrate -w @talanar/backend
```

Команда без `--name` и без `--create-only`:

1. Применит готовую миграцию к локальной базе.
2. Запишет факт применения в `_prisma_migrations`.
3. Пересоздаст клиент Prisma в `src/generated/prisma` — теперь в типах `User` появилось поле `email: string | null`.

Если `prisma migrate dev` дополнительно предложит что-то применить или перегенерирует клиент — это нормально: схема и база совпадают.

## 1.5. Проверка главы 1

Смотрим структуру таблицы:

```bash
docker exec talanar-db psql -U talanar -d talanar -c '\d users'
```

Ожидаем:

- колонку `email` типа `text`, **без** `not null`;
- уникальный индекс `users_email_key` по `email`;
- остальные колонки и первичный ключ без изменений.

Смотрим данные:

```bash
docker exec talanar-db psql -U talanar -d talanar -c 'select login, email from users;'
```

Ожидаем: у `master` стоит `master@example.com`, у остальных пользователей (если есть) — `NULL` или пусто.

Смотрим список миграций:

```bash
docker exec talanar-db psql -U talanar -d talanar -c 'select migration_name, finished_at from _prisma_migrations order by started_at;'
```

Ожидаем две записи: `init` и `add_user_email` с заполненным `finished_at`.

И `git status`: в изменениях должны быть `schema.prisma` и новая папка миграции. Их коммитим вместе, когда пройдёшь весь курс или когда захочешь зафиксировать этап.

---

# Глава 2. Backend: константы и нормализация

## 2.1. Правило: нормализация один раз, на границе

Почта приходит от пользователя в любом виде: `Player@Example.com`, `PLAYER@example.com`, `player@example.com`. Хранить надо один вариант — в нижнем регистре и без пробелов по краям. Иначе уникальный индекс не спасёт: `Player@Example.com` и `player@example.com` — разные строки, и в базе появятся два аккаунта с одной почтой на самом деле.

Где нормализовать? На **границе** приложения — в сервисе, сразу после проверки DTO. Не в компоненте формы (frontend не единственный клиент API), не в базе (триггеры сложнее поддерживать).

В проекте уже есть такой же приём для логина: `normalizeLogin` в `auth.utils.ts`. Делаем для почты симметрично.

Важно: у `login` правило другое — только латиница, цифры и подчёркивание, поэтому `toLowerCase` там безопасен. У почты локальная часть формально может быть чувствительна к регистру, но на практике все крупные почтовые сервисы считают `User@example.com` и `user@example.com` одним адресом. Для учебного проекта одного `toLowerCase` достаточно. В разделе 9.3 есть пометка про строгий вариант.

## 2.2. Константы

Файл `apps/backend/src/auth/auth.constants.ts`. Добавь:

```ts
export const AUTH_EMAIL_MAX_LENGTH = 254;

export const DEMO_USER_LOGIN = "master";
export const DEMO_USER_EMAIL = "master@example.com";
export const DEMO_USER_PASSWORD = "talanar123";
```

Почему 254: это максимальная длина адреса электронной почты по стандарту (64 символа на имя пользователя + `@` + до 189 символов на домен). Ограничение нужно, чтобы в поле не прислали мегабайт текста.

Почему константа, а не число в DTO: то же число нужно во frontend-валидации и в сообщении об ошибке. Константа с именем объясняет смысл числа.

## 2.3. `normalizeEmail`

Файл `apps/backend/src/auth/auth.utils.ts`. Рядом с `normalizeLogin` добавь:

```ts
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
```

Симметрия с логином: две маленькие чистые функции, без зависимостей от Nest и Prisma. Их легко читать и тестировать.

**Проверка главы 2:** открой `auth.constants.ts` и `auth.utils.ts` и убедись, что старые экспорты не тронуты. Typecheck будет в конце главы 3 — сейчас код ещё не использует новые функции.

---

# Глава 3. Backend: DTO, типы и сервис

Здесь три слоя: **DTO** (что принимаем), **типы** (что обещаем клиенту), **сервис** (что делаем с базой). Меняем все три и не смешиваем их роли.

## 3.1. DTO регистрации

> **Актуальное состояние.** DTO остались классами с декораторами, но правила проверки теперь берутся из общих zod-схем пакета `@talanar/contracts` через `@MatchesContractField`. Подробности — в [contracts.md](contracts.md). Код ниже показывает исходный шаг курса.

Файл `apps/backend/src/auth/dto/register.dto.ts`. Добавь поле `email`:

```ts
import { IsEmail, IsString, Length, Matches, MaxLength } from "class-validator";

import {
  AUTH_EMAIL_MAX_LENGTH,
  AUTH_LOGIN_MAX_LENGTH,
  AUTH_LOGIN_MIN_LENGTH,
  AUTH_LOGIN_PATTERN,
  AUTH_PASSWORD_MAX_LENGTH,
  AUTH_PASSWORD_MIN_LENGTH,
} from "../auth.constants.js";

export class RegisterDto {
  @IsString({ message: "login must be a string" })
  @Length(AUTH_LOGIN_MIN_LENGTH, AUTH_LOGIN_MAX_LENGTH, {
    message: `login must be between ${AUTH_LOGIN_MIN_LENGTH} and ${AUTH_LOGIN_MAX_LENGTH} characters`,
  })
  @Matches(AUTH_LOGIN_PATTERN, {
    message: "login must contain only letters, digits and underscore",
  })
  login!: string;

  @IsString({ message: "email must be a string" })
  @MaxLength(AUTH_EMAIL_MAX_LENGTH, {
    message: `email must be at most ${AUTH_EMAIL_MAX_LENGTH} characters`,
  })
  @IsEmail({}, { message: "email must be a valid email address" })
  email!: string;

  @IsString({ message: "password must be a string" })
  @Length(AUTH_PASSWORD_MIN_LENGTH, AUTH_PASSWORD_MAX_LENGTH, {
    message: `password must be between ${AUTH_PASSWORD_MIN_LENGTH} and ${AUTH_PASSWORD_MAX_LENGTH} characters`,
  })
  password!: string;
}
```

Что важно:

- `@IsEmail({}, { message: ... })` — первый аргумент это опции проверки, второй — текст ошибки. Пустой объект `{}` — стандартные правила проверки.
- `@MaxLength` стоит до `@IsEmail`: сначала отсекаем слишком длинную строку, потом проверяем формат.
- DTO не нормализует почту. Должна ли нормализация быть здесь через `@Transform`? Можно, но тогда валидация и изменение данных смешиваются в одном месте, а `class-transformer` уже включён только ради `transform: true`. Мы держим один явный шаг нормализации в сервисе — его видно при чтении `AuthService`. Если пользователь введёт пробел по краям, `@IsEmail` его не пропустит и вернёт `400` — это нормально, форма на frontend тоже обрезает пробелы.
- **DTO — единственное место, которое проверяет вход.** Frontend-валидация нужна для удобства, но доверять ей нельзя: запрос можно отправить мимо формы.

## 3.2. Типы API

> **Актуальное состояние.** `AuthUser` и `AuthResponse` лежат в `packages/contracts/src/auth/auth.types.ts`, а `RegisterRequest` и `LoginRequest` выводятся из zod-схем в `packages/contracts/src/auth/auth.schemas.ts`. В `apps/backend/src/auth/auth.types.ts` остался только `SessionRecord`. См. [contracts.md](contracts.md).

Исходный вариант шага курса, когда типы ещё лежали на backend:

```ts
export type AuthUser = {
  id: string;
  login: string;
  email: string | null;
  createdAt: string;
};

export type RegisterRequest = {
  login: string;
  email: string;
  password: string;
};

export type LoginRequest = {
  login: string;
  password: string;
};

export type AuthResponse = {
  user: AuthUser;
};

export type AuthErrorCode =
  | "INVALID_CREDENTIALS"
  | "LOGIN_ALREADY_EXISTS"
  | "EMAIL_ALREADY_EXISTS"
  | "UNAUTHORIZED"
  | "VALIDATION_ERROR";
```

Почему у `AuthUser.email` тип `string | null`:

- В базе колонка сейчас необязательная, старые пользователи без почты возвращают `null`.
- Тип честно отражает данные: если написать `email: string`, TypeScript будет уверять, что почта есть всегда, и однажды в ответ уедет `null` под видом строки.
- После главы 8 (contract) этот тип можно сузить до `string` — и компилятор сам найдёт все места, где `null` ещё возможен.

`RegisterRequest` на backend сейчас не используется контроллером (там `RegisterDto`), но лежит рядом с остальными типами API. Обнови его, чтобы описание запроса не врало.

## 3.3. `AuthService`

Файл `apps/backend/src/auth/auth.service.ts`. Импорты:

```ts
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { OnModuleInit } from "@nestjs/common";

import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  DEMO_USER_EMAIL,
  DEMO_USER_LOGIN,
  DEMO_USER_PASSWORD,
} from "./auth.constants.js";
import type { AuthUser } from "./auth.types.js";
import {
  hashPassword,
  normalizeEmail,
  normalizeLogin,
  verifyPassword,
} from "./auth.utils.js";
import type { LoginDto } from "./dto/login.dto.js";
import type { RegisterDto } from "./dto/register.dto.js";
```

Тип записи из базы:

```ts
type UserRecord = {
  id: string;
  login: string;
  email: string | null;
  createdAt: Date;
};
```

Демо-пользователь:

```ts
  async onModuleInit(): Promise<void> {
    const login = normalizeLogin(DEMO_USER_LOGIN);

    await this.prisma.user.upsert({
      where: { login },
      update: {},
      create: {
        login,
        email: DEMO_USER_EMAIL,
        passwordHash: hashPassword(DEMO_USER_PASSWORD),
      },
    });
  }
```

Обрати внимание на `update: {}`. Мы **не** пишем `update: { email: DEMO_USER_EMAIL }`. Иначе каждый старт сервера перезаписывал бы почту мастера. Существующей строке почту один раз поставила миграция из главы 1, а новой строке — `create`.

Регистрация:

```ts
  async register(dto: RegisterDto): Promise<AuthUser> {
    const login = normalizeLogin(dto.login);
    const email = normalizeEmail(dto.email);

    try {
      const user = await this.prisma.user.create({
        data: {
          login,
          email,
          passwordHash: hashPassword(dto.password),
        },
      });

      return this.toAuthUser(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        const conflictField = await this.findConflictField(login, email);

        if (conflictField === "email") {
          throw new ConflictException({
            code: "EMAIL_ALREADY_EXISTS",
            message: "A user with this email already exists",
          });
        }

        throw new ConflictException({
          code: "LOGIN_ALREADY_EXISTS",
          message: "A user with this login already exists",
        });
      }

      throw error;
    }
  }

  private async findConflictField(
    login: string,
    email: string,
  ): Promise<"login" | "email"> {
    const userByLogin = await this.prisma.user.findUnique({ where: { login } });

    if (userByLogin) {
      return "login";
    }

    const userByEmail = await this.prisma.user.findUnique({ where: { email } });

    return userByEmail ? "email" : "login";
  }
```

Почему так, а не «проверить логин и почту перед `create`»:

- Проверка «есть ли такой» отдельным запросом создаёт **гонку**: два одновременных запроса оба увидят «свободно» и оба попытаются создать пользователя. Уникальный индекс базы всё равно остановит второй, но ошибка будет некрасивая.
- Мы по-прежнему полагаемся на **базу** как на источник правды: `create` — и только он решает, можно ли вставить строку. `P2002` — код Prisma «нарушено ограничение уникальности».

## 3.4. Почему `P2002` уточняем запросом

В Prisma 6 при нарушении `@unique` ошибка `P2002` содержала в `meta.target` имя поля: `["login"]` или `["email"]`. В Prisma 7 с драйвер-адаптером `@prisma/adapter-pg` это изменилось: `meta.target` может быть `undefined`, а имя ограничения лежит во вложенных полях `meta.driverAdapterError`, формат которых зависит от адаптера и не является публичным API Prisma. Если код начнёт читать эти внутренности, он сломается при обновлении Prisma.

Поэтому делаем просто и надёжно:

1. Поймали `P2002` — значит, конфликт точно есть.
2. Одним `findUnique` смотрим, занят ли логин. Если да — это конфликт логина.
3. Иначе смотрим, занята ли почта. Если да — конфликт почты.
4. Если случилась странная гонка (например, строку успели удалить между ошибкой и проверкой), возвращаем `LOGIN_ALREADY_EXISTS` как безопасный вариант по умолчанию.

Два запроса выполняются **только на пути ошибки**, то есть редко. В обычной регистрации лишних запросов нет. И код не зависит от того, как Prisma 7 называет ограничения внутри.

Ещё вариант — сделать один код ошибки `USER_ALREADY_EXISTS` и не различать поля. Это проще, но пользователю сообщение «логин или почта уже заняты» менее понятно. Мы выбираем точность: разные коды — разные сообщения в форме.

`toAuthUser`:

```ts
  private toAuthUser(user: UserRecord): AuthUser {
    return {
      id: user.id,
      login: user.login,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
    };
  }
```

`toAuthUser` — граница между базой и API. Он собирает только безопасные поля: `passwordHash` в ответ попасть не может, потому что его здесь просто нет.

## 3.5. Проверка главы 3

```bash
npm run typecheck -w @talanar/backend
```

Ожидаем: ошибок нет. Если TypeScript ругается на `email` в `prisma.user.create` — значит, клиент не пересоздан: вернись к главе 1 и примени миграцию (`npm run prisma:migrate -w @talanar/backend`) или выполни `npm run prisma:generate -w @talanar/backend`.

---

# Глава 4. Backend: фейк Prisma и тесты

Тесты backend не требуют базы. Вместо настоящего `PrismaService` они получают фейк `createFakePrisma()` с `Map` внутри. Важное правило: **фейк должен повторять контракт реальной базы**, иначе тесты будут зелёными, а прод — сломанным. Добавили `@unique` на `email` в схеме — значит, и фейк должен кидать `P2002` при дубле почты.

## 4.1. Обновляем `fakePrisma`

Файл `apps/backend/src/testing/fakePrisma.ts`.

Тип строки:

```ts
type UserRow = {
  id: string;
  login: string;
  email: string | null;
  passwordHash: string;
  createdAt: Date;
};
```

Поиск:

```ts
const findUser = (where: {
  id?: string;
  login?: string;
  email?: string;
}): UserRow | null => {
  for (const user of users.values()) {
    if (where.id !== undefined && user.id === where.id) {
      return user;
    }
    if (where.login !== undefined && user.login === where.login) {
      return user;
    }
    if (where.email !== undefined && user.email === where.email) {
      return user;
    }
  }
  return null;
};
```

Создание:

```ts
const createUser = (data: {
  login: string;
  email: string | null;
  passwordHash: string;
}): UserRow => {
  if (findUser({ login: data.login })) {
    throw new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
      code: "P2002",
      clientVersion: "7.10.1",
    });
  }

  if (data.email !== null && findUser({ email: data.email })) {
    throw new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
      code: "P2002",
      clientVersion: "7.10.1",
    });
  }

  const user: UserRow = {
    id: randomUUID(),
    login: data.login,
    email: data.email,
    passwordHash: data.passwordHash,
    createdAt: new Date(),
  };
  users.set(user.id, user);
  return user;
};
```

`findUnique`:

```ts
      findUnique: async ({
        where,
      }: {
        where: { id?: string; login?: string; email?: string };
      }) => findUser(where),
```

`create` и `upsert`:

```ts
      create: async ({
        data,
      }: {
        data: { login: string; email: string | null; passwordHash: string };
      }) => createUser(data),
      upsert: async ({
        where,
        create,
      }: {
        where: { login: string };
        create: { login: string; email: string | null; passwordHash: string };
      }) => findUser(where) ?? createUser(create),
```

Обрати внимание: фейк **не** проверяет формат почты и **не** нормализует её. Это работа DTO и `AuthService`. Фейк проверяет только то, что делает база: уникальность.

## 4.2. Обновляем тесты `AuthService`

Файл `apps/backend/src/auth/auth.service.spec.ts`. В импорт констант добавь `DEMO_USER_EMAIL`.

В существующих тестах, где вызывается `register`, добавь `email`. Например, тест про дубликат логина:

```ts
it("registers a new user and rejects a duplicate login", async () => {
  const { authService } = createAuthService();
  const user = await authService.register({
    login: "New_Player",
    email: "Player@Example.com",
    password: "secret123",
  });

  expect(user.login).toBe("new_player");
  expect(user.email).toBe("player@example.com");
  await expect(
    authService.register({
      login: "new_player",
      email: "another@example.com",
      password: "secret123",
    }),
  ).rejects.toBeInstanceOf(ConflictException);
});
```

Тест про хеш пароля:

```ts
const user = await authService.register({
  login: "hash_check",
  email: "hash_check@example.com",
  password: "secret123",
});
```

В тест про демо-пользователя добавь проверку почты:

```ts
expect(user.login).toBe(DEMO_USER_LOGIN);
expect(user.email).toBe(DEMO_USER_EMAIL);
```

И добавь новый тест — дубль почты при другом логине:

```ts
it("rejects a duplicate email", async () => {
  const { authService } = createAuthService();
  await authService.register({
    login: "first_player",
    email: "player@example.com",
    password: "secret123",
  });

  await expect(
    authService.register({
      login: "second_player",
      email: "Player@Example.com",
      password: "secret123",
    }),
  ).rejects.toBeInstanceOf(ConflictException);
});
```

Почему во втором запросе почта написана с большой буквы: тест заодно проверяет, что нормализация работает и `Player@Example.com` конфликтует с `player@example.com`.

Заодно в первом тесте `expect(user.email).toBe("player@example.com")` проверяет нормализацию при регистрации.

`auth.controller.spec.ts` менять не нужно: вход и сессии почту не используют, а демо-пользователя создаёт `AuthService.onModuleInit` уже с почтой.

## 4.3. Проверка главы 4

```bash
npm run typecheck -w @talanar/backend
npm test -w @talanar/backend
npm run lint
```

Ожидаем:

- typecheck — без ошибок;
- тесты — все зелёные, включая новый про дубль почты;
- lint — без новых предупреждений (если oxlint ругается на форматирование импортов или пустые строки, запусти `npm run lint:fix` и проверь глазами, что изменилось только то, что нужно).

Если тест на дубль почты падает с `ConflictException`, но код ответа не тот — проверь `findConflictField`: при конфликте почты `findUnique({ where: { login } })` должен вернуть `null`, а `findUnique({ where: { email } })` — пользователя.

---

# Глава 5. Frontend: типы, ошибки, константы

Frontend и backend теперь берут общие типы, константы, коды ошибок, пути и схемы валидации из пакета `@talanar/contracts`. Подробно пакет и правила валидации описаны в [contracts.md](contracts.md).

## 5.1. Типы

Общие типы лежат в `@talanar/contracts/auth`: `AuthUser`, `AuthResponse`, `LoginRequest`, `RegisterRequest`, `AuthErrorCode`, `AuthErrorResponse`. Frontend импортирует их через `@/entities/auth`, поэтому дублей в приложении нет.

Файл `apps/frontend/src/entities/auth/model/auth.types.ts` теперь содержит только клиентский тип:

```ts
import type { AuthErrorCode } from "@talanar/contracts/auth";

export type AuthClientErrorCode =
  AuthErrorCode | "NETWORK_ERROR" | "UNKNOWN_ERROR";
```

`LoginRequest` не меняется: вход всё ещё по логину и паролю.

## 5.2. Константы и сообщения об ошибках

Лимиты и шаблон логина лежат в `packages/contracts/src/auth/auth.constants.ts` и экспортируются из `@/entities/auth`.

Файл `apps/frontend/src/entities/auth/model/auth.constants.ts` хранит связь кодов ошибок с переводами:

```ts
export const AUTH_ERROR_MESSAGES: Record<AuthClientErrorCode, string> = {
  INVALID_CREDENTIALS: "auth.errors.invalidCredentials",
  LOGIN_ALREADY_EXISTS: "auth.errors.loginAlreadyExists",
  EMAIL_ALREADY_EXISTS: "auth.errors.emailAlreadyExists",
  UNAUTHORIZED: "auth.errors.unauthorized",
  VALIDATION_ERROR: "auth.errors.validationError",
  NETWORK_ERROR: "auth.errors.networkError",
  UNKNOWN_ERROR: "auth.errors.unknownError",
};

export type AuthFormValidationError =
  AuthValidationError | "confirmRequired" | "confirmMismatch";

export const AUTH_VALIDATION_MESSAGE_KEYS: Record<
  AuthFormValidationError,
  string
> = {
  loginRequired: "auth.errors.loginRequired",
  loginLength: "auth.errors.loginLength",
  loginFormat: "auth.errors.loginFormat",
  emailRequired: "auth.errors.emailRequired",
  emailLength: "auth.errors.emailLength",
  emailInvalid: "auth.errors.emailInvalid",
  passwordRequired: "auth.errors.passwordRequired",
  passwordLength: "auth.errors.passwordLength",
  confirmRequired: "auth.errors.confirmRequired",
  confirmMismatch: "auth.errors.confirmMismatch",
};
```

`AUTH_ERROR_MESSAGES` типизирован как `Record<AuthClientErrorCode, string>`: если добавил код ошибки в тип, но забыл сообщение — TypeScript укажет на ошибку. `AUTH_VALIDATION_MESSAGE_KEYS` переводит коды ошибок zod-схем в ключи i18n; `getAuthValidationMessageKey` в `auth.utils.ts` выбирает ключ и даёт запасной `auth.errors.validationError`.

## 5.3. Экспорт из сущности

Файл `apps/frontend/src/entities/auth/index.ts` реэкспортирует типы и константы из `@talanar/contracts/auth`, а также клиентские константы и функции перевода ошибок:

- `AuthUser`, `AuthResponse`, `LoginRequest`, `RegisterRequest`, `AuthErrorCode`;
- `AUTH_EMAIL_MAX_LENGTH`, `AUTH_LOGIN_MIN_LENGTH`, `AUTH_LOGIN_MAX_LENGTH`, `AUTH_LOGIN_PATTERN`, `AUTH_PASSWORD_MIN_LENGTH`, `AUTH_PASSWORD_MAX_LENGTH`;
- `AUTH_ERROR_MESSAGES`, `AUTH_VALIDATION_MESSAGE_KEYS`, `getAuthErrorCode`, `getAuthValidationMessageKey`.

Форма импортирует всё только через `@/entities/auth`, а не из внутренних файлов. Это правило FSD: слой feature не залезает внутрь чужой сущности.

---

# Глава 6. Frontend: форма и переводы

## 6.1. Тип, значения и схема формы

Файл `apps/frontend/src/features/auth-register/ui/registerForm.types.ts`:

```ts
import type { RegisterRequest } from "@/entities/auth";

export type RegisterFormValues = RegisterRequest & {
  confirmPassword: string;
};
```

Файл `registerForm.constants.ts`:

```ts
import type { RegisterFormValues } from "./registerForm.types";

export const INITIAL_REGISTER_FORM_VALUES: RegisterFormValues = {
  login: "",
  email: "",
  password: "",
  confirmPassword: "",
};
```

Файл `registerForm.utils.ts`:

```ts
import {
  authEmailSchema,
  authLoginSchema,
  authPasswordSchema,
} from "@talanar/contracts/auth";
import { z } from "zod";

export const registerFormSchema = z
  .object({
    login: z.string().trim().pipe(authLoginSchema),
    email: z.string().trim().pipe(authEmailSchema),
    password: authPasswordSchema,
    confirmPassword: z.string().min(1, "confirmRequired"),
  })
  .refine((values) => values.confirmPassword === values.password, {
    message: "confirmMismatch",
    path: ["confirmPassword"],
  });
```

Правила полей берутся из общих zod-схем пакета `@talanar/contracts/auth`. В схеме лежат **коды ошибок** (`confirmRequired`, `confirmMismatch`, коды из контракта), а не готовый текст. `getAuthValidationMessageKey` переводит код в ключ i18n, а текст живёт в `ru.constants.ts` и `en.constants.ts`. `.trim()` обрезает пробелы до проверки — в отличие от backend DTO, здесь это удобно пользователю. Поле `confirmPassword` есть только на frontend и в API не уходит. Подробности — в [contracts.md](contracts.md).

## 6.2. Форма

Файл `apps/frontend/src/features/auth-register/ui/registerForm.tsx`. Форма подключает общую схему через `zodResolver(registerFormSchema)` из `@hookform/resolvers/zod`.

В `submitForm` добавь почту:

```ts
const submitForm = handleSubmit(async (values): Promise<void> => {
  await store.register({
    login: values.login,
    email: values.email,
    password: values.password,
  });
});
```

После поля `login` добавь новое поле:

```tsx
<Controller
  control={control}
  name="email"
  render={({ field }) => (
    <TextField
      {...field}
      fullWidth
      required
      type="email"
      autoComplete="email"
      label={t("auth.fields.email.label")}
      placeholder={t("auth.fields.email.placeholder")}
      error={Boolean(errors.email)}
      helperText={
        errors.email?.message
          ? t(getAuthValidationMessageKey(errors.email.message))
          : undefined
      }
    />
  )}
/>
```

Детали, которые важны:

- `type="email"` — на телефоне откроется клавиатура с `@`, браузер подскажет сохранённые адреса. Это удобство, не замена проверке: `noValidate` у формы отключает встроенную браузерную валидацию, всё решают zod-схема формы и backend.
- `autoComplete="email"` — менеджер паролей поймёт, что это почта.
- Ошибка показывается тем же способом, что у логина: `helperText` переводит код из `errors.email.message` в ключ i18n через `getAuthValidationMessageKey`.
- Ошибка от сервера (`EMAIL_ALREADY_EXISTS`) показывается в общем `Alert` над формой — она уже работает через `AUTH_ERROR_MESSAGES`.

## 6.3. Переводы

Файл `apps/frontend/src/shared/i18n/locales/ru.constants.ts`.

В `auth.fields` после `login` добавь:

```ts
      email: {
        label: "Почта",
        placeholder: "Например, master@example.com",
      },
```

В `auth.register.lead` обнови текст:

```ts
      lead: "Придумайте логин, укажите почту и пароль. Аккаунт нужен для работы с сессиями и персонажами.",
```

В `auth.errors` добавь:

```ts
      emailRequired: "Укажите почту.",
      emailLength: "Почта должна быть не длиннее 254 символов.",
      emailInvalid: "Укажите почту в формате name@example.com.",
      emailAlreadyExists: "Пользователь с такой почтой уже существует.",
```

Файл `en.constants.ts` — то же самое на английском:

```ts
      email: {
        label: "Email",
        placeholder: "For example, master@example.com",
      },
```

```ts
      lead: "Choose a login, enter an email and a password. An account is needed to work with sessions and characters.",
```

```ts
      emailRequired: "Enter an email.",
      emailLength: "Email must be at most 254 characters long.",
      emailInvalid: "Enter an email in the name@example.com format.",
      emailAlreadyExists: "A user with this email already exists.",
```

Тип `TranslationSchema` строится из `ru`, а `en` должен ему соответствовать. Забытый ключ в `en` — ошибка TypeScript, а не пустая строка на сайте.

## 6.4. Тесты, где создаётся `AuthUser`

Тип `AuthUser` получил обязательное поле `email`, поэтому все тестовые объекты пользователя нужно дополнить. Найди их так:

```bash
grep -rn "createdAt: new Date" apps/frontend/src
```

Сейчас это два файла:

- `apps/frontend/src/pages/account/ui/accountPage.test.tsx`;
- `apps/frontend/src/pages/about/ui/aboutPage.test.tsx`.

В объект пользователя добавь:

```ts
      email: "master@example.com",
```

Больше в этих тестах ничего менять не нужно: они проверяют навигацию и заголовки, а не почту.

## 6.5. Проверка главы 6

```bash
npm run typecheck -w @talanar/frontend
npm test -w @talanar/frontend
npm run lint
npx prettier --check "{apps,packages}/**/*.{ts,tsx,mts,js}"
```

Ожидаем: typecheck чистый, тесты зелёные, lint без новых предупреждений, Prettier без замечаний. Если Prettier ругается — `npm run lint:fix`, затем снова проверки.

---

# Глава 7. Живая проверка

Проверяем не моками, а настоящими запросами и настоящей базой.

## 7.1. Запуск

Убедись, что база запущена, затем:

```bash
npm run dev
```

Backend на `http://localhost:3000/api`, frontend на `http://localhost:5173`.

## 7.2. Регистрация через API

В отдельном терминале из корня:

```bash
curl -i -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"login":"player1","email":"Player1@Example.com","password":"secret123"}'
```

Ожидаем:

- статус `201 Created`;
- в JSON `user.email` равно `player@example.com` — сработала нормализация;
- в ответе нет `passwordHash`.

## 7.3. Проверка в базе

```bash
docker exec talanar-db psql -U talanar -d talanar -c 'select login, email from users order by created_at;'
```

Ожидаем:

- у `master` — `master@example.com` (из миграции, если аккаунт существовал до неё);
- у `player1` — `player@example.com`.

## 7.4. Проверка конфликтов

Тот же логин, другая почта:

```bash
curl -i -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"login":"player1","email":"other@example.com","password":"secret123"}'
```

Ожидаем `409 Conflict` и код `LOGIN_ALREADY_EXISTS`.

Другой логин, та же почта в другом регистре:

```bash
curl -i -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"login":"player2","email":"PLAYER@example.com","password":"secret123"}'
```

Ожидаем `409 Conflict` и код `EMAIL_ALREADY_EXISTS`.

Невалидная почта:

```bash
curl -i -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"login":"player3","email":"not-an-email","password":"secret123"}'
```

Ожидаем `400 Bad Request` и код `VALIDATION_ERROR`.

## 7.5. Проверка в браузере

1. Открой `http://localhost:5173/account?mode=register` (вкладка «Регистрация»).
2. Введи логин, почту, пароль и подтверждение. Убедись, что поле «Почта» на месте.
3. Отправь форму с неверной почтой — должна появиться подсказка «Укажите почту в формате name@example.com.».
4. Зарегистрируй пользователя с почтой, которая уже занята, — должен появиться красный `Alert` «Пользователь с такой почтой уже существует.».
5. Зарегистрируй нового пользователя — попадёшь в личный кабинет.
6. Выйди и войди как `master` / `talanar123` — вход по логину не изменился.

## 7.6. Проверка главы 7

- `curl` из 7.2 вернул `201` и почту в нижнем регистре.
- `select` из 7.3 показывает почту у пользователей.
- Оба конфликта из 7.4 дали `409` с разными кодами.
- Невалидная почта дала `400`.
- Форма в браузере показывает все три вида ошибок и успешно регистрирует.

---

# Глава 8. Миграция contract: email обязателен

## 8.1. Когда делать

Только когда в базе **не осталось строк с пустой почтой**. Сейчас это почти наверняка так: у `master` почта есть из миграции, новые пользователи регистрируются с почтой. Но проверить надо руками — это правило, а не формальность.

Если в базе есть старые пользователи без почты, есть два честных пути:

- заполнить им почту вручную (или попросить их указать её в приложении — это отдельная задача про смену почты);
- отложить contract-миграцию до тех пор, пока почта не появится у всех.

Третий путь — поставить всем заглушку — мы не выбираем: это выдуманные данные, письма на них не дойдут.

## 8.2. Проверка данных

```bash
docker exec talanar-db psql -U talanar -d talanar -c 'select login from users where email is null;'
```

Ожидаем: `(0 rows)`.

## 8.3. Меняем схему и создаём миграцию

В `apps/backend/prisma/schema.prisma` убери знак вопроса:

```prisma
  email        String    @unique @map("email")
```

Создаём миграцию:

```bash
npm run prisma:migrate -w @talanar/backend -- --name require_user_email
```

Здесь `--create-only` не нужен: переносить данные больше нечего, SQL простой. Открой новый `migration.sql` и проверь, что там ровно это:

```sql
-- AlterTable
ALTER TABLE "users" ALTER COLUMN "email" SET NOT NULL;
```

Если в базе всё же есть `NULL`, миграция упадёт с ошибкой `column "email" contains null values` — база защищает данные. Это не поломка, а сигнал: вернись к 8.2 и реши, что делать с пустыми строками.

Миграция применяется, клиент Prisma пересоздаётся. Теперь в типах `User.email` — `string`, а не `string | null`.

## 8.4. Сужаем типы

Раз `null` больше невозможен, честно отрази это в типах:

- `apps/backend/src/auth/auth.service.ts`: в `UserRecord` → `email: string;`;
- `packages/contracts/src/auth/auth.types.ts`: в `AuthUser` → `email: string;` — общий тип для backend и frontend.

TypeScript сам подскажет, если где-то остался код, рассчитанный на `null`. В `fakePrisma` можно оставить `email: string | null` — это фейк, он не обязан быть строже реальной схемы, но можешь и сузить до `string`, если хочешь полного совпадения.

Проверки после этого:

```bash
npm run typecheck
npm test
npm run lint
```

## 8.5. Как это поедет на прод

На Vercel `buildCommand` backend — `npm run prisma:deploy && npm run build`. Значит, при деплое:

1. Сначала применяются миграции к Neon: `add_user_email`, затем `require_user_email`.
2. Потом собирается и стартует новый код.

Что важно помнить про прод:

- **Проверь пустые почты на Neon до деплоя.** В Neon есть SQL Editor, там можно выполнить тот же `select login from users where email is null;`. Если строки есть — contract-миграция упадёт прямо на сборке, и деплой остановится (это лучше, чем сломанный прод, но неприятно).
- **Expand и contract — разные релизы.** Если на проде есть живые пользователи, `add_user_email` уезжает в одном релизе, данные заполняются, и только потом отдельным релизом уезжает `require_user_email`. В учебном проекте можно сделать оба шага подряд, но привычка разделять шаги — то, что отличает безопасные миграции.
- **Миграции не откатываются автоматически.** Если релиз с миграцией откатили по коду, база остаётся с новой схемой. Поэтому expand-шаг делается обратно совместимым: старый код с необязательной колонкой работает.

## 8.6. Проверка главы 8

```bash
docker exec talanar-db psql -U talanar -d talanar -c '\d users'
```

Ожидаем: у `email` стоит `not null`, уникальный индекс `users_email_key` на месте.

Повтори `curl` регистрации из 7.2 с новым логином — должен вернуться `201` и почта. Повтори вход как `master` — должен работать.

---

# Глава 9. Шпаргалка и ошибки

## 9.1. Чек-лист «добавить поле пользователю»

1. **Схема.** Решить, обязательное поле или нет. Если в таблице уже есть строки — сначала `?` (nullable).
2. **Миграция expand.** `npm run prisma:migrate -w @talanar/backend -- --name <имя> --create-only`, посмотреть SQL, дописать backfill с `WHERE ... IS NULL`, применить `npm run prisma:migrate -w @talanar/backend`.
3. **Проверка базы.** `\d users`, `select` данных, `_prisma_migrations`.
4. **Backend.** Схемы и типы в `@talanar/contracts` → `normalize*` → DTO с `@MatchesContractField` → сообщения валидации → сервис → обработка `P2002` → `toAuthUser`.
5. **Тесты backend.** Фейк повторяет новый контракт (уникальность), тесты проверяют нормализацию и конфликт; тест синхронности проверяет DTO против схем.
6. **Frontend.** Экспорт из `entities/auth` → тип формы, значения, zod-схема на общих схемах → поле в форме → ключи валидации и переводы `ru` и `en` → тестовые объекты `AuthUser`.
7. **Проверки.** `typecheck`, `test`, `lint`, `prettier` в контракте и обоих приложениях.
8. **Вживую.** `curl`, `psql`, браузер.
9. **Contract (если нужно).** Проверить `where ... is null`, убрать `?`, миграция, сузить типы, снова проверки.
10. **Коммит.** Схема и папка миграции — в одном коммите с кодом. Например: `feat(auth): добавить почту пользователя`.

## 9.2. Частые ошибки

| Ошибка                                                         | Причина                                                            | Решение                                                                                      |
| -------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `column "email" contains null values`                          | делаешь `SET NOT NULL`, а в таблице есть строки с `NULL`           | сначала заполни почту или оставь поле необязательным                                         |
| TypeScript не видит `email` у `prisma.user`                    | клиент Prisma не пересоздан после правки схемы                     | `npm run prisma:generate -w @talanar/backend`                                                |
| Два пользователя с `Player@example.com` и `player@example.com` | уникальный индекс в Postgres сравнивает строки с учётом регистра   | нормализуй почту в сервисе до записи; проверь, что `normalizeEmail` вызывается в `register`  |
| `P2002` есть, а `error.meta.target` — `undefined`              | особенность Prisma 7 с драйвер-адаптером `@prisma/adapter-pg`      | не читай `meta.target`, уточняй поле запросом `findUnique` (глава 3)                         |
| Тест на дубль почты зелёный, а на проде дубль создаётся        | фейк не проверяет уникальность почты                               | научи `fakePrisma` кидать `P2002` при дубле `email`                                          |
| Frontend не компилируется после правки `AuthUser`              | в тестах остались объекты без `email`                              | добавь `email` в `accountPage.test.tsx` и `aboutPage.test.tsx`                               |
| В `en` не хватает ключа                                        | добавил текст только в `ru`                                        | добавь тот же ключ в `en.constants.ts`: тип `TranslationSchema` проверит соответствие        |
| Форма не показывает ошибку «почта занята»                      | нет кода `EMAIL_ALREADY_EXISTS` в `AUTH_ERROR_MESSAGES` или в i18n | проверь цепочку: backend code → `AuthErrorCode` → `AUTH_ERROR_MESSAGES` → ключ в `ru` и `en` |
| Миграция `add_user_email` применена, а у мастера пустая почта  | в SQL не добавил backfill или условие не совпало с логином         | проверь `WHERE "login" = 'master'`; для уже применённой миграции создай новую `UPDATE`       |
| TypeScript не видит `@talanar/contracts/auth`                   | пакет контракта ещё не собран или правки не собраны                | `npm run build -w @talanar/contracts` или корневой `npm run typecheck`                        |

## 9.3. Что дальше (не в этом курсе)

- **Вход по почте или логину.** Тогда `login` можно сделать необязательным, а вход искать по `OR: [{ login }, { email }]`. Нужна отдельная миграция и решение, что считать главным идентификатором.
- **Подтверждение почты.** Понадобится таблица токенов подтверждения (как `sessions`, только для почты), отправка писем через почтовый сервис и статус `emailVerifiedAt`.
- **Смена почты в личном кабинете.** Новый защищённый маршрут, проверка пароля, письмо на новый адрес, обработка `P2002`.
- **Строгая уникальность на уровне базы.** Сейчас регистр приводит в порядок код. Если в таблицу будут писать другие сервисы, можно включить расширение `citext` (регистронезависимый текст) для колонки `email` или сделать функциональный уникальный индекс `LOWER(email)` — это отдельная миграция с ручным SQL.
- **Общий пакет и валидация.** Уже сделано: типы, константы, коды ошибок, пути и zod-схемы лежат в `packages/contracts` (`@talanar/contracts`). DTO в Nest используют правила схем через декоратор, формы входа и регистрации — те же схемы. Устройство пакета и решение отложить типизированный клиент — в [contracts.md](contracts.md).
- **Очистка и приватность.** Почта — персональные данные: не пиши её в логи целиком, не возвращай чужие почты в публичных списках.
