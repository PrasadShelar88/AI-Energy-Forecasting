# AI-Powered Energy Consumption Forecasting Backend

This is a ready-to-run FastAPI backend for an AI-powered energy consumption forecasting project.

## Features
- Load and clean energy time-series data
- Create time-based and lag features
- Train an MLPRegressor model
- Save model and metadata
- Single prediction endpoint
- Multi-step forecast endpoint
- Swagger docs support

## Project Structure

```text
AI-Energy-Forecasting-Backend/
├── app/
│   ├── main.py
│   ├── config.py
│   ├── schemas.py
│   ├── utils.py
│   ├── services/
│   └── routes/
├── data/
├── models/
├── outputs/
├── requirements.txt
└── .gitignore
```

## Setup

### 1. Create virtual environment
```bash
python -m venv venv
```

### 2. Activate environment
#### Windows
```bash
venv\Scripts\activate
```

#### Mac/Linux
```bash
source venv/bin/activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Run backend
```bash
uvicorn app.main:app --reload
```

### 5. Open Swagger UI
```text
http://127.0.0.1:8000/docs
```

## API Endpoints
- `GET /`
- `GET /health`
- `POST /model/train`
- `GET /model/info`
- `POST /predict/single`
- `POST /predict/forecast`

## Dataset Format
Place your CSV inside `data/energy.csv`

Example:
```csv
Datetime,Energy
2025-01-01 00:00:00,120.5
2025-01-01 01:00:00,118.2
2025-01-01 02:00:00,115.7
```
