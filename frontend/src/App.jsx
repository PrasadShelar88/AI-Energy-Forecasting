import { useEffect, useMemo, useState } from "react";
import { getHealth, getModelInfo, trainModel, predictSingle, forecastFuture } from "./api";
import StatCard from "./components/StatCard";
import SectionCard from "./components/SectionCard";
import MiniBarChart from "./components/MiniBarChart";

const initialSingleForm = {
  hour: 14,
  day: 2,
  month: 4,
  is_weekend: 0,
  lag_1: 121.5,
  lag_24: 118.4,
  rolling_mean_24: 119.8
};

const initialForecastForm = {
  steps: 24,
  start_hour: 0,
  start_day: 1,
  month: 4,
  base_load: 120
};

export default function App() {
  const [health, setHealth] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [singleForm, setSingleForm] = useState(initialSingleForm);
  const [forecastForm, setForecastForm] = useState(initialForecastForm);

  const [trainingState, setTrainingState] = useState({ loading: false, message: "" });
  const [singleState, setSingleState] = useState({ loading: false, result: null, error: "" });
  const [forecastState, setForecastState] = useState({ loading: false, result: null, error: "" });
  const [generalError, setGeneralError] = useState("");

  async function loadOverview() {
    try {
      setGeneralError("");
      const [healthData, infoData] = await Promise.all([getHealth(), getModelInfo()]);
      setHealth(healthData);
      setModelInfo(infoData);
    } catch (error) {
      setGeneralError(error.message || "Failed to load backend status");
    }
  }

  useEffect(() => {
    loadOverview();
  }, []);

  async function handleTrain() {
    try {
      setTrainingState({ loading: true, message: "" });
      const result = await trainModel();
      setTrainingState({
        loading: false,
        message: `Training completed. RMSE: ${result.metrics.rmse}, R²: ${result.metrics.r2}`
      });
      await loadOverview();
    } catch (error) {
      setTrainingState({ loading: false, message: `Training failed: ${error.message}` });
    }
  }

  async function handleSinglePredict(e) {
    e.preventDefault();
    try {
      setSingleState({ loading: true, result: null, error: "" });
      const payload = {
        hour: Number(singleForm.hour),
        day: Number(singleForm.day),
        month: Number(singleForm.month),
        is_weekend: Number(singleForm.is_weekend),
        lag_1: Number(singleForm.lag_1),
        lag_24: Number(singleForm.lag_24),
        rolling_mean_24: Number(singleForm.rolling_mean_24)
      };
      const result = await predictSingle(payload);
      setSingleState({ loading: false, result, error: "" });
    } catch (error) {
      setSingleState({ loading: false, result: null, error: error.message || "Prediction failed" });
    }
  }

  async function handleForecast(e) {
    e.preventDefault();
    try {
      setForecastState({ loading: true, result: null, error: "" });
      const payload = {
        steps: Number(forecastForm.steps),
        start_hour: Number(forecastForm.start_hour),
        start_day: Number(forecastForm.start_day),
        month: Number(forecastForm.month),
        base_load: Number(forecastForm.base_load)
      };
      const result = await forecastFuture(payload);
      setForecastState({ loading: false, result, error: "" });
    } catch (error) {
      setForecastState({ loading: false, result: null, error: error.message || "Forecast failed" });
    }
  }

  const headlineMetrics = useMemo(() => {
    return {
      apiStatus: health?.status || "unknown",
      modelLoaded: modelInfo?.model_loaded ? "Yes" : "No",
      modelOnDisk: modelInfo?.model_exists_on_disk ? "Yes" : "No",
      modelType: modelInfo?.model_type || "Not trained"
    };
  }, [health, modelInfo]);

  return (
    <div className="app-shell">
      <div className="ambient ambient-1" />
      <div className="ambient ambient-2" />

      <header className="hero">
        <div className="hero-copy">
          <div className="eyebrow">Student Project • AI + Sustainability</div>
          <h1>AI-Powered Energy Consumption Forecasting</h1>
          <p>
            Professional dashboard for training an energy forecasting model, testing single
            predictions, and generating short-term demand forecasts from your FastAPI backend.
          </p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={loadOverview}>Refresh Dashboard</button>
            <a className="ghost-btn" href="http://127.0.0.1:8000/docs" target="_blank" rel="noreferrer">
              Open Swagger Docs
            </a>
          </div>
        </div>

        <div className="hero-panel card">
          <div className="orbital-ring" />
          <div className="hero-panel-title">System Snapshot</div>
          <div className="hero-grid">
            <StatCard title="API Status" value={headlineMetrics.apiStatus} subtitle="Backend connectivity" accent="green" />
            <StatCard title="Model Loaded" value={headlineMetrics.modelLoaded} subtitle="In active memory" accent="blue" />
            <StatCard title="Saved Model" value={headlineMetrics.modelOnDisk} subtitle="Available on disk" accent="purple" />
            <StatCard title="Model Type" value={headlineMetrics.modelType} subtitle="Current forecasting model" accent="orange" />
          </div>
        </div>
      </header>

      {generalError ? <div className="alert error">{generalError}</div> : null}

      <main className="main-grid">
        <SectionCard
          title="Health & Model Overview"
          action={<button className="secondary-btn" onClick={loadOverview}>Refresh</button>}
        >
          <div className="overview-grid">
            <div className="info-box">
              <span className="info-label">Health Message</span>
              <strong>{health?.message || "Not loaded yet"}</strong>
            </div>
            <div className="info-box">
              <span className="info-label">Feature Columns</span>
              <strong>{modelInfo?.feature_columns?.length ? modelInfo.feature_columns.join(", ") : "No model info yet"}</strong>
            </div>
            <div className="info-box">
              <span className="info-label">Metrics</span>
              <strong>
                {modelInfo?.metrics && Object.keys(modelInfo.metrics).length
                  ? `MAE: ${modelInfo.metrics.mae}, RMSE: ${modelInfo.metrics.rmse}, R²: ${modelInfo.metrics.r2}`
                  : "Train model to view metrics"}
              </strong>
            </div>
            <div className="info-box">
              <span className="info-label">Trained At</span>
              <strong>{modelInfo?.trained_at || "Not available"}</strong>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Train Forecasting Model"
          action={
            <button className="primary-btn" onClick={handleTrain} disabled={trainingState.loading}>
              {trainingState.loading ? "Training..." : "Start Training"}
            </button>
          }
        >
          <div className="split-layout">
            <div className="text-stack">
              <p>
                Run the backend training pipeline directly from the dashboard. This loads your energy
                dataset, preprocesses it, engineers time-based features, trains an MLP regressor,
                and saves metrics and model artifacts.
              </p>
              <ul className="feature-list">
                <li>Dataset loading and cleaning</li>
                <li>Hourly resampling and missing value handling</li>
                <li>Lag features and rolling average features</li>
                <li>Model persistence and evaluation export</li>
              </ul>
            </div>
            <div className="status-panel">
              <div className="status-chip">Backend Trigger</div>
              <div className="status-note">
                {trainingState.message || "Ready to train the model using data/energy.csv"}
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Single Energy Prediction">
          <form className="form-grid" onSubmit={handleSinglePredict}>
            <label>
              Hour
              <input type="number" value={singleForm.hour} onChange={(e) => setSingleForm({ ...singleForm, hour: e.target.value })} min="0" max="23" />
            </label>
            <label>
              Day
              <input type="number" value={singleForm.day} onChange={(e) => setSingleForm({ ...singleForm, day: e.target.value })} min="0" max="6" />
            </label>
            <label>
              Month
              <input type="number" value={singleForm.month} onChange={(e) => setSingleForm({ ...singleForm, month: e.target.value })} min="1" max="12" />
            </label>
            <label>
              Is Weekend
              <select value={singleForm.is_weekend} onChange={(e) => setSingleForm({ ...singleForm, is_weekend: e.target.value })}>
                <option value={0}>0</option>
                <option value={1}>1</option>
              </select>
            </label>
            <label>
              Lag 1
              <input type="number" step="0.1" value={singleForm.lag_1} onChange={(e) => setSingleForm({ ...singleForm, lag_1: e.target.value })} />
            </label>
            <label>
              Lag 24
              <input type="number" step="0.1" value={singleForm.lag_24} onChange={(e) => setSingleForm({ ...singleForm, lag_24: e.target.value })} />
            </label>
            <label className="full-span">
              Rolling Mean 24
              <input type="number" step="0.1" value={singleForm.rolling_mean_24} onChange={(e) => setSingleForm({ ...singleForm, rolling_mean_24: e.target.value })} />
            </label>

            <div className="form-actions full-span">
              <button className="primary-btn" type="submit" disabled={singleState.loading}>
                {singleState.loading ? "Predicting..." : "Run Prediction"}
              </button>
            </div>
          </form>

          {singleState.error ? <div className="alert error">{singleState.error}</div> : null}

          {singleState.result ? (
            <div className="result-panel">
              <div className="result-number">{singleState.result.predicted_energy}</div>
              <div className="result-caption">Predicted energy consumption</div>
              <pre className="json-box">{JSON.stringify(singleState.result.input_features, null, 2)}</pre>
            </div>
          ) : null}
        </SectionCard>

        <SectionCard title="Multi-Step Forecast">
          <div className="forecast-layout">
            <form className="form-grid compact" onSubmit={handleForecast}>
              <label>
                Steps
                <input type="number" value={forecastForm.steps} onChange={(e) => setForecastForm({ ...forecastForm, steps: e.target.value })} min="1" max="168" />
              </label>
              <label>
                Start Hour
                <input type="number" value={forecastForm.start_hour} onChange={(e) => setForecastForm({ ...forecastForm, start_hour: e.target.value })} min="0" max="23" />
              </label>
              <label>
                Start Day
                <input type="number" value={forecastForm.start_day} onChange={(e) => setForecastForm({ ...forecastForm, start_day: e.target.value })} min="0" max="6" />
              </label>
              <label>
                Month
                <input type="number" value={forecastForm.month} onChange={(e) => setForecastForm({ ...forecastForm, month: e.target.value })} min="1" max="12" />
              </label>
              <label className="full-span">
                Base Load
                <input type="number" step="0.1" value={forecastForm.base_load} onChange={(e) => setForecastForm({ ...forecastForm, base_load: e.target.value })} />
              </label>
              <div className="form-actions full-span">
                <button className="primary-btn" type="submit" disabled={forecastState.loading}>
                  {forecastState.loading ? "Forecasting..." : "Generate Forecast"}
                </button>
              </div>
            </form>

            <div className="forecast-visual card inset-card">
              {forecastState.error ? <div className="alert error">{forecastState.error}</div> : null}

              {!forecastState.result ? (
                <div className="empty-state">
                  Generate a forecast to visualize future energy demand.
                </div>
              ) : (
                <>
                  <div className="forecast-summary">
                    <div>
                      <span className="info-label">Saved CSV</span>
                      <strong>{forecastState.result.saved_csv}</strong>
                    </div>
                    <div>
                      <span className="info-label">Points</span>
                      <strong>{forecastState.result.steps}</strong>
                    </div>
                  </div>
                  <MiniBarChart data={forecastState.result.forecast.slice(0, 24)} />
                </>
              )}
            </div>
          </div>

          {forecastState.result ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Step</th>
                    <th>Hour</th>
                    <th>Day</th>
                    <th>Predicted Energy</th>
                  </tr>
                </thead>
                <tbody>
                  {forecastState.result.forecast.slice(0, 20).map((item) => (
                    <tr key={item.step}>
                      <td>{item.step}</td>
                      <td>{item.hour}</td>
                      <td>{item.day}</td>
                      <td>{item.predicted_energy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </SectionCard>

        <SectionCard title="Project Highlights">
          <div className="highlights-grid">
            <div className="highlight-box">
              <h3>Industry-Style Workflow</h3>
              <p>Data ingestion, preprocessing, feature creation, model training, and forecasting in one flow.</p>
            </div>
            <div className="highlight-box">
              <h3>Placement-Ready Demo</h3>
              <p>Use the dashboard to show model training, predictions, outputs, and API integration in your viva.</p>
            </div>
            <div className="highlight-box">
              <h3>FastAPI Connected</h3>
              <p>The UI is wired directly to the backend endpoints you generated, so the project feels complete.</p>
            </div>
          </div>
        </SectionCard>
      </main>
    </div>
  );
}
