import {inspect,apply,finishClosing,safeUrl,tileTitle} from './layout.js?v=3';
const $=id=>document.getElementById(id);
const token=document.querySelector('meta[name="studio-token"]').content;
const node=(tag,text,css)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(css)n.className=css;return n;};
const blank=()=>({edits:{},order:[],removed:[]});
function normalized(value){return {edits:{...(value?.edits||{})},order:[...(value?.order||[])],removed:[...(value?.removed||[])]};}
let catalog,key,record,plan=blank(),dirty=false,busy=false,preview,baseline=[],tiles=[],selected,sequence=0,repaint=0,dragId,selectionMap=new Map();
function status(value){$('status').textContent=value;}
function controls(){
  const ready=!!preview&&!!record&&!busy;
  $('save').disabled=!ready||!dirty;$('publish').disabled=!ready||(!dirty&&!record?.draft);
  $('discard').hidden=!record||(!dirty&&!record.draft);$('discard').disabled=!ready;
  $('add').disabled=!ready;$('layout').disabled=busy;$('tiles').inert=busy;$('settings').inert=busy;
}
async function api(action,{data,upload,target=key}={}){
  const url=new URL('api.php',location.href);url.searchParams.set('action',action);if(target)url.searchParams.set('key',target);
  const options={cache:'no-store',headers:{}};
  if(data||upload){options.method='POST';options.headers['X-Studio-Token']=token;if(upload)options.body=upload;else{options.headers['Content-Type']='application/json';options.body=JSON.stringify(data);}}
  const response=await fetch(url,options);
  const result=await response.json().catch(()=>({error:'The server could not process the request. Check your session and upload size.'}));
  if(!response.ok||result.error)throw Error(result.error||'Request failed.');return result;
}
function promptAction(title,body,action){
  const dlg=$('confirm');$('dialogTitle').textContent=title;$('dialogText').textContent=body;$('confirmAction').textContent=action;
  dlg.returnValue='cancel';dlg.showModal();return new Promise(r=>dlg.addEventListener('close',()=>r(dlg.returnValue==='ok'),{once:true}));
}
function edit(id=selected){const e=plan.edits[id]??={};e.fields={...(e.fields||{})};return e;}
function mark(){dirty=true;status('Unsaved changes');controls();}
function schedulePaint(){mark();clearTimeout(repaint);repaint=setTimeout(()=>paint(false).catch(failed),200);}
function labelInput(parent,name,value,onChange,{long=false,media=false,kind='text'}={}){
  const wrap=node('div',null,'field'),lab=node('label',name);
  const input=node(long?'textarea':'input');if(long)input.rows=Math.min(8,Math.max(2,Math.ceil(String(value||'').length/40)));
  input.value=value||'';if(kind!=='text')input.placeholder='Paste a URL or choose a file';
  lab.append(input);wrap.append(lab);
  input.addEventListener('input',()=>{
    const invalid=kind!=='text'&&input.value&&!safeUrl(input.value);
    input.setCustomValidity(invalid?'Enter a web URL or a site-relative file.':'');if(!invalid)onChange(input.value);
    else input.reportValidity();
  });
  if(media){
    const picker=node('input');picker.type='file';picker.accept=kind==='video'?'video/mp4,video/webm,video/quicktime':kind==='media'?'image/*,video/*':'image/png,image/jpeg,image/gif,image/webp,image/avif';picker.hidden=true;
    const button=action('Upload file',()=>picker.click());wrap.append(button,picker);
    picker.onchange=async()=>{if(!picker.files[0])return;button.disabled=true;const original=key,id=selected;
      try{const upload=new FormData();upload.append('file',picker.files[0]);status('Uploading…');const x=await api('upload',{upload});if(key!==original||selected!==id)return;input.value=x.url;onChange(x.url);}
      catch(e){failed(e);}finally{button.disabled=false;}
    };
  }
  parent.append(wrap);return wrap;
}
function action(text,run){const b=node('button',text);b.type='button';b.onclick=run;return b;}
function chooser(parent,name,values,value,run){const l=node('label',name),s=node('select');for(const [v,t] of values){const o=node('option',t);o.value=v;s.append(o);}s.value=value;s.onchange=()=>run(s.value);l.append(s);parent.append(l);}
function selectTile(id,scroll=true){selected=id;drawList();drawSettings();highlight(scroll);}
function highlight(scroll){
  const doc=$('preview').contentDocument;if(!doc)return;
  doc.querySelectorAll('.studio-selected').forEach(el=>el.classList.remove('studio-selected'));
  const el=selectionMap.get(selected);
  if(el){el.classList.add('studio-selected');if(scroll)el.scrollIntoView({block:'center',behavior:'instant'});}
}
function move(id,target){
  const ids=tiles.filter(t=>!['intro','closing'].includes(t.kind)).map(t=>t.id),old=ids.indexOf(id),next=ids.indexOf(target);
  if(old<0||next<0||next===old)return;ids.splice(old,1);ids.splice(next,0,id);plan.order=ids;mark();paint(true).catch(failed);
}
function drawList(){
  const list=$('tiles');list.replaceChildren();
  for(const t of tiles){
    const row=node('li');const b=action(t.title,()=>selectTile(t.id));b.title=t.title;b.setAttribute('aria-current',String(t.id===selected));
    if(t.kind!=='intro'&&t.kind!=='closing'){
      row.draggable=true;row.ondragstart=e=>{dragId=t.id;e.dataTransfer.setData('text/plain',t.id);e.dataTransfer.effectAllowed='move';};
      row.ondragover=e=>e.preventDefault();row.ondrop=e=>{e.preventDefault();move(dragId,t.id);dragId=null;};
    }
    row.append(b);list.append(row);
  }
}
const blockNames={text:'Paragraph',heading:'Heading',callout:'Callout',image:'Image',screenshot:'Screenshot box',comparison:'Before / after',video:'Video'};
function drawSettings(){
  const t=tiles.find(x=>x.id===selected),box=$('settings');box.replaceChildren();$('selected').textContent=t?.title||'Tile settings';if(!t)return;
  const e=plan.edits[t.id]||{},isNew=t.id.startsWith('new-'),gallery=catalog[key].item===null;
  const editable=!['intro','closing'].includes(t.kind);
  if(editable){
    const bar=node('div',null,'tools'),group=tiles.filter(x=>!['intro','closing'].includes(x.kind)),n=group.indexOf(t);
    const up=action('↑ Move',()=>move(t.id,group[n-1]?.id)),down=action('↓ Move',()=>move(t.id,group[n+1]?.id));up.disabled=n===0;down.disabled=n===group.length-1;
    bar.append(up,down,action('Remove tile',async()=>{if(!await promptAction('Remove this tile?',t.title,'Remove tile'))return;
      if(isNew)delete plan.edits[t.id];else plan.removed.push(t.id);plan.order=plan.order.filter(x=>x!==t.id);selected=group[n+1]?.id||group[n-1]?.id||'intro';mark();await paint(true);drawSettings();
    }));box.append(bar);
  }
  if(isNew){
    for(const [k,n] of [['label','Label'],['title','Title'],['body',gallery?'Subtitle':'Intro text'],...(gallery?[['link','Destination URL']]:[])]){
      labelInput(box,n,e[k],v=>{edit()[k]=v;schedulePaint();},{long:k==='body',kind:k==='link'?'url':'text'});
    }
  }
  if(t.kind==='tile'&&!gallery)chooser(box,'Tile layout',[['','Original'],['left','Copy left'],['right','Copy right'],['full','Full width']],e.side||'',v=>{edit().side=v;schedulePaint();});
  if(!isNew){
    const original=baseline.find(x=>x.id===t.id);
    const media=node('details',null,'media-settings');media.append(node('summary','Images, videos and links'));
    for(const [k,f] of original?.fields||[]){
      const host=f.node.nodeType===1?f.node:f.node.parentElement;
      const container=host.closest('a,video,img,source')?media:box;
      const wrap=labelInput(container,f.label,e.fields?.[k]??f.value,v=>{const entry=edit();if(v===f.value)delete entry.fields[k];else entry.fields[k]=v;schedulePaint();},{long:f.kind==='text'&&f.value.length>70,kind:f.kind,media:['image','video','media'].includes(f.kind)});
      const el=f.node.nodeType===1?f.node:f.node.parentElement;
      if(!gallery && el.closest('figure,.chapter-note,p,h3,h4,figcaption,li')){
        const omitted=(e.omit||[]).includes(k);const button=action(omitted?'Restore block':'Hide block',()=>{const entry=edit();entry.omit=omitted?(entry.omit||[]).filter(x=>x!==k):[...(entry.omit||[]),k];schedulePaint();drawSettings();});
        button.className='minor';wrap.append(button);
      }
    }
    if(media.children.length>1)box.append(media);
  }
  if(!gallery){
    const blocks=e.blocks||[];
    blocks.forEach((block,i)=>{
      const panel=node('fieldset'),legend=node('legend',blockNames[block.type]);panel.append(legend);
      const fields=['text','heading','callout'].includes(block.type)?[['body','Text','text']]:
        block.type==='comparison'?[['url','Before screenshot','image'],['caption','Before label','text'],['second','After screenshot','image'],['after','After label','text']]:
        [['url',block.type==='video'?'Video file':'Image file',block.type==='video'?'video':'image'],...(block.type==='video'||block.type==='screenshot'?[['poster',block.type==='video'?'Poster image':'Thumbnail (optional)','image']]:[]),['alt','Description','text'],['caption','Caption','text']];
      for(const [k,n,kind] of fields)labelInput(panel,n,block[k],v=>{block[k]=v;schedulePaint();},{kind,media:kind!=='text',long:k==='body'});
      const tools=node('div',null,'tools');
      const shift=d=>{[blocks[i],blocks[i+d]]=[blocks[i+d],blocks[i]];schedulePaint();drawSettings();};
      const up=action('↑',()=>shift(-1)),down=action('↓',()=>shift(1));up.disabled=i===0;down.disabled=i===blocks.length-1;
      tools.append(up,down,action('Remove block',()=>{blocks.splice(i,1);schedulePaint();drawSettings();}));panel.append(tools);box.append(panel);
    });
    const pick=node('div',null,'addblock');const s=node('select');s.setAttribute('aria-label','Block type');for(const [v,n] of Object.entries(blockNames)){const o=node('option',n);o.value=v;s.append(o);}
    pick.append(s,action('Add block',()=>{const entry=edit();(entry.blocks??=[]).push({type:s.value});schedulePaint();drawSettings();$('settings').lastElementChild.previousElementSibling?.scrollIntoView({block:'nearest'});}));box.append(pick);
  }
}
async function paint(scroll,settings=false){
  if(!preview)return;
  const doc=$('preview').contentDocument,oldScroll=doc.querySelector('.temple-reading')?.scrollTop||0,focus=document.activeElement;
  preview.render();await Promise.resolve();
  const gallery=catalog[key].item===null,root=doc.querySelector(gallery?'.pedestal-ui':'.reading-content');
  baseline=inspect(root,gallery);
  const rendered=apply(root,plan,gallery);
  if(!gallery&&plan.edits.closing)finishClosing(root,plan.edits.closing);
  if(gallery){
    const choices=root.querySelector('.pedestal-labels');
    choices.style.cssText='position:absolute;left:5%;right:5%;bottom:12%;width:90%;height:auto;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;pointer-events:auto';
    [...choices.children].forEach(c=>c.style.cssText+=';position:relative;inset:auto;transform:none;width:min(160px,40%);');
  }
  const order=gallery?[root.querySelector('.gallery-heading'),...root.querySelector('.pedestal-labels').children]:[...root.children];
  const byNode=new Map(rendered.map(t=>[t.el,t]));
  tiles=order.map(el=>byNode.get(el)).filter(Boolean).map(t=>({...t,title:tileTitle(t.el)}));
  selectionMap=new Map(tiles.map(t=>[t.id,t.el]));
  if(!tiles.some(t=>t.id===selected))selected=tiles[0]?.id;
  drawList();if(settings)drawSettings();
  if(!scroll&&!gallery)doc.querySelector('.temple-reading').scrollTop=oldScroll;
  highlight(scroll);
  if(focus&&focus!==document.body&&focus!==$('preview'))focus.focus({preventScroll:true});
}
function drawHistory(){
  const box=$('history');box.replaceChildren();
  if(!record.history.length){box.textContent='Published revisions will appear here.';return;}
  for(const r of record.history)box.append(action('Restore version before '+new Date(r.date).toLocaleString(),async()=>{
    if(await promptAction('Restore this revision to draft?','Your public interior will update when you publish.','Restore draft'))await persist('restore',{revision:r.id});
  }));
}
function failed(e){status(e.message||String(e));controls();}
async function persist(actionName,extra={}){
  clearTimeout(repaint);busy=true;controls();
  try{
    if(actionName!=='discard'&&document.querySelector('#settings :invalid'))throw Error('Correct the highlighted URL before saving.');
    const result=await api(actionName,{data:{version:record.version,source:record.source,plan,...extra}});
    record=result;plan=normalized(result.plan);dirty=false;await paint(false,true);drawHistory();status(actionName==='publish'?'Published':actionName==='discard'?'Published layout':actionName==='restore'?'Revision restored to draft':'Draft saved');
  }catch(e){failed(e);}finally{busy=false;controls();}
}
async function load(target){
  const ticket=++sequence;clearTimeout(repaint);preview=null;record=null;dirty=false;selected=null;tiles=[];baseline=[];key=target;controls();
  $('tiles').replaceChildren();$('settings').replaceChildren();$('history').replaceChildren();$('selected').textContent='Tile settings';
  $('pageName').textContent=catalog[key].label;status('Loading interior…');
  const result=await api('load',{target});if(ticket!==sequence)return;record=result;plan=normalized(result.plan);
  const url=new URL('preview.php',location.href);url.searchParams.set('key',key);url.searchParams.set('load',String(ticket));$('preview').src=url.href;drawHistory();
}
window.addEventListener('studio-error',e=>failed(Error(e.detail)));
window.addEventListener('studio-preview',async e=>{
  if(e.detail.frame!==$('preview').contentWindow||e.detail.key!==key)return;
  preview=e.detail;const doc=$('preview').contentDocument;
  doc.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();const pair=[...selectionMap].find(([,el])=>el.contains(event.target));if(pair)selectTile(pair[0],false);},true);
  try{await paint(false,true);status(record.draft?'Saved draft':'Published layout');controls();}catch(error){failed(error);}
});
$('add').onclick=async()=>{
  const id='new-'+crypto.randomUUID(),gallery=catalog[key].item===null;
  plan.edits[id]=gallery?{title:'New tile',body:'',link:catalog[key].path}:{title:'New tile',side:'right',blocks:[]};
  const order=tiles.filter(t=>!['intro','closing'].includes(t.kind)).map(t=>t.id),i=order.indexOf(selected);order.splice(i<0?order.length:i+1,0,id);plan.order=order;
  selected=id;mark();await paint(true,true);
};
$('layout').onchange=async e=>{const target=e.target.value;if(dirty&&!await promptAction('Leave without saving?','Your current edits have not been saved.','Discard edits')){e.target.value=key;return;}load(target).catch(failed);};
$('discard').onclick=async()=>{if(await promptAction('Discard this draft?','The editor will reopen the currently published layout.','Discard draft'))await persist('discard');};
$('save').onclick=()=>persist('save');$('publish').onclick=async()=>{if(await promptAction('Publish '+catalog[key].label+'?','Visitors will see this layout. Your previous version will be available in Revisions.','Publish'))await persist('publish');};
for(const [id,mobile] of [['narrow',true],['wide',false]])$(id).onclick=()=>{$('preview').classList.toggle('mobile',mobile);$('wide').setAttribute('aria-pressed',String(!mobile));$('narrow').setAttribute('aria-pressed',String(mobile));};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
async function boot(){catalog=await api('catalog');const groups={};for(const [id,l] of Object.entries(catalog)){if(!groups[l.temple]){const g=node('optgroup');g.label=l.temple;groups[l.temple]=g;$('layout').append(g);}const o=node('option',l.label);o.value=id;groups[l.temple].append(o);}const start='creation-1';$('layout').value=start;await load(start);}
boot().catch(failed);
