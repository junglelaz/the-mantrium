import * as T from 'three';

// Four thresholds share geometry, a draw call and a shader. Only their
// individual glow values change as the orb crosses the floor.
export function createExitTiles(scene, glow) {
  const geometry = new T.BoxGeometry(2.6, .04, 1);
  const levels = new T.InstancedBufferAttribute(new Float32Array(4), 1);
  levels.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('exitLight', levels);
  const material = glow.clone();
  material.color.multiplyScalar(.68);
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute float exitLight; varying float vExitLight;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvExitLight = exitLight;');
    shader.fragmentShader = 'varying float vExitLight;\n' +
      shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance *= 0.22 + 3.3 * vExitLight;
        totalEmissiveRadiance += vec3(0.4) * vExitLight * vExitLight;`);
  };
  const tiles = new T.InstancedMesh(geometry, material, 4);
  const pose = new T.Object3D();
  const centres = [];
  for (let i = 0; i < tiles.count; i++) {
    const angle = i * Math.PI / 2;
    pose.position.set(Math.sin(angle) * 10, .03, Math.cos(angle) * 10);
    pose.rotation.y = angle;
    pose.updateMatrix();
    tiles.setMatrixAt(i, pose.matrix);
    centres.push(pose.position.clone());
  }
  scene.add(tiles);
  return (x, z, dt, enabled) => {
    let changed = false;
    for (let i = 0; i < centres.length; i++) {
      const distance = Math.hypot(x - centres[i].x, z - centres[i].z);
      const target = enabled ? 1 - T.MathUtils.smoothstep(distance, 1.15, 4.7) : 0;
      const previous = levels.getX(i);
      const next = Math.abs(target - previous) < .0005 ? target : T.MathUtils.damp(previous, target, 6, dt);
      const value = Math.fround(next);
      if (value !== previous) {
        levels.setX(i, value);
        changed = true;
      }
    }
    if (changed) levels.needsUpdate = true;
  };
}
