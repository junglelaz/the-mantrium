import {FLOAT_HEIGHT} from './navigation.js?v=spacing237';
import {hallHoverFloor,sanctumHoverFloor} from './stair-presentation.947451cd19.js';

const gap=.055;
const directions=Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)]);
// Keep a lane clear even when one orb is bobbing, but let two paths cross on separate decks.
export function obstructs(x,y,z,r,bodies) {
 for(const b of bodies){
  const limit=r+b.radius+gap;
  if(Math.abs(y-b.y)<limit+.25 && (x-b.x)**2+(z-b.z)**2<limit*limit)return true;
 }
 return false;
}

export function createOrbLayout(navigation,temples,secret) {
 const supports=[];
 function floor(zone,room,x,z,h,relocated) {
  if(zone==='hall'){
   if(secret.state.radius.value>0 && x*x+z*z<secret.state.radius.value**2)return null;
   const hs=navigation.surfaces(x,z,supports);
   if(!hs.length)return null;
   let nearest=hs[0];
   for(let i=1;i<hs.length;i++)if(Math.abs(hs[i]-h)<Math.abs(nearest-h))nearest=hs[i];
   // Moving sideways to make space must not put an orb through a wall or onto another deck.
   if(relocated && (Math.abs(nearest-h)>.8 || navigation.valid(x,z,nearest,true)===null))return null;
   return nearest;
  }
  if(zone==='secret'){
   const radius=Math.hypot(x,z);
   if(radius>=9.1 || radius<1.1)return null;
   return secret.floorHeight(x,z);
  }
  if(Math.abs(x)>9.2||Math.abs(z)>9.2 || (relocated&&room?.exhibits.some(e=>(x-e.x)**2+(z-e.z)**2<1.95**2)))return null;
  return 0;
 }

 function place(actor,zone,room,x,h,z,r,bodies,npc=false) {
  const mesh=actor.mesh,previous=actor.lastPlacement;
  const hover=npc?(actor.hoverOffset??1.6):r+.035;
  function fit(px,pz,relocated){
   // Guru occupies the fixed raised dais at the centre of the Sanctum.
   const ground=npc&&zone==='secret'&&!relocated?h:floor(zone,room,px,pz,h,relocated);
   if(ground===null)return false;
   // Keep shadows and the visible mesh together. Physical support below
   // still uses ground, including when making room for another visitor.
   const visual=zone==='hall'?hallHoverFloor(px,pz,ground,temples,npc?0:.8)
    :zone==='secret'&&!npc?sanctumHoverFloor(px,pz):ground;
   const y=visual+hover;
   if(obstructs(px,y,pz,r,bodies))return false;
   mesh.position.set(px,y,pz);
   if(npc){actor.state.x=px;actor.state.z=pz;actor.state.height=ground;}
   const p=actor.lastPlacement??(actor.lastPlacement={});
   p.x=px;p.z=pz;p.y=y;p.collisionY=ground+FLOAT_HEIGHT;p.radius=r;
   bodies.push(p);
   return true;
  }
  if(fit(x,z,false))return true;
  if(previous && (previous.x-x)**2+(previous.z-z)**2<2.8**2 && fit(previous.x,previous.z,true))return true;
  // Prefer the smallest displacement from the incoming path when approaching another orb.
  for(const b of bodies){
   const dx=x-b.x,dz=z-b.z,length=Math.hypot(dx,dz),distance=r+b.radius+gap+.002;
   if(length>1e-6 && length<distance && fit(b.x+dx/length*distance,b.z+dz/length*distance,true))return true;
  }
  for(const distance of [.7,1.38,2.05,2.75,3.45]){
   for(const [dx,dz] of directions)if(fit(x+dx*distance,z+dz*distance,true))return true;
  }
  return false;
 }
 return {place};
}
