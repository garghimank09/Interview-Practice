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
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Resumes</h1>
      <div className="rounded-xl bg-white border border-slate-200 p-6 mb-6 shadow-sm">
        <label className="block font-medium text-slate-900 mb-2">Upload resume (PDF or Word)</label>
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleUpload}
          disabled={uploading}
          className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white file:font-medium hover:file:bg-blue-700"
        />
        {error && <p className="mt-2 text-red-600 text-sm">{error}</p>}
        {uploading && <p className="mt-2 text-slate-600 text-sm">Uploading and parsing...</p>}
      </div>

      {loading ? (
        <p className="text-slate-600">Loading...</p>
      ) : resumes.length === 0 ? (
        <p className="text-slate-600">No resumes yet. Upload a PDF or Word (.docx) to get started.</p>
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
        const containerClass = "rounded-lg border border-slate-200 bg-white p-4 shadow-sm";
        const labelClass = "text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";
        return (
          <>
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden mb-6">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 flex flex-wrap items-center gap-3">
              <h2 className="text-slate-900 font-semibold">{r.filename}</h2>
              {resumes.length > 1 && (
                <select
                  value={r.id}
                  onChange={(e) => setDisplayResume(resumes.find((x) => x.id === e.target.value) ?? r)}
                  className="rounded-lg border border-slate-300 bg-white text-slate-900 text-sm px-2 py-1.5 focus:ring-2 focus:ring-blue-500"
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

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Related roles</p>
            <p className="text-slate-600 text-sm mb-3">Multiple roles suggested from your resume skills and projects.</p>
            {suggestedRolesLoading ? (
              <p className="text-slate-500 text-sm">Loading...</p>
            ) : suggestedRoles.length === 0 ? (
              <p className="text-slate-500 text-sm">No roles suggested. Ensure your resume has skills and projects extracted.</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {suggestedRoles.map((roleName, i) => (
                  <li key={i} className="rounded-lg border border-slate-200 bg-slate-50/50 px-4 py-2 text-slate-900 font-medium text-sm">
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
