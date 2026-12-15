# Marquee — React / shadcn version

The live portfolio is static HTML/CSS/JS (no React, Tailwind or TypeScript),
so the marquee on the site is a faithful vanilla port in
`assets/js/main.js` + `assets/js/logos.js` + the STACK MARQUEE section of
`assets/css/style.css`. Use the files in this folder if you move the
portfolio to Next.js (e.g. your `josua-portfolio` repo).

## 1. Create a project with shadcn, Tailwind and TypeScript (Windows PowerShell)
    npx create-next-app@latest josua-portfolio-next --typescript --tailwind --eslint --app --src-dir=false --import-alias "@/*"
    cd josua-portfolio-next
    npx shadcn@latest init
    npm install clsx tailwind-merge

`shadcn init` creates `components.json`, `lib/utils.ts` (the `cn` helper)
and sets the component alias to `@/components/ui`.

## 2. Why `components/ui`
shadcn's CLI installs and updates every component into the path in
`components.json` → `aliases.ui` (default `@/components/ui`). The component
imports `@/lib/utils`, and the demo imports `@/components/ui/marquee`. Keeping
that folder means the imports resolve without edits, future
`npx shadcn add …` components land beside it, and primitive UI stays
separate from page-level components.

## 3. Copy files
    components/ui/marquee.tsx        -> components/ui/marquee.tsx
    lib/utils.ts                     -> lib/utils.ts (skip if shadcn created it)
    components/stack-marquee.tsx     -> components/stack-marquee.tsx
    tailwind.config.extend.js        -> merge into tailwind.config.js theme.extend
    app/globals.extend.css           -> append to app/globals.css

Tailwind v4 projects (no tailwind.config.js) — add to globals.css instead:
    @theme {
      --animate-marquee: marquee var(--duration, 30s) linear infinite;
      --animate-marquee-reverse: marquee-reverse var(--duration, 30s) linear infinite;
    }
    @keyframes marquee { to { transform: translateX(-50%); } }
    @keyframes marquee-reverse { from { transform: translateX(-50%); } to { transform: translateX(0); } }

## 4. Use it
    import { StackMarquee } from "@/components/stack-marquee"
    <StackMarquee />

    npm run dev

## Notes
- `animate-marquee-reverse` is referenced by marquee.tsx but was missing
  from the supplied config; it is added above.
- The `--sky-400/500` variables are added as requested but are not used by
  the marquee itself.

# PressureTypeHero — React / shadcn version

The live portfolio hero is a faithful vanilla port of this component in
`assets/js/main.js` (`startPressure`) + the PRESSURE TYPE section of
`assets/css/style.css`, using a variable Inter Tight (weights 200–900).
Use the files here if you move the portfolio to Next.js.

## 1. Install the Motion dependency
    npm install motion

## 2. Copy files
    components/ui/pressure-type-hero.tsx   -> components/ui/pressure-type-hero.tsx
    components/pressure-hero.tsx           -> components/pressure-hero.tsx

`pressure-type-hero.tsx` is copied verbatim, including its local `cn`
helper, so it needs no `@/lib/utils` import. PressureTypeHero is
left-aligned by design; the static site centers the same effect.

## 3. Variable font (required)
The weight animation needs a variable font. Load Inter at every weight —
either the `@import` inside `pressure-hero.tsx`, or preferably
`next/font/google` in `app/layout.tsx`:

    import { Inter } from "next/font/google"
    const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

## 4. Use it
    import { PressureHero } from "@/components/pressure-hero"
    <PressureHero />

    npm run dev

Notes:
- `title` is the part whose letters gain weight near the cursor;
  `accent` ("digital solutions.") renders static, in serif italic.
- No eyebrow is passed: the "Software developer — Windhoek, Namibia"
  pill was removed from the live hero.
