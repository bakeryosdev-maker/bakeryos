# BakeryOS

Enterprise bakery management system for multi-store bakery chains.

## Architecture

```
BakeryOS
├── apps/
│   ├── web/          # Next.js 14 web application
│   └── mobile/       # Flutter mobile application
├── packages/
│   └── shared/       # (future) Shared types, validation, utilities
├── turbo.json        # Turborepo pipeline
└── package.json      # Workspace root
```

### Clean Architecture Layers

Each feature module follows Clean Architecture with four layers:

```
feature/
├── domain/         # Entities, value objects, repository interfaces
├── application/    # Use cases, DTOs, application services
├── infrastructure/ # Repository implementations, API clients
└── presentation/   # UI components, pages, state management
```

### Feature Modules (DDD Bounded Contexts)

| Module       | Responsibility                              |
| ------------ | ------------------------------------------- |
| `auth`       | Authentication, authorization, user session |
| `stores`     | Store management, locations, hours          |
| `products`   | Product catalog, categories, pricing        |
| `inventory`  | Stock tracking, adjustments, transfers      |
| `orders`     | Order management, fulfillment, history      |
| `customers`  | Customer profiles, loyalty, communication   |
| `employees`  | Staff management, scheduling, roles         |
| `recipes`    | Recipe management, ingredient specs         |
| `suppliers`  | Supplier management, contracts, purchasing  |
| `analytics`  | Dashboards, reports, business intelligence  |

## Tech Stack

| Layer        | Technology                          |
| ------------ | ----------------------------------- |
| Frontend     | Next.js 14, TypeScript, Tailwind CSS, shadcn/ui |
| Mobile       | Flutter 3+                          |
| Backend      | Supabase (PostgreSQL, Auth, Realtime) |
| Database     | PostgreSQL via Supabase             |
| Auth         | Supabase Auth                       |
| Hosting      | Vercel (web), App Store / Play Store (mobile) |
| Monorepo     | Turborepo, npm workspaces           |

## Getting Started

### Prerequisites

- Node.js >= 18
- npm >= 10
- Flutter SDK >= 3.2 (for mobile)
- Supabase project (for backend)

### Environment Setup

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd BakeryOS
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   ```bash
   cp apps/web/.env.local.example apps/web/.env.local
   ```
   Edit `apps/web/.env.local` with your Supabase credentials.

4. Start the development server:
   ```bash
   npm run dev
   ```

The web app will be available at `http://localhost:3000`.

### Mobile App Setup

```bash
cd apps/mobile
flutter pub get
flutter run
```

## Available Commands

| Command           | Description                  |
| ----------------- | ---------------------------- |
| `npm run dev`     | Start all apps in dev mode   |
| `npm run build`   | Build all apps for production|
| `npm run lint`    | Lint all apps                |
| `npm run format`  | Format code with Prettier    |
| `npm run clean`   | Clean build artifacts        |

## Project Structure

```
BakeryOS/
├── apps/
│   ├── web/
│   │   ├── src/
│   │   │   ├── app/                    # Next.js App Router
│   │   │   │   ├── (auth)/            # Auth route group
│   │   │   │   │   └── login/
│   │   │   │   └── (dashboard)/       # Dashboard route group
│   │   │   ├── components/
│   │   │   │   └── shared/            # shadcn/ui primitives
│   │   │   ├── features/              # DDD feature modules
│   │   │   ├── hooks/                 # Shared React hooks
│   │   │   ├── lib/
│   │   │   │   ├── supabase/          # Supabase clients
│   │   │   │   └── utils.ts           # cn() helper
│   │   │   ├── providers/             # Theme, Supabase providers
│   │   │   └── types/                 # Shared TypeScript types
│   │   ├── tailwind.config.ts
│   │   ├── next.config.ts
│   │   └── components.json            # shadcn/ui config
│   └── mobile/
│       └── lib/
│           ├── core/                  # Theme, constants, utils
│           ├── features/              # DDD feature modules
│           │   ├── auth/
│           │   ├── stores/
│           │   ├── products/
│           │   ├── inventory/
│           │   ├── orders/
│           │   ├── customers/
│           │   ├── employees/
│           │   ├── recipes/
│           │   ├── suppliers/
│           │   └── analytics/
│           ├── app.dart
│           └── main.dart
├── turbo.json
├── eslint.config.mjs
├── .prettierrc
└── .gitignore
```

## Deployment

### Web (Vercel)

1. Connect your GitHub repository to Vercel
2. Set the root directory to `apps/web`
3. Add environment variables in Vercel dashboard
4. Deploy

### Mobile

Build with Flutter and publish to app stores:
```bash
cd apps/mobile
flutter build ios
flutter build apk
```

## License

[License type] - see LICENSE file for details.
