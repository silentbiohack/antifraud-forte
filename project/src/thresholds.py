import numpy as np
import pandas as pd
from sklearn.metrics import precision_score, recall_score, fbeta_score


def thresholds_table(y_true: np.ndarray, y_proba: np.ndarray, thresholds: np.ndarray) -> pd.DataFrame:
    rows = []
    for t in thresholds:
        y_pred = (y_proba >= t).astype(int)
        tp = int(np.sum((y_pred == 1) & (y_true == 1)))
        fp = int(np.sum((y_pred == 1) & (y_true == 0)))
        rows.append(
            {
                "threshold": float(t),
                "precision": float(precision_score(y_true, y_pred, zero_division=0)),
                "recall": float(recall_score(y_true, y_pred, zero_division=0)),
                "f_beta": float(fbeta_score(y_true, y_pred, beta=1.0, zero_division=0)),
                "tp": tp,
                "fp": fp,
            }
        )
    return pd.DataFrame(rows)


def best_threshold_by_fbeta(y_true: np.ndarray, y_proba: np.ndarray, thresholds: np.ndarray) -> float:
    tbl = thresholds_table(y_true, y_proba, thresholds)
    idx = int(tbl["f_beta"].values.argmax())
    return float(tbl.iloc[idx]["threshold"])


def best_threshold_by_business(y_true: np.ndarray, y_proba: np.ndarray, thresholds: np.ndarray, benefit_tp: float, cost_fp: float) -> float:
    tbl = thresholds_table(y_true, y_proba, thresholds)
    score = benefit_tp * tbl["tp"].values - cost_fp * tbl["fp"].values
    idx = int(np.argmax(score))
    return float(tbl.iloc[idx]["threshold"])