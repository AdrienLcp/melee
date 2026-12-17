# 04 — Pinch and pan that feel native

> « Le pinch est pas ouf (dans Atlas, je crois que y en a que dans ce jeu là,
> mais à vérifier), on pourrait pas utiliser le onCapture et tout ? »

## Where it is

Two pinches, no library, hand-written pointer events:

- **Atlas**: `useMapGestures` (`apps/game/src/presentation/components/use-map-gestures.ts`,
  used in `world-map.tsx:233`), maths in `apps/game/src/helpers/map-view.ts`
  (`pinched` `:114`, `zoomedAround`, `clampedScale` `:50`). It already uses
  `setPointerCapture` (`:90`), a map of pointer ids, focal-point zoom, a pinch
  falling back to a pan when a finger lifts (`:192-199`), ctrl+wheel for a
  trackpad (`:211-230`) and `touch-action: none` (`world-map.sass:46`).
  Pointer capture is there: it is not what is missing.
- **À l'échelle**: `usePinch` in `apps/game/src/features/player/scale-seat.tsx:33-77`
  — no pointer capture, `onPointerLeave` ends the gesture, measures |ΔY| only,
  applies step by step (errors pile up), touch only.

## Likely causes, to confirm in a browser before fixing

1. **The reveal map gives the gesture away**: `.map-reveal .surface { touch-action: pan-y }`
   (`player-round.sass:668-670`). The browser claims any vertical drift and
   cancels the pointers mid-pinch. Most likely the main bug.
2. **A React render per pointer move**: `setView` (`use-eased-map-view.ts:36-47`)
   re-renders the whole `WorldMap` SVG each event, no rAF batching. Write the
   transform on the `<g>` through a ref during the gesture, commit the view to
   state on release.
3. **Stale start view**: `onPointerDown` reads `view` from the last render
   (`:96`), so a pinch begun during an ease or a fast pan jumps. Read the live
   view from the ref.
4. No momentum on release; maybe a low zoom cap (`DEEPEST_MAP_WIDTH_PX / map.width`,
   `map-view.ts:53-56`). Lower priority.

À l'échelle: pointer capture, distance by the straight-line gap between the two
pointers measured against the gesture's start (not step by step), mouse wheel
for a laptop (a laptop joins the same way — never assume the device).

## Check

The built-in browser cannot pinch: drive two pointers with Playwright's CDP
`Input.dispatchTouchEvent` (two touch points), on the play map and the reveal
map, and log every cancelled pointer. Unit tests for any maths moved into
`map-view.ts`. Adrien tests the feel on his phone; do not wait for it.
