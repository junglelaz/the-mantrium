const assets = '/themantrium/public/football-study-dec03/';
const reports = [
  ['Homepage', 'https-www-footballcareers-com/6znidbd67eij5sx2a8lwlh', 'https-staging-footballcareers-com/hs4eib7x157b4pan194vkd', [53, 78], [85, 95]],
  ['Job board', 'https-www-footballcareers-com-browse-jobs/ti388qz0g3t9clffp95t9p', 'https-staging-footballcareers-com-browse-jobs/x6m72qfkd3wn3wh4ergjua', [23, 76], [65, 88]],
  ['About', 'https-www-footballcareers-com-about/2eyu7pnlld2z6amv75rn8h', 'https-staging-footballcareers-com-about/a29vopvthqeo732qpfonbj', [64, 55], [76, 87]],
];

function figure(key, label, { page, version, emblem } = {}) {
  const full = assets + key + (emblem ? '.png' : '.jpg');
  const thumb = emblem ? full : assets + key + '-thumb.jpg';
  const display = page
    ? ` data-orb-page="${page}" data-orb-version="${version}" data-study-name="Football Careers"`
    : ' data-orb-fit="contain"';
  return `<figure class="comparison-placeholder">
    <figcaption>${label}</figcaption>
    <a class="study-image${emblem ? ' fc-study-emblem' : ''}"${display} href="${full}" aria-label="View ${label} at full size">
      <img src="${thumb}" alt="${label}" loading="lazy" decoding="async">
      <span><b class="orb-image-action">View in the orb</b><b class="lightbox-image-action">View full image</b>
      <svg class="ui-arrow" width="1em" height="1em" aria-hidden="true" focusable="false"><use href="public/ui-arrows.svg#out"></use></svg></span>
    </a>
  </figure>`;
}

function compare(key, name, { page = false, emblem = false } = {}) {
  const versions = ['Before', 'After'];
  const images = versions.map(version => figure(version.toLowerCase() + '-' + key,
    version + ' · ' + name, { page: page ? name : undefined, version, emblem })).join('');
  return `<div class="comparison-pair">${images}</div>`;
}

function reportScore(slug, device, page, score, label) {
  return `<a href="https://pagespeed.web.dev/analysis/${slug}?form_factor=${device}" target="_blank" rel="noopener"
    aria-label="${page} ${device} ${label} report, score ${score}">${score}</a>`;
}

function performanceRows() {
  return reports.flatMap(([page, live, staging, mobile, desktop]) =>
    [['mobile', mobile], ['desktop', desktop]].map(([device, [before, after]]) => {
      const change = after - before;
      return `<tr><th scope="row">${page} · ${device}</th>
        <td>${reportScore(live, device, page, before, 'before')}</td>
        <td>${reportScore(staging, device, page, after, 'after')}</td>
        <td>${change > 0 ? '+' + change : '−' + Math.abs(change)}</td></tr>`;
    })).join('');
}

export function footballStudy() {
  const chapters = [
    ['Brand identity', 'The mark of advancement',
      '<p>The upward arrow is a symbol of career progression. The shield takes its cues from club crests. We rebalanced the shield and its internal geometry to give the emblem a symmetrical structure that reflects the fit Football Careers looks for between a candidate and a club.</p>' +
      compare('emblem', 'Football Careers emblem', { emblem: true })],
    ['Art direction', 'A signature treatment for football photography',
      '<p>Deeper blacks, cooler green shadows and controlled highlights give the images a consistent editorial look. Restrained saturation and subtle grain carry that look across stadiums and people, while exposure is adjusted for each photograph.</p>' +
      compare('grading', 'Stadium photography')],
    ['Before & after', 'A homepage for both sides of the game',
      '<p>Jobseekers and employers now have distinct routes from the stadium hero. The homepage also surfaces vacancies by specialism so a coach, analyst or scout can go straight to relevant roles.</p>' +
      compare('home', 'Homepage', { page: true })],
    ['Before & after', 'Finding the next role',
      '<p>The job board brings search, filters and featured vacancies into a consistent layout. A free sign-up route explains how to apply for featured jobs, and employers have a visible route to advertise a vacancy.</p>' +
      compare('jobs', 'Job board', { page: true })],
    ['Before & after', 'Joining and choosing a membership',
      '<p>The redesigned sign-up keeps the email-first entry and adds a plan comparison on the same page. Candidates can see how job-board access, alerts and CV tools differ across plans.</p>' +
      compare('signup', 'Free sign-up', { page: true })],
    ['Before & after', 'The member dashboard',
      '<p>A dedicated member updates panel brings notices into the dashboard. The sidebar keeps CV tools, saved jobs, applications and account settings within reach.</p>' +
      compare('members', 'Member dashboard', { page: true })],
    ['New feature', 'A reporting dashboard for Football Careers',
      '<p>Staff can see website traffic, popular pages, article readership, memberships and Shopify sales from one WordPress dashboard. The reporting views distinguish website analytics, membership records and store activity.</p>' +
      `<div class="comparison-pair fc-study-single">${figure('staff-reporting', 'Staff reporting dashboard · Figures redacted')}</div>`],
    ['Performance', 'Google PageSpeed Insights',
      `<div class="study-score"><span>23 <small>before</small></span><b aria-hidden="true"><svg class="ui-arrow" width="1em" height="1em" focusable="false"><use href="public/ui-arrows.svg#right"></use></svg></b><span>76 <small>after / 100</small></span></div>
      <p>The mobile job board gained 53 points. Staging scored higher in five of six tests, and the desktop homepage reached 95. The mobile About page fell from 64 to 55.</p>
      <div class="study-table-wrap"><table class="study-metrics">
      <thead><tr><th scope="col">Page and device</th><th scope="col">Before</th><th scope="col">After</th><th scope="col">Change</th></tr></thead>
      <tbody>${performanceRows()}</tbody></table></div>
      <p>Scores are Lighthouse lab results out of 100 from 3 December 2026. Before is the live site and After is staging. Select a score to open its Google report.</p>`],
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
