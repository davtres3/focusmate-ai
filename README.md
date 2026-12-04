# FocusMate AI — Preview 1.0

A responsive, installable Progressive Web App starter for FocusMate AI.

## Features in this preview
- Responsive desktop and mobile layout
- Add, complete and delete tasks
- Work, Personal, Learning and Health categories
- High, Medium and Low priorities
- Optional due dates
- Search, filters and sorting
- Progress dashboard
- On-device priority-based next-task suggestion
- Local browser storage
- PWA manifest and service worker for install/offline app shell

## Run locally
Service workers require localhost or HTTPS. From this folder, run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Install on a phone
Deploy the folder to an HTTPS static host. Open the URL in your mobile browser and use its install option:
- Android/Chrome: browser menu → Install app / Add to Home screen
- iPhone/Safari: Share → Add to Home Screen

Exact wording varies by browser and operating-system version.

## Important limitations
- Tasks are stored in the current browser on the current device. They do not sync between devices.
- The suggestion feature is a local priority rule, not a connected generative AI service.
- There is no account system, cloud database, analytics, payment feature or app-store package yet.
- Google Fonts is optional; a system font fallback is provided.

## Before a public launch
1. Add a backend and authenticated user accounts.
2. Store each user's tasks securely with per-user access controls.
3. Add an AI service through a server-side API. Never put a private API key in browser JavaScript.
4. Add privacy policy, terms, data export and account deletion.
5. Test accessibility, security, backups and mobile browser behavior.
6. Configure a custom domain and production hosting.

This is a starter product, not a finished production service.
