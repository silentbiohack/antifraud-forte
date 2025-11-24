import os
import numpy as np
import pandas as pd
import shap
import matplotlib.pyplot as plt
from typing import Dict, Any
from .config import REPORTS_DIR


def shap_summary(model, X_train: pd.DataFrame, tag: str = "summary") -> Dict[str, str]:
    try:
        expl = shap.TreeExplainer(model)
        shap_values = expl.shap_values(X_train)
        bar_path = os.path.join(REPORTS_DIR, f"shap_bar_{tag}.png")
        swarm_path = os.path.join(REPORTS_DIR, f"shap_swarm_{tag}.png")
        shap.plots.bar(shap_values, max_display=20, show=False)
        plt.savefig(bar_path, bbox_inches="tight")
        shap.plots.beeswarm(shap_values, max_display=20, show=False)
        plt.savefig(swarm_path, bbox_inches="tight")
        return {"bar": bar_path, "swarm": swarm_path}
    except Exception:
        return {}


def explain_one(model, X_row: pd.DataFrame) -> Dict[str, Any]:
    try:
        expl = shap.TreeExplainer(model)
        sv = expl.shap_values(X_row)
        base = expl.expected_value
        contrib = sv[0] if isinstance(sv, list) else sv
        return {"expected_value": float(np.array(base).mean()), "shap_values": contrib.tolist()}
    except Exception:
        return {"expected_value": None, "shap_values": []}