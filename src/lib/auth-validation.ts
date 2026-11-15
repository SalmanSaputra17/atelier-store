// Shared by the auth form (instant feedback) and the Server Actions (authoritative),
// so both apply the same rules and messages. Limits mirror emailAndPassword in auth.ts.

export type AuthMode = "sign-in" | "sign-up";
export type AuthField = "name" | "email" | "password";
export type FieldErrors = Partial<Record<AuthField, string>>;

export const NAME_MAX = 100;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

// Deliberately loose: one @, something on both sides, a dot in the domain.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateField(mode: AuthMode, field: AuthField, raw: string): string | undefined {
  const value = field === "password" ? raw : raw.trim();

  switch (field) {
    case "name":
      if (!value) return "Enter your name.";
      if (value.length > NAME_MAX) return `Use ${NAME_MAX} characters or fewer.`;
      return undefined;
    case "email":
      if (!value) return "Enter your email address.";
      if (!EMAIL_PATTERN.test(value)) return "Enter a valid email address, like name@example.com.";
      return undefined;
    case "password":
      if (!value) return "Enter your password.";
      if (mode === "sign-in") return undefined;
      if (value.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters.`;
      if (value.length > PASSWORD_MAX) return `Use ${PASSWORD_MAX} characters or fewer.`;
      return undefined;
  }
}

export function fieldsFor(mode: AuthMode): AuthField[] {
  return mode === "sign-up" ? ["name", "email", "password"] : ["email", "password"];
}

export function validateAuth(mode: AuthMode, values: Partial<Record<AuthField, string>>): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of fieldsFor(mode)) {
    const message = validateField(mode, field, values[field] ?? "");
    if (message) errors[field] = message;
  }
  return errors;
}
