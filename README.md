# LifeOS

One platform, all your goals. A personal dashboard built around five pillars, in plain HTML, CSS and JavaScript (no build step).

## Run locally

Serve the repository with a local HTTP server (for example, `python3 -m http.server 8000`), then open `http://localhost:8000`.

## Project structure

```text
lifeos-app/
├── index.html                  # Welcome page → Accueil
├── pages/
│   ├── home.html               # read-only overview of saved pillar data
│   ├── personal-growth.html
│   ├── reading.html
│   ├── spiritual.html
│   ├── health.html
│   ├── productivity.html
│   └── settings.html
├── assets/
│   ├── css/
│   │   ├── tokens.css          # colors, dark/light variables, base
│   │   ├── layout.css          # sidebar, header, stat cards, grid
│   │   ├── components.css      # buttons, dialogs
│   │   ├── personal-growth.css # page-specific styles
│   │   ├── reading.css         # reading page styles
│   │   ├── spiritual.css       # spiritual page styles
│   │   ├── health.css          # health page styles
│   │   ├── productivity.css    # productivity page styles
│   │   ├── home.css            # overview page styles
│   │   ├── settings.css        # preferences page styles
│   │   └── welcome.css         # splash screen
│   ├── js/
│   │   ├── storage.js          # localStorage helper
│   │   ├── aurora.js           # visual effects only (aurora background, reveal, glow)
│   │   ├── icons.js            # SVG icon set
│   │   ├── theme.js            # dark / light toggle
│   │   ├── nav.js              # sidebar menu
│   │   ├── personal-growth.js  # goals, habits, weekly review, progress
│   │   ├── utils.js            # DOM, local date, escaping
│   │   ├── reading.js          # library, goals, journal
│   │   ├── spiritual.js        # prayers, Quran, spiritual goals
│   │   ├── health.js           # hydration, sleep, activity
│   │   ├── health-tips.js      # daily wellness tips
│   │   ├── productivity.js     # Pomodoro, tasks, calendar and deadlines
│   │   ├── home.js             # read-only overview
│   │   ├── settings.js         # appearance, local backups and resets
│   │   └── quotes.js           # offline daily French quote
│   └── img/
│       └── favicon.svg
├── .gitignore
└── README.md
```

## Visual design and covers

LifeOS uses the "Aurora" theme: an animated aurora background, glass cards, one accent colour per pillar and light/dark modes, with Fraunces and Instrument Sans (system fallbacks). Shared styles live in `tokens.css`, `layout.css` and `components.css`; `aurora.js` only adds visual effects (background, card reveal, pointer glow) and never touches data. Animations respect the system "reduce motion" setting. Optional ISBNs load covers from Open Library; example books use reference editions. If a cover is missing or offline, a typographic cover remains. The cover service receives the ISBN and normal connection metadata, not reading notes or progress. Reading data stays in localStorage.

## Local data and preferences

Settings supports system, light and dark modes, versioned JSON export/import for LifeOS keys only, and confirmed individual pillar resets. Restore replaces saved LifeOS data; close other LifeOS tabs before restoring or resetting. Backups are unencrypted and should be kept private. Unsaved demo content is not included; a reset clears records and keeps default habit labels or tracker targets where applicable.

## Adding a new page

1. Copy `pages/personal-growth.html` and set `<body data-page="...">`.
2. Add its own `assets/css/<page>.css` and `assets/js/<page>.js`.
3. In `assets/js/nav.js`, replace the `#` of that page with its file name.

## Roadmap

- [x] Welcome page and Accueil dashboard
- [x] Personal Growth (interactive, saved in the browser)
- [x] Dark / light theme
- [x] Productivity & Education (Pomodoro, tasks, calendar and deadlines)
- [x] Health & Wellness (manual tracking and daily tips)
- [x] Reading & Entertainment (daily French quote)
- [x] Spiritual Life (static dated Casablanca prayer times; verse requires internet)

- [x] Settings (appearance, JSON backup and individual resets)
