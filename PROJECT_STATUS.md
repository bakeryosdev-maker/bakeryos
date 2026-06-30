# BakeryOS - Project Status

**Generated:** Mon Jun 22 2026
**Repository:** `git@github.com:bakeryosdev-maker/bakeryos.git`
**Branch:** `master`
**Latest Commit:** `1059a3f` Initial commit: BakeryOS foundation

---

## 1. Architecture Overview

BakeryOS is an enterprise bakery management system for multi-store bakery chains. It follows a **monorepo** structure with **Turborepo** as the build orchestrator and **npm workspaces**.

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Web Dashboard | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Web Public App | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Mobile App | Flutter 3+ (Dart) |
| Backend | Supabase (PostgreSQL 15, Auth, Realtime, Storage) |
| Database | PostgreSQL via Supabase (hosted) |
| Auth | Supabase Auth (email/password + OAuth) |
| Hosting | Vercel (web), App Store / Play Store (mobile) |
| Package Manager | npm 10.5.0 |
| Monorepo | Turborepo 2.9.18 |
| AI Integration | DeepSeek Chat (via OpenAI-compatible API) |

---

## 2. Folder Structure

```
C:\Users\swami\.antigravity\projects\Bakery\
├── .github/
│   ├── ISSUE_TEMPLATE/       # Bug report & feature request forms
│   ├── workflows/ci.yml      # CI pipeline
│   └── PULL_REQUEST_TEMPLATE.md
├── apps/
│   ├── dashboard/            # Next.js 14 bakery management dashboard
│   │   ├── src/
│   │   │   ├── app/          # 75+ pages (App Router)
│   │   │   │   ├── (auth)/   # Login
│   │   │   │   ├── ai/       # AI inventory analysis
│   │   │   │   ├── cash/     # Cash management (sessions, deposits, expenses, ledger)
│   │   │   │   ├── customers/
│   │   │   │   ├── employees/
│   │   │   │   ├── inventory/ (adjust, receive, transfer, waste)
│   │   │   │   ├── notifications/
│   │   │   │   ├── orders/
│   │   │   │   ├── organization/
│   │   │   │   ├── production/ (batches, costs, dispatch, ingredients, recipes, variances)
│   │   │   │   ├── products/
│   │   │   │   ├── reconciliation/ (today, analysis, mobile, reports)
│   │   │   │   ├── reports/ (12 report types)
│   │   │   │   ├── settings/ (9 settings pages)
│   │   │   │   ├── stores/
│   │   │   │   └── suppliers/
│   │   │   ├── components/
│   │   │   │   └── ui/       # Input, Toast, Tabs, Skeleton, NotificationBell, Toggle
│   │   │   ├── hooks/        # use-auth
│   │   │   ├── lib/
│   │   │   │   ├── ai/       # AI agent for inventory analysis
│   │   │   │   ├── supabase/ # Server & client setup
│   │   │   │   └── reports.tsx
│   │   │   ├── providers/    # SupabaseProvider
│   │   │   ├── test/         # Mock data + setup
│   │   │   └── middleware.ts
│   │   ├── e2e/              # Playwright E2E tests
│   │   └── [config files]
│   ├── mobile/               # Flutter mobile app (early stage)
│   │   ├── lib/
│   │   │   ├── core/         # Theme, constants, helpers
│   │   │   └── features/     # 10 feature modules (scaffolded)
│   │   └── test/
│   └── web/                  # Next.js 14 public web app
│       └── src/
│           ├── app/          # Auth pages + 46 API routes
│           ├── components/   # Auth & shared components
│           ├── features/     # 10 DDD modules (scaffolded)
│           ├── hooks/        # 6 hooks (auth, realtime, storage, theme, user, supabase)
│           ├── lib/          # Supabase config, validation, utils
│           ├── providers/    # SupabaseProvider & ThemeProvider
│           ├── types/
│           └── middleware.ts
├── packages/
│   ├── api/                  # Typed HTTP client (fetch wrapper)
│   ├── database/             # SQL migrations (13), schemas, seeds
│   ├── env/                  # Centralized env validation
│   ├── supabase/             # Supabase client factories (browser, server, admin)
│   ├── types/                # Shared TypeScript types (15 domain modules)
│   ├── ui/                   # Shared UI components (Button, Card, Input, Badge)
│   └── utils/                # ~30 utility functions (format, date, array, object, async)
├── supabase/
│   └── config.toml           # Supabase project config
├── scripts/
│   ├── check-db.mjs          # DB connectivity check
│   ├── generate-types.mjs    # SQL -> TypeScript type generator
│   └── reset-and-seed.mjs    # Reset & seed sample data
├── docs/
│   ├── architecture/er-diagram.md
│   └── README.md
└── [root config files]
```

---

## 3. Modules

### 3.1 Dashboard (apps/dashboard)
- **75 routes** covering full bakery management
- **Authentication:** Supabase Auth (email/password), middleware-based route protection
- **Inventory:** Stock management, adjustments, transfers, waste logging, AI analysis
- **Cash Management:** Sessions, deposits, expenses, ledger, withdrawals, differences
- **Production:** Batches, dispatch/receive, ingredients, recipes, costs, variances
- **Products:** CRUD with variants, images, categories
- **Customers:** Customer listing
- **Employees:** Employee CRUD with shifts
- **Orders:** Order listing with status tabs
- **Reconciliation:** Full daily reconciliation workflow (stock, waste, cash, analysis)
- **Reports:** 12 report types (daily, weekly, monthly, cash, inventory, production, products, profit, stores, waste, employees)
- **Settings:** Roles, permissions, theme, tax, business, stores, users, audit, backup
- **Stores / Suppliers:** Full CRUD with multi-tab forms
- **AI:** Inventory anomaly detection via DeepSeek Chat API
- **Note:** All pages currently use mock/hardcoded data (no real API integration from dashboard pages)

### 3.2 Public Web App (apps/web)
- **Auth pages:** Login, Signup, Reset Password, Update Password
- **Dashboard page:** Welcome + getting started cards
- **46 API routes** organized by domain (cash, production, reconciliation, reports, settings, notifications, auth, health)
- **DDD feature scaffolding:** 10 domains with clean architecture layers
- **Supabase integration:** Full browser/server/admin clients, realtime, storage

### 3.3 Mobile App (apps/mobile)
- **Status:** Early stage / scaffolded
- **Only files with real code:** main.dart, app.dart, app_constants.dart, app_colors.dart, app_theme.dart, helpers.dart, login_page.dart, widget_test.dart
- **Feature modules scaffolded:** analytics, auth, customers, employees, inventory, orders, products, recipes, stores, suppliers
- **Dependencies:** supabase_flutter, flutter_riverpod, go_router, google_fonts

### 3.4 Shared Packages
- **@bakeryos/types:** 15 domain type modules + database types
- **@bakeryos/ui:** 4 components (Button, Card, Input, Badge) + cn() utility
- **@bakeryos/utils:** 30+ helpers (formatting, arrays, async, strings, validation, etc.)
- **@bakeryos/api:** Typed HTTP client with interceptors and error classes
- **@bakeryos/supabase:** Client factories (browser, server, admin), realtime, storage, auth APIs
- **@bakeryos/database:** 13 SQL migrations, schema types, seed script
- **@bakeryos/env:** Centralized env variable access and validation

---

## 4. Database Schema

### Tables (27+ base tables, 30+ enhanced tables across 13 migrations)

**Core:**
- `profiles` — extends auth.users
- `organizations` — multi-tenant org support
- `stores`, `store_hours` — multi-store management
- `categories` — self-referencing hierarchy

**Products:**
- `products`, `product_variants`, `product_images`, `product_nutrition`
- `tags`, `product_tags`

**Inventory:**
- `inventory`, `inventory_movements`
- `inventory_batches`, `inventory_transfers`, `inventory_transfer_items`
- `inventory_counts`, `inventory_count_items`, `inventory_closing_stock`

**Orders:**
- `orders`, `order_items`, `order_payments`, `order_status_history`

**Customers:**
- `customers`, `customer_addresses`

**Employees:**
- `employees`, `employee_shifts`, `employee_time_entries`, `employee_stores`

**Suppliers:**
- `suppliers`, `supplier_contacts`, `supplier_orders`, `supplier_order_items`, `supplier_rating_history`

**Production:**
- `recipes`, `recipe_ingredients`, `ingredients`
- `production_batches`, `batch_ingredients`, `production_costs`, `production_variances`
- `dispatches`, `dispatch_items`, `dispatch_receipts`

**Cash Management:**
- `cash_registers`, `cash_sessions`, `cash_transactions`
- `cash_expenses`, `bank_deposits`, `cash_differences`

**Reconciliation:**
- `daily_reconciliation`, `reconciliation_stock_items`, `reconciliation_waste`
- `reconciliation_consumption`, `reconciliation_freebies`, `reconciliation_cash`
- `root_cause_analyses`, `health_score_log`

**System:**
- `activity_log`, `notifications`, `notification_preferences`, `notification_templates`
- `user_sessions`
- `permissions`, `roles`, `role_permissions`
- `audit_logs`, `tax_rates`, `backup_configs`, `backup_history`

### RLS
- Granular Row Level Security with role hierarchy (admin > manager > staff)
- Policy per table for SELECT/INSERT/UPDATE/DELETE

### Migrations
- 13 sequential SQL migrations in `packages/database/src/migrations/`

### Supabase Project
- **Ref ID:** `zdozlpkpzvimiarcqcgh`
- **URL:** `https://zdozlpkpzvimiarcqcgh.supabase.co`
- **DB Port:** 54322
- **API Port:** 54321
- **PostgreSQL:** 15
- **Auth:** enabled, signup enabled, JWT expiry 3600s
- **Storage:** 50MB limit
- **Realtime:** enabled

---

## 5. Completed Features

- [x] Monorepo setup with Turborepo + npm workspaces
- [x] Dashboard with 75+ pages (all modules)
- [x] Supabase project configured and connected
- [x] 13 database migrations (full schema with RLS)
- [x] TypeScript types auto-generated (2,750 lines)
- [x] Authentication (email/password + OAuth scaffolding)
- [x] Middleware with auth + role-based route protection
- [x] 46 API routes (cash, production, reconciliation, reports, settings, notifications)
- [x] AI agent for inventory analysis (DeepSeek Chat)
- [x] 12 report types with mock data
- [x] Validation with Zod schemas
- [x] Tests: 11 passing (validation), skeleton tests
- [x] CI pipeline (GitHub Actions)
- [x] Shared packages (types, ui, utils, api, database, env, supabase)
- [x] Flutter app scaffolded (basic structure)
- [x] ER diagram documented
- [x] Prettier + ESLint configured
- [x] Vitest + Playwright configured

---

## 6. Pending Features

- [ ] Real API integration in dashboard pages (currently using mock data)
- [ ] Signup, Reset Password, Update Password API routes (only login functional)
- [ ] OAuth (Google/GitHub) — scaffolded but not connected
- [ ] Flutter mobile app — only login page stub exists
- [ ] E2E Playwright tests — configured but not written
- [ ] cd.yml and release.yml GitHub workflows — referenced but missing
- [ ] Supabase local development (docker) — not configured
- [ ] Vercel deployment — not yet deployed
- [ ] Audit log integration across all modules
- [ ] Backup system (scheduled backups)
- [ ] Real-time subscriptions (realtime scaffolding exists but not used)
- [ ] Notification system (API routes exist, no real triggers)
- [ ] Multi-tenancy (organizations — schema exists, not wired in UI)
- [ ] Missing pages referenced in sidebars (customers/[id], orders/[id], etc.)
- [ ] Some referenced docs (system-architecture.md, data-flow.md, etc.) not created

---

## 7. Environment Variables

### Present (with actual values):
| Variable | Location | Status |
|----------|----------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | apps/web/.env, apps/dashboard/.env | ✅ Set |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | apps/web/.env, apps/dashboard/.env | ✅ Set |
| `SUPABASE_SERVICE_ROLE_KEY` | apps/web/.env | ✅ Set |
| `NEXT_PUBLIC_APP_URL` | apps/web/.env | ✅ Set |
| `NEXT_PUBLIC_APP_NAME` | apps/web/.env | ✅ Set |
| `AI_API_KEY` | apps/dashboard/.env | ✅ Set (DeepSeek) |
| `AI_BASE_URL` | apps/dashboard/.env | ✅ Set (DeepSeek) |
| `AI_MODEL` | apps/dashboard/.env | ✅ Set (deepseek-chat) |

### Missing / Placeholder:
| Variable | Expected In | Status |
|----------|-------------|--------|
| `DATABASE_URL` | apps/web/.env | ⚠️ Commented out (has connection string in .env.example) |
| `DATABASE_URL_POOLER` | apps/web/.env | ⚠️ Not set (only in .env.example) |
| `DATABASE_URL_POOLER_SESSION` | apps/web/.env | ⚠️ Not set (only in .env.example) |
| `NEXT_PUBLIC_SITE_URL` | apps/web/.env | ⚠️ Commented out |
| `POSTHOG_API_KEY` | — | ❌ Not configured |
| `SENTRY_DSN` | — | ❌ Not configured |
| `OPENAI_API_KEY` | — | ❌ Not configured (uses DeepSeek instead) |
| `ANTHROPIC_API_KEY` | — | ❌ Not configured |
| `GOOGLE_AI_KEY` | — | ❌ Not configured |

### Security Note
`.env` files contain live Supabase credentials (anon key + service role key) and a DeepSeek API key. The `scripts/check-db.mjs` has a hardcoded service role key.

---

## 8. Build Validation

| Step | Status | Details |
|------|--------|---------|
| `npm run lint` | ✅ Pass | 9/9 packages, 3 minor warnings (img elements) |
| `npm run typecheck` | ⚠️ No-op | No per-package typecheck scripts configured |
| `npm run build` | ✅ Pass | 9/9 packages built (FULL TURBO) |
| `npm test` | ⚠️ Partial | 11/11 tests pass; `@bakeryos/utils` has no test files |
| Flutter | ❌ Not available | Flutter SDK not installed on this machine |
| Supabase CLI | ❌ Not available | CLI binary not found |

### Build Stats
- **apps/web:** 51 routes (static + dynamic), 98.4 kB first load JS
- **apps/dashboard:** 75 routes (static + dynamic), 103 kB first load JS
- **packages:** 7 packages compiled via tsc

---

## 9. Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start all apps in development mode (turborepo) |
| `npm run build` | Build all apps and packages |
| `npm run lint` | Lint all apps and packages |
| `npm run test` | Run all tests |
| `npm run format` | Format code with Prettier |
| `npm run clean` | Clean all build artifacts |

### Per-App Commands

**Dashboard:**
```
cd apps/dashboard
npm run dev          # Next.js dev on port 3000
npm run build        # Production build
npm run start        # Start production server
npm run test         # Vitest unit tests
npm run test:e2e     # Playwright E2E tests
```

**Web App:**
```
cd apps/web
npm run dev          # Next.js dev on port 3000 (if dashboard not running)
npm run build
npm run start
npm run test
```

**Mobile (requires Flutter SDK):**
```
cd apps/mobile
flutter pub get
flutter run
flutter test
```

---

## 10. URLs & Ports

| Service | URL | Port |
|---------|-----|------|
| Dashboard | http://localhost:3000 | 3000 |
| Web App | http://localhost:3001 | 3001 |
| Supabase Studio | https://zdozlpkpzvimiarcqcgh.supabase.co | — |
| Supabase Local API | http://localhost:54321 | 54321 |
| Supabase Local DB | postgresql://localhost:54322/postgres | 54322 |

---

## 11. Issues Found

### Issues Preventing Startup
1. **Two apps on same port:** Both `apps/web` and `apps/dashboard` default to port 3000. Running `turbo dev` will cause a port conflict. One needs `-p 3001` in dev script.

2. **Flutter SDK not installed** on this environment — cannot build or run mobile app.

3. **Supabase CLI not functional** — `supabase` npm package installed but native binary (`supabase.exe`) missing.

### Minor Issues
4. **@bakeryos/utils#test fails** — vitest configured but no test files exist (empty test pattern matches nothing).

5. **Dashboard uses only mock data** — no real Supabase queries in dashboard pages; all data is hardcoded with simulated loading.

6. **Missing GitHub workflows** — `cd.yml` and `release.yml` referenced in `.github/README.md` but do not exist on disk.

7. **Hardcoded service role key** in `scripts/check-db.mjs` — security concern.

---

## 12. How to Start

### Quick Start (Dashboard)
```bash
cd apps/dashboard
npm run dev
# Opens at http://localhost:3000
```

### Quick Start (Web App with different port)
```bash
cd apps/web
npx next dev -p 3001
# Opens at http://localhost:3001
```

### Full Monorepo Dev
```bash
# First, fix port conflict by updating apps/web/package.json:
# "dev": "next dev -p 3001"

npm run dev
# Dashboard: http://localhost:3000
# Web App: http://localhost:3001
```
