import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { OnModuleInit } from "@nestjs/common";

import { AUTH_ERROR_CODES } from "@talanar/contracts/auth";
import type { AuthUser } from "@talanar/contracts/auth";

import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  DEMO_USER_EMAIL,
  DEMO_USER_LOGIN,
  DEMO_USER_PASSWORD,
} from "./auth.constants.js";
import {
  hashPassword,
  normalizeEmail,
  normalizeLogin,
  verifyPassword,
} from "./auth.utils.js";
import type { LoginDto } from "./dto/login.dto.js";
import type { RegisterDto } from "./dto/register.dto.js";

type UserRecord = {
  id: string;
  email: string;
  login: string;
  createdAt: Date;
};

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit(): Promise<void> {
    const login = normalizeLogin(DEMO_USER_LOGIN);

    await this.prisma.user.upsert({
      where: { login },
      update: {},
      create: {
        login,
        email: DEMO_USER_EMAIL,
        passwordHash: hashPassword(DEMO_USER_PASSWORD),
      },
    });
  }

  async register(dto: RegisterDto): Promise<AuthUser> {
    const login = normalizeLogin(dto.login);
    const email = normalizeEmail(dto.email);

    try {
      const user = await this.prisma.user.create({
        data: {
          login,
          email,
          passwordHash: hashPassword(dto.password),
        },
      });

      return this.toAuthUser(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        const conflictField = await this.findConflictField(login, email);

        if (conflictField === "email") {
          throw new ConflictException({
            code: AUTH_ERROR_CODES.emailAlreadyExists,
            message: "A user with this email already exists",
          });
        }

        throw new ConflictException({
          code: AUTH_ERROR_CODES.loginAlreadyExists,
          message: "A user with this login already exists",
        });
      }

      throw error;
    }
  }

  async login(dto: LoginDto): Promise<AuthUser> {
    const login = normalizeLogin(dto.login);
    const user = await this.prisma.user.findUnique({ where: { login } });

    if (!user || !verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.invalidCredentials,
        message: "Invalid login or password",
      });
    }

    return this.toAuthUser(user);
  }

  async findById(userId: string): Promise<AuthUser | null> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    return user ? this.toAuthUser(user) : null;
  }

  private async findConflictField(
    login: string,
    email: string,
  ): Promise<"login" | "email"> {
    const userByLogin = await this.prisma.user.findUnique({ where: { login } });

    if (userByLogin) {
      return "login";
    }

    const userByEmail = await this.prisma.user.findUnique({ where: { email } });

    return userByEmail ? "email" : "login";
  }

  private toAuthUser(user: UserRecord): AuthUser {
    return {
      id: user.id,
      login: user.login,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
