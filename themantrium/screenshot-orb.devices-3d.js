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
 .crystal-viewer[data-scroll-preview]{pointer-events:none}
 .crystal-viewer[data-scroll-preview] *{pointer-events:none!important}
 .crystal-viewer[data-scroll-preview] .crystal-controls{display:none}
 .crystal-viewer[data-orb-device] .crystal-orb{overflow:visible;mask:none;-webkit-mask:none}
 .crystal-viewer[data-orb-device] .crystal-scroll{overflow:visible;opacity:1;z-index:1}
 .crystal-viewer[data-orb-device] .crystal-scroll.is-switching{opacity:0}
 .crystal-viewer[data-orb-device] .crystal-controls{top:calc(108% + 14px)}
 .orb-mount{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);perspective:clamp(540px,84vmin,1000px)}
 .orb-mount-laptop{width:min(114%,94vw);aspect-ratio:1.69}
 .orb-mount-phone{height:min(115%,78vh);aspect-ratio:.49}
 .orb-arrival,.orb-device{position:absolute;inset:0;transform-style:preserve-3d}
 .orb-arrival{animation:orb-emerge .78s cubic-bezier(.16,.78,.23,1) both}
 @keyframes orb-emerge{from{opacity:0;transform:translateZ(-95px) scale(.65)}to{opacity:1;transform:translateZ(0) scale(1)}}
 .orb-device{--base-y:-4deg;--pitch:0deg;--yaw:0deg;--depth:clamp(3px,.38vw,7px);box-sizing:border-box;transform:rotateX(calc(-2deg + var(--pitch))) rotateY(calc(var(--base-y) + var(--yaw)));transition:transform .17s ease-out}
 .orb-iphone{--base-y:-7deg;--depth:clamp(5px,.65vw,12px)}
 .orb-shell{position:absolute;pointer-events:none;transform-style:preserve-3d}
 .orb-shell i{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(110deg,#787e83,#dadbdd 22%,#6b7278 48%,#92989c 77%,#515860);transform:translateZ(var(--slice))}
 .orb-shell i:first-child{--slice:calc(-1 * var(--depth));box-shadow:0 8px 14px #17263242}
 .orb-shell i:nth-child(2){--slice:calc(-.68 * var(--depth))}
 .orb-shell i:nth-child(3){--slice:calc(-.35 * var(--depth))}
 @media(prefers-reduced-motion:reduce){.orb-arrival{animation:none}.orb-device{transition:none}}
 .orb-device .orb-screen{position:absolute;overflow:hidden;background:#080a0c}
 .orb-device .orb-screen video{display:block;width:100%;height:100%;object-fit:contain;object-position:center}
 .orb-macbook .orb-screen,.orb-macbook .orb-shell{inset:0 5% 16%;border-radius:3.5% 3.5% 1.5% 1.5% / 5% 5% 2% 2%}
 .orb-macbook .orb-screen{box-shadow:0 0 0 1px #a8b2b6,inset 0 0 0 1px #545b63;transform:translateZ(.5px)}
 .orb-macbook .orb-screen video{position:absolute;left:2%;top:4%;width:96%;height:91%}
 .orb-macbook .orb-screen::after{content:"";position:absolute;left:49.7%;top:1.25%;width:.6%;aspect-ratio:1;border-radius:50%;background:#34404a}
 .orb-macbook .orb-deck{position:absolute;top:84%;left:5%;width:90%;height:31%;transform-origin:50% 0;transform:rotateX(72deg);transform-style:preserve-3d;border-radius:1% 1% 4% 4%;background:linear-gradient(100deg,#89929b,#d9dee2 19%,#bfc6ce 65%,#e0e3e6 91%,#8e979f)}
 .orb-deck::before{content:"";position:absolute;inset:7% 8% 47%;background:repeating-linear-gradient(0deg,transparent 0 17%,#9ca4ac 17% 21%),repeating-linear-gradient(90deg,#384049 0 5.5%,#98a0a7 5.5% 6.6%);border-radius:2%}
 .orb-deck::after{content:"";position:absolute;inset:58% 41% 14%;border:1px solid #89919a;border-radius:8%}
 .orb-deck-lip{position:absolute;inset:100% 1% auto;height:var(--depth);transform-origin:top;transform:rotateX(-90deg);background:linear-gradient(#d8dce0,#868e97 58%,#626b76);border-radius:0 0 3px 3px}
 .orb-iphone,.orb-iphone .orb-shell{border-radius:19% / 9.3%}
 .orb-iphone .orb-shell{inset:0}
 .orb-iphone::before{content:"";position:absolute;inset:0;transform:translateZ(.1px);border-radius:inherit;background:linear-gradient(110deg,#e6e1d9,#9b9b96 16%,#464a50 45%,#a9acae 78%,#e1dfd8);box-shadow:inset 0 0 0 1px #cfd0cc,0 0 0 1px #52545a}
 .orb-iphone .orb-screen{transform:translateZ(1px)}
 .orb-phone-buttons{position:absolute;top:30%;left:-1%;width:2.3%;height:13%;border-radius:3px;background:linear-gradient(90deg,#656b71,#bfc3c4);transform:translateZ(calc(-.5 * var(--depth)))}
 .orb-iphone .orb-screen{inset:1.25% 2.65%;border-radius:17% / 8.4%;box-shadow:0 0 0 1px #232526}
 .orb-iphone .orb-screen video{position:absolute;left:1.5%;top:5%;width:97%;height:90%}
 .orb-iphone .orb-screen::before{content:"";position:absolute;z-index:1;left:36%;top:2%;width:28%;height:3.1%;border-radius:999px;background:radial-gradient(circle at 83% 50%,#374251 0 3%,#121519 5%,transparent 8%),#030405;box-shadow:0 0 0 1px #171b20}
 .orb-iphone .orb-screen::after{content:"";position:absolute;bottom:1.7%;left:35%;width:30%;height:.7%;border-radius:999px;background:#c9cbce}
 .orb-comparison-label{display:none}
 @media(min-width:651px) and (hover:hover){
 .orb-comparison-label:not(:empty){display:block;position:absolute;z-index:5;top:8%;left:50%;transform:translateX(-50%);pointer-events:none;color:white;background:none;padding:0;font:700 clamp(13px,1.45vw,24px)/1.2 sans-serif;letter-spacing:.17em;text-shadow:0 0 3px #7392ad,0 0 8px #c7e7ff,0 1px 2px #46617b}
 @media(prefers-reduced-motion:no-preference){.orb-comparison-label span{display:block;animation:orb-label-smoke .85s ease-out both}.crystal-viewer.is-fading .orb-comparison-label,.crystal-orb:has(.is-switching) .orb-comparison-label{filter:blur(5px);opacity:0;transition:filter .28s,opacity .28s}}
 }
 @keyframes orb-label-smoke{from{opacity:0;filter:blur(7px);transform:translateY(4px)}to{opacity:1;filter:blur(0);transform:translateY(0)}}`;
 document.head.append(style);
 const scroll=root.querySelector('.crystal-scroll'),close=root.querySelector('.orb-close');
 const hint=root.querySelector('.orb-hint'),playback=root.querySelector('.orb-playback');
 const toggle=playback.querySelector('.orb-toggle'),mute=playback.querySelector('.orb-mute'),seek=playback.querySelector('input');
 const fallback=root.querySelector('.orb-fallback');
 let automatic=false;
 let active=false,trigger=null,fadeTimer=null,request=0,player=null;
 const mobile=matchMedia('(max-width:650px), (pointer:coarse) and (hover:none)');
 let lightbox=null,fullImage=null,imageOpener=null;
 function showLightbox(link){
  if(!lightbox){
   lightbox=document.createElement('dialog');lightbox.className='study-lightbox';
   lightbox.setAttribute('aria-label','Full-size project image');
   lightbox.innerHTML='<button type="button" aria-label="Close image" autofocus>×</button><div class="study-lightbox-scroll" tabindex="0" aria-label="Full-size image"><img alt=""></div>';
   document.body.append(lightbox);fullImage=lightbox.querySelector('img');
   lightbox.querySelector('button').onclick=()=>lightbox.close();
   for(const type of ['touchstart','touchmove','touchend','wheel','keydown','keyup'])
    lightbox.addEventListener(type,event=>event.stopPropagation());
   lightbox.addEventListener('close',()=>{
    fullImage.removeAttribute('src');
    const opener=imageOpener;imageOpener=null;
    if(opener?.isConnected&&opener.getClientRects().length)opener.focus({preventScroll:true});
   });
  }
  imageOpener=link;fullImage.alt=link.querySelector('img').alt;fullImage.src=link.href;
  if(!lightbox.open)lightbox.showModal();
  lightbox.querySelector('.study-lightbox-scroll').scrollTop=0;
 }

 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const hover=matchMedia('(any-hover:hover) and (any-pointer:fine)');
 let mount=null,model=null,mountWidth=0,mountHeight=0;
 let mouseX=null,mouseY=null,lastPitch=0,lastYaw=0;
 const measureDevice=new ResizeObserver(entries=>{
  for(const entry of entries)if(entry.target===mount){
   mountWidth=entry.contentRect.width;
   mountHeight=entry.contentRect.height;
  }
 });
 // Scroll previews pass pointer input through to the article. Observe the pointer
 // on the window and use the resting footprint, so tilting never changes the hit area.
 function releasePointer(){mouseX=mouseY=null;}
 window.addEventListener('pointermove',event=>{
  if(event.pointerType==='mouse'){mouseX=event.clientX;mouseY=event.clientY;}
  else releasePointer();
 },{capture:true,passive:true});
 window.addEventListener('pointerout',event=>{if(!event.relatedTarget)releasePointer();},true);
 window.addEventListener('blur',releasePointer);
 function tiltDevice(centerX,centerY){
  if(!model)return;
  let pitch=0,yaw=0;
  if(mouseX!==null && mountWidth && mountHeight && hover.matches && !reduced.matches){
   const x=2*(mouseX-centerX)/mountWidth,y=2*(mouseY-centerY)/mountHeight;
   if(Math.abs(x)<=1 && Math.abs(y)<=1){
    pitch=Math.round(-y*100)/10;
    yaw=Math.round(x*130)/10;
   }
  }
  if(pitch!==lastPitch){model.style.setProperty('--pitch',pitch+'deg');lastPitch=pitch;}
  if(yaw!==lastYaw){model.style.setProperty('--yaw',yaw+'deg');lastYaw=yaw;}
 }
 function mountDevice(video,portrait){
  mount=document.createElement('div');
  mount.className='orb-mount '+(portrait?'orb-mount-phone':'orb-mount-laptop');
  const arrival=document.createElement('div');
  arrival.className='orb-arrival';
  model=document.createElement('div');
  model.className='orb-device '+(portrait?'orb-iphone':'orb-macbook');
  model.setAttribute('role','group');
  model.setAttribute('aria-label',portrait?'iPhone walkthrough':'MacBook walkthrough');
  model.innerHTML='<div class="orb-shell" aria-hidden="true"><i></i><i></i><i></i></div><div class="orb-screen"></div>'+
   (portrait?'<div class="orb-phone-buttons" aria-hidden="true"></div>':'<div class="orb-deck" aria-hidden="true"><i class="orb-deck-lip"></i></div>');
  model.querySelector('.orb-screen').append(video);
  arrival.append(model);
  mount.append(arrival);
  root.setAttribute('data-orb-device',portrait?'phone':'laptop');
  scroll.replaceChildren(mount);
  measureDevice.observe(mount);
 }
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const pauseFilm=()=>{
  if(player?.tagName==='VIDEO')player.pause();
  else if(player?.tagName==='IFRAME')player.contentWindow?.postMessage(
   JSON.stringify({event:'command',func:'pauseVideo',args:[]}),'https://www.youtube-nocookie.com');
 };
 const stopFilm=()=>{
  if(mount){
   measureDevice.unobserve(mount);
   mount=model=null;
   mountWidth=mountHeight=lastPitch=lastYaw=0;
   root.removeAttribute('data-orb-device');
  }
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
  pauseFilm();
  root.classList.add('is-fading');
  clearTimeout(fadeTimer);
  fadeTimer=setTimeout(()=>{
   stopFilm();
   root.hidden=true;
   scroll.replaceChildren();
   root.classList.remove('is-fading');
  },reduced.matches?100:450);
  if(restoreFocus && trigger?.isConnected)trigger.focus({preventScroll:true});
 }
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
  if(!automatic){dispatchEvent(new Event('blur'));close.focus({preventScroll:true});}
 }

 async function showImage(link,ticket,switching){
  const next=new Image();
  next.alt=link.querySelector('img').alt;
  next.src=link.href;
  try{
   await Promise.all([next.decode(),delay(switching?(reduced.matches?100:300):0)]);
  }catch{
   if(ticket===request)dismiss(!automatic);
   return;
  }
  if(ticket!==request || !active)return;
  stopFilm();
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
  scroll.replaceChildren(next);
  reveal(ticket);
  if(!automatic)scroll.focus({preventScroll:true});
  requestAnimationFrame(()=>{
   if(ticket!==request)return;
   scroll.scrollTop=0;
   const overflow=scroll.scrollWidth-scroll.clientWidth;
   scroll.scrollLeft=wide?overflow/2:0;
   syncScrollHint();
  });
 }

 function syncScrollHint(){
  const image=scroll.firstElementChild;
  hint.hidden=!(active && image?.tagName==='IMG' && image.naturalHeight>image.naturalWidth && scroll.clientHeight>0 && scroll.scrollHeight>scroll.clientHeight+2);
 }
 new ResizeObserver(syncScrollHint).observe(scroll);
 async function showFilm(link,ticket,switching){
  if(switching)await delay(reduced.matches?100:300);
  if(ticket!==request || !active)return;
  stopFilm();
  label.replaceChildren();
  const id=link.dataset.youtubeId;
  const title=link.getAttribute('aria-label');
  const poster=link.querySelector('img').src;
  root.dataset.mode=id?'youtube':'video';
  document.body.classList.toggle('mobile-orb-film',mobile.matches&&!automatic);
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
   frame.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&playsinline=1&enablejsapi=1&origin='+encodeURIComponent(location.origin)+(automatic?'&mute=1&controls=0':'');
   player=frame;
   scroll.replaceChildren(frame);
  }else{
   const video=document.createElement('video');
   player=video;
   video.playsInline=true;
   video.defaultMuted=video.muted=automatic;
   video.loop=automatic;
   video.poster=poster;
   video.setAttribute('aria-label',title);
   video.src=link.href;
   seek.value='0';
   seek.disabled=true;
   toggle.textContent='Play';
   mute.textContent=video.muted?'Unmute':'Mute';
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
   if(link.closest('.jungle-devices')){
    const thumb=link.querySelector('img');
    const portrait=Number(thumb.getAttribute('height'))>Number(thumb.getAttribute('width'));
    mountDevice(video,portrait);
   }else scroll.replaceChildren(video);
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

 function openMedia(link,auto){
  const switching=!root.hidden && scroll.firstElementChild!==null;
  pauseFilm();
  automatic=auto;
  trigger=link;
  active=true;
  const ticket=++request;
  clearTimeout(fadeTimer);
  root.toggleAttribute('data-scroll-preview',auto);
  root.inert=auto;
  root.hidden=false;
  if(!switching)root.classList.add('is-fading');
  scroll.classList.add('is-switching');
  if(link.matches('a.study-video'))showFilm(link,ticket,switching);
  else showImage(link,ticket,switching);
 }

 window.addEventListener('mantrium:preview',event=>{
  if(lightbox?.open)return;
  const link=event.detail;
  if(!link?.matches('a.study-image,a.study-video') || !link.querySelector('img')){
   if(active)dismiss(false);
   return;
  }
  if(active && trigger===link)return;
  openMedia(link,true);
 });

 document.addEventListener('click',event=>{
  const link=event.target.closest?.('a.study-image,a.study-video');
  if(!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
  event.preventDefault();
  if(!link.matches('a.study-video') && mobile.matches){
   dismiss(false);
   showLightbox(link);
   return;
  }
  openMedia(link,false);
 });

 root.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
 for(const name of ['touchstart','touchmove','touchend','keydown','keyup'])root.addEventListener(name,e=>{
  e.stopPropagation();
  if(name==='keydown' && e.key==='Escape'){e.preventDefault();dismiss();}
 });
 const point=new T.Vector3(),local=new T.Vector3();
 return {get mobileVideoOpen(){return active && !automatic && mobile.matches && (root.dataset.mode==='video' || root.dataset.mode==='youtube');},update(camera,orb,visible){
  if(lightbox?.open&&!visible)lightbox.close();
  // The outgoing media is still on screen until its opacity transition ends.
  if(!active && root.hidden)return;
  if(!visible){
   if(active && !automatic)dismiss(false);
   root.hidden=true;
   return;
  }
  root.hidden=false;
  local.copy(orb.position).applyMatrix4(camera.matrixWorldInverse);
  const radius=orb.geometry.parameters.radius*orb.scale.x,depth=-local.z;
  // Perspective shifts the visible sphere silhouette away from its projected centre.
  point.copy(local);const silhouette=depth*depth/(depth*depth-radius*radius);point.x*=silhouette;point.y*=silhouette;point.applyMatrix4(camera.projectionMatrix);
  const pixels=radius/(depth*Math.tan(T.MathUtils.degToRad(camera.fov/2)))*innerHeight*.5;
  // An inset from the projected sphere leaves its luminous rim visible and contains every corner.
  const centerX=(point.x*.5+.5)*innerWidth,centerY=(-point.y*.5+.5)*innerHeight;
  root.style.width=root.style.height=(pixels*1.87)+'px';root.style.left=centerX+'px';root.style.top=centerY+'px';
  if(active)tiltDevice(centerX,centerY);
 },dismiss};
}
