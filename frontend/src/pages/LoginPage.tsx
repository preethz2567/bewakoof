import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { BewakoofWordmark, Button, Navbar } from "../components/ui";
import { useAuth } from "../context/AuthContext";

export function LoginPage({ initialMode = "login" }: { initialMode?: "login" | "signup" }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, signup } = useAuth();

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = searchParams.get("src") || "/";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login({ email, password });
      } else {
        await signup({ fullName, email, password, phone: phone || undefined });
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoUser = () => {
    setMode("login");
    setEmail("demo@example.com");
    setPassword("Demo@123");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar variant="auth" />

      <div className="grid min-h-[calc(100vh-56px)] grid-cols-12">
        {/* Left 50%: Dark Editorial Brand Panel */}
        <div className="col-span-6 flex flex-col justify-between bg-gradient-to-br from-[#141414] via-[#1f1f1f] to-[#0a0a0a] p-14 text-white">
          <div className="flex items-center gap-6">
            <div className="rounded-md bg-[#fdd835] px-5 py-2.5">
              <BewakoofWordmark />
            </div>
            <div>
              <p className="font-[var(--font-display)] text-4xl leading-none font-extrabold tracking-tight uppercase">
                ALL EYES
              </p>
              <p className="font-[var(--font-display)] text-4xl leading-none font-extrabold tracking-tight uppercase">
                ON <span className="text-[#fdd835]">YOU</span>
              </p>
            </div>
          </div>

          <div className="my-auto py-12">
            <div className="max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
              <p className="text-xs font-bold tracking-widest text-[#fdd835] uppercase">
                BEWAKOOF® REBUILT
              </p>
              <h2 className="mt-3 text-2xl font-bold leading-snug text-white">
                Expressive everyday streetwear, oversized fits &amp; official drops.
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[#bdbdbd]">
                Sign in to sync your shopping bag and saved wishlist items across
                sessions. Guest items in your bag merge automatically on login.
              </p>
            </div>
          </div>

          <p className="text-xs text-[#757575]">
            Reverse.Rebuilt.101 · Demo Authentication
          </p>
        </div>

        {/* Right 50%: Login / Signup Form */}
        <div className="col-span-6 flex items-center justify-center bg-white p-14">
          <div className="w-full max-w-[400px]">
            <h1 className="text-2xl font-bold text-[#212121]">
              {mode === "login" ? "Login / Signup" : "Create Account"}
            </h1>
            <p className="mt-1 text-xs text-[#757575]">
              Join us now to be a part of Bewakoof® family.
            </p>

            {/* Mode Switch */}
            <div className="mt-6 grid grid-cols-2 rounded-[0.5rem] border border-[#e0e0e0] bg-[#fafafa] p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={[
                  "cursor-pointer rounded-[0.375rem] py-2 transition-colors",
                  mode === "login" ? "bg-[#fdd835] text-black shadow-xs" : "text-[#757575]",
                ].join(" ")}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError(null);
                }}
                className={[
                  "cursor-pointer rounded-[0.375rem] py-2 transition-colors",
                  mode === "signup" ? "bg-[#fdd835] text-black shadow-xs" : "text-[#757575]",
                ].join(" ")}
              >
                Sign Up
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-[0.5rem] border border-[#ffcdd2] bg-[#ffebee] px-3.5 py-2.5 text-xs font-medium text-[#c62828]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === "signup" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#424242]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your name"
                    className="h-11 w-full rounded-[0.5rem] border border-[#e0e0e0] px-3.5 text-sm focus:border-[#212121] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#424242]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-[0.5rem] border border-[#e0e0e0] px-3.5 text-sm focus:border-[#212121] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#424242]">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="h-11 w-full rounded-[0.5rem] border border-[#e0e0e0] px-3.5 text-sm focus:border-[#212121] focus:outline-none"
                />
              </div>

              {mode === "signup" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#424242]">
                    Mobile Number (Optional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="h-11 w-full rounded-[0.5rem] border border-[#e0e0e0] px-3.5 text-sm focus:border-[#212121] focus:outline-none"
                  />
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
              >
                {mode === "login" ? "CONTINUE" : "CREATE ACCOUNT"}
              </Button>
            </form>

            {/* Quick Demo User Fill */}
            <div className="my-5 flex items-center gap-3 text-xs text-[#9e9e9e]">
              <span className="h-px flex-1 bg-[#e0e0e0]" />
              <span>OR</span>
              <span className="h-px flex-1 bg-[#e0e0e0]" />
            </div>

            <button
              type="button"
              onClick={fillDemoUser}
              className="w-full cursor-pointer rounded-[0.5rem] border border-[#e0e0e0] bg-[#fafafa] py-2.5 text-xs font-bold text-[#212121] transition-colors hover:border-[#212121]"
            >
              Fill Demo User (demo@example.com / Demo@123)
            </button>

            <p className="mt-6 text-center text-[11px] text-[#757575]">
              By creating an account or logging in, you agree with Bewakoof&apos;s{" "}
              <Link to="/terms" className="text-[#207bb4] hover:underline">
                T&amp;C
              </Link>{" "}
              and{" "}
              <Link to="/privacy" className="text-[#207bb4] hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
