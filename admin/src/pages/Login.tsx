import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import logo from "@/assets/logo.svg";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toast } from "react-toastify";
import { loginUser } from "@/services/authService";
import {
  getDashboardRouteByRole,
  getRoleFromUser,
} from "@/utils/dashboardRouting";

export function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateEmail = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return false;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(trimmed);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.");
      toast.warning("Please fill all fields");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      toast.warning("Please enter a valid email address");
      return;
    }

    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      toast.warning("Password must be at least 4 characters");
      return;
    }

    setLoading(true);

    try {
      const data = await loginUser(email.trim(), password);

      const root = data as Record<string, unknown> | undefined;
      const payload =
        root?.data && typeof root.data === "object" && !Array.isArray(root.data)
          ? (root.data as Record<string, unknown>)
          : root ?? {};

      const token =
        (typeof payload.token === "string" && payload.token) ||
        (typeof root?.token === "string" && root.token) ||
        (typeof root?.accessToken === "string" && root.accessToken) ||
        undefined;

      if (token) {
        localStorage.setItem("authToken", token);
      }

      const nestedUser = payload.user;
      const rawUser: Record<string, unknown> =
        nestedUser &&
        typeof nestedUser === "object" &&
        !Array.isArray(nestedUser)
          ? { ...(nestedUser as Record<string, unknown>) }
          : { ...payload };
      const { token: _omitToken, ...userToStore } = rawUser;
      if (Object.keys(userToStore).length > 0) {
        localStorage.setItem("authUser", JSON.stringify(userToStore));
      }

      toast.success("Login successful");

      const role = getRoleFromUser(userToStore);
      const dashboardPath = getDashboardRouteByRole(role);
      navigate(dashboardPath, { replace: true });
    } catch {
      setError("Invalid credentials");
      toast.error("Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#E0F2F7] relative overflow-x-hidden">
     
      {/* Background: light blue with subtle dots */}
      <div
        className="absolute inset-0 pointer-events-none opacity-90"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(0, 122, 255, 0.14) 1.5px, transparent 0)`,
          backgroundSize: "28px 28px",
        }}
        aria-hidden
      />
      {/* Top-right starburst / network accent */}
      <div
        className="absolute top-0 right-0 w-full max-w-[min(100%,420px)] h-[320px] sm:h-[400px] pointer-events-none opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 100% 0%, rgba(0, 122, 255, 0.18) 0%, transparent 65%)",
        }}
        aria-hidden
      />

      {/* Left: logo — stacks on top on mobile, 50% on md+ */}
      <div className="relative flex min-h-[180px] flex-1 shrink-0 items-center justify-center p-5 sm:min-h-[220px] sm:p-6 md:min-h-0 md:p-8 lg:p-10 xl:p-12">
        <img
          src={logo}
          alt="The Upthrust - Boosting tech competence!"
          className="h-11 w-auto max-w-[85%] sm:h-14 md:h-16 lg:h-20 object-contain object-center"
        />
      </div>

      {/* Right: login form card — full width on mobile, centered on md+ */}
      <div className="relative flex min-h-[min(60vh,520px)] flex-1 items-center justify-center p-4 sm:p-5 md:min-h-0 md:p-6 lg:p-8 xl:p-10">
        <div className="w-full min-w-0 max-w-[340px] sm:max-w-[380px]">
          <div className="rounded-[18px] border border-[#E5E5E5] bg-[#E0F2F7] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] sm:rounded-[20px] sm:p-6 md:p-8">
            <h1 className="text-[1.1rem] font-bold leading-tight text-black sm:text-[1.25rem] md:text-[1.35rem]">
              Hello! Welcome Back
            </h1>

            <form onSubmit={handleSubmit} className="mt-5 sm:mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-sm font-normal text-black"
                >
                  Email
                </label>
                <Input
                  id="login-email"
                  type="email"
                  placeholder="Enter email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  autoComplete="email"
                  className="h-11 rounded-[8px] border border-[#D3D3D3] text-[15px] text-black placeholder:text-[#A9A9A9] focus:border-[#007bff] focus:outline-none focus:ring-2 focus:ring-[#007bff]/20 sm:h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-sm font-normal text-black"
                >
                  Password
                </label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    autoComplete="current-password"
                    className="h-11 rounded-[8px] border border-[#D3D3D3] px-3 pr-10 text-[15px] text-black placeholder:text-[#A9A9A9] focus:border-[#007bff] focus:outline-none focus:ring-2 focus:ring-[#007bff]/20 sm:h-[44px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#6B7280] hover:text-black focus:outline-none focus:ring-2 focus:ring-[#007bff]/30 focus:ring-offset-1 rounded-md"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" aria-hidden />
                    ) : (
                      <Eye className="h-5 w-5" aria-hidden />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-sm text-red-600">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="h-[44px] w-full rounded-[10px] bg-[#135CE9] text-white text-[16px] font-medium shadow-[0_2px_6px_rgba(0,0,0,0.15)] hover:bg-[#0F4FD1] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Signing in..." : "Sign in"}
              </Button>
            </form>

            <p className="mt-5 text-center sm:mt-6">
              <Link
                to="/forgot-password"
                className="text-sm font-normal text-[#135CE9] hover:text-[#0F4FD1] hover:underline focus:outline-none focus:ring-2 focus:ring-[#135CE9]/30 focus:ring-offset-1 rounded"
              >
                Forgot Password
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}