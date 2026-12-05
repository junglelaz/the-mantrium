import {createReadingLightbox} from '/themantrium/reading-lightbox-glide.5afa8a8f7b84.js';
import * as T from 'three';
export function createScreenshotOrb(){
 const root=document.createElement('div');
 root.className='crystal-viewer';
 root.hidden=true;
 root.innerHTML=`<div class="crystal-orb"><div class="crystal-scroll" tabindex="0" role="region" aria-label="Screenshot inside the crystal ball"></div><div class="crystal-glass" aria-hidden="true"></div></div>
  <div class="crystal-controls"><span class="orb-hint">Scroll to see more</span>
   <div class="orb-playback" hidden><button type="button" class="orb-toggle">Play</button><input type="range" min="0" step="0.1" value="0" aria-label="Seek video"><button type="button" class="orb-mute">Mute</button></div>
   <a class="orb-fallback" target="_blank" rel="noopener" hidden>Open video</a><button type="button" class="orb-close" aria-label="Close screenshot">×</button></div>`;
 document.body.append(root);
 const label=document.createElement('span');
 label.className='orb-comparison-label';
 root.querySelector('.crystal-orb').append(label);
 const style=document.createElement('style');
 style.textContent=`
 .crystal-viewer .crystal-scroll img.orb-identity{width:100%;height:100%;min-width:0;max-width:100%;box-sizing:border-box;padding:16%;object-fit:contain;object-position:center}
 .orb-comparison-label{display:none}
 @media(min-width:651px) and (hover:hover){
 .orb-comparison-label:not(:empty){display:block;position:absolute;z-index:5;top:8%;left:50%;transform:translateX(-50%);pointer-events:none;color:white;background:none;padding:0;font:700 clamp(13px,1.45vw,24px)/1.2 sans-serif;letter-spacing:.17em;text-shadow:0 0 3px #7392ad,0 0 8px #c7e7ff,0 1px 2px #46617b}
 @media(prefers-reduced-motion:no-preference){.orb-comparison-label span{display:block;animation:orb-label-smoke .85s ease-out both}.crystal-viewer.is-fading .orb-comparison-label,.crystal-orb:has(.is-switching) .orb-comparison-label{filter:blur(5px);opacity:0;transition:filter .28s,opacity .28s}}
 }
 @keyframes orb-label-smoke{from{opacity:0;filter:blur(7px);transform:translateY(4px)}to{opacity:1;filter:blur(0);transform:translateY(0)}}`;
 style.textContent += '@media (max-width:650px), (pointer:coarse){body.temple-reading-open .crystal-viewer{display:none!important}.study-lightbox .media-comparison button{border-color:transparent!important}}';
 document.head.append(style);
 const scroll=root.querySelector('.crystal-scroll'),close=root.querySelector('.orb-close');
 const hint=root.querySelector('.orb-hint'),playback=root.querySelector('.orb-playback');
 const toggle=playback.querySelector('.orb-toggle'),mute=playback.querySelector('.orb-mute'),seek=playback.querySelector('input');
 const fallback=root.querySelector('.orb-fallback');
 let active=false,trigger=null,fadeTimer=null,request=0,player=null;
 const mobile=matchMedia('(max-width:650px), (pointer:coarse)');
 const lightbox=createReadingLightbox();
 document.addEventListener('click',event=>{
   if(!mobile.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
   const source=event.target.closest?.('.temple-reading a.study-image,.temple-reading a.study-video,.temple-reading video,.temple-reading img');
   if(!source)return;
   const link=source.closest('a');
   if(link && !link.matches('.study-image,.study-video'))return;
   event.preventDefault();event.stopImmediatePropagation();
   dismiss(false);lightbox.show(link||source);
 },true);


 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const stopFilm=()=>{
  if(player?.tagName==='VIDEO'){
   player.pause();
   player.removeAttribute('src');
   player.load();
  }
  player?.remove();
  player=null;
  document.body.classList.remove('mobile-orb-film');
 };

 function dismiss(restoreFocus=true){
  if(!active)return;
  active=false;
  request++;
  stopFilm();
  root.classList.add('is-fading');
  clearTimeout(fadeTimer);
  fadeTimer=setTimeout(()=>{
   root.hidden=true;
   scroll.replaceChildren();
   root.classList.remove('is-fading');
  },reduced.matches?100:450);
  if(restoreFocus && trigger?.isConnected)trigger.focus({preventScroll:true});
 }
 mobile.addEventListener('change',()=>{
  if(!mobile.matches || (!active && root.hidden))return;
  dismiss(false);
  clearTimeout(fadeTimer);
  stopFilm();
  scroll.replaceChildren();
  root.hidden=true;
  root.classList.remove('is-fading');
 });
 close.onclick=()=>dismiss();
 function leaveViewer(){
  dismiss(false);
  if(lightbox?.open)lightbox.close();
 }
 mobile.addEventListener('change',leaveViewer);
 window.addEventListener('pagehide',leaveViewer);
 window.addEventListener('mantrium:reading-close',leaveViewer);

 function reveal(ticket){
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(ticket!==request || !active)return;
   root.classList.remove('is-fading');
   scroll.classList.remove('is-switching');
  }));
  dispatchEvent(new Event('blur'));
  close.focus({preventScroll:true});
 }

 let displayedPhoto;
 function pairedPhoto(link){
  const pair=link.closest('.comparison-pair');
  return Boolean(pair && displayedPhoto!==link && displayedPhoto?.closest('.comparison-pair')===pair &&
   !link.hasAttribute('data-orb-page') && !link.matches('.study-video') &&
   root.dataset.mode==='image' && scroll.firstElementChild?.tagName==='IMG');
 }
 function swapPhoto(next,crossfade){
  const previous=scroll.firstElementChild;
  if(!crossfade || reduced.matches || previous?.tagName!=='IMG'){
   scroll.replaceChildren(next);
   return;
  }
  const outgoing=previous.cloneNode();
  outgoing.alt='';
  outgoing.setAttribute('aria-hidden','true');
  outgoing.style.cssText='position:absolute;inset:0 auto auto 0;pointer-events:none';
  next.style.position='relative';
  next.style.zIndex='1';
  scroll.replaceChildren(next,outgoing);
  const timing={duration:320,easing:'ease-in-out',fill:'backwards'};
  if(next.classList.contains('orb-identity'))outgoing.animate([{opacity:1},{opacity:0}],timing);
  const clear=()=>{
   outgoing.remove();
   next.style.removeProperty('position');
   next.style.removeProperty('z-index');
  };
  next.animate([{opacity:0},{opacity:1}],timing).finished.then(clear,clear);
 }
 async function showImage(link,ticket,switching,crossfade=false){
  const next=new Image();
  next.alt=link.querySelector('img').alt;
  next.src=link.href;
  try{
   await Promise.all([next.decode(),delay(switching && !crossfade && !reduced.matches?300:0)]);
  }catch{
   if(ticket===request && !crossfade)dismiss();
   return;
  }
  if(ticket!==request || !active)return;
  const art=link.classList.contains('jungle-art');
  const identity=Boolean(link.closest('.jungle-identity')) || /\.png$/i.test(new URL(link.href).pathname) || link.dataset.orbFit==='contain';
  next.classList.toggle('orb-identity',identity);
  const wide=art && !identity && next.naturalWidth>next.naturalHeight;
  next.classList.toggle('orb-art-wide',wide);
  root.dataset.mode=art?'art':'image';
  scroll.setAttribute('aria-label','Screenshot inside the crystal ball');
  close.setAttribute('aria-label','Close screenshot');
  playback.hidden=true;
  fallback.hidden=true;
  hint.hidden=true;
  hint.textContent=wide?'':'Scroll to see more';
  const comparison=link.href.split('/').pop().match(/^(before|after)[-_.]/i) || next.alt.match(/^(before|after)\b/i);
  label.replaceChildren();
  if(comparison){const word=document.createElement('span');word.textContent=comparison[1].toUpperCase();label.append(word);}
  swapPhoto(next,crossfade);
  displayedPhoto=link;
  reveal(ticket);
  scroll.focus({preventScroll:true});
  requestAnimationFrame(()=>{
   if(ticket!==request)return;
   scroll.scrollTop=0;
   const overflow=scroll.scrollWidth-scroll.clientWidth;
   scroll.scrollLeft=wide?overflow/2:0;
   if(link.hasAttribute('data-orb-pan'))panOrbImage(next);
   syncScrollHint();
  });
 }

 function websitePanTiming(distance){
  const travel=Math.max(4000,distance/44*1000);
  const topHold=900;
  const bottomArrival=topHold+travel;
  const returnStart=bottomArrival+3000;
  return {travel,topHold,bottomArrival,returnStart,cycle:returnStart+travel};
 }
 function panOrbImage(image){
  if(mobile.matches || reduced.matches)return;
  const distance=scroll.scrollHeight-scroll.clientHeight;
  if(distance<=0)return;
  const {travel,topHold,bottomArrival,returnStart,cycle}=websitePanTiming(distance);
  const input=new AbortController();
  const stop=()=>input.abort();
  for(const event of ['wheel','pointerdown','keydown'])scroll.addEventListener(event,stop,{signal:input.signal,passive:true});
  const start=performance.now();
  function frame(now){
   if(input.signal.aborted || root.hidden || scroll.firstElementChild!==image || reduced.matches){stop();return;}
   const elapsed=(now-start)%cycle;
   const progress=elapsed<bottomArrival?(elapsed-topHold)/travel:1-(elapsed-returnStart)/travel;
   scroll.scrollTop=distance*Math.max(0,Math.min(1,progress));
   requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
 }
 function syncScrollHint(){
  const image=scroll.firstElementChild;
  hint.hidden=!(active && image?.tagName==='IMG' && image.naturalHeight>image.naturalWidth && scroll.clientHeight>0 && scroll.scrollHeight>scroll.clientHeight+2);
 }
 new ResizeObserver(syncScrollHint).observe(scroll);
 function showFilm(link,ticket){
  label.replaceChildren();
  const id=link.dataset.youtubeId;
  const title=link.getAttribute('aria-label');
  const poster=link.querySelector('img').src;
  root.dataset.mode=id?'youtube':'video';
  document.body.classList.toggle('mobile-orb-film',mobile.matches);
  scroll.setAttribute('aria-label','Video inside the crystal ball');
  close.setAttribute('aria-label','Close video');
  hint.hidden=true;
  playback.hidden=Boolean(id);
  fallback.href=link.href;
  fallback.hidden=true;
  scroll.scrollTop=scroll.scrollLeft=0;
  if(id){
   const frame=document.createElement('iframe');
   frame.title=title;
   frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
   frame.allowFullscreen=true;
   frame.referrerPolicy='strict-origin-when-cross-origin';
   frame.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&playsinline=1';
   player=frame;
   scroll.replaceChildren(frame);
  }else{
   const video=document.createElement('video');
   player=video;
   video.playsInline=true;
   video.poster=poster;
   video.setAttribute('aria-label',title);
   if(link.href.endsWith('/berg-run-course-loop.mp4'))video.loop=true;
    if (link.hasAttribute('data-loop-animation')) {
      video.defaultMuted=video.muted=true;
      video.loop=true;
      video.poster=link.dataset.animationPoster;
      video.style.objectFit='contain';
    }
    video.src=link.href;
   seek.value='0';
   seek.disabled=true;
   toggle.textContent='Play';
   mute.textContent='Mute';
   const sync=()=>{
    if(player!==video)return;
    toggle.textContent=video.paused?'Play':'Pause';
    mute.textContent=video.muted?'Unmute':'Mute';
    if(Number.isFinite(video.duration) && video.duration>0){
     seek.disabled=false;
     seek.max=String(video.duration);
     seek.value=String(video.currentTime);
    }
   };
   for(const name of ['play','pause','ended','volumechange','loadedmetadata','timeupdate'])video.addEventListener(name,sync);
   video.addEventListener('error',()=>{if(player===video)fallback.hidden=false;});
   scroll.replaceChildren(video);
   video.play().catch(()=>{if(player===video)sync();});
  }
  reveal(ticket);
 }
 toggle.onclick=()=>{
  if(player?.tagName!=='VIDEO')return;
  if(player.paused)player.play().catch(()=>{});
  else player.pause();
 };
 mute.onclick=()=>{if(player?.tagName==='VIDEO')player.muted=!player.muted;};
 seek.oninput=()=>{if(player?.tagName==='VIDEO' && Number.isFinite(player.duration))player.currentTime=Number(seek.value);};

 document.addEventListener('click',event=>{
  if(mobile.matches)return;
  if(mobile.matches)return;
  const link=event.target.closest?.('a.study-image,a.study-video');
  if(!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
  event.preventDefault();
  const film=link.classList.contains('study-video');

  const switching=active && !root.hidden;
  const crossfade=switching && pairedPhoto(link);
  stopFilm();
  trigger=link;
  active=true;
  const ticket=++request;
  clearTimeout(fadeTimer);
  root.hidden=false;
  if(!switching)root.classList.add('is-fading');
  scroll.classList.toggle('is-switching',!crossfade);
  if(film)showFilm(link,ticket);
  else showImage(link,ticket,switching,crossfade);
 });

 root.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
 for(const name of ['touchstart','touchmove','touchend','keydown','keyup'])root.addEventListener(name,e=>{
  e.stopPropagation();
  if(name==='keydown' && e.key==='Escape'){e.preventDefault();dismiss();}
 });
 const point=new T.Vector3(),local=new T.Vector3();
 return {get mobileVideoOpen(){return active && mobile.matches && (root.dataset.mode==='video' || root.dataset.mode==='youtube');},update(camera,orb,visible){if(lightbox?.open&&!visible)lightbox.close();if(!active)return;if(!visible){dismiss(false);return;}
  local.copy(orb.position).applyMatrix4(camera.matrixWorldInverse);
  const radius=orb.geometry.parameters.radius*orb.scale.x,depth=-local.z;
  // Perspective shifts the visible sphere silhouette away from its projected centre.
  point.copy(local);const silhouette=depth*depth/(depth*depth-radius*radius);point.x*=silhouette;point.y*=silhouette;point.applyMatrix4(camera.projectionMatrix);
  const pixels=radius/(depth*Math.tan(T.MathUtils.degToRad(camera.fov/2)))*innerHeight*.5;
  // An inset from the projected sphere leaves its luminous rim visible and contains every corner.
  root.style.width=root.style.height=(pixels*1.87)+'px';root.style.left=((point.x*.5+.5)*innerWidth)+'px';root.style.top=((-point.y*.5+.5)*innerHeight)+'px';
 },dismiss};
}
