import * as T from 'three';
// Draw the deck in its own physical proportions, then let the hinge and the
// camera foreshorten it together. The same texture is reused across openings.
let deckTexture;
const orbImageTransparency=new Map();
function transparentBackdrop(image,unreadableFallback){
 const source=image.currentSrc||image.src;
 if(orbImageTransparency.has(source))return orbImageTransparency.get(source);
 // Inspect the decoded perimeter: a PNG or WebP can have a fully opaque background.
 const side=64;
 let transparent=unreadableFallback;
 try{
  const sample=document.createElement('canvas');
  sample.width=sample.height=side;
  const ctx=sample.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0,side,side);
  const rgba=ctx.getImageData(0,0,side,side).data;
  let clear=0;
  for(let n=0;n<side;n++){
   if(rgba[n*4+3]<192)clear++;
   if(rgba[((side-1)*side+n)*4+3]<192)clear++;
   if(n>0 && n<side-1){
    if(rgba[n*side*4+3]<192)clear++;
    if(rgba[(n*side+side-1)*4+3]<192)clear++;
   }
  }
  transparent=clear>=10;
 }catch{/* A cross-origin image may be displayable but unreadable to canvas. */}
 orbImageTransparency.set(source,transparent);
 return transparent;
}
function laptopDeck(){
 if(deckTexture)return deckTexture;
 const canvas=document.createElement('canvas');
 canvas.width=1404;canvas.height=990;
 canvas.setAttribute('aria-hidden','true');
 const g=canvas.getContext('2d');
 g.scale(4.5,4.5);
 function gradient(x,y,endX,endY,stops){
  const fill=g.createLinearGradient(x,y,endX,endY);
  stops.forEach(([at,color])=>fill.addColorStop(at,color));
  return fill;
 }
 function rounded(x,y,w,h,r,fill){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();
 }
 g.fillStyle=gradient(0,0,312,220,[[0,'#acafb1'],[.18,'#d5d7d8'],[.55,'#bcbfc1'],[.83,'#d1d3d4'],[1,'#a8acaf']]);
 g.fillRect(0,0,312,220);
 // Anodised finish: sub-pixel variation in the metal, rendered once.
 let seed=31;
 for(let i=0;i<18000;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=(seed&65535)*312/65536;
  const y=(seed>>>16)*220/65536;g.fillStyle=i%2?'#ffffff12':'#393e4510';g.fillRect(x,y,.32,.16);
 }
 rounded(18,0,276,5.2,1.9,'#797e82');
 rounded(20,0,272,4,1.2,gradient(0,0,0,4,[[0,'#15171b'],[.6,'#313439'],[1,'#55585a']]));
 // Perforated speaker strips flank the keyboard well.
 g.beginPath();
 for(const left of [7.1,297.1])for(let row=0;row<127;row++)for(let col=0;col<9;col++){
  const x=left+col*.87+(row%2)*.34,y=16+row*.82;
  g.moveTo(x+.25,y);g.arc(x,y,.25,0,Math.PI*2);
 }
 g.fillStyle='#74787a';g.fill();
 const unit=18.1,start=20.25,top=13.2,pitch=18;
 rounded(start-1.65,top-1.5,15*unit+3.3,6*pitch+2.9,3.2,'#8e9295');
 rounded(start-1,top-1,15*unit+2,6*pitch+2,2.8,'#292b2e');
 const rows=[
  [['esc',1.5],'☀','☼','▣','⌕','♩','☾','◀◀','▶','▶▶','◁','◀','◀))',['◉',1.5]],
  ['~','1','2','3','4','5','6','7','8','9','0','−','+',['delete',2]],
  [['tab',1.5],'Q','W','E','R','T','Y','U','I','O','P','[',']',['\\',1.5]],
  [['caps lock',1.75],'A','S','D','F','G','H','J','K','L',';',"' ",['return',2.25]],
  [['shift',2.25],'Z','X','C','V','B','N','M',',','.','/',['shift',2.75]],
  ['fn','control','option',['command',1.25],['',5.5],['command',1.25],'option','←','↕','→']
 ];
 function key(x,y,w,h,legend,small){
  rounded(x,y+.55,w,h,.98,'#111215');
  rounded(x+.16,y+.15,w-.32,h-.5,.94,'#44474a');
  rounded(x+.48,y+.48,w-.96,h-1.16,.82,gradient(x,y,x,y+h,[[0,'#34373b'],[.7,'#27292c'],[1,'#222427']]));
  g.fillStyle='#e2e4e6';g.font=(small?'2.15':'3.15')+'px Helvetica, Arial, sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.fillText(legend,x+w/2,y+h*.48,w-1.8);
 }
 rows.forEach((row,r)=>{
  let x=start;
  row.forEach((value,c)=>{
   const [legend,width]=Array.isArray(value)?value:[value,1];
   const w=unit*width-1.5,h=pitch-1.7,y=top+r*pitch+.75;
   if(legend==='↕'){
    key(x+.75,y,w,h/2-.4,'↑',true);key(x+.75,y+h/2+.15,w,h/2-.3,'↓',true);
   }else{
    key(x+.75,y,w,h,legend,legend.length>2 || r===0);
    if(r===0&&c>=1&&c<=12){g.font='1.55px Helvetica, Arial';g.fillText('F'+c,x+.75+w*.5,y+h*.78);}
   }
   x+=unit*width;
  });
 });
 rounded(89,130,134,77,3.6,'#929699');
 rounded(89.45,130.45,133.1,76.1,3.2,gradient(89,130,223,207,[[0,'#c0c3c5'],[.65,'#c6c9cb'],[1,'#bec2c4']]));
 deckTexture=canvas;
 return canvas;
}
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
 .crystal-viewer[data-orb-image="full"] .crystal-orb{--orb-image-mask:radial-gradient(circle closest-side,#000 55%,#000e 68%,#0009 81%,#0003 94%,transparent 100%);-webkit-mask-image:var(--orb-image-mask);mask-image:var(--orb-image-mask)}
 .crystal-viewer[data-orb-image="full"] .crystal-scroll img{display:block;width:100%;height:auto;max-width:none;min-height:100%;padding:0;object-fit:cover;object-position:top center}
 .crystal-viewer[data-orb-image="full"] .crystal-scroll img.orb-art-wide{width:auto;height:100%;min-width:100%}
 .crystal-viewer[data-scroll-preview]{pointer-events:none}
 .crystal-viewer[data-scroll-preview] *{pointer-events:none!important}
 .crystal-viewer[data-scroll-preview] .crystal-controls{display:none}
 .crystal-viewer[data-orb-device]{filter:none}
 .crystal-viewer[data-orb-device] .crystal-orb{overflow:visible;mask:none;-webkit-mask:none;background:none;box-shadow:none}
 .crystal-viewer[data-orb-device] .crystal-glass,.crystal-viewer[data-orb-device] .orb-playback{display:none!important}
 .crystal-viewer[data-orb-device] .crystal-scroll{overflow:visible;opacity:1;z-index:1}
 .crystal-viewer[data-orb-device] .crystal-scroll.is-switching{opacity:0}
 .crystal-viewer[data-orb-device] .crystal-controls{top:calc(110% + 14px);background:none;border:none;box-shadow:none;backdrop-filter:none;padding:0}
 .orb-mount{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);perspective:clamp(540px,84vmin,1000px)}
 .orb-mount-laptop{width:min(114%,94vw);top:46%;aspect-ratio:1.4;perspective:none}
 .orb-mount-phone{height:min(115%,78vh);aspect-ratio:.49}
 .orb-arrival,.orb-device{position:absolute;inset:0;transform-style:preserve-3d}
 .orb-arrival{animation:orb-emerge .78s cubic-bezier(.16,.78,.23,1) both}
 @keyframes orb-emerge{from{opacity:0;transform:translateZ(-95px) scale(.65)}to{opacity:1;transform:translateZ(0) scale(1)}}
 .orb-device{--base-y:-4deg;--pitch:0deg;--yaw:0deg;--depth:clamp(3px,.38vw,7px);box-sizing:border-box;transform:rotateX(calc(-2deg + var(--pitch))) rotateY(calc(var(--base-y) + var(--yaw)));will-change:transform}
 .orb-iphone{--base-y:-7deg;--depth:clamp(7px,1.05vw,19px)}
 .orb-shell{position:absolute;pointer-events:none;transform-style:preserve-3d}
 .orb-shell i{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(110deg,#787e83,#dadbdd 22%,#6b7278 48%,#92989c 77%,#515860);transform:translateZ(var(--slice))}
 .orb-shell i:first-child{--slice:calc(-1 * var(--depth));box-shadow:0 8px 14px #17263242}
 .orb-shell i:nth-child(2){--slice:calc(-.68 * var(--depth))}
 .orb-shell i:nth-child(3){--slice:calc(-.35 * var(--depth))}
 @media(prefers-reduced-motion:reduce){.orb-arrival{animation:none}.orb-device{transition:none}}
 .orb-device .orb-screen{position:absolute;overflow:hidden;background:#080a0c}
 .orb-device .orb-screen video{display:block;width:100%;height:100%;object-fit:contain;object-position:center}
 .orb-macbook{--base-y:-2deg}
 .orb-macbook .orb-screen,.orb-macbook .orb-shell{inset:1% 6% 23.5%;border-radius:3.6% 3.6% 1.5% 1.5% / 5.6% 5.6% 2% 2%}
 .orb-macbook .orb-screen{background:#090a0c;box-shadow:0 0 0 1px #656c72,inset 0 0 0 1px #c9cdd0,inset 0 -2px 0 #34383e;transform:translateZ(.5px)}
 .orb-macbook .orb-screen video{position:absolute;left:1.65%;top:2.4%;width:96.7%;height:94.5%}
 .orb-macbook .orb-screen::after{content:"";position:absolute;left:46%;top:.6%;width:8%;height:3.8%;border-radius:0 0 18% 18%;background:radial-gradient(circle at 52% 38%,#34475a 0 3%,#0c1118 6%,transparent 10%),#08090b}
 .orb-macbook .orb-deck{position:absolute;top:76.5%;left:6%;width:88%;height:86%;transform-origin:50% 0;transform:perspective(var(--deck-lens,3000px)) rotateX(71deg);transform-style:preserve-3d}
 .orb-deck canvas{position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:1.8% 1.8% 4.4% 4.4%}
 .orb-deck-lip{position:absolute;inset:calc(100% - .5px) .5% auto;height:var(--depth);transform-origin:top;transform:rotateX(-90deg);background:linear-gradient(#ecedef,#a6a9ad 29%,#868b8f 70%,#62686d);border-radius:0 0 4px 4px}
 .orb-deck-lip::before{content:"";display:block;margin:auto;width:15%;height:46%;border-radius:0 0 40% 40%;background:linear-gradient(#777d82,#b3b7ba)}
 .orb-deck-side{position:absolute;top:.8%;width:var(--depth);height:98%;background:linear-gradient(90deg,#777d81,#b9bcbf 66%,#90969b)}
 .orb-deck-side.left{left:.15%;transform-origin:left;transform:rotateY(90deg)}
 .orb-deck-side.right{right:.15%;transform-origin:right;transform:rotateY(-90deg)}
 .orb-iphone,.orb-iphone .orb-shell{border-radius:19.5% / 9.55%}
 .orb-iphone .orb-shell{inset:0}
 .orb-iphone::before{content:"";position:absolute;inset:0;transform:translateZ(.1px);border-radius:inherit;background:linear-gradient(110deg,#c4c4c1,#efeeea 8%,#878a89 21%,#676b6e 51%,#a2a6a5 72%,#e5e6e2 91%,#8b8f8f);box-shadow:inset 0 0 0 1px #cfd0cc,0 0 0 1px #525659}
 .orb-iphone .orb-screen{inset:1% 2.1%;border-radius:17.8% / 8.7%;transform:translateZ(1px);background:linear-gradient(115deg,#0d1013,#040507 62%,#111417);box-shadow:inset 0 0 0 1px #16181b,0 0 0 1px #373b3d}
 .orb-iphone .orb-screen video{position:absolute;left:1.4%;top:5.3%;width:97.2%;height:89.4%}
 .orb-iphone .orb-screen::before{content:"";position:absolute;z-index:1;left:36%;top:2.35%;width:28%;height:3.1%;border-radius:999px;background:radial-gradient(circle at 82% 46%,#506983 0 2%,#193246 3%,#0c1015 6%,transparent 9%),#030406;box-shadow:0 0 0 1px #15181b}
 .orb-iphone .orb-screen::after{content:"";position:absolute;bottom:1.6%;left:35%;width:30%;height:.65%;border-radius:999px;background:#bfc2c6}
 .orb-phone-button{position:absolute;left:-.8%;width:1.8%;border-radius:2px;background:linear-gradient(90deg,#727679,#d4d6d6 48%,#85898a);transform:translateZ(calc(-.48 * var(--depth)));box-shadow:0 0 .8px #484c4d}
 .orb-phone-button.action{top:20%;height:3%}.orb-phone-button.louder{top:28%;height:6.5%}.orb-phone-button.quieter{top:37%;height:6.5%}.orb-phone-button.lock{top:31%;height:10%;left:auto;right:-.8%}
 .orb-antenna{position:absolute;top:13%;left:0;right:0;height:.4%;background:linear-gradient(90deg,#686b6d 0 1.65%,transparent 1.65% 98.35%,#666b6d 98.35%);transform:translateZ(.4px)}
 .orb-antenna.lower{top:86%}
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
 let projectedX=null,projectedY=null;
 const deviceAngles={laptop:{pitch:0,yaw:0},phone:{pitch:0,yaw:0}};
 const measureDevice=new ResizeObserver(entries=>{
  for(const entry of entries)if(entry.target===mount){
   mountWidth=entry.contentRect.width;
   mountHeight=entry.contentRect.height;
   // Keep the front lip about nine percent wider than the hinge at every size.
   if(root.dataset.orbDevice==='laptop')mount.style.setProperty('--deck-lens',(mountWidth*6.2)+'px');
  }
 });
 // Scroll previews pass pointer input through to the article. Observe the pointer
 // on the window and use the resting footprint, so tilting never changes the hit area.
 function applyAngles(angles){
  model.style.setProperty('--pitch',angles.pitch+'deg');
  model.style.setProperty('--yaw',angles.yaw+'deg');
 }
 window.addEventListener('pointermove',event=>{
  if(!active || !model || root.hidden || !mountWidth || !mountHeight || projectedX===null ||
     event.pointerType!=='mouse' || !hover.matches || reduced.matches)return;
  const x=2*(event.clientX-projectedX)/mountWidth,y=2*(event.clientY-projectedY)/mountHeight;
  if(Math.abs(x)>1 || Math.abs(y)>1)return;
  const angles=deviceAngles[root.dataset.orbDevice];
  const pitch=Math.round(-Math.sin(y*Math.PI/2)*180)/10;
  const yaw=Math.round(Math.sin(x*Math.PI/2)*285)/10;
  if(angles.pitch===pitch && angles.yaw===yaw)return;
  angles.pitch=pitch;angles.yaw=yaw;
  applyAngles(angles);
 },{capture:true,passive:true});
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
   (portrait?'<div aria-hidden="true"><i class="orb-phone-button action"></i><i class="orb-phone-button louder"></i><i class="orb-phone-button quieter"></i><i class="orb-phone-button lock"></i><i class="orb-antenna"></i><i class="orb-antenna lower"></i></div>':'<div class="orb-deck" aria-hidden="true"><i class="orb-deck-side left"></i><i class="orb-deck-side right"></i><i class="orb-deck-lip"></i></div>');
  if(!portrait)model.querySelector('.orb-deck').append(laptopDeck());
  model.querySelector('.orb-screen').append(video);
  arrival.append(model);
  mount.append(arrival);
  root.setAttribute('data-orb-device',portrait?'phone':'laptop');
  if(!reduced.matches)applyAngles(deviceAngles[root.dataset.orbDevice]);
  playback.hidden=true;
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
  root.removeAttribute('data-orb-image');
  if(mount){
   measureDevice.unobserve(mount);
   mount=model=null;
   mountWidth=mountHeight=0;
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
  const cutout=transparentBackdrop(next,Boolean(link.closest('.jungle-identity')) || link.dataset.orbFit==='contain');
  root.dataset.orbImage=cutout?'cutout':'full';
  next.classList.toggle('orb-identity',cutout);
  const wide=!cutout && next.naturalWidth>next.naturalHeight;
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
  projectedX=centerX;projectedY=centerY;
 },dismiss};
}
