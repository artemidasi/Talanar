import { sessionPlayerLoginSchema } from "@talanar/contracts/sessions";

import { MatchesContractField } from "../../common/contractField.decorator.js";
import { getSessionValidationMessage } from "../sessions.validation.js";

export class AddSessionPlayerDto {
  @MatchesContractField(sessionPlayerLoginSchema, getSessionValidationMessage)
  login!: string;
}
