import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function getErrorMessage(err, fallback = "Registration failed") {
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

const TESTIMONIALS = [
  { name: "Priya S.", company: "Tech Co", quote: "Smart Interview Coach refined my answers and helped me land an SDE role. The AI feedback was spot-on!" },
  { name: "Rahul M.", company: "Product Co", quote: "I came from a non-CS background. The mock sessions and structured feedback made a real difference." },
  { name: "Anita K.", company: "Startup", quote: "I improved my average score by 20% in a month. Highly recommend for anyone preparing for interviews." },
  { name: "Vikram D.", company: "Startup", quote: "From resume upload to mock sessions, everything in one platform. Saved me a lot of time." },
  { name: "Meera P.", company: "MNC", quote: "The AI evaluation and category-wise feedback helped me focus on weak areas. Highly recommend!" },
  { name: "Kabita M.", company: "Product Co", quote: "I highly recommend Smart Interview Coach for anyone looking to improve their skills and land their dream job." },
];

const SLIDER_INTERVAL_MS = 4000;

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const id = setInterval(() => {
      setTestimonialIndex((i) => (i >= TESTIMONIALS.length - 1 ? 0 : i + 1));
    }, SLIDER_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await register(email, password);
      navigate("/", { replace: true });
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
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Create your account</h1>
          <p className="text-slate-600 text-sm mb-8">Enter your details to get started on your learning journey</p>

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
                  placeholder="Enter password (min 6 characters)"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border-0 bg-transparent text-slate-900 placeholder-slate-400 focus:ring-0"
                  required
                  minLength={6}
                />
              </div>
            </div>
            <p className="text-slate-600 text-xs">
              By clicking &quot;Get Started Free&quot;, you agree to our{" "}
              <Link to="/" className="text-brand-primary underline hover:no-underline">Terms & Conditions</Link>
            </p>
            <button
              type="submit"
              className="w-full rounded-xl bg-brand-primary py-3.5 font-semibold text-white hover:bg-indigo-600 shadow-lg shadow-indigo-200/50 transition"
            >
              Get Started Free
            </button>
          </form>

          <p className="mt-10 text-center text-slate-600 text-sm">
            Already have an account ?{" "}
            <Link to="/login" className="text-brand-primary font-semibold underline hover:no-underline">
              Login
            </Link>
          </p>
        </div>
      </div>

      {/* Right: Hear it from our students – testimonial slider */}
      <div className="hidden lg:flex lg:w-[52%] bg-theme-auth-panel relative overflow-hidden flex-col justify-center px-12 py-16">
        <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_center,_rgba(147,197,253,0.4)_1px,_transparent_1px)] [background-size:24px_24px]" />
        <div className="absolute right-8 top-20 text-[140px] font-bold text-white/[0.06] select-none leading-none">
          66
        </div>
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-white mb-2">Hear it from our students</h2>
          <p className="text-white/90 text-lg mb-6">1500+ students have been placed till now.</p>
          <div className="flex gap-1.5 mb-6">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setTestimonialIndex(i)}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  i === testimonialIndex ? "bg-white scale-125" : "bg-white/40 hover:bg-white/60"
                }`}
                aria-label={`Go to testimonial ${i + 1}`}
              />
            ))}
          </div>
          <div className="overflow-hidden rounded-xl">
            <div
              className="flex transition-transform duration-300 ease-out"
              style={{ transform: `translateX(-${testimonialIndex * 100}%)` }}
            >
              {TESTIMONIALS.map((t, i) => (
                <div key={i} className="w-full shrink-0 pr-4">
                  <div className="rounded-xl bg-white/95 border border-white/80 p-5 shadow-lg flex gap-4">
                    <span className="h-14 w-14 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-lg shrink-0">
                      {t.name.charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900">{t.name}</p>
                      <p className="text-slate-600 text-sm">Placed at {t.company}</p>
                      <p className="text-slate-600 text-sm mt-2 leading-relaxed">&quot;{t.quote}&quot;</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
