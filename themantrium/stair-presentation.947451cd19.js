import {MathUtils} from 'three';
import {crossings, lowerProfile, stairStart, STAIR_RUN, STAIR_COUNT, STAIR_RISE, STEP_BASE, STEP_TOP, UNDERPASS_WIDTH} from './navigation.js?v=spacing237';

// A ramp with rounded joins. Position and slope match at both ends, even
// when reversing or pausing. No time integration or per-orb state needed.
function positive(t,edge) {
 if(t<=-edge)return 0;
 if(t>=edge)return t;
 return (t+edge)*(t+edge)/(4*edge);
}
function ramp(t,length,edge) {
 if(t>=length+edge)return 1;
 return (positive(t,edge)-positive(t-length,edge))/length;
}

// The ground used for navigation stays untouched. Advance the visual rise
// just enough to clear the stone. Low-flying visitors need more lead than
// the higher player and guides. Ease the joins before and after each flight.
export function hallHoverFloor(x,z,height,temples,lead=STAIR_RUN,baseline=height) {
 let floor=baseline;
 const length=STAIR_RUN*STAIR_COUNT;
 if(height<=STEP_TOP+1e-6)for(const c of crossings){
  const dx=x-c.x,dz=z-c.z,across=Math.abs(dz*c.dx-dx*c.dz);
  if(across>=UNDERPASS_WIDTH/2+1.5)continue;
  const along=dx*c.dx+dz*c.dz;
  const travel=Math.abs(along)-stairStart(c,along);
  if(travel>=length+1.5||travel<=-2)continue;
  // Coincident decks and the lowering bridge must keep their own height.
  const delta=Math.abs(height-lowerProfile(c,along));
  if(delta>=STAIR_RISE)continue;
  const influence=(1-MathUtils.smoothstep(delta,0,STAIR_RISE))*
    (1-MathUtils.smoothstep(across,UNDERPASS_WIDTH/2,UNDERPASS_WIDTH/2+1.5))*
    (1-MathUtils.smoothstep(travel-length,0,1.5))*MathUtils.smoothstep(travel,-2,-1.2);
  const glide=STEP_BASE+STAIR_RISE*STAIR_COUNT*ramp(travel+lead,length,.35);
  floor=MathUtils.lerp(baseline,glide,influence);
  if(influence===1)break;
 }
 for(const site of temples){
  const dx=x-site.x,dz=z-site.z;
  const edge=(Math.abs(dx)+Math.abs(dz))*Math.SQRT1_2;
  if(Math.abs(site.x)>20){
   // The inset threshold joins the side of a lower flight, across a seam.
   if(edge<4.35 && (dz-dx)*Math.sign(site.x)>0){
    // Only the open approach joins the landing. The adjoining underpass
    // and the lower part of its parallel stair must stay below the arch.
    const join=MathUtils.lerp(-2.5,-1.94,MathUtils.smoothstep(edge,3.05,3.54));
    const approach=MathUtils.smoothstep(height,STEP_BASE,join);
    floor=MathUtils.lerp(floor,STEP_TOP,approach*ramp(4.15-edge,1,.20));
   }
  }else if(edge<4 && height>=.15){
   // The two polar landings have a thin rim and a second raised platform.
   floor=MathUtils.lerp(.7,baseline,MathUtils.smoothstep(edge,2.65,4));
  }
 }
 return floor;
}

// A single arc over the concentric Sanctum steps, level on Guru's dais.
export function sanctumHoverFloor(x,z) {
 return -62+1.21*ramp(3.4-Math.hypot(x,z),2,.25);
}
