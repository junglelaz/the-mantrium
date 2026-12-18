export function startSceneFrames(renderer, draw, resetClock, score) {
  let frame = 0, suspended = false, contextLost = false, running = false;
  let resumeAudio = false;
  const pausedVideo = new Set();
  function tick(time) {
    frame = 0;
    if (!running) return;
    draw(time);
    if (running) frame = requestAnimationFrame(tick);
  }
  function sync() {
    const active = !document.hidden && !suspended && !contextLost;
    if (active === running) return;
    running = active;
    if (!active) {
      cancelAnimationFrame(frame);
      frame = 0;
      for (const video of document.querySelectorAll('video')) {
        if (!video.paused && !video.ended) { pausedVideo.add(video); video.pause(); }
      }
      if (score.ctx?.state==='running') {
        resumeAudio = true;
        score.ctx.suspend().catch(()=>{});
      }
      return;
    }
    for (const video of pausedVideo) {
      if (video.isConnected && video.getClientRects().length && !video.closest('[hidden]')) video.play().catch(()=>{});
    }
    pausedVideo.clear();
    if (resumeAudio) { resumeAudio=false; score.ctx?.resume().catch(()=>{}); }
    resetClock();
    frame = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',sync);
  const suspend = () => { suspended=true; sync(); };
  const resume = () => { suspended=false; sync(); };
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',resume);
  document.addEventListener('freeze',suspend);
  document.addEventListener('resume',resume);
  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    contextLost=true;
    sync();
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    contextLost=false;
    renderer.shadowMap.needsUpdate=true;
    sync();
  });
  sync();
}
