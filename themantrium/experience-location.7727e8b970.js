import {services} from './studio-services.e2ff957f02.js';
const rooms = {creation:'/projects/', knowledge:'/case-studies/', origin:'/about/', service:'/services/', secret:'/secret-sanctum/'};
export const storyPaths = {service:services.map(s=>s.slug),knowledge:['football-careers','true2nature','jungle-laz'], creation:['3pm','berg-buds','local-llm','persona-vr']};
export function createLocationTracker() {
  let lastZone = 'hall', lastStory = -1;
  return function syncLocation(zone, story = -1) {
    if (zone === lastZone && story === lastStory) return;
    const base = zone === 'hall' ? '/' : rooms[zone];
    if (!base) return;
    lastZone = zone;
    lastStory = story;
    const slug = storyPaths[zone]?.[story];
    const path = slug ? base + slug + '/' : base;
    const url = new URL(location.href);
    url.pathname = path;
    url.searchParams.delete('temple');
    url.searchParams.delete('guide');
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  };
}
