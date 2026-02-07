import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Layout } from "../components/Layout";

export default function Profile() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [me, setMe] = useState(null);

  function handleLogout() {
    logout();
    navigate("/login");
  }
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/auth/me"), api.get("/sessions")])
      .then(([meRes, sessionsRes]) => {
        setMe(meRes.data);
        setSessions(sessionsRes.data ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const recentSessions = me?.recent_sessions ?? sessions.slice(0, 5);
  const chartData = sessions
    .filter((s) => s.average_score != null)
    .slice(0, 10)
    .map((s) => ({
      name: s.title?.slice(0, 15) || "Session",
      score: s.average_score,
      count: s.evaluations_count,
    }));

  const strengths = me?.strengths ?? [];
  const areasToImprove = me?.areas_to_improve ?? [];

  return (
    <Layout>
      {/* Profile header */}
      <div className="card-3d mb-8 rounded-2xl card-tint-indigo p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-primary to-indigo-500 text-2xl font-bold text-white shadow-lg shadow-indigo-200/50">
              {me?.email?.charAt(0).toUpperCase() ?? "?"}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Profile</h1>
              {loading ? (
                <p className="text-slate-600 text-sm mt-1">Loading...</p>
              ) : me ? (
                <>
                  <p className="text-slate-900 font-medium mt-1">{me.email}</p>
                  <p className="text-slate-600 text-sm mt-0.5">Member · Smart Interview Coach</p>
                </>
              ) : (
                <p className="text-slate-600 text-sm mt-1">Could not load profile.</p>
              )}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="btn-glass self-start sm:self-center rounded-xl border border-white/50 bg-white/50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white/80 hover:border-slate-300 transition-all"
          >
            Log out
          </button>
        </div>
      </div>

      {/* Dashboard section inside profile */}
      <div className="mb-6 mt-2">
        <h2 className="text-lg font-semibold text-slate-900 mb-1">Dashboard</h2>
        <p className="text-slate-600 text-sm">Overview of your progress and activity</p>
      </div>

      {/* Account & Activity */}
      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <div className="card-3d md:col-span-2 rounded-2xl card-tint-cyan p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-2">Account</p>
          {loading ? (
            <p className="text-slate-600 text-sm">Loading...</p>
          ) : me ? (
            <>
              <p className="text-slate-900 font-medium">{me.email}</p>
              <p className="text-slate-600 text-sm mt-0.5">Member · Smart Interview Coach</p>
            </>
          ) : (
            <p className="text-slate-600 text-sm">Could not load profile.</p>
          )}
        </div>
        <div className="card-3d rounded-2xl card-tint-warm p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-3">Activity</p>
          {loading ? (
            <p className="text-slate-600 text-sm">Loading...</p>
          ) : me ? (
            <ul className="space-y-2 text-sm">
              <li className="flex justify-between text-slate-600">
                <span>Mock sessions</span>
                <span className="font-medium text-slate-900 tabular-nums">{me.sessions_count}</span>
              </li>
              <li className="flex justify-between text-slate-600">
                <span>Resumes</span>
                <span className="font-medium text-slate-900 tabular-nums">{me.resumes_count}</span>
              </li>
              <li className="flex justify-between text-slate-600">
                <span>Job descriptions</span>
                <span className="font-medium text-slate-900 tabular-nums">{me.jobs_count}</span>
              </li>
            </ul>
          ) : (
            <p className="text-slate-600 text-sm">—</p>
          )}
        </div>
      </div>

      {/* Strengths & areas to improve */}
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        <div className="card-3d rounded-2xl card-tint-indigo p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-3">Strengths</p>
          {loading ? (
            <p className="text-slate-600 text-sm">Loading...</p>
          ) : strengths.length === 0 ? (
            <p className="text-slate-600 text-sm">
              Complete mock sessions with evaluated answers to see strengths by category (e.g. behavioral, technical).
            </p>
          ) : (
            <ul className="space-y-1.5">
              {strengths.map((s) => (
                <li key={s} className="text-sm text-emerald-700 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {s}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card-3d rounded-2xl card-tint-warm p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-3">Areas to improve</p>
          {loading ? (
            <p className="text-slate-600 text-sm">Loading...</p>
          ) : areasToImprove.length === 0 ? (
            <p className="text-slate-600 text-sm">
              Complete mock sessions to see suggested areas for improvement by category.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {areasToImprove.map((a) => (
                <li key={a} className="text-sm text-amber-700 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  {a}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Session scores chart */}
      <div className="card-3d rounded-2xl card-tint-slate p-5 mb-8">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-4">Session scores (last 10)</p>
        {loading ? (
          <p className="text-slate-600 text-sm">Loading...</p>
        ) : chartData.length === 0 ? (
          <p className="text-slate-600 text-sm">Complete some sessions to see scores here.</p>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0" }} />
                <Bar dataKey="score" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Recent activity */}
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-3">Recent activity</p>
        {loading ? (
          <p className="text-slate-600 text-sm">Loading...</p>
        ) : recentSessions.length === 0 ? (
          <p className="text-slate-600 text-sm">
            No sessions yet. Create one from Jobs → Generate questions → Start session.
          </p>
        ) : (
          <ul className="space-y-2">
            {recentSessions.map((s) => (
              <li key={s.id}>
                <Link
                  to={`/sessions/${s.id}`}
                  className="card-3d flex items-center justify-between rounded-xl card-tint-violet px-4 py-3 hover:border-brand-primary/50 transition-all"
                >
                  <span className="text-slate-900 font-medium">{s.title}</span>
                  <span className="text-slate-600 text-sm tabular-nums">
                    {s.evaluations_count != null ? `${s.evaluations_count} evaluated` : ""}
                    {s.average_score != null ? ` · Avg ${Math.round(s.average_score)}%` : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Layout>
  );
}
