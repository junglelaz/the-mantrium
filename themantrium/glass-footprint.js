import * as T from 'three';

// These flat glass tiles are the hall's only transmission consumers in r170.
// Only the separate refraction render may omit trees. Nothing in the main
// view, the shadow map, the collision grid or another camera changes.
export function limitGlassPass(scene,hall,tiles,forest){
 if(T.REVISION!=='170'||!hall.viewport)return;
 const surfaces=tiles.children.map(tile=>tile.children[0]);
 const boxes=surfaces.map(()=>new T.Box3()),bounds=new T.Box3();
 const view=new T.Matrix4();
 let prepared=false,valid=false;
 const before=scene.onBeforeRender;
 scene.onBeforeRender=function(...args){prepared=false;before.apply(this,args);};
 function project(box,obj,extra){
  const g=obj.geometry;
  if(!g.boundingBox)g.computeBoundingBox();
  view.multiplyMatrices(hall.matrixWorldInverse,obj.matrixWorld);
  box.copy(g.boundingBox).applyMatrix4(view).expandByScalar(extra);
  if(!(box.max.z < -hall.near))return false;
  box.applyMatrix4(hall.projectionMatrix);
  return Number.isFinite(box.min.x+box.min.y+box.max.x+box.max.y);
 }
 function prepare(rt){
  prepared=true;valid=false;
  // The shader samples at the projected ray exit. Enclose every possible
  // direction, plus a four-texel bicubic footprint at the coarsest mip used.
  const pad=4*Math.pow(2,Math.ceil(.2*Math.log2(rt.width)))+2;
  if(rt.width<64||rt.height<64)return;
  for(let i=0;i<surfaces.length;i++){
   const surface=surfaces[i],m=surface.material,box=boxes[i];
   if(m.roughness>.15||m.thicknessMap||m.roughnessMap||m.normalMap||m.displacementMap)return;
   const reach=m.thickness*surface.matrixWorld.getMaxScaleOnAxis()+.01;
   if(!project(box,surface,reach))return;
   // ClampToEdge can extend edge pixels beyond the visible frame.
   box.min.x=T.MathUtils.clamp(box.min.x,-1,1)-2*pad/rt.width;
   box.max.x=T.MathUtils.clamp(box.max.x,-1,1)+2*pad/rt.width;
   box.min.y=T.MathUtils.clamp(box.min.y,-1,1)-2*pad/rt.height;
   box.max.y=T.MathUtils.clamp(box.max.y,-1,1)+2*pad/rt.height;
  }
  valid=boxes.length>0;
 }
 function needsTree(mesh,rt){
  if(!prepared)prepare(rt);
  // Leaf movement bounded by (0.36 gust + 0.054 flutter) * 1.2 in world units.
  if(!valid||!project(bounds,mesh,.65))return true;
  for(const b of boxes){
   if(bounds.max.x>=b.min.x&&bounds.min.x<=b.max.x&&bounds.max.y>=b.min.y&&bounds.min.y<=b.max.y)return true;
  }
  return false;
 }
 forest.addEventListener('childadded',({child})=>{
  if(!child.userData.treeCollider||child.isInstancedMesh)return;
  let restore=null;
  child.onBeforeRender=function(renderer,world,camera,geometry){
   // r170 temporarily clears the camera viewport during transmission.
   if(camera!==hall||world!==scene||camera.viewport!==undefined)return;
   const rt=renderer.getRenderTarget();
   if(!rt?.texture?.generateMipmaps||rt.samples!==4||needsTree(this,rt))return;
   restore=geometry.drawRange.count;
   geometry.drawRange.count=0;
  };
  child.onAfterRender=function(renderer,world,camera,geometry){
   if(restore!==null){geometry.drawRange.count=restore;restore=null;}
  };
 });
}
