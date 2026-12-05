const media = 'public/jungle-laz/';
const arrow = '<svg class="ui-arrow" width="1em" height="1em" aria-hidden="true" focusable="false"><use href="public/ui-arrows.svg#out"></use></svg>';

function link(url, label) {
  return `<a class="jungle-link" href="${url}" target="_blank" rel="noopener noreferrer">${label} ${arrow}</a>`;
}

const physicalArtwork = { 'doap-cover': 'jewel', 'doap-stickers': 'sheet' };

function artwork(file, label, width, height, small = false) {
  const kind = physicalArtwork[file];
  const frame = kind ? ` data-orb-object="${kind}"` : '';
  return `<a class="study-image jungle-art jungle-${file}" href="${media}${file}.webp"${frame} aria-label="Enlarge ${label}">
    <img src="${media}${file}${small ? '-small' : ''}.webp" width="${width}" height="${height}" alt="${label}" loading="lazy" decoding="async">
    <span><b class="orb-image-action">View in the orb</b><b class="lightbox-image-action">${kind ? 'View in 3D' : 'View full image'}</b> ${arrow}</span>
  </a>`;
}

const walkthroughDevices = { 'desktop-tour': 'laptop', 'mobile-tour-portrait': 'phone', 'store-tour': 'laptop' };

function videoThumbnail(file, title, height, width = 1280, youtubeId) {
  const href = youtubeId ? `https://www.youtube.com/watch?v=${youtubeId}` : `${media}${file}.mp4`;
  const poster = `${media}${file}${youtubeId ? '' : '-poster'}.webp`;
  const embed = youtubeId ? ` data-youtube-id="${youtubeId}"` : '';
  const device = walkthroughDevices[file];
  const frame = device ? ` data-orb-device="${device}"` : '';
  const chrome = file === 'mobile-tour-portrait' ? ' data-recorded-chrome' : '';
  return `<a class="jungle-tour study-video" href="${href}"${embed}${frame}${chrome} aria-label="Play ${title} in the orb">
    <img src="${poster}" width="${width}" height="${height}" alt="" loading="lazy" decoding="async">
    <span aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" focusable="false"><path d="M7 4v16l13-8z" fill="currentColor"/></svg></span>
  </a>`;
}

function fullVideo(title, id) {
  return link('https://www.youtube.com/watch?v=' + id, 'Watch the full ' + title + ' music video on YouTube');
}

export function jungleLazStudy() {
  const chapters = [
    ['Artist identity', 'The eye of the lion.',
      `<p>A human illustrator drew the Ajna Lion, Laszlo’s main emblem, from start to finish. A single blue eye looks out from a mane of red, yellow and green. The illustrator offset the coloured outlines to create chromatic aberration, so the lion seems to lift off the hoodie, sticker or other surface it’s printed on.</p>
       <p>The gold LASZLO wordmark can sit beside the lion or stand on its own, even on the opposite side of a garment.</p>
       <div class="jungle-identity">${artwork('ajna-lion', 'Ajna Lion emblem with a single blue eye and a multicoloured mane', 651, 909, true)}
       ${artwork('laszlo-wordmark', 'LASZLO gold wordmark', 2048, 350, true)}</div>
       <p class="jungle-render-note">In the 3D studies, the emblem takes on a body and a habitat. The same blue eye catches the light in a moonlit jungle and beneath a sunlit canopy.</p>
       <div class="jungle-renders">
         <figure><figcaption>Moonlight</figcaption>${artwork('ajna-night', '3D Ajna Lion walking through a moonlit jungle', 1536, 1024, true)}</figure>
         <figure><figcaption>Daylight</figcaption>${artwork('ajna-day', '3D Ajna Lion walking beneath a sunlit jungle canopy', 1536, 1024, true)}</figure>
       </div>`],
    ['The artist website', 'Enter the jungle.',
      `<p>JungleLaz.net gives a first-time listener several ways into Laszlo’s work. Enter the 3D jungle, play a record, watch a film or read <em>The Lion’s Origins</em>, his story in twelve chapters. The Inner Circle gives people who want to return a direct connection to the artist.</p>
       <div class="jungle-devices">
         <figure><figcaption>Desktop walkthrough</figcaption>${videoThumbnail('desktop-tour', 'Desktop walkthrough of JungleLaz.net', 706)}</figure>
         <figure><figcaption>Mobile walkthrough</figcaption>${videoThumbnail('mobile-tour-portrait', 'Mobile walkthrough of JungleLaz.net', 1566, 720)}</figure>
       </div>
       ${link('https://junglelaz.net/', 'Visit JungleLaz.net')}`],
    ['Merchandise & store', 'Two sides of the same hoodie.',
      `<p>On the Desert Dust hoodie, the gold name runs across the chest. Turn it around and the Ajna Lion fills the back. Black and white tees give the same emblem a different canvas. The artist’s own store brings the clothing and digital music care packages together.</p>
       <div class="jungle-garments">${artwork('hoodie-front', 'Desert Dust hoodie, front with gold LASZLO wordmark', 768, 768)}
       ${artwork('hoodie-back', 'Desert Dust hoodie, back with Ajna Lion emblem', 768, 768)}</div>
       ${videoThumbnail('store-tour', 'Desktop walkthrough of the Jungle Laz merchandise store', 702)}
       ${link('https://junglelaz.net/store/', 'Explore the store')}`],
    ['Mixtape · 24 tracks', 'Dreams Of A Poet',
      `<p>At 24 tracks, <em>DOAP: Dreams Of A Poet</em> is Laszlo’s largest mixtape to date. It features Grammy-nominated producers and well-known South African artists.</p>
       <p>Mantrium designed all the graphics and merchandise for the release. The barefoot child on the 432Hz Remastered Deluxe Edition cover is based on a photograph of Laszlo at three years old. Affectionately known as “The DOAP Boy”, he now appears on merchandise and stickers, and in videos and animations.</p>
       <div class="jungle-renders doap-prints">
         <figure><figcaption>Laszlo at three · original photograph</figcaption>${artwork('doap-original-photo', 'Three-year-old Laszlo standing barefoot in shallow water, the reference photograph for The DOAP Boy', 292, 478)}</figure>
         <figure><figcaption>Deluxe edition CD</figcaption>${artwork('doap-cover', 'Dreams Of A Poet deluxe edition CD jewel case', 430, 430, true)}</figure>
       </div>
       <p>We created 21 animated lyric videos for <em>Dreams Of A Poet</em>. We used the DOAP CD artwork as the starting point and animated it differently for each song.</p>
       ${link('https://www.youtube.com/watch?v=_23gUZVwlOk&amp;list=PLE5r42duDDmhcR3dgzagPwZzvg_sKfHao&amp;pp=8AUBsAgC', 'Watch the DOAP lyric video playlist on YouTube')}
       <p class="jungle-render-note">The DOAP Boy fills the back of the aqua tee and shares the sticker sheet with the Ajna Lion. The black tee pairs the cover portrait with a verse in Laszlo’s handwriting. On the rope cap, the boy stands between the gold DOAP initials.</p>
       <div class="jungle-renders jungle-garments">
         <figure><figcaption>Aqua tee</figcaption>${artwork('doap-aqua-tee', 'Aqua DOAP T-shirt, front and back', 430, 430, true)}</figure>
         <figure><figcaption>Handwritten lyric tee</figcaption>${artwork('doap-black-tee', 'Black DOAP T-shirt with cover portrait and handwritten verse', 430, 430, true)}</figure>
         <figure class="doap-prints"><figcaption>Sticker sheet</figcaption>${artwork('doap-stickers', 'DOAP sticker sheet featuring The DOAP Boy, the Ajna Lion and gold lettering', 303, 430, true)}</figure>
         <figure><figcaption>DOAP rope cap</figcaption>${artwork('doap-rope-cap', 'Turquoise DOAP cap with gold lettering and white rope', 430, 430, true)}</figure>
       </div>`],
    ['A–Z Digital Presence Dashboard', 'Where a release travels.',
      `<p>A song can find its audience on a social feed, on a streaming service, in a store or through a music NFT. The A–Z Digital Presence Dashboard brings each of those channels into one view so Laszlo can follow a release beyond its launch day.</p>
       <figure class="jungle-dashboard">${artwork('dashboard', 'Jungle Laz creator overview showing followers, video views, music streams and individual platform cards', 1359, 863, true)}</figure>
       <dl class="jungle-channels"><div><dt>Social media</dt><dd>Reach and engagement across the artist’s channels.</dd></div>
       <div><dt>Streaming</dt><dd>Listening activity across the platforms carrying the catalogue.</dd></div>
       <div><dt>Stores</dt><dd>Sales activity across music and merchandise outlets.</dd></div>
       <div><dt>NFT platforms</dt><dd>Activity around the artist’s digital music editions.</dd></div></dl>`],
    ['AI-updatable press kit', 'An introduction that stays current.',
      `<p>A booker needs a quick introduction. A journalist may want the story behind a record. The press kit brings the biography, discography, visuals and social links into one place. AI-assisted updates let the team refresh a release or a milestone without rebuilding the presentation.</p>
       ${artwork('press-kit', 'Jungle Laz press-kit mockup showing the cover, biography, discography, social media and endorsements', 1980, 1080, true)}`],
    ['AI-assisted outreach', 'A different pitch for each listener.',
      `<p>A producer considering a <em>Jungle Boy</em> remix needs stems. A music editor needs the track, its story and a press kit. The outreach workflows help identify relevant contacts, prepare a pitch for each recipient and track replies and follow-ups.</p>
`],
    ['AI personal assistant', 'More time to write and record.',
      `<p>Mantrium built an AI assistant for Laszlo, the artist behind Jungle Laz. It researches industry contacts, drafts pitches and tracks who needs a follow-up.</p>
       <p style="border-inline-start:2px solid currentColor;padding-inline-start:1em">Laszlo estimates the assistant helps with <strong style="display:block;font:inherit;font-size:clamp(3rem,7vw,6rem);line-height:1.1;letter-spacing:-.05em">70%</strong> <strong>of his routine music-business tasks.</strong></p>
       <p>That gives him more time to write songs and record them.</p>`],
    ['Music video · Jungle Boy', 'Costa Rica,<br>on camera.',
      `<p>Laszlo filmed <em>Jungle Boy</em> while living in Costa Rica. The landscape and live performance anchor the video. AI-enhanced special effects add a second visual layer to the original footage.</p>
       ${videoThumbnail('jungle-boy-orb', 'Jungle Boy · official music video', 720)}
       ${fullVideo('Jungle Boy', 'itAmJ9AsN18')}`],
    ['Music video · Aura', 'An unlikely cast.',
      `<p><em>Aura</em> pairs cinematography with AI to bring Laszlo into a world populated by familiar faces. Stylised cameos depict Eminem, Tyla, Aura Boy, Cheech &amp; Chong and Pepe, among others. In this effects preview, Laszlo sits on a sports car in one shot and hangs upside down among floating islands in the next.</p>
       ${videoThumbnail('aura-fx', 'Aura music video · AI special effects preview', 720)}
       ${fullVideo('Aura', 'f9fQukuxny4')}`],
    ['Music video · Messiah', 'Water into wine.',
      `<p>For <em>Messiah</em>, we drew inspiration from one of the world’s most famous books, the Bible. In our retelling, Laszlo turns water into wine with the touch of a finger. Red blooms beneath his fingertip, then spreads across the landscape in the wide shot.</p>
       ${videoThumbnail('messiah-fx', 'Messiah music video · AI special effects preview', 720)}
       ${fullVideo('Messiah', 'S0KqcCM_MhU')}`],
    ['The first month', 'First-month achievements',
      `<ul class="jungle-achievements" style="line-height:1.55;padding-inline-start:1.25em;display:grid;gap:.65em"><li>Secured an international artist management contract.</li><li>Secured separate sync licensing representation for the Jungle Laz catalogue.</li><li>Reached 100,000 streams with <em>Jungle Boy</em>.</li><li>Received <em>Jungle Boy</em> remixes from three producers.</li></ul>`]
  ];

  return chapters.map(([label, title, body], i) => {
    const side = i % 2 === 0 ? 'right' : 'left';
    return `<section class="chapter comparison-chapter jungle-chapter copy-${side}" data-orb-side="${side === 'right' ? 'left' : 'right'}">
      <div class="chapter-copy"><div class="chapter-meta"><span class="section-number">${String(i + 1).padStart(2, '0')}</span><span>${label}</span></div>
      <h2>${title}</h2>${body}</div></section>`;
  }).join('');
}

