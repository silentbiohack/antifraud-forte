import numpy as np
import pandas as pd
from typing import Dict, Any
from .model_training import load_artifacts


def load_model_bundle(path: str) -> Dict[str, Any]:
    return load_artifacts(path)


def predict_bundle(bundle: Dict[str, Any], raw_df: pd.DataFrame) -> Dict[str, Any]:
    fb = bundle["feature_builder"]
    model = bundle["model"]
    threshold = float(bundle.get("threshold", 0.5))
    X = fb.transform(raw_df).fillna(0)
    P = model.predict_proba(X)
    if P.shape[1] == 2:
        proba = P[:, 1]
    elif hasattr(model, "classes_") and len(model.classes_) == 1 and model.classes_[0] == 1:
        proba = P[:, 0]
    else:
        proba = np.zeros(P.shape[0])
    pred = (proba >= threshold).astype(int)
    return {"proba": proba, "pred": pred, "threshold": threshold}