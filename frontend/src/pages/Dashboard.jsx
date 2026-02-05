import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { api } from "../api/client";
import { Layout } from "../components/Layout";

export default function Dashboard() {
  const [me, setMe] = useState(null);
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
    .map((s) => ({ name: s.title?.slice(0, 15) || "Session", score: s.average_score, count: s.evaluations_count }));

  const strengths = me?.strengths ?? [];
  const areasToImprove = me?.areas_to_improve ?? [];

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white tracking-tight">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Overview of your progress and activity</p>
      </div>

      {/* Profile and activity — no avatar, professional text-only */}
      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <div className="md:col-span-2 rounded-lg border border-slate-700/80 bg-slate-800/50 p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-2">Account</p>
          {loading ? (
            <p className="text-slate-400 text-sm">Loading...</p>
          ) : me ? (
            <>
              <p className="text-white font-medium">{me.email}</p>
              <p className="text-slate-400 text-sm mt-0.5">Member · Smart Interview Coach</p>
            </>
          ) : (
            <p className="text-slate-400 text-sm">Could not load profile.</p>
          )}
        </div>
        <div className="rounded-lg border border-slate-700/80 bg-slate-800/50 p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-3">Activity</p>
          {loading ? (
            <p className="text-slate-400 text-sm">Loading...</p>
          ) : me ? (
            <ul className="space-y-2 text-sm">
              <li className="flex justify-between text-slate-300">
                <span>Mock sessions</span>
                <span className="font-medium text-white tabular-nums">{me.sessions_count}</span>
              </li>
              <li className="flex justify-between text-slate-300">
                <span>Resumes</span>
                <span className="font-medium text-white tabular-nums">{me.resumes_count}</span>
              </li>
              <li className="flex justify-between text-slate-300">
                <span>Job descriptions</span>
                <span className="font-medium text-white tabular-nums">{me.jobs_count}</span>
              </li>
            </ul>
          ) : (
            <p className="text-slate-400 text-sm">—</p>
          )}
        </div>
      </div>

      {/* Strengths & areas to improve */}
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        <div className="rounded-lg border border-slate-700/80 bg-slate-800/50 p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-3">Strengths</p>
          {loading ? (
            <p className="text-slate-400 text-sm">Loading...</p>
          ) : strengths.length === 0 ? (
            <p className="text-slate-400 text-sm">Complete mock sessions with evaluated answers to see strengths by category (e.g. behavioral, technical).</p>
          ) : (
            <ul className="space-y-1.5">
              {strengths.map((s) => (
                <li key={s} className="text-sm text-emerald-300 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {s}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-lg border border-slate-700/80 bg-slate-800/50 p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-3">Areas to improve</p>
          {loading ? (
            <p className="text-slate-400 text-sm">Loading...</p>
          ) : areasToImprove.length === 0 ? (
            <p className="text-slate-400 text-sm">Complete mock sessions to see suggested areas for improvement by category.</p>
          ) : (
            <ul className="space-y-1.5">
              {areasToImprove.map((a) => (
                <li key={a} className="text-sm text-amber-300 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  {a}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-slate-700/80 bg-slate-800/50 p-5 mb-8">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-4">Session scores (last 10)</p>
        {loading ? (
          <p className="text-slate-400 text-sm">Loading...</p>
        ) : chartData.length === 0 ? (
          <p className="text-slate-400 text-sm">Complete some sessions to see scores here.</p>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155" }} />
                <Bar dataKey="score" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-3">Recent activity</p>
        {loading ? (
          <p className="text-slate-400 text-sm">Loading...</p>
        ) : recentSessions.length === 0 ? (
          <p className="text-slate-400 text-sm">No sessions yet. Create one from Jobs → Generate questions → Start session.</p>
        ) : (
          <ul className="space-y-2">
            {recentSessions.map((s) => (
              <li key={s.id}>
                <Link to={`/sessions/${s.id}`} className="flex items-center justify-between rounded-lg border border-slate-700/80 bg-slate-800/50 px-4 py-3 hover:border-indigo-500 transition">
                  <span className="text-white font-medium">{s.title}</span>
                  <span className="text-slate-400 text-sm tabular-nums">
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
