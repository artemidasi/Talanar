import { AUTH_ROUTES } from "@talanar/contracts/auth";
import { SESSION_ROUTES } from "@talanar/contracts/sessions";

/**
 * Пути запросов к серверу.
 *
 * Адреса относительные, полный собирает `baseURL`. В комментариях — метод
 * и правило: публичный запрос или нужна сессионная cookie.
 */
export const API_PATHS = {
  /** `POST`: вход по логину или email. Публичный: сессии ещё нет. */
  LOGIN: AUTH_ROUTES.login,

  /** `POST`: регистрация. Публичный: сессии ещё нет. */
  REGISTER: AUTH_ROUTES.register,

  /** `POST` без тела: завершение текущей сессии на сервере. Нужна сессия. */
  LOGOUT: AUTH_ROUTES.logout,

  /** `GET`: текущий пользователь по сессии. Нужна сессия. */
  ME: AUTH_ROUTES.me,

  /** `GET` / `POST`: список и создание игровых сессий мастера. Нужна сессия. */
  SESSIONS: SESSION_ROUTES.list,

  /** `GET`: публичный список игровых сессий. Публичный: сессия не нужна. */
  PUBLIC_SESSIONS: SESSION_ROUTES.publicList,

  /** `GET`: публичная страница сессии по id. Публичный: сессия не нужна. */
  SESSION_PUBLIC_DETAIL: SESSION_ROUTES.publicDetail,

  /** `GET` / `PUT` / `DELETE`: сессия мастера по id. Нужна сессия. */
  SESSION_DETAIL: SESSION_ROUTES.detail,

  /** `POST`: добавить игрока к сессии. Нужна сессия мастера. */
  SESSION_PLAYERS: SESSION_ROUTES.players,
} as const;
