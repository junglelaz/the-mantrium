const mobile = matchMedia('(max-width: 650px), (pointer: coarse) and (hover: none)');
const layouts = new Map();
let frame = 0;

function placeOpeningTiles() {
  frame = 0;
  if (!mobile.matches || document.querySelector('dialog[open]')) return;
  const visualViewport = window.visualViewport;
  if (visualViewport && visualViewport.scale !== 1) return;
  const viewportHeight = visualViewport?.height ?? window.innerHeight;
  for (const [content, tile] of layouts) {
    const reading = content.parentElement;
    if (reading.scrollTop > 2) continue;
    const rect = tile.getBoundingClientRect();
    if (!rect.height) continue;

    const spacer = parseFloat(getComputedStyle(content, '::before').height) || 0;
    const naturalTop = rect.top - spacer;
    const viewportBottom = Math.min(reading.getBoundingClientRect().bottom, viewportHeight);
    const bottomAlignedTop = viewportBottom - 16 - rect.height;
    const targetTop = bottomAlignedTop >= naturalTop ? bottomAlignedTop : viewportHeight / 2;
    const spacing = Math.max(0, Math.round(targetTop - naturalTop));
    content.style.setProperty('--mobile-opening-space', spacing + 'px');
    content.setAttribute('data-mobile-opening', '');
  }
}

function schedulePlacement() {
  if (!frame) frame = requestAnimationFrame(placeOpeningTiles);
}

const sizes = new ResizeObserver(schedulePlacement);
let pages;
const changes = new MutationObserver(findLayouts);
const discovery = new MutationObserver(connect);

function findLayouts() {
  for (const [content, tile] of layouts) {
    if (pages.contains(tile)) continue;
    sizes.unobserve(tile);
    if (content.parentElement) sizes.unobserve(content.parentElement);
    layouts.delete(content);
  }
  for (const content of pages.querySelectorAll('.temple-reading > .reading-content')) {
    if (layouts.has(content)) continue;
    const tile = content.querySelector(':scope > .reading-hero .hero-copy');
    if (!tile) continue;
    layouts.set(content, tile);
    sizes.observe(tile);
    sizes.observe(content.parentElement);
  }
  schedulePlacement();
}

function connect() {
  pages = document.getElementById('temple-pages');
  if (!pages) return;
  discovery.disconnect();
  changes.observe(pages, { childList: true, subtree: true });
  findLayouts();
}

discovery.observe(document.body, { childList: true, subtree: true });
connect();
window.addEventListener('resize', schedulePlacement);
window.visualViewport?.addEventListener('resize', schedulePlacement);
mobile.addEventListener('change', schedulePlacement);
