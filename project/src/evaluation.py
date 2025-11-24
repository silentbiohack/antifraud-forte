import numpy as np
import pandas as pd
from typing import Dict
from sklearn.metrics import precision_score, recall_score, fbeta_score, roc_auc_score, confusion_matrix


def evaluate_metrics(y_true: np.ndarray, y_proba: np.ndarray, threshold: float = 0.5) -> Dict[str, float]:
    y_pred = (y_proba >= threshold).astype(int)
    try:
        auc = float(roc_auc_score(y_true, y_proba))
    except Exception:
        auc = float("nan")
    cm = confusion_matrix(y_true, y_pred, labels=[0, 1])
    return {
        "precision": float(precision_score(y_true, y_pred, zero_division=0)),
        "recall": float(recall_score(y_true, y_pred, zero_division=0)),
        "f_beta": float(fbeta_score(y_true, y_pred, beta=1.0, zero_division=0)),
        "roc_auc": auc,
        "tp": int(cm[1, 1]),
        "fp": int(cm[0, 1]),
        "tn": int(cm[0, 0]),
        "fn": int(cm[1, 0]),
    }


def period_backtest(y_true: pd.Series, y_proba: pd.Series, dates: pd.Series, threshold: float = 0.5, freq: str = "M") -> pd.DataFrame:
    df = pd.DataFrame({"y": y_true.values, "p": y_proba.values, "d": pd.to_datetime(dates)})
    df["bin"] = (df["p"] >= threshold).astype(int)
    df["period"] = df["d"].dt.to_period(freq).dt.to_timestamp()
    g = df.groupby("period")
    out = g.apply(lambda x: pd.Series(
        {
            "precision": precision_score(x["y"], x["bin"], zero_division=0),
            "recall": recall_score(x["y"], x["bin"], zero_division=0),
            "f_beta": fbeta_score(x["y"], x["bin"], beta=1.0, zero_division=0),
            "tp": int(confusion_matrix(x["y"], x["bin"], labels=[0, 1])[1, 1]),
            "fp": int(confusion_matrix(x["y"], x["bin"], labels=[0, 1])[0, 1]),
            "tn": int(confusion_matrix(x["y"], x["bin"], labels=[0, 1])[0, 0]),
            "fn": int(confusion_matrix(x["y"], x["bin"], labels=[0, 1])[1, 0]),
        }
    ))
    return out.reset_index()