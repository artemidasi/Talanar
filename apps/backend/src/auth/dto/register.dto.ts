import {
  authEmailSchema,
  authLoginSchema,
  authPasswordSchema,
} from "@talanar/contracts/auth";

import { MatchesContractField } from "../../common/contractField.decorator.js";
import { getAuthValidationMessage } from "../auth.validation.js";

export class RegisterDto {
  @MatchesContractField(authLoginSchema, getAuthValidationMessage)
  login!: string;

  @MatchesContractField(authEmailSchema, getAuthValidationMessage)
  email!: string;

  @MatchesContractField(authPasswordSchema, getAuthValidationMessage)
  password!: string;
}
