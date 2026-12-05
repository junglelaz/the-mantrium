// Deform the existing room orb in camera space, leaving its world anchor,
// player radius and the projection used by the reader untouched.
export function installLaptopMorph(material) {
  material.uniforms.laptopForm = {value:0};
  material.uniforms.laptopPose = {value:[0,0]};
  const projection = 'gl_Position=projectionMatrix*modelViewMatrix*vec4(distorted,1.);';
  const position = `
    vec4 view = modelViewMatrix * vec4(distorted, 1.);
    if (laptopForm > 0.) {
      vec3 center = modelViewMatrix[3].xyz;
      vec3 ray = view.xyz - center;
      float radius = length(ray);
      vec3 dir = ray / max(radius, .00001);
      vec3 box = dir / max(max(abs(dir.x), abs(dir.y)), abs(dir.z));
      // Round the prism's shoulders, then bend its lower half into the deck.
      box = mix(box, dir, .14);
      float lift = smoothstep(.18,.80,laptopForm);
      float upper = max(0.,box.y), lower = max(0.,-box.y);
      vec3 book = vec3(.83*box.x,
        -.31 + upper*(.24+.78*lift) - lower*(.24+.08*lift),
        .045*box.z + lower*(.12+.84*lift));
      vec2 cs = cos(laptopPose), sn = sin(laptopPose);
      book.xz = vec2(cs.y*book.x + sn.y*book.z, -sn.y*book.x + cs.y*book.z);
      book.yz = vec2(cs.x*book.y - sn.x*book.z, sn.x*book.y + cs.x*book.z);
      view.xyz = center + radius*mix(dir,book,smoothstep(0.,.76,laptopForm));
    }
    gl_Position = projectionMatrix * view;`;
  material.vertexShader = 'uniform float laptopForm; uniform vec2 laptopPose;\n' +
    material.vertexShader.replace(projection, position);
  material.fragmentShader = 'uniform float laptopForm;\n' +
    material.fragmentShader.replace(/}\s*$/, 'gl_FragColor.a *= 1. - smoothstep(.52,.92,laptopForm); }');
}
