# Shastrarth (शास्त्रार्थ) 🎙️

Shastrarth is an intelligent discussion, debate, and learning platform designed to promote logic-driven dialogue, fact-checking, and AI-assisted argument construction. Operating with a professional, scenic obsidian-forest aesthetic, Shastrarth allows users to engage in debates, practice against AI sparring partners, receive structured referee card reviews, organize custom debate playlists, and invite others via notification and email systems.

---

## 🗺️ System Architecture

Shastrarth is built using a highly modular, decoupled architecture mapping a React + Vite frontend to a layered Python FastAPI backend. Below is a high-level flowchart of the data flow and system interfaces:

```mermaid
graph TD
    subgraph Client ["Frontend (React + Vite)"]
        UI["UI Pages / Components"]
        Ctx["Context / Services (API, Auth)"]
    end

    subgraph Proxy ["Web Server & Proxy"]
        Nginx["Nginx Reverse Proxy (Port 80)"]
    end

    subgraph Server ["Backend API (FastAPI)"]
        Routes["API Routes (Auth, Debates, Notifications, AI)"]
        Services["Services Layer (AI, JWT Auth, Socket)"]
        Models["Database Models (SQLAlchemy ORM)"]
    end

    subgraph Data ["Data & AI Services"]
        DB[(SQLite Database)]
        OpenAI["OpenAI API (GPT Models)"]
    end

    UI --> Ctx
    Ctx -->|Port 80 / HTTP| Nginx
    Nginx -->|Proxy Pass| Routes
    Routes --> Services
    Services --> Models
    Models -->|Queries/Updates| DB
    Services -->|Argument Generation / Evaluation| OpenAI
```

---

## ✨ Key Features

### 1. Layered Modular Architecture
The codebase strictly separates responsibilities:
- **Backend**: Models (SQLAlchemy DB schemas), Routes (router endpoints), Schemas (Pydantic request/response validations), and Services (business logic, OpenAI wrappers).
- **Frontend**: Common UI widgets, feature-scoped components (debate, home, profile), state contexts (auth, playlists), and routing.

### 2. Live Audience Polling & SVG Stance Bar
- Interactive stance poll widget in the debate room sidebar allows users to vote for **Support (Pro)**, **Oppose (Con)**, or **Undecided**.
- Renders an animated custom SVG bar at the top of the room displaying the vote ratio dynamically with ease transitions.

### 3. AI Sparring Partner (Practice Mode)
- Toggle switch activates live sparring with **Socrates-Bot (AI)**.
- Posting an argument triggers the bot to counter in the opposite stance, featuring a realistic typing loader.

```mermaid
sequenceDiagram
    autonumber
    actor User as Debater (User)
    participant Room as DebateRoom (Frontend)
    participant Backend as FastAPI Server
    participant OpenAI as OpenAI API (GPT)

    User->>Room: Select Stance (Pro/Con) & Input Argument
    User->>Room: Click Send (AI Sparring Enabled)
    Room->>Room: Append User Argument to Dialogue Stream
    Room->>Room: Append "Socrates-Bot (AI)" Typing Skeleton
    Room->>Backend: POST /ai/generate { topic, stance: Opposite }
    Backend->>OpenAI: Request Argument in Opposite Stance
    OpenAI-->>Backend: Return Generated Text
    Backend-->>Room: Return { argument }
    Room->>Room: Wait 1s (Simulated Thinking Delay)
    Room->>Room: Replace Typing Skeleton with Bot Argument
```

### 4. AI Referee & Custom SVG Charts
- The AI Referee evaluates arguments on *Logic*, *Evidence*, *Clarity*, and *Persuasiveness*.
- Visualizes results in a comparative scorecard containing hand-coded SVG **Radar (Spider) Charts** and **Donut charts** (no external charting packages required).

### 5. Playlists & Activity Dashboard
- YouTube-like Watch Later playlist and custom playlist creator.
- Full drag-drop or click-to-toggle bookmarking capabilities on debate topic cards.

### 6. Notifications & Simulated Email Reminders
- Invite modal lets you select registered users or invite external email addresses.
- If the invite email matches a registered user, they receive a real-time notification bell alert in their navbar (checked via 12-second long-polling).
- Simulated outgoing emails print to FastAPI console logs inside a high-visibility ASCII envelope.

```mermaid
flowchart TD
    Start["User clicks 'Invite & Remind' in Debate Room"] --> Input{"Choose Invite Method"}
    
    Input -->|Registered User| SelectUser["Pick from User List"]
    SelectUser --> PostInvite["POST /debates/{debate_id}/invite"]
    
    Input -->|External Email| EnterEmail["Enter Email + Custom Message"]
    EnterEmail --> PostInvite
    
    PostInvite --> CheckUser{"Is email registered?"}
    
    CheckUser -->|Yes| CreateNotif["Create Notification in SQLite DB"]
    CreateNotif --> SendMockEmail["Simulate Outgoing Email (FastAPI Logs)"]
    
    CheckUser -->|No| SendMockEmail
    
    SendMockEmail --> Success["Show Success Alert in UI"]
    
    subgraph Receivers ["Notification Delivery"]
        DBNotif["SQLite DB Notification"] -->|Navbar Polling every 12s| NavbarBell["Navbar Bell Glows & Dropdown updates"]
        NavbarBell -->|User clicks Notification| Redirect["Mark as Read & Redirect to Debate Room"]
    end
```

---

## ⚙️ Environment Variables & Configuration

Set the following variables in a `.env` file at the backend directory root:

```ini
# Core Configuration
SECRET_KEY=shastrarth_secret_key
ALGORITHM=HS256

# OpenAI Integration (Required for active AI Referee / AI Sparring)
OPENAI_API_KEY=your-openai-api-key-here

# SMTP Email Settings (Optional, falls back to console simulations)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

---

## 🚀 Local Development Setup

### 1. Auto-Setup Workspace
Run the automated workspace setup script to set up virtual environments, install Python packages, and fetch Node modules:
```bash
./scripts/setup.sh
```

### 2. Start the Backend API
Navigate to the `backend` directory, activate the virtual environment, and run uvicorn:
```bash
cd backend
# Windows PowerShell
.venv\Scripts\Activate.ps1
# Linux/macOS
source .venv/bin/activate

uvicorn app.main:app --reload --port 8000
```
FastAPI Swagger documentation will be active at `http://127.0.0.1:8000/docs`.

### 3. Start the Frontend Server
Navigate to the `frontend` directory and boot up the Vite server:
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🔬 Testing and Verification

### Run Backend Tests
Run the pytest test suite to check auth, debate rooms, notifications, and user profiles:
```bash
# From workspace root
.venv/Scripts/python -m pytest backend/tests
```

### Run Frontend Production Build
To verify frontend TypeScript/JS and stylesheet compile correctness:
```bash
npm run build --prefix frontend
```

---

## 🐳 Docker Deployment

To spin up the entire production-proxy architecture containing the React app client, Nginx reverse proxy, and FastAPI backend:
```bash
docker-compose -f docker/docker-compose.yml up --build
```
Nginx will expose the gateway on port `80`.
