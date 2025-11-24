import pandas as pd
from .config import DATA_PATH, DATE_COL, DATETIME_COL, TARGET_COL


def _detect_binary_target(df: pd.DataFrame) -> str:
    candidates = []
    for c in df.columns:
        name = str(c)
        if any(k in name for k in ["target", "fraud", "label", "is_fraud", "fraud_flag"]):
            candidates.append(c)
    if not candidates:
        for c in df.columns:
            vals = pd.to_numeric(df[c], errors="coerce")
            uniq = set(pd.Series(vals).dropna().unique().tolist())
            if len(uniq) <= 3 and uniq.issubset({0, 1}):
                candidates.append(c)
    if not candidates:
        return None
    pref = sorted(candidates, key=lambda x: ("target" not in str(x).lower(), "fraud" not in str(x).lower(), str(x)))
    return pref[0]


def normalize_transactions_df(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df.columns = [str(c).strip() for c in df.columns]
    rename_map = {
        "Уникальный идентификатор клиента": "cst_dim_id",
        "Дата совершенной транзакции": "transdate",
        "Дата и время совершенной транзакции": "transdatetime",
        "Сумма совершенного перевода": "amount",
        "Уникальный идентификатор транзакции": "docno",
        "Зашифрованный идентификатор получателя/destination транзакции": "direction",
    }
    for k, v in rename_map.items():
        if k in df.columns:
            df = df.rename(columns={k: v})
    possible_target_names = [
        "target",
        "Размеченные транзакции(переводы), где 1 - мошенническая операция , 0 - чистая",
        "Размеченные транзакции(переводы), где 1 - мошенническая операция, 0 - чистая",
        "Размеченные транзакции",
    ]
    for name in possible_target_names:
        if name in df.columns:
            df = df.rename(columns={name: TARGET_COL})
            break
    if TARGET_COL in df.columns:
        df = df[df[TARGET_COL] != TARGET_COL]
    if "cst_dim_id" in df.columns:
        df = df[df["cst_dim_id"] != "cst_dim_id"]
    if "amount" in df.columns:
        df["amount"] = pd.to_numeric(df["amount"], errors="coerce")
    if DATE_COL in df.columns:
        df[DATE_COL] = pd.to_datetime(df[DATE_COL].astype(str).str.strip("'"), errors="coerce")
    if DATETIME_COL in df.columns:
        df[DATETIME_COL] = pd.to_datetime(df[DATETIME_COL].astype(str).str.strip("'"), errors="coerce")
    tgt_col = TARGET_COL if TARGET_COL in df.columns else _detect_binary_target(df)
    if tgt_col is None:
        raise KeyError("target column not found. Please ensure dataset has a binary target (0/1).")
    df[TARGET_COL] = pd.to_numeric(df[tgt_col], errors="coerce").astype(float)
    df[TARGET_COL] = df[TARGET_COL].fillna(0).astype(int)
    if "amount" not in df.columns:
        alt_amount = None
        for c in df.columns:
            n = str(c)
            if any(k in n.lower() for k in ["amount", "sum", "сум"]):
                alt_amount = c
                break
        if alt_amount is None:
            raise KeyError("amount column not found. Please ensure dataset has 'amount'.")
        df["amount"] = pd.to_numeric(df[alt_amount], errors="coerce")
    df = df.dropna(subset=[TARGET_COL, "amount"])
    if "transdatetime_parsed" not in df.columns and DATETIME_COL in df.columns:
        df["transdatetime_parsed"] = df[DATETIME_COL]
    if "amount_num" not in df.columns and "amount" in df.columns:
        df["amount_num"] = df["amount"]
    if "target_num" not in df.columns and TARGET_COL in df.columns:
        df["target_num"] = df[TARGET_COL]
    return df


def load_transactions(path: str = DATA_PATH) -> pd.DataFrame:
    try:
        df = pd.read_csv(path, encoding="cp1251", sep=";")
    except Exception:
        try:
            df = pd.read_csv(path, encoding="cp1251")
        except Exception:
            df = pd.read_csv(path)
    return normalize_transactions_df(df)