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
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Interview sessions</h1>
      <p className="text-slate-600 mb-6">
        Start a mock session from a job: go to Jobs → select a job → Generate questions → Start mock session.
      </p>
      {loading ? (
        <p className="text-slate-600">Loading...</p>
      ) : sessions.length === 0 ? (
        <p className="text-slate-600">No sessions yet.</p>
      ) : (
        <ul className="space-y-2">
          {sessions.map((s) => (
            <li key={s.id}>
              <Link
                to={`/sessions/${s.id}`}
                className="flex items-center justify-between rounded-lg bg-white border border-slate-200 px-4 py-3 hover:border-blue-500 transition shadow-sm"
              >
                <span className="text-slate-900">{s.title}</span>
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
