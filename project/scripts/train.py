import os
import numpy as np
import pandas as pd
from project.src.config import DATA_PATH, DEFAULT_THRESHOLD
from project.src.data_loading import load_transactions
from project.src.preprocess import temporal_split
from project.src.features import FeatureBuilder
from imblearn.combine import SMOTETomek
from imblearn.over_sampling import RandomOverSampler
from sklearn.ensemble import RandomForestClassifier
from project.src.model_training import train_model, save_artifacts
from project.src.evaluation import evaluate_metrics
from project.src.thresholds import thresholds_table, best_threshold_by_fbeta
from project.src.interpretability import shap_summary
from project.src.config import REPORTS_DIR, DATETIME_COL, DATE_COL, TARGET_COL, TRAIN_RATIO, VAL_RATIO


def main():
    df = load_transactions(DATA_PATH)
    train_df, val_df, test_df = temporal_split(df)

    fb = FeatureBuilder().fit(train_df)
    F_train = fb.transform(train_df).fillna(0)
    F_val = fb.transform(val_df).fillna(0)
    F_test = fb.transform(test_df).fillna(0)

    from project.src.config import TARGET_COL
    y_train = (train_df[TARGET_COL] if TARGET_COL in train_df.columns else train_df["target_num"]).astype(int).values
    y_val = (val_df[TARGET_COL] if TARGET_COL in val_df.columns else val_df["target_num"]).astype(int).values
    y_test = (test_df[TARGET_COL] if TARGET_COL in test_df.columns else test_df["target_num"]).astype(int).values
    print({
        "train_class_counts": pd.Series(y_train).value_counts().to_dict(),
        "val_class_counts": pd.Series(y_val).value_counts().to_dict(),
        "test_class_counts": pd.Series(y_test).value_counts().to_dict(),
    })

    print({
        "train_class_counts": pd.Series(y_train).value_counts().to_dict(),
        "val_class_counts": pd.Series(y_val).value_counts().to_dict(),
        "test_class_counts": pd.Series(y_test).value_counts().to_dict(),
    })

    ros = RandomOverSampler(sampling_strategy=0.1)
    F_train_res, y_train_res = ros.fit_resample(F_train, y_train)
    smt = SMOTETomek(sampling_strategy="auto")
    F_train_res, y_train_res = smt.fit_resample(F_train_res, y_train_res)

    model = RandomForestClassifier(n_estimators=400, max_depth=None, random_state=42, n_jobs=-1, class_weight=None)
    model.fit(F_train_res, y_train_res)

    def proba_pos(m, X):
        import numpy as np
        P = m.predict_proba(X)
        if P.shape[1] == 2:
            return P[:, 1]
        if hasattr(m, "classes_") and len(m.classes_) == 1 and m.classes_[0] == 1:
            return P[:, 0]
        return np.zeros(P.shape[0])

    proba_val = proba_pos(model, F_val)
    proba_test = proba_pos(model, F_test)

    thresholds = np.linspace(0.05, 0.95, 19)
    tbl = thresholds_table(y_val, proba_val, thresholds)
    os.makedirs(REPORTS_DIR, exist_ok=True)
    tbl.to_csv(os.path.join(REPORTS_DIR, "thresholds_val.csv"), index=False)
    best_t = best_threshold_by_fbeta(y_val, proba_val, thresholds)

    metrics_val = evaluate_metrics(y_val, proba_val, best_t)
    metrics_test = evaluate_metrics(y_test, proba_test, best_t)
    pd.DataFrame([metrics_val]).to_csv(os.path.join(REPORTS_DIR, "metrics_val.csv"), index=False)
    pd.DataFrame([metrics_test]).to_csv(os.path.join(REPORTS_DIR, "metrics_test.csv"), index=False)

    shap_paths = shap_summary(model, F_train, tag="train")
    bundle_path = save_artifacts(model, fb, best_t, tag="fraud_detector")
    print(bundle_path)
    print(metrics_val)
    print(metrics_test)
    print(shap_paths)


if __name__ == "__main__":
    main()