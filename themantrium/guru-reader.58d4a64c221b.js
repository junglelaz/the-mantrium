const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim();
const countries=new Intl.DisplayNames(['en'],{type:'region'});
const cityLabel=c=>[c[0],c[3],countries.of(c[2])].filter(Boolean).join(', ');
let cities;
 const months=['january','february','march','april','may','june','july','august','september','october','november','december'];
 function parseDate(text){let y,m,d;let match=text.match(/\b(19\d{2}|20\d{2})-(\d{1,2})-(\d{1,2})\b/);if(match)[,y,m,d]=match;
  else{const words=text.toLowerCase().replace(/(\d)(st|nd|rd|th)\b/g,'$1').replace(/,/g,'');const pattern=months.map(x=>x.slice(0,3)+'(?:'+x.slice(3)+')?').join('|');let a=words.match(new RegExp('\\b(\\d{1,2})\\s+('+pattern+')\\s+(19\\d{2}|20\\d{2})\\b'));let b=words.match(new RegExp('\\b('+pattern+')\\s+(\\d{1,2})\\s+(19\\d{2}|20\\d{2})\\b'));if(a){d=a[1];m=months.findIndex(x=>x.startsWith(a[2].slice(0,3)))+1;y=a[3];}else if(b){d=b[2];m=months.findIndex(x=>x.startsWith(b[1].slice(0,3)))+1;y=b[3];}}
  if(!y)return null;const value=String(y)+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'),stamp=Date.UTC(+y,+m-1,+d);if(new Date(stamp).toISOString().slice(0,10)!==value||stamp>Date.now()||+y<1900)return null;return value;
 }
 function parseTime(text){const t=text.toLowerCase().replace(/\./g,'');const past=t.match(/\b(\d{1,2}|quarter|half)\s*(?:minutes?\s*)?(past|after|to|before)\s+(midnight|noon)\b/);if(past){const n=past[1]==='quarter'?15:past[1]==='half'?30:Number(past[1]);if(n>59)return null;const v=((past[3]==='noon'?720:0)+(['past','after'].includes(past[2])?n:-n)+1440)%1440;return String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0');}if(/\bnoon\b/.test(t))return '12:00';if(/\bmidnight\b/.test(t))return '00:00';const m=t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b|\b(\d{1,2}):(\d{2})\b/);if(!m)return null;let h=+(m[1]||m[4]),minute=+(m[2]||m[5]||0);if(minute>59)return null;if(m[3]){if(h<1||h>12)return null;h=h%12+(m[3]==='pm'?12:0);}else if(h>23)return null;return String(h).padStart(2,'0')+':'+String(minute).padStart(2,'0');}
 async function placeMatches(text){if(!cities){const r=await fetch(new URL('./public/astronomy/cities.json',import.meta.url));if(!r.ok)throw Error();cities=await r.json();}
  const q=normalize(text).replace(/^(i was born in|i was born at|born in|born at|my birthplace is|my place of birth is|in) /,'');
  const matches=[];
  for(const c of cities){
    const names=[normalize(c[0]),normalize(c[1])];
    if(c[0]==='New York City')names.push('new york','nyc');
    const name=names.find(n=>n&&(q===n||q.startsWith(n+' ')||q.endsWith(' '+n)));
    if(!name)continue;
    const extra=q.replace(name,'').trim();
    const region=normalize(c[3]);
    const initials=region.split(' ').map(w=>w[0]).join('');
    const aliases=c[2]==='US'?'usa america united states of america '+initials+(region==='california'?' ca':'')
      :c[2]==='GB'?'uk england scotland wales united kingdom':'';
    const info=normalize([region,c[2],countries.of(c[2]),aliases].join(' ')).split(' ');
    if(extra&&!extra.split(' ').every(w=>info.includes(w)))continue;
    matches.push(c);
  }
  return matches;
 }


import {answerQuestion,focusTopic,personalReading,questionTopic,readingRequest,scopeReply,wantsMore,outsideSystem} from '/themantrium/guru-interpreter.a6cb24f55fd1.js';
import {localInstants} from '/themantrium/guru-clock.fa60e5908047.js';

const prompts={
  date:'What is your birth date? You can write 14 May 1990 or 1990-05-14.',
  time:'What local time were you born? An estimate is welcome. You can also say “unknown”.',
  place:'Which city and country were you born in?',
  choose:'Which numbered birthplace is yours?',
  fold:'That clock time occurred twice. Was yours the first or the second occurrence?',
  focus:'What would you like to explore through your chart: creativity, relationships, work, or something else? Say “skip” for a general reading.'
};
const yes=/^(?:yes|yep|yeah|sure|correct|ok(?:ay)?|go ahead|please do|sounds good|absolutely|please)[.! ]*$/i;
const skip=/^(?:skip|pass|no(?: thanks)?|none|nothing|just (?:the |my )?reading|general(?: reading)?)[.! ]*$/i;
const unknown=/\b(?:unknown|unsure|not sure|no idea|do(?:n.t| not) know|cannot remember|can.t remember)\b/i;
const provisional=/\b(?:about|around|approx\w*|estimate\w*|roughly|maybe|think)\b/i;
const isQuestion=q=>/\?|^(?:tell|teach|explain|describe|what|which|who|why|when|where|how|does|do (?:i|we|you)|is |are |can (?:you|i|we)|could )/.test(q);
const privacy='I calculate your chart here in this tab. Guru’s conversation and birth details stay in memory. Say “clear my details” to erase them.';
export function createGuruReading(){
  let stage='offer', date, time, city, choices=[], stamps=[], chart, focus='', approximate=false;
  let lastTopic=null, depth=0, paused=false, revision=0, queue=Promise.resolve();
  function reset(next='offer'){
    stage=next;date=time=city=chart=null;choices=[];stamps=[];focus='';approximate=paused=false;lastTopic=null;depth=0;
  }
  function confirm(){
    stage='confirm';
    return date+' at '+time+(approximate?' (estimated)':' local time')+' in '+cityLabel(city)+'. Are these details correct?';
  }
  function nextPrompt(){
    if(stage==='confirm')return confirm();
    if(stage==='choose')return choices.map((c,i)=>(i+1)+') '+cityLabel(c)).join('\n')+'\n'+prompts.choose;
    return prompts[stage]||'Say “read my chart” for your personal reading.';
  }
  function discuss(topic,more=false){
    const same=lastTopic&&lastTopic.id===topic.id&&lastTopic.value===topic.value;
    depth=more&&same?depth+1:0;
    lastTopic=topic;
    if(depth>1){
      const related={design:'type',type:'authority',phoenix:'planning',planning:'timing',timing:'gates',gates:'channel',centre:'definition',gate:'channel',pair:'gates',profile:'preparation',preparation:'application',mutation:'phoenix',origins:'resources',authority:'application',cross:'gates'};
      const next={id:related[topic.id]||'preparation'};lastTopic=next;depth=0;
      return answerQuestion(next,chart,focus);
    }
    return answerQuestion(topic,chart,focus,depth===1);
  }
  function reading(){
    stage='ready';lastTopic={id:'phoenix'};depth=0;
    return personalReading(chart,focus);
  }
  async function calculate(stamp,token){
    const {calculateHumanDesign}=await import('/themantrium/guru-chart.bf51b3cf4191.js');
    if(token!==revision)return '';
    chart=calculateHumanDesign(stamp,approximate);
    stage='focus';return prompts.focus;
  }
  async function pickPlace(input,token){
    let found;
    try{found=await placeMatches(input);}catch{return 'I couldn’t load the birthplace directory. Please enter the city again.';}
    if(token!==revision)return '';
    if(!found.length)return 'Which larger town near your birthplace shared its local time at your birth? Please include the region and country.';
    if(found.length>8)return 'Several places share that name. Add the region or country so I can narrow them down.';
    choices=found;
    if(found.length===1){city=found[0];return confirm();}
    stage='choose';return nextPrompt();
  }
  async function respond(input,token){
    const text=input.trim(),q=text.toLowerCase().replace(/’/g,"'");
    if(/\b(?:forget|clear|delete|erase)\b.*\b(?:birth|details|data|chart|reading|everything|me|history|conversation|context)\b/.test(q)){
      reset();return 'I’ve cleared your birth details, chart and conversation from this reader.';
    }
    if(/\b(?:private|privacy|secure|stored|confidential|retention|openai|api|saved)\b|where.*(?:data|details).*go/.test(q))return privacy;
    if(outsideSystem(q))return scopeReply;
    if(/^(?:cancel|stop|never mind|no reading|no thanks)[.! ]*$/.test(q)&&stage!=='focus'){reset();return 'Of course. You can still ask about Human Design or the Sleeping Phoenix.';}
    if(/^(?:pause|later)\b/.test(q)){paused=true;return 'We can pause here. Say “resume my reading” when you are ready.';}
    if(/^(?:resume|continue)(?: my| the)?(?: reading| chart)?[.! ]*$/.test(q)){paused=false;return stage==='ready'?reading():nextPrompt();}
    if(/\b(?:restart|redo|correct|change|new|another)\b.*\b(?:birth|chart|reading|details)\b/.test(q)){reset('date');return prompts.date;}
    if(stage==='ready'&&/^(?:add|update|change) (?:my )?(?:focus|topic|dream|goal)/.test(q)){stage='focus';return prompts.focus;}
    const parsed=parseDate(text);
    const invitation=/\b(?:can|could|would|will) you (?:please )?(?:read|calculate|interpret) my (?:human design |birth )?chart|\b(?:could|can) i (?:please )?(?:get|have) (?:a |my )?(?:personal |phoenix |human design )*reading|^i(?:'d| would) (?:like|love) (?:to (?:get|have|start) )?(?:a |my )?(?:personal |human design |phoenix )*reading/.test(q);
    if(readingRequest(q)||invitation||(stage==='offer'&&!paused&&(parsed||yes.test(q)))){
      if(stage==='ready'&&!paused)return reading();
      if(stage==='offer')stage='date';
      paused=false;
      if(!parsed)return nextPrompt();
    }
    if(wantsMore(q)&&lastTopic)return discuss(lastTopic,true);
    const topic=questionTopic(text),applied=focusTopic(text);
    const general=paused||stage==='offer'||stage==='ready';
    if(stage==='focus'&&applied&&(!topic||['phoenix','application','preparation'].includes(topic.id))){focus=text.slice(0,240);return reading();}
    if(topic&&(general||isQuestion(q)||/^(human design|sleeping phoenix|2027|gate \d+)[.! ]*$/.test(q))){
      if(chart&&applied&&isQuestion(q)&&!['gate','pair','profile','centre','type','authority'].includes(topic.id))return discuss(applied);
      const response=discuss(topic);
      if(!chart && stage==='offer' && /\bmy\b/.test(q) && ['profile','type','authority','channel','centre','cross'].includes(topic.id))return response+' To find yours, say “read my chart”.';
      return response;
    }
    if(general){
      if(applied)return discuss(applied);
      if(/^(?:thank|cheers)/.test(q))return 'You’re welcome. Which part would you like to explore next?';
      if(/^(?:hello|hi|hey|namaste|who are you|help|what can i ask)/.test(q))return 'Welcome. I’m Guru. Ask me what the Sleeping Phoenix means, or say “read my chart”.';
      if(chart&&/(?:apply|practice|example|mean for me|use this|next step)/.test(q))return discuss({id:'application',value:focus});
      return scopeReply;
    }
    if(stage==='date'){
      if(!parsed)return prompts.date;
      date=parsed;stage='time';
      const supplied=parseTime(text);
      if(!supplied)return prompts.time;
      time=supplied;approximate=provisional.test(q);stage='place';
      const place=text.match(/\bin\s+([^\d]+?)\s*[.!]?$/i);
      return place?pickPlace(place[1],token):prompts.place;
    }
    if(stage==='time'){
      time=parseTime(text);
      if(!time&&unknown.test(q)){reset();lastTopic={id:'phoenix'};return 'We can explore the Sleeping Phoenix without a birth time. Its four gates concern spirit, intimacy, power and presence. Which interests you?';}
      if(!time)return prompts.time;
      approximate=provisional.test(q);stage='place';return prompts.place;
    }
    if(stage==='place')return pickPlace(text,token);
    if(stage==='choose'){
      const n=q.match(/^(?:option\s*)?(\d+)\s*[.)]?$/);
      if(n&&choices[Number(n[1])-1]){city=choices[Number(n[1])-1];return confirm();}
      if(!n)return pickPlace(text,token);
      return nextPrompt();
    }
    if(stage==='confirm'){
      if(/^no\b/.test(q)){reset('date');return prompts.date;}
      if(!yes.test(q))return confirm();
      try{stamps=localInstants(date,time,city[6]);}catch{return 'I couldn’t resolve the historical time zone. Say “restart reading” to check the birthplace.';}
      if(!stamps.length){stage='time';return 'The clocks skipped that local time. Which time is recorded on your birth record?';}
      if(stamps.length>1){stage='fold';return prompts.fold;}
      return calculate(stamps[0],token);
    }
    if(stage==='fold'){
      if(!/^(?:the )?(?:first|second|1|2)(?: one| occurrence)?[.! ]*$/.test(q))return prompts.fold;
      return calculate(stamps[/second|2/.test(q)?1:0],token);
    }
    if(stage==='focus'){
      focus=skip.test(q)?'':text.slice(0,240);
      return reading();
    }
    return scopeReply;
  }
  return {
    close(){revision++;queue=Promise.resolve();},
    respond(input){
      const token=revision;
      // Serialise rapid replies during the city download or lazy chart import.
      const task=queue.then(()=>token===revision?respond(input,token):'');
      queue=task.catch(()=>{});
      return task.catch(()=>token===revision?'I couldn’t finish that calculation. Say “restart reading” to check your details.':'');
    }
  };
}
