"use client";

import { authenticate } from "@/app/lib/actions";
import { CircleNotch } from "@phosphor-icons/react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

export default function LoginForm() {
  const [errorMessage, formAction] = useActionState(authenticate, undefined);

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="email" className="label">
          Email
        </label>
        <input
          id="email"
          name="email"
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
          type="password"
          required
          minLength={6}
          autoComplete="current-password"
          placeholder="At least 6 characters"
          className="field"
        />
      </div>

      {errorMessage && (
        <p role="alert" className="text-[0.9375rem] text-danger">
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
