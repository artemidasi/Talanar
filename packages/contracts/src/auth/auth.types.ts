export type AuthUser = {
  id: string;
  login: string;
  email: string;
  createdAt: string;
};

export type AuthResponse = {
  user: AuthUser;
};
