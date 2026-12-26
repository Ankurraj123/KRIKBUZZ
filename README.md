# Krikbuzz Live — Full-Stack AI-Powered Cricket Match Centre

**India AI Open Round 2 — AccioJob Challenge Implementation**

A full-stack real-time cricket platform featuring:
- **Frontend:** React 19 + Vite + Tailwind CSS v4 (deployed on **Vercel**)
- **Backend:** Node.js + Express 5 + Mongoose + **MongoDB Atlas** + Native WebSocket (`ws`) + **Gemini API** (deployed on a persistent Node.js host such as Render, Railway, Fly.io, or VPS — **never** Vercel serverless functions)

---

## Architecture

```text
CRIZBUZ/
├── frontend/                   # React + Vite + Tailwind CSS frontend (Vercel)
│   ├── src/
│   │   ├── services/api.js     # Official REST API client (/api/*)
│   │   ├── services/socket.js  # Native WebSocket client (/ws?matchId=<id>&since=<seq>)
│   │   ├── context/AppContext.jsx  # Live backend integration + honest offline demo fallback
│   │   ├── components/         # Reusable UI components
│   │   └── pages/              # Home, MatchCentre, Predictions, Leaderboard, FanZone, AskAI, Auth, Admin
│   ├── .env.example            # Frontend environment variable template
│   ├── vercel.json             # SPA rewrite rules for Vercel
│   └── vite.config.js          # Vite dev proxy (/api & /ws -> localhost:5000)
├── backend/                    # Persistent Node.js Backend (Render / Railway / Fly.io / VPS)
│   ├── .env.example            # Backend environment variable template
│   ├── src/
│   │   ├── config/             # env.js, db.js
│   │   ├── models/             # User, Match, Ball, Prediction, ChatMessage (with unique indexes)
│   │   ├── middleware/         # auth.js (JWT Bearer + requireAdmin), errorHandler.js
│   │   ├── services/
│   │   │   ├── cricketEngine.js    # Deterministic cricket math (wides, no-balls, overs, scorecard, loop)
│   │   │   ├── matchService.js     # Atomic ball persistence, seq mutex, async Gemini commentary
│   │   │   ├── wsHub.js            # Race-safe subscription-first buffered replay at /ws
│   │   │   ├── predictionService.js# Locking, unique DB constraint, 10/3/0 scoring, leaderboard
│   │   │   ├── chatService.js      # 5 msgs/10s rate limit, moderation before persist/broadcast
│   │   │   ├── geminiService.js    # Server-side Gemini REST API (commentary, Ask Match, moderation)
│   │   │   ├── matchStats.js       # Deterministic MongoDB stats extractor (grounding source of truth)
│   │   │   └── simulator.js        # Singleton always-live 3s demo simulator
│   │   ├── controllers/        # Auth, Match, Prediction, Chat, AI, Admin
│   │   ├── routes/index.js     # Exact official API contract
│   │   ├── scripts/seedAdmin.js# Secure initial admin provisioning
│   │   ├── app.js              # Express app factory
│   │   └── server.js           # HTTP + /ws upgrade + simulator bootstrap
│   └── tests/
│       └── api_and_realtime.test.js # Automated test suite covering all 17 checklist items
└── package.json                # Root workspace convenience scripts
```

---

## Official API Contract

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns `{ "status": "ok" }` |
| `POST` | `/api/auth/signup` | Public | Body `{ email, password, name }`. Always creates `role: "fan"`. Returns `201 { token, user }` |
| `POST` | `/api/auth/login` | Public | Body `{ email, password }`. Returns `200 { token, user }` |
| `GET` | `/api/auth/me` | Bearer JWT | Returns authenticated user profile |
| `GET` | `/api/matches` | Public | Returns `{ matches: [...] }` (includes always-live `demo` match) |
| `GET` | `/api/matches/:id` | Public | Returns `{ match }` with current scorecard snapshot |
| `GET` | `/api/matches/:id/balls?since=<seq>` | Public | Returns `{ balls: [...] }` where every ball has `seq > since` (ascending) |
| `POST` | `/api/matches/:id/predictions` | Bearer JWT | Body `{ innings, over, bucket }` (`0-5`, `6-10`, `11+`). Enforces unique `(userId, matchId, cycle, innings, over)` and locks when over begins |
| `GET` | `/api/matches/:id/predictions` | Bearer JWT | Current user's prediction history for match |
| `GET` | `/api/matches/:id/leaderboard` | Public | Returns `{ leaderboard: [...] }` aggregated from DB predictions |
| `GET` | `/api/matches/:id/chat` | Public | Returns persisted chat history |
| `POST` | `/api/matches/:id/chat` | Bearer JWT | Body `{ text }`. Rate limit **5 msgs / 10s**, Gemini moderation (**422** rejected, never broadcast; **503** fail-safe on outage) |
| `POST` | `/api/matches/:id/ask` | Public | Body `{ question }`. Computes verified stats from MongoDB -> passes to Gemini -> returns `{ answer, source, groundedOnSeq }` |
| `POST` | `/api/matches/:id/simulate` | Admin JWT | Delivers one ball immediately (403 for fans, 401 unauthenticated) |

### Native WebSocket Endpoint

```
ws://<host>/ws?matchId=<id>&since=<seq>
```

Every ball frame contains:
```json
{
  "type": "ball",
  "seq": 42,
  "ball": { "...": "delivery payload" }
}
```

**Race-safe handoff:** Clients are registered into the match room with `state = 'replaying'` **before** querying MongoDB. Live deliveries arriving during replay are buffered per client, historical balls (`seq > since`) are streamed ascending, buffered balls are sorted and deduplicated (`seq > lastSentSeq`), and the client flips synchronously to `state = 'live'`.

---

## Setup & Local Development

### 1. MongoDB Atlas Setup
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Add a database user and whitelist your IP (or `0.0.0.0/0` for cloud hosts).
3. Copy the SRV connection string into `server/.env` as `MONGODB_URI`.

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit backend/.env with MONGODB_URI, JWT_SECRET (32+ chars), GEMINI_API_KEY, CORS_ORIGIN

# Provision initial admin account securely (public signup ALWAYS creates "fan"):
npm run seed:admin

# Start persistent backend server (mounts /api, /ws, and starts always-live "demo" simulator):
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
In local development, `vite.config.js` proxies `/api` and `/ws` directly to `http://localhost:5000`. If the backend is offline, the UI honestly switches to a **Demo Fallback** banner rather than presenting fake data as live.

---

## Automated Tests

```bash
npm run test:backend
# or: cd backend && npm test
```

Runs `server/tests/api_and_realtime.test.js` using Node's native test runner + `mongodb-memory-server` (no external Atlas required for CI/local testing). Verifies:
1. Health endpoint
2. Signup/login + bcrypt hashing + forced `role: "fan"`
3. Invalid/missing JWT (`401`)
4. Fan/Admin RBAC (`403` vs `201`)
5. Match retrieval (`demo` match)
6. Ball persistence + wide/no-ball legality rules
7. Sequence ordering (`?since=<seq>`)
8. Race-safe reconnect replay (zero duplicates/gaps)
9. 50 concurrent native WebSocket clients
10. End-to-end delivery latency `< 1000ms` (measured & printed)
11. Prediction locking when over starts
12. Concurrent duplicate prediction prevention (MongoDB unique index)
13. Prediction scoring (`10` exact / `3` adjacent / `0` wrong) & leaderboard
14. Chat rate limiting (`5 / 10s`, `429`)
15. AI moderation rejection (`422`, never broadcast) & outage fail-safe (`503`)
16. Grounded Ask the Match answers & refusal of unavailable facts
17. Singleton simulator continuity & monotonic sequence numbers

> **Note:** Automated tests mock Gemini responses deterministically so CI runs offline and repeatably. Set `GEMINI_API_KEY` in `server/.env` to enable live Gemini commentary, Ask Match, and chat moderation.

---

## Deployment

### Backend (Render / Railway / Fly.io / VPS)
Deploy the `backend/` directory as a **long-running Node.js web service** (not serverless):
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Env Vars:** `NODE_ENV=production`, `PORT=5000`, `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `CORS_ORIGIN=https://<your-frontend>.vercel.app`, `SIMULATOR_ENABLED=true`, `SIMULATOR_INTERVAL_MS=3000`, `MODERATION_FAIL_MODE=strict`
- After first deploy, run `npm run seed:admin` once via the host shell to provision your admin account.

### Frontend (Vercel)
Import the `frontend/` directory on Vercel (Root Directory: `frontend`):
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Env Vars:**
  - `VITE_API_URL=https://<your-backend-host>/api`
  - `VITE_WS_URL=wss://<your-backend-host>/ws`
