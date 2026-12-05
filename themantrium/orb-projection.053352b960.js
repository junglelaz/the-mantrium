// On a staircase the rendered orb hovers vertically above its physical footprint.
// The existing landing blend eases out the flat-deck camera correction before the first tread.
export function placeHallOrb(position,camera,height,stair,blend){
 const flatBlend=(1-stair)*blend;
 const eye=camera.y-height;
 if(flatBlend<=0 || eye<=position.y-height)return 1;
 const fraction=flatBlend*(position.y-height)/eye;
 position.x+=(camera.x-position.x)*fraction;
 position.z+=(camera.z-position.z)*fraction;
 return 1-fraction;
}
