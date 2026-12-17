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

| Команда | Что делает |
| --- | --- |
| `npm run dev` | backend (3000) и frontend (5173) вместе |
| `npm run dev:frontend` | только Vite dev server |
| `npm run dev:backend` | только NestJS в watch-режиме |
| `npm run build` | сборка обоих приложений |
| `npm run typecheck` | проверка типов в обоих приложениях |
| `npm test` | Jest в обоих приложениях |
| `npm run lint` | oxlint по всему репозиторию |
| `npm run storybook` | Storybook на 6006 |

Frontend проксирует `/api` на `http://localhost:3000`, поэтому запросы к backend идут с того же origin.

## Стек

React 19, React Router 8, MobX 7, TypeScript 6, Vite 8, NestJS 12, Storybook 11, Jest 30, oxlint.
