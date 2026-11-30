import json
from pathlib import Path
from typing import Any
import joblib
import sklearn
from sklearn.pipeline import Pipeline
from exceptions import ArtifactLoadError


class ArtifactStore:
    def __init__(self) -> None:
        self.pipeline: Pipeline | None = None
        self.metadata: dict[str, Any] | None = None


artifact_store: ArtifactStore = ArtifactStore()


def load_artifacts(artifacts_dir: Path) -> None:
    pipeline_path: Path = artifacts_dir / "rice_yield_pipeline.joblib"
    metadata_path: Path = artifacts_dir / "model_metadata.json"

    if not pipeline_path.is_file():
        raise ArtifactLoadError(
            f"Missing model pipeline file at {pipeline_path}."
        )
    if not metadata_path.is_file():
        raise ArtifactLoadError(
            f"Missing model metadata file at {metadata_path}."
        )

    try:
        with metadata_path.open("r", encoding="utf-8") as file:
            metadata: dict[str, Any] = json.load(file)
    except (OSError, json.JSONDecodeError) as exc:
        raise ArtifactLoadError(
            f"Could not read model metadata at {metadata_path}."
        ) from exc

    expected_sklearn: str = (
        metadata.get("library_versions", {}).get("scikit_learn", "")
    )
    installed_sklearn: str = sklearn.__version__
    if expected_sklearn and installed_sklearn != expected_sklearn:
        raise ArtifactLoadError(
            f"scikit-learn version mismatch: expected {expected_sklearn}, "
            f"found {installed_sklearn}."
        )

    try:
        pipeline: Pipeline = joblib.load(pipeline_path)
    except Exception as exc:
        raise ArtifactLoadError(
            f"Could not load model pipeline at {pipeline_path}."
        ) from exc

    artifact_store.pipeline = pipeline
    artifact_store.metadata = metadata