export function createReadingLightbox() {
  const dialog = document.createElement('dialog');
  dialog.className = 'study-lightbox';
  dialog.setAttribute('aria-label', 'Project media');
  dialog.innerHTML = '<div class="media-heading"><strong></strong><button type="button" aria-label="Close media" autofocus>×</button></div><div class="study-lightbox-scroll" tabindex="0"></div>';
  const heading = dialog.querySelector('strong');
  const stage = dialog.querySelector('.study-lightbox-scroll');
  let opener;
  document.body.append(dialog);
  dialog.querySelector('button').onclick = () => dialog.close();
  for (const type of ['touchstart','touchmove','touchend','wheel','keydown','keyup']) {
    dialog.addEventListener(type, event => event.stopPropagation());
  }
  dialog.addEventListener('close', () => {
    stage.replaceChildren();
    if (opener?.isConnected) opener.focus({preventScroll:true});
    opener = null;
  });
  return {
    get open() { return dialog.open; },
    close() { if (dialog.open) dialog.close(); },
    show(link) {
      opener = link;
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
