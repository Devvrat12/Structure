# ⬡ Structure

> Paste a project structure in JSON, YAML, or plain text — download a ZIP with all folders and files scaffolded instantly.

![Structure](https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react)
![Node](https://img.shields.io/badge/Node-20-339933?style=flat-square&logo=node.js)
![License](https://img.shields.io/badge/license-MIT-c8f069?style=flat-square)

---

## Features

- **3 input formats** — JSON, YAML, and indented text
- **Live tree preview** — see your folder structure before downloading
- **Instant ZIP** — download a fully scaffolded project in one click
- **Works offline** — browser-side fallback parser + JSZip, no API required
- **Deploy anywhere** — Vercel (frontend), Railway/Render (backend), or Docker

---

## Input Formats

### JSON
```json
{
  "my-app": {
    "src": {
      "components": {
        "Button.jsx": "",
        "Navbar.jsx": ""
      },
      "App.jsx": "",
      "main.jsx": ""
    },
    "package.json": "",
    "README.md": ""
  }
}
```

### YAML
```yaml
my-app:
  src:
    components:
      Button.jsx:
      Navbar.jsx:
    App.jsx:
    main.jsx:
  package.json:
  README.md:
```

### Indented Text
```
my-app/
  src/
    components/
      Button.jsx
      Navbar.jsx
    App.jsx
    main.jsx
  package.json
  README.md
```

**Rules:**
- Keys/entries with a `.` in the name are treated as **files**
- Keys with `null` or empty string values are treated as **files**
- Everything else is a **folder**
- In text format, lines ending with `/` are folders

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Install & Run

```bash
# Clone the repo
git clone https://github.com/yourname/structure.git
cd structure

# Install all dependencies (root + workspaces)
npm install

# Run both frontend and backend in dev mode
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:3001

---

## Project Structure

```
structure/
├── frontend/                  # React + Vite
│   ├── src/
│   │   ├── App.jsx            # Root component
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── Editor.jsx     # Input panel
│   │   │   └── TreePreview.jsx # Output panel
│   │   ├── utils/
│   │   │   ├── localParser.js # Browser-side fallback
│   │   │   └── examples.js    # Example structures
│   │   └── index.css
│   ├── public/
│   │   └── favicon.svg
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── vercel.json
│   └── vite.config.js
│
├── backend/                   # Express API
│   ├── src/
│   │   └── index.js           # /parse, /generate, /health
│   ├── Dockerfile
│   ├── railway.toml
│   └── render.yaml
│
├── docker-compose.yml
└── package.json               # npm workspaces
```

---

## Deployment

### Option 1 — Frontend Only (Vercel)

The frontend works entirely in the browser — no backend needed.

```bash
cd frontend
npx vercel deploy
```

Set `VITE_API_URL` to empty string or leave unset for browser-only mode.

### Option 2 — Backend on Railway

```bash
cd backend
# Push to GitHub, then connect repo to Railway
# Railway auto-detects Node and uses railway.toml
```

Set `VITE_API_URL=https://your-api.railway.app` in Vercel env vars.

### Option 3 — Backend on Render

Import `backend/render.yaml` in Render dashboard or connect your GitHub repo.

### Option 4 — Full Stack with Docker

```bash
docker-compose up --build
```

- Frontend: http://localhost:5173
- API: http://localhost:3001

Pass a custom API URL at build time:

```bash
docker-compose build --build-arg VITE_API_URL=https://your-api.com
```

---

## API Reference

### `POST /parse`
Parse a structure string into a flat file list.

**Body:**
```json
{
  "input": "{ ... }",
  "format": "json" | "yaml" | "text"
}
```

**Response:**
```json
{
  "items": [
    { "path": "my-app/src/", "type": "folder" },
    { "path": "my-app/src/App.jsx", "type": "file", "content": "" }
  ]
}
```

### `POST /generate`
Generate and stream a ZIP file.

**Body:**
```json
{
  "items": [ ... ]
}
```

**Response:** `application/zip` binary stream

### `GET /health`
Returns `{ "ok": true }` — used for health checks.

---

## License

MIT
