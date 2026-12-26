# TalANAR

Монорепозиторий с начальной настройкой: frontend на React + Vite и backend на NestJS, рядом, но в отдельных приложениях.

## Структура

```
apps/
  frontend/            React + Vite + TypeScript
    src/
      app/             инициализация: роутер, стили, корневой компонент
      pages/           страницы (main, about, adventures, account)
      widgets/         составные блоки страниц (site-header, site-footer)
      features/        пользовательские сценарии (вход, регистрация, формы мастера и игрока)
      entities/        бизнес-сущности (auth, audience, character, session)
      shared/          переиспользуемый код (api, config, i18n, lib, theme, ui)
    .storybook/        конфигурация Storybook
  backend/             NestJS (ESM)
    src/               app.module, контроллер и сервис
    prisma/            схема Prisma и миграции
    src/auth/          вход, регистрация, сессии в базе
    src/prisma/        PrismaService и PrismaModule
packages/
  contracts/           общий контракт API: типы, схемы, константы, коды ошибок
docs/
  contracts.md         общий контракт и валидация
  database.md          курс «Подключение базы данных»
  email.md             курс «Почта пользователя»
  prisma-schema.md     справочник по schema.prisma и запросам
  talanar-database-course.pdf  курс в PDF
```

Слои `entities`, `features` и `widgets` уже используются: вход и регистрация, формы мастера и игрока, навигация и футер.

## Команды

Всё запускается из корня.

| Команда                 | Что делает                               |
| ----------------------- | ---------------------------------------- |
| `npm run dev`           | backend (3000) и frontend (5173) вместе  |
| `npm run dev:frontend`  | только Vite dev server                   |
| `npm run dev:backend`   | только NestJS в watch-режиме             |
| `npm run build`         | сборка контракта и обоих приложений      |
| `npm run typecheck`     | проверка типов в контракте и приложениях |
| `npm test`              | Jest в обоих приложениях                 |
| `npm run lint`          | oxlint по всему репозиторию              |
| `npm run storybook`     | Storybook на 6006                        |
| `npm run release:patch` | релиз patch-версии из ветки `production` |
| `npm run release:minor` | релиз minor-версии из ветки `production` |
| `npm run release:major` | релиз major-версии из ветки `production` |

Frontend проксирует `/api` на `http://localhost:3000`, поэтому запросы к backend идут с того же origin. Корневые `build`, `typecheck` и `test` сначала собирают `@talanar/contracts`, поэтому приложения всегда видят свежие типы и схемы.

## Релизы

Разработка ведётся в ветке `develop`. Релиз делается вручную из ветки `production` с помощью semantic-release:

```bash
git switch production
git merge develop
npm run release:patch   # или release:minor, release:major
```

Команда релиза сначала проверяет, что вы на ветке `production` и рабочая копия чистая, затем запускает `lint`, `typecheck`, `test` и `build`. После этого semantic-release поднимает версию в корне, в обоих приложениях и в `packages/contracts` (`package.json` и `package-lock.json`), обновляет `CHANGELOG.md`, создаёт релизный коммит и git-тег и отправляет их в `origin`. Если задан `GITHUB_TOKEN` или `GH_TOKEN`, также создаётся GitHub Release. После успешного релиза команда сама переключается на `develop`, подтягивает в неё `production` и отправляет `develop` в `origin`, чтобы версия в рабочей ветке сразу стала актуальной.

Первый релиз будет версии `1.0.0` — так работает semantic-release при отсутствии предыдущих тегов. Дальше `release:patch`, `release:minor` и `release:major` поднимают версию на соответствующий уровень. Уровень версии задаёт команда релиза, а разделы `CHANGELOG.md` формируются из Conventional Commits.

## Conventional Commits

Все коммиты пишутся по правилу Conventional Commits:

```
<тип>(<область>): <краткое описание>

[необязательное тело]

[необязательный футер]
```

Область указывать не обязательно, но рекомендуется: `frontend`, `backend`, `auth`, `account`, `main`, `about`, `ui`, `ci`, `release`, `deps`, `docs`. Описание пишем в русском языке, с маленькой буквы, без точки в конце. Длина заголовка — до 100 символов.

Основные типы:

| Тип        | Когда использовать                  | Раздел в CHANGELOG      |
| ---------- | ----------------------------------- | ----------------------- |
| `feat`     | новая функциональность              | Новые возможности       |
| `fix`      | исправление ошибки                  | Исправления             |
| `perf`     | улучшение производительности        | Производительность      |
| `refactor` | рефакторинг без изменения поведения | Рефакторинг             |
| `docs`     | документация                        | Документация            |
| `style`    | форматирование и стиль кода         | Стиль                   |
| `test`     | тесты                               | Тесты                   |
| `build`    | сборка и зависимости                | Сборка                  |
| `ci`       | настройка CI                        | CI                      |
| `revert`   | откат коммита                       | Откаты                  |
| `chore`    | служебные изменения                 | не попадает в CHANGELOG |

Примеры:

```
feat(account): добавить переключатель ролей мастера и игрока
fix(footer): убрать свечение у карточек
feat(forms): добавить валидацию предыстории персонажа
ci: запускать проверки на pull request в production
chore(release): 1.0.2 [skip ci]
```

Несовместимое изменение (breaking change) обозначается `!` после типа или области и футером `BREAKING CHANGE:`:

```
feat(auth)!: изменить формат сессионной cookie

BREAKING CHANGE: старые сессии больше не поддерживаются.
```

Такие изменения попадают в раздел `BREAKING CHANGES` в `CHANGELOG.md`. Формат проверяется через commitlint и Husky при каждом коммите: `npx --no -- commitlint --edit` читает сообщение из файла хука `.husky/commit-msg`. Сообщение вне формата не даст сделать коммит.

## База данных

Пользователи и сессии хранятся в PostgreSQL. Локально база работает в Docker, на проде — Neon (Vercel Marketplace). Подробный курс со всеми шагами, примерами и проверками лежит в [docs/database.md](docs/database.md), а также в PDF: [docs/talanar-database-course.pdf](docs/talanar-database-course.pdf). Справочник по схемам и запросам Prisma — [docs/prisma-schema.md](docs/prisma-schema.md). Как добавить почту пользователю (миграции expand/contract, backend, frontend, тесты) — [docs/email.md](docs/email.md).

Коротко:

```bash
docker compose up -d                                    # запустить локальную базу
cp apps/backend/.env.example apps/backend/.env          # переменные окружения
npm run prisma:migrate -w @talanar/backend              # применить миграции
npm run dev                                             # backend (3000) и frontend (5173)
```

- В Docker база доступна как `localhost:5432`, база `talanar`, пользователь `talanar`; данные лежат в volume `talanar-db-data`. `docker compose down -v` удаляет все данные.
- Строка подключения задаётся в `apps/backend/.env` (`DATABASE_URL`), на Vercel — переменные интеграции Neon: `DATABASE_URL` (pooled) для приложения и `DATABASE_URL_UNPOOLED` (direct) для `prisma migrate deploy`.
- Схема — `apps/backend/prisma/schema.prisma`, миграции — `apps/backend/prisma/migrations/`. Генератор клиента записан в `apps/backend/src/generated/` и в git не попадает.
- Сгенерированный клиент создаётся командой `npm run prisma:generate -w @talanar/backend` (входит в `build`).
- При сборке на Vercel backend сначала запускает `prisma:deploy`, затем `build`.
- Изменить схему: поправить `schema.prisma`, затем `npm run prisma:migrate -w @talanar/backend -- --name <имя>` и закоммитить схему вместе с новой папкой миграции.

## Общий контракт API

Типы, схемы валидации, константы, коды ошибок и пути запросов лежат в workspace-пакете `packages/contracts` (`@talanar/contracts`). Backend и frontend импортируют их из `@talanar/contracts/auth`. Пакет собирается в `dist`, поэтому корневые `build`, `typecheck` и `test` сначала собирают контракт. Подробности и правила валидации — в [docs/contracts.md](docs/contracts.md).

Коротко:

- DTO в Nest остаются классами с декораторами, а правила берут из общих zod-схем через `@MatchesContractField`.
- Формы входа и регистрации на frontend используют те же схемы через `zodResolver`.
- Тексты ошибок в контракт не входят: backend переводит коды в английские сообщения, frontend — в ключи переводов `ru` и `en`.

## Закрытые разделы

Информация о ролях «Мастеру» и «Игроку» скрыта от гостей: пункты навигации, ссылки футера, кнопки на главной и блоки «Начало игры», «О мастере» и «Создайте сессию или персонажа» показываются только после входа.

- «Мастеру» (`/master`) — форма создания сессии: формат игры (отдельное приключение или сценарий), название, описание, число игроков и встреч.
- «Игроку» (`/player`) — форма создания персонажа: имя, раса, класс и предыстория.

Формы сохраняют черновики в `localStorage`. Доступ к маршрутам защищён: гость перенаправляется на `/login`, после входа возвращается на исходную страницу.

## Стек

React 19, React Router 8, MobX 7, TypeScript 6, Vite 8, NestJS 12, Storybook 11, Jest 30, oxlint.
