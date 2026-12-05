import * as T from 'three';
import {emblemShapes} from './case-study-outlines.e763843267.js';
const textures=new T.TextureLoader();
// The source 3PM animation uses an icosahedron with one subdivision and a -0.5 radian tilt.
export function create3PMEmblem(){
 const group=new T.Group(),geometry=new T.IcosahedronGeometry(1.13,1);
 const solid=new T.Mesh(geometry,new T.MeshStandardMaterial({color:'#d5b777',metalness:.72,roughness:.28,flatShading:true}));solid.rotation.z=-.5;group.add(solid);
 return group;
}
export function createBrandEmblem(name){
 const group=new T.Group();group.userData.emblem=true;
 const colours={nature:'#a6c1a7',football:'#e5eced',jungle:'#c8bea5'};
 const face=new T.MeshStandardMaterial({color:colours[name],emissive:colours[name],emissiveIntensity:.8,metalness:.38,roughness:.34});
 const edge=new T.MeshStandardMaterial({color:'#30474b',emissive:'#44605e',emissiveIntensity:.17,metalness:.7,roughness:.3});
 const size=name==='jungle'?2.65:2.35;
 const shapes=emblemShapes[name].map(({outline,holes})=>{
  const s=new T.Shape(outline.map(p=>new T.Vector2(...p)));
  s.holes=holes.map(h=>new T.Path(h.map(p=>new T.Vector2(...p))));return s;
 });
 const geo=new T.ExtrudeGeometry(shapes,{depth:.075,bevelEnabled:true,bevelThickness:.012,bevelSize:.008,bevelSegments:3,steps:1,curveSegments:2});
 geo.translate(0,0,-.0375);geo.scale(size,size,size);
 const mesh=new T.Mesh(geo,[face,edge]);if(name==='nature')mesh.position.x=.355;
 group.add(mesh);
 if(name==='jungle'||name==='nature'){
  const map=textures.load('public/emblems/'+name+'.webp');map.colorSpace=T.SRGBColorSpace;
  // UVs follow the traced bounds so the artwork sits on the actual extruded silhouette.
  geo.computeBoundingBox();const b=geo.boundingBox,uv=geo.attributes.uv,p=geo.attributes.position;const bevel=.008*size;
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-b.min.x-bevel)/(b.max.x-b.min.x-2*bevel),(p.getY(i)-b.min.y-bevel)/(b.max.y-b.min.y-2*bevel));
  face.map=map;
  // Preserve linework while bringing the bright source pigments into the temple's mineral palette.
  face.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float ink=dot(diffuseColor.rgb,vec3(.299,.587,.114));
   float relief=smoothstep(.045,.74,ink);
   diffuseColor.rgb=mix(vec3(.035,.070,.067),vec3(.98,.94,.78),relief);`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   totalEmissiveRadiance*=mix(.045,1.05,relief);`);};
  face.customProgramCacheKey=()=> 'temple-emblem-mineral-v3';
 }
 return group;
}
