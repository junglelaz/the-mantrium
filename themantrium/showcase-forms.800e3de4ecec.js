// The same sphere supplies all four silhouettes. Match the DOM frames in
// projected space, without moving the player's orb or changing its radius.
export function installShowcaseMorph(material) {
  const uniforms=material.uniforms;
  uniforms.formWeights={value:new Float32Array(3)};
  uniforms.formYaw={value:new Float32Array(3)};
  uniforms.formPitch={value:new Float32Array(3)};
  uniforms.formSizes={value:new Float32Array(4)};
  uniforms.formLens={value:3};
  uniforms.laptopOffset={value:0};
  uniforms.caseSpread={value:new Float32Array([0,1,0])};
  uniforms.detailOpacity={value:0};
  const helpers=`
    uniform vec3 formWeights,formPitch,formYaw,caseSpread;
    uniform vec4 formSizes;
    uniform float formLens,laptopOffset;
    vec3 rotateForm(vec3 p,float pitch,float yaw) {
      vec2 c=cos(vec2(pitch,yaw)),s=sin(vec2(pitch,yaw));
      p.xz=vec2(c.y*p.x+s.y*p.z,-s.y*p.x+c.y*p.z);
      p.yz=vec2(c.x*p.y-s.x*p.z,s.x*p.y+c.x*p.z);
      return p;
    }
    vec3 roundedFrame(vec3 cube,vec3 halfSize,float corner) {
      vec3 p=cube*halfSize;
      vec2 edge=halfSize.xy-vec2(corner);
      vec2 over=max(abs(p.xy)-edge,vec2(0.));
      p.xy=sign(p.xy)*(min(abs(p.xy),edge)+over*min(1.,corner/max(length(over),.00001)));
      return p;
    }
    vec2 projectFrame(vec3 p) {return p.xy*formLens/max(.1,formLens-p.z);}
  `;
  const position=`
    vec4 view=modelViewMatrix*vec4(distorted,1.);
    gl_Position=projectionMatrix*view;
    float formed=dot(formWeights,vec3(1.));
    if(formed>0.) {
      vec3 center=modelViewMatrix[3].xyz;
      vec3 ray=view.xyz-center;
      float radius=max(length(ray),.00001);
      vec3 dir=ray/radius;
      vec3 cube=dir/max(max(abs(dir.x),abs(dir.y)),abs(dir.z));
      vec2 hull=vec2(0.);
      if(formWeights.x>0.) {
        float w=formSizes.x,h=w/1.4,upper=max(0.,cube.y),lower=max(0.,-cube.y);
        float deck=1.72*h*lower,depth=.945519*deck;
        float lens=12.4*w, f=lens/max(.01,lens-depth);
        vec3 laptop=vec3(.88*w*cube.x*f, -.53*h+1.51*h*upper-.325568*deck*f,depth*f+.01*cube.z);
        hull+=formWeights.x*(rotateForm(laptop,formPitch.x,formYaw.x).xy+vec2(0.,laptopOffset));
      }
      if(formWeights.y>0.) {
        float h=formSizes.y,w=h*71.9/150.;
        vec3 phone=roundedFrame(cube,vec3(w,h,w*8.75/71.9),w*2.*11.7/71.9);
        hull+=formWeights.y*projectFrame(rotateForm(phone,formPitch.y,formYaw.y));
      }
      if(formWeights.z>0.) {
        float w=formSizes.z;
        vec3 casing=roundedFrame(cube,vec3(w,w*125./142.,formSizes.w),.022*w);
        if(caseSpread.x>0.) {
          vec3 hinged=rotateForm(casing+vec3(w,0.,0.),0.,-caseSpread.x)-vec3(w,0.,0.);
          casing=mix(casing,hinged,smoothstep(-.94,.94,cube.z));
          casing=casing*caseSpread.y+vec3(2.*w*caseSpread.z,0.,0.);
        }
        hull+=formWeights.z*projectFrame(rotateForm(casing,formPitch.z,formYaw.z));
      }
      // The UI tracks the silhouette centre of a perspective-projected sphere.
      vec3 anchor=center;
      anchor.xy*=center.z*center.z/max(.0001,center.z*center.z-radius*radius);
      vec4 clip=projectionMatrix*vec4(anchor,1.);
      vec2 unit=vec2(projectionMatrix[0][0],projectionMatrix[1][1])*radius/-center.z;
      gl_Position.xy=(1.-formed)*gl_Position.xy+(formed*clip.xy/clip.w+unit*hull)*gl_Position.w;
    }`;
  material.vertexShader=helpers+material.vertexShader.replace(
    'gl_Position=projectionMatrix*modelViewMatrix*vec4(distorted,1.);',position);
  material.fragmentShader='uniform float detailOpacity;\n'+material.fragmentShader.replace(/}\s*$/,'gl_FragColor.a *= 1.-detailOpacity; }');
}

const slots={laptop:0,phone:1,jewel:2};
const radians=Math.PI/180;
function smooth(t){t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);}

export function createShowcaseMorph(root) {
  const velocity=new Float64Array(3);
  let material, moving=false,target='orb',detail=0,lastDetail=-1,lastArt=-1,previousModel;
  let caseOpen=false,caseAngle=0,caseScale=1,caseShift=0,laptopWebsite=false;
  return function update(orb,wanted,mounted,model,website,pitch,yaw,angles,dt,instant,diameter){
    if(orb.material!==material){
      if(material){
        material.uniforms.formWeights.value.fill(0);
        material.uniforms.detailOpacity.value=0;
        material.visible=true;
      }
      material=orb.material;velocity.fill(0);target='orb';moving=false;detail=0;
      caseOpen=false;caseAngle=caseShift=0;caseScale=1;
      previousModel=null;
    }
    if(wanted!==target){target=wanted;moving=true;}
    const u=material.uniforms,weights=u.formWeights.value;
    // The analytic critically damped step retains velocity on interruption and
    // has the same trajectory at 30, 60 or 120 fps. The weights sum to one
    // throughout a direct device-to-device handoff (zero sphere contribution).
    if(moving){
      moving=false;
      const omega=8.8,decay=Math.exp(-omega*dt);
      for(let i=0;i<3;i++){
        const end=Number(slots[target]===i),offset=weights[i]-end;
        const next=velocity[i]+omega*offset;
        let value=end+(offset+next*dt)*decay;
        let speed=(velocity[i]-omega*next*dt)*decay;
        if(instant || (Math.abs(value-end)<.0002 && Math.abs(speed)<.002)){
          value=end;speed=0;
        }else moving=true;
        weights[i]=value;velocity[i]=speed;
      }
    }
    if(previousModel!==model){
      detail=0;previousModel=model;
      if(mounted==='jewel'){caseOpen=false;caseAngle=caseShift=0;caseScale=1;}
    }
    const weight=weights[slots[mounted]]||0;
    const desired=smooth((weight-.72)/.275);
    detail=(!mounted || instant)?desired:detail+Math.max(-dt*12,Math.min(dt*12,desired-detail));
    const opacity=Math.round(detail*1000)/1000;
    if(opacity!==lastDetail){
      root.style.setProperty('--form-detail',opacity);lastDetail=opacity;
    }
    u.detailOpacity.value=detail;material.visible=detail<1;
    const art=Math.round(smooth((.60-weights[0]-weights[1]-weights[2])/.60)*1000)/1000;
    if(art!==lastArt){root.style.setProperty('--orb-content',art);lastArt=art;}
    if(wanted==='laptop')laptopWebsite=website;
    if(mounted==='jewel') {

      // Read the hinge only when leaving, including departures mid-fold.
      if(target!=='jewel' && caseOpen) {
        const lid=model.querySelector('.doap-lid'),spread=model.querySelector('.doap-spread');
        const transform=new DOMMatrixReadOnly(getComputedStyle(lid).transform);
        const layout=new DOMMatrixReadOnly(getComputedStyle(spread).transform);
        caseAngle=Math.abs(Math.atan2(transform.m13,transform.m11));
        caseScale=layout.a;caseShift=layout.e/Math.max(1,spread.offsetWidth);
        caseOpen=false;
      }else if(target==='jewel'){
        caseOpen=true;
        caseAngle=caseShift=0;caseScale=1;
      }
    }
    if(!material.visible || !(weights[0]||weights[1]||weights[2]) || !diameter)return;
    const across=innerWidth,down=innerHeight,vmin=Math.min(across,down);
    // diameter is the DOM orb's diameter in pixels, i.e. 1.87 projected radii.
    const radius=diameter/1.87, half=.5/radius,sizes=u.formSizes.value;
    sizes[0]=half*Math.min((laptopWebsite?1:1.14)*diameter,.94*across);
    sizes[1]=half*Math.min(1.15*diameter,.78*down);
    sizes[2]=half*Math.min(.91*diameter,.84*across);
    sizes[3]=half*Math.max(10,Math.min(18,.017*vmin));
    u.formLens.value=Math.max(540,Math.min(1000,.84*vmin))/radius;
    u.laptopOffset.value=(laptopWebsite?-.0075:.04)*1.87;
    const p=u.formPitch.value,y=u.formYaw.value,spread=u.caseSpread.value;
    p[0]=-pitch*radians;y[0]=yaw*radians;
    p[1]=(2-angles.phone.pitch)*radians;y[1]=(-13+angles.phone.yaw)*radians;
    p[2]=(2-angles.jewel.pitch)*radians;y[2]=(-11+angles.jewel.yaw)*radians;
    spread[0]=caseAngle;spread[1]=caseScale;spread[2]=caseShift;
  };
}
