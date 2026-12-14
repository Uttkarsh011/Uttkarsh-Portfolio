# Uttkarsh Portfolio

Personal portfolio platform for **Uttkarsh Bhandari** (**Software Engineer | AI/ML**), built with a dark futuristic neon-lime aesthetic and a decoupled full-stack architecture.

## Project Structure

```text
uttkarsh-portfolio/
├── client/                 # React + Vite frontend (JavaScript, Tailwind CSS)
├── server/                 # Node.js + Express backend API
├── database/
│   └── migrations/         # Database schema migrations (upcoming phases)
├── docs/                   # Architecture & project documentation
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js (v18+ recommended)
- npm

## Independent Development Setup

Frontend and backend are intentionally decoupled and run independently.

### 1. Backend (`server/`)

```powershell
cd server
npm install
Copy-Item .env.example .env
npm run dev
```

- If using Windows Command Prompt (`cmd.exe`), use `copy .env.example .env` instead of `Copy-Item`.
- Runs on `http://localhost:5000` by default (configurable via `PORT` in `server/.env`).
- Health check endpoint: `GET http://localhost:5000/api/health` (`{"success": true, "message": "Server is running"}`)
- Production start: `npm start`

### 2. Frontend (`client/`)

```powershell
cd client
npm install
Copy-Item .env.example .env
npm run dev
```

- Runs on `http://localhost:5173` by default (Vite dev server).
- Build for production: `npm run build`
- Preview production build: `npm run preview`

## Phase Status

- **Phase 01**: Project initialization, modular frontend/backend scaffolding, and health check API.
- **Phase 02**: Design system tokens, ambient background, sticky responsive navigation, footer, and shared UI primitives.
- **Phase 03**: Hero (`#home`) and About (`#about`) sections with inline SVG developer avatar and centralized profile data.
