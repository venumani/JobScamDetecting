# JobShield — JobScam Detector Frontend

A responsive React + Vite interface for the JobScam Detector backend.

## Features
- Dashboard with job and report summaries
- Browse and search job listings
- View rule-based risk analysis
- Register and sign in with JWT
- Submit and browse community reports
- Responsive desktop/mobile layout

## Setup
```bash
npm install
```

Copy `.env.example` to `.env` and set your Django API URL:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:
```bash
npm run dev
```
Open `http://localhost:5173`.

Create a production build:
```bash
npm run build
```

## Expected backend endpoints
- `GET /api/jobs/`
- `POST /api/jobs/` (optional job submission form)
- `GET /api/jobs/:id/analyze/`
- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/auth/refresh/`
- `GET /api/reports/`
- `POST /api/reports/`

Protected endpoints use `Authorization: Bearer <access-token>`.

## Important
The interface expects the API response fields created in the project tutorial. The dashboard counts are calculated from the jobs and reports returned by the API. A rule-based score is a warning signal, not proof that a job is fraudulent.

For local development, make sure Django CORS allows `http://localhost:5173`.
