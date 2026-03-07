# Render Cron Jobs Setup

The backend uses a **hybrid job pipeline**: Kaggle dataset import for base data and Google Jobs scraping for live updates. Render Cron Jobs run these scripts periodically.

## Pipeline Overview

1. **Kaggle Dataset Import (base data)** – `npm run dataset:import`  
   Imports from `server/datasets/jobs_dataset.csv` into MongoDB. Run once or on a schedule to seed/refresh bulk data.

2. **Google Jobs Scraper (daily updates)** – `npm run scrape:google`  
   Puppeteer-based scraper for live job listings (software engineer, data analyst, digital marketing, product manager, ai engineer, business analyst).

3. **Legacy full scraper** – `npm run scrape:jobs`  
   Runs the service pipeline (Google Jobs + optional dataset source).

4. **Skill extraction** – `npm run skills:extract`  
   Extracts skills for jobs that don’t have them.

## Prerequisites

- Backend deployed on Render
- MongoDB Atlas connection (same `MONGODB_URI` / `MONGO_URI` as main API)
- Environment variables set in Render Dashboard

## Cron Jobs Configuration

Create Cron Jobs in your Render dashboard.

### Cron Job 1: Kaggle dataset import (optional, e.g. weekly)

| Setting      | Value                 |
| ------------ | --------------------- |
| **Name**     | Import Kaggle Dataset |
| **Command**  | `npm run dataset:import` |
| **Schedule** | `0 0 * * 0`           |

Runs once per week (Sunday 00:00 UTC). Ensure `datasets/jobs_dataset.csv` is in the repo or mounted.

### Cron Job 2: Google Jobs scraping (daily)

| Setting      | Value                |
| ------------ | -------------------- |
| **Name**     | Scrape Google Jobs   |
| **Command**  | `npm run scrape:google` |
| **Schedule** | `0 */12 * * *`       |

Runs at **00:00** and **12:00** every day (UTC).

### Cron Job 3: Skill extraction

| Setting      | Value                  |
| ------------ | ---------------------- |
| **Name**     | Extract Skills         |
| **Command**  | `npm run skills:extract` |
| **Schedule** | `30 */12 * * *`        |

Runs at **00:30** and **12:30** every day (UTC).

## Environment Variables

Ensure both Cron Jobs have the same environment variables as your main backend service:

- `MONGODB_URI` – MongoDB Atlas connection string (required)
- Any other variables required by the scripts (e.g. `GROQ_API_KEY` if used)

## Behavior

1. Each Cron Job runs in a separate container.
2. Scripts connect to MongoDB Atlas, perform their work, log progress, then exit.
3. `mongoose.connection.close()` is called so processes exit cleanly.
4. Scripts are independent of the Express server; no API server is started.

## Example Logs

**Kaggle dataset import:**
```
[SCRAPER] Starting Kaggle dataset import
[SCRAPER] Imported 1500 jobs
```

**Google Jobs scraping:**
```
[SCRAPER] Starting Google Jobs scraping
[SCRAPER] software engineer fetched 20 jobs
[SCRAPER] data analyst fetched 18 jobs
...
[SCRAPER] Inserted 95 jobs
```

**Skill extraction:**
```
[SKILLS] Starting skill extraction...
[SKILLS] Updated jobs: 98
[SKILLS] Completed.
```

---

## Optional APIs (future)

If you add API keys to `.env`, the app can support optional job sources (to be wired in code):

- **SerpAPI** (Google Jobs API) – `SERPAPI_KEY`
- **Adzuna Jobs API** – `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`
- **RapidAPI Job APIs** (e.g. JSearch) – `JSEARCH_API_KEY`, `JSEARCH_API_HOST`

Only set these if you intend to use the corresponding integrations; the hybrid pipeline works without them.
