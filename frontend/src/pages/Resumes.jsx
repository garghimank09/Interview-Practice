import { useEffect, useState } from "react";
import { api } from "../api/client";
import { Layout } from "../components/Layout";

export default function Resumes() {
  const [resumes, setResumes] = useState([]);
  const [displayResume, setDisplayResume] = useState(null);
  const [suggestedRoles, setSuggestedRoles] = useState([]);
  const [suggestedRolesLoading, setSuggestedRolesLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function load() {
    api.get("/resumes").then(({ data }) => {
      setResumes(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (resumes.length > 0 && !displayResume) setDisplayResume(resumes[0]);
  }, [resumes]);

  useEffect(() => {
    if (!displayResume?.id) {
      setSuggestedRoles([]);
      return;
    }
    setSuggestedRolesLoading(true);
    api.get(`/resumes/${displayResume.id}/suggested-roles`)
      .then(({ data }) => setSuggestedRoles(Array.isArray(data?.roles) ? data.roles : []))
      .catch(() => setSuggestedRoles([]))
      .finally(() => setSuggestedRolesLoading(false));
  }, [displayResume?.id]);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".pdf") && !lower.endsWith(".docx") && !lower.endsWith(".doc")) {
      setError("Only PDF and Word (.doc, .docx) files are supported.");
      return;
    }
    if (lower.endsWith(".doc") && !lower.endsWith(".docx")) {
      setError("Old Word (.doc) is not supported. Please save as PDF or DOCX first.");
      return;
    }
    setError("");
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    try {
      const { data } = await api.post("/resumes", form, { headers: { "Content-Type": "multipart/form-data" } });
      setDisplayResume(data);
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Resumes</h1>
      <p className="text-slate-600 mb-6">Upload your resume to get role suggestions and use it for mock interviews.</p>

      <div className="card-3d rounded-2xl card-tint-indigo p-6 mb-6">
        <label className="block font-medium text-slate-900 mb-2">Upload resume (PDF or Word)</label>
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleUpload}
          disabled={uploading}
          className="block w-full text-sm text-slate-600 file:mr-4 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:bg-gradient-to-r file:from-brand-primary file:to-indigo-500 file:text-white file:font-medium file:shadow-lg file:shadow-indigo-200/50 hover:file:opacity-90 file:transition-all file:cursor-pointer"
        />
        {error && <p className="mt-2 text-red-600 text-sm">{error}</p>}
        {uploading && <p className="mt-2 text-slate-600 text-sm">Uploading and parsing...</p>}
      </div>

      {loading ? (
        <div className="card-3d rounded-2xl card-tint-slate p-8 text-center">
          <div className="inline-block w-8 h-8 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-slate-600">Loading...</p>
        </div>
      ) : resumes.length === 0 ? (
        <div className="card-3d rounded-2xl card-tint-cyan p-10 md:p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-brand-primary/20 to-indigo-500/20 flex items-center justify-center border border-white/50">
            <svg className="w-8 h-8 text-brand-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0118 9.586V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-slate-900 mb-2">No resumes yet</h2>
          <p className="text-slate-600 text-sm max-w-md mx-auto">Upload a PDF or Word (.docx) above to get started.</p>
        </div>
      ) : (() => {
        const r = displayResume ?? resumes[0];
        if (!r) return null;
        const details = r.parsed_data || {};
        const name = details.name ?? "";
        const email = details.email ?? "";
        const role = details.role ?? "";
        const skills = Array.isArray(details.skills) ? details.skills : [];
        const experience = Array.isArray(details.experience) ? details.experience : [];
        const projects = Array.isArray(details.projects) ? details.projects : [];
        const containerClass = "card-3d rounded-xl card-tint-slate p-4";
        const labelClass = "text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";
        return (
          <>
          <div className="rounded-2xl card-tint-indigo overflow-hidden mb-6">
            <div className="border-b border-white/40 bg-white/40 px-4 py-3 flex flex-wrap items-center gap-3">
              <h2 className="text-slate-900 font-semibold">{r.filename}</h2>
              {resumes.length > 1 && (
                <select
                  value={r.id}
                  onChange={(e) => setDisplayResume(resumes.find((x) => x.id === e.target.value) ?? r)}
                  className="rounded-xl border border-white/50 bg-white/60 text-slate-900 text-sm px-3 py-2 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
                >
                  {resumes.map((res) => (
                    <option key={res.id} value={res.id}>{res.filename}</option>
                  ))}
                </select>
              )}
            </div>
            <div className="p-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className={containerClass}>
                  <p className={labelClass}>Name</p>
                  <p className="text-slate-900">{name || "—"}</p>
                </div>
                <div className={containerClass}>
                  <p className={labelClass}>Email</p>
                  <p className="text-slate-900 break-all">{email || "—"}</p>
                </div>
                <div className={containerClass}>
                  <p className={labelClass}>Role</p>
                  <p className="text-slate-900">{role || "—"}</p>
                </div>
                <div className={`${containerClass} sm:col-span-2 lg:col-span-3`}>
                  <p className={labelClass}>Skills</p>
                  <p className="text-slate-700 text-sm">{skills.length ? skills.join(", ") : "—"}</p>
                </div>
                <div className={`${containerClass} sm:col-span-2 lg:col-span-3`}>
                  <p className={labelClass}>Experience</p>
                  {experience.length > 0 ? (
                    <ul className="list-disc list-inside space-y-0.5 text-slate-700 text-sm">
                      {experience.map((exp, i) => (
                        <li key={i}>{exp}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-500 text-sm">—</p>
                  )}
                </div>
                <div className={`${containerClass} sm:col-span-2 lg:col-span-3`}>
                  <p className={labelClass}>Projects</p>
                  {projects.length > 0 ? (
                    <ul className="list-disc list-inside space-y-0.5 text-slate-700 text-sm">
                      {projects.map((proj, i) => (
                        <li key={i}>{proj}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-500 text-sm">—</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="card-3d rounded-2xl card-tint-warm p-6 mb-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Related roles</p>
            <p className="text-slate-600 text-sm mb-3">Multiple roles suggested from your resume skills and projects.</p>
            {suggestedRolesLoading ? (
              <p className="text-slate-500 text-sm">Loading...</p>
            ) : suggestedRoles.length === 0 ? (
              <p className="text-slate-500 text-sm">No roles suggested. Ensure your resume has skills and projects extracted.</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {suggestedRoles.map((roleName, i) => (
                  <li key={i} className="rounded-xl border border-white/50 bg-white/50 px-4 py-2 text-slate-900 font-medium text-sm hover:bg-white/80 transition-colors">
                    {roleName}
                  </li>
                ))}
              </ul>
            )}
          </div>
          </>
        );
      })()}
    </Layout>
  );
}
