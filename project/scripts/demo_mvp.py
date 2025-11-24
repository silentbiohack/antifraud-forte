import os
import pandas as pd
from project.src.config import DATA_PATH
from project.src.data_loading import load_transactions
from project.src.preprocess import time_based_split
from project.src.model_training import load_artifacts
from project.src.interpretability import explain_one


def main(model_path: str):
    df = load_transactions(DATA_PATH)
    train_df, val_df, test_df = time_based_split(df)
    bundle = load_artifacts(model_path)
    fb = bundle["feature_builder"]
    model = bundle["model"]
    t = float(bundle.get("threshold", 0.5))
    F_test = fb.transform(test_df)
    P = model.predict_proba(F_test)
    if P.shape[1] == 2:
        proba = P[:, 1]
    elif hasattr(model, "classes_") and len(model.classes_) == 1 and model.classes_[0] == 1:
        proba = P[:, 0]
    else:
        import numpy as np
        proba = np.zeros(P.shape[0])
    pred = (proba >= t).astype(int)
    ix = F_test.index[0]
    row_features = F_test.loc[[ix]]
    exp = explain_one(model, row_features)
    print({"probability": float(proba[0]), "decision": "block" if pred[0] == 1 else "allow", "threshold": t})
    print(exp)


if __name__ == "__main__":
    import sys
    if len(sys.argv) < 2:
        print("Usage: python demo_mvp.py <model_path>")
    else:
        main(sys.argv[1])