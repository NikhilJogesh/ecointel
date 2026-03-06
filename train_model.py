import pandas as pd
import numpy as np
import os
import kagglehub
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error
import joblib

def create_timeseries_dataset(data: pd.Series, n_lags=3, n_future=12):
    df = pd.DataFrame(data)
    columns = []

    for i in range(n_lags, -1, -1):
        if i == 0:
            columns.append(df.shift(0).rename(columns={'pm25': 'pm25_t'}))
        else:
            columns.append(df.shift(i).rename(columns={'pm25': f'pm25_t_minus_{i}'}))

    for i in range(1, n_future + 1):
        columns.append(df.shift(-i).rename(columns={'pm25': f'pm25_t_plus_{i}'}))

    dataset = pd.concat(columns, axis=1)
    dataset.dropna(inplace=True)

    X = dataset.iloc[:, :n_lags + 1]
    y = dataset.iloc[:, n_lags + 1:]

    return X, y

def main():
    print("Downloading historical PM2.5 data from Kaggle...")
    path = kagglehub.dataset_download("shrutibhargava94/india-air-quality-data")
    print("Path to dataset files:", path)

    # Read the downloaded dataset
    csv_file = [f for f in os.listdir(path) if f.endswith('.csv')][0]

    print("Loading raw data and preprocessing...")
    df_raw = pd.read_csv(os.path.join(path, csv_file), encoding='cp1252', low_memory=False)

    # Data Cleaning and Preparation
    df_raw['date'] = pd.to_datetime(df_raw['date'], errors='coerce')
    df_clean = df_raw.dropna(subset=['pm2_5', 'date']).sort_values('date')

    # Calculate daily averages across the country
    df_daily = df_clean.groupby('date')['pm2_5'].mean().reset_index()
    df_daily.set_index('date', inplace=True)

    # Resample the daily data into hourly intervals via linear interpolation to match the time scale of the app
    # (Since the application predicts the next 12 hours specifically)
    df_hourly = df_daily.resample('h').interpolate(method='linear')
    df_hourly = df_hourly.rename(columns={'pm2_5': 'pm25'})

    print("Creating lagged features and future targets...")
    X, y = create_timeseries_dataset(df['pm25'], n_lags=3, n_future=12)

    X = X[['pm25_t', 'pm25_t_minus_1', 'pm25_t_minus_2', 'pm25_t_minus_3']]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)

    print("Training the Linear Regression model...")
    model = LinearRegression()
    model.fit(X_train, y_train)

    print("Evaluating model performance...")
    predictions = model.predict(X_test)

    mae = mean_absolute_error(y_test, predictions)
    rmse = np.sqrt(mean_squared_error(y_test, predictions))

    print(f"Model Evaluation Metrics:")
    print(f"- Overall Mean Absolute Error (MAE): {mae:.2f} µg/m³")
    print(f"- Overall Root Mean Squared Error (RMSE): {rmse:.2f} µg/m³")

    model_filename = "pm25_pipeline_model.joblib"
    joblib.dump(model, model_filename)
    print(f"Model successfully saved to {model_filename}")

if __name__ == "__main__":
    main()
