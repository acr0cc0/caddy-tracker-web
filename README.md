# Caddy Tracker Web

Mobile-friendly React + Vite + Tailwind CSS version of Caddy Tracker.
- Stores all data locally in the browser. View the demo here:
  https://caddytracker.netlify.app/

## Features

- Add caddy loops with name, date, and money earned.
- Stores sessions in browser `localStorage` with session schema:

```json
[
  {
    "id": "uuid",
    "name": "Player name",
    "date": "2026-07-13T00:00:00.000Z",
    "moneyEarned": 120
  }
]
```

- Calculates total money earned and average per session.
- Calculates rolling 1-week and 1-month totals and averages.
- Displays searchable history by name or `yyyy-mm-dd` date.
- Includes a web app manifest so it can be added to a phone home screen.

## Local Development

```bash
npm install
npm run dev
```

Vite will print a local URL, usually `http://localhost:5173`.

## Production Build

```bash
npm run build
npm run preview
```

The production output is written to `dist`.
