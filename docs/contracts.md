# Таланар. Общий контракт API

Справочник по пакету `@talanar/contracts`: что в нём лежит, как backend и frontend проверяют запросы и почему типизированный клиент пока отложен.

Пакет лежит в `packages/contracts`. Общая информация о проекте — в [README](../README.md).

---

## 1. Зачем нужен пакет

Backend и frontend — два отдельных приложения. Раньше типы, лимиты, коды ошибок и пути запросов были описаны дважды и могли разойтись. Теперь они лежат в одном месте — в `@talanar/contracts`.

Правило: **в контракте только то, что едет по сети.** Реализация остаётся в приложениях.

| Входит в контракт            | Не входит в контракт                |
| ---------------------------- | ----------------------------------- |
| типы запроса и ответа        | Nest-контроллеры, сервисы, DTO      |
| zod-схемы и правила проверки | тексты ошибок и переводы            |
| лимиты и шаблоны полей       | Prisma, модели базы, `passwordHash` |
| коды ошибок                  | MobX-сторы, React-компоненты        |
| пути и сегменты маршрутов    | вызовы `fetch` и `apiRequest`       |

Пакет не зависит ни от backend, ни от frontend. Зависимость идёт только в одну сторону: приложения → контракт.

## 2. Структура

```text
packages/contracts/
  package.json
  tsconfig.json
  src/
    index.ts
    auth/
      auth.constants.ts   лимиты и шаблон логина
      auth.errors.ts      коды ошибок и коды валидации
      auth.routes.ts      пути и сегменты маршрутов
      auth.schemas.ts     zod-схемы запросов и типы из них
      auth.types.ts       AuthUser, AuthResponse
      index.ts            экспорт модуля auth
    sessions/
      session.constants.ts  форматы, лимиты и наборы значений
      session.errors.ts     коды ошибок и коды валидации
      session.routes.ts     пути и сегменты маршрутов
      session.schemas.ts    zod-схемы запроса и типы из них
      session.types.ts      Session, SessionPlayer, SessionResponse, SessionsResponse
      index.ts              экспорт модуля sessions
```

Пакет приватный (`private: true`) и собирается в `dist` командой `tsc`: рядом с `.js` появляются `.d.ts`. В `package.json` объявлены два входа:

- `@talanar/contracts` — корневой `index.ts`;
- `@talanar/contracts/auth` — модуль авторизации;
- `@talanar/contracts/sessions` — модуль игровых сессий мастера.

Backend работает на Node ESM и не умеет запускать `.ts` из соседнего пакета, поэтому оба приложения импортируют уже собранный `dist`.

## 3. Что лежит в модуле `auth`

| Файл                | Что экспортирует                                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `auth.types.ts`     | `AuthUser`, `AuthResponse`                                                                                                                              |
| `auth.constants.ts` | `AUTH_LOGIN_MIN_LENGTH`, `AUTH_LOGIN_MAX_LENGTH`, `AUTH_LOGIN_PATTERN`, `AUTH_EMAIL_MAX_LENGTH`, `AUTH_PASSWORD_MIN_LENGTH`, `AUTH_PASSWORD_MAX_LENGTH` |
| `auth.errors.ts`    | `AUTH_ERROR_CODES`, `AUTH_VALIDATION_ERRORS`, `AuthErrorCode`, `AuthErrorResponse`, `AuthValidationError`                                               |
| `auth.routes.ts`    | `AUTH_CONTROLLER_PATH`, `AUTH_ROUTE_SEGMENTS`, `AUTH_ROUTES`                                                                                            |
| `auth.schemas.ts`   | `authLoginSchema`, `authEmailSchema`, `authPasswordSchema`, `registerRequestSchema`, `loginRequestSchema`, `RegisterRequest`, `LoginRequest`            |

### Схемы

`authLoginSchema`, `authEmailSchema`, `authPasswordSchema` описывают одно поле. `registerRequestSchema` и `loginRequestSchema` собирают из них объект запроса и вызывают `.strict()`: лишние поля запрещены, как и в `ValidationPipe` с `forbidNonWhitelisted`.

Типы `RegisterRequest` и `LoginRequest` не написаны руками, а выведены:

```ts
export type RegisterRequest = z.infer<typeof registerRequestSchema>;
export type LoginRequest = z.infer<typeof loginRequestSchema>;
```

Порядок правил в схеме важен. Сначала идёт проверка на пустое значение (код `loginRequired`), потом длина и формат. И backend, и frontend берут первую ошибку схемы, поэтому пустое поле всегда даёт сообщение «обязательно», а не «неверная длина».

### Ошибки

`AUTH_ERROR_CODES` — коды HTTP-ошибок: `INVALID_CREDENTIALS`, `LOGIN_ALREADY_EXISTS`, `EMAIL_ALREADY_EXISTS`, `UNAUTHORIZED`, `VALIDATION_ERROR`. `AuthErrorResponse` описывает тело ошибки API: `{ statusCode, code, message, errors? }`.

`AUTH_VALIDATION_ERRORS` — коды ошибок полей: `loginRequired`, `loginLength`, `loginFormat`, `emailRequired`, `emailLength`, `emailInvalid`, `passwordRequired`, `passwordLength`. Их возвращают zod-схемы. Текстов в контракте нет.

### Маршруты

`AUTH_CONTROLLER_PATH` и `AUTH_ROUTE_SEGMENTS` используют backend-контроллер (`@Controller`, `@Post`, `@Get`). `AUTH_ROUTES` содержит полные пути вида `/auth/login` и используется frontend.

## 3.1. Модуль `sessions`

`Session` — игровая сессия мастера. Формат пока два значения (`oneShot`, `campaign`), список `SESSION_FORMATS` расширяется без смены типа.

- `createSessionRequestSchema` и `updateSessionRequestSchema` проверяют `format`, `title`, `description`, `maxPlayers`, `plannedSessions`, `startDate` и `endDate`. `maxPlayers` — целое число больше 0. Для `oneShot` поле `plannedSessions` должно быть `null`, для `campaign` — целым числом больше 0. `startDate` обязательна, `endDate` необязательна (`null`); даты в формате `YYYY-MM-DD`, окончание не раньше начала. Тело изменения совпадает с телом создания.
- `addSessionPlayerRequestSchema` проверяет тело добавления игрока: `{ login }` — логин зарегистрированного пользователя (строка до 32 символов, обрезается).
- `getPlannedSessionsValidationError` — общее правило связи формата и числа встреч для схемы, DTO и backend-сервиса.
- `getSessionDatesValidationError` — общее правило проверки дат начала и окончания для схемы, DTO и backend-сервиса.
- `SESSION_ROUTES.list` — `GET` и `POST /sessions` (нужна cookie-сессия), `SESSION_ROUTES.publicList` — публичный `GET /sessions/public`, `SESSION_ROUTES.publicDetail(id)` — публичный `GET /sessions/public/:id`, `SESSION_ROUTES.detail(id)` — `GET`, `PUT` и `DELETE /sessions/:id` (нужна cookie-сессия), `SESSION_ROUTES.players(id)` — `POST /sessions/:id/players` (нужна cookie-сессия мастера). Изменять и удалять сессию, добавлять игроков может только мастер, который её создал; для чужой или несуществующей сессии эти запросы отвечают `404 SESSION_NOT_FOUND`.
- `Session` содержит `masterId`, формат, поля формы, даты начала и окончания, `players` (`userId`, `login`, `joinedAt` в ISO-строках) и `createdAt`/`updatedAt` в ISO-строках. Коды ошибок добавления игрока: `SESSION_PLAYER_NOT_FOUND` (404), `SESSION_PLAYER_IS_MASTER` (400), `SESSION_PLAYER_ALREADY_JOINED` (409), `SESSION_PLAYERS_LIMIT_REACHED` (409).
- Проверка владельца сущности вынесена в backend-помощник `requireOwnedResource` (`apps/backend/src/common/ownership.ts`): чужая и несуществующая запись дают одинаковую ошибку `404`. Помощник переиспользуется для будущих сущностей.
- На frontend доступ к частям интерфейса ограничивает `EntityOwnerGuard` (`apps/frontend/src/features/entity-owner-guard`): он сравнивает `ownerId` сущности с id текущего пользователя. Формы создания и редактирования сессии открываются в модальном окне `SessionFormModal`; кнопка редактирования в общем списке показывается через `EntityOwnerGuard`.

## 4. Backend: DTO остаются, правила общие

DTO в Nest остаются классами с декораторами, как принято в Nest. `ValidationPipe` продолжает работать с `whitelist`, `forbidNonWhitelisted` и `transform`. Но правила проверки не дублируются в декораторах: поле проверяется по общей zod-схеме.

Мост между class-validator и zod — декоратор `MatchesContractField` в `apps/backend/src/common/contractField.decorator.ts`:

```ts
@MatchesContractField(authLoginSchema, getAuthValidationMessage)
login!: string;
```

Декоратор вызывает `registerDecorator`. Внутри:

- `validate(value)` возвращает `schema.safeParse(value).success`;
- `defaultMessage` берёт код первой ошибки схемы и переводит его через переданную функцию.

Сообщения лежат в `apps/backend/src/auth/auth.validation.ts`. `AUTH_VALIDATION_MESSAGES` типизирован как `Record<AuthValidationError, string>`: если в контракте появился новый код, а сообщения нет — TypeScript не соберёт backend. `getAuthValidationMessage` возвращает английский текст по коду и запасное `invalid value` для незнакомого кода.

Поля в DTO идут в том же порядке, что и в схеме: `login`, `email`, `password`. Порядок влияет на порядок сообщений в ответе `400`.

Почта и логин не нормализуются в DTO или схеме. Нормализация остаётся в `AuthService` (`normalizeLogin`, `normalizeEmail`). Frontend обрезает пробелы по краям до отправки.

Важное следствие: `LoginDto` теперь проверяет поля по тем же правилам, что и регистрация. Раньше он проверял только непустые строки. Теперь неверный формат логина или короткий пароль возвращает `400 VALIDATION_ERROR` до проверки учётных данных. Правильный по формату, но неверный пароль по-прежнему даёт `401 INVALID_CREDENTIALS`.

Почему не заменили DTO на отдельный пайп с zod: в Nest проверки принято писать декораторами на DTO. Такой декоратор сохраняет привычный стиль и убирает дубли правил.

Синхронность DTO и схем проверяет `apps/backend/src/auth/auth.validation.spec.ts`. Таблица `registerCases` и `loginCases` прогоняет один и тот же набор данных через `registerRequestSchema` и через `RegisterDto` (и аналогично для входа) и требует одинаковый результат. Отдельный тест проверяет тексты сообщений. Если добавляешь правило или поле — добавь строку в таблицу.

## 5. Frontend: формы на общих схемах

Формы входа и регистрации используют `zodResolver` из `@hookform/resolvers/zod` и схемы, собранные из общих полей:

- `loginForm.utils.ts`: `login: z.string().trim().pipe(authLoginSchema)`, `password: authPasswordSchema`;
- `registerForm.utils.ts`: то же для `login` и `email`, `password: authPasswordSchema`, поле `confirmPassword` с проверками `confirmRequired` и `confirmMismatch`.

`trim` стоит только на frontend: пользователю удобно ввести пробел по краям, а backend получает уже чистую строку. Пароль не обрезается. `confirmPassword` есть только в форме и в запрос не входит.

Схема формы возвращает коды ошибок. `getAuthValidationMessageKey` в `apps/frontend/src/entities/auth/model/auth.utils.ts` переводит код в ключ перевода через `AUTH_VALIDATION_MESSAGE_KEYS`. Незнакомый код превращается в `auth.errors.validationError`. Словарь типизирован как `Record<AuthFormValidationError, string>`, где `AuthFormValidationError = AuthValidationError | "confirmRequired" | "confirmMismatch"`: новый код в контракте заставит добавить перевод.

Ошибки от сервера идут по другой цепочке: `ApiError.code` → `AuthClientErrorCode` → `AUTH_ERROR_MESSAGES` → ключ i18n. `AUTH_ERROR_MESSAGES` типизирован как `Record<AuthClientErrorCode, string>`, поэтому новый код ошибки без сообщения ломает typecheck.

Тексты остаются во frontend: `ru.constants.ts` и `en.constants.ts`. Backend хранит свои английские тексты в `auth.validation.ts`.

Форма мастера (`master-session`) использует `zodResolver` и схемы модуля `sessions` из контракта. Форма персонажа (`player-character`) пока работает на yup и локальных правилах: черновик хранится в `localStorage`, API для персонажей ещё нет.

## 6. Как добавить новый модуль

Например, новый модуль домена:

1. Создать `packages/contracts/src/sessions/` с файлами констант, ошибок, маршрутов, схем, типов и `index.ts`.
2. Добавить подпуть `./sessions` в `exports` файла `packages/contracts/package.json` и реэкспорт в `packages/contracts/src/index.ts`.
3. Собрать пакет: `npm run build -w @talanar/contracts`.
4. На backend добавить DTO с `@MatchesContractField(...)`, сообщения в файл валидации модуля, пути и типы брать из контракта.
5. На frontend собрать схему формы из общих полей, подключить `zodResolver`, добавить ключи валидации и сообщений об ошибках в `ru` и `en`.
6. Добавить случаи в тест синхронности DTO и схем, затем запустить общие проверки.

## 7. Сборка, релиз и проверки

- Корневые `build`, `typecheck` и `test` сначала собирают `@talanar/contracts`.
- Обе службы в `vercel.json` перед сборкой приложения запускают `npm run build -w @talanar/contracts`.
- `release.config.cjs` и `scripts/bump-version.mjs` включают `packages/contracts/package.json` и запись `packages/contracts` в `package-lock.json`: версия общая у корня, приложений и контракта.
- `npm run lint:fix` и prettier проверяют `{apps,packages}`.
- `dist` пакета в git не попадает.

Проверки после правок в контракте или валидации:

```bash
npm run build -w @talanar/contracts
npm run typecheck
npm test
npm run lint
npm run build
```

## 8. Этап 3: типизированный клиент — пока не нужен

Что предлагал этап 3: обёртка над `apiRequest`, которая принимает описание эндпоинта из контракта (метод, путь, тип тела, тип ответа) и сама выводит типы. Тогда `auth.api.ts` стал бы списком вызовов без ручных типов.

Решение: **сейчас не делать, оставить текущую типизацию.**

Почему текущей типизации достаточно:

- пути берутся из общего `AUTH_ROUTES`;
- тело запроса — `LoginRequest` или `RegisterRequest`, выведенные из zod-схем;
- ответ — общий `AuthResponse`, ошибки — общий `AuthErrorCode`;
- методы `authApi.login`, `register`, `logout`, `me` уже явно типизированы по входу и выходу;
- запросы в `auth.api.ts` — тонкая обёртка из нескольких строк, дублировать её нечем.

Почему не добавлять обёртку сейчас:

- эндпоинтов всего четыре, а HTTP-клиент один — frontend;
- обёртка не даёт проверки данных в рантайме, только ещё один слой абстракции;
- `fetch`, `apiRequest`, cookie и заголовки — транспорт frontend. Контракт должен оставаться без транспорта.

Что пока не связано контрактом: HTTP-метод и тип ответа не привязаны к пути в одном описании. Метод указан в `@Post(...)` контроллера и в `auth.api.ts`. При четырёх эндпоинтах это малая цена, а расхождение быстро видно в браузере или тесте.

Когда вернуться к этапу 3:

- появился второй клиент, например мобильное приложение;
- эндпоинтов стало много и ручные методы или типы начали расходиться;
- в разных сущностях появились повторяющиеся вызовы `apiRequest<T>` с ручным выбором типа.

Тогда в контракте можно описать эндпоинты (`method`, `path`, `request`, `response`), а в `apps/frontend/src/shared/api` — тонкую типизированную обёртку. Это отдельная задача, сейчас она не нужна.
