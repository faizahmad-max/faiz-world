# FAIZ WORLD — From Boisar to Beyond

Interactive miniature 3D portfolio website for **Faiz Ahmad** (Final-year B.E. CSE — AI & ML student at Theem College of Engineering, Boisar, University of Mumbai).

## Features

- **Three Ways to Experience**:
  1. **Explore My World** — Free orthographic isometric exploration across four handcrafted districts.
  2. **Take a Journey** — Guided Mumbai Local train story travelling along a continuous `CatmullRomCurve3` railway loop through Boisar, Campus, Tech City, and Mumbai.
  3. **View My Work** — Fast, recruiter-friendly portfolio and printable resume view (with WebGL fallback).
- **Four Interconnected Districts**:
  - **01. Boisar (The Beginning)** — Residential apartment (`My Home`), Boisar Station, Cutting Chai stall, local shops, cricket pitch, level crossing, coconut palms, auto-rickshaws, wandering street dog.
  - **02. The Engineering Campus (The Learning Phase)** — Theem College of Engineering, Computer Lab (Technical Skills), sports court, canteen, college bus, walking students.
  - **03. Technology City (The Building Phase)** — Dedicated landmarks for **AI Research Lab**, **Startup Tower (StartupsCult)**, **Cybersecurity HQ (SecureMailScope)**, **AI Idea Validator Studio**, **MahaAI Innovation Centre**, and **Hackathon Arena (Smart India Hackathon)**.
  - **04. Mumbai (The Future)** — Waterfront promenade, cable-stayed harbour bridge, boats, **Future Office (Helipad)**, and **Contact Tower**.
- **Day, Sunset & Night Modes** — Smooth 3.5s atmospheric lighting, starfield, glowing moon, illuminated windows, streetlamps, headlights, and railway signals (persisted in `localStorage`).
- **Shareable Project URLs** — `/project/:slug` opens full case studies directly via React Router.
- **11 Interactive Secrets** — Train horn, auto-rickshaw drive, dog tail wag, chai steam, avatar waves, cricket shot, harbour boat sail, satellite dish spin, computer lab boot, moon-to-day switch, and FA logo home reset.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Editing Portfolio Content & Replacing Assets

All personal details, education, skills, districts, and project case studies live in one structured file:

- `src/data/portfolioData.ts`

To attach your own files without touching code:

1. Create `public/assets/` in the project root.
2. Add your photograph at `public/assets/faiz-photo.jpg` (automatically replaces the monogram in About & Recruiter views).
3. Add your resume PDF at `public/assets/Faiz_Ahmad_Resume.pdf` (optional).
4. Set `PORTFOLIO_PROFILE.links.email` in `src/data/portfolioData.ts` when ready.
5. To swap the procedural 3D avatar with a custom rigged `.glb` model, drop `public/assets/faiz-avatar.glb` and load it inside `src/scene/character/FaizAvatar.tsx` using `useGLTF('/assets/faiz-avatar.glb')`.

## Vercel Deployment

1. Push this repository to GitHub (or deploy via `vercel` CLI).
2. Framework preset: **Vite** (`npm run build`, output directory `dist`).
3. `vercel.json` is already configured with SPA rewrites so `/project/:slug` URLs work directly on refresh.
