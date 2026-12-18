# The Mantrium

The interactive 3D sanctuary at [www.mantrium.io](https://www.mantrium.io/). This snapshot reflects the live site as of 18 December 2026, including local Three.js dependencies, scene assets, public pages and PHP endpoints.

## Project focus

An exploration of spatial storytelling and an immersive portfolio experience, connecting creative direction, interaction design and browser-based 3D. The public source lets reviewers inspect the arrival sequence, scene navigation, atmosphere and content presentation.

[Open The Mantrium](https://www.mantrium.io/)

## Review the experience

The domain-root [entry page](index.html) loads the [arrival sequence](themantrium/arrival.6ec657cce4.js) and the assets under `/themantrium/`. Server-side handlers live in [api](themantrium/api/), and the [Interior Studio](interior-studio/) uses server-side configuration and content outside the public document root.

## Rendering and movement

The site loads content-hashed bundles for the hall, temple interiors and case studies. The [bundle builder](tools/build.cjs) uses each entry page’s import map to resolve the readable sources in `themantrium/`. The [stair profiles](themantrium/stair-presentation.947451cd19.js) control visual height independently of collision geometry and the multiplayer protocol.

The [multiplayer regression test](tests/orb-motion.mjs) replays visits at 30, 60 and 120 frames per second using the local Three.js modules. It covers every stair flight, delayed snapshots, refocusing and zone changes. See the [release notes](themantrium/RELEASE-NOTES.md) for build details.

## Credits

See the [asset credits](themantrium/public/ASSET-CREDITS.md), [star credits](themantrium/STAR-CREDITS.txt) and license notices in the vendor and astronomy files.
