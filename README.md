# Smart Expense Tracker

A full-stack personal-finance app with JWT authentication, transaction management, CSV/receipt import, budgets, recurring transactions, reports, and PWA support.

## Requirements
- Node.js 20+ and npm 10+
- Docker Desktop (Docker route), or PostgreSQL 16 (local route)

## Run with Docker Compose
From the repository root:

```bash
docker compose up --build
```

Open http://localhost:5173. API health: http://localhost:3001/health.
Demo account: **demo@example.com** / **password123**.

The API container runs Prisma schema deployment and seeds the demo account on startup. PostgreSQL data persists in the `expense_data` volume. Stop with `Ctrl+C`; remove data with `docker compose down -v`.

## Run locally (Windows PowerShell)
Install and start PostgreSQL 16, then create a database named `expenses` and user/password `expense` / `expensepass` (or adjust `apps/api/.env`).

```powershell
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env
npm install
npm --workspace apps/api exec prisma generate
npm --workspace apps/api exec prisma migrate dev --name init
npm --workspace apps/api run seed
# Terminal 1
npm run dev:api
# Terminal 2
npm run dev:web
```

## Run locally (macOS / Linux)
Ensure PostgreSQL 16 is running and create the `expenses` database/user, then:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
npm install
npm --workspace apps/api exec prisma generate
npm --workspace apps/api exec prisma migrate dev --name init
npm --workspace apps/api run seed
# In separate terminals:
npm run dev:api
npm run dev:web
```

Web: http://localhost:5173. API: http://localhost:3001.
For local development, `.env` files are read by the API; Vite reads `apps/web/.env`.

## API reference
All routes except `/health`, `/auth/register`, and `/auth/login` require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/auth/register` | Register; returns token and user |
| POST | `/auth/login` | Login; returns token and user |
| GET | `/auth/me` | Current user |
| GET/POST/DELETE | `/categories` | List, create, delete categories (`DELETE /categories/:id`) |
| GET/POST/DELETE | `/transactions` | List with page/size/categoryId/search, create, delete by id |
| GET/POST/DELETE | `/budgets` | List with spend/utilization, create, delete by id |
| GET/POST/PATCH/DELETE | `/recurring` | List, create, toggle active (`PATCH /recurring/:id`), delete |
| POST | `/recurring/run-now` | Materialize due rules and refresh budget alerts |
| GET/PATCH | `/notifications` | List; mark read (`PATCH /notifications/:id`) |
| POST | `/import/csv` | Multipart CSV upload (`file`) |
| POST | `/import/ocr` | Multipart receipt image (`file`); mock parser response |
| GET | `/reports/summary` | Monthly KPIs, category totals, daily cashflow, budgets |

### CSV format
Headers: `date,description,amount,currency,type,category`. Amounts are positive; `type` is `EXPENSE` or `INCOME`. `category` is optional; categorization falls back to keyword rules.

## Security and production notes
This is a runnable reference application with validation, hashed passwords, JWT auth, Helmet, rate limiting, CORS, and ownership-scoped database access. Before public deployment, set strong secrets, HTTPS, managed database backups, secure secret storage, monitoring, and a real OCR provider. The receipt endpoint intentionally returns deterministic mock extraction data and never claims to perform machine-learning OCR.
