
import json
import csv

from pathlib import Path
from fastapi import APIRouter, HTTPException


router = APIRouter(
    prefix="/evaluation",
    tags=["RAGAS Evaluation"]
)


# Backend evaluation reports directory
BASE_DIR = Path(__file__).resolve().parents[2]

REPORT_DIR = BASE_DIR / "evaluation_reports"


# 1. Overall evaluation summary
@router.get("/summary")
def get_evaluation_summary():

    report_files = sorted(
        REPORT_DIR.glob("report_*.json")
    )

    if not report_files:
        raise HTTPException(
            status_code=404,
            detail="No evaluation reports found"
        )

    latest_report = report_files[-1]

    with latest_report.open(
        "r",
        encoding="utf-8"
    ) as file:

        report = json.load(file)

    return {
        "message": "Latest evaluation summary retrieved",
        "report": report
    }


# 2. Evaluation history
@router.get("/history")
def get_evaluation_history():

    history_path = REPORT_DIR / "evaluation_history.csv"

    if not history_path.exists():

        raise HTTPException(
            status_code=404,
            detail="Evaluation history not found"
        )

    with history_path.open(
        "r",
        encoding="utf-8"
    ) as file:

        reader = csv.DictReader(file)

        history = list(reader)

    return {
        "total_runs": len(history),
        "history": history
    }


# 3. Question-wise evaluation results
@router.get("/questions")
def get_question_evaluation():

    csv_files = list(
        REPORT_DIR.glob("question_results_*.csv")
    )

    if not csv_files:

        raise HTTPException(
            status_code=404,
            detail="Question-wise evaluation results not found"
        )

    latest_csv = max(
        csv_files,
        key=lambda file: file.stat().st_mtime
    )

    with latest_csv.open(
        "r",
        encoding="utf-8"
    ) as file:

        reader = csv.DictReader(file)

        results = list(reader)

    return {
        "total_questions": len(results),
        "results": results
    }
