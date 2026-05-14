import { useEffect, useState } from "react";

import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { useAuth } from "../contexts/AuthContext";

import { AuthFormCard } from "../components/auth/AuthFormCard";
import { IndianPhoneInput } from "../components/common/IndianPhoneInput";
import { PasswordInput } from "../components/common/PasswordInput";
import { isValidIndianPhone, toIndianE164 } from "../utils/indianPhone";
import { fullNameValidationMessage, isValidFullName, normalizeFullName } from "../utils/nameValidation";
import { Seo } from "../seo/Seo";

export const Register = () => {
  const { register, user, ready } = useAuth();

  const navigate = useNavigate();

  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const [phone, setPhone] = useState("");

  const [password, setPassword] = useState("");

  const [confirm, setConfirm] = useState("");

  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (ready && user) navigate("/profile", { replace: true });
  }, [user, ready, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");

      return;
    }

    if (password !== confirm) {
      setError("Passwords do not match.");

      return;
    }
    if (!isValidFullName(name)) {
      setError(fullNameValidationMessage("Full name"));
      return;
    }
    if (phone.trim() && !isValidIndianPhone(phone)) {
      setError("Phone number must be exactly 10 digits.");
      return;
    }

    setPending(true);

    try {
      await register({
        name: normalizeFullName(name),
        email,
        phone: phone.trim() ? toIndianE164(phone) : undefined,
        password,
      });

      toast.success("Account created successfully.");
      navigate("/profile", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  };

  if (!ready) {
    return (
      <>
        <Seo title="Create account" description="Register a DeepaHerbal customer account." noindex />
        <main className="mx-auto flex min-h-[40vh] w-full max-w-md flex-1 items-center justify-center px-4 text-slate-600">
          Loading…
        </main>
      </>
    );
  }

  return (
    <>
      <Seo
        title="Create account"
        description="Create your DeepaHerbal customer account to shop Ayurvedic and herbal products and track orders."
        noindex
      />
      <AuthFormCard
      title="Create account"
      subtitle="Register as a customer to access your profile."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-emerald-800 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {error}
          </div>
        ) : null}

        <div>
          <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700">
            Full name
          </label>

          <input
            id="reg-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full min-w-0 rounded-lg border border-slate-200 px-3 py-2.5 text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700">
            Email
          </label>

          <input
            id="reg-email"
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
          <label htmlFor="reg-phone" className="block text-sm font-medium text-slate-700">
            Phone <span className="font-normal text-slate-500">(optional)</span>
          </label>

          <IndianPhoneInput id="reg-phone" name="phone" value={phone} onChange={setPhone} />
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700">
            Password
          </label>

          <PasswordInput
            id="reg-password"
            name="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={setPassword}
          />

          <p className="mt-1 text-xs text-slate-500">At least 6 characters .</p>        </div>

        <div>
          <label htmlFor="reg-confirm" className="block text-sm font-medium text-slate-700">
            Confirm password
          </label>

          <PasswordInput
            id="reg-confirm"
            name="confirm"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={setConfirm}
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-emerald-700 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:opacity-60"
        >
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthFormCard>
    </>
  );
};
