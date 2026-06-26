# `@bakeryos/dashboard`

BakeryOS admin dashboard. A Next.js application for store managers and administrators to manage bakery operations.

## Features

- **Dashboard**: KPI cards, revenue charts, order volume trends
- **Orders**: Manage incoming and in-progress orders
- **Products**: CRUD for bakery products and categories
- **Inventory**: Stock tracking, low-stock alerts, ingredient management
- **Customers**: Customer profiles, order history, loyalty data
- **Employees**: Shift scheduling, role management, timesheets
- **Stores**: Multi-store management, settings, hours
- **Suppliers**: Vendor management, purchase orders, contracts
- **Recipes**: Recipe builder with cost calculation
- **Analytics**: Reports, exportable data, visualizations

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **UI**: `@bakeryos/ui` shared component library
- **Data**: `@bakeryos/api` + `@bakeryos/supabase`
- **Auth**: Supabase Auth via `@bakeryos/supabase`
- **Styling**: Tailwind CSS

## Development

```bash
npm run dev
npm run build
npm run lint
```
