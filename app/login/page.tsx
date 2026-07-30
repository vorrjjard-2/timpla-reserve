import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { inputCls, primaryBtnCls } from "@/lib/ui";

export const dynamic = "force-dynamic";

async function login(formData: FormData) {
  "use server";
  try {
    await signIn("credentials", {
      username: formData.get("username"),
      password: formData.get("password"),
      redirectTo: "/admin",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login?error=1");
    }
    throw error; // NEXT_REDIRECT on success must propagate
  }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form
        action={login}
        className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-8 shadow-sm"
      >
        <h1 className="text-title font-bold text-stone-900">Admin sign in</h1>
        <p className="mt-1 text-body-sm text-stone-500">
          Staff access for managing dates and reservations.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-body-sm text-red-700"
          >
            Invalid username or password.
          </p>
        )}

        <label className="mt-5 block text-label font-medium text-stone-700">
          Username
          <input
            type="text"
            name="username"
            required
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            className={`mt-1 w-full ${inputCls}`}
          />
        </label>

        <label className="mt-3 block text-label font-medium text-stone-700">
          Password
          <input
            type="password"
            name="password"
            required
            autoComplete="current-password"
            className={`mt-1 w-full ${inputCls}`}
          />
        </label>

        <button type="submit" className={`mt-5 w-full ${primaryBtnCls}`}>
          Sign in
        </button>
      </form>
    </main>
  );
}
