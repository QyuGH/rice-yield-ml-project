# Rice Yield Estimator — Western Visayas

**Created By:** MARK ANTON CAHUTAY, ROVEL JAN CANESO, JAMES CLARK CAUTIVAR, ANDREW MIGUEL MALAYAS, JOHN LAURENCE ANDICA

**Course & Section:** BSIT-4A

A **web-based rice yield estimator** built for agriculture technicians, and farmers in Western Visayas. Enter 13 farm conditions to receive an estimated yield in tons per hectare, a typical error range, the top 5 contributing factors, and a plain-language summary.

> **Live Demo:** [_Rice Yield Estimator_](https://rice-yield-estimator.vercel.app/)

> **Note:** This project is deployed in render so backend might take around 30-60s for first-time use. Please be patient. Thank you!

> **Educational-Use Notice:** This tool is for educational exploration only. Predictions are based on synthetic course data and must **not** be used for real agricultural, academic, disaster, financial, or medical decisions.

---

## Features

- **13-Input Farm Form:** Covers location, season, crop variety, irrigation, mechanization, weather, soil, and farm experience with **Fertilizer** and **Soil pH** as optional.
- **Instant Yield & Range:** Displays the estimated yield (`tons per hectare`), a typical range, and a comparison against the average training farm.
- **Top 5 Contributing Factors:** Shows which inputs helped or lowered the estimate relative to an average farm.
- **Plain-Language Summary:** Utilized a Groq LLM API to turn the numbers into 2 friendly sentences (with a built-in fallback if Groq is unavailable).
- **About the Model Page:** Shows the algorithm, dataset size, test performance (`R²`, `RMSE`, `MAE`), feature importance, and model limits.

---

## Local Setup & Configuration

> **Important:** `.env` files are **not** included in this repository for security. You must create both `backend/.env` and `frontend/.env` before running the app locally.

### Prerequisites

- **Python 3.14+**
- **Node.js 18+** and **npm**

### 0. Clone the Repository

```powershell
git clone https://github.com/QyuGH/rice-yield-ml-project.git
cd rice_yield_project
```

---

### 1. Backend Setup (`backend/`)

1. Open PowerShell and navigate to `backend/`:

   ```powershell
   cd backend
   ```

2. Create and activate a virtual environment:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

3. Install dependencies:

   ```powershell
   pip install -r requirements.txt
   ```

4. Create `backend/.env` and add:

   ```text
   ALLOWED_ORIGINS=http://localhost:5173
   GROQ_API_KEY=your_groq_api_key_here
   GROQ_MODEL=openai/gpt-oss-120b
   ```

   _(The `GROQ_API` is optional. If left blank, the app still works using its built-in fallback summary.)_

5. Start the backend server:

   ```powershell
   uvicorn main:app --reload --port 8000
   ```

6. Verify it is running by opening `http://localhost:8000/health` (should return `{"status":"ok"}`) or `http://localhost:8000/docs`.

---

### 2. Frontend Setup (`frontend/`)

1. Open a **second** PowerShell terminal and navigate to `frontend/`:

   ```powershell
   cd frontend
   ```

2. Install dependencies:

   ```powershell
   npm install
   ```

3. Create `frontend/.env` and add:

   ```text
   VITE_API_BASE_URL=http://localhost:8000
   ```

4. Start the frontend dev server:

   ```powershell
   npm run dev
   ```

5. Open `http://localhost:5173` in your browser.

---

## Tech Stack

- **Backend:** Python, FastAPI, Uvicorn, Pydantic, scikit-learn, pandas, joblib, python-dotenv, Groq API
- **Frontend:** React (JSX), Vite, Tailwind CSS v4, Phosphor Icons
- **Hosting:** Render (Backend) & Vercel (Frontend)

---

## Project Structure

```text
rice_yield_project/
├── README.md
├── data/                # Raw synthetic dataset (used in notebook only)
├── notebooks/           # Offline EDA, training, evaluation, and export
├── backend/             # FastAPI REST API + saved model artifacts
│   ├── artifacts/       # rice_yield_pipeline.joblib & model_metadata.json
│   ├── controllers/     # HTTP routes (/predict, /model-info)
│   ├── services/        # Validation, prediction, explanation, Groq summary
│   └── models/          # Pydantic schemas & startup artifact loader
├── frontend/            # React + Vite + Tailwind CSS web app
│   └── src/
│       ├── components/  # Form, result card, header, error banner
│       ├── pages/       # EstimatorPage & AboutModelPage
│       ├── hooks/       # useModelInfo & usePrediction
│       ├── services/    # API client & snake_case/camelCase mapping
│       └── styles/      # Tailwind v4 @theme design tokens
└── docs/                # Project documentation & AI-use log
```

---

## API Endpoints

| Method | Endpoint      | Description                                                                                 |
| :----- | :------------ | :------------------------------------------------------------------------------------------ |
| `GET`  | `/health`     | Health check (`{"status": "ok"}`)                                                           |
| `GET`  | `/model-info` | Returns model metadata, test metrics, and feature importance                                |
| `POST` | `/predict`    | Validates 13 inputs and returns yield estimate, range, warnings, top 5 factors, and summary |

---

## Model Summary

- **Algorithm:** Multiple Linear Regression with squared and interaction terms for soil pH and temperature
- **Dataset:** S2 Rice Yield, Western Visayas (synthetic, 1,600 training rows / 400 test rows)
- **Test Performance:** `R² = 0.80` | `RMSE = 0.48` | `MAE = 0.38` tons per hectare
