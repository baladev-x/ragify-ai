import os
from pathlib import Path


DEFAULT_DATA_DIR = Path(__file__).resolve().parents[1]


def get_data_dir() -> Path:
    configured_data_dir = os.getenv("RAG_DATA_DIR")

    if configured_data_dir:
        return Path(configured_data_dir).expanduser().resolve()

    return DEFAULT_DATA_DIR


DATA_DIR = get_data_dir()
UPLOAD_DIR = DATA_DIR / "uploads"
CHROMA_DIR = DATA_DIR / "chroma_db"
