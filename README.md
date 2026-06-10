# Multi-LLM Gateway Platform

A unified AI API Gateway and chat platform where users can interact with multiple LLM providers (OpenAI, Anthropic, Gemini, DeepSeek, xAI, NVIDIA NIM) through a single, secure backend. It uses LiteLLM as an abstraction layer to manage unified responses, smart routing, fallbacks, JWT-based authentication, and usage analytics.

---

## Architecture Overview

```
                      +-----------------------------+
                      |     React + Vite SPA        |
                      |   (Tailwind CSS v4 + SSE)   |
                      +--------------+--------------+
                                     |
                                     | API Requests & Streaming (SSE)
                                     v
                      +-----------------------------+
                      |   FastAPI Backend Gateway   |
                      |  (JWT Auth, Route Policies) |
                      +--------------+--------------+
                                     |
                                     | Database Sessions
                                     v
                      +-----------------------------+
                      |     SQLite Database         |
                      |   (SQLAlchemy & Alembic)    |
                      +--------------+--------------+
                                     |
                                     | Standardized Payloads
                                     v
                      +-----------------------------+
                      |        LiteLLM Engine       |
                      |  (Unified Model Interface)  |
                      +--------------+--------------+
                                     |
             +-----------------------+-----------------------+
             |                       |                       |
             v                       v                       v
      +--------------+        +--------------+        +--------------+
      |  OpenAI API  |        |  Claude API  |        |  Gemini API  |
      +--------------+        +--------------+        +--------------+
             |                       |                       |
             v                       v                       v
      +--------------+        +--------------+        +--------------+
      | DeepSeek API |        |  xAI / Grok  |        |  NVIDIA NIM  |
      +--------------+        +--------------+        +--------------+
```

### Key Highlights
- **Unified Payloads**: Send standard OpenAI-compatible requests and receive unified responses.
- **Failover / Fallback Routing**: Seamlessly route queries to alternative models if primary providers return rate limits or downtime errors.
- **SSE Streaming**: Token-by-token real-time streaming directly to the browser.
- **Cost & Token Analytics**: Persistent logging of token inputs/outputs and response latencies to track budgets and API health.

---

## Directory Structure

```
multi-llm-gateway/
├── backend/            # FastAPI Backend Code
│   ├── app/            # Source Code
│   │   ├── api/        # REST APIs (Auth, Chat, Settings, Analytics)
│   │   ├── core/       # Configurations, Security, and Database setup
│   │   ├── models/     # SQLAlchemy Database Models
│   │   ├── schemas/    # Pydantic Schemas
│   │   ├── services/   # Business Logic (LiteLLM, Routing)
│   │   └── main.py     # Main Entrypoint
│   ├── tests/          # Tests
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/           # React + Vite Frontend Code
│   ├── src/
│   │   ├── components/ # Reusable UI Components
│   │   ├── context/    # Global State Managers (Auth, Chat)
│   │   ├── features/   # Feature Modules (Chat, Analytics, Settings)
│   │   └── main.jsx
│   ├── index.html
│   ├── Dockerfile
│   └── package.json
├── docker/             # Container orchestration
│   └── docker-compose.yml
└── README.md
```

---

## Setup & Local Installation (Development)

### Prerequisites
- Python 3.10+
- Node.js 18+ (npm 9+)
- Docker & Docker Compose (optional for local deployment)

### 1. Backend Setup
```powershell
cd backend

# Create & activate a virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1   # Windows PowerShell
source venv/bin/activate       # Unix/macOS

# Install dependencies
pip install -r requirements.txt
pip install -r requirements-dev.txt

# Create environment configuration
copy .env.example .env

# Run FastAPI app in development
uvicorn app.main:app --reload
```

### 2. Frontend Setup
```powershell
cd frontend

# Install package dependencies
npm install

# Create environment configuration
copy .env.example .env

# Launch Vite development server
npm run dev
```

---

## Initial Milestones

1. **Phase 0 — Planning & Setup (Active)**: Core folder organization, dependencies configuration, basic FastAPI startup, and Vite/React routing setup.
2. **Phase 1 — Auth & Database Integration**: SQLite schemas for Users, Sessions, Messages, and JWT sign/verify endpoints.
3. **Phase 2 — Core Gateway with LiteLLM**: Connecting LiteLLM, handling single & streaming requests, response normalization.
4. **Phase 3 — Smart Routing & Fallbacks**: Dynamic fallback configuration and failover trigger tests.
5. **Phase 4 — Frontend Chat UI & Analytics**: Dynamic panels for chats, dashboard charts (latency & costs), and provider selector.
6. **Phase 5 — Docker & Production Deployment**: Docker multi-stage builds and docker-compose deployment configuration.

---

## Coding Standards & Conventions

- **Python (PEP 8)**: Formatted with `black`, linted with `ruff`.
- **Javascript/React**: Explicit component files (`.jsx`), functional components with hooks, formatted with Prettier, clean CSS design tokens.
- **Commit Messages**: Semantic Commits (e.g., `feat:`, `fix:`, `chore:`, `docs:`).
