# Khombisa — Digital Adoption Platform Demo

**Khombisa** (*"show"* in isiZulu) is a clickable Digital Adoption Platform (DAP) demo layered on top of a simulated HR workspace (**Demo HR**). It guides Employees and Managers live inside software while they use it — across page transitions, contextual beacons, role-scoped onboarding checklists, and adoption telemetry.

## Highlights

- **Clear Layer Separation:** **Demo HR** uses a light architectural Bento Studio workspace (`#F6F6F7` / `#FFFFFF`), while **Khombisa** floats distinctly on top in nested matte carbon (`#0D0E11` / `#15171C`) with a single flat accent colour (`#F04E32`) and geometric `K` brand mark.
- **Bilingual (`EN | ZU`) Overlay Layer:** Instant English / isiZulu toggle across Khombisa's own tooltips, welcome modals, checklist, beacons, and help panel while Demo HR remains in English.
- **Cross-Page Interactive Walkthroughs (`driver.js`):** Multi-step guided tours (`Step X of Y`, `Back`, `Next`, `Skip`, and direct **`Next guide →`** chaining) that persist smoothly across Next.js route changes (`/` ↔ `/leave/new`).
- **Contextual Help:** Pulsing `?` beacons next to key fields and actions plus route- and role-aware contextual tip banners.
- **Role-Based Onboarding & Feedback:** Separate **Employee** and **Manager** welcome prompts, auto-ticking 4-item onboarding checklists, `"You've got this."` completion cards with thumbs up/down ratings, `"Suggested for you"` page recommendations, and `"Can't find it?"` People Ops support.
- **Manager Adoption Analytics (`Sample data`):** Guides started & completed, completion rate, step-by-step drop-off funnel, **Where users struggle + Suggested action**, and **Most Searched Help Topics**.

## Tech Stack

- React 19, Next.js 16 (App Router), TypeScript
- Tailwind CSS v4, `shadcn/ui` (Radix UI primitives), `lucide-react`
- `driver.js`

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel

1. Push this repository to GitHub.
2. Import the GitHub repository in [Vercel](https://vercel.com/new) — Vercel detects Next.js at the root automatically with zero configuration needed.
