# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

FlashLearn — a Quiz & Flashcard SaaS built with Next.js 14 (App Router), Supabase, Stripe, and the Anthropic Claude API. The build guide is in `flashlearn-build-guide.md`.

## Commands

```bash
npm run dev       # Start dev server at localhost:3000
npm run build     # Production build (must pass before deploying)
npm run lint      # Lint check
```

## Architecture

**Stack**: Next.js 14 App Router · TypeScript · Tailwind CSS · Supabase (auth + PostgreSQL) · Stripe · Anthropic Claude API · Vercel

**Monetization**: Free (3 decks, ads) vs Premium ($5/month — unlimited decks, no ads, AI generator)

### Folder layout

```
/app              — Next.js App Router pages and API routes
/components       — Shared UI (e.g. AdBanner.tsx)
/lib              — Supabase client (supabase.ts), useUser() hook (useUser.ts)
/types            — Shared TypeScript types
```

### Key routes

| Route | Purpose |
|---|---|
| `/` | Landing page |
| `/signup`, `/login` | Supabase Auth pages |
| `/dashboard` | Protected; lists user's decks |
| `/decks/new` | Create deck |
| `/decks/[id]` | View/add cards |
| `/decks/[id]/study` | Flashcard flip mode |
| `/decks/[id]/quiz` | Multiple-choice quiz; saves result to `quiz_results` |
| `/decks/[id]/generate` | AI card generator (premium only) |
| `/pricing` | Free vs Premium comparison |
| `/api/create-checkout-session` | Initiates Stripe checkout |
| `/api/webhook` | Stripe webhook — sets `is_premium = true` after payment |
| `/api/generate-cards` | Calls Anthropic API; returns flashcards as JSON |

### Database schema (Supabase)

```sql
users       (id, email, created_at, is_premium)
decks       (id, user_id, name, description, created_at)
cards       (id, deck_id, question, answer, created_at)
quiz_results(id, user_id, deck_id, score, total, created_at)
```

### Access control rules

- `/dashboard` and all `/decks/*` routes redirect to `/login` if unauthenticated.
- Deck creation is blocked (with an "Upgrade" banner) once a free user has 3 decks.
- `/decks/[id]/generate` shows an "Upgrade to unlock" message for non-premium users.
- `AdBanner` is rendered only when `is_premium` is false.

### AI card generation (Step 10)

`/api/generate-cards` calls the Anthropic API asking for a JSON array of `{question, answer}` objects. Use model `claude-sonnet-4-20250514`. Parse the response and insert cards into Supabase for the target deck.

### Stripe integration

- Use Stripe test card `4242 4242 4242 4242` during development.
- The webhook handler (`/api/webhook`) must verify the Stripe signature and then update `is_premium` via the Supabase service role key.

## Environment variables

Create `.env.local` in the project root:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=

ANTHROPIC_API_KEY=

NEXT_PUBLIC_APP_URL=http://localhost:3000
```
