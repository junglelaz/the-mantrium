// Navigation and visible decks share this geometry. Units are world metres.
export const ORB_RADIUS=.65;
// Square side measured from the two original 54-pixel-wide diamond foundations.
export const POLAR_LANDING_WIDTH=54*.14/Math.SQRT2;
export const UNDERPASS_WIDTH=6.55;
export const FLOAT_HEIGHT=1.45;
export const toWorld=([x,z])=>[(x-603)*.14,(z-317)*.14];
const links=[
 [[581.5,181],[623.5,224.5],0,8],
 [[568,237],[524,281],1,5],
 [[680.5,237],[639,282],1,7],
 [[739,336.5],[695.5,295.5],2,8],
 [[682,352.5],[638,395.5],2,4],
 [[624,452.5],[581.5,410],3,6],
 [[525,395],[568,353],4,7],
 [[467.5,296],[510.5,338.5],5,6],
 [[581.5,294],[624,339],0,3]
];
const connectorEdges=[
 [[595,167],[568,195],[610,238],[637,211]],
 [[582,251],[554,223],[510,267],[538,295]],
 [[694,251],[667,223],[625,268],[653,296]],
 [[725,350],[753,323],[709,282],[682,309]],
 [[696,366],[668,339],[624,382],[652,409]],
 [[610,466],[638,439],[595,396],[568,424]],
 [[511,381],[539,409],[582,367],[554,339]],
 [[481,282],[454,310],[497,352],[524,325]],
 [[595,280],[568,308],[610,353],[638,325]]
];
// Distances to each original SVG overpass edge, measured along its lower route.
const overpassEdges=[[2.76454738,2.74753257],[2.81599646,2.67286363],[2.59983495,2.74875316],[2.892841,2.56651701],[2.67304019,2.82647873],[2.70609433,2.72740544],[2.77182236,2.6235477],[2.94068814,2.58176006],[2.59967786,2.94630158]];
export const crossings=links.map(([sa,sb,a,b],id)=>{
 const pa=toWorld(sa),pb=toWorld(sb),length=Math.hypot(pb[0]-pa[0],pb[1]-pa[1]);
 return {id,a,b,overpassEdges:overpassEdges[id],outline:connectorEdges[id].map(toWorld),x:(pa[0]+pb[0])/2,z:(pa[1]+pb[1])/2,dx:(pb[0]-pa[0])/length,dz:(pb[1]-pa[1])/length,half:length/2+4,width:5.15};
});
export function coordinates(c,x,z){const px=x-c.x,pz=z-c.z;return {along:px*c.dx+pz*c.dz,across:-px*c.dz+pz*c.dx}}
// Logo gaps are always the lower route; uninterrupted SVG ribbons pass above.
export const reversedCrossing=c=>false;
export const STAIR_RISE=.4,STAIR_RUN=.5,STAIR_COUNT=10;
export const STEP_BASE=-3.65,STEP_TOP=.35;
export const stepHeight=h=>Math.min(STEP_TOP,STEP_BASE+Math.ceil((h-STEP_BASE-1e-7)/STAIR_RISE)*STAIR_RISE);
export const STAIR_CLEARANCE=.65;
export const stairStart=(c,sign)=>c.overpassEdges?c.overpassEdges[sign<0?0:1]+STAIR_CLEARANCE:c.half-5;
export function lowerProfile(c,d){const u=Math.max(0,Math.min(1,(Math.abs(d)-stairStart(c,d))/(STAIR_RUN*STAIR_COUNT)));return -3.65+STAIR_RISE*STAIR_COUNT*u}
export function tunnelHeight(c,x,z){return lowerProfile(c,coordinates(c,x,z).along)}
const ribbonCrossings=[];
for(const c of crossings){
 for(const id of [c.a,c.b])(ribbonCrossings[id]??=[]).push(c);
}
const noCrossings=[];
const slideAxes=[[1,0],[0,1],[Math.SQRT1_2,Math.SQRT1_2],[Math.SQRT1_2,-Math.SQRT1_2]];
export function ribbonHeight(id,x,z){let h=.35;for(const c of ribbonCrossings[id]||noCrossings){
 const p=coordinates(c,x,z);
 if(Math.abs(p.along)>=c.half-4-.5&&Math.abs(p.along)<=stairStart(c,p.along)+STAIR_RUN*STAIR_COUNT&&Math.abs(p.across)<=c.width/2+1)h=Math.min(h,lowerProfile(c,p.along));
 }
 return h}
export function inPolygon(x,z,points){let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside}
export function templeFloorHeight(t,x,z){
 if(Math.abs(t.x)<20)return .7;
 const sign=Math.sign(t.x),dx=-sign/Math.SQRT2,dz=sign/Math.SQRT2,half=2.625;
 const toward=(x-t.x)*dx+(z-t.z)*dz;
 return Math.max(STEP_TOP-STAIR_RISE,Math.min(STEP_TOP,STEP_TOP-(STAIR_RISE/STAIR_RUN)*(toward-(half-STAIR_RUN))));
}
export function templeApproaches(temples,polygons){
 const approaches=[];
 for(const temple of temples.filter(t=>Math.abs(t.x)<1)){
  const direction=Math.sign(temple.z);
  for(const side of [-1,1]){
   const nx=side/Math.SQRT2,nz=-direction/Math.SQRT2;
   let pathDistance=Infinity;
   for(const polygon of polygons.slice(2))for(let j=0;j<polygon.length;j++){
    const a=polygon[j],b=polygon[(j+1)%polygon.length],ex=b[0]-a[0],ez=b[1]-a[1],ax=a[0]-temple.x,az=a[1]-temple.z,det=nx*ez-nz*ex;
    if(Math.abs(det)<1e-8)continue;
    const distance=(ax*ez-az*ex)/det,u=(ax*nz-az*nx)/det;
    if(distance>3&&u>=0&&u<=1)pathDistance=Math.min(pathDistance,distance);
   }
   if(!Number.isFinite(pathDistance))continue;
   approaches.push({temple,nx,nz,pathDistance});
  }
 }
 return approaches;
}
export function createNavigation(polygons,temples){
 const obstacles=[];
 const approaches=templeApproaches(temples,polygons);
 const sideTemples=temples.filter(t=>Math.abs(t.x)>20);
 const edgeProbes=Array.from({length:64},(_,i)=>[Math.cos(i*Math.PI/32)*ORB_RADIUS,Math.sin(i*Math.PI/32)*ORB_RADIUS]);
 // A point only needs exact containment tests for outlines touching its grid cell.
 const cells=new Map(),cellSize=6;
 function indexOutline(points,id,crossing){
  if(!points.length)return;
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
  const entry={points,id,crossing,minX,maxX,minZ,maxZ};
  for(let i=Math.floor(Math.min(...xs)/cellSize);i<=Math.floor(Math.max(...xs)/cellSize);i++){
   if(!cells.has(i))cells.set(i,new Map());
   const column=cells.get(i);
   for(let j=Math.floor(Math.min(...zs)/cellSize);j<=Math.floor(Math.max(...zs)/cellSize);j++){
    if(!column.has(j))column.set(j,[]);
    column.get(j).push(entry);
   }
  }
 }
 polygons.forEach((p,id)=>indexOutline(p,id,null));
 crossings.forEach(c=>indexOutline(c.outline,100+c.id,c));
 const empty=[];
 const sampleHeights=[];
 function collectSurfaces(x,z,hs){
  hs.length=0;
  const nearby=cells.get(Math.floor(x/cellSize))?.get(Math.floor(z/cellSize))||empty;
  for(const {points,id,crossing,minX,maxX,minZ,maxZ} of nearby){
   if(x<minX||x>maxX||z<minZ||z>maxZ)continue;
   if(!inPolygon(x,z,points))continue;
   const h=crossing?tunnelHeight(crossing,x,z):id<2?.15:ribbonHeight(id-2,x,z);
   hs.push(api.heightTransform?api.heightTransform(x,z,h,id):h);
  }
  // The polar approaches supply a floor only in open space. Where an actual
  // deck exists, keep its height through the descent and under the bridge.
  if(!hs.length)for(const {temple,nx,nz,pathDistance} of approaches){
   const dx=x-temple.x,dz=z-temple.z,along=dx*nx+dz*nz;
   if(along>=0 && along<=pathDistance+.15 && Math.abs(dx*nz-dz*nx)<=1.65){hs.push(.15);break;}
  }
  for(const t of temples){
   const edge=(Math.abs(x-t.x)+Math.abs(z-t.z))*Math.SQRT1_2;
   if(edge<=(Math.abs(t.x)>20?2.625:2.525))hs.push(templeFloorHeight(t,x,z));
   else if(Math.abs(t.x)<1 && edge<=POLAR_LANDING_WIDTH/2)hs.push(.525);
  }
  // Join the short construction seam between the side plinths and their four
  // approach decks. Real deck heights take precedence, including the low stair.
  if(!hs.length)for(const t of sideTemples){
   const dx=x-t.x,dz=z-t.z;
   const u=Math.abs((dx-dz)*Math.SQRT1_2),v=Math.abs((dx+dz)*Math.SQRT1_2);
   if(Math.max(u,v)<=3.2 && Math.min(u,v)<=1.65){
    hs.push(templeFloorHeight(t,x,z));break;
   }
  }
  return hs;
 }
 function surfaces(x,z){return collectSurfaces(x,z,[])}
 function sample(x,z,fromHeight){
  const hs=collectSurfaces(x,z,sampleHeights);
  let nearest,distance=Infinity;
  for(const h of hs){
   const diff=Math.abs(h-fromHeight);
   if(diff<distance){nearest=h;distance=diff;}
  }
  if(distance<.7)return nearest;
  if(distance<FLOAT_HEIGHT+ORB_RADIUS+STAIR_RISE &&
     temples.some(t=>Math.abs(t.x)>20&&Math.hypot(x-t.x,z-t.z)<4.8))return nearest;
 }
 function valid(x,z,fromHeight){const h=sample(x,z,fromHeight);if(h===undefined)return null;
  // Require support around the whole orb, not just its centre.
  for(const [dx,dz] of edgeProbes){if(sample(x+dx,z+dz,h)===undefined)return null}
  for(const edge of edgesAt(x,z))if(edgeGap(edge,x,z,h,ORB_RADIUS)<ORB_RADIUS-1e-8)return null;
  const y=h+FLOAT_HEIGHT;
  if(api.treeCollisions?.occupiedBranches(x,y,z,ORB_RADIUS+.015))return null;
  for(const o of obstacles){if(y+ORB_RADIUS<=o.bottom||y-ORB_RADIUS>=o.top)continue;
   const dx=x-o.x,dz=z-o.z;
   if(o.kind==='box'){const ca=Math.cos(o.angle||0),sa=Math.sin(o.angle||0),lx=dx*ca+dz*sa,lz=-dx*sa+dz*ca;const qx=Math.max(Math.abs(lx)-o.hx,0),qz=Math.max(Math.abs(lz)-o.hz,0);if(qx*qx+qz*qz<(ORB_RADIUS+.04)**2)return null}
   else if(Math.hypot(dx,dz)<o.radius+ORB_RADIUS+.04)return null;
  }
  for(const o of api.orbs){if(o.owner===api.movingOrb)continue;const dy=h+FLOAT_HEIGHT-o.y;if(Math.hypot(x-o.x,z-o.z,dy)<ORB_RADIUS+o.radius+.06)return null;}
  return h;
 }
// Use the same straight outlines as the stone, including the short joins whose
// angles differ slightly from 45 degrees. Shared seams have support on both sides.
 const edgeCells=new Map();
 function indexEdges(points){
  for(let i=0;i<points.length;i++){
   const [ax,az]=points[i],[bx,bz]=points[(i+1)%points.length];
   const length=Math.hypot(bx-ax,bz-az);
   if(length<1e-8)continue;
   const edge={ax,az,tx:(bx-ax)/length,tz:(bz-az)/length,length};
   const margin=ORB_RADIUS+.14;
   for(let ix=Math.floor((Math.min(ax,bx)-margin)/cellSize);ix<=Math.floor((Math.max(ax,bx)+margin)/cellSize);ix++)
    for(let iz=Math.floor((Math.min(az,bz)-margin)/cellSize);iz<=Math.floor((Math.max(az,bz)+margin)/cellSize);iz++){
     const key=ix*65536+iz;
     if(!edgeCells.has(key))edgeCells.set(key,[]);
     edgeCells.get(key).push(edge);
    }
  }
 }
 polygons.forEach(indexEdges);
 crossings.forEach(c=>indexEdges(c.outline));
 for(const {temple,nx,nz,pathDistance} of approaches){
  indexEdges([[0,-1.65],[pathDistance+.15,-1.65],[pathDistance+.15,1.65],[0,1.65]].map(([a,b])=>
   [temple.x+nx*a-nz*b,temple.z+nz*a+nx*b]));
 }
 for(const t of temples){
  const r=(Math.abs(t.x)>20?5.25:POLAR_LANDING_WIDTH)*Math.SQRT1_2;
  indexEdges([[t.x+r,t.z],[t.x,t.z+r],[t.x-r,t.z],[t.x,t.z-r]]);
 }
 function edgesAt(x,z){return edgeCells.get(Math.floor(x/cellSize)*65536+Math.floor(z/cellSize))||empty;}
 function edgeGap(e,x,z,h,maxDistance){
  const dx=x-e.ax,dz=z-e.az;
  const along=Math.max(0,Math.min(e.length,dx*e.tx+dz*e.tz));
  const nx=along*e.tx-dx,nz=along*e.tz-dz;
  const d2=nx*nx+nz*nz;
  if(d2>maxDistance*maxDistance || d2<1e-14)return Infinity;
  const distance=Math.sqrt(d2),across=(distance+.003)/distance;
  return sample(x+nx*across,z+nz*across,h)===undefined?distance:Infinity;
 }
 function slideAlongOutline(state,dx,dz){
  let contact=false,best=1e-12,bx=0,bz=0,bh=state.height;
  for(const e of edgesAt(state.x,state.z)){
   if(edgeGap(e,state.x,state.z,state.height,ORB_RADIUS+.006)===Infinity)continue;
   contact=true;
   const along=dx*e.tx+dz*e.tz;
   if(along*along<=best)continue;
   let sx=e.tx*along,sz=e.tz*along,h=valid(state.x+sx,state.z+sz,state.height);
   if(h===null){
    // Resolve round-off when an exact tangent lands on the polygon test's open edge.
    const inward=Math.sign((state.z-e.az)*e.tx-(state.x-e.ax)*e.tz)*1e-6;
    sx-=e.tz*inward;sz+=e.tx*inward;
    h=valid(state.x+sx,state.z+sz,state.height);
   }
   if(h!==null){best=along*along;bx=sx;bz=sz;bh=h;}
  }
  if(contact){state.x+=bx;state.z+=bz;state.height=bh;}
  return contact;
 }
 // Keep the same lateral position from the first tread through the lower landing.
 // The upper ribbon crosses this footprint too, so match the floor elevation.
 const insetTreadAxis={dx:-Math.SQRT1_2,dz:Math.SQRT1_2};
 const stairLead=ORB_RADIUS;
 const straightTolerance=Math.tan(6*Math.PI/180);
 function stairAt(state){
  for(const c of crossings){
   const x=state.x-c.x,z=state.z-c.z;
   const across=z*c.dx-x*c.dz;
   if(Math.abs(across)>UNDERPASS_WIDTH/2)continue;
   const along=x*c.dx+z*c.dz;
   if(Math.abs(along)>stairStart(c,along)+STAIR_RUN*STAIR_COUNT+stairLead)continue;
   if(Math.abs(state.height-lowerProfile(c,along))<.12)return c;
  }
  for(const t of sideTemples){
   const x=state.x-t.x,z=state.z-t.z;
   const toward=(z-x)*Math.SQRT1_2*Math.sign(t.x);
   if(Math.abs((x+z)*Math.SQRT1_2)<=2.625 &&
      toward>=2.625-STAIR_RUN && toward<=2.625 &&
      Math.abs(state.height-templeFloorHeight(t,state.x,state.z))<.12)return insetTreadAxis;
  }
  return null;
 }
 function move(state,requestedX,requestedZ,owner=null){
  api.movingOrb=owner;
  const count=Math.max(1,Math.ceil(Math.hypot(requestedX,requestedZ)/.12));
  const stepX=requestedX/count,stepZ=requestedZ/count;
  for(let i=0;i<count;i++){
   const stair=owner==='player'?stairAt(state):null;
   let dx=stepX,dz=stepZ;
   if(stair){
    const along=dx*stair.dx+dz*stair.dz,across=dz*stair.dx-dx*stair.dz;
    // A diagonal key chord or slight thumb variation should follow the actual tread normal.
    // A deliberate turn remains unrestricted. No force ever draws the orb toward the centre.
    if(Math.abs(across)<=Math.abs(along)*straightTolerance){
     dx=stair.dx*along;dz=stair.dz*along;
    }
   }
   let h=valid(state.x+dx,state.z+dz,state.height);
   if(h!==null){state.x+=dx;state.z+=dz;state.height=h;continue}
   if(owner !== 'player'){
    h=valid(state.x+dx,state.z,state.height);if(h!==null){state.x+=dx;state.height=h}
    h=valid(state.x,state.z+dz,state.height);if(h!==null){state.z+=dz;state.height=h}
    continue;
   }
   // Finish the safe fraction of this step before trying the edge tangents.
   let lo=0,hi=1,floor=state.height;
   for(let n=0;n<12;n++){
    const mid=(lo+hi)/2, test=valid(state.x+dx*mid,state.z+dz*mid,state.height);
    if(test===null)hi=mid;else{lo=mid;floor=test;}
   }
   state.x+=dx*lo;state.z+=dz*lo;state.height=floor;
   // At a stair rim or another orb, stop on the requested line instead of deflecting sideways.
   if(stair)break;
   const rx=dx*(1-lo),rz=dz*(1-lo);
   if(slideAlongOutline(state,rx,rz))continue;
   let best=0,bestX=0,bestZ=0,bestHeight=floor,tie=false;
   for(const [tx,tz] of slideAxes){
    const travel=rx*tx+rz*tz,score=travel*travel;
    if(score<1e-10 || score<best-1e-10)continue;
    const sx=tx*travel,sz=tz*travel,test=valid(state.x+sx,state.z+sz,floor);
    if(test===null)continue;
    if(Math.abs(score-best)<1e-10){tie=true;continue;}
    best=score;bestX=sx;bestZ=sz;bestHeight=test;tie=false;
   }
   if(!tie){state.x+=bestX;state.z+=bestZ;state.height=bestHeight}

  }api.movingOrb=null;return state;
 }
 const api={surfaces,valid,move,obstacles,orbs:[],movingOrb:null,heightTransform:null};return api;
}

