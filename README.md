# StoryForge Studio — Anime & Story Season Builder

**Live app: https://storyforge-studio-nu.vercel.app**

**Forge a complete original anime or story season in seconds.** Pick a genre, setting, hero type,
twist level and episode count — StoryForge Studio instantly generates title ideas, a logline, main
characters with traits, flaws, gifts and arcs, an episode-by-episode outline with cliffhangers and
music moods, plus a downloadable poster-style title card.

![StoryForge Studio hero preview](docs/images/preview-hero.png)

![Episode guide preview](docs/images/preview-episodes.png)

> Preview images are rendered from a real generated plan (seed 2026). Try the live app for the full interactive UI.

## Features

- **5 genres** — Psychological Thriller, Fantasy, Romance, Sci-Fi, Slice of Life, each with its own
  tone, themes, music moods and poster palette
- **12 settings, 8 hero archetypes**, low/medium/high twist levels, 1–24 episodes
- **Full season plan** — 3 title ideas, logline, 5 characters with arcs, every episode with a beat,
  a cliffhanger and a music mood; a structured twist lands at the three-quarter mark and the finale
  mirrors episode one
- **Downloadable poster card** (1200×675 PNG, canvas-rendered in your genre's palette)
- **Randomise everything** in one click; **seedable generation** — the same seed always reproduces
  the same plan, so a plan can be shared by its seed
- **Save plans** in your browser (localStorage), **copy or export** the full plan as text
- **100% client-side** — vanilla HTML/CSS/JS, no build step, no API keys, no sign-up, works offline
  after load; nothing you create leaves your browser
- Dark cinematic premium UI, fully responsive

## How it works

`generator.js` is a combinational generation engine over rich built-in creative banks (settings,
hero archetypes, character roles/traits/arcs, episode beats, cliffhangers, themes, music moods),
driven by a seedable mulberry32 RNG. The same file runs in the browser and in Node, which is how
the test suite exercises it.

## Run locally

```bash
git clone https://github.com/abhistorm/storyforge-studio.git
cd storyforge-studio
# open index.html in a browser, or serve it:
npx serve .
```

## Tests

```bash
node test.js   # 10/10 passing
```

Tests assert: requested episode counts (1/8/12/24), every episode has title/beat/cliffhanger/music,
5 unique characters with full trait/flaw/gift/arc, 3 unique titles, same-seed reproducibility,
different seeds differ, all genres generate, high-twist placement, text export, and that chosen
setting/hero type are respected.

## Tech stack

Vanilla HTML/CSS/JavaScript · Canvas API (poster card) · localStorage · deployed on Vercel

## Licence

MIT — generated story plans are original and free to use and adapt, including commercially.
