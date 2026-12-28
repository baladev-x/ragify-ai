
import { useEffect, useState } from "react";
import {
  Target,
  Database,
  ShieldCheck,
  MessageSquare,
  FileText,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import MetricCard from "../components/MetricCard";
import ChartCard from "../components/ChartCard";
import { getEvaluationSummary } from "../services/api";

function Dashboard() {
  const [metrics, setMetrics] = useState(null);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [model, setModel] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getEvaluationSummary();

      setMetrics(response.report.overall_metrics);
      setTotalQuestions(response.report.total_questions);
      setModel(response.report.model);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load evaluation data. Check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const cards = metrics
    ? [
        {
          title: "Context Precision",
          value: `${(metrics.context_precision * 100).toFixed(2)}%`,
          description: "Retrieval relevance",
          icon: Target,
          color: "bg-blue-500/15 text-blue-400",
        },
        {
          title: "Context Recall",
          value: `${(metrics.context_recall * 100).toFixed(2)}%`,
          description: "Context coverage",
          icon: Database,
          color: "bg-violet-500/15 text-violet-400",
        },
        {
          title: "Faithfulness",
          value: `${(metrics.faithfulness * 100).toFixed(2)}%`,
          description: "Answer groundedness",
          icon: ShieldCheck,
          color: "bg-emerald-500/15 text-emerald-400",
        },
        {
          title: "Answer Relevancy",
          value: `${(metrics.answer_relevancy * 100).toFixed(2)}%`,
          description: "Answer relevance",
          icon: MessageSquare,
          color: "bg-amber-500/15 text-amber-400",
        },
      ]
    : [];

  const chartData = cards.map((item) => ({
    metric: item.title.replace(" ", "\n"),
    score: Number.parseFloat(item.value),
  }));

  return (
    <div className="space-y-8">
      {/* Dashboard Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold tracking-widest text-indigo-400">
            OVERVIEW
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
            Welcome to RAGify AI
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-[#B4B4B4]">
            Monitor your RAG pipeline and evaluation performance.
          </p>
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-100 px-5 py-3 text-sm font-medium text-gray-800 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#424242] dark:bg-[#2F2F2F] dark:text-white dark:hover:bg-[#383838]"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Metrics
        </button>
      </section>

      {/* Loading */}
      {loading && (
        <p className="text-sm text-gray-500 dark:text-[#B4B4B4]">
          Loading metrics...
        </p>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Dashboard Content */}
      {!loading && metrics && (
        <>
          {/* Metric Cards */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
              <MetricCard key={card.title} {...card} />
            ))}
          </section>

          {/* Charts and Evaluation Overview */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

            {/* Evaluation Performance Chart */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-[#424242] dark:bg-[#2F2F2F] xl:col-span-2">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Evaluation Performance
              </h2>

              <p className="mt-1 text-xs text-gray-500 dark:text-[#B4B4B4]">
                Latest RAGAS metric scores
              </p>

              <div className="mt-6 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid
                      stroke="#424242"
                      strokeDasharray="3 3"
                    />

                    <XAxis
                      dataKey="metric"
                      stroke="#A3A3A3"
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis
                      domain={[0, 100]}
                      stroke="#A3A3A3"
                      tick={{ fontSize: 11 }}
                    />

                    <Tooltip
                      contentStyle={{
                        background: "#2F2F2F",
                        border: "1px solid #424242",
                        borderRadius: 12,
                        color: "#FFFFFF",
                      }}
                      formatter={(value) => [`${value}%`, "Score"]}
                    />

                    <Bar
                      dataKey="score"
                      fill="#818cf8"
                      radius={[7, 7, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Evaluation Overview */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-[#424242] dark:bg-[#2F2F2F]">
              <FileText
                size={28}
                className="text-indigo-500 dark:text-indigo-300"
              />

              <h2 className="mt-5 text-lg font-semibold text-gray-900 dark:text-white">
                Evaluation Overview
              </h2>

              <p className="mt-2 text-sm text-gray-500 dark:text-[#B4B4B4]">
                Latest RAGAS evaluation report.
              </p>

              <div className="mt-8">
                <p className="text-xs text-gray-500 dark:text-[#8E8E8E]">
                  Total Questions
                </p>

                <h3 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                  {totalQuestions}
                </h3>
              </div>

              <div className="mt-6">
                <p className="text-xs text-gray-500 dark:text-[#8E8E8E]">
                  LLM Model
                </p>

                <h3 className="mt-2 text-lg font-semibold text-indigo-600 dark:text-indigo-300">
                  {model}
                </h3>
              </div>

              <div className="mt-8 flex items-center gap-2 text-xs text-emerald-500 dark:text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Evaluation data loaded
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default Dashboard;
