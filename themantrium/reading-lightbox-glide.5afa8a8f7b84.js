export function createReadingLightbox() {
  const dialog = document.createElement('dialog');
  dialog.className = 'study-lightbox';
  dialog.setAttribute('aria-label', 'Project media');
  dialog.innerHTML = '<div class="media-heading"><strong></strong><div class="media-comparison" role="group" aria-label="Compare images" hidden></div><button type="button" aria-label="Close media" autofocus>×</button></div><div class="study-lightbox-scroll" tabindex="0"></div>';
  const heading = dialog.querySelector('strong');
  const stage = dialog.querySelector('.study-lightbox-scroll');
  const controls = dialog.querySelector('.media-comparison');
  const style = document.createElement('style');
  style.textContent = `
    .study-lightbox .media-comparison:not([hidden]){display:flex;gap:.35rem;margin-inline:auto}
    .study-lightbox .media-comparison button{font:inherit;font-size:.78rem;min-width:0;width:auto;
      padding:.35rem .55rem;border:1px solid currentColor;border-radius:.25rem}
    .study-lightbox .media-comparison button[aria-pressed="false"]{opacity:.62}
    .study-lightbox .study-lightbox-scroll{position:relative}
    .study-lightbox .study-lightbox-scroll img.media-outgoing{position:absolute;inset-inline:0;pointer-events:none}
  `;
  document.head.append(style);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let opener;
  let request = 0;

  function comparisonSide(link) {
    const caption = link.closest('figure')?.querySelector('figcaption')?.textContent;
    return [link.dataset.orbVersion, link.dataset.orbLabel, link.dataset.comparison, caption,
      link.querySelector('img')?.alt, link.href?.split('/').pop()]
      .map(value => /\b(before|after)\b/i.exec(value || '')?.[1].toLowerCase()).find(Boolean);
  }

  function comparisonButtons(link) {
    const pair = link.closest('.comparison-pair');
    const choices = [...pair?.querySelectorAll('a.study-image:not(.study-video)') || []];
    const sides = ['before', 'after'].map(side => choices.find(choice => comparisonSide(choice) === side));
    controls.replaceChildren();
    controls.hidden = !sides.includes(link) || sides.some(choice => !choice);
    if (controls.hidden) return;
    sides.forEach((choice, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = index === 0 ? 'Before' : 'After';
      button.setAttribute('aria-pressed', String(choice === link));
      button.onclick = () => compare(choice, button);
      controls.append(button);
    });
  }

  async function compare(link, button) {
    const ticket = ++request;
    if (button.getAttribute('aria-pressed') === 'true') return;
    const old = stage.firstElementChild;
    if (old?.tagName !== 'IMG') return;
    const next = new Image();
    next.alt = link.querySelector('img')?.alt || link.getAttribute('aria-label') || 'Project media';
    next.src = link.href;
    try { await next.decode(); } catch { return; }
    if (ticket !== request || !dialog.open) return;

    const top = old.getBoundingClientRect().top - stage.getBoundingClientRect().top;
    heading.textContent = comparisonSide(link).toUpperCase();
    for (const control of controls.querySelectorAll('button')) {
      control.setAttribute('aria-pressed', String(control === button));
    }
    if (reduced.matches) {
      stage.replaceChildren(next);
    } else {
      const outgoing = old.cloneNode();
      outgoing.alt = '';
      outgoing.setAttribute('aria-hidden', 'true');
      outgoing.classList.add('media-outgoing');
      outgoing.style.top = top + 'px';
      next.style.position = 'relative';
      next.style.zIndex = '1';
      stage.replaceChildren(next, outgoing);
      const clear = () => {
        outgoing.remove();
        next.style.removeProperty('position');
        next.style.removeProperty('z-index');
      };
      const timing = { duration: 320, easing: 'ease-in-out', fill: 'backwards' };
      if (/\.png$/i.test(new URL(next.src).pathname)) outgoing.animate([{ opacity: 1 }, { opacity: 0 }], timing);
      next.animate([{ opacity: 0 }, { opacity: 1 }], timing).finished.then(clear, clear);
    }
    stage.scrollTop = 0;
  }
  document.body.append(dialog);
  dialog.querySelector('button').onclick = () => dialog.close();
  for (const type of ['touchstart','touchmove','touchend','wheel','keydown','keyup']) {
    dialog.addEventListener(type, event => event.stopPropagation());
  }
  dialog.addEventListener('close', () => {
    ++request;
    controls.replaceChildren();
    controls.hidden = true;
    stage.replaceChildren();
    if (opener?.isConnected) opener.focus({preventScroll:true});
    opener = null;
  });
  return {
    get open() { return dialog.open; },
    close() { if (dialog.open) dialog.close(); },
    show(link) {
      ++request;
      opener = link;
      comparisonButtons(link);
      const thumb = link.matches('img,video') ? link : link.querySelector('img,video');
      const title = thumb?.alt || link.getAttribute('aria-label') || 'Project media';
      const figure = link.closest('figure');
      const caption = figure?.querySelector('figcaption')?.textContent || '';
      const label = [link.dataset.orbLabel, link.dataset.comparison, caption, title, link.href?.split('/').pop()]
        .map(value => /\b(before|after)\b/i.exec(value || '')?.[1]).find(Boolean);
      heading.textContent = label?.toUpperCase() || '';
      let node = thumb || link;
      let layers = [];
      while (node && node.id !== 'temple-pages') {
        const style = getComputedStyle(node);
        if (style.backgroundImage.startsWith('linear-gradient')) layers.push(style.backgroundImage);
        const color = style.backgroundColor;
        if (color && color !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(color)) {
          layers.push('linear-gradient('+color+','+color+')');
          if (!color.startsWith('rgba')) break;
        }
        node = node.parentElement;
      }
      stage.style.background = layers.length ? layers.join(',') : 'transparent';
      const youtube = link.dataset.youtubeId;
      let media;
      if (youtube) {
        media = document.createElement('iframe');
        media.title = title;
        media.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
        media.allowFullscreen = true;
        media.referrerPolicy = 'strict-origin-when-cross-origin';
        media.src = 'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(youtube)+'?autoplay=1&playsinline=1';
      } else if (link.matches('.study-video,video') || link.querySelector('video')) {
        media = document.createElement('video');
        media.controls = true;
        media.playsInline = true;
        media.poster = thumb?.poster || thumb?.currentSrc || '';
        if (link.hasAttribute('data-loop-animation')) {
          media.defaultMuted = media.muted = true;
          media.loop = true;
          media.poster = link.dataset.animationPoster;
        }
        media.src = link.href || link.currentSrc || link.src;
        media.setAttribute('aria-label', title);
      } else {
        media = new Image();
        media.alt = title;
        media.src = link.href || thumb?.currentSrc || thumb?.src;
      }
      stage.replaceChildren(media);
      if (!dialog.open) dialog.showModal();
      stage.scrollTop = 0;
      if (media.tagName === 'VIDEO') media.play().catch(() => {});
    }
  };
}
