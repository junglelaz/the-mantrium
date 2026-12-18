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
    ...bodygraph(gates),gateCenters:Object.fromEntries(gateCenter),profile:personality.Sun.line+'/'+design.Sun.line,
    personality,design,phoenixGates:[20,34,55,59].filter(g=>gates.includes(g)),approximate
  };
}

