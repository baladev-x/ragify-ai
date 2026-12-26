
import os
import glob

import pandas as pd
import matplotlib.pyplot as plt


# 1. Define report directory
REPORT_DIR = "evaluation_reports"

CHART_DIR = os.path.join(
    REPORT_DIR,
    "charts"
)

os.makedirs(CHART_DIR, exist_ok=True)


# 2. Load historical evaluation data
history_path = os.path.join(
    REPORT_DIR,
    "evaluation_history.csv"
)

if not os.path.exists(history_path):
    raise FileNotFoundError(
        "evaluation_history.csv not found!"
    )

history_df = pd.read_csv(history_path)

if history_df.empty:
    raise ValueError("Evaluation history is empty!")


metrics = [
    "context_precision",
    "context_recall",
    "faithfulness",
    "answer_relevancy"
]


# 3. Chart 1: Overall metric comparison
plt.figure(figsize=(10, 6))

history_df.set_index("timestamp")[metrics].plot(
    kind="bar",
    figsize=(10, 6)
)

plt.title("RAGAS Overall Metrics Comparison")
plt.xlabel("Evaluation Run")
plt.ylabel("Score")
plt.ylim(0, 1.1)
plt.xticks(rotation=30)
plt.legend(title="Metrics")
plt.tight_layout()

plt.savefig(
    os.path.join(CHART_DIR, "overall_comparison.png")
)

plt.show()
plt.close()


# 4. Chart 2: Faithfulness trend
plt.figure(figsize=(9, 5))

plt.plot(
    history_df["timestamp"],
    history_df["faithfulness"],
    marker="o",
    label="Faithfulness"
)

plt.title("Faithfulness Trend")
plt.xlabel("Evaluation Run")
plt.ylabel("Faithfulness Score")
plt.ylim(0, 1.1)
plt.xticks(rotation=30)
plt.grid(True)
plt.legend()
plt.tight_layout()

plt.savefig(
    os.path.join(CHART_DIR, "faithfulness_trend.png")
)

plt.show()
plt.close()


# 5. Chart 3: Answer Relevancy trend
plt.figure(figsize=(9, 5))

plt.plot(
    history_df["timestamp"],
    history_df["answer_relevancy"],
    marker="o",
    label="Answer Relevancy"
)

plt.title("Answer Relevancy Trend")
plt.xlabel("Evaluation Run")
plt.ylabel("Answer Relevancy Score")
plt.ylim(0, 1.1)
plt.xticks(rotation=30)
plt.grid(True)
plt.legend()
plt.tight_layout()

plt.savefig(
    os.path.join(CHART_DIR, "answer_relevancy_trend.png")
)

plt.show()
plt.close()


# 6. Chart 4: Latest question-wise evaluation
csv_files = glob.glob(
    os.path.join(
        REPORT_DIR,
        "question_results_*.csv"
    )
)

if not csv_files:
    raise FileNotFoundError(
        "Question-wise CSV reports not found!"
    )

latest_csv = max(
    csv_files,
    key=os.path.getmtime
)

question_df = pd.read_csv(latest_csv)

plt.figure(figsize=(14, 7))

question_df.set_index("question")[metrics].plot(
    kind="bar",
    figsize=(14, 7)
)

plt.title("Question-wise RAGAS Evaluation")
plt.xlabel("Questions")
plt.ylabel("Metric Scores")
plt.ylim(0, 1.1)
plt.xticks(rotation=45, ha="right")
plt.legend(title="Metrics")
plt.tight_layout()

plt.savefig(
    os.path.join(CHART_DIR, "question_wise_evaluation.png")
)

plt.show()
plt.close()


# 7. Display generated charts
print("\n========== VISUALIZATION COMPLETED ==========")

print("Charts saved in:", CHART_DIR)

for chart in os.listdir(CHART_DIR):
    print("Generated:", chart)

print("\nAll charts generated successfully!")
