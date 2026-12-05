import * as T from 'three';

const categories = [['Music','Cannabis','AI','Virtual reality'],['Sports','Wellness','Music'],['Creative','Systems','Operations']];
const projected = new T.Vector3();
const mobile = matchMedia('(pointer:coarse), (max-width:650px)');

export function createTempleSignals(scene, exhibits, index, color) {
  const group = document.createElement('div');
  group.className = index===2?'exhibit-signs service-signs':'exhibit-signs';
  group.hidden = true;
  document.body.append(group);
  const geometry = new T.RingGeometry(1, 1.06, 64);
  const entries = exhibits.map((exhibit,i) => {
    let sign = null;
    if (categories[index]) {
      sign = document.createElement('div');
      const name = document.createElement('strong'), category = document.createElement('span');
      name.textContent = exhibit.label;
      category.textContent = categories[index][i];
      sign.append(name, category);
      group.append(sign);
    }
    const ring = new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide}));
    ring.rotation.x = -Math.PI/2;
    ring.position.set(exhibit.x,.09,exhibit.z);
    ring.visible = false;
    scene.add(ring);
    return {exhibit,ring,sign};
  });
  let elapsed = 0;
  function hide() {
    group.hidden = true;
    for (const {ring} of entries) ring.visible = false;
  }
  return {
    hide,
    reset() { elapsed = 0; hide(); },
    update(camera, dt, ready, reduced) {
      if (!ready) { hide(); return; }
      elapsed += dt;
      group.hidden = !mobile.matches || !categories[index];
      for (const [i,{exhibit,ring,sign}] of entries.entries()) {
        const t = elapsed - i*.88;
        ring.visible = t>=0 && t<.86;
        if (ring.visible) {
          ring.scale.setScalar((index===3?1.7:1.22) + (reduced?0:t*2.15));
          ring.material.opacity = .82*Math.sin(Math.PI*t/.86);
        }
        if (!group.hidden && sign) {
          projected.set(exhibit.x,exhibit.base+1.45,exhibit.z).project(camera);
          sign.hidden = Math.abs(projected.x)>1 || Math.abs(projected.y)>1 || Math.abs(projected.z)>1;
          sign.style.left = (50+50*projected.x)+'%';
          sign.style.top = (50-50*projected.y)+'%';
        }
      }
    }
  };
}
