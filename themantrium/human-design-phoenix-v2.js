// Tropical Rave Mandala. Gate 41 begins at 2 degrees Aquarius.
import * as A from './vendor/astronomy.js';

const wheel = [
  41,19,13,49,30,55,37,63,22,36,25,17,21,51,42,3,
  27,24,2,23,8,20,16,35,45,12,15,52,39,53,62,56,
  31,33,7,4,29,59,40,64,47,6,46,18,48,57,32,50,
  28,44,1,43,14,34,9,5,26,11,10,58,38,54,61,60
];
const centerGates = {
  Head:[64,61,63], Ajna:[47,24,4,17,43,11],
  Throat:[62,23,56,35,12,45,33,8,31,20,16],
  G:[1,2,7,10,13,15,25,46], Ego:[21,26,40,51],
  Spleen:[48,57,44,50,32,28,18], Sacral:[5,14,29,34,27,42,3,9,59],
  'Solar Plexus':[6,37,22,36,30,55,49], Root:[53,60,52,54,38,58,41,39,19]
};
const gateCenter = new Map(Object.entries(centerGates).flatMap(([center,gates]) =>
  gates.map(gate => [gate,center])));
const channelPairs = [
  [64,47],[61,24],[63,4],[17,62],[43,23],[11,56],
  [16,48],[20,57],[20,34],[20,10],[31,7],[8,1],[33,13],[45,21],
  [12,22],[35,36],[10,57],[10,34],[34,57],[25,51],[15,5],[2,14],[46,29],
  [26,44],[40,37],[50,27],[32,54],[28,38],[18,58],[59,6],[42,53],[3,60],
  [9,52],[30,41],[55,39],[49,19]
];
const norm = x => ((x % 360) + 360) % 360;
export const phoenixThemes = {
  20:'presence', 34:'personal power', 55:'emotional freedom', 59:'intimacy'
};

export function activation(longitude) {
  const sector = norm(longitude - 302) / (360 / 64);
  return {gate:wheel[Math.floor(sector)], line:1 + Math.floor((sector % 1) * 6)};
}

function placements(date) {
  const longitude = body => A.Ecliptic(A.GeoVector(body,date,true)).elon;
  const sun = A.SunPosition(date).elon;
  // Ascending osculating lunar node from the Moon's geocentric orbital plane.
  const s = A.RotateState(A.Rotation_EQJ_ECT(date),A.GeoMoonState(date));
  const node = Math.atan2(s.y*s.vz-s.z*s.vy, s.x*s.vz-s.z*s.vx) * 180/Math.PI;
  const positions = {Sun:sun, Earth:norm(sun+180), NorthNode:node, SouthNode:norm(node+180)};
  for (const body of ['Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']) {
    positions[body] = longitude(body);
  }
  return Object.fromEntries(Object.entries(positions).map(([body,lon]) => [body,activation(lon)]));
}

export function bodygraph(gates) {
  const active = new Set(gates);
  const channels = channelPairs.filter(([a,b]) => active.has(a) && active.has(b));
  const graph = new Map();
  for (const [a,b] of channels) {
    const left=gateCenter.get(a), right=gateCenter.get(b);
    if (!graph.has(left)) graph.set(left,new Set());
    if (!graph.has(right)) graph.set(right,new Set());
    graph.get(left).add(right);
    graph.get(right).add(left);
  }
  const throat = new Set();
  function visit(center) {
    if (throat.has(center) || !graph.has(center)) return;
    throat.add(center);
    for (const neighbor of graph.get(center)) visit(neighbor);
  }
  visit('Throat');
  const motor = ['Sacral','Root','Ego','Solar Plexus'].some(c => throat.has(c));
  let type = 'Reflector';
  if (graph.has('Sacral')) type = motor ? 'Manifesting Generator' : 'Generator';
  else if (graph.size) type = motor ? 'Manifestor' : 'Projector';
  let authority = 'Lunar';
  if (graph.has('Solar Plexus')) authority = 'Emotional';
  else if (graph.has('Sacral')) authority = 'Sacral';
  else if (graph.has('Spleen')) authority = 'Splenic';
  else if (graph.has('Ego')) authority = type === 'Manifestor' ? 'Ego Manifested' : 'Ego Projected';
  else if (throat.has('G')) authority = 'Self Projected';
  else if (graph.size) authority = 'Environmental';
  return {type,authority,centers:[...graph.keys()],channels:channels.map(pair=>pair.join('-'))};
}

export function calculateHumanDesign(stamp, approximate=false) {
  if (!Number.isFinite(stamp)) throw Error('Birth instant unavailable');
  const birth = new Date(stamp), day = 86400000;
  const target = norm(A.SunPosition(birth).elon - 88);
  const designTime = A.SearchSunLongitude(target,new Date(stamp-96*day),16);
  if (!designTime) throw Error('Design instant unavailable');
  const personality = placements(birth), design = placements(designTime.date);
  const gates = [...new Set([...Object.values(personality),...Object.values(design)].map(p=>p.gate))];
  return {
    ...bodygraph(gates),profile:personality.Sun.line+'/'+design.Sun.line,
    personality,design,phoenixGates:[20,34,55,59].filter(g=>gates.includes(g)),approximate
  };
}

const practices = {
  Emotional:'Give one decision a night. Notice which desire remains tomorrow.',
  Sacral:'Ask yourself one yes-or-no question. Notice your first bodily response.',
  Splenic:'Notice your first quiet instinct during one low-stakes choice.',
  'Ego Manifested':'Say your intention aloud. Which promise do you genuinely want to keep?',
  'Ego Projected':'Notice which invitation leaves you willing to commit.',
  'Self Projected':'Talk your choice through. Listen for the direction in your own voice.',
  Environmental:'Discuss one possibility somewhere you feel at ease. Listen to yourself.',
  Lunar:'Revisit one decision across a lunar cycle. Record what shifts.'
};
const experiments = [
  [/music school|piano school|music (?:class|lesson)|teach.{0,14}(?:piano|singing|music)/i,
   'Teach one trial lesson. Which part gives both you and learners energy?', 'Invite three learners to one workshop before committing to a school.'],
  [/choir|choral/i,'Gather a few voices. Which song makes everyone lean in?', 'Invite one singer to choose your next rehearsal piece.'],
  [/music|sing|composer|album|song|musician|pianist/i,'Play one unfinished passage. Which part would you keep developing?', 'Record two versions. Listen tomorrow before choosing which to finish.'],
  [/garden|farm|plant|orchard|grower/i,'Choose one small planting trial before committing a whole season.', 'Compare two small plots. What thrives with the care you can give?'],
  [/school|teach|classroom|student|workshop/i,'Try one activity with a learner. Ask what helped them engage.', 'Invite one learner to teach the idea back in their own words.'],
  [/relationship|partner|marriage|family/i,'Invite one unhurried conversation about a need you usually leave unspoken.', 'Ask what closeness means to each of you this week.'],
  [/business|studio|client|startup|company/i,'Offer one small trial to someone your idea could genuinely serve.', 'Ask one potential customer what they already do about this problem.'],
  [/art|paint|draw|illustrat|design|creativ/i,'Make one study of the idea you keep returning to.', 'Show two sketches. Ask which detail they remember without looking.'],
  [/writ|poet|novel|book/i,'Write one page before deciding what the whole piece needs.', 'Read a paragraph aloud. Which sentence carries the voice you want?']
];
function personalExperiment(focus,followUp=false) {
  if(!focus)return '';
  const match=experiments.find(([pattern])=>pattern.test(focus));
  if(match)return match[followUp?2:1];
  // Keep an unfamiliar ambition in the visitor's own words.
  const words=(focus.match(/(?:dream (?:is|of)|hope to|want to|passionate about|working (?:on|towards?))\s+([^.!?]+)/i)?.[1]||
    focus.replace(/^(?:i am|i'm|i’m)\s+/i,'')).trim().split(/\s+/);
  const phrase=words.slice(0,8).join(' ').replace(/[,.!?;:]+$/,'')+(words.length>8?'…':'');
  return 'You mentioned “'+phrase+'”.\n'+(followUp?'Who could help you try one small version this week?':'What would a one-hour version of that ambition look like?');
}
const strategies={
  Generator:'Notice what life offers, then listen for your bodily response.',
  'Manifesting Generator':'Respond first. Try a small step before committing your full energy.',
  Manifestor:'Tell those affected before acting on an impulse that feels clear.',
  Projector:'Notice who recognizes your contribution and invites your guidance.',
  Reflector:'Give major decisions a lunar cycle and notice your changing perspective.'
};
const lines={
  1:'researching solid foundations',2:'recognizing natural gifts',3:'learning through experiments',
  4:'building trusted relationships',5:'testing practical solutions',6:'learning through lived example'
};
function resonance(chart, gate=chart.phoenixGates[0]) {
  if(!gate)return 'Your birth chart holds none of the four Phoenix gates.\nYou can still explore these themes through your own authority.';
  if(!chart.phoenixGates.includes(gate))return 'Gate '+gate+' belongs to the cycle. It is inactive in your chart.';
  return 'Your Gate '+gate+' echoes the Sleeping Phoenix theme of '+phoenixThemes[gate]+'.';
}
export function localPhoenixReading(chart,focus='') {
  return [
    chart.approximate ? 'Your approximate birth time makes this reading provisional.' : '',
    'Your chart shows a '+chart.profile+' '+chart.type+' with '+chart.authority+' authority.',
    resonance(chart),'In 2027, let your own timing guide one real commitment.',
    personalExperiment(focus),practices[chart.authority]
  ].filter(Boolean).join('\n');
}
export function localPhoenixFollowUp(chart,text,focus) {
  const requested=text.match(/\bgate\s*(20|34|55|59)\b/i);
  if(requested)return resonance(chart,Number(requested[1]))+'\n'+practices[chart.authority];
  if(/profile|\d\/\d/.test(text.toLowerCase())){
    const [a,b]=chart.profile.split('/');
    return 'Your '+chart.profile+' profile combines '+lines[a]+' with '+lines[b]+'.';
  }
  if(/authority|decid|decision|timing|how long|when should/i.test(text))return practices[chart.authority]+'\n'+personalExperiment(focus,true);
  if(/type|strategy|generator|reflector|projector|manifestor/i.test(text))return strategies[chart.type];
  if(/phoenix|cycle|2027|gate|chart/i.test(text))return resonance(chart)+'\n'+strategies[chart.type];
  if(/next|more|that|apply|example|practi|dream|passion|goal|work|career|\bI (?:teach|am|want|hope|love)|school/i.test(text)||experiments.some(([r])=>r.test(text))){
    const topic=experiments.some(([r])=>r.test(text))?text:focus;
    return [personalExperiment(topic,true)||strategies[chart.type],practices[chart.authority]].join('\n');
  }
  return null;
}
