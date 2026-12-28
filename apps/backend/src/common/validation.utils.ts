import type { ValidationError } from "class-validator";

export const flattenValidationErrors = (
  errors: ValidationError[],
): string[] => {
  return errors.flatMap((error) => {
    const ownMessages = error.constraints
      ? Object.values(error.constraints)
      : [];
    const childMessages = error.children
      ? flattenValidationErrors(error.children)
      : [];

    return [...ownMessages, ...childMessages];
  });
};
