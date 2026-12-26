import { AUTH_ROUTES } from "@talanar/contracts/auth";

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
} as const;
