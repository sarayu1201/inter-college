# AP Inter & EAMCET Smart Preparation Portal

Premium educational platform for Andhra Pradesh Intermediate students — IPE syllabus/PYQs, EAMCET quizzes with badges, and full anti-cheat mock tests.

## Design

- **Colors:** Navy `#0F172A` + Gold `#D4AF37` only
- **Font:** Poppins
- **Stack:** React + Tailwind + Framer Motion | Node + Express | SQLite

## Project Structure

```
├── database/schema.sql      # SQLite tables (auto-applied on start)
├── backend/data/            # SQLite file (portal.sqlite)
├── backend/                 # Express API
├── frontend/                # React Vite app
└── README.md
```

## Prerequisites

- Node.js 18+

## Quick Start

### 1. Backend

```powershell
cd "c:\Users\Administrator\Downloads\Inter College\backend"
copy .env.example .env

npm install
npm run seed
npm run dev
```

SQLite database is created automatically at `backend/data/portal.sqlite`. No MySQL setup required.

API runs at **http://localhost:5000**

### 3. Frontend

```powershell
cd frontend
copy .env.example .env

npm install
npm run dev
```

App runs at **http://localhost:5173**

## Default Credentials

| Role | Login | Password |
|------|-------|----------|
| Student | PIN: `STU001` | `STU001` (change on first login) |
| Student | PIN: `STU002` | `STU002` |
| Student | PIN: `STU003` | `STU003` (password already changed) |
| Admin | `admin@portal.com` | `Admin@123` |

## Features

### IPE Module
- Syllabus (Math, Physics, Chemistry, Botany, Zoology)
- Previous year papers with year filter
- Important questions (repeated, concepts, bits)

### EAMCET Module
- Syllabus & PYQ papers
- **Quiz:** Easy / Intermediate / Hard (25 MCQs each)
- **Badges:** Bronze (8+), Silver (12+), Gold (16+)
- **Mock Test:** 160 questions — unlocked with Gold badge
- Anti-cheat: fullscreen, tab detection, 3-strike auto-submit
- Scientific calculator, timer, auto-save
- Rankings, percentile, leaderboard, analytics charts

### Admin Panel (`/admin/login`)
- Student management
- Analytics dashboard
- Mock test rotation (Set A/B/C every 3 days)
- Upload papers & MCQ questions (API ready)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Student login |
| POST | `/api/auth/admin/login` | Admin login |
| GET | `/api/content/papers` | List PDFs |
| POST | `/api/quiz/start` | Start quiz |
| POST | `/api/mock/start` | Start mock (Gold required) |
| GET | `/api/analytics/leaderboard` | Topper board |

## Deployment

### Frontend → Vercel
```bash
cd frontend && npm run build
# Set VITE_API_URL=https://your-api.onrender.com/api
```

### Backend → Render / Railway
- Set `DB_*`, `JWT_SECRET`, `FRONTEND_URL`
- Run `npm run seed` once on production DB

### Database
- SQLite file ships with the app, or copy `portal.sqlite` to your server

## Badge Thresholds

| Level | Correct / 25 | Badge |
|-------|----------------|-------|
| Easy | 8+ | Bronze |
| Intermediate | 12+ | Silver |
| Hard | 16+ | Gold |

Gold badge unlocks the **160-question EAMCET Mock Test**.

## License

Educational use — AP Inter & EAMCET Smart Preparation Portal
