import pandas as pd
import numpy as np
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
    print("Generating synthetic historical PM2.5 data for demonstration...")
    time_index = pd.date_range("2023-01-01", "2023-12-31 23:00:00", freq="h")
    noise = np.random.normal(0, 5, len(time_index))
    daily_seasonality = np.sin(np.arange(len(time_index)) * (2 * np.pi / 24)) * 20
    mock_pm25 = 40 + daily_seasonality + noise
    
    df = pd.DataFrame({'pm25': mock_pm25}, index=time_index)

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
