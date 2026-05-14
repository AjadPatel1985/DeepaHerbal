import { useEffect, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";

import { AuthFormCard } from "../components/auth/AuthFormCard";
import { PasswordInput } from "../components/common/PasswordInput";
import { Seo } from "../seo/Seo";

export const Login = () => {
  const { login, user, ready } = useAuth();

  const navigate = useNavigate();

  const redirectTo = "/products";

  const [email, setEmail] = useState(() => import.meta.env.VITE_DEV_LOGIN_EMAIL ?? "");
  const [password, setPassword] = useState(() => import.meta.env.VITE_DEV_LOGIN_PASSWORD ?? "");

  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (ready && user) navigate(redirectTo, { replace: true });
  }, [user, ready, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError(null);

    setPending(true);

    try {
      await login(email.trim(), password);

      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  };

  if (!ready) {
    return (
      <>
        <Seo
          title="Sign in"
          description="Sign in to your DeepaHerbal customer account."
          noindex
        />
        <main className="mx-auto flex min-h-[40vh] w-full max-w-md flex-1 items-center justify-center px-4 text-slate-600">
          Loading…
        </main>
      </>
    );
  }

  return (
    <>
      <Seo
        title="Sign in"
        description="Sign in to your DeepaHerbal customer account to track orders and manage your profile."
        noindex
      />
      <AuthFormCard
      title="Sign in"
      subtitle="Sign in with your account credentials."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link to="/register" className="font-semibold text-emerald-800 hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {error}
          </div>
        ) : null}

        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">
            Email
          </label>

          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full min-w-0 rounded-lg border border-slate-200 px-3 py-2.5 text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <Link to="/forgot-password" className="text-sm font-medium text-emerald-800 hover:underline">
              Forgot password?
            </Link>
          </div>

          <PasswordInput
            id="login-password"
            name="password"
            autoComplete="current-password"
            required
            minLength={6}
            value={password}
            onChange={setPassword}
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-emerald-700 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:opacity-60"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </AuthFormCard>
    </>
  );
};
