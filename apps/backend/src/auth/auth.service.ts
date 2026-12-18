import { randomUUID } from "node:crypto";

import { DEMO_USER_LOGIN, DEMO_USER_PASSWORD } from "./auth.constants.js";
import type { AuthUser, StoredUser } from "./auth.types.js";
import { hashPassword, normalizeLogin, verifyPassword } from "./auth.utils.js";
import type { LoginDto } from "./dto/login.dto.js";
import type { RegisterDto } from "./dto/register.dto.js";
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";

@Injectable()
export class AuthService {
  private readonly usersByLogin = new Map<string, StoredUser>();
  private readonly usersById = new Map<string, StoredUser>();

  constructor() {
    this.seedDemoUser();
  }

  register(dto: RegisterDto): AuthUser {
    const login = normalizeLogin(dto.login);

    if (this.usersByLogin.has(login)) {
      throw new ConflictException({
        code: "LOGIN_ALREADY_EXISTS",
        message: "A user with this login already exists",
      });
    }

    const user: StoredUser = {
      id: randomUUID(),
      login,
      passwordHash: hashPassword(dto.password),
      createdAt: new Date().toISOString(),
    };

    this.usersByLogin.set(login, user);
    this.usersById.set(user.id, user);

    return this.toAuthUser(user);
  }

  login(dto: LoginDto): AuthUser {
    const login = normalizeLogin(dto.login);
    const user = this.usersByLogin.get(login);

    if (!user || !verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException({
        code: "INVALID_CREDENTIALS",
        message: "Invalid login or password",
      });
    }

    return this.toAuthUser(user);
  }

  findById(userId: string): AuthUser | null {
    const user = this.usersById.get(userId);
    return user ? this.toAuthUser(user) : null;
  }

  private seedDemoUser(): void {
    this.register({
      login: DEMO_USER_LOGIN,
      password: DEMO_USER_PASSWORD,
    });
  }

  private toAuthUser(user: StoredUser): AuthUser {
    return {
      id: user.id,
      login: user.login,
      createdAt: user.createdAt,
    };
  }
}
