"use client";

import { authenticate } from "@/app/lib/actions";
import { CircleNotch } from "@phosphor-icons/react";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";

export default function LoginForm() {
  const [errorMessage, formAction] = useActionState(authenticate, undefined);
  // The form resets after each attempt; keep the email so only the password is retyped.
  const [email, setEmail] = useState("");
  const invalid = errorMessage ? true : undefined;

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="email" className="label">
          Email
        </label>
        <input
          id="email"
          name="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={invalid}
          aria-describedby={errorMessage ? "login-error" : undefined}
          type="email"
          required
          autoComplete="email"
          spellCheck={false}
          placeholder="you@example.com"
          className="field"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="label">
          Password
        </label>
        <input
          id="password"
          name="password"
          aria-invalid={invalid}
          aria-describedby={errorMessage ? "login-error" : undefined}
          type="password"
          required
          minLength={6}
          autoComplete="current-password"
          placeholder="At least 6 characters"
          className="field"
        />
      </div>

      {errorMessage && (
        <p id="login-error" role="alert" className="text-[0.9375rem] text-danger">
          {errorMessage}
        </p>
      )}

      <LoginButton />
    </form>
  );
}

function LoginButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="btn btn-primary w-full"
    >
      {pending && <CircleNotch size={16} className="animate-spin" aria-hidden="true" />}
      <span>{pending ? "Signing in\u2026" : "Sign in"}</span>
    </button>
  );
}
