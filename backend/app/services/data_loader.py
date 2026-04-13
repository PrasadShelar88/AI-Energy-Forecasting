from pathlib import Path
import pandas as pd

from app.config import DATETIME_COLUMN_CANDIDATES, TARGET_COLUMN_CANDIDATES


def detect_datetime_column(df: pd.DataFrame) -> str:
    for col in DATETIME_COLUMN_CANDIDATES:
        if col in df.columns:
            return col
    raise ValueError(
        f"No datetime column found. Expected one of: {DATETIME_COLUMN_CANDIDATES}"
    )


def detect_target_column(df: pd.DataFrame) -> str:
    for col in TARGET_COLUMN_CANDIDATES:
        if col in df.columns:
            return col
    numeric_cols = df.select_dtypes(include=["number"]).columns.tolist()
    if numeric_cols:
        return numeric_cols[0]
    raise ValueError(
        f"No target column found. Expected one of: {TARGET_COLUMN_CANDIDATES}"
    )


def load_energy_data(file_path: Path) -> pd.DataFrame:
    if not file_path.exists():
        raise FileNotFoundError(f"Dataset not found at: {file_path}")

    df = pd.read_csv(file_path)
    if df.empty:
        raise ValueError("Dataset is empty.")

    dt_col = detect_datetime_column(df)
    target_col = detect_target_column(df)

    df[dt_col] = pd.to_datetime(df[dt_col], errors="coerce")
    df = df.dropna(subset=[dt_col]).copy()

    df = df.rename(columns={dt_col: "Datetime", target_col: "Energy"})
    df = df[["Datetime", "Energy"]].copy()

    df["Energy"] = pd.to_numeric(df["Energy"], errors="coerce")
    df = df.dropna(subset=["Energy"]).copy()

    df = df.sort_values("Datetime").reset_index(drop=True)
    return df
