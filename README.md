# Vestrs Mini Investment Onboarding Flow

A Next.js assignment project for a simplified cross-border investment platform with a real backend:

- investor onboarding
- mocked KYC / AML / liveliness checks
- mocked investor accreditation checks
- mocked bank linking
- investment into an escrow account
- audit logging across every material action

## Tech stack

- Next.js App Router
- React
- Prisma ORM
- PostgreSQL (Neon)

## Run locally

1. Add your database connection in `.env`

```env
DATABASE_URL="your_postgres_connection_string"
```

2. Install dependencies and sync the schema

```bash
npm install
npm run prisma:generate
npm run prisma:push
```

3. Start the app

```bash
npm run dev
```

Open `http://localhost:3000`.

## Backend structure

- `prisma/schema.prisma` defines the database models for users, KYC checks, accreditation checks, bank accounts, transactions, and audit logs.
- `lib/db.ts` exports the shared Prisma client.
- `repositories/` contains database access wrappers.
- `services/` contains backend business logic and mocked provider behavior.
- `app/api/.../route.ts` exposes the HTTP endpoints the frontend uses.

## API endpoints

- `GET /api/flow`
- `POST /api/users`
- `POST /api/kyc`
- `POST /api/accreditation`
- `POST /api/bank/link`
- `POST /api/investments`

## Frontend structure

- `app/onboarding/page.tsx` handles investor creation.
- `app/dashboard/page.tsx` handles KYC, accreditation, bank linking, investment, and audit visibility.
- `app/page.tsx` redirects to the correct entry point based on whether a user already exists.

## Architecture decisions

- PostgreSQL was chosen over a browser-only store because it is a much more credible fit for a fintech-style assignment.
- Prisma was chosen to define the schema clearly and keep database access easy to explain.
- Mock provider behavior is still server-side so external integrations are simulated behind API routes rather than inside the client.
- Audit logging is written on every important workflow action so the reviewer can see traceability clearly.

## Trade-offs

- The provider integrations are mocked instead of calling real KYC, accreditation, or bank APIs.
- Authentication is intentionally omitted to keep the assignment focused on the workflow itself.
- The app currently uses the latest created user as the active session for demo simplicity.

## Assumptions

- A single active investor flow is enough for the assignment demo.
- KYC and accreditation may return `success`, `failure`, or `pending` immediately as a simulation of asynchronous third-party review.
- Investments only succeed when KYC and accreditation are both successful and the linked bank account has enough balance.

## Demo notes

- Use onboarding first, then continue through the dashboard.
- Retry KYC or accreditation to demonstrate pending/failure handling.
- Bank account numbers are masked before storage in the UI-facing record.
- Audit logs show exactly what happened and when.
