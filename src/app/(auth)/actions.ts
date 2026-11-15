"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { validateAuth, type FieldErrors } from "@/lib/auth-validation";
import { safeNext } from "@/lib/redirects";

export type AuthFormState = {
  /** Problems with a specific field, shown under it. */
  fieldErrors?: FieldErrors;
  /** Problems with the submission as a whole, shown above the button. */
  formError?: { message: string; kind?: "account-exists" };
  /** Echoed back so non-secret fields survive React's post-action form reset. */
  values?: { name?: string; email?: string };
  /** Changes on every result, so the form can react to a repeat of the same error. */
  attempt?: number;
};

const GENERIC_ERROR = "Something went wrong on our side. Please try again in a moment.";
const RATE_LIMITED = "Too many attempts. Please wait a minute and try again.";

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function result(state: Omit<AuthFormState, "attempt">): AuthFormState {
  return { ...state, attempt: Date.now() };
}

export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const name = text(formData, "name").trim();
  const email = text(formData, "email").trim();
  const password = text(formData, "password");
  const values = { name, email };

  const fieldErrors = validateAuth("sign-up", { name, email, password });
  if (Object.keys(fieldErrors).length > 0) return result({ fieldErrors, values });

  try {
    await auth.api.signUpEmail({ body: { name, email, password }, headers: await headers() });
  } catch (error) {
    if (!(error instanceof APIError)) {
      console.error("sign-up failed", error);
      return result({ formError: { message: GENERIC_ERROR }, values });
    }
    switch (error.body?.code) {
      case "USER_ALREADY_EXISTS":
      case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
        return result({
          formError: { message: "An account with this email already exists.", kind: "account-exists" },
          fieldErrors: { email: "This email is already registered." },
          values,
        });
      case "INVALID_EMAIL":
        return result({ fieldErrors: { email: "Enter a valid email address, like name@example.com." }, values });
      case "PASSWORD_TOO_SHORT":
      case "PASSWORD_TOO_LONG":
        // Client and server rules match, so this only fires if auth.ts limits change.
        return result({ fieldErrors: { password: "Choose a password between 8 and 128 characters." }, values });
    }
    if (error.status === "TOO_MANY_REQUESTS") return result({ formError: { message: RATE_LIMITED }, values });
    console.error("sign-up rejected", error.body?.code, error.message);
    return result({ formError: { message: GENERIC_ERROR }, values });
  }

  redirect(safeNext(formData.get("next")));
}

export async function signIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = text(formData, "email").trim();
  const password = text(formData, "password");
  const values = { email };

  const fieldErrors = validateAuth("sign-in", { email, password });
  if (Object.keys(fieldErrors).length > 0) return result({ fieldErrors, values });

  try {
    await auth.api.signInEmail({ body: { email, password, rememberMe: true }, headers: await headers() });
  } catch (error) {
    if (!(error instanceof APIError)) {
      console.error("sign-in failed", error);
      return result({ formError: { message: GENERIC_ERROR }, values });
    }
    if (error.status === "TOO_MANY_REQUESTS") return result({ formError: { message: RATE_LIMITED }, values });
    if (error.status === "UNAUTHORIZED" || error.body?.code === "INVALID_EMAIL_OR_PASSWORD") {
      // Same message whichever part was wrong, so the form doesn't reveal which emails have accounts.
      return result({ formError: { message: "That email and password don't match our records." }, values });
    }
    console.error("sign-in rejected", error.body?.code, error.message);
    return result({ formError: { message: GENERIC_ERROR }, values });
  }

  redirect(safeNext(formData.get("next")));
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
