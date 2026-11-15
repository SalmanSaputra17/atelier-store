"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { signIn, signUp, type AuthFormState } from "@/app/(auth)/actions";
import {
  fieldsFor,
  NAME_MAX,
  PASSWORD_MAX,
  PASSWORD_MIN,
  validateAuth,
  validateField,
  type AuthField,
  type AuthMode,
  type FieldErrors,
} from "@/lib/auth-validation";
import { safeNext } from "@/lib/redirects";

const copy = {
  "sign-in": {
    submit: "Sign in",
    pending: "Signing in…",
    switchPrompt: "New to Aterlier?",
    switchLabel: "Create an account",
    switchHref: "/sign-up",
  },
  "sign-up": {
    submit: "Create account",
    pending: "Creating your account…",
    switchPrompt: "Already have an account?",
    switchLabel: "Sign in",
    switchHref: "/sign-in",
  },
} as const;

function withNext(href: string, next?: string) {
  return next ? `${href}?next=${encodeURIComponent(next)}` : href;
}

const noSubscription = () => () => {};

/**
 * The validated `?next=` target, read on the client so the form can live in the static
 * shell (reading searchParams on the server would push it behind <Suspense>).
 * Undefined on the server and when the target is the default (/account).
 */
function useNextParam() {
  const search = useSyncExternalStore(noSubscription, () => window.location.search, () => "");
  const next = safeNext(new URLSearchParams(search).get("next"));
  return next === "/account" ? undefined : next;
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const next = useNextParam();
  const [state, action, pending] = useActionState<AuthFormState, FormData>(
    mode === "sign-in" ? signIn : signUp,
    {},
  );
  const text = copy[mode];
  const fields = fieldsFor(mode);

  // Field errors shown right now: client checks, replaced by the server's on each result.
  const [errors, setErrors] = useState<FieldErrors>({});
  // After the first submit, fields re-validate as you type instead of waiting for blur.
  const [submitted, setSubmitted] = useState(false);
  const [passwordLength, setPasswordLength] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  // Adopt each new server result (React's "adjust state when a prop changes" pattern).
  const [seenAttempt, setSeenAttempt] = useState(state.attempt);
  if (state.attempt !== seenAttempt) {
    setSeenAttempt(state.attempt);
    setErrors(state.fieldErrors ?? {});
    // Back to validate-on-blur, so the cleared password isn't flagged when focus moves to the alert.
    setSubmitted(false);
    setPasswordLength(0); // React resets the form after an action, which clears the password.
  }

  const formRef = useRef<HTMLFormElement>(null);
  const formErrorRef = useRef<HTMLDivElement>(null);

  function focusFirstInvalid(fieldErrors: FieldErrors) {
    const first = fields.find((field) => fieldErrors[field]);
    const input = first ? formRef.current?.elements.namedItem(first) : null;
    if (input instanceof HTMLInputElement) input.focus();
  }

  // Move focus to whatever needs attention after a server round trip.
  useEffect(() => {
    if (!state.attempt) return;
    if (state.formError) formErrorRef.current?.focus();
    else if (state.fieldErrors) focusFirstInvalid(state.fieldErrors);
    // focusFirstInvalid only reads refs; re-run strictly per attempt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.attempt]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (pending) {
      event.preventDefault(); // already submitting
      return;
    }
    const data = new FormData(event.currentTarget);
    const clientErrors = validateAuth(mode, {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
    });
    setSubmitted(true);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) {
      event.preventDefault(); // React skips the action when the event is cancelled
      focusFirstInvalid(clientErrors);
    }
  }

  function revalidate(field: AuthField, value: string) {
    setErrors((current) => ({ ...current, [field]: validateField(mode, field, value) }));
  }

  const fieldProps = (field: AuthField) => ({
    id: `${mode}-${field}`,
    name: field,
    error: errors[field],
    readOnly: pending,
    // Validate on leaving a field you typed in, so an untouched form isn't covered in red.
    onBlur: (value: string) => {
      if (value || submitted) revalidate(field, value);
    },
    // Once a field shows an error, clear it as soon as the value becomes valid.
    onChange: (value: string) => {
      if (field === "password") setPasswordLength(value.length);
      if (errors[field] || submitted) revalidate(field, value);
    },
  });

  const showFormError = state.formError && !pending;
  const passwordMet = passwordLength >= PASSWORD_MIN;

  return (
    <>
      <form ref={formRef} action={action} onSubmit={handleSubmit} noValidate aria-busy={pending} className="flex flex-col gap-7">
        {next ? <input type="hidden" name="next" value={next} /> : null}

        {mode === "sign-up" ? (
          <TextField
            {...fieldProps("name")}
            key={`name-${state.attempt}`}
            label="Full name"
            type="text"
            autoComplete="name"
            maxLength={NAME_MAX}
            defaultValue={state.values?.name}
          />
        ) : null}

        <TextField
          {...fieldProps("email")}
          key={`email-${state.attempt}`}
          label="Email address"
          type="email"
          autoComplete={mode === "sign-up" ? "email" : "username"}
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={state.values?.email}
        />

        <TextField
          {...fieldProps("password")}
          label="Password"
          type={showPassword ? "text" : "password"}
          autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
          maxLength={PASSWORD_MAX}
          onKeyEvent={(event) => setCapsLock(event.getModifierState("CapsLock"))}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-pressed={showPassword}
              aria-controls={`${mode}-password`}
              className="label-caps link-quiet -mr-1 shrink-0 px-1 py-2 text-ink-muted hover:text-ink"
            >
              {showPassword ? "Hide" : "Show"}
              <span className="sr-only"> password</span>
            </button>
          }
          hint={
            <>
              {/* The error already states the rule, so the hint steps aside while it shows. */}
              {mode === "sign-up" && !errors.password ? (
                <span className={passwordMet ? "text-success" : undefined}>
                  <span aria-hidden="true">{passwordMet ? "✓ " : ""}</span>
                  At least {PASSWORD_MIN} characters
                </span>
              ) : null}
              {capsLock ? (
                <span className="block text-warning">Caps Lock is on.</span>
              ) : null}
            </>
          }
        />

        {/* role="alert" announces it; focus moves here after a failed submission. */}
        {showFormError ? (
          <div
            ref={formErrorRef}
            role="alert"
            tabIndex={-1}
            className="border border-error px-4 py-3 text-body text-error focus-visible:outline-error"
          >
            <p>{state.formError!.message}</p>
            {state.formError!.kind === "account-exists" ? (
              <p className="mt-1 text-ink">
                <Link href={withNext("/sign-in", next)} className="link">
                  Sign in instead
                </Link>
              </p>
            ) : null}
          </div>
        ) : null}

        <button type="submit" className="btn btn-primary btn-block mt-1">
          {pending ? (
            <>
              <span
                aria-hidden="true"
                className="size-3.5 animate-spin rounded-full border border-canvas/40 border-t-canvas"
              />
              {text.pending}
            </>
          ) : (
            text.submit
          )}
        </button>
        <p role="status" className="sr-only">
          {pending ? text.pending : ""}
        </p>
      </form>

      <p className="mt-10 border-t pt-8 text-center text-body text-ink-muted">
        {text.switchPrompt}{" "}
        <Link href={withNext(text.switchHref, next)} className="link text-ink">
          {text.switchLabel}
        </Link>
      </p>
    </>
  );
}

type TextFieldProps = {
  id: string;
  name: AuthField;
  label: string;
  type: string;
  error?: string;
  hint?: ReactNode;
  trailing?: ReactNode;
  readOnly?: boolean;
  defaultValue?: string;
  autoComplete?: string;
  inputMode?: "email" | "text";
  autoCapitalize?: string;
  spellCheck?: boolean;
  maxLength?: number;
  onBlur: (value: string) => void;
  onChange: (value: string) => void;
  onKeyEvent?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
};

function TextField({
  id,
  label,
  error,
  hint,
  trailing,
  onBlur,
  onChange,
  onKeyEvent,
  ...input
}: TextFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="label-caps text-ink-muted">
        {label}
      </label>
      {/* The underline thickens on focus (the input's own outline is suppressed, as in search). */}
      <div
        className={`flex items-center gap-3 border-b transition-[border-color,box-shadow] ${
          error
            ? "border-error shadow-[0_1px_0_transparent] focus-within:shadow-[0_1px_0_var(--color-error)]"
            : "border-ink focus-within:shadow-[0_1px_0_var(--color-ink)]"
        }`}
      >
        <input
          {...input}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onBlur={(event) => onBlur(event.currentTarget.value)}
          onChange={(event) => onChange(event.currentTarget.value)}
          onKeyDown={onKeyEvent}
          onKeyUp={onKeyEvent}
          className="h-12 min-w-0 flex-1 bg-transparent text-body-lg placeholder:text-ink-subtle focus:outline-none read-only:text-ink-muted"
        />
        {trailing}
      </div>
      {error ? (
        <p id={errorId} className="text-caption text-error">
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-caption text-ink-subtle empty:hidden">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
