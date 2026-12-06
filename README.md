# MySihat

A beginner-friendly 3D biometric wellbeing, nutrition, and fitness companion for university students and communities in Malaysia.

> MySihat does **not** diagnose illness or injury. Daily wellbeing, recovery, BMI/BMR, and nutrition figures are educational estimates only.

## Features

- **Onboarding & Profile:** Guided setup with estimated daily targets, editable biometric overrides, weight check-ins, and a clearly labelled Carlos demo preset.
- **Overview:** Greeting and date context, single primary next action, habit streak header badge + strip above the 3D body, rotatable 3D body with 11 muscle groups (plus accessible text-list view), separated **Guideline Colour** and **Muscle Information** panels, Daily Wellbeing Indicator breakdown, and optional daily check-in (sleep, energy, pain/discomfort).
- **Activity (Exercise):** 3D recovery map, set-by-set tracking with previous-set reference, pause/resume/reset rest timer, educational progression/deload/unready-muscle recommendations, overlap warnings, animated 3D movement guides, and expandable beginner training explanations.
- **Nutrition (Food):** Macronutrients, Malaysia Sugar Guard, image-based Add Food tabs (Recommendations, demo Voice Log, demo FoodScan, Presets / Smart Add), **Chat with Sihat-I** (Gemini-powered food recommendation assistant), and meal-grouped food diary.
- **Services:** Community and campus health service navigation templates (clearly marked where university-specific details still require verification) plus Malaysia `999` emergency guidance.

## Run it

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev      # starts Express + Vite dev server on port 3000
npm run lint     # TypeScript type-check (tsc --noEmit)
npm test         # Vitest unit tests
npm run build    # production build in dist/
```

Set `GEMINI_API_KEY` in the environment (see `.env.example`) to enable **Chat with Sihat-I** (`/api/sihat-chat`).

## How the numbers work

| Item | Rule |
|---|---|
| Daily Wellbeing Indicator | Recovery × 0.50 + Protein completion × 0.30 + Sugar adherence × 0.20. Sugar counts only after food is logged that day. |
| Calories | Mifflin-St Jeor (sex is not collected, so the `-78` midpoint constant is used) × activity, ±300 kcal by goal, minimum 1500. No deficit if BMI < 18.5. |
| Protein | 1.2–1.8 g per kg body weight, by goal |
| Recovery | 2–3 base days per muscle, up to 25% longer when protein is low |
| Muscle colours | Ready (`#176B52`), Recovering (`#D99A32`), Recovery Needed (`#C94C4C`), Untrained (`#94A39D`) |
| Recommendations | Deload (`2 × 12`) after 3 × 15 peak if fatigue/readiness warrants; Reduce (`2 × 10`) when target muscles are still recovering; Progressive overload (`+2.5kg`) when ready and protein ≥ 80%. |

## Data, AI & Demo Transparency

- **Local storage:** Profile, food diary, workouts, check-ins, and streaks are stored locally in browser `localStorage` (`mysihat-state-v1`). No cloud account or database sync is used.
- **Chat with Sihat-I:** Uses the server-side `/api/sihat-chat` Express endpoint calling `@google/genai` (`gemini-4-hydrogen`) when `GEMINI_API_KEY` is configured.
- **Voice Log & FoodScan:** Demo features using the built-in local dataset (`src/data/foods.ts`) and 3 fictional packaged demo items—not connected to a commercial food database.
- **Services:** University service cards are templates pending verified campus clinic/dietitian/gym addresses, hours, and contacts.
- **3D body & movement animations:** Simplified educational illustrations, not medical anatomy or clinical coaching references.

## Project layout

```
server.ts        Express + Vite server and /api/sihat-chat Gemini endpoint
src/
  assets/images/ generated UI images for Add Food method cards
  data/          foods, exercises, muscles, demo seed
  lib/           calculations, shared state, voice parser, tests
  components/    3D body, movement player, add-food modal, Sihat-I chat, UI parts
  pages/         onboarding, overview, exercise, food, services, profile
```

Built with React, TypeScript, Tailwind CSS, Three.js (`@react-three/fiber`), Lucide, Express, `@google/genai`, and Vite.
