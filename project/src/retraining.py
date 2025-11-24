import os
import numpy as np
import pandas as pd
from typing import Dict, Any
from .config import MODELS_DIR, DEFAULT_THRESHOLD
from .model_training import train_model, save_artifacts, load_artifacts
from .evaluation import evaluate_metrics
from .features import FeatureBuilder


def retrain_compare(df: pd.DataFrame, current_model_path: str) -> Dict[str, Any]:
    cur = load_artifacts(current_model_path)
    fb_new = FeatureBuilder().fit(df)
    X = fb_new.transform(df)
    y = df["target"].astype(int).values
    model_new = train_model(X, y, X, y)
    bundle_new_path = save_artifacts(model_new, fb_new, DEFAULT_THRESHOLD, tag="fraud_detector_new")
    m_cur = evaluate_metrics(y, cur["model"].predict_proba(fb_new.transform(df))[:, 1], cur.get("threshold", DEFAULT_THRESHOLD))
    m_new = evaluate_metrics(y, model_new.predict_proba(X)[:, 1], DEFAULT_THRESHOLD)
    better = m_new["f_beta"] >= m_cur["f_beta"]
    best_path = bundle_new_path if better else current_model_path
    return {"best_path": best_path, "new_metrics": m_new, "old_metrics": m_cur}