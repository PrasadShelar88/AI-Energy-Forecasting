import pandas as pd


FEATURE_COLUMNS = [
    "hour",
    "day",
    "month",
    "is_weekend",
    "lag_1",
    "lag_24",
    "rolling_mean_24",
]


def create_features(data: pd.DataFrame) -> pd.DataFrame:
    df = data.copy()

    df["hour"] = df["Datetime"].dt.hour
    df["day"] = df["Datetime"].dt.dayofweek
    df["month"] = df["Datetime"].dt.month
    df["is_weekend"] = df["day"].isin([5, 6]).astype(int)

    df["lag_1"] = df["Energy"].shift(1)
    df["lag_24"] = df["Energy"].shift(24)
    df["rolling_mean_24"] = df["Energy"].rolling(window=24, min_periods=1).mean().shift(1)

    df = df.dropna().reset_index(drop=True)
    return df
