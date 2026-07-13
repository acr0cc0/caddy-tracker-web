# Caddy Tracker Web

Mobile-friendly React + Vite + Tailwind CSS version of Caddy Tracker.

## Features

- Add caddy loops with name, date, and money earned.
- Stores sessions in browser `localStorage` with the same session schema as the iOS JSON data:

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
- Uses the existing `logo.png` as favicon and mobile home-screen icon.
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

## Deploy to Netlify

1. Push this folder to a GitHub repository.
2. In Netlify, choose **Add new site** and import the repository.
3. Use these build settings:
   - Base directory: `CaddyTrackerWeb`
   - Build command: `npm run build`
   - Publish directory: `CaddyTrackerWeb/dist`
4. Deploy.

For drag-and-drop deployment, run `npm run build` locally and drop the generated `dist` folder into Netlify.

This project also includes `netlify.toml`, so if Netlify detects `CaddyTrackerWeb` as the site root it will automatically use `npm run build` and publish `dist`.
