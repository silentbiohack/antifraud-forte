import pandas as pd
from typing import Tuple, Dict
from .config import DATETIME_COL, DATE_COL, TARGET_COL, ID_COLS, TRAIN_RATIO, VAL_RATIO, TEST_RATIO


def drop_id_columns(df: pd.DataFrame) -> pd.DataFrame:
    cols = [c for c in ID_COLS if c in df.columns]
    return df.drop(columns=cols)


def time_based_split(df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    if DATETIME_COL in df.columns:
        df_sorted = df.sort_values(DATETIME_COL)
    elif DATE_COL in df.columns:
        df_sorted = df.sort_values(DATE_COL)
    else:
        df_sorted = df.copy()
    n = len(df_sorted)
    n_train = int(n * TRAIN_RATIO)
    n_val = int(n * VAL_RATIO)
    train = df_sorted.iloc[:n_train]
    val = df_sorted.iloc[n_train:n_train + n_val]
    test = df_sorted.iloc[n_train + n_val:]

    def has_two_classes(d: pd.DataFrame) -> bool:
        return d[TARGET_COL].nunique() >= 2

    if not has_two_classes(train) and df_sorted[TARGET_COL].nunique() >= 2:
        pos = (df_sorted[TARGET_COL].values == 1).nonzero()[0]
        if len(pos) > 0:
            min_train_end = int(pos[0]) + 1
            if n_train < min_train_end:
                n_train = min_train_end
                train = df_sorted.iloc[:n_train]
                val = df_sorted.iloc[n_train:n_train + n_val]
                test = df_sorted.iloc[n_train + n_val:]

    if len(val) > 0 and not has_two_classes(val) and df_sorted[TARGET_COL].nunique() >= 2:
        take = min( max(1, int(0.05 * n)), len(test) )
        if take > 0:
            val = df_sorted.iloc[n_train:n_train + n_val + take]
            test = df_sorted.iloc[n_train + n_val + take:]

    return train, val, test


def prepare_xy(df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.Series]:
    tgt = TARGET_COL if TARGET_COL in df.columns else ("target_num" if "target_num" in df.columns else None)
    if tgt is None:
        raise KeyError("Target column not found. Expected 'target' or 'target_num'.")
    X = drop_id_columns(df.drop(columns=[tgt]))
    y = df[tgt].astype(int)
    return X, y


def split_dataset(df: pd.DataFrame) -> Dict[str, Tuple[pd.DataFrame, pd.Series]]:
    train, val, test = time_based_split(df)
    X_train, y_train = prepare_xy(train)
    X_val, y_val = prepare_xy(val)
    X_test, y_test = prepare_xy(test)
    return {
        "train": (X_train, y_train),
        "val": (X_val, y_val),
        "test": (X_test, y_test),
    }


def temporal_split(df: pd.DataFrame):
    df = df.sort_values('transdatetime_parsed' if 'transdatetime_parsed' in df.columns else DATETIME_COL)
    train_end = pd.Timestamp("2025-07-01")
    val_end = pd.Timestamp("2025-08-01")
    dt_col = 'transdatetime_parsed' if 'transdatetime_parsed' in df.columns else DATETIME_COL
    train_df = df[df[dt_col] < train_end]
    val_df = df[(df[dt_col] >= train_end) & (df[dt_col] < val_end)]
    test_df = df[df[dt_col] >= val_end]
    return train_df, val_df, test_df


def split_for_training(df: pd.DataFrame):
    train_df, val_df, test_df = temporal_split(df)
    tgt = TARGET_COL if TARGET_COL in df.columns else ('target_num' if 'target_num' in df.columns else TARGET_COL)
    X_train = train_df.drop(columns=[tgt])
    y_train = train_df[tgt]
    X_val = val_df.drop(columns=[tgt])
    y_val = val_df[tgt]
    X_test = test_df.drop(columns=[tgt])
    y_test = test_df[tgt]
    return X_train, y_train, X_val, y_val, X_test, y_test