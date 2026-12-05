import * as T from 'three';

const categories = [['Music','Cannabis','AI','Virtual reality'],['Sports','Wellness','Music'],['Creative','Systems','Operations']];
const projected = new T.Vector3();
const mobile = matchMedia('(pointer:coarse), (max-width:650px)');
const plane = new T.PlaneGeometry(1, 1);
const vertexShader = `
  varying vec2 coord;
  void main(){
    coord=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
  }
`;
function glowMaterial(color, strength, layers) {
  return new T.ShaderMaterial({
    uniforms: { tint: { value: new T.Color(color) }, strength },
    vertexShader,
    fragmentShader: `
      uniform vec3 tint;
      uniform float strength;
      varying vec2 coord;
      void main(){
        ${layers}
        vec3 lightColor=mix(tint,vec3(1.0,.95,.81),core);
        gl_FragColor=vec4(lightColor,strength*clamp(halo+core,0.0,1.0));
        #include <colorspace_fragment>
      }
    `,
    transparent:true, blending:T.AdditiveBlending, depthWrite:false, toneMapped:false
  });
}

export function createTempleSignals(scene, exhibits, index, color) {
  const group = document.createElement('div');
  group.className = index===2?'exhibit-signs service-signs':'exhibit-signs';
  group.hidden = true;
  document.body.append(group);
  const strength = { value: 0 };
  const beam = new T.Mesh(plane,glowMaterial(color,strength,`
    float y=coord.y;
    float x=abs(coord.x-.5)*2.0;
    float width=.23+.6*y;
    float fade=(1.0-smoothstep(.15,1.0,y))*smoothstep(0.0,.07,y);
    float halo=.53*exp(-5.0*x*x/(width*width))*fade;
    float core=.98*exp(-44.0*x*x/(width*width))*fade;
  `));
  const pool = new T.Mesh(plane,glowMaterial(color,strength,`
    float r=length(coord-.5)*2.0;
    float edge=1.0-smoothstep(.76,1.0,r);
    float core=.95*exp(-9.0*r*r)*edge;
    float halo=.65*exp(-3.25*r*r)*edge;
  `));
  pool.rotation.x=-Math.PI/2;
  beam.visible=pool.visible=false;
  scene.add(pool,beam);
  const signs = exhibits.map((exhibit,i) => {
    if (!categories[index]) return null;
    const sign=document.createElement('div');
    const name=document.createElement('strong'),category=document.createElement('span');
    name.textContent=exhibit.label;
    category.textContent=categories[index][i];
    sign.append(name,category);
    group.append(sign);
    return sign;
  });

  let elapsed=0, lit=null;
  const interval=1.24;
  function extinguish() {
    if(lit)lit.proximityLight.intensity=lit.proximity*5;
    lit=null;
    beam.visible=pool.visible=false;
  }
  function hide() {
    group.hidden=true;
    extinguish();
  }
  return {
    hide,
    reset(){elapsed=0;hide();},
    update(camera,dt,ready,reduced) {
      if(!ready){hide();return;}
      elapsed+=dt;
      const slot=Math.floor(elapsed/interval);
      const exhibit=exhibits[slot];
      if(lit!==exhibit && lit)extinguish();
      if(exhibit){
        lit=exhibit;
        const u=elapsed/interval-slot;
        const envelope=T.MathUtils.smoothstep(u,0,.26)*(1-T.MathUtils.smoothstep(u,.34,1));
        strength.value=envelope*(reduced?.52:.95);
        const size=index===3?1.55:1;
        const height=(reduced?3.45:4.6)*Math.sqrt(size);
        beam.visible=pool.visible=true;
        beam.position.set(exhibit.x,.65*size+height/2,exhibit.z);
        beam.rotation.y=Math.atan2(camera.position.x-exhibit.x,camera.position.z-exhibit.z);
        beam.scale.set(3.5*size,height,1);
        pool.position.set(exhibit.x,.085,exhibit.z);
        pool.scale.setScalar(7.2*Math.sqrt(size));
        exhibit.proximityLight.intensity=Math.max(exhibit.proximity*5,18*strength.value);
      }
      group.hidden=!mobile.matches || !categories[index];
      if(!group.hidden){
        signs.forEach((sign,i)=>{
          const e=exhibits[i];
          projected.set(e.x,e.base+1.45,e.z).project(camera);
          sign.hidden=Math.abs(projected.x)>1 || Math.abs(projected.y)>1 || Math.abs(projected.z)>1;
          sign.style.left=(50+50*projected.x)+'%';
          sign.style.top=(50-50*projected.y)+'%';
        });
      }
    }
  };
}
