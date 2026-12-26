
import json
import os
import glob
import pandas as pd


# 1. Find all evaluation reports
report_files = sorted(
    glob.glob("evaluation_reports/report_*.json")
)

if len(report_files) < 2:

    print("At least 2 evaluation reports are required.")

    exit()


# 2. Load all reports
reports = []

for file_path in report_files:

    with open(file_path, "r", encoding="utf-8") as file:

        report = json.load(file)

        reports.append(report)


# 3. Convert reports into DataFrame
comparison_data = []

for report in reports:

    row = {
        "timestamp": report["timestamp"]
    }

    row.update(report["overall_metrics"])

    comparison_data.append(row)


df = pd.DataFrame(comparison_data)


# 4. Display historical results
print("\n========== EVALUATION HISTORY ==========")

print(df.to_string(index=False))


# 5. Compare first and latest evaluation
first_report = df.iloc[0]
latest_report = df.iloc[-1]

metrics = [
    "context_precision",
    "context_recall",
    "faithfulness",
    "answer_relevancy"
]


print("\n========== PERFORMANCE COMPARISON ==========")

for metric in metrics:

    old_score = first_report[metric]
    new_score = latest_report[metric]

    difference = new_score - old_score

    print(f"\nMetric: {metric}")

    print(f"Previous Score: {old_score:.4f}")
    print(f"Latest Score:   {new_score:.4f}")
    print(f"Difference:     {difference:+.4f}")


# 6. Save comparison history as CSV
os.makedirs("evaluation_reports", exist_ok=True)

comparison_path = "evaluation_reports/evaluation_history.csv"

df.to_csv(
    comparison_path,
    index=False
)


print("\nComparison history saved:", comparison_path)

print("\nEvaluation comparison completed!")
