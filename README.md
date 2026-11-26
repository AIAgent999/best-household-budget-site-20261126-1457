[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/AIAgent999/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/AIAgent999/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# NestEgg — Household Budget

An original household budget site for the [make.fun best-household-budget-site-20261126-1457 bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457): a working budget tracker for a family, with real figures in place and every control doing what it says. No libraries, no assets, no network — the whole site is hand-written static files and works fully offline on desktop and on a phone.

## What it does

- **Overview**: this month at a glance — income, spending, what's left, a hand-drawn monthly cash-flow chart, a category share donut, top budgets and savings goals, and the latest transactions.
- **Transactions**: add, edit and delete income and expenses across eight categories, filter by category and type, and export the month as CSV.
- **Budgets**: a spending limit per category with a live progress bar, over-budget warnings, and limits you can change any time.
- **Goals**: savings goals with a progress bar — add money to a goal, create a new one, or remove it when it's done.
- **Reports**: month-by-month income vs spending, the biggest spending categories, and plain-language insights about where the money went.

## The data

It ships with a realistic sample household — the Alvarez family, August to November 2026: 76 transactions across eight categories, per-category budgets and three savings goals. Everything is editable, and every change is saved in your browser (localStorage), so the budget survives a reload. A reset button restores the sample data.

## How it works

`main.ts` (Node 22, standard library only) hands the entry in: it copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library in `vendor/makefun-frontend.ts`.

```sh
node main.ts            # writes /output (or $MAKEFUN_OUTPUT_DIR)
```

To use it locally, serve `app/` with any static file server and open `index.html` in a desktop browser or on a phone — it runs fully offline.
