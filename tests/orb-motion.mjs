// Node 22.15+ · node --test tests/orb-motion.mjs
// Exercise two real presence clients with a deterministic clock and local replies.
// The test uses the site's Three.js meshes and SVG paths without a WebGL context.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const root = new URL('../themantrium/', import.meta.url);
const read = url => readFileSync(url, 'utf8');
const html = read(new URL('../index.html', root));
const { imports } = JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]);
const siteUrl = name => new URL((imports[name] ?? name).replace(/^\/themantrium\//, ''), root);
registerHooks({
  resolve(name, context, next) {
    if (context.parentURL?.startsWith(root.href) && Object.hasOwn(imports, name)) {
      return { shortCircuit: true, url: siteUrl(name).href, format: 'module' };
    }
    return next(name, context);
  }
});

const THREE = await import(siteUrl('three'));
const { SVGLoader } = await import(siteUrl('./vendor/SVGLoader.js'));
const { createPresence } = await import(siteUrl('./presence.js?v=spacing237'));
const { TEMPLE_SITES } = await import(siteUrl('./temples.js?v=spacing237'));
const nav = await import(siteUrl('./navigation.js?v=spacing237'));

// Only the nodes needed by SVGLoader for this hall's inline SVG.
globalThis.DOMParser = class {
  parseFromString(data) {
    function node(nodeName, attrs, childNodes = []) {
      return {
        nodeName, nodeType: 1, childNodes, style: null,
        hasAttribute: key => key in attrs,
        getAttribute: key => attrs[key] ?? null
      };
    }
    const paths = Array.from(data.matchAll(/<path d="([^"]+)"/g), m => node('path', { d: m[1] }));
    return { documentElement: node('svg', {}, [node('g', { fill: '#d9f7e7' }, paths)]) };
  }
};

// Read the unbundled hall entry. The HTML points to a minified production bundle.
const hall = read(siteUrl('./experience-groups.aed86c4841ab.js'));
const svg = JSON.parse(hall.match(/const svg=(.*?);const data=new SVGLoader/)[1]);
const polygons = new SVGLoader().parse(svg).paths.flatMap(path => SVGLoader.createShapes(path))
  .map(shape => shape.getPoints().map(p => nav.toWorld([p.x, p.y])));
assert.equal(polygons.length, 11);
assert.equal(nav.crossings.length, 9);
const navigation = nav.createNavigation(polygons, TEMPLE_SITES);

const noop = () => {};
let now = 0;
let focusHandler;
globalThis.performance = { timeOrigin: 1700000000000, now: () => now };
globalThis.window = globalThis;
globalThis.document = {
  hidden: false, hasFocus: () => true, addEventListener: noop,
  createElement: () => ({ setAttribute: noop }), body: { append: noop }
};
globalThis.addEventListener = (event, handler) => {
  if (event === 'focus') focusHandler = handler;
};
globalThis.matchMedia = () => ({ matches: false });
globalThis.location = { protocol: 'https:' };

function client() {
  const scene = new THREE.Scene();
  const speech = { actors: [], setVisitorSpeech: noop, publicSpeech: () => null };
  const secret = { state: { radius: { value: 0 } } };
  const presence = createPresence(scene, navigation, noop, noop, speech, TEMPLE_SITES, secret);
  return { scene, presence, focus: focusHandler };
}

// The sender transmits first. Each client's own polling, sampling and replay
// logic runs unchanged. Delayed mode returns one stale packet on the fourth poll.
function memoryServer(delayed) {
  now = 0;
  let latest, prior, firstAfterFocus;
  let polls = 0;
  let pending = [];
  globalThis.fetch = (url, options) => {
    assert.equal(url, 'api/presence.php');
    const packet = JSON.parse(options.body);
    let peers = [], delay = 0;
    if (packet.pigments === 1) {
      prior = latest;
      latest = { ...packet, id: 'visitor', pulse: 0 };
      if (prior && !firstAfterFocus) firstAfterFocus = latest.trail[0][0];
    } else {
      polls++;
      assert.ok(latest, 'viewer needs a sender packet');
      peers = [delayed && polls === 4 ? prior : latest];
      if (delayed) delay = [60, 230, 20, 160, 55, 200][(polls - 1) % 6];
    }
    return new Promise(resolve => {
      const deliver = () => resolve({ ok: true, json: () => ({ peers }) });
      pending.push({ due: now + delay, deliver });
    });
  };
  return {
    async flush() {
      const due = pending.filter(p => p.due <= now);
      if (!due.length) return;
      pending = pending.filter(p => p.due > now);
      due.forEach(p => p.deliver());
      await new Promise(resolve => setImmediate(resolve));
    },
    get polls() { return polls; },
    get firstAfterFocus() { return firstAfterFocus; }
  };
}

async function roundTrip(crossing, side, fps, speed, mode = 'steady') {
  const server = memoryServer(mode === 'delayed');
  const sender = client(), viewer = client();
  const dt = 1 / fps;
  // Include the level approach and landing, pause at the top, then descend.
  const base = nav.stairStart(crossing, side) - 1.4;
  const travel = nav.STAIR_RUN * nav.STAIR_COUNT + 2.2;
  const start = 1.4, end = start + 2 * travel / speed + 0.65;
  const observer = { x: 0, z: 0, height: nav.STEP_TOP };
  const orb = new THREE.Object3D();
  orb.visible = false; // isolate the remote path from the observer's collision radius
  const label = 'crossing ' + crossing.id + ', side ' + side + ', ' + mode;
  function point(t) {
    const distance = Math.max(0, Math.min(travel, (t - start) * speed, (end - t) * speed));
    const along = side * (base + distance);
    const x = crossing.x + crossing.dx * along, z = crossing.z + crossing.dz * along;
    const height = nav.lowerProfile(crossing, along);
    assert.ok(navigation.surfaces(x, z).some(h => Math.abs(h - height) < 1e-6),
      label + ' has no support on the hall SVG');
    return { x, z, height };
  }

  const first = point(0);
  const previous = new THREE.Vector3();
  let peak = -Infinity, lowest = Infinity, visible = 0, walked = 0, focusTime;
  let descending = false;
  for (let frame = 0; frame < Math.ceil((end + 4) * fps); frame++) {
    const t = frame * dt;
    now = Math.round(t * 1000);
    if (mode === 'focus' && !focusTime && now >= 1300) {
      sender.focus();
      focusTime = performance.timeOrigin + now;
    }
    sender.presence.update(dt, point(t), 1, true, true, 'hall', sender.scene, true);
    viewer.presence.update(dt, observer, 0, true, true, 'hall', viewer.scene, true);
    await server.flush();
    viewer.presence.arrange('hall', null, orb);
    const shadow = viewer.presence.shadows[0];
    if (!shadow) {
      assert.ok(now < 1600, label + ' missing visitor at ' + now);
      continue;
    }
    const mesh = viewer.scene.getObjectByName('Real nearby visitors').children
      .find(m => m.geometry.type === 'SphereGeometry');
    assert.ok(mesh?.visible);
    const pos = mesh.position;
    const along = nav.coordinates(crossing, pos.x, pos.z).along;
    const expectedBodyY = nav.lowerProfile(crossing, along) + nav.FLOAT_HEIGHT;
    assert.ok(Math.abs(viewer.presence.bodies[0].y - expectedBodyY) < 1e-6,
      label + ' visual adjustment changed collision height');
    assert.equal(shadow.y, pos.y);
    peak = Math.max(peak, pos.y);
    lowest = Math.min(lowest, pos.y);
    if (visible > 0) {
      const distance = Math.hypot(pos.x - previous.x, pos.z - previous.z);
      const dy = pos.y - previous.y;
      // A stopped orb must stay level. While moving it must never rise or
      // fall faster than the continuous ramp, even on the first and last step.
      const allowed = distance * nav.STAIR_RISE / nav.STAIR_RUN;
      if (Math.abs(dy) > allowed + 1e-6) {
        assert.fail(label + ' frame ' + frame + ' moved ' + dy.toFixed(5) +
          ' m vertically, exceeding ramp limit ' + allowed.toFixed(5) + ' m');
      }
      assert.ok(distance < 1.16 * speed * dt + 0.002, label + ' horizontal jump');
      if (dy < -0.0001) descending = true;
      if (descending) assert.ok(dy < 0.001, label + ' rose again on descent');
      walked += distance;
    }
    visible++;
    previous.copy(pos);
  }
  assert.ok(server.polls >= 5);
  if (mode === 'focus') assert.equal(server.firstAfterFocus, focusTime, 'stale trail after refocus');
  assert.ok(visible > fps * 4 && peak - lowest > nav.STAIR_COUNT * nav.STAIR_RISE - 0.03,
    label + ' did not traverse the flight');
  assert.ok(Math.abs(walked - 2 * travel) < 0.02, label + ' partial or repeated route');
  assert.ok(Math.hypot(previous.x - first.x, previous.z - first.z) < 0.002, label + ' missed endpoint');
  assert.ok(Math.abs(previous.y - (nav.STEP_BASE + 0.685)) < 0.005, label + ' wrong resting hover');
}

for (const fps of [30, 60, 120]) {
  for (const speed of [3, 7]) {
    test('visitor climbs and descends all 18 flights at ' + fps + ' fps, ' + speed + ' m/s', async () => {
      for (const crossing of nav.crossings) {
        for (const side of [-1, 1]) await roundTrip(crossing, side, fps, speed);
      }
      await roundTrip(nav.crossings[0], -1, fps, speed, 'focus');
      await roundTrip(nav.crossings[8], 1, fps, speed, 'delayed');
    });
  }
}

test('a delayed hall reply cannot restore a visitor after a zone change', async () => {
  const server = memoryServer(true);
  const sender = client(), viewer = client();
  const player = { x: 0, z: 0, height: 0 };
  const orb = new THREE.Object3D();
  orb.visible = false;
  const update = (client, mask, zone) => client.presence.update(
    1 / 60, player, mask, true, true, zone, client.scene, true);
  now = 1200;
  update(sender, 1, 'hall');
  update(viewer, 0, 'hall');
  await server.flush();
  assert.equal(server.polls, 1);
  now += 17;
  update(viewer, 0, 'creation');
  now += 60;
  await server.flush();
  viewer.presence.arrange('creation', { exhibits: [] }, orb);
  assert.equal(viewer.presence.shadows.length, 0);
  assert.equal(viewer.presence.bodies.length, 0);
});
