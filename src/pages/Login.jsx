import { useState } from "react";
import { useAuth } from "../lib/auth";
import Logo from "../components/Logo";

const AUTH_ERRORS = {
  "auth/email-already-in-use": "An account already exists with this email. Sign in instead.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/weak-password": "Use a stronger password with at least 6 characters.",
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/invalid-login-credentials": "Email or password is incorrect.",
  "auth/wrong-password": "Email or password is incorrect.",
  "auth/network-request-failed": "Unable to connect. Check your internet connection and try again.",
  "auth/user-disabled": "This account is disabled. Contact support if you think this is a mistake.",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
};

export default function Login() {
  const { login, createAccount, resetPassword } = useAuth();
  const [mode, setMode] = useState("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isCreate = mode === "create";
  const isReset = mode === "reset";

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isReset) {
        try {
          await resetPassword(email);
        } catch (resetError) {
          // Account existence must not be disclosed by the reset screen.
          if (resetError?.code !== "auth/user-not-found") throw resetError;
        }
        setError("If an account exists for this email, password reset instructions have been sent.");
      } else if (isCreate) {
        await createAccount(email.trim(), password, remember);
      } else {
        await login(email.trim(), password, remember);
      }
    } catch (e) {
      setError(AUTH_ERRORS[e?.code] || (isCreate
        ? "Account creation failed. Please try again."
        : isReset
          ? "Unable to send reset instructions. Check your connection and try again."
          : "Sign-in failed. Check your email and password."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink-950 px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Logo size={44} className="mx-auto mb-4" />
          <h1 className="text-2xl font-display font-semibold">ClarityOS</h1>
          <p className="text-sm text-parchment-300/60 mt-2">
            {isReset ? "Reset your password." : isCreate ? "Create your personal system." : "Welcome back."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs text-parchment-300 mb-1">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm focus:border-brass-500 outline-none"
            />
          </div>

          {!isReset && <div>
            <label htmlFor="login-password" className="block text-xs text-parchment-300 mb-1">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              minLength={6}
              autoComplete={isCreate ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm focus:border-brass-500 outline-none"
            />
          </div>}

          {!isReset && <label className="flex items-center gap-2 text-xs text-parchment-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Save login information
          </label>}

          {error && <p role="alert" className="text-clay-400 text-xs">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brass-500 hover:bg-brass-400 text-ink-950 font-semibold rounded-lg py-2 text-sm transition-colors disabled:opacity-50"
          >
            {loading ? (isReset ? "Sending instructions…" : isCreate ? "Creating account…" : "Signing in…") : (isReset ? "Send reset instructions" : isCreate ? "Create account" : "Sign in")}
          </button>

          <div className="flex flex-col items-center gap-3 pt-1">
            {!isCreate && !isReset && <button type="button" onClick={() => switchMode("reset")} className="text-xs text-brass-400 hover:text-brass-300">Forgot password?</button>}
            <button
              type="button"
              onClick={() => switchMode(isReset || isCreate ? "signIn" : "create")}
              className="text-xs text-brass-400 hover:text-brass-300"
            >
              {isReset || isCreate ? "Back to sign in" : "Create account"}
            </button>
          </div>
        </form>

        <p className="text-center text-[11px] text-parchment-300/45 mt-4">
          Your account and ClarityOS data are protected by your Firebase user account.
        </p>
      </div>
    </div>
  );
}
