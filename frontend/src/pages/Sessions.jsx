import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { Layout } from "../components/Layout";

export default function Sessions() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/sessions").then(({ data }) => {
      setSessions(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Interview sessions</h1>
      <p className="text-slate-600 mb-8">Start a mock session from a job: go to Jobs → select a job → Generate questions → Start mock session.</p>

      {loading ? (
        <div className="card-3d rounded-2xl card-tint-slate p-8 text-center">
          <div className="inline-block w-8 h-8 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-slate-600">Loading sessions...</p>
        </div>
      ) : sessions.length === 0 ? (
        <div className="card-3d rounded-2xl card-tint-cyan p-10 md:p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-brand-primary/20 to-indigo-500/20 flex items-center justify-center border border-white/50">
            <svg className="w-8 h-8 text-brand-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-slate-900 mb-2">No sessions yet</h2>
          <p className="text-slate-600 text-sm max-w-md mx-auto mb-6">
            Create your first mock session from the Jobs page: pick a job, generate questions, then start the session.
          </p>
          <Link
            to="/jobs"
            className="btn-glass inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-indigo-500 px-5 py-2.5 text-white font-medium shadow-lg shadow-indigo-200/50"
          >
            Go to Jobs <span className="text-lg">→</span>
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {sessions.map((s) => (
            <li key={s.id}>
              <Link
                to={`/sessions/${s.id}`}
                className="card-3d flex items-center justify-between rounded-xl card-tint-indigo px-5 py-4 hover:border-brand-primary/50 transition-all"
              >
                <span className="font-medium text-slate-900">{s.title}</span>
                <span className="text-slate-600 text-sm">
                  {s.questions?.length ?? 0} questions
                  {s.average_score != null && ` · Avg ${Math.round(s.average_score)}%`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Layout>
  );
}
