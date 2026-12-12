# LifeOS

One platform, all your goals. A personal dashboard built around five pillars, in plain HTML, CSS and JavaScript (no build step).

## Run locally

Serve the repository with a local HTTP server (for example, `python3 -m http.server 8000`), then open `http://localhost:8000`.

## Project structure

```text
front-end-project/
├── index.html                  # Welcome page
├── pages/
│   ├── personal-growth.html
│   └── reading.html
├── assets/
│   ├── css/
│   │   ├── tokens.css          # colors, dark/light variables, base
│   │   ├── layout.css          # sidebar, header, stat cards, grid
│   │   ├── components.css      # buttons, dialogs
│   │   ├── personal-growth.css # page-specific styles
│   │   ├── reading.css         # reading page styles
│   │   └── welcome.css         # splash screen
│   ├── js/
│   │   ├── storage.js          # localStorage helper
│   │   ├── icons.js            # SVG icon set
│   │   ├── theme.js            # dark / light toggle
│   │   ├── nav.js              # sidebar menu
│   │   ├── personal-growth.js  # goals, habits, weekly review, progress
│   │   ├── utils.js            # DOM, local date, escaping
│   │   └── reading.js          # library, goals, journal
│   └── img/
│       └── favicon.svg
├── .gitignore
└── README.md
```

## Adding a new page

1. Copy `pages/personal-growth.html` and set `<body data-page="...">`.
2. Add its own `assets/css/<page>.css` and `assets/js/<page>.js`.
3. In `assets/js/nav.js`, replace the `#` of that page with its file name.

## Roadmap

- [x] Welcome page
- [x] Personal Growth (interactive, saved in the browser)
- [x] Dark / light theme
- [ ] Productivity & Education
- [ ] Health & Wellness
- [x] Reading & Entertainment
- [ ] Spiritual Life
