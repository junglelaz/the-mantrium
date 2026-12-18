## 18 December 2026 · Loading, rendering and orb movement

- The hall and deep links preload their own application bundles. The original modules remain the editable source.
- The opening tree uses a losslessly packed payload with the original GLB as fallback. Static stone geometry reuses matching vertices. The glass pass skips trees outside the area sampled by the glass.
- Visitor orbs, local players and guides follow continuous height profiles over the stairs. The floor geometry, collision heights and shared position data are unchanged.
- The offline replay tests use Node.js 22.15 or later. Run `npm test` from the repository root. No server or multiplayer credentials are needed.
- To regenerate the JavaScript bundles, install the pinned development dependency with `npm install` and run `npm run build`. Run `npm run check` to verify the checked-in bundles and page references without rewriting them. The tree payload is a separate static asset.
- Publish new versioned assets before the HTML pages. Keep previous versions available for cached pages and update any cache rules that match specific filenames.

## Heaven 114

- Saved complete pre-atmosphere release closer113 and its checksums under work/backups/pre-ethereal-closer113, with restore instructions.
- Pearl-blue celestial gradient, restrained drifting light shafts, brighter lower cloud banks and pastel mist.
- Cooler pearl fill lighting, softer warm sunlight and selective highlight bloom.
- Existing world geometry, controls, collisions, temple routes and transitions preserved.

## Foliage 111

- Photographic leaf and bark materials, denser hanging wall vines, roof curtains and pillar climbers.
- Six optimized CC0 trees anchored outside the paths, with tapered exposed wall roots.
- Gentle independent foliage motion and smoothed proximity gusts from the player orb.
- Firefly groups vary in count and spread, start over paths, and use swept collision checks against solid scenery and orbs.
- Removed speech-bubble scanning lines.
- Preview: 120-frame hall sample 1613 ms, no rendering errors; thin-wall collision and clear-route checks passed.
- Exact pre-optimization live backup remains unchanged.

# Living Sanctuary update · 21 November 2026

Implemented:
- Staircase collision regression after the fourth temple: lowered surfaces now admit a descending orb while retaining support checks and existing object collisions.
- Smooth camera-follow descent through the central aperture, fade to darkness before the chamber switch, and gentle reveal after arrival.
- CC0 fern instances, irregular moss patches, hanging vines with restrained wind, carved column collars, cornice details, weathered temple stone, and subtle coloured light shafts.
- Three clearly identified wandering NPC guides, path-constrained movement, contextual local dialogue and keyboard/touch interaction.
- Anonymous real visitor presence in the hall (up to eight nearby peers), smooth interpolation, expiry after 15 seconds and a rate-limited light-pulse gesture. No fake visitors and no stored messages or IP-location personalization.
- Separate moving pigment colours and full-spectrum completion instead of a muddy averaged colour.
- Bridge and descent sound effects. Temple audio layers no longer unlock merely by entering an interior.
- Lightweight graphics option, smaller mobile rendering budget, semantic non-3D overview and direct temple links.

Still requiring production inputs / infrastructure:
- OpenAI-backed conversational Oracle and optional IP-region personalization: current NPC dialogue is a curated offline fallback, with no API calls or charges.
- Free-text visitor chat: not exposed without a moderation/reporting service. Light pulses are available.
- CMS-managed portfolio and approved case studies: overview uses only established studio information, without invented project results.
- Laszlo's aligned production music stems and final coda: the present score remains synthesized placeholder audio.
- Full secret chamber art direction remains intentionally open for the next design pass.

Validation:
- All 36 route approach checks pass: nine crossings, two sides, before and after settlement.
- Local temple entry/exit, colour acquisition, secret drop/arrival, desktop rendering and mobile viewport checked in-browser.
- Live release verified at https://www.mantrium.io/themantrium/. Chrome and an independent browser session each reported one nearby visitor. The pulse gesture, Origin entry/exit, NPC dialogue, mobile layout, accessible overview and direct Creation link were verified. No JavaScript errors were reported during those checks.
- Asset loading uses local, versioned files. QA pages are excluded from deployment.

Asset provenance: public/ASSET-CREDITS.md.

## Editorial temples — 21 November 2026
- Four main interiors now show scrollable studio pages only after arrival. Creation and Knowledge each offer three pedestal selections; the secret chamber retains free movement.
- Draft copy is conceptual and makes no invented client/result claims. Orb lighting accompanies reading progress; mobile pages use a clear side margin.
- Hall returns select a supported, collision-free position. Thirty-two exit cases and thirty-six crossing approaches passed browser checks.
- Same-level orb collisions, fixed-width guide labels, no guide halos, P/tap pulse control with cooldown.
- Lighter atmosphere, rim light and low mist; curved leaves and volumetric moss replace flat foliage cards. Removed graphics/motion buttons; system reduced-motion preference remains respected.

### Editorial refinement
Alternating left/right chapters with four section treatments, temple-specific geometric motifs, and a scroll-driven orb crossing through the chapter gaps. Orb size remains stable; the reading orb renders above the background architecture. Checked desktop and 390px mobile layouts, left-to-right movement and console errors. Published as editorial5.

## opt106 — measured cleanup and separately requested refinements
- Reused transient vectors and menu camera; preserved motion calculations and timings.
- Cached temple panel elements and stage lists; skipped redundant hidden-panel work.
- Kept HUD text nodes intact when text does not change.
- Preserved scene geometry, navigation, shader/material parameters, bloom, assets, audio, and transition durations.
- New requested features: 42 fireflies in six small groups with orb clearance, brief following and cooldown; moving speech scan lines; accessible bubble close buttons; overview/menu bubble fade; pure-white header brand.
- Original live version 105 preserved locally and in a private server archive, verified and restoration rehearsed. See work/backups/pre-optimization-2026-11-21/RESTORE.md in the working project.

## jyotisha124 — daily Oracle sky context
- Self-hosted MIT Astronomy Engine ephemeris, approximate Lahiri sidereal positions,
  retrograde motion, close conjunctions and seven-day sign comparisons.
- Current tithi, nakshatra/pada, yoga, karana and approximate local sunrise vara;
  no inferred birth chart or fabricated geographic/event predictions.
- Sky context is calculated on the server, only for Oracle requests. Coarse
  coordinates stay out of model prompts. The existing 300 offline replies remain.
- Data coverage through 2036; source/licence notes in public/astronomy/SOURCES.txt.
- Restore archive: work/backups/pre-jyotisha-dialogue123/mantrium-dialogue123-full.zip.

## jyotisha125 — first-chat invitation
- NPC messages show “Press / to communicate” after typing finishes until chat is
  opened once. Touch users can tap “Tap here to communicate” in the bubble.
- Discovery is remembered locally; every guide stops showing the invitation after
  the first successful chat opening. Hint space is reserved while messages type.

## jyotisha126 — uniform speech pointers
- NPC and player pointers inherit the bubble background, including transparency.
  The triangle no longer overlaps the body and creates a darker double layer.
