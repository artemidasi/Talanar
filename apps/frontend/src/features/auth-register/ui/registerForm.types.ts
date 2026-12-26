import type { RegisterRequest } from "@/entities/auth";

export type RegisterFormValues = RegisterRequest & {
  confirmPassword: string;
};
