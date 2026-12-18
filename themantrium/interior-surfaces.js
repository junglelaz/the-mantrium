import * as T from 'three';
const loader=new T.TextureLoader();
function texture(name,colour=false){const t=loader.load('public/nature/'+name+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;if(colour)t.colorSpace=T.SRGBColorSpace;return t;}
// Identical sampling and colour encoding inside and outside the temples.
let stoneMap,stoneNormal,stoneRough;
export function shareTempleStone(m){stoneMap=m.color;stoneNormal=m.normal;stoneRough=m.roughness;}
const marbleMap=texture('marble-color',true),marbleNormal=texture('marble-normal'),marbleRough=texture('marble-rough');
const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d');for(let y=0;y<128;y++){const v=155+Math.round(Math.sin(y*32.13)*19);ctx.fillStyle=`rgb(${v},${v},${v})`;ctx.fillRect(0,y,128,1)}const brushed=new T.CanvasTexture(canvas);brushed.wrapS=brushed.wrapT=T.RepeatWrapping;
export function interiorMaterials(colour){return {stone:new T.MeshStandardMaterial({color:'#aeb9ac',map:stoneMap,normalMap:stoneNormal,normalScale:new T.Vector2(.28,.28),roughnessMap:stoneRough,roughness:.9}),floor:new T.MeshStandardMaterial({color:'#b9c2b4',map:marbleMap,normalMap:marbleNormal,normalScale:new T.Vector2(.16,.16),roughnessMap:marbleRough,roughness:.8}),metal:new T.MeshStandardMaterial({color:colour,metalness:.55,roughness:.38,roughnessMap:brushed,bumpMap:brushed,bumpScale:.012})};}
export function stoneUV(g){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;if(!uv||!n)return g;for(let i=0;i<p.count;i++){const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i));uv.setXY(i,(y>x&&y>z?p.getX(i):x>z?p.getZ(i):p.getX(i))*.22,(y>x&&y>z?p.getZ(i):p.getY(i))*.22);}uv.needsUpdate=true;return g;}
