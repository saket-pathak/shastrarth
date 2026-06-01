# Shastrarth (शास्त्रार्थ)

Shastrarth is an intelligent discussion, debate, and learning platform designed to promote logic-driven dialogue, fact-checking, and AI-assisted argument construction. 

This repository is organized using a highly modular, clean, and industry-standard layout.

## 📂 Project Architecture

```
shastrarth/
├── backend/
│   ├── app/
│   │   ├── models/        # SQLAlchemy database models
│   │   ├── routes/        # API routing endpoints
│   │   ├── schemas/       # Pydantic schemas (validation/parsing)
│   │   ├── services/      # Business logic (AI debater, auth, etc.)
│   │   ├── utils/         # Helpers, DB configuration, dependencies
│   │   ├── config.py      # App configurations
│   │   └── main.py        # FastAPI entrypoint
│   ├── tests/             # Pytest unit tests
│   ├── Dockerfile
│   └── requirements.txt   # Python package dependencies
├── frontend/
│   ├── public/            # Static assets
│   ├── src/
│   │   ├── components/    # Reusable UI components grouped by feature
│   │   ├── context/       # React Context Providers (Auth, Debates)
│   │   ├── hooks/         # Custom React hooks (useAuth, useSocket)
│   │   ├── pages/         # View templates / entrypages
│   │   ├── services/      # API wrappers and socket controllers
│   │   ├── store/         # State slice selectors
│   │   ├── styles/        # Global layout styling and Tailwind config
│   │   ├── App.jsx        # Routing assembly layout
│   │   ├── main.jsx       # DOM mount point
│   │   └── router.jsx     # Navigation map
│   ├── Dockerfile
│   ├── package.json       # Node package dependencies
│   └── vite.config.js     # Vite builder setup
├── docker/
│   └── docker-compose.yml # Container orchestrator
├── nginx/
│   └── nginx.conf         # Reverse proxy configurations
├── scripts/
│   └── setup.sh           # Local environment workspace setup script
└── README.md
```

## 🚀 Quick Start

### 1. Auto-Setup Workspace
Run the automated workspace setup script to set up virtual environments, install Python packages, and fetch Node modules:
```bash
./scripts/setup.sh
```

### 2. Start the Backend API
Navigate to the `backend` directory, activate the virtual environment, and run uvicorn:
```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```
Swagger UI will be active at `http://127.0.0.1:8000/docs`.

### 3. Start the Frontend Dev Server
Navigate to the `frontend` directory and boot up the Vite server:
```bash
cd frontend
npm run dev
```
Open `http://localhost:3000` in your browser.

## 🛠️ Tech Stack
* **Frontend**: React (Vite), Lucide Icons, Custom Glassmorphism design system.
* **Backend**: FastAPI, SQLite database, SQLAlchemy ORM, python-jose (JWT).
* **AI Agent**: OpenAI GPT models for argument generation and debate evaluation.
* **Containers**: Docker-compose, Nginx.
