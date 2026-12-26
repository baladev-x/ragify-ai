
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
} from "recharts";

import ChartCard from "../components/ChartCard";

import {
  getEvaluationSummary,
  getEvaluationHistory,
  getQuestionEvaluation,
} from "../services/api";

function Evaluation() {
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const [summaryData, historyData, questionData] =
          await Promise.all([
            getEvaluationSummary(),
            getEvaluationHistory(),
            getQuestionEvaluation(),
          ]);

        setSummary(summaryData.report);
        setHistory(historyData.history || []);
        setQuestions(questionData.results || []);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          "Unable to load evaluation information."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const historyData = history.map((item, index) => ({
    run: `Run ${index + 1}`,
    precision: Number(item.context_precision) * 100,
    recall: Number(item.context_recall) * 100,
    faithfulness: Number(item.faithfulness) * 100,
    relevancy: Number(item.answer_relevancy) * 100,
  }));

  const questionData = questions.map((item, index) => ({
    question: `Q${index + 1}`,
    precision: Number(item.context_precision) * 100,
    recall: Number(item.context_recall) * 100,
    faithfulness: Number(item.faithfulness) * 100,
    relevancy: Number(item.answer_relevancy) * 100,
  }));

  if (loading) {
    return <p className="text-sm text-slate-400">Loading evaluations...</p>;
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-red-300">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <section>
        <p className="text-xs font-semibold tracking-widest text-indigo-400">
          PERFORMANCE ANALYTICS
        </p>
        <h1 className="mt-2 text-3xl font-bold">
          RAGAS Evaluation
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Analyze retrieval quality and answer generation performance.
        </p>
      </section>

      {summary && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#111a2c] p-5">
            <p className="text-xs text-slate-500">Evaluation Questions</p>
            <h2 className="mt-3 text-3xl font-bold">
              {summary.total_questions}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111a2c] p-5">
            <p className="text-xs text-slate-500">LLM Judge</p>
            <h2 className="mt-3 text-xl font-bold text-indigo-300">
              {summary.model}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111a2c] p-5">
            <p className="text-xs text-slate-500">Embedding Model</p>
            <h2 className="mt-3 text-xl font-bold text-violet-300">
              {summary.embedding_model}
            </h2>
          </div>
        </section>
      )}

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ChartCard
          title="Evaluation History"
          subtitle="Performance across evaluation runs"
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historyData}>
                <CartesianGrid stroke="#263449" strokeDasharray="3 3" />
                <XAxis dataKey="run" stroke="#94a3b8" />
                <YAxis domain={[0, 100]} stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    background: "#111827",
                    border: "1px solid #334155",
                    borderRadius: 12,
                  }}
                  formatter={(value) => `${Number(value).toFixed(2)}%`}
                />
                <Legend />
                <Line type="monotone" dataKey="precision" name="Precision" stroke="#60a5fa" strokeWidth={2} />
                <Line type="monotone" dataKey="recall" name="Recall" stroke="#a78bfa" strokeWidth={2} />
                <Line type="monotone" dataKey="faithfulness" name="Faithfulness" stroke="#34d399" strokeWidth={2} />
                <Line type="monotone" dataKey="relevancy" name="Relevancy" stroke="#fbbf24" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Question-wise Performance"
          subtitle="RAGAS scores for each question"
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={questionData}>
                <CartesianGrid stroke="#263449" strokeDasharray="3 3" />
                <XAxis dataKey="question" stroke="#94a3b8" />
                <YAxis domain={[0, 100]} stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    background: "#111827",
                    border: "1px solid #334155",
                    borderRadius: 12,
                  }}
                  formatter={(value) => `${Number(value).toFixed(2)}%`}
                />
                <Legend />
                <Bar dataKey="precision" name="Precision" fill="#60a5fa" />
                <Bar dataKey="recall" name="Recall" fill="#a78bfa" />
                <Bar dataKey="faithfulness" name="Faithfulness" fill="#34d399" />
                <Bar dataKey="relevancy" name="Relevancy" fill="#fbbf24" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </section>

      <ChartCard
        title="Question-wise Evaluation Results"
        subtitle="Detailed metric breakdown for each question"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-500">
                <th className="p-3">Question</th>
                <th className="p-3">Precision</th>
                <th className="p-3">Recall</th>
                <th className="p-3">Faithfulness</th>
                <th className="p-3">Relevancy</th>
              </tr>
            </thead>

            <tbody>
              {questions.map((item, index) => (
                <tr key={index} className="border-b border-white/5">
                  <td className="max-w-xs p-3 text-slate-300">
                    {item.question}
                  </td>
                  {[
                    "context_precision",
                    "context_recall",
                    "faithfulness",
                    "answer_relevancy",
                  ].map((key) => (
                    <td key={key} className="p-3 font-medium text-indigo-300">
                      {(Number(item[key]) * 100).toFixed(2)}%
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
}

export default Evaluation;
