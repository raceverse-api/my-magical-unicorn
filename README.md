# My Magical Unicorn — Rainbow Valley

An original, completely free, ad-free magical unicorn care game designed for young children playing on iPad and Android tablets.

## Tech Stack
- **React 19 + TypeScript** — Responsive tablet UI shell, menus, settings, and accessibility overlays
- **Phaser 3** — Interactive 2D game scenes, layered modular Unicorn character rig, organic idle animations, and spatial touch interactions
- **Vite** — Fast local dev server and optimized production builds
- **IndexedDB + Service Worker + Web App Manifest** — Automatic local saving and offline-capable PWA installation

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Tests
```bash
npm run test
npm run build
npm run preview
```

## Deploy to Vercel
1. Push this repository to GitHub.
2. Import the repository in Vercel (zero-config Vite preset; `vercel.json` configures `sw.js` and `manifest.webmanifest` headers).
3. Deploy — no backend, database, or environment variables required.

## Installing on Tablets (PWA)
- **iPad (Safari):** Open the deployed URL in Safari, tap **Share**, then tap **Add to Home Screen**.
- **Android Tablet (Chrome):** Open the deployed URL in Chrome, tap the menu, and choose **Install App** or **Add to Home Screen**.
