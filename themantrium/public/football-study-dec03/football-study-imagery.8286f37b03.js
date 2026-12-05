const assets = '/themantrium/public/football-study-dec03/';
const reports = [
  ['Performance / 100', [53, 78], [85, 95]],
  ['Accessibility / 100', [78, 100], [85, 98]],
  ['Best practices / 100', [96, 100], [96, 100]],
  ['SEO / 100', [100, '100 (target)', '—'], [100, '100 (target)', '—']],
  ["First contentful paint", ["4.3 s", "1.4 s", "−2.9 s"], ["0.9 s", "0.4 s", "−0.5 s"]],
  ["Largest contentful paint", ["6.5 s", "5.9 s", "−0.6 s"], ["1.4 s", "1.3 s", "−0.1 s"]],
  ["Total blocking time", ["320 ms", "50 ms", "−270 ms"], ["140 ms", "110 ms", "−30 ms"]],
  ["Layout shift", ["0", "0.002", "+0.002"], ["0", "0.003", "+0.003"]],
  ["Speed Index", ["10.0 s", "2.5 s", "−7.5 s"], ["3.1 s", "0.9 s", "−2.2 s"]],
];

function figure(key, label, { page, version, emblem, brandTile } = {}) {
  const memberShot = key.endsWith('-members') || key === 'staff-reporting';
  const fileKey = key === 'before-brand-emblem' ? 'smooth-before-brand-emblem' : key;
    const full = assets + fileKey + (brandTile ? (key.endsWith('-brand-emblem') ? '-hd.png' : '.png') : emblem ? (key === 'emblem-construction' ? '-square.jpeg' : '-contrast.png') : (memberShot ? '-with-header.jpg' : '.jpg'));
  const thumb = emblem ? full : brandTile ? assets + fileKey + '.png' : assets + key + (page ? '-full-width-thumb.jpg' : '-thumb.jpg');
  const preview = emblem && key.endsWith('-emblem') ? assets + key + '-centered.png' : full;
  const display = page
    ? ` data-orb-page="${page}" data-orb-version="${version}" data-study-name="Football Careers"`
    : ' data-orb-fit="contain"';
  return `<figure class="comparison-placeholder">
    <figcaption>${label}</figcaption>
    <a class="study-image${emblem ? ' fc-study-emblem' : ''}${page ? ' fc-study-website-thumb' : ''}"${display} href="${({
        'before-signup': assets + 'before-signup-membership-plans.jpg',
        'after-home': assets + 'after-home-footer-trim.jpg',
        'after-jobs': assets + 'after-jobs-member-view.jpg',
        'after-members': assets + 'after-members-with-header-pro-corrected.jpg',
      })[key] || preview}" aria-label="View ${label} at full size">
      <img src="${({ 'after-members': assets + 'after-members-full-width-thumb-pro-corrected.jpg', 'after-jobs': assets + 'after-jobs-member-view-thumb.jpg', 'before-signup': assets + 'before-signup-membership-plans-thumb.jpg' })[key] || thumb}" alt="${label}" loading="lazy" decoding="async">
      <span><b class="orb-image-action">View in the orb</b><b class="lightbox-image-action">View full image</b>
      <svg class="ui-arrow" width="1em" height="1em" aria-hidden="true" focusable="false"><use href="public/ui-arrows.svg#out"></use></svg></span>
    </a>
  </figure>`;
}

function compare(key, name, { page = false, emblem = false, brandTile = false } = {}) {
  const versions = ['Before', 'After'];
  const images = versions.map(version => figure(version.toLowerCase() + '-' + key,
    (brandTile ? (key === 'brand-emblem' && version === 'Before' ? version : version.toLowerCase()) + ' ' + name : version + ' · ' + name), { page: page ? name : undefined, version, emblem, brandTile })).join('');
  return `<div class="comparison-pair${brandTile ? ' fc-brand-panel' : ''}">${images}</div>`;
}

function performanceTable(device, deviceIndex) {
  const rows = reports.map(([metric, mobile, desktop]) => {
    const [before, after, recordedChange] = [mobile, desktop][deviceIndex];
    const change = after - before;
    const delta = change > 0 ? '+' + change : change < 0 ? '−' + Math.abs(change) : '0';
    return `<tr><th scope="row">${metric}</th><td>${before}</td><td>${after}</td><td>${recordedChange ?? delta}</td></tr>`;
  }).join('');
  return `<div class="study-table-wrap"><table class="study-metrics study-metrics-with-change" aria-label="Homepage Lighthouse scores on ${device.toLowerCase()}">
    <thead><tr><th scope="col">Metric</th><th scope="col">Before</th><th scope="col">After</th><th scope="col">Change</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

export function footballStudy() {
  const chapters = [
    ['Brand identity', 'The mark of advancement',
      '<p>The Football Careers emblem is built around a simple idea: moving forward and upward. The upward-right arrow expresses the ambition behind a first role, a new appointment or the next step in a career. The shield draws on the familiar shape of a club crest, bringing a sense of trust and belonging to that movement.</p>' +
      compare('brand-emblem', 'emblem', { brandTile: true }) +
      compare('brand-wordmark', 'full logo', { brandTile: true })],
    ['Brand identity', 'Built on balance',
      '<p>We refined the shield around a central axis and set the arrow an equal distance from the top and both sides of the inner shield. The construction guides show the repeated 1× spacing that gives the mark its balance.</p>' +
      '<p>That precision reflects how Football Careers recruits. Finding the right fit starts with understanding a club’s culture, vision and way of working, then finding someone whose philosophy and values align. The emblem brings that idea together with the sense of progress in the arrow: <span class="fc-forward-upward">forward &amp; upward.</span></p>' +
      `<div class="comparison-pair fc-study-single">${figure('emblem-construction', 'Updated emblem · Symmetry and spacing guides', { emblem: true })}</div>`],
    ['Art direction', 'A signature treatment for all Football Careers imagery',
      '<p>Deeper blacks, cooler green shadows and controlled highlights give the images a consistent editorial look. Restrained saturation and subtle grain carry that look across stadiums and people, while exposure is adjusted for each photograph.</p>' +
      compare('grading', 'Stadium photography') +
      compare('grading-training', 'Coach on the training pitch') +
      compare('grading-press-original', 'Tom Gorringe at a press conference')],
    ['Before & after', 'A homepage for both sides of the game',
      '<p>Jobseekers and employers now have distinct routes from the stadium hero. The homepage also surfaces vacancies by specialism so a coach, analyst or scout can go straight to relevant roles.</p>' +
      compare('home', 'Homepage', { page: true })],
    ['Before & after', 'Finding the next role',
      '<p>The job board brings search, filters and featured vacancies into a consistent layout. A free sign-up route explains how to apply for featured jobs, and employers have a visible route to advertise a vacancy.</p>' +
      compare('jobs', 'Job board', { page: true })],
    ['Before & after', 'Joining and choosing a membership',
      '<p>We redesigned sign-up to help more first-time visitors become members. Previously, visitors had to choose a plan before creating an account. The new flow guides them straight to free registration, lowering the barrier to joining. Once registered, members can explore paid upgrades for full job board access, job alerts and CV tools.</p>' +
      compare('signup', 'member sign-up', { page: true })],
    ['Before & after', 'The member dashboard',
      '<p>A dedicated member updates panel brings notices into the dashboard. The sidebar keeps CV tools, saved jobs, applications and account settings within reach.</p>' +
      compare('members', 'Member dashboard', { page: true })],
    ['New feature', 'A reporting dashboard for Football Careers',
      '<p>Staff can see website traffic, popular pages, article readership, memberships and Shopify sales from one WordPress dashboard. The reporting views distinguish website analytics, membership records and store activity.</p>' +
      `<div class="comparison-pair fc-study-single">${figure('staff-reporting', 'Staff reporting dashboard', { page: 'Staff reporting dashboard', version: 'New feature' })}</div>`],
    ['Google PageSpeed · Mobile', 'Faster on mobile.',
      `<div class="study-score"><span>53 <small>before</small></span><b aria-hidden="true"><svg class="ui-arrow" width="1em" height="1em" focusable="false"><use href="public/ui-arrows.svg#right"></use></svg></b><span>78 <small>after / 100</small></span></div>
      <p>Homepage performance rose by 25 points on mobile.</p>
      ${performanceTable('Mobile', 0)}
      <p>Source: Google PageSpeed comparison report.</p>`],
    ['Google PageSpeed · Desktop', '95 on desktop.',
      `<p>Homepage performance rose by 10 points on desktop.</p>
      ${performanceTable('Desktop', 1)}
      <p>Scores are Lighthouse lab results out of 100. Before shows the original homepage. After shows the redesigned homepage. The SEO target is 100 on both devices. The redesign recorded 58 on each device while indexing was restricted.</p>
      <p>Source: Google PageSpeed comparison report.</p>`],
  ];
  return chapters.map(([label, title, body], index) => {
    const side = index % 2 ? 'right' : 'left';
    const orbSide = side === 'left' ? 'right' : 'left';
    const website = body.includes('data-orb-page=') ? ' data-website-comparison' : '';
    return `<section class="chapter comparison-chapter copy-${side} football-study-chapter"${website} data-orb-side="${orbSide}">
      <div class="chapter-copy"><div class="chapter-meta"><span class="section-number">${String(index + 1).padStart(2, '0')}</span><span>${label.toUpperCase()}</span></div>
      <h2>${title}</h2>${body}</div></section>`;
  }).join('');
}
