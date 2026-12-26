import { makeAutoObservable, runInAction } from "mobx";

import type {
  AuthResponse,
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from "@talanar/contracts/auth";

import { ApiError } from "@/shared/api";

import { authApi } from "../api/auth.api";
import type { AuthClientErrorCode } from "./auth.types";
import { getAuthErrorCode } from "./auth.utils";

export class AuthStore {
  user: AuthUser | null = null;
  isInitialized = false;
  isLoading = false;
  error: AuthClientErrorCode | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  async fetchMe(): Promise<void> {
    this.isLoading = true;

    try {
      const { user } = await authApi.me();
      runInAction(() => {
        this.user = user;
      });
    } catch (error) {
      runInAction(() => {
        if (error instanceof ApiError && error.status === 401) {
          this.user = null;
        } else {
          this.error = getAuthErrorCode(error);
        }
      });
    } finally {
      runInAction(() => {
        this.isLoading = false;
        this.isInitialized = true;
      });
    }
  }

  login(payload: LoginRequest): Promise<boolean> {
    return this.authenticate(() => authApi.login(payload));
  }

  register(payload: RegisterRequest): Promise<boolean> {
    return this.authenticate(() => authApi.register(payload));
  }

  async logout(): Promise<void> {
    this.isLoading = true;
    this.error = null;

    try {
      await authApi.logout();
      runInAction(() => {
        this.user = null;
      });
    } catch (error) {
      runInAction(() => {
        this.error = getAuthErrorCode(error);
      });
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  clearError(): void {
    this.error = null;
  }

  private async authenticate(
    request: () => Promise<AuthResponse>,
  ): Promise<boolean> {
    this.isLoading = true;
    this.error = null;

    try {
      const { user } = await request();
      runInAction(() => {
        this.user = user;
      });
      return true;
    } catch (error) {
      runInAction(() => {
        this.error = getAuthErrorCode(error);
      });
      return false;
    } finally {
      runInAction(() => {
        this.isLoading = false;
        this.isInitialized = true;
      });
    }
  }
}

export const authStore = new AuthStore();
