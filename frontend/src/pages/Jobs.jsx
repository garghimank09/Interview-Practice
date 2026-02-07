import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { Layout } from "../components/Layout";

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [error, setError] = useState("");

  function load() {
    api.get("/jobs").then(({ data }) => setJobs(data)).catch(() => {}).finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/jobs", { title, company: company || null, description: description || null, requirements: requirements || null });
      setTitle("");
      setCompany("");
      setDescription("");
      setRequirements("");
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create job");
    }
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Job descriptions</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-glass rounded-xl bg-gradient-to-r from-brand-primary to-indigo-500 px-4 py-2 text-white font-medium shadow-lg shadow-indigo-200/50"
        >
          {showForm ? "Cancel" : "Add job"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card-3d rounded-2xl card-tint-indigo p-6 mb-6 space-y-4">
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <div>
            <label className="block text-slate-700 text-sm font-medium mb-1">Title *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white/80 text-slate-900 px-3 py-2 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
              required
            />
          </div>
          <div>
            <label className="block text-slate-700 text-sm font-medium mb-1">Company</label>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white/80 text-slate-900 px-3 py-2 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
            />
          </div>
          <div>
            <label className="block text-slate-700 text-sm font-medium mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white/80 text-slate-900 px-3 py-2 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-slate-700 text-sm font-medium mb-1">Requirements</label>
            <textarea
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white/80 text-slate-900 px-3 py-2 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
              rows={3}
            />
          </div>
          <button type="submit" className="btn-glass rounded-xl bg-gradient-to-r from-brand-primary to-indigo-500 px-4 py-2 text-white font-medium shadow-lg shadow-indigo-200/50">
            Save
          </button>
        </form>
      )}

      <h2 className="font-semibold text-slate-900 mb-4">Your jobs</h2>
      {loading ? (
        <div className="card-3d rounded-2xl card-tint-slate p-8 text-center">
          <div className="inline-block w-8 h-8 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-slate-600">Loading...</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="card-3d rounded-2xl card-tint-cyan p-10 md:p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-brand-primary/20 to-indigo-500/20 flex items-center justify-center border border-white/50">
            <svg className="w-8 h-8 text-brand-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No jobs yet</h3>
          <p className="text-slate-600 text-sm max-w-md mx-auto mb-6">Add a job above to generate questions and run mock interviews.</p>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="btn-glass inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-indigo-500 px-5 py-2.5 text-white font-medium shadow-lg shadow-indigo-200/50"
          >
            Add job
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {jobs.map((j) => (
            <li key={j.id}>
              <Link
                to={`/jobs/${j.id}`}
                className="card-3d block rounded-xl card-tint-violet px-5 py-4 hover:border-brand-primary/50 transition-all"
              >
                <span className="font-medium text-slate-900">{j.title}</span>
                {j.company && <span className="text-slate-600 text-sm ml-2">· {j.company}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Layout>
  );
}
