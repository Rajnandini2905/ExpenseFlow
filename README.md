# ExpenseFlow — Personal Expense Tracker

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) personal finance management application built for tracking daily income and expenses, monitoring real-time balances, managing categorized transactions, and visualizing monthly spending patterns.

---

## Problem Statement

Tracking everyday income and expenses manually in notebooks or spreadsheets is error-prone, tedious, and offers little visibility into monthly spending habits. Users need a secure, organized web application that automatically calculates balances, categorizes transactions, and turns raw records into clear financial insights.

## Project Objectives

- Provide secure per-user registration, login, logout, profile management, and password updates.
- Enable complete CRUD operations for income and expense transactions with search, filters, sorting, and pagination.
- Calculate all financial metrics (`Total Income`, `Total Expenses`, `Available Balance`, and `Savings`) directly from database records using MongoDB aggregation pipelines.
- Enforce strong backend security (bcrypt, HttpOnly JWT cookies, CSRF protection, Helmet, CORS, rate limiting, Zod validation, and strict record ownership verification).

---

## Main Features

- **Landing Page:** Branded SaaS introduction, feature overview, and navigation CTAs.
- **Authentication:** Registration, login, logout, password visibility toggles, duplicate email prevention (`409`), bcrypt hashing (12 salt rounds), and signed JWT sessions inside `HttpOnly` cookies.
- **Dynamic Dashboard:** Live KPI cards (`Total Income`, `Total Expenses`, `Available Balance = Income − Expenses`, `Total Transactions`), selected-month summary, recent 5 transactions, monthly comparison chart, and expense category donut chart.
- **Transaction Management:** Full Add, View, Edit, and Delete (with confirmation modal) across 10 categories (`Food`, `Shopping`, `Travel`, `Education`, `Entertainment`, `Healthcare`, `Bills`, `Salary`, `Freelance`, `Other`) and 6 payment methods.
- **Search & Filtering:** Debounced title search (regex-escaped), filter by type, category, and date range (`startDate <= endDate` validated), sort by latest/oldest, and pagination.
- **Financial Analytics:** Year selector, annual KPIs including Highest Spending/Income Category and Total Savings, monthly comparison bar chart, spending trends & savings area chart, category breakdown pie chart, and 12-month summary table.
- **User Profile:** View account summary, update full name, view read-only email, securely change password (verifies current password via bcrypt), and log out with confirmation.
- **Settings:** Browser-persisted display preferences (currency format, default page size, default sort order) and security overview.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, JavaScript, HTML5, CSS3, Bootstrap 5, React Router DOM 6, Axios, Recharts, Lucide React |
| **Backend** | Node.js, Express.js 4, Mongoose 8, Zod, Cookie Parser |
| **Database** | MongoDB Atlas (user-configured online via `MONGO_URI`) |
| **Security** | bcrypt, JSON Web Tokens (`HttpOnly` cookie, `HS256` pinned), double-submit CSRF tokens, Helmet, CORS allowlist, Express Rate Limit, dotenv |
| **Testing** | Jest 29, Supertest 7 |

---

## System Architecture

```mermaid
flowchart LR
    U[Browser / React Client] -->|Axios + Credentials + X-CSRF-Token| API[Express REST API]
    API --> SEC[Helmet, CORS, Rate Limit, CSRF, Auth Middleware]
    SEC --> VAL[Zod Request Validation]
    VAL --> CTRL[Controllers & Aggregations]
    CTRL --> DB[(MongoDB Atlas)]
    CTRL --> ERR[Centralized Error Handler]
```

---

## Folder Structure

```text
ExpenseFlow/
├── client/
│   ├── index.html
│   ├── vite.config.js               # Dev proxy (/api -> localhost:5000) & chunk splitting
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── components/
│       │   ├── charts/              # MonthlyBarChart, CategoryPieChart, SpendingTrendChart
│       │   ├── common/              # BrandLogo, Loader, EmptyState, ConfirmModal, Pagination, StatCard
│       │   └── transactions/        # TransactionForm, TransactionFilters, TransactionTable
│       ├── context/                 # AuthContext, ToastContext
│       ├── hooks/                   # useDebounce
│       ├── layouts/                 # MainLayout, AuthLayout, ProtectedRoute
│       ├── pages/                   # Landing, Login, Register, Dashboard, Transactions,
│       │                            # AddTransaction, EditTransaction, Analytics, Profile, Settings
│       ├── services/                # api.js (Axios + CSRF), auth/user/transaction/dashboard services
│       ├── utils/                   # constants.js, formatters.js
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
├── server/
│   ├── controllers/                 # authController, userController, transactionController, dashboardController
│   ├── middleware/                  # auth, csrf, validate, rateLimiter, errorHandler
│   ├── models/                      # User, Transaction
│   ├── routes/                      # authRoutes, userRoutes, transactionRoutes, dashboardRoutes
│   ├── tests/                       # Jest + Supertest suites & helpers
│   ├── utils/                       # AppError, asyncHandler, cookies, validators
│   ├── app.js                       # Express app (exported for testing)
│   ├── server.js                    # HTTP server entry point
│   ├── jest.config.js
│   ├── .env.example
│   └── package.json
├── .gitignore
├── CODE0_LOG.md                     # Genuine Code0 VS Code activity log
└── README.md
```

---

## Database Schema

### `User` Collection

| Field | Type | Constraints |
| --- | --- | --- |
| `name` | String | Required, trimmed, 2–80 chars |
| `email` | String | Required, unique index, lowercase, trimmed |
| `password` | String | Required, bcrypt hash, `select: false`, stripped in JSON output |
| `createdAt` / `updatedAt` | Date | Auto-managed via `timestamps: true` |

### `Transaction` Collection

| Field | Type | Constraints |
| --- | --- | --- |
| `userId` | ObjectId (`ref: 'User'`) | Required, indexed |
| `title` | String | Required, trimmed, 2–120 chars |
| `amount` | Number | Required, finite, `> 0` |
| `type` | String | Required, enum: `income`, `expense` |
| `category` | String | Required, enum of 10 categories |
| `date` | Date | Required, indexed |
| `description` | String | Optional, trimmed, max 500 chars |
| `paymentMethod` | String | Required, enum: `Cash`, `Debit Card`, `Credit Card`, `Bank Transfer`, `UPI`, `Other` |
| `createdAt` / `updatedAt` | Date | Auto-managed via `timestamps: true` |

**Compound Indexes:** `{ userId: 1, date: -1 }`, `{ userId: 1, type: 1, date: -1 }`, `{ userId: 1, category: 1, date: -1 }`.

---

## API Documentation

> All state-changing endpoints (`POST`, `PUT`, `PATCH`, `DELETE`) require a matching `csrf_token` cookie and `X-CSRF-Token` header obtained from `GET /api/auth/csrf`. Protected endpoints require the `HttpOnly` `ef_token` cookie.

### Health & CSRF

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health check |
| `GET` | `/api/auth/csrf` | Public | Issues `csrf_token` cookie and returns `{ csrfToken }` |

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public + CSRF | Registers user, hashes password, sets `ef_token` cookie (`201`, `409` duplicate) |
| `POST` | `/api/auth/login` | Public + CSRF | Authenticates user, sets `ef_token` cookie (`200`, `401` invalid) |
| `POST` | `/api/auth/logout` | Public + CSRF | Clears `ef_token` and `csrf_token` cookies (`200`) |
| `GET` | `/api/auth/me` | Protected | Returns authenticated user object (`200`, `401`) |

### Profile (`/api/users`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/users/profile` | Protected | Returns current user profile |
| `PUT` | `/api/users/profile` | Protected + CSRF | Updates `name` only (email is read-only) |
| `PUT` | `/api/users/password` | Protected + CSRF | Verifies `currentPassword` and hashes `newPassword` |

### Transactions (`/api/transactions`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/transactions` | Protected + CSRF | Creates a transaction scoped to `req.user._id` |
| `GET` | `/api/transactions` | Protected | Supports `search`, `type`, `category`, `startDate`, `endDate`, `sort` (`latest`/`oldest`), `page`, `limit` |
| `GET` | `/api/transactions/:id` | Protected | Fetches single owned transaction (`404` if not owned/missing) |
| `PUT` | `/api/transactions/:id` | Protected + CSRF | Updates owned transaction (`404` if not owned/missing) |
| `DELETE` | `/api/transactions/:id` | Protected + CSRF | Deletes owned transaction (`404` if not owned/missing) |

### Dashboard & Analytics (`/api/dashboard`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/dashboard/summary` | Protected | Optional `?month=YYYY-MM`. Returns all-time totals, `availableBalance`, selected-month summary, and latest 5 transactions |
| `GET` | `/api/dashboard/monthly` | Protected | Optional `?year=YYYY`. Returns 12-month array (`income`, `expenses`, `savings`, `transactions`) and annual totals |
| `GET` | `/api/dashboard/categories` | Protected | Optional `?type=expense\|income&month=YYYY-MM&year=YYYY`. Returns totals, counts, percentages, and `highestCategory` |

---

## Installation Instructions

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd ExpenseFlow

# 2. Install backend dependencies
cd server
npm install

# 3. Install frontend dependencies
cd ../client
npm install
```

---

## Environment Configuration

Copy the example environment files and **never commit `.env` files**:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### `server/.env` Variables

```env
NODE_ENV=development
PORT=5000
MONGO_URI=YOUR_MONGODB_ATLAS_CONNECTION_STRING
JWT_SECRET=YOUR_STRONG_RANDOM_JWT_SECRET
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
COOKIE_SAME_SITE=lax
COOKIE_SECURE=false
```

### `client/.env` Variables

```env
VITE_API_URL=/api
```

### Connecting MongoDB Atlas (Manual Step)

> **Important:** MongoDB Atlas was intentionally **not** connected automatically during development.

To connect your online cluster:

1. Paste your MongoDB Atlas SRV connection string into `server/.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/expenseflow?retryWrites=true&w=majority
   ```
2. Whitelist your IP address (or deploy host IPs) in MongoDB Atlas Network Access.
3. Update `server/server.js` to call `mongoose.connect(process.env.MONGO_URI)` before `app.listen(PORT, ...)` and handle connection errors cleanly.

---

## Running the Application

### Start Backend (`server/`)

```bash
cd server
npm run dev       # Development with nodemon (http://localhost:5000)
# npm start       # Production
```

### Start Frontend (`client/`)

```bash
cd client
npm run dev       # Vite dev server (http://localhost:5173)
# npm run build   # Production build into client/dist/
# npm run preview # Preview production build
```

---

## Testing

### Backend Test Suite (Jest + Supertest)

```bash
cd server
npm test
```

**Latest Verified Result (executed locally without connecting MongoDB Atlas):**

```text
Test Suites: 4 passed, 4 total
Tests:       18 passed, 18 total
Time:        7.217 s
```

Covered suites:
- `tests/auth.test.js` (7 tests) — registration, bcrypt hashing, HttpOnly cookie, duplicate email (`409`), login/invalid login (`401`), `/api/auth/me`, CSRF (`403`), logout, profile update, password change, weak password & mass assignment (`400`).
- `tests/transactions.test.js` (5 tests) — add income/expense, edit, delete, escaped regex search, type/category/date filters, sort/pagination, cross-user ownership isolation (`404`), invalid ObjectId/amount/category/inverted date range (`400`).
- `tests/dashboard.test.js` (4 tests) — summary balance calculation (`income − expenses`), 12-month series, category percentages & highest category, invalid month/year (`400`).
- `tests/dbError.test.js` (2 tests) — unreachable DB (`503`), malformed JSON (`400`), unknown route (`404`).

> **Note:** Automated tests mock Mongoose model boundaries so they can run offline without a live MongoDB connection. After connecting your MongoDB Atlas URI, run a live end-to-end manual verification of all workflows against the real database.

### Frontend Production Build

```bash
cd client
npm run build
```

Verified clean with Vite 6 (`2091 modules transformed`, code-split into `index`, `react-vendor`, and `charts` bundles, zero errors).

---

## Screenshots

_Add real application screenshots here after connecting MongoDB Atlas and capturing the running UI (Landing, Login, Dashboard, Transactions, Analytics, Profile). Do not add fabricated screenshots._

---

## Known Limitations

- **MongoDB Atlas connection pending:** `server/server.js` does not yet invoke `mongoose.connect(process.env.MONGO_URI)` because MongoDB Atlas was intentionally left unconnected for manual setup.
- **Mocked DB tests:** Current Jest suites verify routing, validation, security, ownership scoping, calculations, and error handling against mocked Mongoose model boundaries; real MongoDB aggregation/index execution must be verified after connecting Atlas.
- **Display preferences are browser-local:** Settings (currency display format, default sort, page size) are stored in `localStorage` and do not convert stored numeric amounts across currencies.
- **No password reset via email:** Password changes require the authenticated user's current password.
- **Deployment notes:** For cross-origin production deployments (e.g., Vercel frontend + Render/Railway backend), set `CLIENT_URL` to your frontend HTTPS origin, `COOKIE_SAME_SITE=none`, `COOKIE_SECURE=true`, and `VITE_API_URL=https://<your-api-domain>/api`.

---

## Code0 VS Code Usage Documentation

See [CODE0_LOG.md](./CODE0_LOG.md) to record your five genuine Code0 VS Code activities:

1. React component generation
2. Express API development
3. MongoDB model development
4. Debugging and validation
5. Code review and optimization

> **Note:** No Code0 usage history has been fabricated. Populate each entry with your actual prompts, Code0 suggestions, independent verifications, and final outcomes.
