// Correct the perspective elongation of an off-axis sphere only when it fills
// a substantial part of the view. Keep the same projected centre as the media.
export function installRoundSilhouette(material, morphs = false) {
  const sphereWeight = morphs ? 'clamp(1.-dot(formWeights,vec3(1.)),0.,1.)' : '1.';
  const vertex = `
    vOrbCircle=vec3(0.);
    vec3 orbCenter=(modelViewMatrix*vec4(bumpOffset.x,0.,bumpOffset.y,1.)).xyz;
    float orbDepth=-orbCenter.z;
    float orbRadius=length(mat3(modelViewMatrix)*position);
    if(orbDepth>1.02*orbRadius) {
      float closeUp=smoothstep(.055,.20,projectionMatrix[1][1]*orbRadius/orbDepth);
      float spherePart=${sphereWeight};
      float roundness=closeUp*(1.-smoothstep(.001,.12,glitch));
      if(roundness*spherePart>.0001) {
        vec4 orbView=modelViewMatrix*vec4(distorted,1.);
        vec4 originalClip=projectionMatrix*orbView;
        float tangentDepth=sqrt(orbDepth*orbDepth-orbRadius*orbRadius);
        vec2 focal=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
        vec2 circle=(orbView.xy-orbCenter.xy)*tangentDepth/(-orbView.z*orbRadius);
        vec2 anchor=focal*orbCenter.xy*orbDepth/(tangentDepth*tangentDepth);
        // Extend only the raster footprint. The analytic circle below owns
        // its edge, including pixels between projected triangle vertices.
        vec2 roundedNDC=anchor+focal*(orbRadius/tangentDepth)*circle*1.009;
        gl_Position.xy+=roundness*spherePart*(roundedNDC*originalClip.w-originalClip.xy);
        vOrbCircle=vec3(circle*1.009*gl_Position.w,roundness*smoothstep(.92,1.,spherePart));
      }
    }`;
  const fragment = `
    if(vOrbCircle.z>0.) {
      // Undo perspective interpolation so distance is linear in screen space.
      float dist=length(vOrbCircle.xy*gl_FragCoord.w);
      float pixel=max(length(vec2(dFdx(dist),dFdy(dist))),.00001);
      float coverage=1.-smoothstep(1.-pixel,1.,dist);
      gl_FragColor.a*=mix(1.,coverage,vOrbCircle.z);
    }`;
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vOrbCircle;\n'+shader.vertexShader.replace(/}\s*$/,vertex+'\n}');
    shader.fragmentShader='varying vec3 vOrbCircle;\n'+shader.fragmentShader.replace(/}\s*$/,fragment+'\n}');
  };
  material.customProgramCacheKey=()=>morphs?'round-orb-showcase-v1':'round-orb-hall-v1';
}
