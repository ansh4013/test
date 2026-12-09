# Websites, search (SEO) and AI answers (GEO)

## Add or delete a website

1. Open **`sites.html`** (on your phone is fine).
2. **+ Add website**: name, address, a one-line description, keywords, and (only if true) a location. Save.
3. Paste the two snippets it shows into that website: the **counter line** (before `</body>`) and the **search tags** (inside `<head>`).
4. To remove a site: **Delete**. It disappears from the ranking, dashboard, status page, live counters, sitemap, `llms.txt` and its search page.

Everything reads one list (`analysis-sites.js`), so no other file needs editing. You always keep at least one site.

### Make it work on every device (one-time, 5 minutes)
1. Supabase -> SQL Editor -> run **`sites.sql`** (first replace `CHANGE_ME@example.com` with your email).
2. Supabase -> Authentication -> add yourself as a user, then turn **off** "Allow new users to sign up".
3. `sites.html` -> Settings -> paste the project URL + anon key -> **Connect & load** -> sign in.
4. GitHub repo -> Settings -> Secrets and variables -> Actions -> **Variables**: `SUPABASE_ANON_KEY` (and `SUPABASE_URL`). Optional secret `INDEXNOW_KEY` (any 8-64 letters/numbers) pings Bing/Yandex after each deploy.
5. Move `github-pages-deploy.yml` to `.github/workflows/deploy.yml`.

Without Supabase it still works: changes live in your browser; use Settings -> **Download analysis-sites-data.js**, upload it to the repo, and the deploy rebuilds everything.

Changes appear instantly for you, and for visitors after the next deploy (every 3 hours, on every push, or press **Run workflow** on GitHub).

## What gets generated (`node build-seo.js`, automatic on deploy)

| File | Purpose |
|---|---|
| `sitemap.xml` | Every public page, one per site |
| `robots.txt` | Allows Google, Bing and the AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended...) |
| `llms.txt`, `llms-full.txt` | Plain-text summary for AI assistants |
| `sites-directory.html` | One public page listing all your sites (schema.org ItemList) |
| `site-<id>.html` | One page per site: title, description, FAQ, location, JSON-LD |
| Search tags in `dashboard.html`, `discipline.html`... | Title, description, canonical, social preview, JSON-LD, geo tags |

Private pages (`analysis-workspace.html`, login, `sites.html`) are `noindex`.

## Being honest about "first in search"

Nobody can guarantee position 1. Google and AI engines rank by competition, links from other sites, content and time. What this setup does is remove everything that blocks you and add everything that helps:

- **Crawlable**: sitemap, robots, canonical tags, no login wall for crawlers (`nexora-gate.js` now lets search bots through; before, they were sent to the login page and your real site could never be indexed).
- **Understandable**: titles, descriptions, JSON-LD (Person/Organization, WebSite/WebApplication, FAQPage, Place).
- **GEO** has two meanings, both covered. *Generative-engine optimisation*: FAQ answers, `llms.txt`, open AI crawlers, clear facts. *Geographic targeting*: country/city/coordinates, `areaServed`, hreflang, `geo.*` meta. Fill a location only if the site really serves a place.

Things only you can do, and they matter most:
1. **Google Search Console** (and Bing Webmaster Tools): add `https://ansh4013.github.io/dashboard/` as a URL-prefix property, submit `sitemap.xml`. Do the same for `https://ansh4013.github.io/aichatbot-/`.
2. **Each site needs its own sitemap and tags** because they live in different repos. Use the "Get found" snippet from `sites.html` in each site's `<head>`. A sitemap can only list URLs under its own folder.
3. **`robots.txt` only works at the root of a host.** On `ansh4013.github.io` that is the `ansh4013.github.io` repo, not `/dashboard/`. Copy `robots.txt` there (Sitemap lines included).
4. **Get real links**: link between your sites, put the links in your GitHub profile/repo descriptions and social profiles, share on communities. This is the biggest ranking factor.
5. **A custom domain** (e.g. `nexora.ai`) beats a `github.io` sub-path for ranking and for being recognised as one brand.
6. Write real, useful content and FAQs; keep pages fast.

Expect weeks, not hours, before results show.
