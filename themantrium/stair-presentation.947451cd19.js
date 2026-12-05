import {MathUtils} from 'three';
import {crossings, lowerProfile, stairStart, STAIR_RUN, STAIR_COUNT, STAIR_RISE, STEP_BASE, STEP_TOP, UNDERPASS_WIDTH} from './navigation.js?v=spacing237';

// Fade the flat-deck perspective correction out on the lower route of each crossing.
export function stairInfluence(x,z,height,temples) {
 let influence=0;
 for(const crossing of crossings){
  const dx=x-crossing.x,dz=z-crossing.z;
  const across=Math.abs(dz*crossing.dx-dx*crossing.dz);
  if(across>=UNDERPASS_WIDTH/2+1.5)continue;
  const along=dx*crossing.dx+dz*crossing.dz;
  const pastLanding=Math.abs(along)-stairStart(crossing,along)-STAIR_RUN*STAIR_COUNT;
  if(pastLanding>=2)continue;
  const aboveRoute=height-lowerProfile(crossing,along);
  if(aboveRoute>=1.2)continue;
  const widthWeight=1-MathUtils.smoothstep(across,UNDERPASS_WIDTH/2,UNDERPASS_WIDTH/2+1.5);
  const endWeight=1-MathUtils.smoothstep(pastLanding,0,2);
  const deckWeight=1-MathUtils.smoothstep(aboveRoute,.4,1.2);
  influence=Math.max(influence,widthWeight*endWeight*deckWeight);
  if(influence===1)return 1;
 }
 // The two side temples have a single inset tread at their entrances.
 for(const site of temples){
  if(Math.abs(site.x)<20)continue;
  const dx=x-site.x,dz=z-site.z,sign=Math.sign(site.x);
  const across=Math.abs(dx+dz)*Math.SQRT1_2;
  const along=(dz-dx)*sign*Math.SQRT1_2;
  const fromTread=Math.abs(along-(2.625-STAIR_RUN/2));
  if(across>=3.5||fromTread>=1.6)continue;
  influence=Math.max(influence,(1-MathUtils.smoothstep(across,2.625,3.5))*
   (1-MathUtils.smoothstep(fromTread,STAIR_RUN/2,1.6)));
 }
 return influence;
}

// The stone is built as horizontal treads above the continuous walkable ramp.
export function stairHoverFloor(height,smoothedHeight,influence) {
 const rise=STAIR_RISE*MathUtils.smoothstep(height,STEP_BASE,STEP_BASE+STAIR_RISE);
 const clearance=Math.min(STEP_TOP,height+rise);
 return smoothedHeight+influence*Math.max(0,clearance-smoothedHeight);
}
