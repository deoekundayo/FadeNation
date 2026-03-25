# Fade Nation — Website

Static marketing and booking site for **Fade Nation** barbershop: a single-page landing experience plus a multi-step appointment flow. No build step or server is required to view or edit the site.

## What’s included

| Area | Description |
|------|-------------|
| **Home** (`index.html`) | Hero, services grid (multi-select), about/hours/address, horizontal **gallery** with lightbox, reviews, footer. |
| **Booking** (`booking.html`) | Step-by-step wizard: services (up to 4), barber, calendar date, time slots, and confirmation. |
| **Styles** (`styles.css`) | Shared layout, responsive navigation, gallery, lightbox, and booking UI. |
| **Scripts** | `script.js` — nav, services → booking handoff, gallery lightbox. `booking.js` — wizard state, calendar, slots. |
| **Assets** (`assets/`) | Logo (`Fade_nation_logo.png`) and gallery images (burst fade, hard part, afro taper, braids, etc.). |

## File layout

```
Fade Nation/
├── index.html       # Landing page
├── booking.html     # Appointment booking
├── styles.css       # All styles
├── script.js        # Home page behavior
├── booking.js       # Booking wizard
├── README.md        # This file
└── assets/          # Images (logo + gallery)
```

## Features (high level)

- **Responsive header** with sticky nav and mobile menu.
- **Services** cards can be selected on the home page; **Continue** can pass selected services into booking via query string (`?services=...&step=2`).
- **Gallery** with a modal lightbox: arrow buttons, **left/right click zones** on the photo, keyboard arrows, swipe, and close via **×**, **backdrop**, or **click outside the image** (caption/panel chrome).
- **Booking** uses client-side hours and a generated calendar; submission is handled in the page (no backend is bundled here).

## Running locally

From this folder, any static file server works. Examples:

```bash
cd "Fade Nation"
python3 -m http.server 8080
```

Then open `http://localhost:8080/index.html` in your browser.

You can also open `index.html` directly in a browser; some features behave best over `http://` (e.g. consistent behavior with paths and assets).

## Publishing to GitHub

1. **Create a new repository** on [GitHub](https://github.com/new) (e.g. `fade-nation-website`). Do **not** add a README, `.gitignore`, or license if you already have files locally (avoids merge conflicts).

2. In a terminal, from this project folder:

   ```bash
   cd "/path/to/Fade Nation"
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git branch -M main
   git push -u origin main
   ```

   Use your real GitHub username and repository name. If you use SSH: `git@github.com:YOUR_USERNAME/YOUR_REPO.git`.

3. **Optional — GitHub Pages**: In the repo on GitHub, go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**. After a minute, the site will be at `https://YOUR_USERNAME.github.io/YOUR_REPO/`.

## Customizing

- **Logo**: replace `assets/Fade_nation_logo.png` (keep the same filename or update paths in `index.html` and `booking.html`).
- **Gallery**: add or change tiles in `index.html` (`data-gallery-src` / `data-gallery-label`) and matching styles under `.tile.*` in `styles.css` if you add new categories.
- **Shop details**: address, hours, and copy live in `index.html` (and related sections in `booking.html` where duplicated).

## Tech notes

- Plain **HTML5**, **CSS3**, and **vanilla JavaScript** (no frameworks).
- Fonts load from **Google Fonts** (Rajdhani, Teko).
- One gallery image on the home page may load from an external URL (Drop Fade); the rest are local files under `assets/`.

---

© Fade Nation — Where Style Meets Precision
