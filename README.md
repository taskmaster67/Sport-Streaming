# Ciel Stream

Live sports streaming and scores UI (cricket, kabaddi, football, hockey, badminton, motorsport) built with React 19, Vite 8 and Tailwind CSS 4. All match data is mock data in `src/data/`; live scores are simulated by `src/utils/liveEngine.ts`.

## Run locally

Prerequisite: Node.js 20+

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint     # TypeScript typecheck
npm run build    # production build to dist/
```

## Notes

- **Routing** uses hash URLs (`#/live`, `#/tournaments/ipl`, `?watch=<matchId>`) so it works on any static host without rewrite rules. See `src/hooks/useHashRoute.ts`.
- **Images** live in `public/images/` as WebP in two widths (`name.webp` at 1600px, `name-640.webp` at 640px). Reference them as `/images/<name>.webp`; `MatchArtwork` builds the `srcset` automatically.
- **Modals** share focus trapping, scroll locking and Escape handling through `src/hooks/useModal.ts`.
- **Colours** come from the theme tokens in `src/index.css` (`bg-canvas`, `bg-surface`, `text-text-secondary`, …).
- Before deploying, set the `og:image` / `twitter:image` URLs in `index.html` to absolute URLs on your domain.
