# Owner decisions (Mostafa), 21 Dec 2026

Answers to section 2 of PLAN.md so far. Anything not listed here uses the plan's default.

| ID | Decision |
| --- | --- |
| Hosting | Move from Vercel (Hobby plan, which doesn't allow commercial use) to Cloudflare Workers now, in Phase 1. |
| Phase 1 scope | Remove and add everything exactly as the plan says. |
| M1, M4 | Plan defaults: no prices yet. Products are shown with "Ask for price". |
| M12 | **Keep** football and fan items in the shop (owner's decision, overriding the plan's default). |
| M13 | No photos yet: renders labelled "Illustrative example" until real photos arrive. |
| M14 | Default kept: Arabic if the browser lists Arabic, otherwise English. |

## Phase 1 notes
- Header button says "Get a price" (not "Upload your file") until real upload exists in Phase 2.
- "Track order" is left out of the navigation until Phase 2 builds tracking.
- Analytics: own funnel counter (`/api/e` → D1), plus `/api/stats?key=…` for a 14-day summary. Set `STATS_KEY` in Cloudflare.
- Illustrative renders come from a three.js scene (kept outside the repo); swap in real photos via `src/lib/catalog.ts`.
