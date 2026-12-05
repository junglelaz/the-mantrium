// Personal birth details stay in this tab. Send only derived chart data after confirmation.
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
 async function placeMatches(text){if(!cities){const r=await fetch('public/astronomy/cities.json');if(!r.ok)throw Error();cities=await r.json();}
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
  return matches.slice(0,8);
 }

const prompts = {
  date:'What is your birth date? Please write the month in words.',
  time:'What local time were you born? An estimate is welcome.',
  place:'Which city and country were you born in?',
  choose:'Which numbered birthplace is yours?',
  fold:'That clock hour occurred twice. Was yours the first or second?',
  focus:'What part of your life, work, passions, or dreams shall we explore?'
};
const yes = /^(?:yes|yep|yeah|sure|correct|ok(?:ay)?|go ahead|please do|sounds good|absolutely)\b/i;
const skip = /^(?:skip|pass|no(?: thanks)?|none|nothing|just (?:the |my )?reading|general(?: reading)?)\b/i;
const unknown = /\b(?:unknown|unsure|not sure|no idea|do(?:n.t| not) know|don’t know|can.t remember)\b/i;
const provisional = /\b(?:about|around|approx\w*|estimate\w*|roughly|maybe|think)\b/i;

export function createGuruReading({onClear=()=>{}}={}) {
  let stage, mode, date,time,city,choices,stamps,approximate,paused,context,revision=0;
  function reset(next='offer',system='humanDesign') {
    revision++;
    stage=next; mode=system; date=null; time=null; city=null; choices=[]; stamps=[];
    approximate=false; paused=false; context={}; onClear();
  }
  reset();
  const say=text=>({handled:true,text});
  function confirmation() {
    stage='confirm';
    return say([date+' at '+time+(approximate?' (approximate).':' local time.'),cityLabel(city)+'.',
      'Your birth details stay here. OpenAI receives your chart and optional reflections.',
      'Are these details correct?'].join('\n'));
  }
  function generate() {
    stage='ready';
    return {handled:true,generate:true,
      message:mode==='jyotisha'?'Read my Jyotisha chart.':'Give my personal Sleeping Phoenix reading for 2027.'};
  }
  async function calculate(stamp) {
    const token=revision;
    if (mode==='jyotisha') {
      const {calculateBirthChart}=await import('./birth-chart.js?v=spacing237');
      if(token!==revision)return say(null);
      context.birthChart=calculateBirthChart(stamp,city[4],city[5]);
    } else {
      const {calculateHumanDesign}=await import('./human-design-phoenix-v2.js');
      if(token!==revision)return say(null);
      context.humanDesign=calculateHumanDesign(stamp,approximate);
    }
    stage='focus';
    return say(prompts.focus+'\nYou can also say “skip” for your reading.');
  }
  return {
    get context(){return {...context};},
    close(){revision++;},
    async respond(input) {
      const text=input.trim(), q=text.toLowerCase();
      if (/\b(?:clear|forget|delete|erase)\b.*\b(?:birth|details|chart|reading|everything|context|history)\b/i.test(q)) {
        reset(); return say('I cleared your chart, reflections, and conversation history from this tab.');
      }
      if (/\b(?:privacy|private|secure|stored|confidential|retention)\b/i.test(q))
        return say('Your birth details stay in this tab.\nOpenAI receives chat, calculated charts, and reflections you choose to share.\nSay “clear my details” to clear this tab.');
      if (/^(?:cancel|stop|never mind|no reading|no thanks)[.!\s]*$/i.test(q) && stage!=='focus') {
        reset(); return say('Of course. What else is on your mind?');
      }
      if (/^(?:pause|later|talk about something else)\b/.test(q)) {
        paused=true; return say('Of course. Say “resume my reading” whenever you wish.');
      }
      if (/^(?:resume|continue)\b.*(?:chart|reading)/.test(q)) {
        paused=false;
        if (stage==='confirm') return confirmation();
        if (stage==='ready') return generate();
        if (prompts[stage]) return say(prompts[stage]);
      }
      const restart=/\b(?:restart|redo|correct|change|new)\b.*\b(?:birth|chart|reading|details)\b/.test(q);
      const jyotisha=/\b(?:jyotisha|vedic)\b/.test(q);
      const request=/\b(?:personal reading|my reading|a reading|my (?:birth )?chart|read my|human design reading|phoenix reading)\b/.test(q) ||
        /^(?:human design|sleeping phoenix|2027|reading)[.?!]*$/.test(q);
      const parsed=parseDate(text);
      if (restart || ((stage==='offer'||paused) && (request||jyotisha||parsed||yes.test(q))) ||
          (stage==='ready' && (jyotisha !== (mode==='jyotisha')) && (jyotisha||/human design|sleeping phoenix/.test(q)))) {
        reset('date',jyotisha?'jyotisha':'humanDesign');
        if (!parsed) return say(prompts.date);
      }
      if(paused||stage==='offer')return {handled:false};
      if(stage==='ready'){
        if (/^(?:add|update|change) (?:my )?(?:focus|context|dreams?|occupation|passions?)\b/.test(q)) {
          stage='focus';return say(prompts.focus);
        }
        if(/^(?:i (?:also |now )?(?:am|teach|work|dream|hope|want|love)|my (?:occupation|passion|dream|goal))\b/i.test(q)){
          context.readingFocus=[context.readingFocus,text].filter(Boolean).join(' ').slice(-600);
        }
        if(request && /^(?:give|read|start|show|repeat|my reading|a reading|reading|personal reading)/.test(q))return generate();
        return {handled:false};
      }
      if(stage==='date') {
        if(!parsed)return say('Try a date like 14 May 1990 or 1990-05-14.');
        date=parsed; stage='time'; return say(prompts.time);
      }
      if(stage==='time') {
        time=parseTime(text);
        if(!time && unknown.test(q)){
          reset();return say('Without a birth time, your personal chart remains uncertain.\nWe can still explore what the Sleeping Phoenix might mean for you.');
        }
        if(!time)return say('Try 00:15 or 2:30 PM, or say “unknown”.');
        approximate=provisional.test(q); stage='place'; return say(prompts.place);
      }
      if(stage==='place') {
        const token=revision;
        try {const found=await placeMatches(text);if(token!==revision)return say(null);choices=found;}
        catch{return say('The city directory is unavailable. Please try your birthplace again.');}
        if(!choices.length)return say('Try the nearest listed city sharing your historical time zone.');
        if(choices.length===1){city=choices[0];return confirmation();}
        stage='choose';
        return say(choices.map((c,i)=>'Option '+(i+1)+', '+cityLabel(c)+'.').concat(prompts.choose).join('\n'));
      }
      if(stage==='choose') {
        const n=Number(q);
        if(!Number.isInteger(n)||!choices[n-1])return say(prompts.choose);
        city=choices[n-1]; return confirmation();
      }
      if(stage==='confirm'){
        if(/^no\b/.test(q)){reset('date',mode);return say(prompts.date);}
        if(!yes.test(q))return say('Say “yes” to confirm, or “no” to change your details.');
        const token=revision;
        try{
          const {localInstants}=await import('./birth-chart.js?v=spacing237');
          if(token!==revision)return say(null);
          stamps=localInstants(date,time,city[6]);
          if(!stamps.length){stage='time';return say('Clocks skipped that local time. Please check your recorded birth time.');}
          if(stamps.length>1){stage='fold';return say(prompts.fold);}
          return await calculate(stamps[0]);
        }catch{return say('I couldn’t calculate your chart. Say “restart reading” to check your details.');}
      }
      if(stage==='fold'){
        if(!/^(?:first|second|1|2)$/.test(q))return say(prompts.fold);
        try{return await calculate(stamps[/^(?:second|2)$/.test(q)?1:0]);}
        catch{return say('I couldn’t calculate that chart. Say “restart reading” to try again.');}
      }
      if(stage==='focus'){
        if(!skip.test(q))context.readingFocus=text.slice(0,600);
        else delete context.readingFocus;
        return generate();
      }
      return {handled:false};
    }
  };
}
