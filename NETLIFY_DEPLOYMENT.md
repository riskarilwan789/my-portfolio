# Netlify Static Deployment Guide — Riska Rilwan Portfolio

This project is a **100% frontend-only static React + Vite application** with zero backend server or database dependencies.

## Netlify Build Settings (`netlify.toml`)
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Node version:** `22`
- **SPA routing:** `/*` → `/index.html` (`200`)

## Static Features Included
- **Portfolio Content & Assets:** All profile details, profile photo, skills, 3 projects, learning journey, achievements, and resume PDF (`Riska_Resume.pdf`) are bundled statically.
- **Resume Download:** Works directly via static PDF download (`href="/assets/aistudio/Riska_Resume_69a089b1.pdf" download="Riska_Resume.pdf"`).
- **Contact Form:** Configured with **Netlify Forms** (`name="contact"` + `data-netlify="true"`), so form submissions go directly to your Netlify site's **Forms** dashboard with no backend required.
- **Theme Toggle & Animations:** Dark Mode (default) and Light Mode toggle (`localStorage`) plus all scroll/hover/typing animations work natively in the browser.

## Deploy Steps
1. Push this repository to GitHub/GitLab/Bitbucket (or drag-and-drop the `dist/` folder in Netlify).
2. Connect the repository in Netlify — `netlify.toml` automatically sets `npm run build` and `dist`.
3. No backend server, database, or environment variables are required.
