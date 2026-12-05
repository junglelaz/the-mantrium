import {crossings, lowerProfile, stairStart, FLOAT_HEIGHT, STAIR_RISE, STAIR_RUN, STAIR_COUNT, STEP_TOP, UNDERPASS_WIDTH} from './navigation.js?v=spacing237';

// The rendered centre follows one sightline through the walkable surface on
// both landings and stairs. Only its depth on that sightline needs to change.
export function placeHallOrb(position,camera,height,hoverFloor,stair,blend) {
 const x=position.x,z=position.z,eye=camera.y-height;
 if(eye<=FLOAT_HEIGHT || blend<=0)return 1;
 const rayX=(camera.x-x)/eye*blend, rayZ=(camera.z-z)/eye*blend;
 let rise=position.y-height;
 if(stair>0 && rise>0){
  for(const c of crossings){
   const dx=x-c.x,dz=z-c.z;
   const across=Math.abs(dz*c.dx-dx*c.dz);
   if(across>UNDERPASS_WIDTH/2+.5)continue;
   const along=dx*c.dx+dz*c.dz;
   const sign=Math.sign(along),start=stairStart(c,sign);
   if(Math.abs(along)<start-1.5||Math.abs(along)>start+STAIR_COUNT*STAIR_RUN+1)continue;
   const floor=lowerProfile(c,along);
   if(Math.abs(height-floor)>.5)continue;
   const gradient=(rayX*c.dx+rayZ*c.dz)*sign*STAIR_RISE/STAIR_RUN;
   if(gradient<=0)continue;
   const hover=position.y-hoverFloor;
   const cap=STEP_TOP+hover-height;
   const treadAllowance=STAIR_RISE;
   const startHeight=STEP_TOP-STAIR_RISE*STAIR_COUNT+(Math.abs(along)-start)*STAIR_RISE/STAIR_RUN;
   const clearance=hover+treadAllowance+startHeight-height;
   const needed=gradient<1 ? clearance/(1-gradient) : cap;
   rise=Math.max(rise,Math.min(cap,needed));
  }
 }
 position.set(x+rayX*rise,height+rise,z+rayZ*rise);
 // Perspective sizing follows the same ground footprint at every depth.
 return 1-blend*rise/eye;
}
