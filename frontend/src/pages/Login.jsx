import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function getErrorMessage(err, fallback = "Login failed") {
  if (!err.response) {
    if (err.message === "Network Error" || err.code === "ERR_NETWORK") {
      return "Cannot reach the API. Make sure the backend is running (e.g. uvicorn on http://localhost:8000) and try again.";
    }
    return err.message || "Cannot reach server. Check backend is running.";
  }
  if (err.response.status >= 500) {
    const data = err.response.data;
    if (data && typeof data.detail === "string" && data.detail) return data.detail;
    if (typeof data === "string" && data) return data;
    return "Server error. Please try again or check backend logs.";
  }
  const d = err.response?.data?.detail;
  if (typeof d === "string" && d) return d;
  if (Array.isArray(d) && d.length) return d.map((x) => x.msg || x.message).join(". ");
  return fallback;
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left: Form */}
      <div className="w-full lg:w-[48%] flex flex-col justify-center px-6 sm:px-12 py-12 bg-theme-auth-form">
        <div className="w-full max-w-md mx-auto">
          <Link to="/" className="inline-flex items-center gap-2 mb-10">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-primary text-white font-bold text-sm shadow-lg shadow-indigo-200/50">
              S
            </span>
            <span className="font-bold text-slate-900 text-xl">Smart Interview Coach</span>
          </Link>
          <p className="text-slate-600 text-sm mb-1">Welcome back</p>
          <h1 className="text-2xl font-bold text-slate-900 mb-8">Login with your email</h1>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-xl bg-red-50 text-red-700 px-4 py-3 text-sm border border-red-200">
                {error}
              </div>
            )}
            <div>
              <label className="block text-slate-700 text-sm font-medium mb-2">Email</label>
              <div className="relative rounded-xl border border-slate-200 bg-white/80 focus-within:ring-2 focus-within:ring-brand-primary focus-within:border-brand-primary shadow-sm">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border-0 bg-transparent text-slate-900 placeholder-slate-400 focus:ring-0"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-slate-700 text-sm font-medium mb-2">Password</label>
              <div className="relative rounded-xl border border-slate-200 bg-white/80 focus-within:ring-2 focus-within:ring-brand-primary focus-within:border-brand-primary shadow-sm">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border-0 bg-transparent text-slate-900 placeholder-slate-400 focus:ring-0"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-brand-primary py-3.5 font-semibold text-white hover:bg-indigo-600 shadow-lg shadow-indigo-200/50 transition"
            >
              Login
            </button>
          </form>

          <p className="mt-8 text-center text-slate-600 text-sm">
            Don&apos;t have an account ?{" "}
            <Link to="/signup" className="text-brand-primary font-semibold underline hover:no-underline">
              Create new account
            </Link>
          </p>
        </div>
      </div>

      {/* Right: Promotional */}
      <div className="hidden lg:flex lg:w-[52%] bg-theme-auth-panel relative overflow-hidden flex-col justify-center px-12 py-16">
        <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_center,_white_1px,_transparent_1px)] [background-size:20px_20px]" />
        <div className="relative z-10">
          <div className="flex gap-1.5 mb-6">
            <span className="w-2 h-2 rounded-full bg-white" />
            <span className="w-2 h-2 rounded-full bg-white/40" />
            <span className="w-2 h-2 rounded-full bg-white/40" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">Trusted by candidates & recruiters</h2>
          <p className="text-white/90 text-lg">Top companies use Smart Interview Coach for interview prep and feedback.</p>
          <div className="grid grid-cols-3 gap-6 mt-12 max-w-md">
            {["Tech", "Product", "Startup", "MNC", "HR", "Recruit"].map((label, i) => (
              <div
                key={i}
                className="rounded-xl bg-white/10 backdrop-blur px-4 py-3 text-center text-white font-semibold text-sm"
              >
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
