# AI Answer QA Dashboard

**What do AI assistants tell shoppers about online stores — and how often are they wrong?**

Shoppers increasingly ask AI assistants (ChatGPT, Gemini, Claude, Perplexity…) about
products before buying: prices, stock, sizing, delivery, returns, compatibility.
When the assistant gets it wrong, the store loses the sale or eats a return — and
usually never finds out. This dashboard is a tool for recording those checks
systematically: ask a shopper-style question, compare the answer against the
store's own pages, score the verdict and severity, and keep the evidence.

Built by [Saransh Sharma](https://github.com/saranshxddd), B.Tech Computer
Engineering student at Manipal Institute of Technology, Bengaluru, alongside
hands-on AI mystery-shopper QA testing of small online stores.

## Status

**v0.1 — local-first MVP (December 2026).** Everything runs in the browser:
records are stored in `localStorage`, and the app ships with clearly-labelled
demo records using fictional stores so the dashboard can be explored immediately.
Supabase (auth, Postgres, screenshot storage) is **not connected yet** — see the
roadmap below. No real store evidence is included in the demo data.

## Features

- **Test records** — add, edit and delete AI shopping tests with store, store URL,
  AI assistant, shopper question, assistant answer, verdict
  (correct / partly correct / wrong), error category, severity 1–5, notes,
  source/evidence link and date. Form validation included.
- **Error categories** — wrong price, wrong stock, wrong sizing, delivery,
  returns, compatibility, product recommendation, policy, other.
- **Analytics** — total tests, wrong/partly-wrong rate, average severity,
  breakdowns by AI assistant and by error category, and recent high-severity
  (4–5) issues.
- **Search & filters** — full-text search plus filters by store, assistant,
  verdict and category.
- **Export** — download the filtered records as CSV.
- **Report view** — print-friendly summary table (use the browser's print dialog
  to save as PDF).
- **Demo data** — seeded fictional records, labelled in the UI and in exports,
  removable in one click.

## Tech stack

- [Next.js](https://nextjs.org) (App Router) + React + TypeScript
- Plain CSS (no UI framework, no heavy dependencies)
- `localStorage` persistence for the MVP

## Run locally

Requires Node.js 18.18+ (developed on Node 24).

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Other scripts:

```bash
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

## Roadmap

1. **Supabase backend** — Postgres schema for stores and test records, replacing
   `localStorage`; row-level security so each user sees only their own tests.
2. **Authentication** — Supabase Auth (email + GitHub login).
3. **Screenshot evidence** — upload answer screenshots to Supabase Storage and
   attach them to test records.
4. **Shareable store reports** — a public read-only report link per store,
   generated from its test records.
5. **Deploy on Vercel** — live demo link, plus screenshots and a short demo video.
6. **Later ideas** — scheduled re-tests of the same question over time, severity
   trends per store, and CSV/JSON import of existing test evidence.

## Project brief

The original idea, motivation and four-week build plan are in
[`PROJECT_BRIEF.md`](./PROJECT_BRIEF.md).
