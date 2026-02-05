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
          className="rounded-lg bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700"
        >
          {showForm ? "Cancel" : "Add job"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="rounded-xl bg-white border border-slate-200 p-6 mb-6 space-y-4 shadow-sm">
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <div>
            <label className="block text-slate-700 text-sm font-medium mb-1">Title *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white text-slate-900 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-slate-700 text-sm font-medium mb-1">Company</label>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white text-slate-900 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-slate-700 text-sm font-medium mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white text-slate-900 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-slate-700 text-sm font-medium mb-1">Requirements</label>
            <textarea
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white text-slate-900 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={3}
            />
          </div>
          <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700">
            Save
          </button>
        </form>
      )}

      <h2 className="font-semibold text-slate-900 mb-3">Your jobs</h2>
      {loading ? (
        <p className="text-slate-600">Loading...</p>
      ) : jobs.length === 0 ? (
        <p className="text-slate-600">No jobs yet. Add one to generate questions and run mock interviews.</p>
      ) : (
        <ul className="space-y-2">
          {jobs.map((j) => (
            <li key={j.id}>
              <Link
                to={`/jobs/${j.id}`}
                className="block rounded-lg bg-white border border-slate-200 px-4 py-3 hover:border-blue-500 transition shadow-sm"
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
