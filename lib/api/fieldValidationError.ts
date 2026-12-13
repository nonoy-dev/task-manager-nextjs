export class FieldValidationError<
  TFieldErrors extends Partial<Record<string, string>> =
    Partial<Record<string, string>>,
> extends Error {
  readonly fieldErrors: TFieldErrors;

  constructor(fieldErrors: TFieldErrors) {
    super("FieldValidationError");
    this.name = "FieldValidationError";
    this.fieldErrors = fieldErrors;
  }
}

export function isFieldValidationError(
  error: unknown,
): error is FieldValidationError {
  return error instanceof FieldValidationError;
}
