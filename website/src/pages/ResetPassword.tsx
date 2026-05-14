import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

import { AuthFormCard } from "../components/auth/AuthFormCard";
import { PasswordInput } from "../components/common/PasswordInput";
import { resetPassword } from "../services/storefront/authService";
import { Seo } from "../seo/Seo";

export function ResetPassword() {
  const navigate = useNavigate();
  const { token: tokenFromPath } = useParams();
  const [searchParams] = useSearchParams();
  const tokenFromQuery = searchParams.get("token") ?? "";

  const initialToken = useMemo(
    () => (tokenFromPath?.trim() ? tokenFromPath : tokenFromQuery.trim()),
    [tokenFromPath, tokenFromQuery],
  );

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!initialToken) {
      toast.error("Reset token is required.");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match.");
      return;
    }

    setPending(true);
    try {
      const msg = await resetPassword(initialToken, password);
      toast.success(msg || "Your password has been updated.");
      setPassword("");
      setConfirm("");
      window.setTimeout(() => navigate("/login", { replace: true }), 1200);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Seo
        title="Reset password"
        description="Set a new password for your DeepaHerbal account using the email reset link."
        noindex
      />
      <AuthFormCard
      title="Reset password"
      subtitle="Set a new password for your account."
      footer={
        <Link to="/login" className="font-semibold text-emerald-800 hover:underline">
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {!initialToken ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Reset token is missing in URL. Please open reset link from your email.
          </div>
        ) : null}
        <div>
          <label htmlFor="reset-password" className="block text-sm font-medium text-slate-700">
            New password
          </label>
          <PasswordInput
            id="reset-password"
            value={password}
            onChange={setPassword}
            required
            minLength={6}
          />
        </div>
        <div>
          <label htmlFor="reset-confirm" className="block text-sm font-medium text-slate-700">
            Confirm password
          </label>
          <PasswordInput
            id="reset-confirm"
            value={confirm}
            onChange={setConfirm}
            required
            minLength={6}
          />
        </div>
        <button
          type="submit"
          disabled={pending || !initialToken}
          className="w-full rounded-lg bg-emerald-700 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60"
        >
          {pending ? "Resetting..." : "Reset password"}
        </button>
      </form>
    </AuthFormCard>
    </>
  );
}

