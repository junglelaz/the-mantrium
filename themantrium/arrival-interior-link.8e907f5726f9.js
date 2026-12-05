// The arrival screen stays opaque until the destination and its orb have rendered.
import * as THREE from 'three';

if (matchMedia('(pointer:coarse), (max-width:650px)').matches) {
  const mobileMaps = new Set([
    'bark-color', 'bark-normal', 'leaf-color', 'leaf-normal', 'marble-color',
    'marble-normal', 'marble-rough', 'moss-surface', 'moss-surface-normal',
    'stone-color', 'stone-normal', 'stone-rough'
  ].map(name => name + '.webp'));
  THREE.DefaultLoadingManager.setURLModifier(url => {
    const prefix = 'public/nature/';
    const file = url.startsWith(prefix) && url.slice(prefix.length);
    return file && mobileMaps.has(file) ? prefix + 'mobile246/' + file : url;
  });
}

const app = await import('./app-fluid251.js');
await app.ready;
app.enterLinkedInterior(document.body.dataset.interior);
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
await frame();
await frame();
document.body.classList.remove('is-loading', 'arrival-revealing', 'arrival-copy');
document.getElementById('arrival')?.remove();
