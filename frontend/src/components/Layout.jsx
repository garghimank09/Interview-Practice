import { Link } from "react-router-dom";

export function Layout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <nav className="border-b border-slate-200 bg-white sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
          <Link to="/" className="font-semibold text-slate-900">Smart Interview Coach</Link>
          <div className="flex items-center gap-4">
            <Link to="/" className="text-slate-600 hover:text-blue-600 text-sm font-medium">Home</Link>
            <Link to="/profile" className="text-slate-600 hover:text-blue-600 text-sm font-medium">My Profile</Link>
            <Link to="/resumes" className="text-slate-600 hover:text-blue-600 text-sm font-medium">Resumes</Link>
            <Link to="/jobs" className="text-slate-600 hover:text-blue-600 text-sm font-medium">Jobs</Link>
            <Link to="/sessions" className="text-slate-600 hover:text-blue-600 text-sm font-medium">Sessions</Link>
          </div>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
