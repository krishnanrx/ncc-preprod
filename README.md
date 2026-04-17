# Kovai NCCGQ — Management System

Integrated management system for Kovai NCC Group Headquarters. Built with Next.js 16, Prisma 7, PostgreSQL (Supabase), and Tailwind CSS 4.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript 5 |
| Database | PostgreSQL via Supabase |
| ORM | Prisma 7 with `@prisma/adapter-pg` |
| Styling | Tailwind CSS 4 |
| Auth | Cookie-based session (httpOnly) |
| Charts | Recharts |

---

## Project Structure

```
kovai-nccgq/
├── prisma/
│   ├── schema.prisma       # All DB models
│   └── seed.ts             # Seed script — wipes & repopulates DB
├── src/
│   ├── app/
│   │   ├── api/            # All API routes (Next.js Route Handlers)
│   │   │   ├── admin/      # audit-logs, permissions, sessions
│   │   │   ├── auth/       # login, logout, me, signup
│   │   │   ├── camps/      # camp CRUD
│   │   │   ├── camp-budgets/
│   │   │   ├── charge-handovers/
│   │   │   ├── cht-demands/
│   │   │   ├── funds/      # allotments, demands, distributions, expenditures, summary
│   │   │   ├── gci-td/
│   │   │   ├── institutions/
│   │   │   ├── ano-ctos/
│   │   │   ├── leave/      # applications, plans
│   │   │   ├── master/     # branches, code-heads, ranks, tr-rules, units, vehicle-types, vehicles
│   │   │   ├── members/
│   │   │   ├── messages/
│   │   │   ├── td-requisitions/
│   │   │   ├── tickets/
│   │   │   └── veh-mov-sanc/
│   │   ├── admin/          # Admin pages (members, users, sessions, audit trail, access control, charge handover)
│   │   ├── camp/           # Camp pages (plan, budget, overview, catc-state)
│   │   ├── dashboard/
│   │   ├── funds/          # Fund pages (add, distribute, approve, request, summary, etc.)
│   │   ├── institution/    # Institution & ANO/CTO pages
│   │   ├── leave/          # Leave apply, received, plan
│   │   ├── login/
│   │   ├── master/         # Master data pages (units, vehicles, ranks, etc.)
│   │   ├── messages/
│   │   ├── movement/       # TD, GCI TD, CHT demand, Veh Mov Sanc pages
│   │   ├── signup/
│   │   └── tickets/
│   ├── components/
│   │   ├── ApprovalTimeline.tsx  # Multi-step approval display with by/at
│   │   ├── ExportMenu.tsx        # CSV / JSON / Print export
│   │   ├── FilterTabs.tsx        # Status filter tabs
│   │   ├── PageHeader.tsx        # Page title + action buttons
│   │   ├── Sidebar.tsx           # Navigation sidebar
│   │   ├── StatCard.tsx          # Dashboard stat cards
│   │   └── StatusBadge.tsx       # Coloured status pill
│   └── lib/
│       ├── auth.ts           # Demo credentials & SESSION_COOKIE constant
│       ├── export.ts         # CSV / JSON / print helpers
│       ├── prisma.ts         # Prisma client singleton (pg.Pool based)
│       ├── serverAuth.ts     # requirePermission, requireAuth, audit helpers
│       ├── useMaster.ts      # Client hooks: useUnits, useTRRules, useVehicleNumbers, etc.
│       └── useSession.ts     # Client hook: useSession()
```

---

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Environment variables
Create `.env` in the project root:
```env
DATABASE_URL="postgresql://..."   # Pooled connection (pgBouncer)
DIRECT_URL="postgresql://..."     # Direct connection (for migrations/seed)
```

### 3. Generate Prisma client
```bash
npx prisma generate
```

### 4. Push schema to DB (first time)
```bash
npx prisma db push
```

### 5. Seed the database
```bash
npx tsx prisma/seed.ts
```
> The seed script **deletes all existing data first**, then inserts clean sample data.

### 6. Run dev server
```bash
npm run dev
```

---

## Demo Credentials

| Username | Password   | Role   |
|----------|-----------|--------|
| admin    | Admin@123 | Admin  |
| ao       | AO@1234   | AO     |
| co       | CO@1234   | CO     |
| supdt    | Supdt@123 | Supdt  |
| demo     | Demo@123  | Viewer |

DB members (registered via signup) use their own passwords. Default for seeded members: `Pass@1234`

---

## Role Permissions

| Role   | Access |
|--------|--------|
| Admin  | Full access — user management, audit trail, access control, all modules |
| AO     | Fund approval, distribution, camp budget, movement |
| CO     | TD requests, leave, camp, fund demands, movement |
| Supdt  | Fund approval, camp budget, movement |
| Viewer | Read-only across all modules |

Per-user overrides can be set via Admin → Access Control.

---

## Key Modules

- **Movement** — TD Requisitions, GCI TD, CHT Demands, Vehicle Movement Sanction
- **Camp** — Camp planning, budget demands, CATC state, overview
- **Funds** — Allotments (HQ), distribution, approval workflow, demands, expenditure, summary
- **Institution** — Educational institutions register, ANO/CTO management
- **Leave** — Applications, approval workflow, annual leave plan
- **Admin** — User management, role assignment, session management, audit trail, access control
- **Master Data** — Units, code heads, TR rules, vehicles, vehicle types, ranks, branches
- **Ticketing** — Create, track, close tickets
- **Messaging** — Post, view, archive messages

---

## Approval Flow

All approval records store:
- `*Approval` — value: `"Approved"` or `"Rejected — <reason>"`
- `*ApprovalBy` — actor name and role, e.g. `"Col Rajesh Kumar (Admin)"`
- `*ApprovalAt` — ISO timestamp

The `ApprovalTimeline` component renders these as a visual step-by-step timeline with rejection reasons shown inline.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npx prisma generate` | Regenerate Prisma client after schema changes |
| `npx prisma db push` | Push schema changes to DB |
| `npx tsx prisma/seed.ts` | Reseed DB (destructive — clears all data first) |
