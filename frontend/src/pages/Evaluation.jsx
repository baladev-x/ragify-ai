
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

function formatEvaluationDate(timestamp) {
  if (!timestamp) return "Unknown";

  const year = Number(timestamp.slice(0, 4));
  const month = Number(timestamp.slice(4, 6)) - 1;
  const day = Number(timestamp.slice(6, 8));

  return new Date(year, month, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

function Evaluation() {
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load evaluation data.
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

  // Evaluation history chart data.
  const historyData = history.map((item, index) => ({
    run: `Run ${index + 1}`,
    date: formatEvaluationDate(item.timestamp),

    precision: Number(item.context_precision) * 100,
    recall: Number(item.context_recall) * 100,
    faithfulness: Number(item.faithfulness) * 100,
    relevancy: Number(item.answer_relevancy) * 100,
  }));

  // Question-wise chart data.
  const questionData = questions.map((item, index) => ({
    question: `Q${index + 1}`,
    fullQuestion: item.question,

    precision: Number(item.context_precision) * 100,
    recall: Number(item.context_recall) * 100,
    faithfulness: Number(item.faithfulness) * 100,
    relevancy: Number(item.answer_relevancy) * 100,
  }));

  // Shared page container spacing.
  const pageContainer =
    "w-full min-w-0 overflow-x-hidden px-4 py-6 sm:px-6 md:px-8";

  // Loading state.
  if (loading) {
    return (
      <div className={pageContainer}>
        <p className="text-sm text-slate-400">
          Loading evaluations...
        </p>
      </div>
    );
  }

  // Error state.
  if (error) {
    return (
      <div className={pageContainer}>
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-red-300">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className={`${pageContainer} space-y-7`}>
      {/* PAGE HEADER */}
      <section className="min-w-0">
        <p className="text-xs font-semibold tracking-widest text-indigo-400">
          PERFORMANCE ANALYTICS
        </p>

        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
          RAGAS Evaluation
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Analyze retrieval quality and answer generation performance.
        </p>
      </section>

      {/* SUMMARY CARDS */}
      {summary && (
        <section className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#111a2c] p-5">
            <p className="text-xs text-slate-500">
              Evaluation Questions
            </p>

            <h2 className="mt-3 text-3xl font-bold">
              {summary.total_questions}
            </h2>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#111a2c] p-5">
            <p className="text-xs text-slate-500">
              LLM Judge
            </p>

            <h2 className="mt-3 break-words text-xl font-bold text-indigo-300">
              {summary.model}
            </h2>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#111a2c] p-5 sm:col-span-2 xl:col-span-1">
            <p className="text-xs text-slate-500">
              Embedding Model
            </p>

            <h2 className="mt-3 break-words text-xl font-bold text-violet-300">
              {summary.embedding_model}
            </h2>
          </div>
        </section>
      )}

      {/* EVALUATION HISTORY */}
      <ChartCard
        title="Evaluation History"
        subtitle="Performance across evaluation runs"
      >
        {historyData.length > 0 ? (
          <div className="h-80 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={historyData}
                margin={{
                  top: 10,
                  right: 20,
                  left: 5,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  stroke="#263449"
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="date"
                  stroke="#94a3b8"
                />

                <YAxis
                  domain={[0, 100]}
                  stroke="#94a3b8"
                  tickFormatter={(value) => `${value}%`}
                />

                <Tooltip
                  contentStyle={{
                    background: "#111827",
                    border: "1px solid #334155",
                    borderRadius: 12,
                  }}
                  formatter={(value) =>
                    `${Number(value).toFixed(2)}%`
                  }
                  labelFormatter={(label, payload) =>
                    payload?.[0]?.payload?.run
                      ? `${payload[0].payload.run} - ${label}`
                      : label
                  }
                />

                <Legend />

                <Line
                  type="monotone"
                  dataKey="precision"
                  name="Precision"
                  stroke="#60a5fa"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />

                <Line
                  type="monotone"
                  dataKey="recall"
                  name="Recall"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />

                <Line
                  type="monotone"
                  dataKey="faithfulness"
                  name="Faithfulness"
                  stroke="#34d399"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />

                <Line
                  type="monotone"
                  dataKey="relevancy"
                  name="Relevancy"
                  stroke="#fbbf24"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-slate-400">
            No evaluation history available.
          </p>
        )}
      </ChartCard>

      {/* QUESTION-WISE PERFORMANCE */}
      <ChartCard
        title="Question-wise Performance"
        subtitle="Compare RAGAS scores across individual questions"
      >
        {questionData.length > 0 ? (
          <div
            className="w-full min-w-0"
            style={{
              height: Math.max(400, questionData.length * 55),
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={questionData}
                layout="vertical"
                margin={{
                  top: 10,
                  right: 25,
                  left: 10,
                  bottom: 10,
                }}
                barCategoryGap="25%"
              >
                <CartesianGrid
                  stroke="#263449"
                  strokeDasharray="3 3"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  domain={[0, 100]}
                  stroke="#94a3b8"
                  tickFormatter={(value) => `${value}%`}
                />

                <YAxis
                  type="category"
                  dataKey="question"
                  stroke="#94a3b8"
                  width={45}
                />

                <Tooltip
                  contentStyle={{
                    background: "#111827",
                    border: "1px solid #334155",
                    borderRadius: 12,
                  }}
                  formatter={(value) =>
                    `${Number(value).toFixed(2)}%`
                  }
                  labelFormatter={(label, payload) =>
                    payload?.[0]?.payload?.fullQuestion || label
                  }
                />

                <Legend />

                <Bar
                  dataKey="precision"
                  name="Precision"
                  fill="#60a5fa"
                  radius={[0, 4, 4, 0]}
                />

                <Bar
                  dataKey="recall"
                  name="Recall"
                  fill="#a78bfa"
                  radius={[0, 4, 4, 0]}
                />

                <Bar
                  dataKey="faithfulness"
                  name="Faithfulness"
                  fill="#34d399"
                  radius={[0, 4, 4, 0]}
                />

                <Bar
                  dataKey="relevancy"
                  name="Relevancy"
                  fill="#fbbf24"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-slate-400">
            No question-wise evaluation data available.
          </p>
        )}
      </ChartCard>

      {/* DETAILED EVALUATION TABLE */}
      <ChartCard
        title="Question-wise Evaluation Results"
        subtitle="Detailed metric breakdown for each question"
      >
        {questions.length > 0 ? (
          <div className="w-full min-w-0 overflow-x-auto">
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
                  <tr
                    key={index}
                    className="border-b border-white/5 transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="max-w-xs p-3 text-slate-300">
                      <span className="font-semibold text-indigo-400">
                        Q{index + 1}.
                      </span>{" "}
                      {item.question}
                    </td>

                    {[
                      "context_precision",
                      "context_recall",
                      "faithfulness",
                      "answer_relevancy",
                    ].map((key) => (
                      <td
                        key={key}
                        className="p-3 font-medium text-indigo-300"
                      >
                        {(Number(item[key]) * 100).toFixed(2)}%
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-slate-400">
            No question-wise results available.
          </p>
        )}
      </ChartCard>
    </div>
  );
}

export default Evaluation;
