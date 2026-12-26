import { authLoginSchema, authPasswordSchema } from "@talanar/contracts/auth";
import { z } from "zod";

export const loginFormSchema = z.object({
  login: z.string().trim().pipe(authLoginSchema),
  password: authPasswordSchema,
});
