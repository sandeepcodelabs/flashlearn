# FlashLearn — Project Context

> Keep this file updated as you make progress. Paste it into every
> new Claude Code session along with BUILD-GUIDE.md.

---

## How to start a new Claude Code session

Paste this at the very beginning of every session:

```
Please read both BUILD-GUIDE.md and CONTEXT.md in the project root
before we start. Confirm you understand the current state of the
project, which steps are done, and what we should work on next.
```

---

## Current Status

| | |
|---|---|
| **Last updated** | Add today's date here |
| **Current step** | Step 6 — Stripe payments |
| **Blockers** | None |

---

## Completed Steps

- [x] Step 1 — Project setup (Next.js 14, TypeScript, Tailwind)
- [x] Step 2 — Original Supabase schema created
- [x] Step 2b — Design changed to curated categories, schema migrated
- [x] Step 2c — UI updated to category browsing model
- [ ] Step 2d — Admin seed script (optional, can do later)
- [ ] Step 2e — Categories data generated and loaded into DB
- [x] Step 3 — Supabase Auth (signup, login, logout, protected routes)
- [x] Step 4 — Flashcard study mode (loads from categories)
- [x] Step 5 — Quiz mode (multiple choice, saves results to Supabase)
- [ ] Step 6 — Stripe payments ($5/month premium plan)
- [ ] Step 7 — Google AdSense placeholders for free users
- [ ] Step 8 — Landing page
- [ ] Step 8b — Animations with Framer Motion
- [ ] Step 9 — Deploy to Vercel
- [ ] Step 10 — AI flashcard generator (Anthropic API, premium only)

---

## Product Decisions Made

- **No user-created decks** — app uses a curated library of categories
- **Database:** Supabase (PostgreSQL) over MongoDB
- **Categories model:** users browse and pick, cards load automatically
- **Free tier:** 3 categories unlocked, ads shown
- **Premium tier:** all categories unlocked, no ads, AI generator — $5/month
- **Locked categories:** show padlock icon, redirect to /pricing on click
- **Saved categories:** users can favourite categories to their dashboard

---

## Database Schema (current)

```sql
users            (id, email, created_at, is_premium)
categories       (id, name, description, icon, is_premium, created_at)
cards            (id, category_id, question, answer, created_at)
saved_categories (id, user_id, category_id, saved_at)
quiz_results     (id, user_id, category_id, score, total, created_at)
```

---

## App Routes (current)

```
/                          Landing page
/login                     Login page
/signup                    Signup page
/dashboard                 Browse all categories (protected)
/categories/[id]           Category detail page
/categories/[id]/study     Flashcard study mode
/categories/[id]/quiz      Quiz mode
/categories/[id]/generate  AI card generator (premium only) — not built yet
/pricing                   Free vs Premium comparison — not built yet
```

---

## Tech Stack

```
Framework   Next.js 14 (App Router)
Language    TypeScript
Database    Supabase (PostgreSQL)
Auth        Supabase Auth
Payments    Stripe
Styling     Tailwind CSS
Animations  Framer Motion (not installed yet — Step 8b)
AI          Anthropic Claude API (not integrated yet — Step 10)
Deployment  Vercel (not deployed yet — Step 9)
```

---

## Environment Variables Needed

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
STRIPE_SECRET_KEY
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
STRIPE_WEBHOOK_SECRET
ANTHROPIC_API_KEY
NEXT_PUBLIC_APP_URL
```

---

## Known Issues / Notes

- [ ] Add your issues here as you discover them
- Example: "Quiz results still using old deck_id — needs migration"

---

## Next Session Checklist

Before starting work, ask Claude Code to:

1. Read BUILD-GUIDE.md and CONTEXT.md
2. Confirm current step and status
3. Check for any existing errors with `npm run build`
4. Then proceed with the next pending step
