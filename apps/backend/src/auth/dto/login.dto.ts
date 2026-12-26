import { authLoginSchema, authPasswordSchema } from "@talanar/contracts/auth";

import { MatchesContractField } from "../../common/contractField.decorator.js";
import { getAuthValidationMessage } from "../auth.validation.js";

export class LoginDto {
  @MatchesContractField(authLoginSchema, getAuthValidationMessage)
  login!: string;

  @MatchesContractField(authPasswordSchema, getAuthValidationMessage)
  password!: string;
}
