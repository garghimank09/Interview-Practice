import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import JobMarquee from "../components/JobMarquee";
import { useAuth } from "../context/AuthContext";

const TRANSFORMATIONS = [
  {
    name: "Sandeep Singh",
    company: "Innovaccer",
    beforeRole: "Chemical Engineer",
    afterRole: "Software Engineer",
    image: "https://randomuser.me/api/portraits/men/32.jpg"
  },
  {
    name: "Kabita Mondal",
    company: "Thoughtworks",
    beforeRole: "M.Sc in CS",
    afterRole: "Application Developer",
    image: "https://randomuser.me/api/portraits/women/44.jpg"
  },
  {
    name: "Akash Ingoley",
    company: "PayGlocal",
    beforeRole: "Gap year",
    afterRole: "Software Developer",
    image: "https://randomuser.me/api/portraits/men/86.jpg"
  },
  {
    name: "Priya Sharma",
    company: "Microsoft",
    beforeRole: "Support Engineer",
    afterRole: "SDE-2",
    image: "https://randomuser.me/api/portraits/women/68.jpg"
  },
  {
    name: "Rohan Das",
    company: "Amazon",
    beforeRole: "Service Based Co.",
    afterRole: "SDE-1",
    image: "https://randomuser.me/api/portraits/men/46.jpg"
  },
  {
    name: "Neha Gupta",
    company: "Atlassian",
    beforeRole: "Testing Role",
    afterRole: "Frontend Engineer",
    image: "https://randomuser.me/api/portraits/women/24.jpg"
  }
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
  const total = TRANSFORMATIONS.length;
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
    <section className="py-16 bg-mesh">
      <div className="max-w-screen-2xl mx-auto px-4 md:px-20">
        <h2 className="text-center text-2xl md:text-3xl font-bold text-slate-900 mb-2">
          Those <span className="text-brand-primary">Who</span> Acted And Transformed
        </h2>
        <p className="text-center text-slate-600 mb-10">See real career transitions from our users</p>
        <div className="relative">
          <div className="overflow-hidden rounded-xl py-4">
            <div
              className="flex"
              style={{
                transform: `translateX(-${translatePct}%)`,
                transition: `transform ${SLIDER_EASE_MS}ms ${EASE_CURVE}`,
              }}
            >
              {TRANSFORMATIONS.map((t, i) => (
                <div
                  key={i}
                  className="shrink-0 px-2"
                  style={{ width: `${cardWidthPct}%` }}
                >
                  <div className="card-3d rounded-2xl card-tint-slate p-6 h-full flex flex-col items-center text-center group">

                    {/* Profile Image */}
                    <div className="relative mb-4">
                      <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-slate-100 shadow-sm">
                        <img
                          src={t.image}
                          alt={t.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(t.name)}&background=random`;
                          }}
                        />
                      </div>
                    </div>

                    {/* Name & Company */}
                    <h3 className="text-lg font-bold text-slate-900 mb-1">{t.name}</h3>
                    <div className="flex items-center gap-2 mb-6 opacity-80 grayscale group-hover:grayscale-0 transition-all">
                      <span className="font-bold text-slate-700 text-lg">{t.company}</span>
                    </div>

                    {/* Before / After Transformation */}
                    <div className="w-full flex items-center justify-between mt-auto">
                      {/* Before */}
                      <div className="flex flex-col items-center w-1/3">
                        <span className="bg-red-50 text-red-500 text-[10px] uppercase font-bold px-2 py-1 rounded mb-2">
                          Before
                        </span>
                        <span className="text-slate-800 font-semibold text-xs md:text-sm leading-tight">
                          {t.beforeRole}
                        </span>
                      </div>

                      {/* Arrow */}
                      <div className="flex flex-col items-center justify-center w-1/3 text-indigo-300">
                        <svg className="w-8 h-8 opacity-50" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M5.536 21.886a1.004 1.004 0 0 0 1.033-.064l13-9a1 1 0 0 0 0-1.644l-13-9A1 1 0 0 0 5 3v18a1 1 0 0 0 .536.886z" opacity=".5" /><path d="M12.536 21.886a1.004 1.004 0 0 0 1.033-.064l13-9a1 1 0 0 0 0-1.644l-13-9A1 1 0 0 0 12 3v18a1 1 0 0 0 .536.886z" />
                        </svg>
                        <div className="flex -space-x-3 text-indigo-200">
                          <svg className="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                          <svg className="w-6 h-6 animate-pulse delay-75" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                        </div>
                      </div>

                      {/* After */}
                      <div className="flex flex-col items-center w-1/3">
                        <span className="bg-green-50 text-green-500 text-[10px] uppercase font-bold px-2 py-1 rounded mb-2">
                          After
                        </span>
                        <span className="text-slate-800 font-bold text-xs md:text-sm leading-tight">
                          {t.afterRole}
                        </span>
                      </div>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={index === 0}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 md:-translate-x-4 w-10 h-10 rounded-full glass-card border border-white/50 shadow-glass flex items-center justify-center text-slate-600 hover:scale-110 hover:shadow-glass-lg disabled:opacity-40 disabled:pointer-events-none z-10 transition-transform"
            aria-label="Previous"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={index >= maxIndex}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 md:translate-x-4 w-10 h-10 rounded-full glass-card border border-white/50 shadow-glass flex items-center justify-center text-slate-600 hover:scale-110 hover:shadow-glass-lg disabled:opacity-40 disabled:pointer-events-none z-10 transition-transform"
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
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${i === index ? "bg-brand-primary scale-125 shadow-lg" : "bg-slate-300 hover:bg-slate-400"}`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// CountUp Animation Component (Scroll Triggered - Runs Once)
function CountUp({ end, suffix = "", duration = 2000 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          let startTime;
          let animationFrame;

          const animate = (currentTime) => {
            if (!startTime) startTime = currentTime;
            const progress = currentTime - startTime;

            if (progress < duration) {
              const ease = 1 - Math.pow(1 - progress / duration, 3);
              setCount(Math.floor(ease * end));
              animationFrame = requestAnimationFrame(animate);
            } else {
              setCount(end);
            }
          };
          animationFrame = requestAnimationFrame(animate);
          // Optional: Stop observing once triggered
          if (ref.current) observer.unobserve(ref.current);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) observer.observe(ref.current);

    return () => observer.disconnect();
  }, [end, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
}

// Courses Data
const PROGRAM_DATA = {
  "Full Stack Development": [
    {
      title: "JAVA- Full Stack Development With Gen AI",
      duration: "8 MONTHS",
      gradient: "from-violet-500 to-purple-500",
      illustration: "https://api.dicebear.com/9.x/notionists/svg?seed=Felix&backgroundColor=transparent",
      tech: ["Java", "Spring", "Microservices", "React", "AWS"],
    },
    {
      title: "MERN- Full Stack Development With Gen AI",
      duration: "6 MONTHS",
      gradient: "from-emerald-500 to-teal-500",
      illustration: "https://api.dicebear.com/9.x/notionists/svg?seed=Aneka&backgroundColor=transparent",
      tech: ["MongoDB", "Express", "React", "Node.js", "GenAI"],
    }
  ],
  "Data Analytics": [
    {
      title: "Data Analytics & Engineering with Python",
      duration: "6 MONTHS",
      gradient: "from-orange-400 to-red-400",
      illustration: "https://api.dicebear.com/9.x/notionists/svg?seed=Alexander&backgroundColor=transparent",
      tech: ["Python", "SQL", "Tableau", "PowerBI", "BigData"],
    },
    {
      title: "Business Analytics & Intelligence",
      duration: "5 MONTHS",
      gradient: "from-blue-400 to-cyan-400",
      illustration: "https://api.dicebear.com/9.x/notionists/svg?seed=Sophia&backgroundColor=transparent",
      tech: ["Excel", "SQL", "Statistics", "Tableau", "EDA"],
    }
  ],
  "Data Science & AI": [
    {
      title: "Data Science & Machine Learning",
      duration: "9 MONTHS",
      gradient: "from-indigo-500 to-blue-600",
      illustration: "https://api.dicebear.com/9.x/notionists/svg?seed=Robert&backgroundColor=transparent",
      tech: ["Python", "ML", "Deep Learning", "NLP", "TensorFlow"],
    },
    {
      title: "Generative AI & LLM Specialization",
      duration: "4 MONTHS",
      gradient: "from-fuchsia-500 to-pink-500",
      illustration: "https://api.dicebear.com/9.x/notionists/svg?seed=Sarah&backgroundColor=transparent",
      tech: ["LLMs", "LangChain", "OpenAI", "Vector DBs", "RAG"],
    }
  ]
};

import CallbackModal from "../components/CallbackModal";

function ProgramTabs() {
  const [activeTab, setActiveTab] = useState("Full Stack Development");
  const tabs = ["Full Stack Development", "Data Analytics", "Data Science & AI"];

  return (
    <div>
      {/* Tabs - Text with expanding underline */}
      <div className="flex flex-wrap items-end gap-x-12 gap-y-4 mb-12 border-b border-slate-200 pb-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`group relative pb-4 text-lg font-bold transition-colors duration-300 ${activeTab === tab ? "text-brand-primary" : "text-slate-500 hover:text-slate-800"}`}
          >
            <span className="flex items-center gap-2">
              {tab === "Full Stack Development" && <span>&lt;/&gt;</span>}
              {tab === "Data Analytics" && (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
                </svg>
              )}
              {tab === "Data Science & AI" && <span>🤖</span>}
              {tab}
            </span>
            <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-1 bg-brand-primary rounded-t-full transition-all duration-300 ease-out ${activeTab === tab ? "w-full" : "w-0 group-hover:w-full"}`} />
            <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-1 bg-slate-300 rounded-t-full transition-all duration-300 ease-out z-0 w-8 ${activeTab === tab ? "opacity-0" : "opacity-100 group-hover:opacity-0"}`} />
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8">
        {PROGRAM_DATA[activeTab].map((program, idx) => (
          <div key={idx} className="card-3d group flex flex-col glass-card rounded-3xl overflow-hidden border border-white/50 shadow-glass">
            {/* Banner Illustration */}
            <div className={`h-48 relative overflow-hidden bg-gradient-to-r ${program.gradient} p-6 flex items-center justify-center`}>
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
              {/* Simulated Floating Elements */}
              <div className="relative z-10 text-center">
                <img
                  src={program.illustration}
                  alt={program.title}
                  className="h-40 w-40 object-contain drop-shadow-md animate-bounce slow transform hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-0 left-[-40px] bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-lg text-xs font-mono border border-white/30 transform -rotate-12 shadow-sm">
                  {program.tech[0]}
                </div>
                <div className="absolute bottom-5 right-[-40px] bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-lg text-xs font-mono border border-white/30 transform rotate-12 shadow-sm">
                  {program.tech[1]}
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 flex flex-col flex-1">
              <div className="flex items-start justify-between mb-4">
                <span className="bg-indigo-50 text-brand-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1 border border-indigo-100">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {program.duration}
                </span>
              </div>

              <h3 className="text-2xl font-bold text-slate-800 mb-6 leading-tight">{program.title}</h3>

              <div className="mt-auto">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Technologies</p>
                <div className="flex flex-wrap gap-2 mb-8">
                  {program.tech.map((t, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-sm font-medium border border-slate-200 hover:bg-white hover:border-slate-300 transition-colors">
                      {t}
                    </span>
                  ))}
                </div>

                <button className="btn-glass w-full py-4 rounded-xl bg-gradient-to-r from-brand-primary to-indigo-500 text-white font-bold text-lg hover:from-indigo-600 hover:to-brand-primary active:scale-[0.98] transition-all shadow-lg shadow-indigo-200/50 flex items-center justify-center gap-2 group-hover:gap-4">
                  View Program <span>→</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const RobotTutor = () => (
  <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="absolute bottom-[-10px] right-[-10px] h-48 w-48 drop-shadow-lg transition-transform group-hover:scale-105">
    <circle cx="100" cy="100" r="90" fill="#bfdbfe" opacity="0.5" />
    <g transform="translate(40, 40)">
      {/* Head */}
      <rect x="25" y="10" width="70" height="60" rx="15" fill="#ffffff" stroke="#3b82f6" strokeWidth="4" />
      {/* Eyes */}
      <circle cx="45" cy="35" r="6" fill="#1e40af" />
      <circle cx="75" cy="35" r="6" fill="#1e40af" />
      {/* Mouth */}
      <path d="M 45 55 Q 60 65 75 55" stroke="#1e40af" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* Antenna */}
      <line x1="60" y1="10" x2="60" y2="-10" stroke="#3b82f6" strokeWidth="4" />
      <circle cx="60" cy="-15" r="5" fill="#ef4444" />
      {/* Body */}
      <path d="M 15 80 C 15 80, 105 80, 105 80 C 105 130, 85 150, 60 150 C 35 150, 15 130, 15 80" fill="#3b82f6" />
      {/* Graduation Cap */}
      <path d="M 60 5 L 90 15 L 60 25 L 30 15 Z" fill="#1e293b" />
    </g>
  </svg>
);

const RobotJob = () => (
  <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="absolute bottom-[-10px] right-[-10px] h-48 w-48 drop-shadow-lg transition-transform group-hover:scale-105">
    <circle cx="100" cy="100" r="90" fill="#e9d5ff" opacity="0.5" />
    <g transform="translate(40, 40)">
      {/* Head */}
      <rect x="25" y="10" width="70" height="60" rx="15" fill="#ffffff" stroke="#9333ea" strokeWidth="4" />
      {/* Eyes */}
      <rect x="40" y="30" width="12" height="8" rx="2" fill="#6b21a8" />
      <rect x="68" y="30" width="12" height="8" rx="2" fill="#6b21a8" />
      {/* Mouth */}
      <line x1="45" y1="55" x2="75" y2="55" stroke="#6b21a8" strokeWidth="3" strokeLinecap="round" />
      {/* Body */}
      <rect x="25" y="80" width="70" height="60" rx="10" fill="#9333ea" />
      {/* Tie */}
      <path d="M 60 80 L 65 95 L 60 110 L 55 95 Z" fill="#facc15" />
      {/* Briefcase handle */}
      <path d="M 100 100 L 100 90 Q 100 85 105 85 L 115 85 Q 120 85 120 90 L 120 100" stroke="#475569" strokeWidth="3" fill="none" />
      <rect x="95" y="100" width="30" height="40" fill="#334155" />
    </g>
  </svg>
);

// inside LandingHeader
function LandingHeader({ onCallback }) {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "My Profile", path: "/profile" },
    { name: "Resumes", path: "/resumes" },
    { name: "Jobs", path: "/jobs" },
    { name: "Sessions", path: "/sessions" },
  ];

  return (
    <nav className="fixed w-full z-50 top-0 glass border-b border-white/20 shadow-glass">
      <div className="max-w-screen-2xl mx-auto px-4 md:px-20 h-20 flex items-center">
        <Link to="/" className="flex items-center gap-2.5 transition-transform duration-200 hover:scale-[1.02]">
          <img src={logo} alt="Smart Interview Coach" className="h-16 w-auto object-contain drop-shadow-sm" />
          <span className="text-xl font-bold text-slate-900 tracking-tight">Smart Interview Coach</span>
        </Link>

        <div className="hidden md:flex items-center space-x-8 ml-auto">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className="nav-link text-[15px] font-medium text-slate-600 transition-colors duration-200 hover:text-brand-primary"
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-4 ml-8">
          <button
            onClick={onCallback}
            className="btn-glass px-6 py-2.5 text-[15px] font-semibold text-white bg-gradient-to-r from-brand-primary to-indigo-500 rounded-xl shadow-lg shadow-indigo-200/50 hover:shadow-indigo-300/50 transition-all duration-200 hover:-translate-y-0.5 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
            Request Callback
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="btn-glass px-6 py-2.5 text-[15px] font-semibold text-brand-primary border-2 border-brand-primary/60 rounded-xl hover:bg-brand-primary/10 hover:border-brand-primary transition-all duration-200 hover:-translate-y-0.5"
              >
                My Profile
              </Link>
              <button
                onClick={handleLogout}
                className="px-6 py-2.5 text-[15px] font-semibold text-slate-600 hover:text-slate-900 rounded-xl hover:bg-white/20 transition-all duration-200"
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="btn-glass px-6 py-2.5 text-[15px] font-semibold text-brand-primary border-2 border-brand-primary/60 rounded-xl hover:bg-brand-primary/10 hover:border-brand-primary transition-all duration-200 hover:-translate-y-0.5"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const [isCallbackOpen, setIsCallbackOpen] = useState(false);

  return (
    <div className="min-h-screen bg-mesh text-slate-800">
      <LandingHeader onCallback={() => setIsCallbackOpen(true)} />
      <CallbackModal isOpen={isCallbackOpen} onClose={() => setIsCallbackOpen(false)} />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-brand-primary/10 rounded-full blur-3xl animate-float-slow" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-brand-secondary/10 rounded-full blur-3xl animate-float-slow" style={{ animationDelay: "-2s" }} />
        <div className="max-w-screen-2xl mx-auto px-4 md:px-20 pt-32 pb-16 md:pt-40 md:pb-24 relative">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-10">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 mb-6">
                <div className="flex -space-x-3">
                  {[
                    "https://randomuser.me/api/portraits/women/44.jpg",
                    "https://randomuser.me/api/portraits/men/32.jpg",
                    "https://randomuser.me/api/portraits/women/68.jpg",
                    "https://randomuser.me/api/portraits/men/86.jpg"
                  ].map((src, i) => (
                    <img key={i} src={src} alt="User" className="h-10 w-10 rounded-full border-2 border-white shadow-md object-cover ring-2 ring-white/50" />
                  ))}
                </div>
                <span className="text-slate-600 text-sm font-medium">10k+ Happy Users</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 leading-tight">
                The <span className="text-brand-primary">Training</span> and Placement platform for your <span className="text-brand-primary">career</span>
              </h1>
              <p className="mt-4 text-lg text-slate-600">
                Get job-ready with AI-led mock interviews and expert feedback. Practice with real job descriptions and track your progress.
              </p>
              <div className="flex flex-wrap gap-4 mt-8">
                <Link
                  to={isAuthenticated ? "/sessions" : "/signup"}
                  className="btn-glass inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-indigo-500 px-6 py-3 font-medium text-white shadow-lg shadow-indigo-200/50 hover:shadow-indigo-300/50"
                >
                  Start practice <span className="text-lg">→</span>
                </Link>
                <Link
                  to="/jobs"
                  className="btn-glass inline-flex items-center gap-2 rounded-xl border-2 border-slate-300 px-6 py-3 font-medium text-slate-700 hover:border-brand-primary/50 hover:bg-white/50 transition-all"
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
            <div className="flex flex-col gap-6 w-full lg:max-w-md">
              <Link
                to="/sessions"
                className="card-3d group relative overflow-hidden rounded-3xl p-8 bg-gradient-to-br from-brand-primary to-cyan-500 text-white shadow-3d border border-white/20"
              >
                <div className="absolute inset-0 bg-black/5 group-hover:opacity-0 transition-opacity" />
                <div className="relative z-10 max-w-[65%]">
                  <h3 className="text-2xl font-bold uppercase tracking-wide mb-2">COURSES</h3>
                  <p className="font-medium text-lg leading-snug mb-8">Industry Ready Training to get <br /> you placed!</p>
                  <span className="inline-flex items-center gap-2 bg-white/95 text-slate-900 font-bold px-6 py-3 rounded-xl hover:bg-white transition shadow-lg">
                    View Courses <span className="text-xl leading-none">↗</span>
                  </span>
                </div>
                <RobotTutor />
              </Link>
              <Link
                to="/jobs"
                className="card-3d group relative overflow-hidden rounded-3xl p-8 bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-3d border border-white/20"
              >
                <div className="absolute inset-0 bg-black/5 group-hover:opacity-0 transition-opacity" />
                <div className="relative z-10 max-w-[65%]">
                  <h3 className="text-2xl font-bold uppercase tracking-wide mb-2">JOBS</h3>
                  <p className="font-medium text-lg leading-snug mb-8">If you're skilled, get hired directly with our FREE verified hiring drives!</p>
                  <span className="inline-flex items-center gap-2 bg-white/95 text-slate-900 font-bold px-6 py-3 rounded-xl hover:bg-white transition shadow-lg">
                    View Hiring Drives <span className="text-xl leading-none">↗</span>
                  </span>
                </div>
                <RobotJob />
              </Link>
            </div>
          </div>
        </div>
      </section>



      {/* Impact - glass strip */}
      <section className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-primary via-indigo-500 to-brand-secondary" />
        <div className="absolute inset-0 glass-dark" />
        <div className="max-w-screen-2xl mx-auto px-4 md:px-20 relative z-10">
          <h2 className="text-center text-2xl font-bold uppercase tracking-wider mb-10 text-white">Impact created</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-white">
            <div className="border-r border-white/30 last:border-r-0 pr-6 md:pr-8">
              <p className="text-sm uppercase tracking-wider opacity-90">Sessions completed</p>
              <p className="text-3xl md:text-4xl font-bold mt-1"><CountUp end={50} suffix="k+" /></p>
            </div>
            <div className="border-r border-white/30 pr-6 md:pr-8">
              <p className="text-sm uppercase tracking-wider opacity-90">Average score</p>
              <p className="text-3xl md:text-4xl font-bold mt-1"><CountUp end={78} suffix="%" /></p>
            </div>
            <div className="border-r border-white/30 pr-6 md:pr-8">
              <p className="text-sm uppercase tracking-wider opacity-90">Resumes uploaded</p>
              <p className="text-3xl md:text-4xl font-bold mt-1"><CountUp end={30} suffix="k+" /></p>
            </div>
            <div>
              <p className="text-sm uppercase tracking-wider opacity-90">Jobs matched</p>
              <p className="text-3xl md:text-4xl font-bold mt-1"><CountUp end={15} suffix="k+" /></p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials – card slider */}
      <TestimonialSlider />

      {/* Featured Programs Section */}
      <section className="py-20 bg-mesh">
        <div className="max-w-screen-2xl mx-auto px-4 md:px-20">
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-slate-900 mb-6 text-center md:text-left">
              Live Online and Self Paced practice tailored for you
            </h2>
            <ProgramTabs />
          </div>
        </div>
      </section>




      {/* Hiring / Jobs section */}
      <section className="py-20 bg-mesh overflow-hidden">
        <div className="max-w-screen-2xl mx-auto px-4 md:px-20">
          <div className="text-center mb-16">
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Hiring practice</p>
            <h2 className="text-3xl md:text-5xl font-bold text-slate-900">
              Attend <span className="text-brand-primary">FREE</span> mock sessions at your pace
            </h2>
            <p className="text-lg text-slate-600 mt-4 max-w-2xl mx-auto">
              Practice with real job descriptions from top companies and get AI-powered feedback instantly.
            </p>
          </div>

          <JobMarquee />

          <div className="text-center mt-12">
            <Link to="/jobs" className="text-brand-primary font-bold hover:underline text-lg">
              View all jobs →
            </Link>
          </div>
        </div>
      </section>

      {/* CTA footer - glass strip */}
      <footer className="border-t border-indigo-200/40 glass py-12">
        <div className="max-w-screen-2xl mx-auto px-4 md:px-20 text-center">
          <h2 className="text-xl font-bold text-slate-900">Ready to get job-ready?</h2>
          <p className="text-slate-600 mt-1">Sign up and start your first mock session today.</p>
          <div className="flex flex-wrap justify-center gap-4 mt-6">
            <Link
              to="/signup"
              className="btn-glass rounded-xl bg-gradient-to-r from-brand-primary to-indigo-500 px-6 py-3 font-medium text-white shadow-lg shadow-indigo-200/50 hover:shadow-indigo-300/50"
            >
              Get started free
            </Link>
            <Link
              to="/login"
              className="btn-glass rounded-xl border-2 border-slate-300 px-6 py-3 font-medium text-slate-700 hover:border-brand-primary/50 hover:bg-white/30"
            >
              Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
