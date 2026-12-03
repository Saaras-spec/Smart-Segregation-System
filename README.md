<div align="center">

<!-- Animated Wave Header -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0a2e1d,50:1d7347,100:2fa866&height=210&section=header&text=GreenCoin&fontSize=58&fontColor=eef6f1&animation=fadeIn&fontAlignY=38&desc=Smart%20Waste%20Segregation%20%26%20Reward%20Management%20System&descSize=17&descAlignY=58&descColor=cde8d7" width="100%" alt="GreenCoin Header Banner" />

<!-- Animated Typing Tagline -->
<a href="#overview">
  <img src="https://readme-typing-svg.demolab.com?font=Plus+Jakarta+Sans&weight=600&size=18&duration=3200&pause=1000&color=1D7347&center=true&vCenter=true&width=640&lines=Sort+at+Home.+Earn+Green+Coins+for+Every+Kilo.;Photo-Verified+Waste+Drops+%E2%80%A2+Atomic+Wallet+Ledger;Built+with+Next.js+15%2C+Express%2C+MongoDB+%26+Motion" alt="Animated Tagline" />
</a>

<br/>

![Next.js](https://img.shields.io/badge/Next.js-15.1.6-0f172a?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-1d7347?style=for-the-badge&logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-0f766e?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_4-166534?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-15803d?style=for-the-badge&logo=mongodb&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-Animated_UI-14532d?style=for-the-badge)

</div>

---

## Overview

**GreenCoin (Smart Waste)** is a full-stack waste segregation and digital incentive platform. It encourages households to separate **Plastic**, **Metal**, and **General Waste** at the source and drop it off at registered community collection centres. Verified **Centre Operators** weigh each waste category, optionally attach photo proof, and credit **Green Coins** atomically to the citizen's digital wallet.

### Key Highlights
- **Two-Role Architecture (`Citizen` & `Operator`):**
  - **Citizens** register freely, receive an instant Green Coins wallet, browse 30+ collection centres, track drop-off history, view waste photos, and explore the eco-rewards catalogue.
  - **Operators** register using a verified secret `KEY` and choose their assigned collection centre location during signup. Operators search citizens, log weighed collections with photo uploads, manage centres, and configure coin reward rates.
- **Interactive & Animated UI:**
  - Smooth spring/count-up animations, weekly activity bar charts with interactive hover tooltips, semicircular completion-share SVG gauges, read-only status boards, desktop sidebar, and mobile bottom tab bar.
  - **Light & Dark Mode** plus **5 live accent color themes** (Forest Green default) persisted per user.
  - **Landing Page Live Coin Estimator** with interactive weight sliders and city-filtered collection centres.
- **Production-Grade Backend Integrity:**
  - Server-side reward calculation, `idempotencyKey` duplicate protection, Mongoose multi-document transactions (with standalone MongoDB fallback), JWT authentication, and protected `/uploads` image serving.

---

## System Architecture & Workflow

```mermaid
flowchart LR
  C["Citizen (Browser / Mobile)"] -->|1. Drops segregated waste| O["Centre Operator (/operator)"]
  O -->|2. Weighs + uploads photo| API["Express REST API (/api/collections)"]
  API -->|3. Reads active rates| RR["RewardRule"]
  API -->|4. Atomic DB Transaction| DB[("MongoDB")]
  DB --> COL["Collection Record"]
  DB --> WAL["Wallet ($inc balance)"]
  DB --> TX["Transaction Ledger"]
  C -->|5. Views balance & history| FE["Next.js 15 App Router"]
  FE -->|JWT Bearer Auth| API
```

### Collection & Wallet Credit Sequence

```mermaid
sequenceDiagram
  autonumber
  actor Citizen
  actor Operator
  participant API as Express Backend
  participant DB as MongoDB

  Citizen->>Operator: Brings Plastic / Metal / General waste
  Operator->>API: GET /api/collections/search-citizen?q=email
  API-->>Operator: Matching citizen profile
  Operator->>API: POST /api/collections (FormData + image + idempotencyKey)
  API->>DB: Check idempotencyKey & active centre
  API->>API: Calculate coins on server (weights × RewardRule)
  API->>DB: Transaction: Create Collection + $inc Wallet + Create Transaction
  DB-->>API: Committed
  API-->>Operator: 201 Created + Coin Breakdown
  Citizen->>API: GET /api/wallet/dashboard
  API-->>Citizen: Updated balance, waste totals & photo link
```

---

## Project File Structure

```text
smart_waste_management/
├── .gitignore
├── PROJECT_ROADMAP.txt
├── README.md
├── TASKS_COMPLETED.txt
├── TASKS_REMAINING.txt
│
├── backend/
│   ├── .env.example                     # Sample backend environment variables
│   ├── package.json
│   ├── server.js                        # Express app entry, security headers, CORS, routes
│   ├── config/
│   │   └── db.js                        # MongoDB connection helper
│   ├── controllers/
│   │   ├── adminController.js           # System overview metrics & reward rate updates
│   │   ├── authController.js            # Register (citizen/operator + KEY), login, /me
│   │   ├── centreController.js          # Collection centre CRUD, status toggle, operator assign
│   │   ├── collectionController.js      # Search citizen, submit collection, operator/citizen/all logs
│   │   ├── rewardController.js          # Eco-rewards catalogue & auto-seeding
│   │   └── walletController.js          # Citizen wallet ledger & dashboard summary
│   ├── middleware/
│   │   ├── authMiddleware.js            # JWT Bearer verification (protect)
│   │   ├── errorMiddleware.js           # 404 & centralized error normalizer
│   │   ├── rateLimitMiddleware.js       # In-memory sliding-window rate limiter (/api/auth)
│   │   ├── roleMiddleware.js            # Role-based access control (authorizeRoles)
│   │   └── uploadMiddleware.js          # Multer image upload (JPEG/PNG/WebP, max 5 MB)
│   ├── models/
│   │   ├── Collection.js                # Waste weights, coins, photo URL, idempotencyKey
│   │   ├── CollectionCentre.js          # Name, address, contact, operating hours, isActive
│   │   ├── Reward.js                    # Redeemable eco-reward catalogue items
│   │   ├── RewardRule.js                # Dynamic coin rates per kg (plastic/metal/general)
│   │   ├── Transaction.js               # Earn/redeem ledger with partial unique index
│   │   ├── User.js                      # Citizen & Operator accounts + bcrypt matchPassword
│   │   └── Wallet.js                    # Balance, totalEarned, totalRedeemed
│   ├── routes/
│   │   ├── adminRoutes.js               # /api/admin/* (operator-protected)
│   │   ├── authRoutes.js                # /api/auth/*
│   │   ├── centreRoutes.js              # /api/centres/* (includes public dropdown endpoint)
│   │   ├── collectionRoutes.js          # /api/collections/*
│   │   ├── rewardRoutes.js              # /api/rewards/*
│   │   └── walletRoutes.js              # /api/wallet/*
│   ├── services/
│   │   ├── collectionService.js         # Idempotent & transactional collection + wallet credit
│   │   └── rewardService.js             # Server-side reward math & active rate lookup
│   └── utils/
│       ├── seedCentres.js               # Seeds 30 Indian collection centres
│       └── seedDemoUsers.js             # Seeds demo operator account
│
└── frontend/
    ├── .env.example                     # Sample NEXT_PUBLIC_API_URL
    ├── next.config.mjs
    ├── package.json
    ├── postcss.config.mjs
    ├── app/
    │   ├── globals.css                  # Tailwind v4 @theme inline tokens & .fy-* theme classes
    │   ├── icon.svg                     # Brand favicon
    │   ├── layout.js                    # Root layout + Plus Jakarta Sans font + metadata
    │   ├── page.js                      # Landing page with Live Coin Estimator & city filter
    │   ├── admin/
    │   │   ├── page.js                  # System Overview, metrics, users & reward rate editor
    │   │   └── centres/
    │   │       └── page.js              # Centre CRUD, activate/deactivate & operator assignment
    │   ├── centres/
    │   │   └── page.js                  # Citizen view of active collection centres
    │   ├── collections/
    │   │   └── page.js                  # Citizen read-only collection board
    │   ├── dashboard/
    │   │   └── page.js                  # Citizen dashboard (stats, weekly chart, gauge, wallet)
    │   ├── login/
    │   │   └── page.js                  # Role-based sign in (Citizen / Operator)
    │   ├── operator/
    │   │   └── page.js                  # Operator dashboard + waste collection & photo upload form
    │   ├── profile/
    │   │   └── page.js                  # Account details + Light/Dark & Accent Color settings
    │   ├── register/
    │   │   └── page.js                  # Citizen / Operator signup (with centre dropdown & KEY)
    │   ├── rewards/
    │   │   └── page.js                  # Eco-rewards catalogue with eligibility progress
    │   └── wallet/
    │       └── page.js                  # Green Coins balance & paginated transaction history
    ├── components/
    │   ├── ApiHealthBadge.jsx           # Backend health indicator
    │   ├── AuthGuard.jsx                # Verifies JWT via /api/auth/me & role guards
    │   ├── DashboardShell.jsx           # Responsive sidebar, mobile tab bar, header & theme sync
    │   ├── PhotoViewButton.jsx          # Authenticated image viewer for protected /uploads
    │   └── ui/
    │       └── DashboardWidgets.jsx     # StatCard, BarsCard, Gauge, ReadOnlyCollectionBoard, etc.
    └── lib/
        ├── api.js                       # Fetch wrapper with FormData & Bearer token support
        ├── auth.js                      # localStorage JWT session & role redirect helpers
        └── theme.js                     # Persistent Light/Dark & Accent theme helpers
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 19, Tailwind CSS v4, `motion` (`motion/react`), `lucide-react`, `Plus Jakarta Sans` (`next/font`) |
| **Backend** | Node.js, Express 4, Mongoose 8, `bcryptjs`, `jsonwebtoken`, `multer`, `cors`, `dotenv` |
| **Database** | MongoDB (Local `127.0.0.1` or MongoDB Atlas) |

---

## REST API Reference

### Authentication (`/api/auth`) — Rate-limited (30 req / 15 min)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register `citizen` (auto-creates Wallet) or `operator` (requires `KEY` + active `centreId`) |
| `POST` | `/api/auth/login` | Public | Authenticate with email, password & role; returns signed JWT |
| `GET` | `/api/auth/me` | Protected | Returns authenticated user profile (and wallet for citizens) |

### Collection Centres (`/api/centres`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/centres/public` | Public | Active centres for Operator signup location dropdown |
| `GET` | `/api/centres` | Protected | List active collection centres |
| `GET` | `/api/centres/admin` | Operator | List all centres (active/inactive) and operators |
| `POST` | `/api/centres` | Operator | Create a new collection centre |
| `PUT` | `/api/centres/:id` | Operator | Update centre details |
| `PATCH` | `/api/centres/:id/status` | Operator | Activate or deactivate a centre |
| `PATCH` | `/api/centres/:id/assign-operator` | Operator | Assign an operator to a centre |

### Collections (`/api/collections`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/collections/rates` | Protected | Fetch active coin rates per kg |
| `GET` | `/api/collections/search-citizen?q=` | Operator | Search registered citizens by email or User ID |
| `POST` | `/api/collections` | Operator | Submit waste weights + optional photo (`multipart/form-data`) & credit coins |
| `GET` | `/api/collections/operator` | Operator | Today's stats & paginated collections for operator's centre |
| `GET` | `/api/collections/my` | Citizen | Citizen's private collection history |
| `GET` | `/api/collections/admin` | Operator | System-wide paginated collections |

### Wallet, Rewards & Overview
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/wallet/my` | Citizen | Wallet balance & paginated transaction history |
| `GET` | `/api/wallet/dashboard` | Citizen | Dashboard summary (wallet, waste totals, recent drops, active centres) |
| `GET` | `/api/rewards` | Protected | Active eco-rewards catalogue |
| `GET` | `/api/admin/overview` | Operator | System metrics, user directory & current reward rules |
| `PUT` | `/api/admin/reward-rules` | Operator | Update Plastic, Metal & General coin rates per kg |
| `GET` | `/api/health` | Public | Server & MongoDB connection health check |

---

## Security & Reliability

- **Password & Token Security:** Passwords hashed with `bcryptjs` (`passwordHash` has `select: false`); stateless JWTs verified on every protected request.
- **Operator Signup Gate:** Public registration defaults to `citizen`; registering as `operator` requires `OPERATOR_SECRET_KEY` and an active `centreId`.
- **Protected Uploads:** `/uploads` static route sits behind `protect` middleware so waste photos are only accessible to authenticated users.
- **Idempotency & Atomic Ledger:** `idempotencyKey` (unique sparse index) + `Transaction` partial unique index prevent double-crediting on network retries, executed inside Mongoose transactions.
- **Centralized Error Handling:** Normalizes `CastError`, `ValidationError`, `MulterError` (5 MB limit), and MongoDB `11000` duplicate keys without leaking stack traces in production.

---

## Local Setup & Seeding

### 1. Backend Setup
```bash
cd smart_waste_management/backend
npm install
cp .env.example .env
```
Edit `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/smart_segregation
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
OPERATOR_SECRET_KEY=WASTE123
```
Seed Indian collection centres & demo operator (optional):
```bash
node utils/seedCentres.js
node utils/seedDemoUsers.js
npm run dev
```

### 2. Frontend Setup
```bash
cd smart_waste_management/frontend
npm install
cp .env.example .env.local
```
Edit `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
Start the frontend:
```bash
npm run dev
```
Open **http://localhost:3000** in your browser.

---

## Cloud Deployment

- **Backend (Render / Railway):**
  - Root Directory: `backend`
  - Build Command: `npm install`
  - Start Command: `npm start`
  - Env Vars: `MONGODB_URI` (MongoDB Atlas), `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `FRONTEND_URL` (your Vercel URL), `OPERATOR_SECRET_KEY`
- **Frontend (Vercel):**
  - Root Directory: `frontend`
  - Env Var: `NEXT_PUBLIC_API_URL=https://<your-backend-url>/api`

<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0a2e1d,50:1d7347,100:2fa866&height=100&section=footer" width="100%" alt="Footer Wave" />
</div>
