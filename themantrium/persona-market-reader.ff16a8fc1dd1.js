import {attachLoopingPreview} from '/themantrium/looping-tile-preview.42c3418fbb1f.js';
import {services} from './studio-services.58089d9b5a38.js';
import {threePMStory} from './threepm-story.js?v=spacing237';
import {jungleLazStudy} from './jungle-laz.orb-fade.js';
import {true2natureStudy} from './true2nature-study.a92a78df13.js';
// Project and case-study descriptions supplied by Mantrium. Comparison media awaits delivery.
const projects=[
  {
    "name": "3PM",
    "explore": "Explore Web3 x Music",
    "type": "Web3 music · Solana",
    "intro": "A musician-built world for independent music. Releases, creative talent and direct fan support come together in a Web3 ecosystem by Mantrium.",
    "sections": [
      [
        "Independence, together.",
        "3rd Person Music explores a model of sovereign music: artists keep their creative IP, release non-exclusively and build closer relationships with their supporters."
      ],
      [
        "Built by the people making music.",
        "Musicians and Web3 developers share the same creative practice. The platform’s own roster and releases are its testing ground, with an ambition to share the model more widely."
      ],
      [
        "Human artistry at the centre.",
        "3PM supports human-made music. AI can help operations, marketing and development; the platform’s policy excludes AI-generated music and training AI on artists’ work."
      ]
    ]
  },
  {
    "name": "Berg Buds",
    "explore": "Explore Web3 x Cannabis",
    "type": "Club currency · Drakensberg, South Africa",
    "intro": "Drakensberg Cannabis wanted a fun way for club members to promote the club and earn discounts on product orders. We created Berg Run, a platform-style running game where players guide Jungle Laz through the Drakensberg Mountains, dodge potholes and bearded vultures, and collect Berg Buds. Each Berg Bud collected earns a R1 ZAR discount on their next order. Players get five attempts, then share the game on social media to unlock more. That way, members earn discounts while helping spread the word about the club.",
    "sections": [
      [
        "Catch a Berg Bud",
        "Every 20 to 30 seconds, a Berg Bud appears on the mountain trail. Jump the gaps, roll under vultures and catch the bud as you pass. When a signed-in member finishes a run, verified pickups go to their Berg Wallet, up to five Berg Buds a day."
      ],
      [
        "Inside the Berg Wallet",
        "Members can see their balance in buds and rand, then open the statement to see where each credit came from. Members can also top up or apply their balance to all or part of a product order."
      ],
      [
        "Beyond the club",
        "Our next goal is for independent cannabis businesses across the Drakensberg to accept Berg Buds in settlement of payments. From there, we aim to expand across KwaZulu-Natal and eventually throughout South Africa."
      ]
    ]
  },
  {
  "name": "Mantrium’s<br>Sovereign<br>AI OS",
  "explore": "Explore A.I.",
  "type": "Local LLM · In development",
  "intro": "<strong>Run your AI. Control your data.</strong> Mantrium is building a sovereign AI operating system for organizations that want to automate complex work with AI they can run entirely in-house. The ambition spans everyday operations and the full software development lifecycle.",
  "sections": [
    [
      "Fully local,<br>Fully private",
      "Run language models on infrastructure you control. In a fully local deployment, prompts, files, and model outputs can stay within your environment."
    ],
    [
      "Automation<br>built around<br>your business",
      "Configure the system around how your teams work, from recurring tasks to complex, multi-step workflows."
    ],
    [
      "AI engineering<br>from concept<br>to production",
      "Automate work across the software lifecycle, including implementation, unit testing, and preparation for release."
    ],
    [
      "Control over the AI stack",
      "Choose your models and inference engines, tune them for your hardware and workloads, and connect to cloud AI where it suits your workflow."
    ],
    [
      "Inside the Local LLM project",
      "Mantrium’s custom-developed Local LLM explores configurable guardrails, Sanskrit education, and experimental remote-viewing applications. It is designed to run without a platform-imposed token quota, with context length governed by the model and deployment."
    ]
  ]
},
  {
    "name": "Persona VR",
    "explore": "Explore V.R.",
    "type": "Virtual Reality x Web3",
    "intro": "You see a real-life sculpture you love. You want to use it in the digital domain, too. With the Persona VR toolkit, you can use our scanning app on your phone to scan the object, mint the model on the blockchain, then place it in your virtual 10m³ Life Cube that your friends can visit. When your Life Cube is complete, earn money by charging for access, renting it out as a virtual meeting space, and more.",
    "sections": [
  [
    "Scan your own<br>VR NFTs",
    ["Identify the object you want to scan.", "Open the Persona VR Scanner app on your phone.", "Press the Scan button.", "Move your phone around the object until the app shows the object is fully scanned.", "Mint your scanned object on the blockchain via the Persona Market app.", "Use your scanned objects to populate your VR 10m³ Life Cube and create unique VR experiences for yourself and others to enjoy for free, or for a fee."]
  ],
  [
    "Mint, buy and sell on Persona Market",
    "Mint a scan as a VR-ready NFT directly from the Persona app. Then, either list it on Persona Market or use it in your own VR creations. The marketplace was designed for buying and selling objects you can utilise and place within Life Cubes."
  ],
  [
    "Build &amp; Connect<br>Life Cubes",
    "Each Life Cube is conceived as a 10m³ virtual space that can hold other VR NFTs. Populate a cube with objects you scan or buy, then link it to other cubes so visitors can travel between them in VR. The Persona VR architecture uses Holochain to distribute hosting across participants’ machines and calls for an open-source cube codebase to ensure that this new reality is not only built <em>for</em> the people, but <em>by</em> the people."
  ],
  [
    "Get Paid To Attain<br>Self-Mastery",
    "GASMAS = Gamified Augmented Self Mastery Award System.<br><br>What if a game rewarded you financially for self-mastery? In possibly our most ambitious project to date, a wearable EEG device scans players' brain activity whilst they enjoy play-to-earn games within Life Cubes. This way, players can use sustained focus to lift an object, move an obstacle, or complete a challenge in ways that aren't possible without sustained focus, and be rewarded financially."
  ],
  [
    "Build worlds with interconnected Life Cubes",
    "Connect Life Cubes to build a world visitors can explore in VR. Persona Market is launching with 5,000+ VR-ready 3D objects to use in the worlds you build."
  ]
]
  }
];
const studies=[
 {
  "name": "Football Careers",
  "explore": "Explore Sports",
  "type": "Brand & platform transformation",
  "intro": "A complete brand and platform upgrade, bringing Football Careers’ identity, digital platform and job board into a reimagined experience.",
  "sections": [
   [
    "The transformation",
    "A total upgrade and reform of the Football Careers brand and platform, spanning its visual identity, website, dashboard and job board."
   ],
   [
    "The digital platform",
    "Brand and platform work come together across the website, job board and dashboard."
   ],
   [
    "Before and after",
    "Five before-and-after screenshots will document the brand, website and dashboard transformation. Before-and-after Google speed tests will accompany the visual comparisons."
   ]
  ]
 },
 {
  "name": "True2Nature",
  "explore": "Explore Wellness",
  "type": "Brand · Commerce · Connected operations",
  "intro": "Brand and packaging design, an eCommerce solution migrated from Shopify to WooCommerce, speed optimisations, SEO, and a dashboard integrated with every digital endpoint, supported by a go-to-market and marketing strategy.",
  "sections": []
 },
 {
  "name": "Jungle Laz",
  "explore": "Explore Music",
  "type": "Artist identity · Digital presence · Film",
  "intro": "Laszlo van Leeuwen records as Jungle Laz. Follow the Ajna Lion from his artist website onto clothing, into his press kit and through two music videos. Behind the scenes, a dashboard and an AI assistant help him run the business around the music.",
  "sections": []
 }
];
const direct=[null,null,
 null,
 {name:'Everything begins with intention.',type:'Temple of Origin · The studio',intro:'A meeting place for imagination, craft and thoughtful technology.',sections:[['01 · Our beginning','Mantrium is founded by Laszlo and Narayana. We bring creative vision and technical thinking into the same space, with a shared interest in making meaningful things.'],['02 · Our way of seeing','Ancient wisdom. Future systems. We are drawn to the balance between enduring human ideas and emerging possibilities. Curiosity keeps that conversation open.'],['03 · Our way of making','We work across disciplines, from the first question to the details that make an experience feel complete. Care, experimentation and honest dialogue shape the process.'],['04 · A shared possibility','The best work begins with a worthwhile question. We welcome ideas that invite us to think deeply, make carefully and create something with a reason to exist.']]}
];
export function createTemplePages({leave,select,onOpen=()=>{},onRoom=()=>{}}){
 const root=document.createElement('section');root.id='temple-pages';root.hidden=true;root.setAttribute('aria-label','Temple interior');
 root.innerHTML='<div class="temple-toolbar"><span class="temple-caption"></span><button data-back hidden><svg class="ui-arrow" width="1em" height="1em" aria-hidden="true" focusable="false"><use href="public/ui-arrows.svg#left"></use></svg> All studies</button></div><button data-exit class="temple-exit-label">Return to the Mantrium <span aria-hidden="true"></span></button><div class="pedestal-ui"><div class="gallery-heading"><span class="eyebrow"></span><h2></h2><p></p></div><div class="pedestal-labels"></div></div><article class="temple-reading" tabindex="0" aria-label="Temple story"><div class="reading-content"></div></article><div class="reading-progress"><span></span></div>';
 document.body.append(root);const reading=root.querySelector('article'),content=root.querySelector('.reading-content'),gallery=root.querySelector('.pedestal-ui'),labels=root.querySelector('.pedestal-labels'),back=root.querySelector('[data-back]');
 let opening=false,fadeReady=false,cameraReady=false,openingAnimation=null;
 const exit=root.querySelector('[data-exit]'),progressTrack=root.querySelector('.reading-progress'),progressBar=progressTrack.querySelector('span');
 let stages=[],chapters=[],galleryButtons=[];
 const touchReading=matchMedia('(pointer:coarse), (max-width:650px)');
 const toolbar=root.querySelector('.temple-toolbar');
 function positionToolbar(){
  if(touchReading.matches)reading.prepend(toolbar);
  else root.prepend(toolbar);
 }
 positionToolbar();
 touchReading.addEventListener('change',positionToolbar);
 const heldDuringOpening=new Set();
 function unlockOpening(){if(opening&&fadeReady&&cameraReady){opening=false;reading.removeAttribute('aria-busy');}}
 function cancelOpening(){openingAnimation?.cancel();openingAnimation=null;opening=false;reading.removeAttribute('aria-busy');}
 const navigationKeys=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D','PageUp','PageDown','Home','End',' ']);
 addEventListener('keydown',event=>{
  if(!navigationKeys.has(event.key))return;
  if(opening||heldDuringOpening.has(event.key)){event.preventDefault();event.stopImmediatePropagation();heldDuringOpening.add(event.key);}
 },true);
 addEventListener('keyup',event=>heldDuringOpening.delete(event.key),true);
 addEventListener('blur',()=>heldDuringOpening.clear());
 for(const event of ['wheel','touchmove'])root.addEventListener(event,e=>{if(opening && !(event==='touchmove' && touchReading.matches)){e.preventDefault();e.stopImmediatePropagation();}},{capture:true,passive:false});
 let index=-1,item=-1,mode='gallery',progress=0,active=0,orbAnchor={x:.72,y:.1},hasScrolled=false,closeTimer=null;
 root.querySelector('[data-exit]').onclick=()=>{leave()};back.onclick=()=>{if(touchReading.matches)cancelOpening();closePage();};
 for(const event of ['wheel','touchmove'])root.addEventListener(event,e=>{if(mode!=='gallery')e.stopPropagation();},{passive:true});
 const galleryPaths=[["/projects/3pm/", "/projects/berg-buds/", "/projects/local-llm/", "/projects/persona-vr/"], ["/case-studies/football-careers/", "/case-studies/true2nature/", "/case-studies/jungle-laz/"],services.map(s=>'/services/'+s.slug+'/')];
 let lastPreview=null, previousWebsiteTravel=false;
 function previewAt(stage,focusY){
  const rows=[];
  const website=stage?.hasAttribute('data-website-comparison');
  const selector=touchReading.matches && !website?'a.berg-preview,a.study-video,.jungle-garments a.study-image,a.jungle-doap-cover':'a.study-image,a.study-video';
  for(const link of stage?.querySelectorAll(selector)||[]){
   const rect=link.getBoundingClientRect();
   if(!rect.height || (!website && (rect.bottom<=0 || rect.top>=innerHeight)))continue;
   let row=rows.find(row=>Math.min(rect.bottom,row.bottom)>Math.max(rect.top,row.top)+2);
   if(!row){row={top:rect.top,bottom:rect.bottom,links:[]};rows.push(row);}
   row.links.push(link);
  }
  const distance=row=>Math.max(0,row.top-focusY,focusY-row.bottom);
  rows.sort((a,b)=>distance(a)-distance(b));
  const row=rows[0];
  let link=null;
  if(row){
   const span=Math.max(row.bottom-row.top,innerHeight*.28);
   const progress=.5+(focusY-(row.bottom+row.top)/2)/span;
   link=row.links[Math.min(row.links.length-1,Math.max(0,Math.floor(progress*row.links.length)))];
  }
  if(website && row && row.top>=innerHeight){
   const previous=stage.previousElementSibling;
   if(!previous?.hasAttribute('data-website-comparison'))link=null;
  }
  if(link!==lastPreview){
   lastPreview=link;
   dispatchEvent(new CustomEvent('mantrium:preview',{detail:link}));
  }
 }
 function updateReading(){
  if(root.hidden||mode!=='reading')return;
  if(reading.scrollTop>80)hasScrolled=true;else if(!touchReading.matches&&hasScrolled&&reading.scrollTop<=2){closePage();return;}
  progress=reading.scrollTop/Math.max(1,reading.scrollHeight-reading.clientHeight);
  const focusY=innerHeight*.56;
  let current=stages[0];active=0;
  for(const stage of stages){if(stage.getBoundingClientRect().top<focusY){current=stage;active=Number(stage.dataset.section)||0;}}
  chapters.forEach((section,i)=>section.classList.toggle('illuminated',section===current));
  const mobile=innerWidth<=650,left=innerWidth*(mobile?.17:.32),right=innerWidth*(mobile?.83:.68);
  let x=current.dataset.orbSide==='left'?left:right,y=focusY;
  let previewStage=current, websiteTravel=false;
  const next=stages[stages.indexOf(current)+1];
  if(next){const rect=current.getBoundingClientRect(),nextRect=next.getBoundingClientRect();const gapMid=(rect.bottom+nextRect.top)/2;
   const travel=Math.min(1,Math.max(0,(focusY-gapMid+70)/140)),ease=travel*travel*(3-2*travel);
   if(travel>0 && current.dataset.orbSide!==next.dataset.orbSide){
    if(current.hasAttribute('data-website-comparison') && next.hasAttribute('data-website-comparison')){
     websiteTravel=travel<1;
     previewStage=travel<.5?current:next;
    }else previewStage=null;
   }
   if(travel>0&&travel<1){const nextX=next.dataset.orbSide==='left'?left:right;x+=(nextX-x)*ease;y=gapMid;}
   else if(travel===1)x=next.dataset.orbSide==='left'?left:right;
  }
  if(websiteTravel!==previousWebsiteTravel){
   previousWebsiteTravel=websiteTravel;
   dispatchEvent(new CustomEvent('mantrium:website-travel',{detail:websiteTravel}));
  }
  previewAt(previewStage,focusY);
  orbAnchor={x:x/innerWidth*2-1,y:1-y/innerHeight*2};
  progressBar.style.transform=`scaleY(${progress})`;
 }

 let bottomIntent=0,touchY=null,topIntent=0;
 const atTop=()=>touchReading.matches && mode==='reading' && !opening && reading.scrollTop<=1;
 function pullTop(distance){
  topIntent=atTop() && distance>0 ? topIntent+distance : 0;
  if(topIntent>=40){topIntent=0;closePage();}
 }
 reading.addEventListener('wheel',e=>pullTop(-e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?reading.clientHeight:1)),{passive:true});
 const atBottom=()=>mode==='reading'&&reading.scrollHeight>reading.clientHeight&&reading.scrollTop+reading.clientHeight>=reading.scrollHeight-3;
 reading.addEventListener('wheel',event=>{if(!atBottom()||event.deltaY<=0){bottomIntent=0;return;}bottomIntent+=event.deltaY*(event.deltaMode===1?16:1);if(bottomIntent>60){bottomIntent=0;closePage();}},{passive:true});
 reading.addEventListener('touchstart',event=>{touchY=event.touches[0]?.clientY;bottomIntent=0;topIntent=0;},{passive:true});
 reading.addEventListener('touchmove',event=>{if(event.touches.length!==1){touchY=null;bottomIntent=topIntent=0;return;}const y=event.touches[0]?.clientY;if(y===undefined||touchY===null)return;const delta=touchY-y;touchY=y;pullTop(-delta);if(atBottom()&&delta>0){bottomIntent+=delta;if(bottomIntent>50){bottomIntent=0;closePage();}}else bottomIntent=0;},{passive:true});
 const arrowKeys=new Set();let arrowVelocity=0,arrowFrame=0,arrowLast=0,edgeHold=0,arrowTapUntil=0,arrowTapDirection=0;
 function stopArrowScroll(){arrowKeys.clear();arrowTapUntil=0;arrowVelocity=0;edgeHold=0;cancelAnimationFrame(arrowFrame);arrowFrame=0;}
 function glideArrows(now){
  if(root.hidden||mode!=='reading'){stopArrowScroll();return;}
  const dt=Math.min((now-arrowLast)/1000,.04);arrowLast=now;
  const direction=(arrowKeys.has('ArrowDown')?1:0)-(arrowKeys.has('ArrowUp')?1:0)||(now<arrowTapUntil?arrowTapDirection:0);
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const target=direction*460;
  arrowVelocity=reduced?target:arrowVelocity+(target-arrowVelocity)*(1-Math.exp(-dt*(direction?9:12)));
  reading.scrollTo({top:reading.scrollTop+arrowVelocity*dt,behavior:'instant'});
  if(direction>0&&atBottom()){edgeHold+=dt;if(edgeHold>.3){stopArrowScroll();closePage();return;}}else edgeHold=0;
  if(!direction&&Math.abs(arrowVelocity)<1){stopArrowScroll();return;}
  arrowFrame=requestAnimationFrame(glideArrows);
 }
 addEventListener('keydown',event=>{
  if(root.hidden||mode!=='reading'||!['ArrowUp','ArrowDown'].includes(event.key)||event.target.closest('input,textarea,select,video,[contenteditable],.crystal-viewer'))return;
  event.preventDefault();event.stopImmediatePropagation();const down=event.key==='ArrowDown';
  if(event.repeat&&!arrowKeys.has(event.key))return;
  if(!event.repeat&&((down&&atBottom())||(!down&&reading.scrollTop<=2))){stopArrowScroll();closePage();return;}
  arrowKeys.add(event.key);if(!event.repeat){arrowTapDirection=down?1:-1;arrowTapUntil=performance.now()+160;}
  if(!arrowFrame){arrowLast=performance.now();arrowFrame=requestAnimationFrame(glideArrows);}
 },true);
 addEventListener('keyup',event=>{if(arrowKeys.delete(event.key)){event.preventDefault();event.stopImmediatePropagation();}},true);
 addEventListener('blur',stopArrowScroll);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopArrowScroll();});
 reading.addEventListener('wheel',stopArrowScroll,{passive:true});reading.addEventListener('touchstart',stopArrowScroll,{passive:true});
 // Transparent portions of the full-screen reader must not swallow site controls.
 addEventListener('wheel',event=>{
  if(root.hidden||mode!=='reading'||reading.contains(event.target)||event.target.closest('header,.temple-toolbar,button,a,input,textarea'))return;
  event.preventDefault();if(opening)return;
  stopArrowScroll();const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?reading.clientHeight:1);
  if((delta<0&&reading.scrollTop<=2)||(delta>0&&atBottom())){closePage();return;}
  reading.scrollBy({top:delta,behavior:'instant'});
 },{passive:false});
 reading.addEventListener('scroll',updateReading,{passive:true});addEventListener('resize',updateReading);

 function fadeExit(){const heading=root.querySelector('.gallery-heading');if(root.hidden||gallery.hidden)return;const bounds=heading.getBoundingClientRect(),copy=heading.cloneNode(true);copy.setAttribute('aria-hidden','true');Object.assign(copy.style,{position:'fixed',left:bounds.left+'px',top:bounds.top+'px',width:bounds.width+'px',maxWidth:'none',right:'auto',margin:'0',zIndex:'30',pointerEvents:'none'});document.body.append(copy);const animation=copy.animate([{opacity:getComputedStyle(heading).opacity},{opacity:0}],{duration:matchMedia('(prefers-reduced-motion:reduce)').matches?160:750,easing:'ease-out',fill:'forwards'});animation.onfinish=()=>copy.remove();}
 function hide(){if(root.hidden&&!opening&&!arrowFrame)return;dispatchEvent(new Event('mantrium:reading-close'));cancelOpening();stopArrowScroll();root.hidden=true;document.body.classList.remove('temple-ui','temple-reading-open','temple-gallery')}
 function showGallery(){mode='gallery';item=-1;reading.hidden=true;reading.classList.remove('closing');gallery.hidden=false;back.hidden=true;document.body.classList.remove('temple-reading-open');progressTrack.hidden=true;
  if(index===3){root.querySelector('.gallery-heading .eyebrow').textContent='TEMPLE OF ORIGIN';root.querySelector('.gallery-heading h2').textContent='Everything begins with intention.';root.querySelector('.gallery-heading p').textContent='Approach the pedestal to explore.';labels.innerHTML='<button class="pedestal-choice resume-reading">Approach the pedestal</button>';labels.querySelector('button').onclick=()=>select(0);galleryButtons=[...labels.querySelectorAll('.pedestal-choice')];}
 }
 let afterReaderClose=null;
 addEventListener('mantrium:menu-request',event=>{
  if(!touchReading.matches || root.hidden || mode==='gallery')return;
  event.preventDefault();
  afterReaderClose=event.detail;
  if(mode==='reading'){cancelOpening();closePage();}
 });
 function closePage(){if(mode!=='reading'||opening)return;dispatchEvent(new Event('mantrium:reading-close'));stopArrowScroll();mode='returning';hasScrolled=false;reading.classList.add('closing');onRoom();clearTimeout(closeTimer);closeTimer=setTimeout(()=>{closeTimer=null;showGallery();const done=afterReaderClose;afterReaderClose=null;done?.()},matchMedia('(prefers-reduced-motion:reduce)').matches?0:500);}

 const motifs=[['Imagine','Shape','Create'],['Question','Explore','Understand'],['Vision','Craft','Systems','Intelligence'],['Intention','Perspective','Practice','Connection']];
 const principles=[['A world worth entering.','Technology with a human purpose.','Make room for possibility.'],['Every decision tells a story.','Clarity is a form of care.','Understanding changes everything.'],['See clearly. Think deeply.','Make ideas tangible.','Build for what comes next.','Let people lead.'],['Begin with a worthwhile question.','Ancient wisdom. Future systems.','The detail is part of the idea.','Meaning grows through connection.']];
 function ornament(i){return `<div class="chapter-art" aria-hidden="true"><div class="art-orbit"><i></i><i></i><i></i><span>${String(i+1).padStart(2,'0')}</span></div><span>${index===2?services[item].topics[i]:motifs[index][i % motifs[index].length]}</span></div>`;}
 function comparisonPlaceholders(){
  const titles=['Brand identity','Website','Dashboard','Additional comparison 04','Additional comparison 05','Google speed tests'];
  return titles.map((title,i)=>{const side=i%2?'right':'left';return `<section class="chapter comparison-chapter copy-${side}" data-orb-side="${side==='left'?'right':'left'}"><div class="chapter-copy"><div class="chapter-meta"><span class="section-number">${String(i+4).padStart(2,'0')}</span><span>${i===5?'PERFORMANCE':'BEFORE & AFTER'}</span></div><h2>${title}</h2><div class="comparison-pair">${['Before','After'].map(label=>`<figure class="comparison-placeholder"><figcaption>${label}</figcaption><div class="comparison-empty" role="img" aria-label="${label} ${title.toLowerCase()} placeholder"><span aria-hidden="true">+</span><small>${i===5?'Speed-test result pending':'Screenshot pending'}</small></div></figure>`).join('')}</div>${i===5?'<p class="comparison-caption">Google speed-test screenshots and verified scores will appear here.</p>':''}</div></section>`;}).join('');
 }
 function openPage(which=-1){
  lastPreview=null;
  cancelOpening();stopArrowScroll();opening=true;fadeReady=false;cameraReady=false;reading.setAttribute('aria-busy','true');dispatchEvent(new Event('mantrium:reading-open'));
 clearTimeout(closeTimer);closeTimer=null;hasScrolled=false;reading.classList.remove('closing');onOpen();item=which;mode='reading';root.dataset.temple=['creation','knowledge','service','origin'][index];
  const data=index<3?[projects,studies,services][index][which]:direct[index];
  content.innerHTML=`<div class="reading-hero" data-orb-side="right"><div class="hero-copy"><span class="eyebrow">${data.type}</span><h1>${data.name}</h1><p class="reading-deck">${data.intro}</p><span class="scroll-cue">SCROLL TO DISCOVER <svg class="ui-arrow" width="1em" height="1em" aria-hidden="true" focusable="false"><use href="public/ui-arrows.svg#down"></use></svg></span></div><div class="hero-seal" aria-hidden="true"><span>${['CREATE','DISCOVER','CONNECT','BECOME'][index]}</span><i>0${index+1}</i></div></div>`+
   data.sections.map(([title,text],i)=>{const side=i%2===0?'right':'left',kind=['statement','split','framed','manifesto'][(i+index)%4];return `<section class="chapter chapter-${kind} copy-${side}" data-section="${i}" data-orb-side="${side==='right'?'left':'right'}">${ornament(i)}<div class="chapter-copy"><div class="chapter-meta"><span class="section-number">${String(i+1).padStart(2,'0')}</span><span>${index===2?services[item].topics[i]:index===0&&which===1?['Game Design','Web3 Tech','The Future'][i]:index===0&&which===3?['3D Scanning','Minting','Life Cubes','EEG Gameplay','World Building'][i]:motifs[index][i % motifs[index].length]}</span></div><h2>${title.replace(/^\d+ · /,'')}</h2>${Array.isArray(text)?`<ol>${text.map(step=>`<li>${step}</li>`).join('')}</ol>`:`<p>${text}</p>`}${(index===0&&which===3)||index===2||(index===0&&which===1&&i<2)||!principles[index][i]?'':'<div class="chapter-note">'+principles[index][i]+'</div>'}</div></section>`;}).join('')+
   (index===0&&which===0?threePMStory():index===1?(which===1?true2natureStudy():which===0?comparisonPlaceholders():which===2?jungleLazStudy():''):'')+
   (index===3 ? `<section class="chapter chapter-split copy-right" data-orb-side="left"><div class="chapter-copy">
     <h2>Our Ethos</h2>
     <p>People gravitate towards what they resonate with. <strong>Resonance is the pull</strong>.</p>
     <p>For a brand to become more than a pitch to its target customer, <strong>the customer must feel resonance with the experience the brand presents</strong>.</p>
     <p>Resonance can take many forms. An experience can invite <strong>reminiscence</strong>, stir <strong>wanderlust</strong>, evoke <strong>melancholy</strong> or spark a moment of <strong>soul-searching</strong>.</p>
     <p><strong>Memorable experience = Memorable brand.</strong></p>
     <p>At <strong>Mantrium</strong>, we create <strong>bespoke, premium digital experiences</strong> that people remember.</p>
   </div></section><section class="chapter chapter-split copy-left" data-orb-side="right"><div class="chapter-copy">
     <h2>Who leads the work?</h2>
     <p>When a team gives AI the senior role, polished work can hide gaps. A checkout can look finished even when a failed payment leaves the customer stranded. The same oversight in the back end can leave a security vulnerability.</p>
     <p>At Mantrium, our two founders are the senior practitioners leading the work. Laszlo directs the AI on the experience and reviews what people see, feel and do. Narayana directs it on the engineering and reviews how the system handles failure, protects data and performs under load. Together they set the brief, challenge assumptions and close gaps before release. They take responsibility for delivering work that is complete, dependable and robust.</p>
     <h3>Laszlo van Leeuwen</h3>
     <p>Laszlo leads narrative, creative direction, experience design and front-end development. He shapes the story an audience enters and the interactions that carry it forward. His experience includes projects for the Musk family, Fabric Ventures and Red Bull.</p>
     <h3>Narayana</h3>
     <p>Narayana leads back-end development, DevOps, infrastructure and cybersecurity. He builds custom large language models and designs the systems that keep an experience secure and responsive as its audience grows.</p>
   </div></section>` : '')+
   '<div class="reading-end" data-orb-side="right"><div><span class="eyebrow">CARRY THE IDEA WITH YOU</span><h2>Every return is<br><em>a new beginning.</em></h2><button data-finish>Return to the Mantrium <span class="cta-arrow" aria-hidden="true"></span></button></div></div>';
  if(index===0 && which===1){
    const base='/themantrium/public/berg-story/';
    const hero=content.querySelector('.hero-copy'),logo=new Image();logo.className='berg-project-logo';logo.src=base+'emblem.svg';logo.alt='Berg Bud emblem';hero.prepend(logo);
    const chapters=content.querySelectorAll('.chapter-copy');
    for(const [i,file,caption] of [[0,'course-v2/berg-run-course-poster.jpg',''],[1,'berg-wallet-activity.jpg','']]){
      const figure=document.createElement('figure'),image=new Image(),label=document.createElement('figcaption');figure.className='berg-project-figure';image.src=base+file;image.alt=caption || (i===0?'Berg Run gameplay':'Berg Wallet balance and recent transactions');figure.append(image);if(caption){label.textContent=caption;figure.append(label);}else{image.style.objectPosition='center top';}chapters[i].append(figure);
    }
  }
  if(index===0 && which===1){
    const folder='/themantrium/public/berg-story/';
    for(const img of content.querySelectorAll('.berg-project-logo,.berg-project-figure img')){
      const film=img.src.endsWith('/berg-run-course-poster.jpg'),link=document.createElement('a');link.className='berg-preview '+(film?'study-video':'study-image');link.href=film?folder+'course-v2/berg-run-course-loop.mp4':img.src;if(img.src.endsWith('/berg-wallet-activity.jpg'))link.dataset.orbPan='';else link.dataset.orbFit='contain';link.setAttribute('aria-label',film?'Berg Run gameplay loop':img.alt);img.replaceWith(link);link.append(img);
      if(film){const video=document.createElement('video');video.defaultMuted=video.muted=true;video.autoplay=true;video.playsInline=true;video.loop=true;video.poster=img.src;video.src=link.href;video.setAttribute('aria-label',link.getAttribute('aria-label'));link.append(video);img.hidden=true;}
    }
  }
  if(index===0 && which===1){
 const link=content.querySelector('.berg-preview:has(.berg-project-logo)'),logo=link.querySelector('img'),frame=document.createElement('div');frame.style.cssText='position:relative;width:fit-content';link.replaceWith(frame);frame.append(logo,link);link.classList.add('emblem-preview-target');link.append(logo.cloneNode());}
    if(index===0 && which===3){
      const chapters=content.querySelectorAll('.chapter-copy');
      const base='/themantrium/public/persona-story/';
      const media=[
        [0,'statue-scan-cutout.gif','Scanning the statue in Persona VR.'],
        [0,'scan.jpg','The scanned sculpture in the Persona VR Scanner app.'],
        [2,'cube.jpg','Life Cube showing a river landscape, free roaming animals, and its connections.'],
        [3,'focus.jpg','GASMAS concept art pairing EEG input with a VR headset.']
      ];
      for(const [chapter,file,caption] of media){
        const figure=document.createElement('figure'), image=new Image(), label=document.createElement('figcaption');
        figure.className='berg-project-figure';
        image.src=base+file; image.alt=caption; label.textContent=caption;
        if(file==='statue-scan-cutout.gif'){
          figure.style.cssText='flex:0 1 208px;min-width:0;max-width:100%;margin:0;padding:0;background:transparent;';
          image.style.cssText='display:block;position:static;width:208px;max-width:100%;height:auto;margin:0;background:transparent;border-radius:0;';
          image.style.setProperty('aspect-ratio','auto','important');
          image.style.setProperty('height','auto','important');
          const steps=chapters[chapter].querySelector('ol');
          const row=document.createElement('div');
          row.style.cssText='display:flex;flex-wrap:wrap;align-items:flex-start;gap:20px 24px;';
          steps.style.cssText='flex:1 1 220px;min-width:0;box-sizing:border-box;margin:0;padding-inline-start:1.5em;line-height:1.85;';
          steps.before(row);
          figure.append(image);
          row.append(steps,figure);
          continue;
        }else{
          const link=document.createElement('a');
          link.className='study-image berg-preview';link.dataset.orbFit='contain';link.href=base+file;
          figure.style.cssText='box-sizing:border-box;width:100%;min-width:0;max-width:100%;margin:24px 0;padding:0;';
          link.style.cssText='display:block;width:100%;height:auto;aspect-ratio:auto;';
          image.style.cssText='display:block;width:100%;height:auto;max-height:none;object-fit:contain;position:static;';
          image.style.setProperty('aspect-ratio','auto','important');
          image.style.setProperty('height','auto','important');
          link.append(image);figure.append(link,label);
          if (file === 'cube.jpg') attachLoopingPreview(link, image, '/themantrium/public/persona-story/life-cube-glide.512073eaa8ad.mp4', '/themantrium/public/persona-story/life-cube-glide.a4ba3bf0fd96.jpg', 862, 674);
        }
        chapters[chapter].append(figure);
      }
      const marketMedia = [
        ['market-discover.jpg', 'Discover VR-ready objects on Persona Market'],
        ['persian-garden.png', 'Persian Garden Life Cube listing on Persona Market']
      ];
      function mediaFrame() {
        const figure = document.createElement('figure');
        figure.className = 'berg-project-figure';
        figure.style.cssText = 'width:100%;max-width:100%;min-width:0;box-sizing:border-box;margin:24px 0;padding:0;background:transparent;';
        return figure;
      }
      function fullWidth(element) {
        element.style.cssText = 'display:block;position:static;width:100%;max-width:100%;max-height:none;object-fit:contain;background:transparent;';
        element.style.setProperty('height', 'auto', 'important');
        element.style.setProperty('aspect-ratio', 'auto', 'important');
      }
      for (const [file, alt] of marketMedia) {
        const frame = mediaFrame();
        const image = new Image();
        image.src = base + file;
        image.alt = alt;
        image.loading = 'lazy';
        fullWidth(image);
        if (file === 'market-discover.jpg') {
          const link = document.createElement('a');
          link.className = 'study-image berg-preview';
          link.dataset.orbFit = 'contain';
          link.href = image.src;
          fullWidth(link);
          link.append(image);
          frame.append(link);
          attachLoopingPreview(link, image, '/themantrium/public/persona-story/discover-hover-loop.7c15cb617def.mp4', '/themantrium/public/persona-story/discover-hover-poster.858fab17d61f.jpg', 1440, 1290);
        } else {
          image.style.borderRadius = '0';
          frame.append(image);
        }
        chapters[1].append(frame);
      }
      const filmFrame = mediaFrame();
      const film = document.createElement('a');
      film.className = 'study-video berg-preview';
      film.href = base + 'life-cube-worlds.mp4';
      film.setAttribute('aria-label', 'Explore a world built from interconnected Life Cubes');
      fullWidth(film);
      const poster = new Image();
      poster.src = base + 'life-cube-worlds.jpg';
      poster.alt = 'Preview of interconnected Life Cube worlds';
      poster.hidden = true;
      poster.style.display = 'none';
      const video = document.createElement('video');
      video.defaultMuted = video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.poster = poster.src;
      video.src = film.href;
      fullWidth(video);
      film.append(poster, video);
      filmFrame.append(film);
      chapters[4].append(filmFrame);
      const visibility = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      }, {root: reading});
      visibility.observe(video);
      addEventListener('mantrium:reading-close', () => {
        visibility.disconnect();
        video.pause();
      }, {once:true});
    }
 stages=[...content.querySelectorAll('[data-orb-side]')];chapters=[...content.querySelectorAll('section')];
  const finish=content.querySelector('[data-finish]');
  if(index===2){
   const end=finish.closest('.reading-end');
   end.querySelector('.eyebrow').textContent='WORK WITH MANTRIUM';
   end.querySelector('h2').textContent=data.invitation;
   if (data.minimumBudget) {
     const budget = document.createElement('p');
     budget.className = 'service-budget';
     budget.textContent = data.minimumBudget;
     finish.before(budget);
   }
   if (data.packages) {
     const table = document.createElement('table');
     table.className = 'hosting-prices';
     table.innerHTML = '<caption>Managed VPS packages billed monthly on a 12-month contract.</caption><thead><tr><th scope="col">Package</th><th scope="col">USD</th><th scope="col">EUR</th><th scope="col">GBP</th></tr></thead>';
     const body = table.createTBody();
     for (const [name, usd, eur, gbp] of data.packages) {
       const row = body.insertRow();
       const label = document.createElement('th');
       label.scope = 'row';
       label.textContent = name;
       row.append(label);
       for (const value of ['$' + usd, '€' + eur, '£' + gbp]) row.insertCell().textContent = value;
     }
     finish.before(table);
   }
   finish.firstChild.textContent=data.action+' ';
   finish.onclick=()=>{location.href='mailto:ascend@mantrium.io?subject='+encodeURIComponent(data.name+' enquiry');};
  }else finish.onclick=()=>leave();reading.hidden=false;gallery.hidden=true;back.hidden=!touchReading.matches && index===3;back.innerHTML='<svg class="ui-arrow" width="1em" height="1em" aria-hidden="true" focusable="false"><use href="public/ui-arrows.svg#left"></use></svg> '+((touchReading.matches||index===2)?'return to temple':index===0?'All projects':'All studies');progressTrack.hidden=false;document.body.classList.add('temple-reading-open');reading.scrollTo({top:0,left:0,behavior:'instant'});progress=0;active=0;orbAnchor={x:.54,y:-.12};reading.focus({preventScroll:true});openingAnimation=content.querySelector('.hero-copy').animate([{opacity:0},{opacity:1}],{duration:matchMedia('(prefers-reduced-motion:reduce)').matches?0:900,easing:'ease',fill:'none'});openingAnimation.onfinish=()=>{fadeReady=true;unlockOpening();};requestAnimationFrame(()=>{updateReading();updateGlassLettering();});
 }

 function updateGlassLettering(){
  const em=content.querySelector('.reading-end em');if(!em)return;
  const style=getComputedStyle(em),size=parseFloat(style.fontSize),width=em.getBoundingClientRect().width,height=em.getBoundingClientRect().height;
  if(!width||!height)return;
  const text=em.textContent.replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><text x="1" y="${size*.96}" font-family="Georgia,serif" font-style="italic" font-size="${size}" fill="white">${text}</text></svg>`;
  em.style.setProperty('--letter-mask',`url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
 }
 addEventListener('resize',updateGlassLettering);const letteringSize=new ResizeObserver(updateGlassLettering);const letteringChanges=new MutationObserver(()=>{letteringSize.disconnect();const letters=content.querySelector('.reading-end em');if(letters)letteringSize.observe(letters);});letteringChanges.observe(content,{childList:true});document.fonts.ready.then(updateGlassLettering);
 function initialize(i){index=i;root.style.setProperty('--temple-accent',['#e1c48c','#b0c6ef','#a7e1d3','#d6bde9'][i]);root.querySelector('.temple-caption').textContent='TEMPLE OF '+['CREATION','KNOWLEDGE','SERVICE','ORIGIN'][i];if(i<3){root.querySelector('.gallery-heading p').innerHTML='Move towards a pedestal<span class="tile-hint">, or choose its tile</span>.';const list=[projects,studies,services][i];labels.innerHTML=list.map((p,j)=>`<a class="pedestal-choice" data-pedestal="${j}" href="${galleryPaths[i][j]}"><small>0${j+1} · ${['PROJECT','CASE STUDY','SERVICE'][i]}</small>${i===0?'<strong style="container-type:inline-size;white-space:nowrap"><b style="font-size:13.75cqi;font-weight:inherit">'+(j===2?'Sovereign AI OS':p.name)+'</b></strong>':'<strong>'+p.name+'</strong>'}<span>${p.explore || 'Explore'}</span></a>`).join('');labels.querySelectorAll('a[data-pedestal]').forEach(link=>link.onclick=event=>{
 if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.button!==0)return;
 event.preventDefault();select(Number(link.dataset.pedestal));
});root.querySelector('.gallery-heading .eyebrow').textContent=['THE TEMPLE OF CREATION','THE TEMPLE OF KNOWLEDGE','THE TEMPLE OF SERVICE'][i];root.querySelector('.gallery-heading h2').innerHTML=['Possibility,<br>given form.','Behind the finished form.','How can we help?'][i];showGallery()}else showGallery();}
 return {setProjectProximity(i,lit){if((index===0||index===2)&&mode==='gallery')galleryButtons[i]?.classList.toggle('orb-near',lit);},get hoveredPedestal(){if(root.hidden||mode!=='gallery')return -1;const tile=labels.querySelector('.pedestal-choice:hover,.pedestal-choice:focus-visible');return tile?Number(tile.dataset.pedestal||0):-1;},setInputReady(ready){cameraReady=ready;unlockOpening();},get orbAnchor(){return orbAnchor},get mode(){return mode},get progress(){return progress},get activeSection(){return active},get item(){return item},openPage,hide,fadeExit,reset(){afterReaderClose=null;clearTimeout(closeTimer);closeTimer=null;index=-1;hasScrolled=false;hide()},update(i,ready,exitPosition){if(!ready){hide();return}if(index!==i){initialize(i);galleryButtons=[...labels.querySelectorAll('.pedestal-choice')];}const wasHidden=root.hidden;if(wasHidden){root.hidden=false;document.body.classList.add('temple-ui');updateReading();const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;root.querySelectorAll('.gallery-heading>.eyebrow,.gallery-heading>h2,.gallery-heading>p').forEach((element,i)=>element.animate([{opacity:0},{opacity:1}],{duration:reduce?160:1000,delay:reduce?0:i*100,easing:'ease-out',fill:'backwards'}));}document.body.classList.toggle('temple-reading-open',mode==='reading'||mode==='returning');document.body.classList.toggle('temple-gallery',mode==='gallery');exit.hidden=mode!=='gallery'||(!touchReading.matches&&(!exitPosition||exitPosition.z>1||exitPosition.x<40||exitPosition.x>innerWidth-12||exitPosition.y<80||exitPosition.y>innerHeight-30));if(exitPosition&&!touchReading.matches){exit.classList.toggle('exit-label-left',innerWidth<=650&&exitPosition.x>innerWidth-165);exit.style.left=exitPosition.x+'px';exit.style.setProperty('--exit-x',exitPosition.x+'px');const labelY=innerWidth<=650&&innerHeight<=650?innerHeight*.38:exitPosition.y;exit.style.top=labelY+'px';const lineDy=exitPosition.y-labelY;exit.style.setProperty('--exit-line-length',Math.hypot(16,lineDy)+'px');exit.style.setProperty('--exit-line-angle',Math.atan2(lineDy,16)+'rad');}if(mode==='gallery'&&!touchReading.matches)galleryButtons.forEach((b,j)=>{b.style.left=(innerWidth/2+(j-(galleryButtons.length-1)/2)*Math.min(210,(innerWidth-24)/galleryButtons.length))+'px';b.style.top=(innerWidth<=650?Math.min(innerHeight*.65,innerHeight-285):(innerHeight<520?innerHeight-145:innerHeight*.79))+'px'})}};
}

