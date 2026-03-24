# 세탁의달인 POS (Vercel + Supabase)

Standalone POS application for laundry shops. Built with Vite + React + TypeScript + Supabase.

## Local Development

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5174`.

## Deploy to Vercel

1. Push this repo to GitHub
2. Import the repo in [Vercel](https://vercel.com)
3. Set environment variables (see below)
4. Deploy

Vercel auto-detects Vite projects. The `vercel.json` file handles SPA routing.

## Environment Variables

Set these in Vercel (Settings > Environment Variables) or in a local `.env` file:

| Variable | Description | Required |
|---|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL | Yes |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous/public key | Yes |

Copy `.env.example` to `.env` and fill in values for local development.

## Configure for a New Shop

1. Open the app in a browser
2. On first launch you will be redirected to `/setup`
3. Enter the shop code (e.g. `SHOP-001`) that was created in the Supabase `shops` table
4. The app verifies the code and saves the shop configuration to localStorage
5. You are then redirected to the mode selection screen

To reconfigure, navigate to `/setup` or click the settings button on the mode selection page.

## Architecture

- **Kiosk Mode** (`/kiosk`): Self-service customer ordering with attract screen, category-based item selection, and order submission
- **Staff Mode** (`/staff`): Staff PIN login, item preset search, customer management, and order processing
- **Setup** (`/setup`): Initial shop configuration via shop code lookup

All API calls go directly to Supabase (no Express backend needed). The `src/lib/api.ts` file provides legacy-compatible `get()` and `post()` wrappers that route to Supabase queries internally.
