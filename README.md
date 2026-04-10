# IronLog — PWA Workout Tracker

A mobile-first progressive web app for tracking your 6-day workout split.

## Features

- **Plan** — View your weekly program with Week 1/Week 2 progression
- **Log** — Step through exercises, mark sets, auto-save mid-workout
- **Progress** — PR tracking, weight charts, session history

## Quick Start

```bash
npm install
npm run build
npm run preview   # local preview at http://localhost:4173
```

## Deploy to Vercel (Free)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub
3. Click **Import Project** and select this repo
4. Framework preset: **Vite** (auto-detected)
5. Click **Deploy**

That's it — Vercel runs `npm run build` automatically and serves from `dist/`.

## Dev Server

```bash
npm run dev
```

## Tech Stack

- Vite + React
- vite-plugin-pwa (service worker + manifest)
- Recharts (progress charts)
- Lucide React (icons)
- localStorage (all data)
