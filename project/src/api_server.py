from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import pandas as pd
import numpy as np
from typing import List, Dict, Any
from .config import REPORTS_DIR, MODELS_DIR, DEFAULT_THRESHOLD, DATA_PATH, DATETIME_COL, FP_COST, TP_BENEFIT
from .model_training import load_artifacts
from .features import FeatureBuilder
from .data_loading import load_transactions, normalize_transactions_df
import shap
from .preprocess import temporal_split
from .evaluation import period_backtest
from .model_training import train_model, save_artifacts
from .evaluation import evaluate_metrics


class PredictRequest(BaseModel):
    amount: float
    transdatetime: str
    cst_dim_id: str | None = None
    direction: str | None = None


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def _read_csv_safe(path: str) -> pd.DataFrame:
    if not os.path.exists(path):
        return pd.DataFrame()
    try:
        return pd.read_csv(path)
    except Exception:
        return pd.read_csv(path, encoding="cp1251")


@app.get("/api/metrics")
def get_metrics() -> Dict[str, Any]:
    val = _read_csv_safe(os.path.join(REPORTS_DIR, "metrics_val.csv"))
    test = _read_csv_safe(os.path.join(REPORTS_DIR, "metrics_test.csv"))
    th = _read_csv_safe(os.path.join(REPORTS_DIR, "thresholds_val.csv"))
    val_obj = val.iloc[0].to_dict() if len(val) else {}
    test_obj = test.iloc[0].to_dict() if len(test) else {}
    thresholds = th.to_dict(orient="records") if len(th) else []
    model_path = os.path.join(MODELS_DIR, "fraud_detector.joblib")
    last_trained = os.path.getmtime(model_path) if os.path.exists(model_path) else None
    feature_importances: List[Dict[str, Any]] = []
    try:
        bundle = load_artifacts(os.path.join(MODELS_DIR, "fraud_detector.joblib"))
        model = bundle["model"]
        fb: FeatureBuilder = bundle["feature_builder"]
        df0 = pd.DataFrame({
            "transdatetime_parsed": pd.to_datetime(["2025-07-01"], errors="coerce"),
            "amount_num": [0.0],
            "cst_dim_id": ["unknown"],
            "direction": ["unknown"],
            "target_num": [0],
        })
        cols = fb.transform(df0).columns.tolist()
        if hasattr(model, "feature_importances_"):
            imps = model.feature_importances_.tolist()
            feature_importances = [{"name": n, "importance": float(v)} for n, v in zip(cols, imps)]
            s = sum(v for v in imps)
            if s:
                for fi in feature_importances:
                    fi["importance"] = fi["importance"] / s
    except Exception:
        feature_importances = []

    backtest: List[Dict[str, Any]] = []
    try:
        df_all = load_transactions(DATA_PATH)
        _, val_df, _ = temporal_split(df_all)
        bundle2 = load_artifacts(os.path.join(MODELS_DIR, "fraud_detector.joblib"))
        model2 = bundle2["model"]
        fb2: FeatureBuilder = bundle2["feature_builder"]
        t2 = float(bundle2.get("threshold", DEFAULT_THRESHOLD))
        F_val = fb2.transform(val_df)
        proba_val = _proba_pos(model2, F_val)
        dt_col2 = "transdatetime_parsed" if "transdatetime_parsed" in val_df.columns else DATETIME_COL
        y_val = (val_df["target_num"] if "target_num" in val_df.columns else val_df.get("target")).astype(int)
        bt = period_backtest(y_true=y_val, y_proba=pd.Series(proba_val), dates=val_df[dt_col2], threshold=t2, freq="M")
        backtest = bt.to_dict(orient="records")
    except Exception:
        backtest = []

    model_type = None
    train_from = None
    train_to = None
    class_distribution: List[Dict[str, Any]] = []
    shap_summary: List[Dict[str, Any]] = []
    current_threshold = float(DEFAULT_THRESHOLD)
    try:
        df_all2 = load_transactions(DATA_PATH)
        train_df, val_df, test_df = temporal_split(df_all2)
        dt_col = "transdatetime_parsed" if "transdatetime_parsed" in train_df.columns else DATETIME_COL
        if len(train_df):
            train_from = pd.to_datetime(train_df[dt_col]).min().isoformat()
            train_to = pd.to_datetime(train_df[dt_col]).max().isoformat()
        def _dist(df: pd.DataFrame, name: str):
            y = (df["target_num"] if "target_num" in df.columns else df.get("target")).astype(int)
            n1 = int((y == 1).sum())
            n0 = int((y == 0).sum())
            tot = n0 + n1
            frac = float(n1 / tot) if tot else 0.0
            class_distribution.append({"split": name, "n0": n0, "n1": n1, "fraud_pct": frac})
        _dist(train_df, "train")
        _dist(val_df, "val")
        _dist(test_df, "test")
        try:
            bundle3 = load_artifacts(os.path.join(MODELS_DIR, "fraud_detector.joblib"))
            model_type = type(bundle3["model"]).__name__
            current_threshold = float(bundle3.get("threshold", DEFAULT_THRESHOLD))
            fb3: FeatureBuilder = bundle3["feature_builder"]
            sample = val_df.head(500)
            Fv = fb3.transform(sample)
            try:
                model3 = bundle3["model"]
                X = Fv.values
                if hasattr(model3, "feature_importances_"):
                    expl = shap.TreeExplainer(model3)
                    sv = expl.shap_values(X)
                else:
                    expl = shap.Explainer(model3, X)
                    sv = expl(X)
                arr = sv[1] if isinstance(sv, list) and len(sv) > 1 else (sv[0] if isinstance(sv, list) else (sv.values if hasattr(sv, "values") else sv))
                mabs = np.mean(np.abs(arr), axis=0)
                names = Fv.columns.tolist()
                shap_summary = [{"name": n, "mean_abs_shap": float(v)} for n, v in zip(names, mabs)]
                shap_summary = sorted(shap_summary, key=lambda x: x["mean_abs_shap"], reverse=True)
            except Exception:
                try:
                    names = Fv.columns.tolist()
                    imps = bundle3["model"].feature_importances_ if hasattr(bundle3["model"], "feature_importances_") else []
                    shap_summary = [{"name": n, "mean_abs_shap": float(v)} for n, v in zip(names, imps)]
                    shap_summary = sorted(shap_summary, key=lambda x: x["mean_abs_shap"], reverse=True)
                except Exception:
                    shap_summary = []
        except Exception:
            model_type = None
    except Exception:
        class_distribution = []

    business = {"cost_fp": float(FP_COST), "benefit_tp": float(TP_BENEFIT)}

    return {
        "val": val_obj,
        "test": test_obj,
        "thresholds": thresholds,
        "last_trained": last_trained,
        "feature_importances": feature_importances,
        "backtest": backtest,
        "model_info": {"trained_at": last_trained, "type": model_type, "train_from": train_from, "train_to": train_to},
        "class_distribution": class_distribution,
        "business": business,
        "current_threshold": current_threshold,
        "shap_summary": shap_summary,
    }


def _proba_pos(model, X: pd.DataFrame) -> np.ndarray:
    P = model.predict_proba(X)
    if P.shape[1] == 2:
        return P[:, 1]
    if hasattr(model, "classes_") and len(model.classes_) == 1 and model.classes_[0] == 1:
        return P[:, 0]
    return np.zeros(P.shape[0])


@app.post("/api/predict")
def post_predict(req: PredictRequest) -> Dict[str, Any]:
    try:
        model_path = os.path.join(MODELS_DIR, "fraud_detector.joblib")
        bundle = load_artifacts(model_path)
        fb: FeatureBuilder = bundle["feature_builder"]
        model = bundle["model"]
        t = float(bundle.get("threshold", DEFAULT_THRESHOLD))

        df = pd.DataFrame(
            {
                "transdatetime_parsed": pd.to_datetime([req.transdatetime], errors="coerce"),
                "amount_num": [req.amount],
                "cst_dim_id": [req.cst_dim_id or "unknown"],
                "direction": [req.direction or "unknown"],
                "target_num": [0],
            }
        )

        F = fb.transform(df)
        proba = _proba_pos(model, F)[0] if hasattr(model, "predict_proba") else 0.0
        decision = "block" if float(proba) >= t else "allow"

        features = []
        try:
            explainer = shap.TreeExplainer(model)
        except Exception:
            explainer = shap.Explainer(model)
        try:
            sv = explainer.shap_values(F)
            if isinstance(sv, list):
                arr = sv[1] if len(sv) > 1 else sv[0]
            else:
                arr = sv
            vals = arr[0]
            for i, name in enumerate(F.columns.tolist()):
                features.append({"name": name, "value": float(F.iloc[0, i]) if isinstance(F.iloc[0, i], (int, float)) else 0.0, "contribution": float(vals[i]) if i < len(vals) else 0.0})
        except Exception:
            for name in F.columns.tolist():
                features.append({"name": name, "value": 0.0, "contribution": 0.0})

        return {"probability": float(proba), "decision": decision, "threshold": t, "shap": {"expected_value": None, "features": features}}
    except Exception:
        return {"probability": 0.0, "decision": "allow", "threshold": DEFAULT_THRESHOLD, "shap": {"expected_value": None, "features": []}}
@app.get("/api/options")
def get_options() -> Dict[str, Any]:
    try:
        df = load_transactions(DATA_PATH)
        clients = (
            df.get("cst_dim_id")
            .dropna()
            .astype(str)
            .value_counts()
            .head(50)
            .index.tolist()
        )
        directions = (
            df.get("direction")
            .dropna()
            .astype(str)
            .value_counts()
            .head(50)
            .index.tolist()
        )
        amt = df.get("amount_num")
        try:
            amount_median = float(pd.to_numeric(amt, errors="coerce").median()) if amt is not None else 0.0
        except Exception:
            amount_median = 0.0
        dt_col = "transdatetime_parsed" if "transdatetime_parsed" in df.columns else DATETIME_COL
        try:
            last_date = pd.to_datetime(df[dt_col]).max().isoformat()
        except Exception:
            last_date = "2025-07-01T00:00:00"
        return {"clients": clients, "directions": directions, "amount_median": amount_median, "last_date": last_date}
    except Exception:
        return {"clients": [], "directions": [], "amount_median": 0.0, "last_date": "2025-07-01T00:00:00"}


@app.get("/api/backtest")
def get_backtest() -> Dict[str, Any]:
    try:
        df_all = load_transactions(DATA_PATH)
        _, val_df, _ = temporal_split(df_all)
        bundle = load_artifacts(os.path.join(MODELS_DIR, "fraud_detector.joblib"))
        model = bundle["model"]
        fb: FeatureBuilder = bundle["feature_builder"]
        t = float(bundle.get("threshold", DEFAULT_THRESHOLD))
        F_val = fb.transform(val_df)
        proba_val = _proba_pos(model, F_val)
        dt_col = "transdatetime_parsed" if "transdatetime_parsed" in val_df.columns else DATETIME_COL
        y_val = (val_df["target_num"] if "target_num" in val_df.columns else val_df.get("target")).astype(int)
        bt = period_backtest(y_true=y_val, y_proba=pd.Series(proba_val), dates=val_df[dt_col], threshold=t, freq="M")
        return {"rows": bt.to_dict(orient="records")}
    except Exception:
        return {"rows": []}


@app.post("/api/retrain")
def post_retrain() -> Dict[str, Any]:
    try:
        df = load_transactions(DATA_PATH)
        train_df, val_df, test_df = temporal_split(df)
        fb = FeatureBuilder().fit(train_df)
        X_train = fb.transform(train_df)
        y_train = (train_df["target_num"] if "target_num" in train_df.columns else train_df.get("target")).astype(int)
        X_val = fb.transform(val_df)
        y_val = (val_df["target_num"] if "target_num" in val_df.columns else val_df.get("target")).astype(int)
        model = train_model(X_train, y_train, X_val, y_val)
        save_artifacts(model, fb, DEFAULT_THRESHOLD)
        proba_val = _proba_pos(model, X_val)
        m_val = evaluate_metrics(y_val.values, proba_val, DEFAULT_THRESHOLD)
        X_test = fb.transform(test_df)
        y_test = (test_df["target_num"] if "target_num" in test_df.columns else test_df.get("target")).astype(int)
        proba_test = _proba_pos(model, X_test)
        m_test = evaluate_metrics(y_test.values, proba_test, DEFAULT_THRESHOLD)
        version = f"v{int(pd.Timestamp.now().timestamp())}"
        hist_path = os.path.join(REPORTS_DIR, "model_history.json")
        try:
            if os.path.exists(hist_path):
                hist = pd.read_json(hist_path).to_dict(orient="records")
            else:
                hist = []
        except Exception:
            hist = []
        hist.append({
            "version": version,
            "trained_at": float(pd.Timestamp.now().timestamp()),
            "val": m_val,
            "test": m_test,
        })
        try:
            pd.DataFrame(hist).to_json(hist_path, orient="records")
        except Exception:
            pass
        return {"message": "ok", "version": version}
    except Exception as e:
        return {"message": "error", "error": str(e)}


@app.post("/api/upload_retrain")
async def post_upload_retrain(file: UploadFile = File(...)) -> Dict[str, Any]:
    try:
        import io
        raw = await file.read()
        name = (file.filename or "uploaded.csv").lower()
        ext = os.path.splitext(name)[1]
        try:
            if ext in (".xls", ".xlsx"):
                df = pd.read_excel(io.BytesIO(raw))
            else:
                df = None
                for enc in ["cp1251", "utf-8", "utf-8-sig"]:
                    try:
                        df = pd.read_csv(io.BytesIO(raw), encoding=enc, sep=";")
                        break
                    except Exception:
                        try:
                            df = pd.read_csv(io.BytesIO(raw), encoding=enc)
                            break
                        except Exception:
                            pass
                if df is None:
                    df = pd.read_csv(io.BytesIO(raw))
        except Exception:
            df = pd.read_csv(io.BytesIO(raw))
        df = normalize_transactions_df(df)
        train_df, val_df, test_df = temporal_split(df)
        fb = FeatureBuilder().fit(train_df)
        X_train = fb.transform(train_df)
        y_train = (train_df["target_num"] if "target_num" in train_df.columns else train_df.get("target")).astype(int)
        X_val = fb.transform(val_df)
        y_val = (val_df["target_num"] if "target_num" in val_df.columns else val_df.get("target")).astype(int)
        model = train_model(X_train, y_train, X_val, y_val)
        save_artifacts(model, fb, DEFAULT_THRESHOLD)
        proba_val = _proba_pos(model, X_val)
        m_val = evaluate_metrics(y_val.values, proba_val, DEFAULT_THRESHOLD)
        X_test = fb.transform(test_df)
        y_test = (test_df["target_num"] if "target_num" in test_df.columns else test_df.get("target")).astype(int)
        proba_test = _proba_pos(model, X_test)
        m_test = evaluate_metrics(y_test.values, proba_test, DEFAULT_THRESHOLD)
        version = f"v{int(pd.Timestamp.now().timestamp())}"
        hist_path = os.path.join(REPORTS_DIR, "model_history.json")
        try:
            if os.path.exists(hist_path):
                hist = pd.read_json(hist_path).to_dict(orient="records")
            else:
                hist = []
        except Exception:
            hist = []
        hist.append({
            "version": version,
            "trained_at": float(pd.Timestamp.now().timestamp()),
            "val": m_val,
            "test": m_test,
            "comment": "Обучение на загруженных данных",
        })
        try:
            pd.DataFrame(hist).to_json(hist_path, orient="records")
        except Exception:
            pass
        return {"message": "ok", "version": version}
    except Exception as e:
        return {"message": "error", "error": str(e)}


@app.get("/api/model_history")
def get_model_history() -> Dict[str, Any]:
    path = os.path.join(REPORTS_DIR, "model_history.json")
    try:
        if os.path.exists(path):
            rows = pd.read_json(path).to_dict(orient="records")
        else:
            rows = []
        return {"rows": rows}
    except Exception:
        return {"rows": []}