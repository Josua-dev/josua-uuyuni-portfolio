# Josua Uuyuni — Portfolio

Static, dependency-free portfolio. Project content comes from public repositories at https://github.com/Josua-dev.

## Run locally (Windows PowerShell)
    cd josua-uuyuni-portfolio
    npm run dev
Open http://localhost:3000. The intro ("Portfolio of Josua Uuyuni") replays on every load/refresh.

## Edit
- Projects, email, LinkedIn: `assets/js/data.js`
- Page copy: `src/*.html`, then run `python build.py`
- Styles and motion: `assets/css/style.css`; behaviour and intro: `assets/js/main.js`; cover art: `assets/js/art.js`

## Screenshots
Save `assets/img/projects/<slug>.png` and add `image: "assets/img/projects/<slug>.png"` to that project in `data.js`.

## Animation
Respects the OS "reduce motion" setting. On Windows: Settings → Accessibility → Visual effects → Animation effects must be ON.

## Deploy
Push to GitHub and import in Vercel (preset: Other, no build command, output directory `.`).

## Stack marquee
Vanilla port of a shadcn `Marquee` component (`assets/js/logos.js`, `main.js`, `style.css`). The original React/TypeScript files and setup steps are in `react-shadcn/` — see `react-shadcn/SETUP.md`.

## Stack & skills marquee
Logos are generated into `assets/js/stack.js` by `tools/gen-stack.js` (edit the list there, then run `NODE_PATH=<node_modules with react, react-dom, react-icons> node tools/gen-stack.js` and `python build.py`).
