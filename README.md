# Alex V Ajith — Portfolio & Work Tracker

Live static portfolio and career work tracker hosted on GitHub Pages: **[darkar18.github.io/Portfolio](https://darkar18.github.io/Portfolio/)**

## Why This Repo Is Structured This Way
- **Single source of truth:** All projects, papers, workshops, milestones, and links live in [`data/works.json`](data/works.json) — no duplicated HTML/JS cards.
- **Shareable deep links:** Every work opens at `#work/<slug>` (for example `#work/prathidhwani-mcp` or `#work/springer-gan-paper`) so links can be pasted straight into job applications and LinkedIn DMs.
- **Living GitHub stats:** [`.github/workflows/sync-github.yml`](.github/workflows/sync-github.yml) runs [`scripts/sync_github.py`](scripts/sync_github.py) every Monday to update [`data/github-stats.json`](data/github-stats.json) with fresh stars, forks, and last-push timestamps.
- **Job-search ready:** Direct CV PDF download (`assets/Alex_V_Ajith_CV.pdf`), verified Springer DOI link, absolute Open Graph card (`assets/og-card.jpg`), JSON-LD `Person` schema, `robots.txt`, and `sitemap.xml`.

## Updating Your Works
1. Open [`data/works.json`](data/works.json).
2. Add or edit an entry inside `"works"` (set `id`, `title`, `type`, `category`, `status`, `year`, `summary`, `highlights`, `stack`, optional `repo`, and `links`).
3. Add a timeline entry inside `"milestones"` if it should appear in the chronological Build & Career Log.
4. Commit and push to `master` — GitHub Pages rebuilds automatically.

## Enabling Free Visitor & Click Analytics (Optional)
GitHub Pages has no built-in analytics. To measure recruiter traffic and CV downloads without cookies:
1. Create a free [GoatCounter](https://www.goatcounter.com/) site (or Cloudflare Web Analytics beacon).
2. In [`index.html`](index.html), uncomment the GoatCounter `<script>` tag near the bottom and replace `YOUR_CODE` with your site code.
3. Click events (`cv_download`, `email_copy`, `work_open`, `work_share_copy`, `social_click`) are already wired inside `script.js`.

## Updating Your CV PDF
Replace [`assets/Alex_V_Ajith_CV.pdf`](assets/Alex_V_Ajith_CV.pdf) keeping the same filename so all existing links stay valid.
