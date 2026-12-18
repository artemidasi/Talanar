# TalANAR

Монорепозиторий с начальной настройкой: frontend на React + Vite и backend на NestJS, рядом, но в отдельных приложениях.

## Структура

```
apps/
  frontend/            React + Vite + TypeScript
    src/
      app/             инициализация: роутер, стили, корневой компонент
      pages/           страницы (home)
      widgets/         составные блоки страниц
      features/        пользовательские сценарии
      entities/        бизнес-сущности (backend-health)
      shared/          переиспользуемый код (ui, lib)
    .storybook/        конфигурация Storybook
  backend/             NestJS (ESM)
    src/               app.module, контроллер и сервис
```

Слои `widgets` и `features` пока пустые — они появляются по мере роста приложения.

## Команды

Всё запускается из корня.

| Команда                 | Что делает                               |
| ----------------------- | ---------------------------------------- |
| `npm run dev`           | backend (3000) и frontend (5173) вместе  |
| `npm run dev:frontend`  | только Vite dev server                   |
| `npm run dev:backend`   | только NestJS в watch-режиме             |
| `npm run build`         | сборка обоих приложений                  |
| `npm run typecheck`     | проверка типов в обоих приложениях       |
| `npm test`              | Jest в обоих приложениях                 |
| `npm run lint`          | oxlint по всему репозиторию              |
| `npm run storybook`     | Storybook на 6006                        |
| `npm run release:patch` | релиз patch-версии из ветки `production` |
| `npm run release:minor` | релиз minor-версии из ветки `production` |
| `npm run release:major` | релиз major-версии из ветки `production` |

Frontend проксирует `/api` на `http://localhost:3000`, поэтому запросы к backend идут с того же origin.

## Релизы

Разработка ведётся в ветке `develop`. Релиз делается вручную из ветки `production` с помощью semantic-release:

```bash
git switch production
git merge develop
npm run release:patch   # или release:minor, release:major
```

Команда релиза сначала проверяет, что вы на ветке `production` и рабочая копия чистая, затем запускает `lint`, `typecheck`, `test` и `build`. После этого semantic-release поднимает версию в корне и в обоих приложениях (`package.json` и `package-lock.json`), обновляет `CHANGELOG.md`, создаёт релизный коммит и git-тег и отправляет их в `origin`. Если задан `GITHUB_TOKEN` или `GH_TOKEN`, также создаётся GitHub Release. После успешного релиза команда сама переключается на `develop`, подтягивает в неё `production` и отправляет `develop` в `origin`, чтобы версия в рабочей ветке сразу стала актуальной.

Первый релиз будет версии `1.0.0` — так работает semantic-release при отсутствии предыдущих тегов. Дальше `release:patch`, `release:minor` и `release:major` поднимают версию на соответствующий уровень. Для понятного changelog желательно писать коммиты в формате Conventional Commits (`feat: ...`, `fix: ...`).

## Закрытые разделы

Информация о ролях «Мастеру» и «Игроку» скрыта от гостей: пункты навигации, ссылки футера, кнопки на главной и блоки «Начало игры», «О мастере» и «Создайте сессию или персонажа» показываются только после входа.

- «Мастеру» (`/master`) — форма создания сессии: формат игры (отдельное приключение или сценарий), название, описание, число игроков и встреч.
- «Игроку» (`/player`) — форма создания персонажа: имя, раса, класс и предыстория.

Формы сохраняют черновики в `localStorage`. Доступ к маршрутам защищён: гость перенаправляется на `/login`, после входа возвращается на исходную страницу.

## Стек

React 19, React Router 8, MobX 7, TypeScript 6, Vite 8, NestJS 12, Storybook 11, Jest 30, oxlint.
