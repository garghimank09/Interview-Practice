import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { Layout } from "../components/Layout";

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [questions, setQuestions] = useState(null);
  const [skillGap, setSkillGap] = useState(null);
  const [resumeId, setResumeId] = useState("");
  const [questionCount, setQuestionCount] = useState(10);
  const [loading, setLoading] = useState(true);
  const [genLoading, setGenLoading] = useState(false);
  const [gapLoading, setGapLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/jobs/${id}`).then(({ data }) => setJob(data)).catch(() => setJob(null)).finally(() => setLoading(false));
    api.get("/resumes").then(({ data }) => setResumes(data)).catch(() => {});
  }, [id]);

  async function handleGenerateQuestions() {
    setError("");
    setGenLoading(true);
    try {
      const { data } = await api.post(`/jobs/${id}/generate-questions`, {
        job_id: id,
        resume_id: resumeId || null,
        count: questionCount,
      });
      setQuestions(data.questions);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to generate questions");
    } finally {
      setGenLoading(false);
    }
  }

  async function handleSkillGap() {
    if (!resumeId) {
      setError("Select a resume for skill gap analysis.");
      return;
    }
    setError("");
    setGapLoading(true);
    try {
      const { data } = await api.post("/jobs/skill-gap", { job_id: id, resume_id: resumeId });
      setSkillGap(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Skill gap analysis failed");
    } finally {
      setGapLoading(false);
    }
  }

  async function startSession() {
    if (!questions?.length) return;
    setError("");
    try {
      const { data } = await api.post("/sessions", {
        title: `${job?.title} – Mock`,
        role: job?.title,
        job_id: id,
        questions: questions.map((q, i) => ({ question_text: q.question_text, category: q.category, order_index: i })),
      });
      navigate(`/sessions/${data.id}`);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to start session");
    }
  }

  if (loading || !job) {
    return (
      <Layout>
        <p className="text-slate-600">Loading...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
        {job.company && <p className="text-slate-600">{job.company}</p>}
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 text-red-700 border border-red-200 px-4 py-2 mb-4">{error}</div>
      )}

      <div className="card-3d rounded-2xl card-tint-cyan p-6 mb-6">
        <h2 className="font-semibold text-slate-900 mb-3">Skill gap analysis</h2>
        <p className="text-slate-600 text-sm mb-3">Compare your resume to this job.</p>
        <select
          value={resumeId}
          onChange={(e) => setResumeId(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white/80 text-slate-900 px-3 py-2 mb-3 mr-3 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
        >
          <option value="">Select resume</option>
          {resumes.map((r) => (
            <option key={r.id} value={r.id}>{r.filename}</option>
          ))}
        </select>
        <button
          onClick={handleSkillGap}
          disabled={gapLoading}
          className="rounded-xl bg-brand-primary px-4 py-2 text-white hover:bg-indigo-600 disabled:opacity-50 shadow-lg shadow-indigo-200/50"
        >
          {gapLoading ? "Analyzing..." : "Analyze"}
        </button>
        {skillGap && (
          <div className="mt-4 space-y-4 text-sm text-slate-700">
            <p>{skillGap.summary}</p>
            <div>
              <p className="text-emerald-700 font-medium mb-1">Strengths</p>
              <ul className="list-disc list-inside space-y-1 ml-1">
                {(Array.isArray(skillGap.strengths) ? skillGap.strengths : []).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-amber-700 font-medium mb-1">Gaps (areas to improve)</p>
              <ul className="list-disc list-inside space-y-1 ml-1">
                {(Array.isArray(skillGap.gaps) ? skillGap.gaps : []).map((g, i) => (
                  <li key={i}>{g}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-brand-primary font-medium mb-1">Suggestions for this role</p>
              <ul className="list-disc list-inside space-y-1 ml-1">
                {(Array.isArray(skillGap.suggestions) ? skillGap.suggestions : []).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      <div className="card-3d rounded-2xl card-tint-indigo p-6 mb-6">
        <h2 className="font-semibold text-slate-900 mb-3">Generate interview questions</h2>
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <select
            value={resumeId}
            onChange={(e) => setResumeId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white/80 text-slate-900 px-3 py-2 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
          >
            <option value="">No resume</option>
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>{r.filename}</option>
            ))}
          </select>
          <select
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="rounded-xl border border-slate-200 bg-white/80 text-slate-900 px-3 py-2 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
          >
            {[10, 15, 20, 25, 30, 35, 40, 45, 50].map((n) => (
              <option key={n} value={n}>{n} questions</option>
            ))}
          </select>
          <button
            onClick={handleGenerateQuestions}
            disabled={genLoading}
            className="rounded-xl bg-brand-primary px-4 py-2 text-white font-medium hover:bg-indigo-600 disabled:opacity-50 shadow-lg shadow-indigo-200/50"
          >
            {genLoading ? "Generating..." : "Generate questions"}
          </button>
        </div>
        {questions && (
          <>
            <ul className="space-y-2 mb-4">
              {questions.map((q, i) => (
                <li key={i} className="text-slate-700 text-sm">
                  <span className="text-slate-500">{i + 1}.</span> {q.question_text}
                  {q.category && <span className="text-slate-500 ml-1">({q.category})</span>}
                </li>
              ))}
            </ul>
            <button
              onClick={startSession}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-white font-medium hover:bg-emerald-700 shadow-lg shadow-emerald-200/50"
            >
              Start mock session with these questions
            </button>
          </>
        )}
      </div>
    </Layout>
  );
}
