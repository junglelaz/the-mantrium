// Build the three browser entry points from the same aliases as the site.
// Write immutable files first so cached pages can continue using older names.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

const check = process.argv.includes('--check');
const site = path.resolve(__dirname, '..');
const dir = path.join(site, 'themantrium');
const base = 'https://www.mantrium.io/themantrium/';
const entries = {
  hall: ['index.html', 'experience-groups.aed86c4841ab.js'],
  inside: ['projects/index.html', 'experience-groups.56694021bfc3.js'],
  stories: ['case-studies/index.html', 'experience-groups.56694021bfc3.js']
};

function readPage(name) {
  return fs.readFileSync(path.join(site, name), 'utf8');
}

function imports(html) {
  const map = html.match(/<script type="importmap">([\s\S]*?)<\/script>/);
  assert(map, 'Missing import map');
  return JSON.parse(map[1]).imports;
}

function moduleResolver(map) {
  const key = (id, from = base) => id === 'three' ? id : new URL(id, from).href;
  const aliases = new Map(Object.entries(map).map(([id, target]) => [key(id), key(target)]));
  const resolve = (id, from) => aliases.get(key(id, from)) ?? key(id, from);
  const shared = new Set(['three', './audio.js?v=spacing237', './opening-glass.js?v=spacing237'].map(id => resolve(id)));
  return {
    name: 'mantrium-imports',
    setup(build) {
      build.onResolve({ filter: /.*/ }, args => {
        if (args.kind === 'entry-point') return;
        const from = base + path.relative(dir, args.importer).split(path.sep).join('/');
        const href = resolve(args.path, from);
        assert(href.startsWith(base), 'Unexpected module ' + href);
        const url = new URL(href);
        const file = path.join(site, url.pathname);
        assert(fs.existsSync(file), 'Missing module ' + file);
        if (shared.has(href) || args.kind === 'dynamic-import') {
          return { path: url.pathname + url.search, external: true };
        }
        return { path: file, suffix: url.search };
      });
    }
  };
}

function asset(name, bytes) {
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
  const file = 'temple-' + name + '.' + hash + '.js';
  const dest = path.join(dir, file);
  if (check || fs.existsSync(dest)) {
    assert(fs.existsSync(dest) && fs.readFileSync(dest).equals(bytes), 'Missing or stale bundle ' + file);
  } else {
    fs.writeFileSync(dest, bytes, { flag: 'wx' });
  }
  console.log(file, bytes.length, 'bytes');
  return '/themantrium/' + file;
}

async function build() {
  const files = { arrival: asset('arrival', fs.readFileSync(path.join(dir, 'arrival.6ec657cce4.js'))) };
  const aliases = {};
  for (const [name, [page, source]] of Object.entries(entries)) {
    aliases[name] = imports(readPage(page));
    const result = await esbuild.build({
      entryPoints: [path.join(dir, source)],
      bundle: true, write: false, minify: true, format: 'esm', platform: 'browser',
      target: 'es2022', charset: 'utf8', legalComments: 'inline',
      banner: { js: '/*! Mantrium · includes Three.js r170 addons, MIT. See ./vendor/LICENSE */' },
      plugins: [moduleResolver(aliases[name])]
    });
    files[name] = asset(name, result.outputFiles[0].contents);
  }

  const pages = ['index.html', 'themantrium/index.html'];
  for (const section of ['about', 'case-studies', 'projects', 'secret-sanctum', 'services', 'tech-stack']) {
    for (const relative of fs.readdirSync(path.join(site, section), { recursive: true })) {
      if (path.basename(relative) === 'index.html') pages.push(path.join(section, relative));
    }
  }
  const changes = new Map();
  for (const page of pages) {
    const html = readPage(page);
    const map = imports(html);
    const app = map['./app-fluid251.js'];
    const name = app.match(/^\/themantrium\/temple-(hall|inside|stories)\.[a-f0-9]{12}\.js$/)?.[1];
    assert(name, 'Unknown entry point in ' + page);
    assert.deepEqual(map, aliases[name], 'Import map differs for ' + page);
    assert.equal(html.split(app).length, 3, 'Check preload and import map in ' + page);
    let next = html.replaceAll(app, files[name]);
    if (name === 'hall') {
      const arrival = /\/themantrium\/temple-arrival\.[a-f0-9]{12}\.js/g;
      assert(html.match(arrival)?.length >= 2, 'Check arrival imports in ' + page);
      next = next.replace(arrival, files.arrival);
    }
    if (html !== next) changes.set(page, next);
  }
  if (check) assert.equal(changes.size, 0, 'Outdated references in ' + [...changes.keys()].join(', '));
  for (const [page, text] of changes) fs.writeFileSync(path.join(site, page), text);
  console.log('Verified', pages.length, 'pages, updated', changes.size);
}

build().catch(error => { console.error(error.message); process.exitCode = 1; });
