# FlashLearn — Claude Code Build Guide

## Project Overview

| | |
|---|---|
| **Project** | FlashLearn — Quiz & Flashcard SaaS |
| **Framework** | Next.js 14 (App Router) |
| **Database** | Supabase (PostgreSQL) |
| **Auth** | Supabase Auth |
| **Payments** | Stripe ($5/month premium) |
| **Styling** | Tailwind CSS |
| **AI** | Anthropic Claude API |
| **Deployment** | Vercel |

## Product Design

Users do NOT create their own decks. Instead:
- App has a curated library of categories (Biology, Math, History etc.)
- Users browse categories and pick one
- Flashcards and quiz questions load automatically
- Users save favourite categories to their dashboard
- Free users unlock 3 categories, premium users unlock all

## Monetization Plan

| Tier | Features | Price |
|---|---|---|
| Free | 3 categories unlocked, ads shown, basic flashcards & quiz | $0 |
| Premium | All categories unlocked, no ads, AI flashcard generator, progress tracking | $5/month |

---

## Build Strategy — Multi-Agent (Recommended)

Instead of building step by step, you can use parallel agents to cut build time significantly.

```
Main Claude (Orchestrator)
├── Agent 1 → Supabase schema + Auth        (foundation)
├── Agent 2 → Flashcard + Quiz UI           (parallel)
├── Agent 3 → Stripe payments               (parallel)
└── Agent 4 → AI generator + Landing page  (parallel)
```

### Hybrid approach (best for this project)

```
Phase 1 (sequential) → Steps 1 & 2 first — DB schema + auth
                        Everything else depends on this foundation

Phase 2 (parallel)   → Agent A: Steps 3, 4, 5 — Auth + Flashcard + Quiz
                        Agent B: Steps 6, 7    — Stripe + Ads
                        Agent C: Steps 8, 10   — Landing page + AI feature

Phase 3 (sequential) → Orchestrator merges, fixes conflicts, deploys
```

### Paste this at the start of your Claude Code session

```
Before we begin, I want you to act as an orchestrator.
Complete Steps 1 and 2 (project setup and database) first sequentially
as everything depends on them.

Then spin up parallel subagents for the remaining steps:
- Agent A: Authentication, Flashcard feature, Quiz feature (Steps 3, 4, 5)
- Agent B: Stripe payments, Ad banners (Steps 6, 7)
- Agent C: Landing page, AI flashcard generator (Steps 8, 10)

Coordinate the agents, avoid file conflicts, and merge everything cleanly.
Tell me when each agent completes its work.
```

---

## How to Use This Guide

1. Install Claude Code: `npm install -g @anthropic-ai/claude-code`
2. Open terminal, create your project folder, run `claude`
3. Paste the orchestrator prompt above to enable parallel agents
4. Then paste each step prompt as needed
5. Use the troubleshooting prompt at the bottom if something breaks

---

## Step 1 — Project Setup

> Status: Done

```
Create a new Next.js 14 app called "flashlearn" with:
- TypeScript
- Tailwind CSS
- App router
- A clean folder structure: /app, /components, /lib, /types
- Install dependencies: @supabase/supabase-js, stripe, @stripe/stripe-js

Show me the folder structure when done.
```

**Validate:** Project runs with `npm run dev` and opens on localhost:3000

---

## Step 2 — Supabase Database Setup (Updated Schema)

> Status: Done — but needs schema update (see Step 2b below)

Original schema used:
- users, decks, cards, quiz_results

```
Set up Supabase integration. Create a /lib/supabase.ts client file.

Also write the SQL schema for these tables:
- users (id, email, created_at, is_premium)
- categories (id, name, description, icon, is_premium, created_at)
- cards (id, category_id, question, answer, created_at)
- saved_categories (id, user_id, category_id, saved_at)
- quiz_results (id, user_id, category_id, score, total, created_at)

Show me the SQL so I can run it in the Supabase dashboard.
```

**Validate:** Run the SQL in your Supabase dashboard, confirm tables are created

---

## Step 2b — Design Change: Migrate to Curated Categories

> Status: Pending — paste this since you completed Step 5 with old design

```
We are done till Step 5. I want to change the product design.
Instead of users creating their own decks and cards, the app should
work like this:

1. There is a fixed library of categories (Biology, Math, History,
   Science, Geography etc.) stored in the database
2. Users browse and pick a category
3. Flashcards and quiz questions load automatically from that category
4. Users can "save" a category to their dashboard as a favourite
5. Premium users unlock all categories, free users get 3 categories only

Please make these database changes:

- Rename "decks" table to "categories" with columns:
  id, name, description, icon, is_premium, created_at
- Keep "cards" table but link to category_id instead of deck_id
- Add "saved_categories" table: id, user_id, category_id, saved_at
- Update quiz_results to use category_id instead of deck_id
- Remove the deck creation UI completely
- Seed the database with 5 sample categories and at least
  5 cards each: Biology, Math, World History, Geography, Science

Show me the updated SQL first before making any code changes.
```

**Validate:** Run SQL in Supabase, confirm new tables and seeded data exist

---

## Step 2c — Update UI After Design Change

> Status: Pending — paste this after Step 2b is validated

```
Now update the UI to match the new curated categories design:

1. /app/dashboard/page.tsx — show a grid of category cards
   (icon, name, card count, locked/unlocked badge)
2. Remove /app/decks/new/page.tsx — users can no longer create decks
3. /app/categories/[id]/page.tsx — shows category detail with
   "Study Flashcards" and "Take Quiz" buttons
4. /app/categories/[id]/study/page.tsx — flashcard study mode
   (same as before but loads from category)
5. /app/categories/[id]/quiz/page.tsx — quiz mode
   (same as before but loads from category)
6. Free users see all categories but locked ones show a padlock
   and redirect to /pricing when clicked
```

**Validate:** Browse categories, open one, go through flashcards and quiz

---

## Step 2d — Admin Seed Script

> Status: Optional but recommended

```
Create an admin seed script at /scripts/seed.ts that I can run
with "npx ts-node scripts/seed.ts" to bulk insert new categories
and cards into Supabase without using the dashboard manually.
The script should accept a JSON file as input so I can just write
new content in JSON and run the script to add it.
```

**Validate:** Run the script, confirm new categories and cards appear in Supabase

---

## Step 2e — Generate Categories Data & Load into DB

Three options depending on how much data you need. Start with Option 1, build Option 3 later.

---

### Option 1 — Quick SQL seed via Claude Code (recommended to start)

```
Generate seed data for the flashlearn database with these 10 categories:
Biology, Math, World History, Geography, Science, English Literature,
Physics, Chemistry, Computer Science, Economics

For each category create:
- A name, description, icon (use an emoji), is_premium flag
  (first 3 free, rest premium)
- 20 flashcard questions and answers

Format it as a SQL INSERT script I can run directly
in the Supabase dashboard.
Make the questions suitable for high school / college level students.
```

**Validate:** Copy SQL output → paste into Supabase SQL editor → run it → confirm rows appear

---

### Option 2 — Generate JSON file then seed it

**Step 1** — generate the data file:

```
Create a /data/categories.json file with seed data for 10 categories:
Biology, Math, World History, Geography, Science, English Literature,
Physics, Chemistry, Computer Science, Economics

Format:
{
  "categories": [
    {
      "name": "Biology",
      "description": "...",
      "icon": "🧬",
      "is_premium": false,
      "cards": [
        { "question": "...", "answer": "..." }
      ]
    }
  ]
}

Make questions suitable for high school / college level.
First 3 categories is_premium: false, rest is_premium: true.
Generate 20 cards per category.
```

**Step 2** — run the seed script:

```
Now read /data/categories.json and run the seed script at
/scripts/seed.ts to insert all categories and cards into Supabase.
```

**Validate:** Check Supabase dashboard — all 10 categories and 200 cards should be inserted

---

### Option 3 — AI-powered content generator script (best for scaling)

Use this when you want to keep adding new categories forever with one command:

```
Create a script at /scripts/generate-content.ts that:

1. Takes a list of category names as input
2. For each category, calls the Anthropic API to generate
   20 high quality flashcard Q&As
3. Saves the generated cards directly into Supabase
4. Logs progress as each category is completed

Run it like: npx ts-node scripts/generate-content.ts

Use this Anthropic API call pattern:
const response = await fetch("https://api.anthropic.com/v1/messages", {
  method: "POST",
  headers: {
    "x-api-key": process.env.ANTHROPIC_API_KEY,
    "anthropic-version": "2023-06-01",
    "content-type": "application/json"
  },
  body: JSON.stringify({
    model: "claude-sonnet-4-20250514",
    max_tokens: 2000,
    messages: [{
      role: "user",
      content: "Generate 20 flashcard Q&As for [category] as a JSON array with question and answer fields only. Return ONLY the JSON array, no other text."
    }]
  })
})

After generating, insert each card into Supabase under the correct category_id.
```

**Validate:** Run the script, watch the logs, confirm new categories and cards appear in Supabase

---

### Which option to use

| Option | Best for | Time to set up |
|---|---|---|
| Option 1 | Quick start, get data in fast | 5 mins |
| Option 2 | Organised, repeatable seeding | 15 mins |
| Option 3 | Scaling to 100s of categories | 30 mins setup, automatic after |

> Recommended: Use Option 1 now to get your DB populated, then build Option 3 as an admin tool to keep adding categories later.

---

## Step 3 — Authentication

> Status: Done

```
Add Supabase Auth to the app with:
- Sign up page at /app/signup/page.tsx
- Login page at /app/login/page.tsx
- A useUser() hook in /lib/useUser.ts
- Redirect to /dashboard after login
- A logout button component
- Protect the /dashboard route (redirect to /login if not authenticated)
```

**Validate:** Create an account, log in, get redirected to dashboard, log out works

---

## Step 4 — Core Flashcard Feature

> Status: Done (updated to use categories)

```
Build the flashcard feature:
- /app/dashboard/page.tsx — shows curated category cards (not user decks)
- /app/categories/[id]/page.tsx — shows category detail page
- /app/categories/[id]/study/page.tsx — flashcard flip mode
  (loads cards from category, click to reveal answer,
  mark as "got it" or "needs work")

Connect everything to Supabase. Use Tailwind for styling.
```

**Validate:** Open a category, go through flashcard study mode

---

## Step 5 — Quiz Feature

> Status: Done (updated to use categories)

```
Build the quiz feature:
- /app/categories/[id]/quiz/page.tsx
- Show one question at a time with 4 multiple choice options
- Generate the 3 wrong options randomly from other cards in the same category
- Show correct/wrong feedback after each answer
- Show a final score screen at the end
- Save the quiz result to the quiz_results table in Supabase
```

**Validate:** Complete a full quiz, check that the result is saved in Supabase

---

## Step 6 — Premium Plan with Stripe

> Status: Pending — next step

```
Add Stripe payments for a $5/month premium plan:
- /app/pricing/page.tsx — pricing page showing Free vs Premium features
- /app/api/create-checkout-session/route.ts — Stripe checkout API route
- /app/api/webhook/route.ts — Stripe webhook that updates is_premium
  to true in Supabase after payment
- Free users: can access 3 categories only, locked ones show padlock
- Premium users: all categories unlocked, no restrictions
- Show an "Upgrade to Premium" banner on dashboard for free users

Free vs Premium feature comparison to show on pricing page:
- Free: 3 categories, ads, basic study + quiz
- Premium: all categories, no ads, AI flashcard generator
```

**Validate:** Use Stripe test card `4242 4242 4242 4242`, confirm is_premium updates in Supabase

---

## Step 7 — Ad Placeholders for Free Users

```
Add Google AdSense placeholder banners for free users:
- A banner ad component at /components/AdBanner.tsx
- Show it at the bottom of /dashboard and /study pages
- Hide it completely for premium users
- Add a comment in the component explaining where to paste
  the real AdSense code later
```

**Validate:** Log in as a free user and see the banner, premium users should not see it

---

## Step 8 — Landing Page

```
Build a landing page at /app/page.tsx with:
- Hero section: headline, subheadline, and a "Get started free" CTA button
- Features section: 3 feature highlights (curated flashcards, quizzes, progress tracking)
- Categories preview: show a sample grid of available categories
- Pricing section: Free vs Premium comparison (link to /pricing)
- Simple footer with links
Use Tailwind CSS. Make it clean and modern.
```

**Validate:** Visit localhost:3000, check it looks good on mobile too (use browser dev tools)

---

## Step 8b — Dashboard Animations & Micro-interactions

```
The dashboard UI looks very basic. Please enhance it with smooth
animations and micro-interactions using Framer Motion.

Install framer-motion:
npm install framer-motion

Then apply these animations:

1. DASHBOARD PAGE (/app/dashboard/page.tsx)
   - Staggered entrance animation for category cards
     (each card fades in and slides up with a 0.1s delay between them)
   - Smooth hover effect on category cards
     (slight scale up + border color change)
   - Locked category cards should have a shake animation
     when clicked to signal they are locked
   - Page title and subtitle fade in from top on load

2. CATEGORY CARDS (/components/CategoryCard.tsx)
   - Hover: scale(1.03) with smooth spring transition
   - Tap: scale(0.97) press effect
   - Locked badge should pulse gently to draw attention
   - Progress bar (if showing completion %) should animate
     from 0 to the actual value on mount

3. FLASHCARD STUDY PAGE (/app/categories/[id]/study/page.tsx)
   - Card flip animation using rotateY (3D flip effect)
     when user clicks to reveal answer
   - Slide out left when marked "needs work"
   - Slide out right when marked "got it"
   - Next card slides in from the right

4. QUIZ PAGE (/app/categories/[id]/quiz/page.tsx)
   - Correct answer: green flash + checkmark animation
   - Wrong answer: red flash + shake animation on the wrong option
   - Score screen: count-up animation for the final score number
   - Progress bar animates smoothly between questions

5. GENERAL
   - Page transitions: fade in on every route change
   - Add a loading skeleton animation for cards
     while data is fetching from Supabase

Use spring animations where possible for a natural feel.
Keep all animations under 400ms so the app feels snappy not slow.
```

**Validate:** Check each animation works — card flip, stagger entrance, quiz feedback, locked shake

### Bonus — Confetti on Quiz Completion (Optional)

```
Add a confetti animation when the user completes a quiz
with a score above 80%. Use the canvas-confetti package.

npm install canvas-confetti
npm install --save-dev @types/canvas-confetti

Trigger it on the score screen in /app/categories/[id]/quiz/page.tsx
when score / total >= 0.8
```

**Validate:** Score above 80% on a quiz and confirm confetti fires

---

## Step 9 — Deploy to Vercel

```
Prepare the app for deployment:
- Create a .env.example file listing all required environment variables
- Add a README.md with setup instructions
- Check for any hardcoded values that should be env variables
- Make sure npm run build passes with no errors

Then tell me exactly which environment variables I need to add in Vercel.
```

**Validate:** `npm run build` completes with no errors

---

## Step 10 — AI Flashcard Generator (Premium Feature)

```
Add an AI-powered flashcard generator using the Anthropic API
as a premium-only feature:

- /app/categories/[id]/generate/page.tsx — a textarea where the user
  pastes their notes or text to generate extra practice cards
- /app/api/generate-cards/route.ts — API route that calls the
  Anthropic API and returns flashcards as JSON
- Parse the AI response and auto-save cards under the selected category
- Show a loading state while cards are being generated
- Only allow access if is_premium is true, otherwise show
  an "Upgrade to unlock" message

Use this API call pattern:
const response = await fetch("https://api.anthropic.com/v1/messages", {
  method: "POST",
  headers: {
    "x-api-key": process.env.ANTHROPIC_API_KEY,
    "anthropic-version": "2023-06-01",
    "content-type": "application/json"
  },
  body: JSON.stringify({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1000,
    messages: [{
      role: "user",
      content: `Generate 5 flashcards from this text as a JSON array
      with "question" and "answer" fields only.
      Return ONLY the JSON array, no other text: ${userNotes}`
    }]
  })
})
```

**Validate:** Paste a paragraph of text, confirm 5 flashcards are generated and saved to the category

---

## Updated App Flow

```
Old flow:
Home → Login → Dashboard → Create Deck → Add Cards → Study/Quiz

New flow:
Home → Login → Dashboard → Browse Categories → Pick One → Study/Quiz
                                             → Locked?  → Upgrade to Premium
```

---

## Environment Variables

Create a `.env.local` file in your project root with these values:

```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Stripe
STRIPE_SECRET_KEY=your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# Anthropic
ANTHROPIC_API_KEY=your_anthropic_api_key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Troubleshooting Prompt

If anything breaks, paste this into Claude Code:

```
Something is not working. Here is the error:
[paste your error message here]

This happened when I was trying to:
[describe what you were doing]

Please fix it and explain what was wrong.
```

---

## Useful Resources

- Supabase dashboard: https://supabase.com/dashboard
- Stripe test cards: https://stripe.com/docs/testing
- Anthropic API docs: https://docs.anthropic.com
- Vercel deployment: https://vercel.com/new
- Claude Code docs: https://docs.anthropic.com/claude-code
