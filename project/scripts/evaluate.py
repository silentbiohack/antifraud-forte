import os
import numpy as np
import pandas as pd
from project.src.config import DATA_PATH, DEFAULT_THRESHOLD
from project.src.data_loading import load_transactions
from project.src.preprocess import temporal_split
from project.src.model_training import load_artifacts
from project.src.evaluation import evaluate_metrics, period_backtest
from project.src.config import DATETIME_COL, DATE_COL


def main(model_path: str):
    df = load_transactions(DATA_PATH)
    train_df, val_df, test_df = temporal_split(df)
    bundle = load_artifacts(model_path)
    fb = bundle["feature_builder"]
    model = bundle["model"]
    t = float(bundle.get("threshold", DEFAULT_THRESHOLD))
    F_test = fb.transform(test_df)
    def proba_pos(m, X):
        import numpy as np
        P = m.predict_proba(X)
        if P.shape[1] == 2:
            return P[:, 1]
        if hasattr(m, "classes_") and len(m.classes_) == 1 and m.classes_[0] == 1:
            return P[:, 0]
        return np.zeros(P.shape[0])
    proba = proba_pos(model, F_test)
    from project.src.config import TARGET_COL
    y_test = (test_df[TARGET_COL] if TARGET_COL in test_df.columns else test_df["target_num"]).astype(int)
    metrics = evaluate_metrics(y_test.values, proba, t)
    print(metrics)
    date_series = (
        test_df[DATETIME_COL]
        if DATETIME_COL in test_df.columns
        else (test_df[DATE_COL] if DATE_COL in test_df.columns else pd.to_datetime(pd.Series(range(len(test_df)), index=test_df.index)))
    )
    bt = period_backtest(y_test, pd.Series(proba, index=y_test.index), date_series, threshold=t, freq="M")
    print(bt.tail())


if __name__ == "__main__":
    import sys
    if len(sys.argv) < 2:
        print("Usage: python evaluate.py <model_path>")
    else:
        main(sys.argv[1])