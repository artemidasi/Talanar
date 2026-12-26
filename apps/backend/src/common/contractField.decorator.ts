import { registerDecorator } from "class-validator";
import type { ValidationArguments, ValidationOptions } from "class-validator";

type ContractSchema = {
  safeParse(value: unknown):
    | { success: true }
    | {
        success: false;
        error: { issues: { message: string }[] };
      };
};

export function MatchesContractField(
  schema: ContractSchema,
  translate: (code: string) => string,
  options?: ValidationOptions,
) {
  return function (object: object, propertyName: string): void {
    registerDecorator({
      name: "matchesContractField",
      target: object.constructor,
      propertyName,
      options,
      validator: {
        validate(value: unknown): boolean {
          return schema.safeParse(value).success;
        },
        defaultMessage(args: ValidationArguments): string {
          const result = schema.safeParse(args.value);
          const code = result.success
            ? undefined
            : result.error.issues[0]?.message;

          return code ? translate(code) : `${args.property} is invalid`;
        },
      },
    });
  };
}
