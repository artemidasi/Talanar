export const AUTH_CONTROLLER_PATH = "auth";

export const AUTH_ROUTE_SEGMENTS = {
  login: "login",
  logout: "logout",
  me: "me",
  register: "register",
} as const;

export const AUTH_ROUTES = {
  login: `/${AUTH_CONTROLLER_PATH}/${AUTH_ROUTE_SEGMENTS.login}`,
  logout: `/${AUTH_CONTROLLER_PATH}/${AUTH_ROUTE_SEGMENTS.logout}`,
  me: `/${AUTH_CONTROLLER_PATH}/${AUTH_ROUTE_SEGMENTS.me}`,
  register: `/${AUTH_CONTROLLER_PATH}/${AUTH_ROUTE_SEGMENTS.register}`,
} as const;
