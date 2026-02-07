import { Link, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";

export function Layout({ children }) {
  const location = useLocation();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "My Profile", path: "/profile" },
    { name: "Resumes", path: "/resumes" },
    { name: "Jobs", path: "/jobs" },
    { name: "Sessions", path: "/sessions" },
  ];

  return (
    <div className="min-h-screen bg-mesh font-sans text-slate-800">
      {/* Glass navbar with blur */}
      <nav className="fixed w-full z-50 top-0 glass border-b border-indigo-200/40 shadow-md shadow-indigo-900/5">
        <div className="max-w-screen-2xl mx-auto px-4 md:px-20 h-20 flex items-center">
          <Link
            to="/"
            className="flex items-center gap-2.5 transition-transform duration-200 hover:scale-[1.02]"
          >
            <img
              src={logo}
              alt="Smart Interview Coach"
              className="h-16 w-auto object-contain drop-shadow-sm"
            />
            <span className="text-xl font-bold text-slate-900 tracking-tight">
              Smart Interview Coach
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-8 ml-auto">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`nav-link text-[15px] font-medium transition-colors duration-200 ${
                  location.pathname === link.path
                    ? "text-brand-primary font-semibold active"
                    : "text-slate-600 hover:text-brand-primary"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-4 ml-8">
            <Link
              to="/login"
              className="btn-glass px-6 py-2.5 text-[15px] font-semibold text-brand-primary border-2 border-brand-primary/60 rounded-xl hover:bg-brand-primary/10 hover:border-brand-primary transition-all duration-200"
            >
              Login
            </Link>
            <button className="btn-glass px-6 py-2.5 text-[15px] font-semibold text-white bg-gradient-to-r from-brand-primary to-indigo-500 rounded-xl shadow-lg shadow-indigo-200/50 hover:shadow-indigo-300/50 transition-all duration-200 hover:-translate-y-0.5">
              Request Callback
            </button>
          </div>
        </div>
      </nav>

      {/* Content area under the nav - glass panel */}
      <main className="max-w-7xl mx-auto px-6 pt-40 pb-12">
        <div className="rounded-3xl content-panel-tint p-6 md:p-8 min-h-[60vh] content-under-nav">
          {children}
        </div>
      </main>
    </div>
  );
}
