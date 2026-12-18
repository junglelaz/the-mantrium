import {createReadingLightbox} from '/themantrium/reading-lightbox-glide.5afa8a8f7b84.js';
import {createShowcaseMorph} from './showcase-forms.800e3de4ecec.js';
import {attachDoapCase} from './doap-jewel.a2c858d40549.js';
import {createDeviceTerminal} from './device-terminal.d078147bcef8.js';
import {motionAxis,resetAxis,followAxis} from './laptop-damping.3ed8784a27c4.js';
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
 g.fillStyle=gradient(0,0,312,220,[[0,'#789bb6c4'],[.18,'#dbf5fff0'],[.55,'#95c6dbbb'],[.83,'#c6cfead9'],[1,'#7793b4c9']]);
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
  rounded(x+.48,y+.48,w-.96,h-1.16,.82,gradient(x,y,x,y+h,[[0,'#526e86'],[.7,'#34495e'],[1,'#23394d']]));
  g.fillStyle='#e2f5fb';g.font=(small?'2.15':'3.15')+'px Helvetica, Arial, sans-serif';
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
 rounded(89,130,134,77,3.6,'#7496b4');
 rounded(89.45,130.45,133.1,76.1,3.2,gradient(89,130,223,207,[[0,'#a7cce2'],[.65,'#bfdce8'],[1,'#9ab9d3']]));
 deckTexture=canvas;
 return canvas;
}
function iphone17Housing(){
 // Millimetre coordinates let the front glass and the curved aluminium sides
 // meet at the same silhouette at any orb size.
 const width=71.9,height=150,radius=11.7;
 const corners=[[width-radius,radius,-90],[width-radius,height-radius,0],
                [radius,height-radius,90],[radius,radius,180]];
 const straight=['right','bottom','left','top'];
 const controls={
  right:'<b class="side-key lock"></b><b class="side-key camera-control"></b>',
  left:'<b class="side-key action"></b><b class="side-key volume-up"></b><b class="side-key volume-down"></b>',
  bottom:'<b class="phone-port"></b>'
 };
 const points=[];
 for(const [cx,cy,start] of corners)for(let i=0;i<=7;i++){
  const angle=(start+i*90/7)*Math.PI/180;
  points.push([cx+radius*Math.cos(angle),cy+radius*Math.sin(angle)]);
 }
 const rails=points.map(([x,y],i)=>{
  const [nx,ny]=points[(i+1)%points.length];
  const dx=nx-x,dy=ny-y,angle=Math.atan2(dy,dx);
  const edge=i%8===7?straight[Math.floor(i/8)]:'corner';
  const lighting=Math.round(46+10*Math.cos(angle+.63));
  const style='left:'+((x+nx)*50/width)+'%;top:'+((y+ny)*50/height)+'%;width:calc('+
   (Math.hypot(dx,dy)+.12)+' * var(--phone-mm));--rail-angle:'+angle+'rad;--rail-light:'+lighting+'%';
  return '<i class="phone-rail '+edge+'" style="'+style+'">'+(controls[edge]||'')+'</i>';
 }).join('');
 return '<div class="phone-housing" aria-hidden="true"><i class="phone-rear"></i><i class="phone-plateau"></i>'+
  rails+'</div><div class="orb-screen"><i class="phone-island" aria-hidden="true"></i></div>';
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
 .crystal-viewer .crystal-scroll img.orb-identity.orb-garment{padding:3%}
 .crystal-viewer[data-orb-image="full"] .crystal-scroll img.orb-garment{object-position:center;transform:scale(1.08)}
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
 .orb-mount-phone{height:min(115%,78vh);aspect-ratio:71.9/150}
 .orb-mount-jewel{width:min(91%,84vw);aspect-ratio:142/125}
 .orb-mount-sheet{height:min(108%,74vh);aspect-ratio:1232/1748}
 .doap-prints .jungle-art img{height:auto;aspect-ratio:1;object-fit:contain;background:#32474a;padding:5%;box-sizing:border-box}
 .doap-apparel{grid-template-columns:repeat(3,minmax(0,1fr))}
 @media(max-width:650px){.doap-apparel{grid-template-columns:repeat(2,minmax(0,1fr))}}
 .orb-arrival,.orb-device{position:absolute;inset:0;transform-style:preserve-3d}
 .orb-arrival{animation:orb-emerge .78s cubic-bezier(.16,.78,.23,1) both}
 @keyframes orb-emerge{from{opacity:0;transform:translateZ(-95px) scale(.65)}to{opacity:1;transform:translateZ(0) scale(1)}}
 .crystal-viewer[data-terminal-open] :is(.orb-screen video,.website-page){visibility:hidden}
 .crystal-viewer[data-terminal-open] .terminal-shortcut{visibility:hidden}
 .orb-terminal{
  --ink:#f0eadb;--muted:#bfd0d0;--accent:#b8d9ed;--line:#b4ced035;
  position:absolute;inset:0;z-index:8;display:flex;flex-direction:column;box-sizing:border-box;container-type:inline-size;
  color:var(--ink);color-scheme:dark;text-align:left;user-select:text;touch-action:pan-y;
  font:400 12px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  background:
   radial-gradient(ellipse 80% 115% at 110% 15%,transparent 68%,#c6dfe412 68.4%,transparent 69%,transparent 78%,#c6dfe40e 78.4%,transparent 79%),
   radial-gradient(ellipse at 3% 0%,#adc9c528,transparent 62%),
   linear-gradient(130deg,#30494e,#1f393e 52%,#162c32);
 }
 .orb-macbook .orb-screen>.orb-terminal{inset:2.4% 1.65% 3.1%}
 .orb-iphone .orb-terminal{padding:9% 1.5% 4%}
 .crystal-viewer[data-terminal-open] .orb-terminal,.crystal-viewer[data-terminal-open] .orb-terminal *{pointer-events:auto!important}
 .crystal-viewer[data-terminal-open] .crystal-controls{display:none}
 .orb-terminal .terminal-top,.orb-terminal form{
  flex:none;box-sizing:border-box;margin:0;padding:.65em .9em;color:var(--ink);background:#102a304f;font:inherit}
 .orb-terminal .terminal-top{display:flex;align-items:center;justify-content:space-between;gap:.5em;border-bottom:1px solid var(--line)}
 .orb-terminal .terminal-top strong{
  display:flex;align-items:center;gap:.7em;min-width:0;color:var(--ink);
  font:600 clamp(9px,2.45cqi,12px)/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:.13em}
 .orb-terminal .terminal-top strong::before{
  content:"";width:1.68em;aspect-ratio:1;flex:none;background:var(--ink);
  -webkit-mask:url('/themantrium/public/mark.svg') center/contain no-repeat;mask:url('/themantrium/public/mark.svg') center/contain no-repeat}
 .orb-terminal button{
  appearance:none;cursor:pointer;margin:0;min-width:0;width:auto;height:auto;color:var(--accent);
  border:1px solid #a8cbd754;background:#25434a;border-radius:4px;font:inherit}
 .orb-terminal .terminal-top button{padding:.28em .62em;font:500 clamp(10px,2.7cqi,12px)/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
 .orb-terminal button:hover{border-color:#d8ecf3b0;background:#34565d;color:#f1fafb}
 .orb-terminal .terminal-log{
  flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:.95em 1.05em;
  scrollbar-width:thin;scrollbar-color:#738f95 transparent;font-size:clamp(11px,3cqi,14px)}
 .orb-terminal .terminal-log p{margin:0 0 .85em;color:var(--ink);font:inherit;line-height:1.55;overflow-wrap:anywhere}
 .orb-terminal .terminal-log .terminal-user{color:var(--accent)}
 .orb-terminal .terminal-log .terminal-status{color:var(--muted)}
 .orb-terminal .terminal-log .terminal-status:first-child{
  color:var(--ink);font:400 clamp(16px,4.5cqi,23px)/1.24 Georgia,"Times New Roman",serif;
  letter-spacing:-.018em;max-width:25ch}
 .orb-terminal .terminal-log a{color:var(--accent);text-decoration:underline;text-underline-offset:.18em}
 .orb-terminal form{
  --terminal-field-height:28px;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:.45em;
  border-top:1px solid var(--line)}
 .orb-terminal form span{color:#d7bd88;font-size:1.4em}
 .orb-terminal form :is(input,button){
  appearance:none;box-sizing:border-box;height:var(--terminal-field-height);min-height:0;min-width:0;margin:0;align-self:center}
 .orb-terminal form input{
  width:100%;padding:0 .65em;border:1px solid #a8cbd74f;border-radius:4px;background:#102b31;
  color:var(--ink);caret-color:#e3cda0;font:inherit;user-select:text}
 .orb-terminal input::placeholder{color:var(--muted);opacity:1}
 .orb-terminal form button{display:grid;place-items:center;width:var(--terminal-field-height);padding:0;line-height:1}
 .orb-terminal :focus-visible{outline:2px solid var(--accent);outline-offset:1px}
 @media(pointer:coarse){
  .orb-terminal form{--terminal-field-height:32px}
  .orb-terminal form input{font-size:16px}
  .orb-terminal .terminal-top button{min-height:24px}
 }

 .orb-device-hint{
  position:absolute;top:calc(108% + 5px);left:50%;transform:translateX(-50%);
  width:max-content;pointer-events:none;user-select:none;
  color:#fbfeff;font:300 clamp(11px,.83vw,13px)/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  letter-spacing:.025em;text-shadow:0 1px 3px #112e37,0 0 5px #173e47;
 }
 .orb-mount-phone .orb-device-hint{top:calc(100% + 5px)}
 .crystal-viewer[data-orb-device="phone"]:has(.orb-device-hint) .crystal-controls{top:calc(110% + 25px)}
 .orb-control-glitch{
  position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none;
  background:repeating-linear-gradient(0deg,transparent 0 8px,rgba(80,214,236,.13) 8px 9px);
 }
 .orb-macbook .orb-screen>.orb-control-glitch{inset:2.4% 1.65% 3.1%}
 .orb-control-glitch::before{
  content:"";position:absolute;inset:-8% -2%;
  background:linear-gradient(to bottom,transparent 18%,#74f5ff9c 18% 18.45%,#c680c755 18.45% 19.1%,transparent 19.1% 48%,#df82cc73 48% 49%,#9df6ff66 49% 49.4%,transparent 49.4% 78%,#8bf1ff66 78% 78.5%,transparent 78.5%);
  animation:orb-control-tracking 2s steps(1,end) both;
 }
 @keyframes orb-control-tracking{
  0%{transform:translateY(-3%)}18%{transform:translateY(4%)}45%{transform:translateY(-5%)}
  64%{transform:translateY(3%)}83%,100%{transform:translateY(0)}
 }
 @media(prefers-reduced-motion:reduce){.orb-control-glitch::before{animation:none}}

 .orb-device{--base-y:-4deg;--pitch:0deg;--yaw:0deg;--depth:clamp(3px,.38vw,7px);box-sizing:border-box;transform:rotateX(calc(-2deg + var(--pitch))) rotateY(calc(var(--base-y) + var(--yaw)));will-change:transform}
 .orb-iphone{--base-y:-13deg;--depth:calc(8.75 * var(--phone-mm));border-radius:16.27% / 7.8%}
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
 .orb-mount-phone{--phone-mm:3px}
 .phone-housing{position:absolute;inset:0;border-radius:inherit;transform-style:preserve-3d;pointer-events:none}
 .phone-rear,.phone-plateau{position:absolute;background:linear-gradient(125deg,#e68b41,#c65c25 64%,#a8481e);border:1px solid #dd854d}
 .phone-rear{inset:0;border-radius:inherit;transform:translateZ(calc(-1 * var(--depth)));box-shadow:0 3px 8px #39281b40}
 .phone-plateau{inset:2.5% 3.2% auto;height:24%;border-radius:14% / 29%;transform:translateZ(calc(-1 * var(--depth) - 2.8 * var(--phone-mm)));box-shadow:0 0 0 1px #ab562e}
 .phone-rail{display:block;position:absolute;height:var(--depth);transform-style:preserve-3d;transform:translate(-50%,-50%) translateZ(calc(-.5 * var(--depth))) rotateZ(var(--rail-angle)) rotateX(90deg);background:linear-gradient(0deg,#90401f 0%,hsl(22 68% var(--rail-light)) 9%,hsl(24 72% var(--rail-light)) 75%,#e99b62 92%,#ffc18a 100%)}
 .phone-rail:is(.left,.right)::before,.phone-rail:is(.left,.right)::after{content:"";position:absolute;inset:0 auto 0 4%;width:calc(.85 * var(--phone-mm));background:#9f5f43}.phone-rail:is(.left,.right)::after{left:95%}
 .side-key{position:absolute;top:29%;height:40%;border-radius:999px;background:linear-gradient(#d57838,#ee9651 30%,#c1622e);box-shadow:0 0 0 .7px #8e4728;transform:translateZ(calc(.42 * var(--phone-mm)))}
 .side-key.action{left:83%;width:4%}.side-key.volume-up{left:70%;width:7.3%}.side-key.volume-down{left:60.3%;width:7.3%}.side-key.lock{left:27%;width:11%}
 .side-key.camera-control{left:75.3%;width:12.7%;height:44%;top:28%;background:linear-gradient(#693c2c,#a56240 60%,#8f5136);box-shadow:0 0 0 1px #9b522e,inset 0 1px 1px #f5ad73;transform:translateZ(.3px)}
 .phone-port{position:absolute;left:41%;top:31%;width:18%;height:36%;border-radius:999px;background:#32241e;box-shadow:0 0 0 1px #a45930,inset 0 1px 2px #1c1614}
 .phone-rail.bottom{background-image:radial-gradient(circle,#794021 23%,transparent 29%),linear-gradient(0deg,#c46a33,#ed9654);background-repeat:repeat-x,no-repeat;background-position:center;background-size:5% 30%,100% 100%}
 .orb-iphone::before{content:"";position:absolute;inset:0;border-radius:inherit;transform:translateZ(.1px);background:linear-gradient(126deg,#f6bb83,#db7936 16%,#a94b20 44%,#f3a25e 76%,#bc5928);box-shadow:inset 0 0 0 .7px #f2b081}
 .orb-iphone .orb-screen{inset:1.1% 2.3%;border-radius:14.6% / 7%;transform:translateZ(.5px);background:linear-gradient(125deg,#121416,#070809 55%,#101214);box-shadow:0 0 0 1px #32261f,inset 0 0 0 1px #1d1e20}
 .orb-iphone .orb-screen video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center}
 .phone-island{position:absolute;z-index:2;top:2.25%;left:36%;width:28%;height:3.05%;border-radius:999px;background:radial-gradient(circle at 83% 46%,#384b5e 0 2%,#172331 3%,#090d11 6%,transparent 9%),#020304;box-shadow:0 0 0 .65px #1c1e20}
 .orb-iphone .orb-screen::before{content:"";position:absolute;z-index:2;left:42%;top:.25%;width:16%;height:.3%;border-radius:999px;background:#222223}
 .orb-iphone .orb-screen::after{content:"";position:absolute;bottom:1.6%;left:35%;width:30%;height:.64%;border-radius:999px;background:#ced0d2;pointer-events:none}
 .orb-collectible{--base-y:-11deg;--thickness:clamp(10px,1.7vmin,18px);--shine-x:40%;--edge:#657378}
 .crystal-viewer:not([data-scroll-preview]) .orb-collectible{touch-action:none}
 .orb-sheet{--base-y:9deg;--thickness:2px;--edge:#c9c8bd}
 .object-back,.object-face,.object-edge{position:absolute;box-sizing:border-box;pointer-events:none}
 .object-back{inset:0;background:var(--edge);transform:translateZ(calc(-1 * var(--thickness)));border-radius:inherit;box-shadow:0 6px 14px #12202436}
 .object-edge{background:var(--edge)}
 .object-edge.left,.object-edge.right{top:0;bottom:0;width:var(--thickness)}
 .object-edge.left{left:0;transform-origin:left;transform:rotateY(90deg)}
 .object-edge.right{right:0;transform-origin:right;transform:rotateY(-90deg)}
 .object-edge.top,.object-edge.bottom{left:0;right:0;height:var(--thickness)}
 .object-edge.top{top:0;transform-origin:top;transform:rotateX(-90deg)}
 .object-edge.bottom{bottom:0;transform-origin:bottom;transform:rotateX(90deg)}
 .orb-jewel .object-edge{background:linear-gradient(145deg,#cedad9,#7a8888 25%,#30383a 47%,#5f6e6e 72%,#c8d2d0)}
 .object-face{inset:0;overflow:hidden;border-radius:inherit}
 .orb-jewel{border-radius:1.1%}
 .orb-jewel .object-face{background:linear-gradient(115deg,#c2ccca,#4b595b 35%,#b7c3c2);box-shadow:inset 0 0 0 1px #dae5e3,inset 0 0 0 3px #7b8989}
 .crystal-viewer .orb-collectible .object-face img{display:block;box-sizing:border-box;width:100%;height:100%;min-height:0;max-width:none;padding:0;object-fit:contain}
 .orb-jewel .object-print{position:absolute;top:2%;bottom:2%;right:1.7%;aspect-ratio:1;box-shadow:0 0 0 1px #647172}
 .orb-jewel .object-spine{position:absolute;inset:1.1% auto 1.1% 1%;width:11.8%;background:repeating-linear-gradient(90deg,#343e40 0 1px,#182024 1px 2px,#505b5c 2px 3px);border-right:1px solid #d4dbd7;box-shadow:inset 2px 0 2px #c1cbcc,inset 0 2px 2px #a8b1af,inset 0 -2px 2px #242c2d}
 .orb-jewel .object-face::after{content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(ellipse at var(--shine-x) 0%,#fff3,transparent 55%),linear-gradient(116deg,transparent 20%,#ffffff12 38%,transparent 52%);box-shadow:inset 0 0 0 1px #f2fafa99,inset -2px -2px 1px #f3ffff6b}
 .object-clip{position:absolute;left:31%;width:11%;height:1.7%;border:1px solid #e1e9e68c;border-radius:0 0 2px 2px;background:#c1d5d638;box-shadow:0 1px 1px #14242666}
 .object-clip.upper{top:.7%}.object-clip.lower{left:68%;bottom:.7%;transform:rotate(180deg)}
 .orb-sheet .object-face{background:#fff;box-shadow:inset 0 0 0 1px #d8d8cf}
 .orb-sheet .object-face::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at var(--shine-x) 12%,#ffffff26,transparent 62%),linear-gradient(115deg,transparent 78%,#59615e09);box-shadow:inset -1px -1px 1px #b0b0a970}
 .orb-iphone.orb-recorded-chrome .orb-screen{inset:1.1% auto auto 50%;height:97.8%;width:auto;aspect-ratio:720/1566;translate:-50% 0}
 .orb-iphone.orb-recorded-chrome .phone-island,.orb-iphone.orb-recorded-chrome .orb-screen::after{display:none}
 .orb-macbook .website-viewport{position:absolute;left:1.65%;top:2.4%;width:96.7%;height:94.5%;overflow:hidden;background:#fff}
 .orb-macbook .website-page{position:absolute;inset:0;overflow:hidden;background:#fff}
 .crystal-viewer .orb-macbook .website-page img{display:block;width:100%;height:auto;min-height:0;max-width:none;padding:0;object-fit:initial}
 .crystal-viewer[data-mode="website"] .orb-comparison-label:not(:empty){display:block;position:absolute;z-index:5;top:auto;bottom:102%;left:50%;transform:translateX(-50%);width:max-content;max-width:95vw;text-align:center;pointer-events:none;color:#fff;background:#213a40e8;padding:.36em .78em;border-radius:2em;font:600 clamp(11px,1vw,16px)/1.2 sans-serif;letter-spacing:.08em;text-transform:uppercase;text-shadow:none}
 @media(prefers-reduced-motion:reduce){.crystal-viewer:not([data-scroll-preview]) .website-page{overflow-y:auto}}
 .orb-comparison-label{display:none}
 @media(min-width:651px) and (hover:hover){
 .orb-comparison-label:not(:empty){display:block;position:absolute;z-index:5;top:8%;left:50%;transform:translateX(-50%);pointer-events:none;color:white;background:none;padding:0;font:700 clamp(13px,1.45vw,24px)/1.2 sans-serif;letter-spacing:.17em;text-shadow:0 0 3px #7392ad,0 0 8px #c7e7ff,0 1px 2px #46617b}
 @media(prefers-reduced-motion:no-preference){.orb-comparison-label span{display:block;animation:orb-label-smoke .85s ease-out both}.crystal-viewer.is-fading .orb-comparison-label,.crystal-orb:has(.is-switching) .orb-comparison-label{filter:blur(5px);opacity:0;transition:filter .28s,opacity .28s}}
 }
 .website-orb-depth{position:absolute;inset:0;pointer-events:none}
 .crystal-viewer[data-mode="website"] .website-orb-depth .orb-mount-laptop{width:min(100%,94vw);top:50.75%;pointer-events:auto}
 .crystal-viewer[data-mode="website"] .crystal-controls{display:none}
 .crystal-viewer[data-mode="website"] .orb-comparison-label:not(:empty){bottom:95%}
 .website-lid .orb-screen::before{
  content:"";position:absolute;inset:0;z-index:3;border-radius:inherit;pointer-events:none;
  background:radial-gradient(ellipse 26% 65% at 0% 0%,#efffffbd,#b1dbff6b 31%,#75a6eb22 58%,transparent 92%),
             radial-gradient(ellipse 24% 62% at 100% 1%,#effdffad,#a8ccff66 30%,#8aa5ff1a 62%,transparent 94%);
 }
 .website-orb-depth .orb-deck::after{
  content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;transform:translateZ(.25px);
  background:radial-gradient(ellipse 28% 15% at 3% 0%,#c3eaff55,transparent),
             radial-gradient(ellipse 26% 13% at 97% 0%,#b9d7ff40,transparent);
 }
 @media(prefers-reduced-motion:no-preference){
  .website-lid .orb-screen::before{animation:website-orb-light .85s ease-out both}
  @keyframes website-orb-light{0%,24%{opacity:1}to{opacity:.82}}
 }

 .orb-macbook .website-lid{position:absolute;inset:1% 6% 23.5%;transform-origin:center bottom;transform-style:preserve-3d;transform:perspective(var(--deck-lens,3000px)) rotateX(var(--lid-angle,0deg)) scaleY(var(--lid-length,1))}
 .orb-macbook .website-lid :is(.orb-screen,.orb-shell){inset:0}
 .website-lid .orb-screen{backface-visibility:hidden}
 .website-lid::after{content:"";position:absolute;inset:0;border-radius:3.6% 3.6% 1.5% 1.5% / 5.6% 5.6% 2% 2%;backface-visibility:hidden;transform:translateZ(calc(0px - var(--depth) - .5px)) rotateY(180deg);background:linear-gradient(120deg,#b8c0c6 0%,#e3e6e8 32%,#c1c6ca 68%,#9ca3aa 100%);box-shadow:inset 0 0 0 1px #8d9499,inset 0 2px 1px #e9edf0}
 .crystal-viewer[data-mode="website"] .orb-comparison-label:not(:empty){font:400 clamp(10px,.9vw,14px)/1.25 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
 .crystal-viewer[data-nature-comparison]:not([data-mode="website"]) .orb-comparison-label:not(:empty){font-size:clamp(12px,1.25vw,20px);font-weight:400}
 .comparison-chapter .comparison-placeholder:has(>a[href*="/true2nature/before-"],>a[href*="/true2nature/after-"]) figcaption{font:350 10.5px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
 .crystal-viewer[data-doap-case] .orb-jewel{touch-action:none}
 .doap-spread,.doap-lid{position:absolute;inset:0;transform-style:preserve-3d;border-radius:inherit}
 .doap-spread{transform:translateX(0) scale(1);transition:transform .76s cubic-bezier(.33,.03,.2,1)}
 .doap-lid{transform-origin:left center;transform:translateZ(2px) rotateY(0);transition:transform .76s cubic-bezier(.33,.03,.2,1)}
 .orb-jewel[aria-expanded="true"] .doap-spread{transform:translateX(32%) scale(.66)}
 .orb-jewel[aria-expanded="true"] .doap-lid{transform:translateZ(2px) rotateY(-170deg)}
 .doap-lid>.object-face,.doap-booklet,.doap-tray{backface-visibility:hidden;-webkit-backface-visibility:hidden}
 .doap-lid>.object-face{transform:translateZ(1px)}
 .doap-tray,.doap-booklet{position:absolute;inset:0;box-sizing:border-box;border-radius:inherit}
 .doap-booklet{transform:translateZ(-1px) rotateY(180deg);display:grid;place-items:center;
  border:clamp(2px,.5vmin,5px) solid #a7b6b5;
  background:linear-gradient(104deg,#0b414e,#196274 47%,#154c58 91%,#092e36 96%,#364448 97%);
  box-shadow:inset 0 0 0 1px #345b60,inset 0 0 0 3px #b9bd9952}
 .crystal-viewer .orb-jewel .doap-booklet img{width:47%;height:auto;max-height:62%;min-height:0;padding:0;object-fit:contain;filter:brightness(0) invert(.87) sepia(.48) saturate(1.15);pointer-events:none}
 .doap-tray{background:linear-gradient(122deg,#404b4e,#21292c 62%,#515a5b);box-shadow:inset 0 0 0 2px #c6d0ce,inset 0 0 0 5px #485255;container-type:inline-size}
 .doap-tray::before{content:"";position:absolute;inset:4% 5% 4% auto;aspect-ratio:1;border-radius:50%;background:#293235;box-shadow:inset 2px 4px 6px #11191be6,inset -2px -2px 2px #738082,0 1px 0 #889190}
 .doap-tray::after{content:"";position:absolute;left:54%;top:50%;width:9%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;
  background:radial-gradient(circle,#1e2729 30%,transparent 34% 52%,#273134 56%),repeating-conic-gradient(#657072 0 11deg,#283235 12deg 30deg);box-shadow:0 1px 2px #111}
 .doap-note{position:absolute;z-index:1;left:18%;width:72%;top:48%;transform:translateY(-50%) rotate(-6deg);text-align:center;color:#fff2d6;
  font:600 8.6cqi/1.08 "Bradley Hand","Segoe Print","Chalkboard SE","Comic Sans MS",cursive;text-shadow:0 1px 2px #111;pointer-events:none}
 .crystal-viewer[data-doap-case]:not(.is-fading) .crystal-scroll:not(.is-switching) :is(.doap-lid>.object-face,.doap-booklet,.doap-tray){pointer-events:auto!important;cursor:pointer;touch-action:none}
 .orb-jewel:focus-visible .doap-spread{outline:2px solid #f6dd9c;outline-offset:3px}
 @media(max-width:650px){.orb-jewel[aria-expanded="true"] .doap-spread{transform:translateX(26%) scale(.54)}}
 @media(prefers-reduced-motion:reduce){.doap-spread,.doap-lid{transition:none}}
 .orb-mount-laptop .orb-arrival{animation:none;opacity:var(--laptop-light,0)}
 .orb-macbook .orb-shell i{background:linear-gradient(118deg,#6484acbb,#e5fdffed 18%,#8bbfdbb8 46%,#8e9fc7c9 75%,#dcffffef)}
 .orb-macbook .orb-screen{background:linear-gradient(126deg,#bfdff3,#6b95b3 18%,#304961 50%,#bbd5ee 88%,#deeef9);box-shadow:0 0 0 1px #deffffc7,inset 0 0 4px #e0ffff,0 0 9px #a9dcff80}
 .orb-macbook .orb-screen::after{background:radial-gradient(circle at 52% 38%,#91becc 0 3%,#34505c 6%,transparent 10%),#2a4254}
 .orb-macbook .orb-deck-lip{background:linear-gradient(#e9ffff,#b4dfed 31%,#829fc9 73%,#657d9e);box-shadow:0 1px 3px #c6edff77}
 .orb-macbook .orb-deck-side{background:linear-gradient(90deg,#7795b4,#d7f8ff 60%,#a3c3d3)}
 .orb-macbook .orb-deck canvas{box-shadow:inset 0 0 0 1px #dcffff,0 0 4px #cbf5ff8f}
 .website-lid::after{background:linear-gradient(122deg,#7ea4b9df,#d6f4ffed 30%,#8cb9d0ce 60%,#a0aad1d9 83%,#d3f5fae8)}
 .crystal-viewer[data-mode="website"] .orb-comparison-label:not(:empty){bottom:88%}
 .crystal-viewer[data-nature-comparison]:not([data-mode="website"]) .orb-comparison-label:not(:empty){top:14%}

 .crystal-viewer[data-ether-form] .orb-arrival{animation:none;opacity:var(--form-detail,0)}
 .crystal-viewer[data-ether-form] .crystal-scroll.is-switching{opacity:1}
 .crystal-viewer .orb-garment{opacity:var(--orb-content,1)}
 .crystal-viewer[data-ether-form="phone"] .orb-iphone::before{
  background:linear-gradient(127deg,#eaffff 1%,#94c9e4 20%,#708eb7 45%,#d8e9ff 74%,#9bbbcf);
  box-shadow:inset 0 0 0 1px #efffff,inset 0 0 3px #e2f9ff,0 0 7px #b7dcff99}
 .crystal-viewer[data-ether-form="phone"] .phone-rail{
  background:linear-gradient(0deg,#66809d,hsl(207 38% var(--rail-light)) 13%,#c1ddea 68%,#e2faff 91%,#a5bcdf)}
 .crystal-viewer[data-ether-form="phone"] .phone-rail.bottom{
  background-image:radial-gradient(circle,#536e86 23%,transparent 29%),linear-gradient(0deg,#829bb6,#d7f2fb);
  background-repeat:repeat-x,no-repeat;background-size:5% 30%,100% 100%;background-position:center}
 .crystal-viewer[data-ether-form="phone"] :is(.phone-rear,.phone-plateau){
  background:linear-gradient(129deg,#83a8bfe6,#ddf6ffed 31%,#8eafcabf 64%,#b9bddfe0);
  border-color:#d1edff;box-shadow:inset 0 0 2px #f0ffff,0 1px 3px #718ca0aa}
 .crystal-viewer[data-ether-form="phone"] .side-key{
  background:linear-gradient(#849dbc,#d9f7ff 34%,#8eaac8);box-shadow:0 0 0 .7px #6c879b}
 .crystal-viewer[data-ether-form="phone"] .phone-port{background:#253744;box-shadow:0 0 0 1px #93b6cb,inset 0 1px 2px #192732}
 .crystal-viewer[data-ether-form="phone"] .phone-rail:is(.left,.right)::before,
 .crystal-viewer[data-ether-form="phone"] .phone-rail:is(.left,.right)::after{background:#85a6b9}
 .crystal-viewer[data-ether-form="phone"] .orb-screen{box-shadow:0 0 0 1px #68849d,inset 0 0 0 1px #d6efff}
 .orb-jewel .doap-spread{--edge:#a0bdcfb5}
 .orb-jewel .doap-spread .object-edge{background:linear-gradient(136deg,#ecffffeb,#8faad1cd 28%,#718faeb0 49%,#cae1f0cc 78%,#eeffffee)}
 .doap-lid>.object-face{background:linear-gradient(125deg,#d6f5ffe8,#799dbab3 40%,#cdddf7ed);
  box-shadow:inset 0 0 0 1px #f1ffff,inset 0 0 0 3px #97b5cc,0 0 7px #c6e8ff8c}
 .doap-lid .object-spine{background:repeating-linear-gradient(90deg,#a8c5d2d9 0 1px,#536e8ac9 1px 2px,#c8e8f4c9 2px 3px);border-color:#d8faff}
 .doap-lid .object-face::after{background:radial-gradient(ellipse at var(--shine-x) 0,#dbf8ff40,transparent 56%),linear-gradient(125deg,transparent 45%,#bcb9fb10 73%,transparent 87%);
  box-shadow:inset 0 0 0 1px #eeffffc9,inset -2px -2px 2px #d8f5ffa6}
 .doap-booklet{border-color:#c3ddeb;box-shadow:inset 0 0 0 1px #759db0,inset 0 0 0 3px #c9e3e24f}
 .doap-tray{background:linear-gradient(126deg,#7f9eb5e8,#425b70ed 52%,#8d9fbad9);
  box-shadow:inset 0 0 0 2px #cfe8f6,inset 0 0 0 5px #7192a7}
 .doap-tray::before{background:#304653;box-shadow:inset 2px 4px 7px #203340e6,inset -2px -2px 2px #93b4c8,0 1px 0 #c2d9e4}

 @keyframes orb-label-smoke{from{opacity:0;filter:blur(7px);transform:translateY(4px)}to{opacity:1;filter:blur(0);transform:translateY(0)}}`;
 style.textContent += '@media (max-width:650px), (pointer:coarse){body.temple-reading-open .crystal-viewer{display:none!important}.study-lightbox .media-comparison button{border-color:transparent!important}}';
 document.head.append(style);
 const scroll=root.querySelector('.crystal-scroll'),close=root.querySelector('.orb-close');
 const hint=root.querySelector('.orb-hint'),playback=root.querySelector('.orb-playback');
 const toggle=playback.querySelector('.orb-toggle'),mute=playback.querySelector('.orb-mute'),seek=playback.querySelector('input');
 const fallback=root.querySelector('.orb-fallback');
 let automatic=false;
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
 const hover=matchMedia('(any-hover:hover) and (any-pointer:fine)');
 let mount=null,model=null,mountWidth=0,mountHeight=0;
 let detachDeviceWheel=null;
 let projectedX=null,projectedY=null;
 const deviceAngles={laptop:{pitch:0,yaw:0},phone:{pitch:0,yaw:0},jewel:{pitch:0,yaw:0},sheet:{pitch:0,yaw:0}};
 const measureDevice=new ResizeObserver(entries=>{
  for(const entry of entries)if(entry.target===mount){
   mountWidth=entry.contentRect.width;
   mountHeight=entry.contentRect.height;
   // Keep the front lip about nine percent wider than the hinge at every size.
   if(root.dataset.orbDevice==='laptop')mount.style.setProperty('--deck-lens',(mountWidth*6.2)+'px');
   else if(root.dataset.orbDevice==='phone')mount.style.setProperty('--phone-mm',(mountWidth/71.9)+'px');
  }
 });
 // Scroll previews pass pointer input through to the article. Observe the pointer
 // on the window and use the resting footprint, so tilting never changes the hit area.
 function applyAngles(angles){
  model.style.setProperty('--pitch',angles.pitch+'deg');
  model.style.setProperty('--yaw',angles.yaw+'deg');
  if(model.classList.contains('orb-collectible'))model.style.setProperty('--shine-x',(48+angles.yaw*1.4)+'%');
 }
 window.addEventListener('pointermove',event=>{
  if(!active || !model || root.hidden || !mountWidth || !mountHeight || projectedX===null || reduced.matches)return;
  const hovering=event.pointerType==='mouse' && hover.matches;
  const dragging=event.pointerType==='touch' && event.buttons && !automatic && model.classList.contains('orb-collectible') && model.contains(event.target);
  if(!hovering && !dragging)return;
  const x=2*(event.clientX-projectedX)/mountWidth,y=2*(event.clientY-projectedY)/mountHeight;
  if(Math.abs(x)>1 || Math.abs(y)>1)return;
  const angles=deviceAngles[root.dataset.orbDevice];
  const pitch=Math.round(-Math.sin(y*Math.PI/2)*180)/10;
  const yaw=Math.round(Math.sin(x*Math.PI/2)*285)/10;
  if(websiteViewport){hoverLane=websiteLane(projectedX);hoverWeight=1;}
  if(angles.pitch===pitch && angles.yaw===yaw)return;
  angles.pitch=pitch;angles.yaw=yaw;
  if(root.dataset.orbDevice!=='laptop')applyAngles(angles);
 },{capture:true,passive:true});
 const deviceHintKey='mantrium.orb-device-controlled';
 let deviceHintSeen=false, deviceHintEvents=null, stopControlGlitch=null;
 try{deviceHintSeen=sessionStorage.getItem(deviceHintKey)==='1';}catch{}

 function glitchDeviceScreen(){
  const screen=model.querySelector('.website-viewport') || model.querySelector('.orb-screen');
  const picture=screen.querySelector('video') || screen.querySelector('.website-page:last-child');
  const overlay=document.createElement('span');
  overlay.className='orb-control-glitch';
  overlay.setAttribute('aria-hidden','true');
  screen.append(overlay);
  const reducedMotion=reduced.matches;
  const wash=overlay.animate(reducedMotion?[{opacity:.12},{opacity:0}]:[
   {opacity:0,offset:0},{opacity:.9,offset:.07},{opacity:.33,offset:.27},
   {opacity:.60,offset:.49},{opacity:.2,offset:.72},{opacity:0,offset:1}
  ],{duration:2000,easing:'linear'});
  // Translate the picture independently of the screenshot's vertical pan or video playback.
  const jitter=!reducedMotion && picture?picture.animate([
   {translate:'0px',offset:0},{translate:'2px',offset:.055},{translate:'-2px',offset:.09},
   {translate:'0px',offset:.13},{translate:'-1.5px',offset:.45},{translate:'1px',offset:.50},
   {translate:'0px',offset:.54},{translate:'1px',offset:.73},{translate:'0px',offset:.77},{translate:'0px',offset:1}
  ].map(frame=>({...frame,easing:'steps(1,end)'})),{duration:2000}):null;
  const clear=()=>{stopControlGlitch=null;wash.cancel();jitter?.cancel();overlay.remove();};
  stopControlGlitch=clear;
  wash.finished.then(()=>{if(stopControlGlitch===clear)clear();},()=>{});
 }

 function showDeviceHint(kind){
  if(deviceHintSeen || (kind!=='laptop' && kind!=='phone'))return;
  const note=document.createElement('span');
  note.className='orb-device-hint';
  note.textContent='Assume control: Hover/Scroll';
  mount.append(note);
  const surfaces=kind==='phone'?[model.querySelector('.orb-screen')]:
    [model.querySelector('.orb-screen'),model.querySelector('.orb-deck canvas')];
  deviceHintEvents=new AbortController();
  const options={capture:true,passive:true,signal:deviceHintEvents.signal};
  function contact(event){
   if(!active || root.hidden || root.classList.contains('is-fading') ||
      event.target.closest?.('header,dialog[open],.temple-toolbar,.crystal-controls'))return;
   if(event.type!=='pointerdown' && event.pointerType==='touch')return;
   const x=event.clientX,y=event.clientY;
   if(projectedX!==null && mountWidth>0 &&
      (Math.abs(x-projectedX)>mountWidth*.85 || Math.abs(y-projectedY)>mountHeight*.90))return;
   if(!surfaces.some(surface=>{
    const rect=surface.getBoundingClientRect();
    return rect.width>0 && rect.height>0 && x>=rect.left && x<=rect.right && y>=rect.top && y<=rect.bottom;
   }))return;
   deviceHintSeen=true;
   deviceHintEvents.abort();deviceHintEvents=null;
   try{sessionStorage.setItem(deviceHintKey,'1');}catch{}
   glitchDeviceScreen();
   const shortcut=document.createElement('span');
   shortcut.className='orb-device-hint terminal-shortcut';
   shortcut.textContent='Press / or double-tap for terminal';
   mount.append(shortcut);
   shortcut.animate([{opacity:0,offset:0},{opacity:0,offset:.09},{opacity:1,offset:.18},{opacity:1,offset:.84},{opacity:0}],{duration:4600,fill:'forwards'})
    .finished.then(()=>shortcut.remove(),()=>shortcut.remove());
   note.setAttribute('aria-hidden','true');
   if(reduced.matches){note.remove();return;}
   note.animate([{opacity:1},{opacity:0}],{duration:380,easing:'ease-out',fill:'forwards'})
    .finished.then(()=>note.remove(),()=>note.remove());
  }
  for(const name of ['pointerover','pointermove','pointerdown'])window.addEventListener(name,contact,options);
 }

 function mountOrbObject(kind,className,title,build){
  mount=document.createElement('div');
  mount.className='orb-mount orb-mount-'+kind;
  const arrival=document.createElement('div');
  arrival.className='orb-arrival';
  model=document.createElement('div');
  model.className='orb-device '+className;
  model.setAttribute('role','group');
  model.setAttribute('aria-label',title);
  build(model);
  arrival.append(model);
  mount.append(arrival);
  root.setAttribute('data-orb-device',kind);
  if(kind===requestedForm)root.dataset.etherForm=kind;
  if(kind==='laptop'){
   resetAxis(laptopPitch,NaN);resetAxis(laptopYaw,NaN);
   paintedPitch=paintedYaw=NaN;
  }else if(!reduced.matches)applyAngles(deviceAngles[kind]);
  playback.hidden=true;
  scroll.replaceChildren(mount);
  measureDevice.observe(mount);
  showDeviceHint(kind);
 }
 function mountDeviceFrame(portrait,recordedChrome,fill){
  mountOrbObject(portrait?'phone':'laptop',portrait?'orb-iphone':'orb-macbook',portrait?'iPhone 17 Pro walkthrough':'MacBook walkthrough',device=>{
   if(portrait && recordedChrome)device.classList.add('orb-recorded-chrome');
   device.innerHTML=portrait?iphone17Housing():'<div class="orb-shell" aria-hidden="true"><i></i><i></i><i></i></div><div class="orb-screen"></div>'+
    '<div class="orb-deck" aria-hidden="true"><i class="orb-deck-side left"></i><i class="orb-deck-side right"></i><i class="orb-deck-lip"></i></div>';
   if(!portrait)device.querySelector('.orb-deck').append(laptopDeck());
   fill(device);
  });
 }
 function mountDevice(video,portrait,recordedChrome){
  video.loop=true;
  mountDeviceFrame(portrait,recordedChrome,device=>device.querySelector('.orb-screen').append(video));
  // Automatic previews are inert, so wheel events land on the article beneath
  // the device. Test the projected screen and keyboard before the reader scrolls.
  const surfaces=portrait?[model]:[model.querySelector('.orb-screen'),model.querySelector('.orb-deck canvas')];
  let resumeTimer=0,targetTime=null,lastSeek=null;
  function seekToTarget(){
   if(targetTime!==null && lastSeek!==targetTime){
    lastSeek=targetTime;
    video.currentTime=targetTime;
   }
  }
  function finishScrub(){
   resumeTimer=0;
   seekToTarget();
   targetTime=null;
   lastSeek=null;
   if(!active || root.hidden || player!==video)return;
   if(deviceTerminal.isOpen)returnToVideo=true;
   else video.play().catch(()=>{});
  }
  function handleWheel(event){
   if(deviceTerminal.isOpen)return;
   if(event.ctrlKey || event.metaKey || !active || root.hidden || !Number.isFinite(video.duration) || video.duration<=0)return;
   if(event.target.closest?.('dialog[open],header,.temple-toolbar,.crystal-controls'))return;
   const delta=Math.abs(event.deltaY)>=Math.abs(event.deltaX)?event.deltaY:event.deltaX;
   if(!delta || !surfaces.some(surface=>{
    const box=surface.getBoundingClientRect();
    return box.width>0 && box.height>0 && event.clientX>=box.left && event.clientX<=box.right &&
     event.clientY>=box.top && event.clientY<=box.bottom;
   }))return;
   event.preventDefault();
   event.stopImmediatePropagation();
   const pixels=delta*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1);
   if(targetTime===null){targetTime=video.currentTime;video.pause();}
   targetTime=Math.max(0,Math.min(video.duration-.001,targetTime+pixels/50));
   // Coalesce trackpad deltas while the decoder is seeking, keeping the final
   // position exact even when it takes longer to decode than the idle delay.
   if(!video.seeking)seekToTarget();
   clearTimeout(resumeTimer);
   resumeTimer=setTimeout(finishScrub,2500);
  }
  video.addEventListener('seeked',seekToTarget);
  window.addEventListener('wheel',handleWheel,{capture:true,passive:false});
  detachDeviceWheel=()=>{
   clearTimeout(resumeTimer);
   targetTime=null;
   video.removeEventListener('seeked',seekToTarget);
   window.removeEventListener('wheel',handleWheel,true);
   detachDeviceWheel=null;
  };
 }
 let websiteViewport=null, websiteImage=null, websitePan=null, panDistance=0;

 // A page stays on the display until the travelling lid covers it.
 let websiteSide=null, queuedWebsite=null, websiteTravel=false, lidMoving=false;
 let lidFold=0;
 let websitePointer=null, websiteHover=false, lastHitX=NaN, lastHitY=NaN;
 let websiteLid=null, websiteDeck=null;
 window.addEventListener('mantrium:website-travel',event=>{
  websiteTravel=Boolean(event.detail);
  if(websiteTravel && websiteViewport)lidMoving=true;
 });

 function syncWebsitePlayback(){
  if(!websitePan)return;
  if(deviceTerminal.isOpen || websiteHover || lidFold>.45){
   if(websitePan.playState==='running')websitePan.pause();
  }else if(websitePan.playState==='paused' &&
     websitePan.currentTime<websitePan.effect.getComputedTiming().endTime){
   websitePan.play();
  }
 }

 function setWebsiteHover(value){
  if(websiteHover===value)return;
  websiteHover=value;
  syncWebsitePlayback();
 }
 function overWebsite(x,y){
  if(!active || root.hidden || !websiteViewport || !websiteLid)return false;
  if(projectedX!==null && mountWidth>0 &&
     (Math.abs(x-projectedX)>mountWidth*.7 || Math.abs(y-projectedY)>mountHeight*.85))return false;
  return [websiteLid,websiteDeck].some(part=>{
   const r=part.getBoundingClientRect();
   return r.width>0 && r.height>0 && x>=r.left && x<=r.right && y>=r.top && y<=r.bottom;
  });
 }
 function updateWebsitePointer(event){
  if(event.pointerType!=='mouse')return;
  websitePointer={x:event.clientX,y:event.clientY};
  setWebsiteHover(overWebsite(event.clientX,event.clientY));
 }
 // Automatic orb previews pass input through to the reader. Catch the wheel
 // before the article moves, even when the pointer is over the keyboard.
 window.addEventListener('pointermove',updateWebsitePointer,{capture:true,passive:true});
 function clearWebsitePointer(){websitePointer=null;setWebsiteHover(false);}
 document.addEventListener('pointerleave',clearWebsitePointer);
 window.addEventListener('pointerout',event=>{if(!event.relatedTarget)clearWebsitePointer();});
 window.addEventListener('blur',event=>{if(event.isTrusted)clearWebsitePointer();});
 window.addEventListener('wheel',event=>{
  if(deviceTerminal.isOpen || !websiteImage || event.ctrlKey || event.metaKey ||
     event.target.closest?.('header,dialog[open],.temple-toolbar,.crystal-controls') ||
     !overWebsite(event.clientX,event.clientY))return;
  const delta=Math.abs(event.deltaY)>=Math.abs(event.deltaX)?event.deltaY:event.deltaX;
  if(!delta || !panDistance)return;
  event.preventDefault();
  event.stopImmediatePropagation();
  websitePointer={x:event.clientX,y:event.clientY};
  setWebsiteHover(true);
  const px=delta*(event.deltaMode===1?16:event.deltaMode===2?websiteViewport.clientHeight:1);
  if(!websitePan){websiteImage.parentElement.scrollTop+=px;return;}
  const {travel,topHold,bottomArrival,returnStart,cycle}=websitePanTiming(panDistance);
  const elapsed=Number(websitePan.currentTime ?? 0);
  const phase=elapsed%cycle;
  const returning=phase>=bottomArrival;
  const progress=returning ? 1-Math.max(0,(phase-returnStart)/travel) : Math.max(0,(phase-topHold)/travel);
  const next=Math.max(0,Math.min(1,progress+px/panDistance));
  const seek=returning ? returnStart+(1-next)*travel : topHold+next*travel;
  websitePan.currentTime=elapsed-phase+seek;
 },{capture:true,passive:false});

 const laptopPitch=motionAxis(),laptopYaw=motionAxis(),hinge=motionAxis(0);
 let paintedPitch=NaN,paintedYaw=NaN,hoverLane=null,hoverWeight=0;
 const restingYaw=14.5,restingPitch=-1.5;
 function paintLaptop(pitchTarget,yawTarget,dt){
  const p=reduced.matches?resetAxis(laptopPitch,pitchTarget):followAxis(laptopPitch,pitchTarget,dt,28,.004);
  const y=reduced.matches?resetAxis(laptopYaw,yawTarget):followAxis(laptopYaw,yawTarget,dt,28,.004);
  const pitch=Math.round(p*100)/100,yaw=Math.round(y*100)/100;
  if(pitch===paintedPitch && yaw===paintedYaw)return;
  paintedPitch=pitch;paintedYaw=yaw;
  model.style.transform='rotateX('+pitch+'deg) rotateY('+yaw+'deg)';
 }
 function websiteLane(x){
  const left=innerWidth<=650?.17:.32;
  return Math.max(0,Math.min(1,(x/innerWidth-left)/(1-2*left)));
 }
 function updateWebsiteFacing(lane,dt){
  const t=lane*lane*(3-2*lane);
  const target=reduced.matches?(websiteSide==='left'?restingYaw:-restingYaw):restingYaw*(1-2*t);
  if(hoverLane!==null){
   hoverWeight=Math.min(hoverWeight,Math.max(0,1-Math.abs(lane-hoverLane)*2));
   if(hoverWeight===0)hoverLane=null;
  }
  const weight=reduced.matches?0:hoverWeight*hoverWeight*(3-2*hoverWeight);
  const angles=deviceAngles.laptop;
  paintLaptop(restingPitch+angles.pitch*weight,target+angles.yaw*weight,dt);
 }

 function setLidFold(amount){
  if(lidFold===amount)return;
  lidFold=amount;
  websiteLid.style.setProperty('--lid-angle',(-109*amount).toFixed(2)+'deg');
  websiteLid.style.setProperty('--lid-length',(1+.139*amount).toFixed(4));
  label.style.opacity=String(Math.max(0,1-amount*1.3));
  syncWebsitePlayback();
 }
 function updateWebsiteLid(x,y,dt){
  const position=websiteLane(x);
  updateWebsiteFacing(position,dt);
  const pending=queuedWebsite?.ticket===request ? queuedWebsite : null;
  if(reduced.matches){setLidFold(resetAxis(hinge,0));lidMoving=false;if(pending)displayWebsite(pending);}
  else if(!automatic && lidMoving){
   setLidFold(followAxis(hinge,0,dt,34,.0003));lidMoving=lidFold!==0;
  }
  else if(lidMoving){
   const away=websiteSide==='left'?position:1-position;
   const t=Math.max(0,Math.min(1,(away-.035)/.34));
   const goal=t*t*(3-2*t);
   setLidFold(followAxis(hinge,goal,dt,34,.0003));
   if(pending && lidFold>=.999 && away>=.5)displayWebsite(pending);
   if(!websiteTravel && !queuedWebsite && lidFold===0 && goal===0)lidMoving=false;
  }
  if(websitePointer && (lidMoving || !Number.isFinite(lastHitX) ||
     Math.abs(x-lastHitX)+Math.abs(y-lastHitY)>2)){
   lastHitX=x;lastHitY=y;
   setWebsiteHover(overWebsite(websitePointer.x,websitePointer.y));
  }
 }

 function websitePanTiming(distance){
  const travel=Math.max(4000,distance/44*1000);
  const topHold=900;
  const bottomArrival=topHold+travel;
  const returnStart=bottomArrival+3000;
  return {travel,topHold,bottomArrival,returnStart,cycle:returnStart+travel};
 }
 function panWebsite(){
  if(!websiteViewport || !websiteImage || !websiteImage.naturalWidth)return;
  const distance=Math.max(0,Math.round(websiteImage.offsetHeight-websiteViewport.clientHeight));
  if(websitePan && distance===panDistance && !reduced.matches)return;
  const progress=websitePan?.effect.getComputedTiming().progress ?? 0;
  websitePan?.cancel();
  websitePan=null;
  panDistance=distance;
  if(reduced.matches || !distance)return;
  const {topHold,bottomArrival,returnStart,cycle}=websitePanTiming(distance);
  const top='translateY(0)';
  const bottom='translateY(-'+distance+'px)';
  websitePan=websiteImage.animate([
   {transform:top,offset:0},
   {transform:top,offset:topHold/cycle},
   {transform:bottom,offset:bottomArrival/cycle},
   {transform:bottom,offset:returnStart/cycle},
   {transform:top,offset:1}
  ],{duration:cycle,iterations:Infinity,fill:'both',easing:'linear'});
  if(progress>0)websitePan.currentTime=cycle*progress;
  syncWebsitePlayback();
 }
 const websiteResize=new ResizeObserver(panWebsite);
 reduced.addEventListener('change',panWebsite);

 async function showWebsite(link,ticket){
  queuedWebsite=null;
  const side=link.closest('[data-orb-side]')?.dataset.orbSide;
  const crossing=Boolean(automatic && websiteViewport && side && websiteSide && side!==websiteSide && !reduced.matches);
  if(crossing)lidMoving=true;
  const next=new Image();
  const thumbnail=link.querySelector('img');
  next.alt=thumbnail.alt;
  next.src=link.href;
  try{await next.decode();}
  catch{
   next.src=thumbnail.currentSrc || thumbnail.src;
   try{await next.decode();}catch{if(ticket===request)dismiss(!automatic);return;}
  }
  if(ticket!==request || !active)return;
  const page={link,next,ticket,side};
  if(crossing && websiteViewport && !reduced.matches){queuedWebsite=page;return;}
  displayWebsite(page);
 }
 function displayWebsite({link,next,ticket,side}){
  queuedWebsite=null;
  deviceTerminal.close(false);
  if(!websiteViewport){
   stopFilm();
   mountDeviceFrame(false,false,device=>{
    device.setAttribute('aria-label','MacBook showing the '+(link.dataset.studyName || 'True2Nature')+' website');
    const shell=device.querySelector('.orb-shell'), screen=device.querySelector('.orb-screen');
    websiteLid=document.createElement('div');
    websiteLid.className='website-lid';
    device.insertBefore(websiteLid,shell);
    websiteLid.append(shell,screen);
    websiteDeck=device.querySelector('.orb-deck canvas');
    websiteViewport=document.createElement('div');
    websiteViewport.className='website-viewport';
    device.querySelector('.orb-screen').append(websiteViewport);
   });
   const depthMask=document.createElement('div');
   depthMask.className='website-orb-depth';
   mount.before(depthMask);
   depthMask.append(mount);
   websiteResize.observe(websiteViewport);
  }
  websiteSide=side;
  if(!Number.isFinite(laptopYaw.value))updateWebsiteFacing(projectedX===null?(side==='left'?0:1):websiteLane(projectedX),0);
  if(!automatic)lidMoving=lidFold>0;
  const previous=websiteImage;
  if(websitePan){
   if(previous)previous.style.transform=getComputedStyle(previous).transform;
   websitePan.cancel();websitePan=null;
  }
  websiteImage=next;
  root.dataset.mode='website';
  scroll.setAttribute('aria-label',(link.dataset.studyName || 'True2Nature')+' website comparison');
  close.setAttribute('aria-label','Close website screenshot');
  hint.hidden=playback.hidden=fallback.hidden=true;
  document.body.classList.toggle('mobile-orb-film',mobile.matches&&!automatic);
  const page=document.createElement('div');
  page.className='website-page';
  page.append(next);
  for(const child of [...websiteViewport.children])if(child!==previous?.parentElement)child.remove();
  websiteViewport.append(page);
  if(previous){
   const outgoing=previous.parentElement;
   if(reduced.matches || lidFold>.95)outgoing.remove();
   else page.animate([{opacity:0},{opacity:1}],{duration:230,easing:'ease-out'}).finished.then(()=>outgoing.remove(),()=>outgoing.remove());
  }
  const caption=document.createElement('span');
  caption.textContent=link.dataset.orbVersion+' · '+link.dataset.orbPage;
  label.replaceChildren(caption);
  panWebsite();
  reveal(ticket);
 }

 let doapCase=null;
 function mountPrint(image,kind){
  mountOrbObject(kind,'orb-collectible orb-'+kind,kind==='jewel'?'3D CD jewel case':'3D sticker sheet',object=>{
   const edges=['left','right','top','bottom'].map(side=>'<i aria-hidden="true" class="object-edge '+side+'"></i>').join('');
   object.innerHTML='<i class="object-back" aria-hidden="true"></i>'+edges+'<div class="object-face"></div>';
   const face=object.querySelector('.object-face');
   if(kind==='jewel'){
    face.innerHTML='<i class="object-spine" aria-hidden="true"></i><div class="object-print"></div><i class="object-clip upper" aria-hidden="true"></i><i class="object-clip lower" aria-hidden="true"></i>';
    face.querySelector('.object-print').append(image);
    if(trigger.matches('.jungle-doap-cover')){
     const cover=trigger;
     doapCase=attachDoapCase(object,face,cover,()=>{
      if(active && trigger===cover && (!automatic || object.getAttribute('aria-expanded')==='true'))dismiss(false);
     });
     root.setAttribute('data-doap-case','');
     root.inert=false;
    }
   }else face.append(image);
  });
 }
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const pauseFilm=()=>{
  detachDeviceWheel?.();
  if(player?.tagName==='VIDEO')player.pause();
  else if(player?.tagName==='IFRAME')player.contentWindow?.postMessage(
   JSON.stringify({event:'command',func:'pauseVideo',args:[]}),'https://www.youtube-nocookie.com');
 };
 const stopFilm=()=>{
  if(doapCase){doapCase.dispose();doapCase=null;root.removeAttribute('data-doap-case');}
  deviceTerminal.close(false);
  if(websiteViewport){
   websiteResize.unobserve(websiteViewport);
   hoverLane=null;hoverWeight=0;resetAxis(hinge,0);
   websiteSide=websiteLid=websiteDeck=queuedWebsite=null;
   lidFold=0;lidMoving=websiteHover=false;lastHitX=lastHitY=NaN;
   label.style.removeProperty('opacity');
   websitePan?.cancel();
   websiteViewport=websiteImage=websitePan=null;
   panDistance=0;
  }
  detachDeviceWheel?.();
  delete root.dataset.etherForm;
  root.removeAttribute('data-orb-image');
  if(mount){
   deviceHintEvents?.abort();deviceHintEvents=null;stopControlGlitch?.();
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
  deviceTerminal.close(false);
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
 document.addEventListener('click',event=>{
  if(active && !automatic && websiteViewport && !model.contains(event.target) && !trigger?.contains(event.target)){
   dismiss(false);
  }
 },true);
 function leaveViewer(){
  dismiss(false);
  if(lightbox?.open)lightbox.close();
 }
 mobile.addEventListener('change',()=>{if(!deviceTerminal.isOpen)leaveViewer();});
 window.addEventListener('pagehide',leaveViewer);
 window.addEventListener('mantrium:reading-close',leaveViewer);

 function reveal(ticket){
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(ticket!==request || !active)return;
   root.classList.remove('is-fading');
   scroll.classList.remove('is-switching');
  }));
  if(!automatic){dispatchEvent(new Event('blur'));(websiteViewport?scroll:close).focus({preventScroll:true});}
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
  if(link.hasAttribute('data-orb-page'))return showWebsite(link,ticket);
  const next=new Image();
  next.alt=link.querySelector('img').alt;
  next.src=link.href;
  try{
   await Promise.all([next.decode(),delay(switching && !crossfade?(reduced.matches?100:300):0)]);
  }catch{
   if(ticket===request && !crossfade)dismiss(!automatic);
   return;
  }
  if(ticket!==request || !active)return;
  stopFilm();
  const kind=link.dataset.orbObject;
  if(kind==='jewel' || kind==='sheet'){
   root.dataset.mode='print';
   document.body.classList.toggle('mobile-orb-film',mobile.matches&&!automatic);
   scroll.setAttribute('aria-label',next.alt);
   close.setAttribute('aria-label','Close artwork');
   label.replaceChildren();
   hint.hidden=fallback.hidden=true;
   mountPrint(next,kind);
   reveal(ticket);
   return;
  }
  const art=link.classList.contains('jungle-art');
  const cutout=transparentBackdrop(next,Boolean(link.closest('.jungle-identity')) || link.dataset.orbFit==='contain');
  root.dataset.orbImage=cutout?'cutout':'full';
  next.classList.toggle('orb-identity',cutout);
  const garment=Boolean(link.closest('.jungle-garments'));
  next.classList.toggle('orb-garment',garment);
  if(garment && mobile.matches && !automatic)document.body.classList.add('mobile-orb-film');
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
  swapPhoto(next,crossfade);
  displayedPhoto=link;
  reveal(ticket);
  if(!automatic)scroll.focus({preventScroll:true});
  requestAnimationFrame(()=>{
   if(ticket!==request)return;
   scroll.scrollTop=0;
   const overflow=scroll.scrollWidth-scroll.clientWidth;
   scroll.scrollLeft=wide?overflow/2:0;
   if(link.hasAttribute('data-orb-pan'))panOrbImage(next);
   syncScrollHint();
  });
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
   const device=link.dataset.orbDevice;
   if(device==='laptop' || device==='phone')mountDevice(video,device==='phone',link.hasAttribute('data-recorded-chrome'));
   else scroll.replaceChildren(video);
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
  if(mobile.matches){
   if(!auto)lightbox.show(link);
   return;
  }
  deviceTerminal.close(false);
  const switching=!root.hidden && scroll.firstElementChild!==null;
  const crossfade=switching && pairedPhoto(link);
  pauseFilm();
  automatic=auto;
  websiteForm=link.hasAttribute('data-orb-page');
  requestedForm=websiteForm || link.dataset.orbDevice==='laptop'?'laptop':
   link.matches('.jungle-tour[data-orb-device="phone"]')?'phone':
   link.matches('.jungle-doap-cover[data-orb-object="jewel"]')?'jewel':'orb';
  root.toggleAttribute('data-nature-comparison',Boolean(link.closest('.comparison-placeholder')) && link.href.includes('/true2nature/'));
  trigger=link;
  active=true;
  const ticket=++request;
  clearTimeout(fadeTimer);
  root.toggleAttribute('data-scroll-preview',auto);
  root.inert=auto;
  root.hidden=false;
  if(!switching)root.classList.add('is-fading');
  if(crossfade || (websiteViewport && link.hasAttribute('data-orb-page'))){
   root.classList.remove('is-fading');
   scroll.classList.remove('is-switching');
  }else scroll.classList.add('is-switching');
  if(link.matches('a.study-video'))showFilm(link,ticket,switching);
  else showImage(link,ticket,switching,crossfade);
 }

 let deferredTerminalPreview;
 window.addEventListener('mantrium:preview',event=>{
  if(deviceTerminal.isOpen){deferredTerminalPreview=event.detail;return;}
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
  if(doapCase && active && trigger===link && link.matches('.jungle-doap-cover')){doapCase.toggle();return;}

  openMedia(link,false);
 });

 root.addEventListener('wheel',e=>{if(!detachDeviceWheel)e.stopPropagation();},{passive:true});
 for(const name of ['touchstart','touchmove','touchend','keydown','keyup'])root.addEventListener(name,e=>{
  e.stopPropagation();
  if(name==='keydown' && e.key==='Escape'){e.preventDefault();dismiss();}
 });
 let returnToVideo=false;
 const deviceTerminal=createDeviceTerminal({
  root,
  device:()=>active && !root.hidden && (root.dataset.orbDevice==='laptop'||root.dataset.orbDevice==='phone')?model:null,
  canOpen:()=>deviceHintSeen || (!automatic && root.contains(document.activeElement)),
  onMode(open,resume){
   root.inert=automatic && !open;
   if(open){
    deferredTerminalPreview=undefined;
    returnToVideo=player?.tagName==='VIDEO' && !player.paused;
    if(player?.tagName==='VIDEO')player.pause();
    websitePan?.pause();
   }else{
    if(resume && returnToVideo && player?.tagName==='VIDEO')player.play().catch(()=>{});
    if(resume)syncWebsitePlayback();
    returnToVideo=false;
    const pending=deferredTerminalPreview;
    deferredTerminalPreview=undefined;
    if(resume && automatic && pending!==undefined && pending!==trigger){
     queueMicrotask(()=>dispatchEvent(new CustomEvent('mantrium:preview',{detail:pending})));
    }
   }
  }
 });
 let requestedForm='orb',websiteForm=false,formDiameter=0;
 const updateForm=createShowcaseMorph(root);
 function advanceForm(orb,visible,dt){
  updateForm(orb,visible && active?requestedForm:'orb',root.dataset.etherForm,model,websiteForm,
   Number.isFinite(paintedPitch)?paintedPitch:-2,Number.isFinite(paintedYaw)?paintedYaw:-2,
   deviceAngles,dt,reduced.matches || !visible,formDiameter);
 }
 const point=new T.Vector3(),local=new T.Vector3();
 return {get laptopVisible(){return !root.hidden && root.dataset.orbDevice==='laptop';},get mobileVideoOpen(){return active && !automatic && mobile.matches && (['video','youtube','print','website'].includes(root.dataset.mode) || Boolean(trigger?.closest('.jungle-garments')));},update(camera,orb,visible,dt=1/60){
  if(!visible || (!active && root.hidden))advanceForm(orb,visible,dt);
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
  projectedX=centerX;projectedY=centerY;formDiameter=pixels*1.87;
  if(active && websiteViewport)updateWebsiteLid(centerX,centerY,dt);
  else if(model && root.dataset.orbDevice==='laptop'){
   const angles=deviceAngles.laptop;
   paintLaptop(-2+(reduced.matches?0:angles.pitch),-2+(reduced.matches?0:angles.yaw),dt);
  }
  advanceForm(orb,visible,dt);
 },dismiss};
}
