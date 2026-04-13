import pandas as pd


def preprocess_energy_data(df: pd.DataFrame) -> pd.DataFrame:
    data = df.copy()
    data = data.set_index("Datetime")
    data = data.sort_index()

    data = data.resample("h").mean(numeric_only=True)
    data["Energy"] = data["Energy"].ffill().bfill()

    data = data.reset_index()
    return data
