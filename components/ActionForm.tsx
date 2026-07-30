"use client";

import { useState, useTransition } from "react";

type Result = { ok: boolean; error?: string };

/**
 * Small wrapper for admin forms: runs a server action, shows its error inline,
 * resets the form on success, and supports an optional confirm dialog.
 */
export default function ActionForm({
  action,
  children,
  className,
  confirmMessage,
}: {
  action: (formData: FormData) => Promise<Result>;
  children: React.ReactNode;
  className?: string;
  confirmMessage?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className={className}
      aria-busy={pending}
      onSubmit={(e) => {
        e.preventDefault();
        if (confirmMessage && !window.confirm(confirmMessage)) return;
        const form = e.currentTarget;
        const formData = new FormData(form);
        startTransition(async () => {
          const result = await action(formData);
          if (!result.ok) {
            setError(result.error ?? "Something went wrong.");
          } else {
            setError(null);
            form.reset();
          }
        });
      }}
    >
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
      {error && (
        <p
          role="alert"
          className="mt-2 w-full rounded-lg bg-red-50 px-3 py-2 text-body-sm text-red-700"
        >
          {error}
        </p>
      )}
    </form>
  );
}
