import pandas as pd
import numpy as np


DATETIME_COL = "transdatetime_parsed"
AMOUNT_COL = "amount_num"
CLIENT_COL = "cst_dim_id"
DIRECTION_COL = "direction"
TARGET_COL = "target_num"


def _add_time_features(df: pd.DataFrame) -> pd.DataFrame:
    dt = pd.to_datetime(df[DATETIME_COL])
    df["tx_hour"] = dt.dt.hour
    df["tx_dow"] = dt.dt.dayofweek
    df["tx_is_weekend"] = (df["tx_dow"] >= 5).astype(int)
    df["tx_is_night"] = df["tx_hour"].between(0, 6).astype(int)
    return df


def _add_amount_features(df: pd.DataFrame) -> pd.DataFrame:
    df["log_amount"] = np.log1p(pd.to_numeric(df[AMOUNT_COL], errors="coerce").clip(lower=0))
    return df


def _add_client_history_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.sort_values([CLIENT_COL, DATETIME_COL])
    grp = df.groupby(CLIENT_COL, group_keys=False)
    df["client_tx_count_before"] = grp.cumcount()
    df["client_amount_cumsum"] = grp[AMOUNT_COL].cumsum()
    df["client_amount_sum_before"] = df["client_amount_cumsum"] - df[AMOUNT_COL]
    df["client_amount_mean_before"] = (
        df["client_amount_sum_before"] / df["client_tx_count_before"].replace(0, np.nan)
    )
    df["client_amount_std_expanding"] = grp[AMOUNT_COL].expanding().std().reset_index(level=0, drop=True)
    df["client_amount_std_before"] = grp["client_amount_std_expanding"].shift(1)
    df["client_prev_tx_time"] = grp[DATETIME_COL].shift(1)
    df["client_minutes_since_prev"] = (
        (df[DATETIME_COL] - df["client_prev_tx_time"]).dt.total_seconds().div(60)
    )
    df["client_amount_diff_from_mean"] = pd.to_numeric(df[AMOUNT_COL], errors="coerce") - df["client_amount_mean_before"]
    df = df.drop(columns=["client_amount_cumsum", "client_amount_std_expanding"])  
    return df


def _add_direction_history_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.sort_values([DIRECTION_COL, DATETIME_COL])
    grp = df.groupby(DIRECTION_COL, group_keys=False)
    df["direction_tx_count_before"] = grp.cumcount()
    df["direction_amount_cumsum"] = grp[AMOUNT_COL].cumsum()
    df["direction_amount_sum_before"] = df["direction_amount_cumsum"] - df[AMOUNT_COL]
    df["direction_prev_tx_time"] = grp[DATETIME_COL].shift(1)
    df["direction_minutes_since_prev"] = (
        (df[DATETIME_COL] - df["direction_prev_tx_time"]).dt.total_seconds().div(60)
    )
    df = df.drop(columns=["direction_amount_cumsum"])  
    return df


def build_features(df: pd.DataFrame, is_train: bool = True) -> pd.DataFrame:
    df = df.copy()
    for col in [DATETIME_COL, AMOUNT_COL, CLIENT_COL, DIRECTION_COL]:
        if col not in df.columns:
            raise ValueError(f"Ожидается колонка '{col}' в DataFrame, но её нет. Проверь data_loading/preprocess.")
    df = _add_time_features(df)
    df = _add_amount_features(df)
    df = _add_client_history_features(df)
    df = _add_direction_history_features(df)
    feature_cols = [
        "tx_hour",
        "tx_dow",
        "tx_is_weekend",
        "tx_is_night",
        "log_amount",
        "client_tx_count_before",
        "client_amount_sum_before",
        "client_amount_mean_before",
        "client_amount_std_before",
        "client_minutes_since_prev",
        "client_amount_diff_from_mean",
        "direction_tx_count_before",
        "direction_amount_sum_before",
        "direction_minutes_since_prev",
    ]
    df[feature_cols] = df[feature_cols].replace([np.inf, -np.inf], np.nan).fillna(0)
    return df[feature_cols]


class FeatureBuilder:
    def fit(self, df: pd.DataFrame) -> "FeatureBuilder":
        return self

    def transform(self, df: pd.DataFrame) -> pd.DataFrame:
        return build_features(df, is_train=False)