# HackOn — Deployment Guide

Production deployment guide for the **HackOn** platform.

> **Architecture**: React SPA (Vite) + Express REST API + PostgreSQL (Prisma ORM)

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Project Structure](#project-structure)
3. [Environment Variables](#environment-variables)
4. [Database Setup](#database-setup)
5. [Backend Deployment](#backend-deployment)
6. [Frontend Deployment](#frontend-deployment)
7. [Platform-Specific Guides](#platform-specific-guides)
8. [Post-Deployment Checklist](#post-deployment-checklist)

---

## Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- **PostgreSQL** database (local or cloud-hosted)

---

## Project Structure

```
hackathon/
├── src/                  # React frontend (Vite)
├── server/               # Express backend
│   ├── prisma/           # Prisma schema & seed
│   └── src/              # Controllers, routes, middleware
├── dist/                 # Frontend production build (generated)
├── .env.example          # Frontend env template
├── render.yaml           # Render Blueprint config for backend
├── vercel.json           # Vercel SPA routing & Vite build config
├── vite.config.js        # Vite configuration
├── server/.env.example   # Backend env template
└── DEPLOY.md             # This file
```

---

## Environment Variables

### Backend (`server/.env`)

Copy `server/.env.example` to `server/.env` and fill in production values:

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port (many hosts set this automatically) | `5000` |
| `NODE_ENV` | Must be `production` for deploys | `production` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/hackon?sslmode=require` |
| `JWT_SECRET` | 64+ character random secret for signing tokens | (see below) |
| `JWT_EXPIRES_IN` | Token expiration duration | `7d` |
| `CLIENT_URL` | Deployed frontend URL (for CORS) | `https://hackon.vercel.app` |

**Generate a secure JWT secret:**

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Frontend

The frontend reads **one** build-time variable:

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend API base URL (no trailing slash) | `https://hackon-api.railway.app/api` |

Set this **before running `npm run build`**, either in a `.env.production` file at the project root, or as a shell / platform environment variable.

If the frontend and backend are served from the **same origin** (e.g. the backend also serves `dist/`), you can omit `VITE_API_URL` — it defaults to `/api`.

---

## Database Setup

### 1. Provision a PostgreSQL Database

Use any PostgreSQL provider:

| Provider | Free Tier | Connection String Format |
|---|---|---|
| **Neon** | 0.5 GB | `postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/hackon?sslmode=require` |
| **Supabase** | 500 MB | `postgresql://postgres:pass@db.xxx.supabase.co:5432/postgres` |
| **Railway** | Trial credits | `postgresql://postgres:pass@xxx.railway.app:5432/railway` |
| **Local** | Unlimited | `postgresql://postgres:pass@localhost:5432/hackon` |

### 2. Apply the Schema

From the `server/` directory:

```bash
# Apply all Prisma schema models to the database
npx prisma db push
```

For production with migration history:

```bash
# Create and apply a migration
npx prisma migrate deploy
```

### 3. Seed Sample Data (Optional)

```bash
npm run prisma:seed
```

This creates a demo user (`builder@hackon.dev` / `password123`), sample hackathons, and Solo Arena challenges.

---

## Backend Deployment

### Build & Start

```bash
cd server
npm install          # Installs dependencies + runs postinstall (prisma generate)
npm start            # Starts the production Express server
```

The backend:
- Listens on the `PORT` env var (defaults to `5000`)
- Accepts CORS requests only from `CLIENT_URL`
- Validates that `JWT_SECRET` and `DATABASE_URL` are set when `NODE_ENV=production`
- Handles `SIGTERM` and `SIGINT` for graceful shutdown (compatible with Railway, Render, Fly.io, Heroku)

### Health Check

```
GET /             → API info
GET /api/health   → { status: "ok", timestamp: "..." }
```

---

## Frontend Deployment

### Build

```bash
# From the project root
npm install
VITE_API_URL=https://your-backend-url.com/api npm run build
```

On Windows (PowerShell):

```powershell
$env:VITE_API_URL="https://your-backend-url.com/api"
npm run build
```

This generates a static site in `dist/`.

### Serve

Deploy `dist/` to any static hosting provider:

- **Vercel** — auto-detects Vite; set `VITE_API_URL` in project settings
- **Netlify** — set build command to `npm run build`, publish directory to `dist/`
- **Cloudflare Pages** — same as Netlify
- **GitHub Pages** — push `dist/` contents

> **SPA Routing**: Since this is a single-page app with client-side routing, `vercel.json` is included at the root so Vercel rewrites all routes to `index.html`.

---

## Platform-Specific Guides

### Recommended Stack: Neon + Render + Vercel

Follow this order so URLs and CORS match on the first try:

1. **Database on Neon**
   - Create a project on [neon.tech](https://neon.tech) and copy the pooled/direct PostgreSQL connection string (`?sslmode=require`).
2. **Backend on Render (uses `render.yaml`)**
   - Push this repository to GitHub (`.gitignore` excludes `.env` and `node_modules`).
   - On [render.com](https://render.com), choose **New → Blueprint** (or **New → Web Service** with **Root Directory**: `server`, **Build Command**: `npm install && npx prisma db push`, **Start Command**: `npm start`).
   - Set environment variables:
     - `NODE_ENV=production`
     - `DATABASE_URL` (your Neon connection string)
     - `JWT_SECRET` (auto-generated by `render.yaml`, or generate with Node `crypto`)
     - `CLIENT_URL` (temporarily `http://localhost:5173`, then update to your Vercel URL after step 3)
   - Verify `https://<your-render-service>.onrender.com/api/health` returns `{ "status": "ok" }`.
   - *(Optional)* Seed sample data once from Render Shell: `npm run prisma:seed`.
3. **Frontend on Vercel (uses `vercel.json`)**
   - Import the GitHub repo on [vercel.com](https://vercel.com) (Framework preset: **Vite**).
   - Add environment variable: `VITE_API_URL=https://<your-render-service>.onrender.com/api`
   - Deploy and copy your live Vercel URL (e.g. `https://hackon-app.vercel.app`).
4. **Finalize CORS on Render**
   - In Render → Environment, set `CLIENT_URL=https://<your-vercel-domain>.vercel.app` (no trailing slash needed; comma-separated origins are also supported) and let Render redeploy.

### Railway (Alternative Backend + Database)

1. Create a new project on [railway.app](https://railway.app)
2. Add a **PostgreSQL** plugin → copy the `DATABASE_URL`
3. Add a **Node.js** service → point it to the `server/` directory:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Set environment variables in the Railway dashboard:
   - `NODE_ENV=production`
   - `DATABASE_URL` (from step 2)
   - `JWT_SECRET` (generate one)
   - `CLIENT_URL=https://your-frontend-url.com`
5. After deploy: run `npx prisma db push` via Railway's shell

### Vercel (Frontend)

1. Import the GitHub repo on [vercel.com](https://vercel.com)
2. Framework preset: **Vite**
3. Set environment variable: `VITE_API_URL=https://your-railway-backend.up.railway.app/api`
4. Deploy

### Render (Manual Web Service without Blueprint)

1. Create a new **Web Service** on [render.com](https://render.com)
2. **Root Directory**: `server`
3. **Build Command**: `npm install && npx prisma db push`
4. **Start Command**: `npm start`
5. **Health Check Path**: `/api/health`
6. Add environment variables (`NODE_ENV`, `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`)

### Same-Origin Deploy (Backend Serves Frontend)

If you want a single deployment, the backend can serve the built frontend:

```js
// Add to server.js before the 404 handler:
const path = require('path');
app.use(express.static(path.join(__dirname, '../../dist')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../dist/index.html'));
});
```

Then omit `VITE_API_URL` (it defaults to `/api`), build the frontend, and deploy the entire project as one service.

---

## Post-Deployment Checklist

- [ ] `NODE_ENV` is set to `production`
- [ ] `JWT_SECRET` is a unique, strong random string (not a placeholder)
- [ ] `DATABASE_URL` points to your production PostgreSQL database
- [ ] `CLIENT_URL` matches your deployed frontend origin exactly
- [ ] `VITE_API_URL` is set for the frontend build
- [ ] Database schema is applied (`npx prisma db push` or `npx prisma migrate deploy`)
- [ ] `GET /api/health` returns `{ status: "ok" }`
- [ ] Frontend loads and can communicate with the backend
- [ ] User registration and login work
- [ ] `.env` files are **not** committed to Git (check `.gitignore`)
- [ ] HTTPS is enabled on both frontend and backend URLs
