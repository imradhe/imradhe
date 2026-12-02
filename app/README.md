# imradhe.com · MERN

A React application backed by an Express API and MongoDB. Node serves the production client, public files, and AR media on port 8080. PHP, Apache, and MySQL are no longer runtime dependencies.

The original UI, portfolio content, photographs, resume, project images, chat archive, audio and 3D models are retained. The React pages use the original markup and stylesheet versions. The MERN application is on the default branch `main`; the original PHP application is preserved on `legacy-php`.

The landing page also shows the owner's highlighted local post (or newest published post), up to three latest published articles by Radhe from Ping! IIIT Hyderabad, and a singer/songwriter section for Being Human. Ping! is read server-side from its public WordPress author feed, cached for 30 minutes, and backed by a verified article snapshot during outages. Article previews include the original featured image. Local articles accept an optional `image` URL in the post editor or Markdown metadata, falling back to the first image in the article; that image also appears in blog previews and social sharing metadata.

The music section contains only Imagine (Telugu), Imagine (English), Manade Kada Sneham, and Neekai Vechane. Artist and release destinations are recorded in `data/music.json`, sourced from the owner's li.sten.to links and verified platform artist pages. The Telugu Imagine and Neekai Vechane smart links currently have no JioSaavn destination; searches of JioSaavn and its public artist catalog did not verify a direct release URL, so no destination is guessed.

Each song has a `/lyrics/{slug}` page and plain-text source in `content/lyrics/`. The three existing lyric pages were restored from the original `master` branch's `Lyrics/` HTML, retaining the words, line breaks, original dark cover-page styling and writing credits (including Jon Becker for Imagine in English). Neekai Vechane uses its artist-verified Musixmatch lyric source. Exact source URLs are recorded with each song. Original mixed-case lyric URLs redirect to their canonical paths. Music, lyrics, and Ping! previews remain available without MongoDB.

The landing-page music widget uses one standard Spotify embed with a four-song selector. Selecting a song replaces the previous embed and stops its audio; playback starts using Spotify's own control. Each song has a prominent Lyrics button and icon-labelled platform buttons. Only Spotify's frame origin is added to the frame policy.

## Run with Docker

From this directory:

```sh
docker compose up --build -d
docker compose exec web npm run seed
```

Open http://localhost:8080. MongoDB has a persistent named volume and is reachable only on the Compose network. The web port binds to loopback for local use. `docker compose down` stops services and keeps your database volume.

The first seed adds the three original stories and three scenes from `data/legacy-content.json`, derived from the supplied live-site export `db/imradhe.sql`. It does **not** import the unrelated Kautilya database. It also imports valid Markdown filenames from `content/blog/`; `_example.md` is a hidden template. Re-running seed inserts missing records and preserves existing edits. There are no published blog posts in the supplied source.

## Local development

Use Node **22.17 or newer** and a running MongoDB server (MongoDB 7 or 8).

```sh
npm ci
cp .env.example .env
# Set MONGODB_URI to your local MongoDB or Atlas database.
npm run seed
npm run dev
```

Open http://localhost:5173. Vite proxies API and media requests to Express on port 8080. All database access and secrets stay on the server. To use the production client locally:

```sh
npm run build
npm start
```

Then open http://localhost:8080. Building does not require MongoDB. The portfolio, static files and `/health` remain available without a database; database routes respond with 503 until MongoDB is ready.

## Administrator account

1. Register at `/register`, using a password meeting the original form’s validation (at least six characters, with letters, a number, a special character and uppercase letter). Public registration always creates an ordinary user.
2. Promote the existing account from the application directory:

   ```sh
   npm run admin -- you@example.com
   # For Compose:
   docker compose exec web npm run admin -- you@example.com
   ```

3. Log in at `/login` and open `/admin`. The original dashboard, sidebar, story/scene tables, confirmation modals and rich-text forms are retained.

Set `ALLOW_REGISTRATION=false` after creating the accounts you need. No default admin or password is included. The original export contains no user records; old MD5 hashes are intentionally not imported.

Sessions are stored in MongoDB with expiration and an HttpOnly, SameSite=Strict cookie. Passwords use salted scrypt hashes. State-changing authenticated requests require the session’s CSRF token. New sessions rotate the browser’s previous token. Deletes require an explicit UI confirmation and a DELETE request; deleting a story that still has scenes returns 409.

## Content

- Portfolio content is managed in the admin panel: Education, Experience, Projects, Publications (`/admin/entries/...`), About, Skills and Interests pages (`/admin/pages/...`), and Profile links including Google Scholar (`/admin/profile`). Blog posts are under `/admin/posts`.
- `data/portfolio.json` and `data/portfolio-panes.json` are the first-run import only. `npm run seed` copies them into MongoDB when the sections are empty; it never overwrites edits made in the admin panel.
- Blog posts are stored in MongoDB. The protected `/api/admin/posts` API accepts Markdown bodies, descriptions, tags and draft state. The public blog keeps its original UI.
- `content/blog/*.md`: optional import source for new posts. Run `npm run seed` to insert new slugs; update existing posts through the protected posts API.
- `/admin/stories` and `/admin/scenes`: manage story content. Scene IDs are generated as `<storyID>-<act>-<chapter>-<scene>`. Changing these numbers changes the scene URL.
- Scene HTML and rendered blog HTML are sanitized. The browser renders portfolio and archive Markdown without raw HTML.
- `public/assets/`: preserved media and public resources. `media/ar/` contains the large models and is served at `/assets/ar/` without copying them into the Vite bundle.

## Environment

| Variable | Default / purpose |
| --- | --- |
| `PORT` | `8080` |
| `APP_URL` | `http://localhost:8080`; public origin used for canonical links and mutation origin checks |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/imradhe` |
| `NODE_ENV` | Use `production` behind HTTPS to enable secure cookies and HTTPS CSP behavior |
| `TRUST_PROXY` | `0`; use `1` only when the application is reachable through exactly one trusted reverse proxy |
| `ALLOW_REGISTRATION` | `true`; set `false` to close registration |
| `ASR_URL` | Optional AI4Bharat-compatible ASR HTTP inference endpoint |
| `ASR_TOKEN` | Optional bearer token, sent only to that configured endpoint |

The speech-to-text page sends WAV/MP3 audio through `/api/transcribe`. It validates language, size and format, detects the audio’s sample rate, and forwards audio only when submitted. With no configured service it returns an explicit 503 instead of pretending transcription worked. The `/balloon` scratchpad retains its original blank visible page; no embedded bearer credential is shipped.

AR model viewing works on desktop; native AR needs a compatible phone and HTTPS. The isolated marker-video demo loads A-Frame and AR.js from their pinned upstream versions and requires camera permission. Camera/native AR and the external ASR provider need testing on their target devices/services.

## Deploy on Dokploy or another Docker host

Use `app/Dockerfile` with build context `app/`, container port **8080**, and liveness check `/health`. Provide a private MongoDB service or an Atlas URI, `APP_URL=https://imradhe.com`, `NODE_ENV=production`, and the appropriate `TRUST_PROXY` value. The container runs as the unprivileged `node` user.

Run `npm run seed` once in the deployed container’s terminal. Register/promote your admin, then close registration if desired. MongoDB indexes, including unique identifiers and session expiration, are created before the API reports readiness. `/api/health` is the database readiness check (200 when ready, 503 otherwise).

A production deployment needs both the Node container and a persistent MongoDB service. Do not reuse the old PHP/MySQL build settings. Compose defaults to local HTTP development; set production values when adapting it for an HTTPS reverse proxy.

## Verify

```sh
npm run check  # production build, API/content tests against temporary MongoDB, React interaction tests
```

The integration suite starts and stops its own isolated MongoDB process; it never connects to `MONGODB_URI` or a real user database. The first test run may download the MongoDB test binary to `/tmp/imradhe-mongodb-binaries`. Tests cover content migration, role/CSRF enforcement, sessions, CRUD, drafts, HTML sanitization, flag ownership/aggregates, HTTP status and redirect behavior, static-file isolation, outage handling, original account-form behavior, streak rewards, and subtitle timestamps. Browser comparisons also verify the original chess widget and legal dragging.

See [`../docs/MIGRATION.md`](../docs/MIGRATION.md) for all legacy routes and compatibility changes.
