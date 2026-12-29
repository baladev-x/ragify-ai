import os
from pathlib import Path
from unittest.mock import patch

from app.core.storage import DEFAULT_DATA_DIR, get_data_dir


def test_data_dir_defaults_to_existing_app_directory():
    with patch.dict(os.environ, {"RAG_DATA_DIR": ""}):
        assert get_data_dir() == DEFAULT_DATA_DIR


def test_data_dir_uses_configured_persistent_directory(tmp_path):
    configured_path = tmp_path / "persistent-rag-data"

    with patch.dict(os.environ, {"RAG_DATA_DIR": str(configured_path)}):
        assert get_data_dir() == Path(configured_path).resolve()
