# Portfolio QA Lab

A small Amiio-style demo app for AI real-estate operations. It combines portfolio dashboards, asset drilldowns, document extraction review, an AI question panel, and data-quality / SQL audit checks backed by a local SQLite database.

## Works On Another PC / USB Copy

- If you clone or copy the whole folder to another PC, the app will still work.
- The SQLite database is auto-created on first startup if `data/portfolio.db` is missing.
- If you copy the existing `data/portfolio.db` file by USB, your local uploaded-document metadata will come with it.
- If you push to GitHub, the DB file stays local because it is ignored by Git.

## Requirements

- Node.js 25+ recommended, because this project uses the built-in `node:sqlite` module.
- Or Docker Desktop if you want to run the containerized version.

## Run

```powershell
node .\server.js
```

Then open `http://localhost:3000`.

The app auto-creates and seeds a SQLite file on first startup. By default that file is stored at `data/portfolio.db` and is ignored by Git.

### Optional runtime settings

```powershell
$env:HOST='0.0.0.0'
$env:PORT='3000'
$env:DB_PATH='C:\path\to\portfolio.db'
node .\server.js
```

## Verify

```powershell
node --check .\server.js
node --check .\public\app.js
node --test --test-isolation=none
```

## Docker

```powershell
docker build -t portfolio-qa-lab .
docker run --rm -p 3000:3000 portfolio-qa-lab
```

The container uses the same SQLite-backed app and exposes a health endpoint at `http://localhost:3000/healthz`.

## Docker Compose

```powershell
docker compose up --build
```

This uses the repo's local `data` folder so the SQLite file stays with the project directory.

## USB Transfer

- Keep a USB-ready zip in `dist/`.
- `dist/` should stay out of Git so GitHub remains clean.
- Copying the whole project folder manually also works.

## Jenkins

`Jenkinsfile` provides a small Linux-agent pipeline that:

- runs syntax checks
- runs the Node test suite
- builds the Docker image
- starts the container and smoke-tests `/healthz` and `/api/app`

## Repo Extras

- `docs/test-strategy.md`
- `docs/bug-reports.md`
- `sql/validation-checks.sql`

## Notes

- `sql/validation-checks.sql` is now aligned to the SQLite demo schema.
- Opening `public/index.html` directly from disk will show a message telling you to run the Node server; the supported demo flow is `http://localhost:3000`.
