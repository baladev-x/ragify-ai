
import json
import os
from datetime import datetime

import pandas as pd
from datasets import Dataset

from langchain_ollama import ChatOllama, OllamaEmbeddings

from ragas import evaluate
from ragas.llms import LangchainLLMWrapper
from ragas.embeddings import LangchainEmbeddingsWrapper

from ragas.metrics import (
    context_precision,
    context_recall,
    faithfulness,
    answer_relevancy
)


# 1. Load evaluation data
with open("evaluation_data.json", "r", encoding="utf-8") as file:
    evaluation_data = json.load(file)

dataset = Dataset.from_list(evaluation_data)

print("Evaluation dataset loaded successfully!")
print(dataset)


# 2. Initialize Ollama LLM
llm = ChatOllama(
    model="qwen2.5:3b",
    base_url="http://127.0.0.1:11434",
    temperature=0
)

evaluator_llm = LangchainLLMWrapper(llm)

print("RAGAS evaluator initialized successfully!")


# 3. Initialize Ollama Embeddings
embeddings = OllamaEmbeddings(
    model="nomic-embed-text",
    base_url="http://127.0.0.1:11434"
)

evaluator_embeddings = LangchainEmbeddingsWrapper(embeddings)

print("RAGAS embeddings initialized successfully!")


# 4. Define evaluation metrics
metrics = [
    context_precision,
    context_recall,
    faithfulness,
    answer_relevancy
]

print("RAGAS metrics configured successfully!")


# 5. Run RAGAS evaluation
result = evaluate(
    dataset,
    metrics=metrics,
    llm=evaluator_llm,
    embeddings=evaluator_embeddings
)


# 6. Convert evaluation results into DataFrame
df = result.to_pandas()

df.insert(
    0,
    "question",
    [item["question"] for item in evaluation_data]
)


# 7. Define metric columns
metric_columns = [
    "context_precision",
    "context_recall",
    "faithfulness",
    "answer_relevancy"
]


# 8. Calculate overall metrics
overall_results = {}

for metric in metric_columns:

    overall_results[metric] = round(
        float(df[metric].mean()),
        4
    )


# 9. Create evaluation reports folder
report_directory = os.path.join(
    os.getcwd(),
    "evaluation_reports"
)

os.makedirs(
    report_directory,
    exist_ok=True
)


# 10. Generate timestamp
timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")


# 11. Prepare JSON report
report = {
    "timestamp": timestamp,
    "total_questions": len(evaluation_data),
    "model": "qwen2.5:3b",
    "embedding_model": "nomic-embed-text",
    "overall_metrics": overall_results
}


# 12. Save JSON report
json_path = os.path.join(
    report_directory,
    f"report_{timestamp}.json"
)

print("\n========== SAVING JSON REPORT ==========")

print("Current Directory:", os.getcwd())
print("JSON Path:", json_path)

with open(json_path, "w", encoding="utf-8") as file:

    json.dump(
        report,
        file,
        indent=4
    )

if os.path.exists(json_path):

    print("JSON Report saved successfully!")
    print("File Size:", os.path.getsize(json_path), "bytes")

else:

    raise FileNotFoundError("JSON report was not created!")


# 13. Save question-wise CSV report
csv_path = os.path.join(
    report_directory,
    f"question_results_{timestamp}.csv"
)

print("\n========== SAVING CSV REPORT ==========")

df[
    ["question"] + metric_columns
].to_csv(
    csv_path,
    index=False
)

if os.path.exists(csv_path):

    print("CSV Report saved successfully!")
    print("File Size:", os.path.getsize(csv_path), "bytes")

else:

    raise FileNotFoundError("CSV report was not created!")


# 14. Display overall results
print("\n========== OVERALL RAGAS RESULTS ==========")

print(
    json.dumps(
        overall_results,
        indent=4
    )
)


# 15. Display question-wise results
print("\n========== QUESTION-WISE RESULTS ==========")

print(
    df[
        ["question"] + metric_columns
    ].to_string(index=False)
)


# 16. Display report locations
print("\n========== REPORTS SAVED ==========")

print("JSON Report:", json_path)
print("CSV Report:", csv_path)

print("\nTotal JSON Reports:",
      len([
          file for file in os.listdir(report_directory)
          if file.startswith("report_") and file.endswith(".json")
      ])
)

print("\nEvaluation completed successfully!")
