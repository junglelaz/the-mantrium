// Shared by the editor and the native interior reader.
const make = (doc, tag, cls, text) => {
  const el = doc.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
};
const clean = value => value.replace(/\s+/g, ' ').trim();
export function tileTitle(el) {
  const head=el.querySelector('h1,h2,h3,strong,figcaption')||el;
  const copy=head.cloneNode(true);
  for(const br of copy.querySelectorAll('br'))br.replaceWith(' ');
  return clean(copy.textContent).slice(0,120)||'Media tile';
}
function hash(value) {
  let n = 2166136261;
  for (const char of value) n = Math.imul(n ^ char.charCodeAt(0), 16777619);
  return (n >>> 0).toString(36);
}
export function safeUrl(value) {
  if (typeof value !== 'string' || !value.trim() || /[\\\u0000-\u001f]/.test(value)) return false;
  try { return ['http:', 'https:'].includes(new URL(value, 'https://www.mantrium.io/themantrium/').protocol); }
  catch { return false; }
}
const roomNames = ['creation','knowledge','service','origin'];
export const layoutKey = (room, item) => roomNames[room] + (item === null ? '-gallery' : '-' + (room === 3 ? 0 : item));
function describeFields(root) {
  const fields = new Map(), counts = new Map();
  function add(node, attr, label, kind, value) {
    const base = hash([node.parentElement?.tagName,node.nodeType === 1 ? node.tagName : '#',attr,clean(value)].join('|'));
    const count = counts.get(base) || 0;
    counts.set(base,count+1);
    fields.set(base+'-'+count,{node,attr,label,kind,value});
  }
  const visit = node => {
    if (node.nodeType === 3) {
      if (!node.textContent.trim()) return;
      const p=node.parentElement;
      const tag=p.closest('h1,h2,h3,h4,figcaption,p,th,td,caption,small,button,.chapter-meta,.eyebrow,.chapter-note,.gallery-heading') || p;
      const names={H1:'Title',H2:'Heading',H3:'Subheading',H4:'Subheading',P:'Paragraph',FIGCAPTION:'Caption',TH:'Table label',TD:'Table value',BUTTON:'Button label'};
      add(node,'text',names[tag.tagName] || (tag.classList.contains('chapter-note')?'Callout':'Text'),'text',node.textContent);
      return;
    }
    if (node.nodeType !== 1 || node.matches('svg,script,style,[aria-hidden="true"],.chapter-art,.hero-seal,.scroll-cue,.section-number,.study-image-action')) return;
    const attrs = node.matches('img') ? [['src','Image','image'],['alt','Image description','text']] :
      node.matches('video') ? [['src','Video','video'],['poster','Poster image','image']] :
      node.matches('source') ? [['src','Media file','media']] : [];
    if (node.matches('a[href]')) attrs.push(['href',node.matches('.study-image,.study-video,.berg-preview')?'Full-size media':'Link destination',node.matches('.study-video')?'video':node.matches('.study-image')?'image':'url']);
    if (node.hasAttribute('aria-label')) attrs.push(['aria-label','Accessible label','text']);
    for (const [attr,label,kind] of attrs) {
      if (node.hasAttribute(attr) || ['alt','poster'].includes(attr)) add(node,attr,label,kind,node.getAttribute(attr)||'');
    }
    node.childNodes.forEach(visit);
  };
  visit(root);
  return fields;
}
export function inspect(root, gallery=false) {
  const blocks = gallery ? [root.querySelector('.gallery-heading'),...root.querySelector('.pedestal-labels').children] : [...root.children];
  const counts = new Map();
  return blocks.filter(Boolean).map(el=>{
    const head = el.querySelector('h1,h2,h3,strong') || el.querySelector('figcaption') || el;
    const title = clean(head.textContent).slice(0,120) || 'Media tile';
    const kind = gallery ? (el.matches('.gallery-heading')?'intro':'choice') :
      el.matches('.reading-hero')?'intro':el.matches('.reading-end')?'closing':'tile';
    const base = kind==='intro'||kind==='closing'?kind:kind+'-'+hash(title);
    const count = counts.get(base)||0; counts.set(base,count+1);
    return {id:base+(count?'-'+count:''),el,kind,title:tileTitle(el),fields:describeFields(el)};
  });
}
function media(doc, block) {
  const fig=make(doc,'figure','berg-project-figure'), film=block.type==='video';
  if (!safeUrl(block.url)) return fig;
  const a=make(doc,'a','berg-preview '+(film?'study-video':'study-image'));
  a.href=block.url;
  a.setAttribute('aria-label',block.alt||block.caption||(film?'View video':'View image'));
  if(block.type==='screenshot') a.setAttribute('data-orb-pan',''); else a.dataset.orbFit='contain';
  const thumbnail = safeUrl(block.poster)?block.poster:(film?'':block.url);
  if(thumbnail){
    const img=make(doc,'img'); img.src=thumbnail; img.alt=block.alt||''; img.loading='lazy';
    img.style.cssText='display:block;width:100%;height:auto;object-fit:contain'; a.append(img);
  }
  if(film){
    const v=make(doc,'video'); v.src=block.url; v.controls=true; v.playsInline=true; v.preload='metadata';
    if(thumbnail) v.poster=thumbnail;
    v.style.cssText='display:block;width:100%;height:auto'; if(a.firstChild)a.firstChild.hidden=true; a.append(v);
  }
  a.style.cssText='display:block;width:100%;max-width:100%'; fig.append(a);
  if(block.caption) fig.append(make(doc,'figcaption','',block.caption));
  return fig;
}
function appendBlock(parent, block) {
  const d=parent.ownerDocument;
  if(block.type==='text') parent.append(make(d,'p','',block.body));
  else if(block.type==='heading') parent.append(make(d,'h3','',block.body));
  else if(block.type==='callout') parent.append(make(d,'div','chapter-note',block.body));
  else if(block.type==='comparison') {
    const pair=make(d,'div','comparison-pair');
    for(const [url,label] of [[block.url,block.caption||'Before'],[block.second,block.after||'After']]){
      const f=media(d,{type:'screenshot',url,caption:label,alt:label});f.className='comparison-placeholder';pair.append(f);
    }
    parent.append(pair);
  } else parent.append(media(d,block));
}
function setSide(el,side) {
  if(!['left','right','full'].includes(side))return;
  el.classList.remove('copy-left','copy-right');
  el.classList.add('copy-'+(side==='left'?'left':'right'));
  el.dataset.orbSide=side==='left'?'right':'left';
  const copy=el.querySelector('.chapter-copy');
  if(side==='full' && copy) { el.style.display='block';copy.style.width='100%';copy.style.maxWidth='none'; }
}
function createTile(doc,edit,gallery) {
  if(gallery){
    const a=make(doc,'a','pedestal-choice');a.dataset.studioAdded='true';
    if(safeUrl(edit.link))a.href=edit.link;
    a.append(make(doc,'small','',edit.label),make(doc,'strong','',edit.title),make(doc,'span','',edit.body));
    return a;
  }
  const section=make(doc,'section','chapter chapter-split'),copy=make(doc,'div','chapter-copy');
  if(edit.label){const meta=make(doc,'div','chapter-meta');meta.append(make(doc,'span','',edit.label));copy.append(meta);}
  if(edit.title)copy.append(make(doc,'h2','',edit.title));
  if(edit.body)copy.append(make(doc,'p','',edit.body));
  section.append(copy);setSide(section,edit.side||'right');return section;
}
export function apply(root, plan, gallery=false) {
  const native=inspect(root,gallery);
  if(!plan) return native;
  const all=new Map(native.map(b=>[b.id,b])),removed=new Set(plan.removed||[]);
  for(const b of native) if(removed.has(b.id)&&!['intro','closing'].includes(b.kind)){b.el.remove();all.delete(b.id);}
  for(const [id,edit] of Object.entries(plan.edits||{})){
    let b=all.get(id);
    if(!b && /^new-[a-z0-9-]+$/.test(id) && !removed.has(id)){
      const el=createTile(root.ownerDocument,edit,gallery);
      b={id,el,kind:gallery?'choice':'tile',title:edit.title||'New tile',fields:new Map()};
      const end=gallery?null:root.querySelector('.reading-end');
      (gallery?root.querySelector('.pedestal-labels'):root).insertBefore(el,end);
      all.set(id,b);
    }
    if(!b)continue;
    for(const [key,value] of Object.entries(edit.fields||{})){
      const f=b.fields.get(key);
      if(!f || (f.kind!=='text' && value && !safeUrl(value)))continue;
      if(f.attr==='text'){
        f.node.textContent=value;
        if(f.node.parentElement.matches('.chapter-meta span:last-child')){
          const ornament=b.el.querySelector('.chapter-art > span');if(ornament)ornament.textContent=value;
        }
      }
      else if(value)f.node.setAttribute(f.attr,value);else f.node.removeAttribute(f.attr);
    }
    if(!gallery){
      if(b.kind==='tile')setSide(b.el,edit.side);
      for(const block of edit.blocks||[])appendBlock(b.el.querySelector('.chapter-copy,.hero-copy')||b.el.firstElementChild||b.el,block);
      for(const key of edit.omit||[]){
        const f=b.fields.get(key); if(!f)continue;
        const node=f.node.nodeType===1?f.node:f.node.parentElement;
        const removable=node.closest('figure,.chapter-note,p,h3,h4,figcaption,li');
        if(removable && b.el.contains(removable) && removable!==b.el)removable.remove();
      }
    }
  }
  if(plan.order?.length){
    const items=Array.from(all.values()).filter(b=>!['intro','closing'].includes(b.kind));
    // Unrecognized native tiles keep their slots when a later site release adds a tile.
    const known=new Set(plan.order);
    const ordered=plan.order.map(id=>all.get(id)).filter(b=>b&&items.includes(b));
    const sequence=items.map(b=>known.has(b.id)?ordered.shift():b);
    const parent=gallery?root.querySelector('.pedestal-labels'):root;
    const end=gallery?null:root.querySelector('.reading-end');
    sequence.forEach(b=>parent.insertBefore(b.el,end));
  }
  return [...all.values()];
}
export function finishClosing(root,edit){
  const el=root.querySelector('.reading-end'); if(!el)return;
  for(const [key,f] of describeFields(el)){
    const v=edit.fields?.[key];
    if(v===undefined)continue;
    if(f.attr==='text'){
      f.node.textContent=v;
      const glass=f.node.parentElement.closest('.closing-cta-glass');
      if(glass){
        const text=glass.textContent;
        const paint=()=>{
          const rect=glass.getBoundingClientRect(),style=getComputedStyle(glass);
          if(!rect.width||!rect.height)return;
          const svg=glass.ownerDocument.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('viewBox',[-6,-6,rect.width+12,rect.height+12].join(' '));
          const label=svg.ownerDocument.createElementNS(svg.namespaceURI,'text');
          label.setAttribute('font-family',style.fontFamily);label.setAttribute('font-style',style.fontStyle);label.setAttribute('font-weight',style.fontWeight);label.setAttribute('font-size',style.fontSize);
          label.setAttribute('y',String((glass.lastElementChild?.getBoundingClientRect().top??rect.bottom)-rect.top));label.setAttribute('fill','white');label.textContent=text;svg.append(label);
          glass.style.setProperty('--letter-mask','url("data:image/svg+xml,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))+'")','important');
        };
        paint();glass.ownerDocument.fonts?.ready.then(paint);
      }
    }else if(f.kind==='text'||safeUrl(v))f.node.setAttribute(f.attr,v);
  }
}
