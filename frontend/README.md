# AI Energy Forecasting Frontend

A ready-made React + Vite dashboard for the AI-Powered Energy Consumption Forecasting backend.

## Features
- Health check and model status
- Train model from the UI
- Single prediction form
- Multi-step forecast form
- Forecast visualization
- Clean modern dashboard design

## Project Structure

```text
AI-Energy-Forecasting-Frontend/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── api.js
    ├── styles.css
    └── components/
        ├── MiniBarChart.jsx
        ├── SectionCard.jsx
        └── StatCard.jsx
```

## Run the frontend

```bash
npm install
npm run dev
```

Open:
```text
http://localhost:5173
```

## Backend requirement

Make sure your FastAPI backend is running at:
```text
http://127.0.0.1:8000
```

Swagger docs:
```text
http://127.0.0.1:8000/docs
```

## Notes
- API base URL is already set in `src/api.js`
- If your backend runs on another host or port, update `API_BASE`
