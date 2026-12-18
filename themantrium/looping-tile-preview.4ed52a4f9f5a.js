export function attachLoopingPreview(link, still, film, poster, width, height) {
  link.classList.add('study-video');
  link.dataset.loopAnimation = '';
  link.dataset.animationPoster = poster;
  link.href = film;
  link.setAttribute('aria-label', still.alt);
  attachMobileVideo(link, still, film, poster, width, height);
}

export function attachMobileVideo(link, still, film, poster, width, height) {
  const mobile = matchMedia('(max-width:650px), (pointer:coarse) and (hover:none)');
  let video;
  const visibility = new IntersectionObserver(([entry]) => {
    if (!video || entry.target !== video) return;
    if (entry.isIntersecting) video.play().catch(() => {});
    else video.pause();
  });
  function syncTile() {
    if (mobile.matches && !video) {
      video = document.createElement('video');
      video.defaultMuted = video.muted = true;
      video.playsInline = true;
      video.loop = true;
      video.width = width;
      video.height = height;
      video.preload = 'none';
      video.poster = poster;
      video.src = film;
      video.setAttribute('aria-label', still.alt);
      video.style.cssText = still.style.cssText;
      still.style.display = 'none';
      link.append(video);
      visibility.observe(video);
    } else if (!mobile.matches && video) {
      visibility.unobserve(video);
      video.pause();
      video.remove();
      video = null;
      still.style.display = 'block';
    }
  }
  syncTile();
  mobile.addEventListener('change', syncTile);
  addEventListener('mantrium:reading-close', () => {
    mobile.removeEventListener('change', syncTile);
    visibility.disconnect();
    video?.pause();
  }, {once: true});
}
