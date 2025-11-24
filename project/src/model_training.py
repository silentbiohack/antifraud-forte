import os
import joblib
import numpy as np
from typing import Any, Dict
from .config import MODELS_DIR, RANDOM_STATE


def _build_model() -> Any:
    try:
        from sklearn.ensemble import RandomForestClassifier
        return RandomForestClassifier(
            n_estimators=300,
            random_state=RANDOM_STATE,
            n_jobs=-1,
            class_weight="balanced_subsample",
        )
    except Exception:
        from sklearn.ensemble import GradientBoostingClassifier
        return GradientBoostingClassifier(random_state=RANDOM_STATE)


def train_model(X_train, y_train, X_val, y_val) -> Any:
    if len(np.unique(y_train)) < 2:
        from sklearn.dummy import DummyClassifier
        model = DummyClassifier(strategy="most_frequent")
        model.fit(X_train, y_train)
        return model
    model = _build_model()
    try:
        model.fit(
            X_train,
            y_train,
            eval_set=[(X_val, y_val)],
            verbose=False,
        )
        return model
    except Exception:
        try:
            from sklearn.ensemble import GradientBoostingClassifier
            model = GradientBoostingClassifier(random_state=RANDOM_STATE)
            model.fit(X_train, y_train)
            return model
        except Exception:
            model.fit(X_train, y_train)
            return model


def save_artifacts(model: Any, feature_builder: Any, threshold: float, tag: str = None) -> str:
    name = tag or "fraud_detector"
    path = os.path.join(MODELS_DIR, f"{name}.joblib")
    obj: Dict[str, Any] = {
        "model": model,
        "feature_builder": feature_builder,
        "threshold": float(threshold),
    }
    joblib.dump(obj, path)
    return path


def load_artifacts(path: str) -> Dict[str, Any]:
    return joblib.load(path)