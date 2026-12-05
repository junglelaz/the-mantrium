# The Mantrium

The interactive 3D sanctuary at [www.mantrium.io](https://www.mantrium.io/). This snapshot reflects the live site as of 5 December 2026, including local Three.js dependencies, scene assets, public pages and PHP endpoints.

## Project focus

An exploration of spatial storytelling and an immersive portfolio experience, connecting creative direction, interaction design and browser-based 3D. The public source lets reviewers inspect the arrival sequence, scene navigation, atmosphere and content presentation.

**Experience:** [Open The Mantrium](https://www.mantrium.io/)

## Review the experience

The domain-root [entry page](index.html) loads the [arrival sequence](themantrium/arrival.6ec657cce4.js) and the assets under `/themantrium/`. Server-side handlers live in [api](themantrium/api/), and the [Interior Studio](interior-studio/) uses server-side configuration and content outside the public document root.

## Run locally

From the repository root, run `php -S 127.0.0.1:8000` and open `http://127.0.0.1:8000/`. For a visual-only preview, use `python3 -m http.server 8000` at the same address. The scene uses WebGL and browser ES modules.

NPC dialogue requires PHP cURL and a server-side `OPENAI_API_KEY`. Contact delivery uses the server's mail configuration. Production credentials and visitor state are excluded. See the [asset credits](themantrium/public/ASSET-CREDITS.md), [star credits](themantrium/STAR-CREDITS.txt) and license notices in the vendor and astronomy files.
