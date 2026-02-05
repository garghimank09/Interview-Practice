import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import { Layout } from "../components/Layout";

export default function SessionDetail() {
  const { id } = useParams();
  const [session, setSession] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [lastEvaluation, setLastEvaluation] = useState(null);
  const [error, setError] = useState("");

  const questions = session?.questions ?? [];
  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    api.get(`/sessions/${id}`).then(({ data }) => setSession(data)).catch(() => setSession(null));
  }, [id]);

  async function handleSubmitAnswer() {
    if (!currentQuestion || !answer.trim()) return;
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post(`/sessions/${id}/evaluate`, {
        question_id: currentQuestion.id,
        answer_text: answer.trim(),
      });
      setLastEvaluation(data);
      setAnswer("");
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex((i) => i + 1);
      } else {
        setCurrentIndex(questions.length);
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Evaluation failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (!session) {
    return (
      <Layout>
        <p className="text-slate-600">Loading...</p>
      </Layout>
    );
  }

  const done = currentIndex >= questions.length;

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">{session.title}</h1>
      <p className="text-slate-600 text-sm mb-6">
        Question {Math.min(currentIndex + 1, questions.length)} of {questions.length}
      </p>

      {error && (
        <div className="rounded-lg bg-red-50 text-red-700 border border-red-200 px-4 py-2 mb-4">{error}</div>
      )}

      {lastEvaluation && (
        <div className="rounded-xl bg-white border border-slate-200 p-6 mb-6 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-2">Last feedback</h3>
          <p className="text-slate-700 text-sm mb-1"><strong>Score:</strong> {Math.round(lastEvaluation.score)}%</p>
          <p className="text-slate-700 text-sm mb-1">{lastEvaluation.feedback}</p>
          <p className="text-slate-600 text-xs"><strong>Reasoning:</strong> {lastEvaluation.reasoning}</p>
          {lastEvaluation.suggestions?.length > 0 && (
            <ul className="mt-2 text-slate-600 text-xs list-disc list-inside">
              {lastEvaluation.suggestions.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {done ? (
        <div className="rounded-xl bg-white border border-slate-200 p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900 mb-2">Session complete</h2>
          <p className="text-slate-600">You answered all questions. Review feedback above or go back to the dashboard.</p>
        </div>
      ) : currentQuestion ? (
        <div className="rounded-xl bg-white border border-slate-200 p-6 shadow-sm">
          <p className="text-slate-500 text-sm mb-1">{currentQuestion.category || "Question"}</p>
          <p className="text-slate-900 text-lg mb-4">{currentQuestion.question_text}</p>
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer..."
            className="w-full rounded-lg border border-slate-300 bg-white text-slate-900 px-3 py-3 min-h-[120px] focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={5}
          />
          <button
            onClick={handleSubmitAnswer}
            disabled={submitting || !answer.trim()}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit & get feedback"}
          </button>
        </div>
      ) : null}
    </Layout>
  );
}
