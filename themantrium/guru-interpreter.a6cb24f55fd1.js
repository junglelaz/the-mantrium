import {lessons, types, authorities, lines, centers, gateThemes, phoenix, channelNames, experiments} from '/themantrium/guru-knowledge.1f22605669d7.js';

const phoenixOrder=[55,59,34,20];
const profilePairs=new Set(['1/3','1/4','2/4','2/5','3/5','3/6','4/6','4/1','5/1','5/2','6/2','6/3']);
const bothSides=chart=>[...Object.values(chart.personality),...Object.values(chart.design)];
const actives=chart=>[...new Set(bothSides(chart).map(p=>p.gate))].sort((a,b)=>a-b);
const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
const terms = [
  ['image',/why.*(?:called|named|sleeping)|symboli[sz]|meaning.*(?:name|symbol)/],
  ['noGates',/(?:none|no |don't|do not|without|lack).{0,36}(?:phoenix )?gates?|gates?.{0,15}(?:absent|missing|inactive)/],
  ['continuity',/born (?:before|after|prior)|(?:affect|mean for).*(?:already born|older generation)|(?:chart|type|authority).*(?:change|different).*(?:2027|phoenix)|(?:2027|phoenix).*change.*(?:chart|type|authority)/],
  ['community',/communit|collective|societ|institution|systems? collapse|isolation|on my own|work together|selfish|individualis|tribal/],
  ['comparison',/(?=.*(?:human design|personal chart|birth chart|bodygraph))(?=.*(?:phoenix|cycle|2027))(?=.*(?:relat|connect|fit|compare|link|affect|influenc|mean|and|impact))/],
  ['resources',/sources?|books?|references?|where.*(?:learn|read)|further reading/],
  ['origins',/founder|found(?:ed|ing)|invent|who.*(?:created|taught|introduced)|ra uru hu|where.*(?:come from|originate)/],
  ['mutation',/mutation|mutat\w*|\braves\b|children.*2027|new species/],
  ['cross',/incarnation|personal cross|natal cross|born (?:on|under).*cross/],
  ['planning',/planning|previous (?:age|cycle)|old (?:era|cycle)|before the (?:phoenix|shift)|1615/],
  ['timing',/\bwhen\b.*(?:phoenix|shift|cycle|begin|2027)|why 2027|precession|how long.*(?:age|cycle)|change my (?:type|chart)|(?:chart|type).*change.*2027/],
  ['preparation',/prepar|navigate|adapt|approach.*2027|what (?:can|should) (?:we|i) do|how (?:can|do|should) (?:i|we).*(?:phoenix|shift|2027)/],
  ['calculation',/calculat|88\s*(?:°|degrees)|ephemeris|birth (?:data|time|place)|personality (?:and|vs) design|conscious and unconscious|red and black|black and red/],
  ['authority',/authorit|decisi|decid|clarity|trust my/],
  ['profile',/profile|\blines?\b/],
  ['definition',/split|single definition|definition|defined groups/],
  ['centre',/cent(?:re|er)s?|bodygraph colo[u]?rs|colou?red|\bopen\b.*bodygraph/],
  ['channel',/channels?|hanging gates?|charisma/],
  ['gates',/gates?|hexagrams?/],
  ['type',/types?|strategy|strategies|manifest|generator|projector|reflector/],
  ['phoenix',/phoenix|ph[o]?enix|2027|global cycles?|new (?:age|era)|age of|great (?:mutation|shift)|coming (?:age|shift)|rebirth/],
  ['design',/human\s*design|body\s*graph|what.*chart|what (?:do|can) you (?:teach|do)|what.*(?:learn|discuss) here/]
];
const centerAliases={Head:/\bhead\b|crown/,Ajna:/ajna/,Throat:/throat/,G:/\bg cent(?:er|re)|identity cent/,'Solar Plexus':/solar plexus|emotional cent/,Sacral:/sacral cent/,Spleen:/spl(?:een|enic) cent/,Ego:/heart cent|ego cent|will cent/,Root:/root cent/};
const authorityAliases={Emotional:/emotional authority|solar plexus authority/,Sacral:/sacral authority/,Splenic:/splenic authority/,'Self Projected':/self[- ]projected/,'Ego Manifested':/ego[- ]manifested/,'Ego Projected':/ego[- ]projected/,Environmental:/environmental authority|mental projector|sounding board/,Lunar:/lunar authority/};
const firstMatch=(patterns,q)=>Object.keys(patterns).find(key=>patterns[key].test(q));
const guide='I read Human Design through the Sleeping Phoenix. Ask about the 2027 cycle, a gate, or your personal reading.';
export const scopeReply=guide;
export const outsideSystem=q=>/jy[oō]t\w*|jyo?ts?h\w*|vedic|horoscop|kundli|kundali|zodiac|tarot|numerology|panchang|nakshatr|ascendant|sidereal/.test(q);
export const readingRequest=q=>/^(?:(?:please |can (?:i have|you (?:give me|do)) |could (?:i have|you (?:give me|do)) |i(?:'d| would) (?:like|love) |i want |let'?s (?:do|start) )?(?:a |my |the |me a |me my )?(?:personal |human design |sleeping phoenix |phoenix )*reading\b|(?:please )?(?:read|calculate|draw|show) (?:me )?my (?:birth |human design )?chart\b|(?:please )?(?:start|begin|give|repeat|redo|restart)\b.*\b(?:chart|reading)\b)/i.test(q);

function fullChannel(chart,key){return chart.channels.includes(key);}
function activePhoenix(chart){
  const active=phoenixOrder.filter(g=>chart.phoenixGates.includes(g));
  if(!active.length)return 'Your chart carries none of the four Phoenix gates. The cycle gives you a question to explore through your own Authority: which commitments feel freely chosen?';
  const list=active.map(g=>g+' ('+gateThemes[g]+')').join(', ');
  const intro='Your active Phoenix '+(active.length===1?'gate is ':'gates are ')+list+'.';
  if(fullChannel(chart,'20-34'))return intro+' Your complete 34–20 channel brings Sacral power into expression through the Throat.';
  if(active.includes(20))return intro+' Gate 20 can bring attention to what is happening now. Gate 34 is absent, so your chart does not define the 34–20 channel.';
  if(active.includes(34))return intro+' Gate 34 gives us a theme of available energy. Gate 20 is absent, so we read that power separately from the full 34–20 channel.';
  return intro+' '+(active.includes(55)?'Notice how the same opportunity feels on two different days.':'Notice how mutual trust changes what you can create with another person.');
}
function profileReading(profile){
  const [a,b]=profile.split('/');
  return 'Profile '+profile+' brings together '+lines[a]+' and '+lines[b]+'.';
}
function practice(text){
  return experiments.find(([match])=>match.test(text))?.[1];
}
function personalPractice(focus,chart){
  if(!focus)return types[chart.type][1];
  const example=practice(focus);
  if(example)return example;
  const phrase=focus.replace(/^(?:my goal is to |i want to |i would like to |i hope to )/i,'').replace(/[.!?]+$/,'').split(/\s+/).slice(0,14).join(' ');
  return 'You brought up “'+phrase+'”. What is one small part of that you could try before making a larger commitment?';
}
export function personalReading(chart,focus=''){
  const answer=[
    chart.approximate?'This chart uses your estimated birth time. Treat its finer details as provisional.':'',
    'Your chart shows a '+chart.profile+' '+chart.type+' with '+chart.authority+' Authority.',
    activePhoenix(chart), authorities[chart.authority][0], personalPractice(focus,chart)
  ];
  return answer.filter(Boolean).join('\n');
}
function gateReading(g,chart,deeper){
  if(!Number.isInteger(g)||g<1||g>64)return 'The BodyGraph contains 64 gates. Choose a number from 1 to 64.';
  const note=phoenix[g]?.[deeper?1:0] || 'Gate '+g+' explores '+gateThemes[g]+'. The four gates of the global Phoenix cross are 55, 59, 34 and 20.';
  if(!chart)return note;
  const positions=[];
  for(const [side,list] of [['Personality',chart.personality],['Design',chart.design]]){
    for(const [body,p] of Object.entries(list))if(p.gate===g)positions.push(side+' '+body+', line '+p.line);
  }
  if(!positions.length)return note+' Gate '+g+' is inactive in your birth chart. You can still explore its theme through '+chart.authority+' Authority.';
  const links=chart.channels.filter(c=>c.split('-').includes(String(g)));
  return note+' In your chart this gate appears at '+positions.join(' and ')+'.'+
    (links.length?' Its defined '+(links.length===1?'channel is ':'channels are ')+links.map(c=>c+' ('+channelNames[c]+')').join(', ')+'.':' It is a hanging gate: its activation alone does not complete a channel.');
}
function channelReading(pair,chart){
  const key=Object.keys(channelNames).find(k=>k===pair||k===pair.split('-').reverse().join('-'));
  if(!key)return 'Those gates do not make a recognised channel together. The two Phoenix gates that connect directly are 34 and 20.';
  const [a,b]=key.split('-').map(Number);
  let note='The '+key+' Channel of '+channelNames[key]+' connects '+gateThemes[a]+' with '+gateThemes[b]+'.';
  if(key==='20-34')note='The 34–20 Channel of Charisma links the Sacral and the Throat. It describes energy becoming action or expression in the present.';
  if(!chart)return note;
  const gs=actives(chart).filter(g=>g===a||g===b);
  return note+' '+(gs.length===2?'Your chart defines this channel. '+authorities[chart.authority][0]:gs.length?'Your chart carries Gate '+gs[0]+'. The other end is inactive, so the full channel is undefined.':'Neither end is active in your natal chart.');
}
function natalCross(chart){
  const gates=[chart.personality.Sun.gate,chart.personality.Earth.gate,chart.design.Sun.gate,chart.design.Earth.gate];
  const isPhoenix=phoenixOrder.every(g=>gates.includes(g));
  return 'Your Personality Sun and Earth are '+gates[0]+' and '+gates[1]+'. Your Design Sun and Earth are '+gates[2]+' and '+gates[3]+'. '+
    (isPhoenix?'These are the four Sleeping Phoenix gates in your own cross.':'These four positions describe your own cross. The Sleeping Phoenix remains the collective cycle against which we read it.');
}
function chartDefinition(chart){
  const pairs=chart.channels.map(c=>c.split('-').map(Number));
  // Groups are connected by centres, including through different gates of the same centre.
  const sets=[];
  for(const [a,b] of pairs){
    const union=new Set([chart.gateCenters[a],chart.gateCenters[b]]);
    for(let i=sets.length-1;i>=0;i--)if([...sets[i]].some(c=>union.has(c))){for(const c of sets[i])union.add(c);sets.splice(i,1);}
    sets.push(union);
  }
  return sets.length?'Your chart has '+['','single','split','triple-split','quadruple-split'][sets.length]+' definition. '+sets.map(s=>[...s].join(', ')).join(' / ')+'.':'Your chart has no defined centres or channels. In Human Design this is the Reflector pattern.';
}
export function questionTopic(text){
  const q=text.toLowerCase().replace(/[’]/g,"'");
  if(outsideSystem(q))return {id:'scope'};
  const themed={intimacy:59,spirit:55,abundance:55,presence:20,power:34,'personal power':34,'emotional freedom':55};
  const bare=q.replace(/^(?:tell me about |what about |explain |explore )/,'').replace(/[!?.]+$/,'').trim();
  if(own(themed,bare))return {id:'gate',value:themed[bare]};
  if(/\b(34|20|55|59)\s*(?:[-–/]|and|to|&)\s*(34|20|55|59)\b/.test(q)&&/channel|34\s*[-–/]\s*20|20\s*[-–/]\s*34/.test(q)||/\bchannel\s+(?:of\s+)?charisma\b/i.test(q)) {
    const numbers=q.match(/\b(\d{1,2})\s*(?:[-–/]|and|to|&)\s*(\d{1,2})\b/);
    return {id:'pair',value:numbers?numbers[1]+'-'+numbers[2]:'20-34'};
  }
  const pair=q.match(/\b(\d{1,2})\s*[-–]\s*(\d{1,2})\b/);if(pair)return {id:'pair',value:pair[1]+'-'+pair[2]};
  const multi=q.match(/\bgates?\s+(\d{1,2})\s*(?:and|&|,|\/)\s*(?:gate\s*)?(\d{1,2})\b/);
  if(multi)return {id:'multi',value:multi[1]+','+multi[2]};
  const gate=q.match(/(?:\bgate\s*(?:number\s*|#\s*)?|^#)(\d{1,3})\b|\b(\d{1,2})(?:st|nd|rd|th)\s+gate/);if(gate)return {id:'gate',value:Number(gate[1]||gate[2])};
  const profile=q.match(/\b([1-6])\s*\/\s*([1-6])\b/);if(profile)return {id:'profile',value:profile[1]+'/'+profile[2]};
  const line=q.match(/\bline\s*([1-6])\b/);if(line)return {id:'line',value:line[1]};
  const centre=firstMatch(centerAliases,q);if(centre)return {id:'centre',value:centre};
  const auth=firstMatch(authorityAliases,q);if(auth)return {id:'authority',value:auth};
  const type=Object.keys(types).find(k=>q.includes(k.toLowerCase()));if(type)return {id:'type',value:type};
  if(/(?:my|which|what)\b.*\b(?:phoenix|sleeping phoenix) gates|which gates.*(?:carry|active|have)|my (?:active )?gates/.test(q))return {id:'myGates',all:/(?:all|every|entire)/.test(q)};
  const topic=terms.find(([,match])=>match.test(q));
  return topic?{id:topic[0]}:null;
}
export const wantsMore=q=>/^(?:please |and )?(?:tell me more|more(?: please)?|go (?:on|deeper)|say more|explain (?:that|more)|what does that mean|give me (?:an? )?example|another example|how (?:does|would) that (?:apply|work)|why|and me|what about me)[?!. ]*$/i.test(q);
export function answerQuestion(topic,chart,focus='',deeper=false){
  const {id,value}=topic;
  if(id==='scope')return guide;
  if(id==='multi')return value.split(',').map(g=>gateReading(Number(g),chart,deeper)).join('\n');
  if(id==='myGates')return chart?(topic.all?'Your active natal gates are '+actives(chart).join(', ')+'. ':'')+activePhoenix(chart):'The Phoenix gates are 55, 59, 34 and 20. To find yours, say “read my chart”.';
  if(id==='gate')return gateReading(value,chart,deeper);
  if(id==='pair')return channelReading(value,chart);
  if(id==='line')return 'Line '+value+' describes '+lines[value]+'. Each gate has six lines. A line gives the gate’s theme a particular expression.';
  if(id==='type'&&(value||chart)){const t=value||chart.type;return t+' Strategy. '+types[t][deeper?1:0]+(chart&&t===chart.type?' Your Authority is '+chart.authority+'.':'');}
  if(id==='authority'&&(value||chart)){const a=value||chart.authority;return a+' Authority. '+authorities[a][deeper?1:0];}
  if(id==='centre'&&value){const state=chart?(chart.centers.includes(value)?'defined':actives(chart).some(g=>chart.gateCenters[g]===value)?'undefined with active gates':'completely open'):'';return 'The '+value+' centre concerns '+centers[value]+'.'+(state?' In your chart it is '+state+'.':'')+(deeper?' '+lessons.centre[1]:'');}
  if(id==='centre'&&chart)return (chart.centers.length?'Your defined centres are '+chart.centers.join(', ')+'.':'Your chart has no defined centres.')+' '+lessons.centre[deeper?1:0];
  if(id==='channel'&&chart)return (chart.channels.length?'Your defined channels are '+chart.channels.map(c=>c+' ('+channelNames[c]+')').join(', ')+'.':'Your chart has no defined channels.')+' '+lessons.channel[deeper?1:0];
  if(id==='profile'&&(value||chart)){const p=value||chart.profile;return profilePairs.has(p)?profileReading(p)+(deeper?' Consider which of those two patterns other people recognise first.':''):'That pairing does not occur among the twelve Human Design Profiles.';}
  if(id==='definition'&&chart)return chartDefinition(chart);
  if(id==='cross'&&chart)return natalCross(chart);
  if(id==='application')return (practice(value||focus)||lessons.preparation[deeper?1:0])+(chart?' '+authorities[chart.authority][deeper?1:0]:' Try relating that experience to one Phoenix theme: presence, power, spirit or intimacy.');
  if(id==='gates'&&chart)return activePhoenix(chart);
  if(id==='phoenix'&&chart&&deeper)return activePhoenix(chart);
  return own(lessons,id)?lessons[id][deeper?1:0]:guide;
}
export function focusTopic(text){return practice(text)?{id:'application',value:text}:null;}
