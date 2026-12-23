import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { OnModuleInit } from "@nestjs/common";

import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { DEMO_USER_LOGIN, DEMO_USER_PASSWORD } from "./auth.constants.js";
import type { AuthUser } from "./auth.types.js";
import { hashPassword, normalizeLogin, verifyPassword } from "./auth.utils.js";
import type { LoginDto } from "./dto/login.dto.js";
import type { RegisterDto } from "./dto/register.dto.js";

type UserRecord = {
  id: string;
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
        passwordHash: hashPassword(DEMO_USER_PASSWORD),
      },
    });
  }

  async register(dto: RegisterDto): Promise<AuthUser> {
    const login = normalizeLogin(dto.login);

    try {
      const user = await this.prisma.user.create({
        data: {
          login,
          passwordHash: hashPassword(dto.password),
        },
      });

      return this.toAuthUser(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException({
          code: "LOGIN_ALREADY_EXISTS",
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
        code: "INVALID_CREDENTIALS",
        message: "Invalid login or password",
      });
    }

    return this.toAuthUser(user);
  }

  async findById(userId: string): Promise<AuthUser | null> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    return user ? this.toAuthUser(user) : null;
  }

  private toAuthUser(user: UserRecord): AuthUser {
    return {
      id: user.id,
      login: user.login,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
