import {
  authEmailSchema,
  authLoginSchema,
  authPasswordSchema,
} from "@talanar/contracts/auth";
import { z } from "zod";

export const registerFormSchema = z
  .object({
    login: z.string().trim().pipe(authLoginSchema),
    email: z.string().trim().pipe(authEmailSchema),
    password: authPasswordSchema,
    confirmPassword: z.string().min(1, "confirmRequired"),
  })
  .refine((values) => values.confirmPassword === values.password, {
    message: "confirmMismatch",
    path: ["confirmPassword"],
  });
