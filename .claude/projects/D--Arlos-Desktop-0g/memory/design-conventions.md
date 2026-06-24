---
name: design-conventions
description: Established visual/design conventions for the 0G prediction-market app — follow these on every new page/component
metadata:
  type: feedback
---

Design conventions agreed with the user for the 0G prediction-market app (UI is fully English, LTR). Apply consistently to every new page and component so earlier mistakes don't repeat.

**Why:** The user iterated many times to land these; re-introducing the old wrong versions wastes their time.

**How to apply:**
- **Glass = neutral frosted, never colored.** Glass surfaces have NO inherent color; they only blur whatever is behind them. Light background → light frosted card. To make a card look colored, put color BEHIND it, never tint the glass itself. (User rejected a dark-tinted glass: a dark card in references only looked dark because its background was dark.)
- **Glass blur must use Tailwind utilities** (`@apply backdrop-blur-xl backdrop-saturate-150`), NOT raw `backdrop-filter` in globals.css — Lightning CSS strips the raw property. See [[tailwind-v4-backdrop-filter]].
- **Buttons:** no seven-color animated ring on buttons. Use the `.btn-iri` class — white with a faint iridescent (toward-rainbow) sheen that shifts on hover. The rainbow ring (`glass-rainbow`) is only for cards, not buttons.
- **Seven-color rainbow** is the accent (`--c1`..`--c7`): used in `rainbow-text` and card borders, dynamic/animated. Base color is white.
- **Background videos:** hero (`/videos/hero.mp4`) plays once and freezes on last frame; loop (`/videos/bg-loop.mp4`) loops site-wide on other pages. Apply a filter to hide low quality (blur ~2.5px + slight saturate/brightness + `scale-105` to avoid blur edges) WITHOUT hiding the background.
- **Cards:** keep them compact — the user repeatedly asked to reduce card height (tight `gap` and vertical padding). Landing description card is lowered (`items-end`) so it clears the hero panda's face.
- **Text:** concise, scannable; the user dislikes em dashes (—) in copy — use plain sentences/periods instead. No inline English in PERSIAN chat replies (code in separate blocks only).
- **next/image logos:** use `unoptimized` + large intrinsic dims + `quality={100}` for crisp logos; if still blurry the source file is low-res.
- **Verify visually when possible**, but the user usually keeps their own `npm run dev` on port 3000 which locks `.next`, so a second preview instance on 3100 crashes. Ask them to close port 3000 if I need to screenshot; otherwise rely on their HMR + their eyes.
- **Before creating any new file, ask the user for its exact path** (project rule).
- **`body` is `flex flex-col` (set in layout.tsx).** A tall scroll spacer or any element meant to add page height MUST have `shrink-0`, otherwise flex shrinks it and the page won't scroll. The landing page (`app/page.tsx`) is a scroll-driven experience: a `fixed` video + `fixed` content card (kept separate so the glass blur survives) plus a `360vh` `shrink-0` spacer; scroll progress drives video `currentTime` and reveals description lines one by one, then the Start button.
