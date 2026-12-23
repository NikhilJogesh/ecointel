# EcoIntel - Environmental Intelligence Dashboard 🌍

Environmental dashboard that combines Open-Meteo weather and air quality data with a Python regression model for hourly PM2.5 forecasts.

[Try the interactive example and watch the walkthrough](https://nikhiljogesh.vercel.app/#ecointel)

![EcoIntel interface running locally](preview.jpg)

EcoIntel is a full-stack, real-time Environmental Intelligence Dashboard designed to track, visualize, and forecast air quality (PM2.5) and weather conditions across multiple major global cities. It leverages live data from the **Open-Meteo API** and incorporates a custom Machine Learning pipeline trained on real-world **Kaggle** datasets to predict future PM2.5 concentrations.

## 🚀 Features

- **Real-Time Data Monitoring**: Live tracking of Air Quality Index (AQI), PM2.5, PM10, Nitrogen Dioxide, Ozone, Temperature, Rainfall, Humidity, and Wind Speed for multiple cities.
- **Machine Learning Forecasting**: Predicts PM2.5 levels for the next 12 hours using a custom Scikit-Learn Linear Regression model trained on historical India Air Quality Data.
- **Interactive Visualizations**: Rich and dynamic charts powered by **Recharts**, including timelines, correlation matrices, and AQI gauges.
- **Smart Alerts System**: Automatically generates warnings and critical alerts for hazardous air quality, extreme temperatures, and heavy rainfall.
- **City Comparison & Analytics**: Side-by-side environmental scorecard and regional comparison metrics.
- **Responsive & Premium Design**: Built using **React, Vite, Tailwind CSS, framer-motion,** and **shadcn/ui** for a dark-themed, glassmorphic, seamless user experience.

## 🛠️ Technology Stack

### Frontend
- **React 18** & **TypeScript**
- **Vite** (Build Tool)
- **Tailwind CSS** (Styling)
- **shadcn/ui** (Components)
- **Recharts** (Data Visualization)
- **Framer Motion** (Animations)
- **React Query** (Data Fetching & State)
- **Lucide React** (Icons)

### Backend (Machine Learning & API)
- **Python 3.13** & **FastAPI**
- **Scikit-Learn** (Linear Regression Model)
- **Pandas & NumPy** (Data Processing)
- **Uvicorn** (ASGI Server)
- **Kagglehub** (Dataset Acquisition)
- **Joblib** (Model Serialization)

## 📂 Project Structure

```
ecointel/
├── src/
│   ├── components/      # Reusable React components (Charts, Dashboard, Stats)
│   ├── lib/             # API client services (Open-Meteo, FastAPI backend)
│   ├── pages/           # Main application pages (Index)
│   ├── hooks/           # Custom React hooks (useEnvironmentData)
│   └── index.css        # Global CSS and Tailwind directives
├── main.py              # FastAPI server serving ML predictions
├── train_model.py       # Python script to download Kaggle data & train the model
├── pm25_pipeline_model.joblib # Trained ML model binary
├── package.json         # Node dependencies
└── vite.config.ts       # Vite configuration
```

## ⚙️ Setup & Installation

Follow these steps to run the project locally on your machine.

### 1. Clone the Repository
```bash
git clone https://github.com/NikhilJogesh/ecointel.git
cd ecointel
```

### 2. Start the Python FastAPI Backend
The backend serves the ML predictions. It requires a virtual environment.

```bash
# Set up virtual environment
python -m venv .venv
source .venv/bin/activate  # On Windows use: .venv\Scripts\activate

# Install Python dependencies
pip install fastapi uvicorn scikit-learn pandas numpy kagglehub

# Run the FastAPI server
python main.py
```
*The backend API will be available at `http://localhost:8000`.*

### 3. Start the React Frontend
Open a new terminal window inside the root directory.

```bash
# Install Node dependencies
npm install

# Start the Vite development server
npm run dev
```
*The web app will be accessible at `http://localhost:8080` (or `8081`).*

## 🧠 Training the Machine Learning Model
If you'd like to retrain the AI prediction model yourself using the Kaggle dataset:

```bash
# Ensure your Python virtual environment is activated
source .venv/bin/activate

# Run the training script
python train_model.py
```
This script will automatically download the `shrutibhargava94/india-air-quality-data` dataset, preprocess it, train a new Linear Regression model utilizing lagged historical data, and save the updated `.joblib` file.

## 🌐 APIs Used
- **Open-Meteo Air Quality API** (Free, no key required)
- **Open-Meteo Weather API** (Free, no key required)

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

## 📄 License
This project is open-source and available under the MIT License.
