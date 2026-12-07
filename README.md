# JobScam Detector

A full-stack web app that helps job seekers spot fake job offers. It analyzes job listings with a transparent, rule-based fraud detector and lets the community report scams.

- **Backend:** Django, Django REST Framework, JWT authentication, PostgreSQL
- **Frontend:** React + Vite
- **Hosting:** Render (Web Service for the API, Static Site for the frontend)

## Live demo

- **Frontend (app):** https://jobscamdetecting-1.onrender.com/
- **Backend API (jobs list):** https://jobscamdetector-2.onrender.com/api/jobs/

The backend runs on Render's free plan and sleeps when idle, so the first request can take up to a minute.

## Features

- Browse and search job listings
- Rule-based scam analysis with a risk score and the reasons behind it
- Register and log in with JWT (access and refresh tokens)
- Submit and browse community scam reports
- Dashboard with job and report summaries
- Responsive layout for desktop and mobile

## How the scam detection works

The detector in `backend/job_listings/rules_engine.py` scores each listing against simple, explainable rules, for example:

- Requests for payment, such as registration fee, training fee or security deposit
- Unrealistic promises, such as "guaranteed job" or "no interview required"
- Recruiters using free email providers (Gmail, Yahoo, Outlook, Hotmail)
- Unrealistic salary claims

Every point added to the score comes with a plain-language reason shown to the user.

## Project structure

```
JobScamDetector/
├── backend/                     Django API
│   ├── config/                  settings, urls, wsgi
│   ├── job_listings/            jobs model, API, rules engine
│   ├── reports/                 scam reports
│   ├── user_accounts/           registration and auth endpoints
│   ├── build.sh                 Render build script
│   └── requirements.txt
└── jobscam-detector-frontend/   React + Vite app
```

## API endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/jobs/` | List jobs | No |
| POST | `/api/jobs/` | Create a job | Yes |
| GET | `/api/jobs/:id/analyze/` | Scam analysis for a job | No |
| GET / POST | `/api/reports/` | List or submit reports | Yes |
| POST | `/api/auth/register/` | Create an account | No |
| POST | `/api/auth/login/` | Get access and refresh tokens | No |
| POST | `/api/auth/refresh/` | Refresh the access token | No |

## Run locally

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

The API runs at `http://127.0.0.1:8000`. Without `DATABASE_URL` it uses a local SQLite database. Set `DEBUG=True` for local development.

### Frontend

```bash
cd jobscam-detector-frontend
npm install
cp .env.example .env            # Windows: copy .env.example .env
npm run dev
```

The app runs at `http://localhost:5173`.

## Deploy on Render

### Backend (Web Service)

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Language | Python 3 |
| Build Command | `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate` |
| Start Command | `gunicorn config.wsgi:application` |

Environment variables:

| Key | Value |
|---|---|
| `SECRET_KEY` | A long random string |
| `DATABASE_URL` | Internal URL of your Render PostgreSQL database |
| `DEBUG` | `False` |
| `PYTHON_VERSION` | `3.12.3` |
| `CORS_ALLOWED_ORIGINS` | Your frontend URL, e.g. `https://your-frontend.onrender.com` |
| `CSRF_TRUSTED_ORIGINS` | Your frontend URL |

The URLs must not have a trailing slash or a path such as `/login`.

### Frontend (Static Site)

| Setting | Value |
|---|---|
| Root Directory | `jobscam-detector-frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |
| Environment variable | `VITE_API_BASE_URL` = your backend URL, no trailing slash |

Add a rewrite rule with source `/*`, destination `/index.html` and action **Rewrite**, so page refreshes do not return "Not Found".

`VITE_API_BASE_URL` is read at build time, so redeploy the frontend after changing it.

## Notes

- The free Render backend sleeps when idle, so the first request can take up to a minute.
- Never commit `venv/`, `node_modules/`, `db.sqlite3` or `.env` files. The included `.gitignore` covers them.
- Keep `SECRET_KEY` and `DATABASE_URL` private.
