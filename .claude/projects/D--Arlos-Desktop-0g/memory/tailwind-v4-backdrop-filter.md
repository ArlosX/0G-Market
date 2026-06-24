---
name: tailwind-v4-backdrop-filter
description: In this Next.js project, raw backdrop-filter in globals.css gets stripped by Tailwind v4's Lightning CSS; use @apply backdrop-blur-* instead
metadata:
  type: project
---

In the 0G tournament project (Next.js 16 + Tailwind v4), writing a raw `backdrop-filter`/`-webkit-backdrop-filter` declaration in `app/globals.css` gets silently stripped by Tailwind v4's Lightning CSS pass — the property never reaches the browser, so glass cards render only as semi-transparent fills with no blur (looks transparent, not frosted glass).

**Why:** Lightning CSS drops the declaration based on browser-target config.

**How to apply:** For frosted-glass / glassmorphism, use Tailwind's own backdrop utilities (e.g. `@apply backdrop-blur-xl backdrop-saturate-150` inside the `.glass` rule, or the classes directly in JSX). These compile to Tailwind's var-based filter and survive the build. Verified via preview: computed `backdrop-filter` becomes `blur(24px) ...` instead of `none`.
