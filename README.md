# RecruitIQ — Frontend

React frontend for RecruitIQ, an AI-powered talent pipeline manager for HR teams.

## Tech Stack

| | |
|---|---|
| Framework | React 19 + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS + ShadCN UI (Radix primitives) |
| Data Fetching | TanStack React Query v5 |
| HTTP Client | Axios |
| Charts | Recharts |
| Routing | React Router v7 |

## Project Structure

```
src/
├── api/
│   └── index.ts           # Axios instance + all API calls
├── components/
│   ├── ui/                # ShadCN UI primitives
│   ├── Layout.tsx         # App shell with sidebar navigation
│   ├── StatusBadge.tsx    # Candidate status pill
│   └── UploadModal.tsx    # CV upload dialog
├── pages/
│   ├── DashboardPage.tsx  # Stats overview + pipeline chart
│   ├── CandidatesPage.tsx # Candidate list with search & filters
│   ├── CandidateDetailPage.tsx  # Profile, notes, status history, CV preview
│   ├── TalentPoolPage.tsx # On Hold candidates
│   ├── JDMatchPage.tsx    # AI job description matching
│   └── AISearchPage.tsx   # Natural language search
├── types/
│   └── index.ts           # Shared TypeScript interfaces
└── main.tsx
```

## Pages & Features

| Page | Route | Description |
|------|-------|-------------|
| Dashboard | `/` | Pipeline stats, status breakdown chart, recent uploads |
| Candidates | `/candidates` | Search, filter by status/skill/role, upload CV, export CSV |
| Candidate Detail | `/candidates/:id` | Full profile, skills, education, notes, activity log, CV preview & download |
| Talent Pool | `/talent-pool` | Filtered view of On Hold candidates |
| JD Match | `/jd-match` | Paste a job description, get AI match scores for all candidates |
| AI Search | `/ai-search` | Natural language search (e.g. "React devs with 5+ years") |

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_URL=http://localhost:5000/api
```

For production, set this to your deployed backend URL:

```env
VITE_API_URL=https://your-backend.onrender.com/api
```

## Local Development

```bash
npm install
cp .env.example .env   # set VITE_API_URL
npm run dev            # http://localhost:5173
```

## Production Build

```bash
npm run build    # outputs to dist/
npm run preview  # preview the production build locally
```

## Deployment (Netlify / Vercel / Render Static)

**Netlify / Vercel:**

| Field | Value |
|---|---|
| Build Command | `npm run build` |
| Publish Directory | `dist` |

Add environment variable:
```
VITE_API_URL=https://your-backend.onrender.com/api
```

**SPA routing** — add a `_redirects` file in `public/` for Netlify:

```
/*  /index.html  200
```

For Vercel this is handled automatically.
