import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const TESTIMONIALS = [
  { name: "Priya S.", role: "Placed at Tech Co", quote: "Mock sessions and AI feedback helped me improve my answers and land my current role." },
  { name: "Rahul M.", role: "SDE at Product Co", quote: "Coming from a non-CS background, the structured practice and feedback made a real difference." },
  { name: "Anita K.", role: "After", quote: "The resume-to-job matching and interview prep in one place is exactly what I needed." },
  { name: "Vikram D.", role: "Placed at Startup", quote: "I could see my strengths and weak areas clearly. Improved every week with the dashboard." },
  { name: "Meera P.", role: "Placed at MNC", quote: "The AI evaluation and category-wise feedback helped me focus on weak areas. Highly recommend!" },
  { name: "Arjun K.", role: "SDE at Startup", quote: "From resume upload to mock sessions, everything in one platform. Saved me a lot of time." },
];

const SLIDER_EASE_MS = 300;
const EASE_CURVE = "cubic-bezier(0.33, 1, 0.68, 1)";
const AUTO_SLIDE_INTERVAL_MS = 3000;

function useCardsPerView() {
  const [n, setN] = useState(1);
  useEffect(() => {
    const mq = (w) => window.matchMedia(`(min-width: ${w}px)`);
    const update = () => {
      if (mq("1024px").matches) setN(4);
      else if (mq("768px").matches) setN(2);
      else setN(1);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return n;
}

function TestimonialSlider() {
  const [index, setIndex] = useState(0);
  const cardsPerView = useCardsPerView();
  const total = TESTIMONIALS.length;
  const maxIndex = Math.max(0, total - cardsPerView);
  const go = (delta) => setIndex((i) => Math.max(0, Math.min(maxIndex, i + delta)));

  useEffect(() => {
    if (maxIndex < 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i >= maxIndex ? 0 : i + 1));
    }, AUTO_SLIDE_INTERVAL_MS);
    return () => clearInterval(id);
  }, [maxIndex]);

  const cardWidthPct = 100 / cardsPerView;
  const translatePct = index * cardWidthPct;
  return (
    <section className="py-16 bg-white bg-[length:20px_20px] [background-image:radial-gradient(circle,#cbd5e1_1px,transparent_1px)]">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-center text-2xl md:text-3xl font-bold text-slate-900 mb-2">
          Those <span className="text-blue-500">Who</span> Acted And Transformed
        </h2>
        <p className="text-center text-slate-600 mb-10">See what our users say about Smart Interview Coach</p>
        <div className="relative">
          <div className="overflow-hidden rounded-xl">
            <div
              className="flex"
              style={{
                transform: `translateX(-${translatePct}%)`,
                transition: `transform ${SLIDER_EASE_MS}ms ${EASE_CURVE}`,
              }}
            >
              {TESTIMONIALS.map((t, i) => (
                <div
                  key={i}
                  className="shrink-0 px-1 md:px-2"
                  style={{ width: `${cardWidthPct}%` }}
                >
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition h-full">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="h-12 w-12 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-semibold">
                        {t.name.charAt(0)}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-900">{t.name}</p>
                        <p className="text-xs text-slate-500">{t.role}</p>
                      </div>
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed">&quot;{t.quote}&quot;</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={index === 0}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 md:-translate-x-4 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none z-10"
            aria-label="Previous"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={index >= maxIndex}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 md:translate-x-4 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none z-10"
            aria-label="Next"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: maxIndex + 1 }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIndex(i)}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  i === index ? "bg-blue-500 scale-125" : "bg-slate-300 hover:bg-slate-400"
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function LandingHeader() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded bg-blue-600 text-white font-bold text-sm">
            S
          </span>
          <span className="font-bold text-slate-900 text-lg">Smart Interview Coach</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          <Link to="/resumes" className="text-slate-600 hover:text-blue-600 text-sm font-medium border-b-2 border-transparent hover:border-blue-600 pb-0.5">
            Resumes
          </Link>
          <Link to="/jobs" className="text-slate-600 hover:text-blue-600 text-sm font-medium border-b-2 border-transparent hover:border-blue-600 pb-0.5">
            Jobs
          </Link>
          <Link to="/sessions" className="text-slate-600 hover:text-blue-600 text-sm font-medium border-b-2 border-transparent hover:border-blue-600 pb-0.5">
            Sessions
          </Link>
          <span className="text-slate-600 hover:text-blue-600 text-sm font-medium cursor-pointer flex items-center gap-0.5">
            More <span className="text-xs">▾</span>
          </span>
        </nav>
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                My Profile
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-800 hover:text-white hover:border-slate-800 transition"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 flex items-center gap-1.5"
              >
                <span className="inline-block w-3.5 h-3.5 border-l-2 border-t-2 border-white rotate-[-135deg] translate-y-0.5" />
                Request Callback
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-white text-slate-800">
      <LandingHeader />

      {/* Hero */}
      <section className="relative bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] bg-[length:24px_24px] [background-image:linear-gradient(#e2e8f0_1px,transparent_1px),linear-gradient(90deg,#e2e8f0_1px,transparent_1px)]">
        <div className="max-w-6xl mx-auto px-4 pt-10 pb-16 md:pt-14 md:pb-24">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-10">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 mb-6">
                <span className="flex gap-1">
                  {[1, 2, 3].map((i) => (
                    <span key={i} className="h-8 w-8 rounded-full bg-slate-300 border-2 border-white shadow" />
                  ))}
                </span>
                <span className="text-slate-600 text-sm font-medium">10k+ Happy Users</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 leading-tight">
                The <span className="text-blue-600">Training</span> and{" "}
                <span className="text-blue-600">Placement</span> platform for your{" "}
                <span className="text-blue-600">career</span>
              </h1>
              <p className="mt-4 text-lg text-slate-600">
                Get job-ready with AI-led mock interviews and expert feedback. Practice with real job descriptions and track your progress.
              </p>
              <div className="flex flex-wrap gap-4 mt-8">
                <Link
                  to={isAuthenticated ? "/sessions" : "/signup"}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
                >
                  Start practice <span className="text-lg">→</span>
                </Link>
                <Link
                  to="/jobs"
                  className="inline-flex items-center gap-2 rounded-lg border-2 border-slate-300 px-5 py-3 font-medium text-slate-700 hover:border-slate-400"
                >
                  View jobs
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-6 mt-10 text-slate-500 text-sm">
                <span className="flex items-center gap-1.5">LinkedIn Top Companies</span>
                <span className="flex items-center gap-1.5">Trusted by recruiters</span>
                <span className="flex items-center gap-1.5">AI-powered feedback</span>
              </div>
            </div>
            {/* Right-side CTA cards */}
            <div className="flex flex-col gap-4 w-full lg:max-w-sm">
              <Link
                to="/sessions"
                className="block rounded-2xl p-6 bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg hover:shadow-xl transition"
              >
                <span className="text-xs font-bold uppercase tracking-wider opacity-90">Mock interviews</span>
                <p className="mt-2 font-semibold text-lg">Industry-ready practice to get you placed!</p>
                <span className="inline-flex items-center gap-1 mt-4 text-sm font-medium border border-white/80 rounded-lg px-3 py-2 w-fit">
                  Start session <span>→</span>
                </span>
              </Link>
              <Link
                to="/jobs"
                className="block rounded-2xl p-6 bg-gradient-to-br from-violet-600 to-purple-700 text-white shadow-lg hover:shadow-xl transition"
              >
                <span className="text-xs font-bold uppercase tracking-wider opacity-90">Jobs</span>
                <p className="mt-2 font-semibold text-lg">Match with roles and practice with real job descriptions.</p>
                <span className="inline-flex items-center gap-1 mt-4 text-sm font-medium border border-white/80 rounded-lg px-3 py-2 w-fit">
                  View jobs <span>→</span>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Impact */}
      <section className="bg-blue-600 text-white py-12">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-center text-2xl font-bold uppercase tracking-wider mb-10">Impact created</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="border-r border-white/30 last:border-r-0 pr-6 md:pr-8">
              <p className="text-sm uppercase tracking-wider opacity-90">Sessions completed</p>
              <p className="text-3xl md:text-4xl font-bold mt-1">50k+</p>
            </div>
            <div className="border-r border-white/30 pr-6 md:pr-8">
              <p className="text-sm uppercase tracking-wider opacity-90">Average score</p>
              <p className="text-3xl md:text-4xl font-bold mt-1">78%</p>
            </div>
            <div className="border-r border-white/30 pr-6 md:pr-8">
              <p className="text-sm uppercase tracking-wider opacity-90">Resumes uploaded</p>
              <p className="text-3xl md:text-4xl font-bold mt-1">30k+</p>
            </div>
            <div>
              <p className="text-sm uppercase tracking-wider opacity-90">Jobs matched</p>
              <p className="text-3xl md:text-4xl font-bold mt-1">15k+</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials – card slider */}
      <TestimonialSlider />

      {/* Choose your path / Features */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">
            Live Online and Self Paced practice tailored for you
          </h2>
          <p className="text-slate-600 mb-8">
            Mock interviews and placement prep with hiring-drive style sessions to help you land your dream tech job.
          </p>
          <div className="flex flex-wrap gap-3 mb-8">
            <span className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium flex items-center gap-2">
              <span>⟨ ⟩</span> Full Stack & DSA
            </span>
            <span className="rounded-lg border border-slate-300 bg-white text-slate-700 px-4 py-2 text-sm font-medium">
              Behavioral
            </span>
            <span className="rounded-lg border border-slate-300 bg-white text-slate-700 px-4 py-2 text-sm font-medium">
              System Design
            </span>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <Link
              to="/sessions"
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-blue-200 transition flex flex-col"
            >
              <div className="h-32 rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-4xl mb-4">
                🎤
              </div>
              <h3 className="font-bold text-slate-900 text-lg">Mock Interview – Full Stack & Gen AI</h3>
              <p className="text-slate-600 text-sm mt-1 flex-1">Practice with job-based questions and get AI feedback with scores.</p>
              <p className="text-blue-600 font-medium text-sm mt-3 flex items-center gap-1">
                Start session <span>→</span>
              </p>
            </Link>
            <Link
              to="/resumes"
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-blue-200 transition flex flex-col"
            >
              <div className="h-32 rounded-lg bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center text-4xl mb-4">
                📄
              </div>
              <h3 className="font-bold text-slate-900 text-lg">Resume + Job matching</h3>
              <p className="text-slate-600 text-sm mt-1 flex-1">Upload your resume, add job descriptions, and get tailored interview questions.</p>
              <p className="text-blue-600 font-medium text-sm mt-3 flex items-center gap-1">
                Upload resume <span>→</span>
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Hiring / Jobs section */}
      <section className="py-16 bg-white bg-[length:24px_24px] [background-image:linear-gradient(#e2e8f0_1px,transparent_1px),linear-gradient(90deg,#e2e8f0_1px,transparent_1px)]">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Hiring practice</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-1">
              Attend <span className="text-blue-600">FREE</span> mock sessions at your pace
            </h2>
            <p className="text-slate-600 mt-2">Practice with real job descriptions and get AI-powered feedback.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { company: "Tech Product Co", role: "Full Stack Developer", salary: "8–12 LPA", location: "Remote" },
              { company: "Startup XYZ", role: "SDE 1", salary: "7 LPA", location: "Bangalore" },
              { company: "Global IT Services", role: "Backend Developer", salary: "10 LPA", location: "Hyderabad" },
            ].map((job, i) => (
              <div key={i} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition">
                <p className="font-bold text-blue-600">{job.company}</p>
                <p className="font-medium text-slate-900 mt-1">{job.role}</p>
                <p className="text-slate-600 text-sm mt-1">{job.salary}</p>
                <p className="text-slate-500 text-sm mt-1 flex items-center gap-1">
                  <span className="inline-block w-3 h-3 rounded-full bg-slate-300" /> {job.location}
                </p>
                <Link
                  to="/jobs"
                  className="inline-flex items-center gap-1 mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Practice now <span>→</span>
                </Link>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/jobs" className="text-blue-600 font-medium hover:underline">
              View all jobs →
            </Link>
          </div>
        </div>
      </section>

      {/* CTA footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-xl font-bold text-slate-900">Ready to get job-ready?</h2>
          <p className="text-slate-600 mt-1">Sign up and start your first mock session today.</p>
          <div className="flex flex-wrap justify-center gap-4 mt-6">
            <Link
              to="/signup"
              className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
            >
              Get started free
            </Link>
            <Link
              to="/login"
              className="rounded-lg border border-slate-300 px-6 py-3 font-medium text-slate-700 hover:bg-slate-100"
            >
              Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
