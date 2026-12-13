# LifeOS

One platform, all your goals. A personal dashboard built around five pillars, in plain HTML, CSS and JavaScript (no build step).

## Run locally

Serve the repository with a local HTTP server (for example, `python3 -m http.server 8000`), then open `http://localhost:8000`.

## Project structure

```text
lifeos-app/
├── index.html                  # Welcome page
├── pages/
│   ├── personal-growth.html
│   ├── reading.html
│   ├── spiritual.html
│   ├── health.html
│   └── productivity.html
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
│   │   └── welcome.css         # splash screen
│   ├── js/
│   │   ├── storage.js          # localStorage helper
│   │   ├── icons.js            # SVG icon set
│   │   ├── theme.js            # dark / light toggle
│   │   ├── nav.js              # sidebar menu
│   │   ├── personal-growth.js  # goals, habits, weekly review, progress
│   │   ├── utils.js            # DOM, local date, escaping
│   │   ├── reading.js          # library, goals, journal
│   │   ├── spiritual.js        # prayers, Quran, spiritual goals
│   │   ├── health.js           # hydration, sleep, activity
│   │   ├── health-tips.js      # daily wellness tips
│   │   └── productivity.js     # Pomodoro, tasks, calendar and deadlines
│   └── img/
│       └── favicon.svg
├── .gitignore
└── README.md
```

## Visual design and covers

LifeOS uses an editorial paper-and-ink theme, with Fraunces and Instrument Sans (system fallbacks). Optional ISBNs load covers from Open Library; example books use reference editions. If a cover is missing or offline, a typographic cover remains. The cover service receives the ISBN and normal connection metadata, not reading notes or progress. Reading data stays in localStorage.

## Adding a new page

1. Copy `pages/personal-growth.html` and set `<body data-page="...">`.
2. Add its own `assets/css/<page>.css` and `assets/js/<page>.js`.
3. In `assets/js/nav.js`, replace the `#` of that page with its file name.

## Roadmap

- [x] Welcome page
- [x] Personal Growth (interactive, saved in the browser)
- [x] Dark / light theme
- [x] Productivity & Education (Pomodoro, tasks, calendar and deadlines)
- [x] Health & Wellness (manual tracking and daily tips)
- [x] Reading & Entertainment
- [x] Spiritual Life (static dated Casablanca prayer times; verse requires internet)
