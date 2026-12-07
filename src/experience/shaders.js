import * as THREE from 'three'

export const NOISE = /* glsl */ `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),u.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*vn(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return v; }
float h31(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm3(vec3 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*vn3(p); p*=2.02; a*=.5; } return v; }
`

// Realistic Earth: day/night blend, ocean specular, city lights, Rayleigh-like rim.
export function earthMaterial({ day, night, spec, normal, clouds }) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uDay: { value: day }, uNight: { value: night }, uSpec: { value: spec }, uClouds: { value: clouds },
      uSun: { value: new THREE.Vector3(1, 0.35, 0.6).normalize() }, uTime: { value: 0 }, uDim: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vW;
      void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uDay, uNight, uSpec, uClouds; uniform vec3 uSun; uniform float uTime, uDim;
      varying vec2 vUv; varying vec3 vN; varying vec3 vW;
      void main(){
        vec3 n=normalize(vN); vec3 v=normalize(cameraPosition-vW);
        float d=dot(n,uSun);
        float day=smoothstep(-.15,.25,d);
        vec3 dayC=texture2D(uDay,vUv).rgb;
        dayC=pow(dayC,vec3(1.1))*1.15;
        float cl=texture2D(uClouds,vUv+vec2(uTime*.002,0.)).r;
        vec3 col=mix(dayC, vec3(1.), cl*.85)*max(d,0.)*1.35 + dayC*.03;
        vec3 nightC=texture2D(uNight,vUv).rgb*vec3(1.,.78,.5)*1.6*(1.-cl);
        col=mix(nightC, col, day);
        float s=texture2D(uSpec,vUv).r;
        vec3 h=normalize(uSun+v);
        col+=vec3(1.,.92,.8)*pow(max(dot(n,h),0.),60.)*s*.8*day;
        float rim=pow(1.-max(dot(n,v),0.),3.);
        col+=vec3(.35,.6,1.)*rim*(.25+.9*max(d+.2,0.));
        gl_FragColor=vec4(col*uDim,1.);
        #include <colorspace_fragment>
      }`,
  })
}

export function atmosphereMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uSun: { value: new THREE.Vector3(1, 0.35, 0.6).normalize() } },
    transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uSun; varying vec3 vN; varying vec3 vW;
      void main(){ vec3 v=normalize(cameraPosition-vW); float i=pow(.72-dot(vN,v),3.); float l=smoothstep(-.3,.6,dot(vN,uSun));
        gl_FragColor=vec4(vec3(.3,.58,1.)*i*1.6*l, i*l); }`,
  })
}

// Molten interior for earth layer cut faces: 0 mantle, 1 outer core, 2 inner core.
export function moltenMaterial(kind) {
  const pal = [
    ['vec3(.22,.04,.02)', 'vec3(.62,.18,.05)', 'vec3(.95,.42,.12)'],
    ['vec3(.75,.26,.04)', 'vec3(1.05,.52,.12)', 'vec3(1.3,.8,.3)'],
    ['vec3(1.2,.85,.45)', 'vec3(1.5,1.15,.7)', 'vec3(1.8,1.5,1.1)'],
  ][kind]
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uGlow: { value: 1 } },
    side: THREE.DoubleSide, toneMapped: false,
    vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uTime, uGlow; varying vec3 vP; ${NOISE}
      void main(){
        vec3 p=vP*${kind === 0 ? '2.4' : kind === 1 ? '3.5' : '6.'};
        float t=uTime*${kind === 0 ? '.05' : '.18'};
        float n=fbm3(p+vec3(t,-t*.6,t*.3)); float m=fbm3(p*2.3-vec3(t*1.7));
        float k=smoothstep(.3,.8,n*.7+m*.45);
        vec3 col=mix(${pal[0]},${pal[1]},k); col=mix(col,${pal[2]},smoothstep(.62,.9,m));
        ${kind === 0 ? 'col*=.55+.6*smoothstep(.25,.75,fbm3(p*.6+t));' : ''}
        gl_FragColor=vec4(col*uGlow,1.);
      }`,
  })
}

// Injects animated lava into a MeshStandardMaterial using a flow mask (R=intensity, G=distance from vent).
export function addLava(material, lavaTex, uniforms) {
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLavaMap: { value: lavaTex }, ...uniforms })
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLUv;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvLUv = uv;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vLUv; uniform sampler2D uLavaMap; uniform float uTime, uLava, uCooled;\n${NOISE}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec4 lm = texture2D(uLavaMap, vLUv);
        float reach = smoothstep(lm.g - .04, lm.g, uLava * 1.05);
        float a = lm.r * reach;
        float flow = fbm(vLUv*vec2(420.,420.) + vec2(0., -uTime*1.2) - lm.g*30.);
        float crust = smoothstep(.45,.75, fbm(vLUv*900. + uTime*.15));
        float heat = a * (0.55 + 0.6*flow) * (1. - crust*.55*smoothstep(.1,.6,lm.g));
        vec3 hot = mix(vec3(.9,.12,.02), vec3(1.6,.75,.2), smoothstep(.3,.9,heat));
        hot = mix(hot, vec3(2.4,1.7,.8), smoothstep(.8,1.2,heat));
        totalEmissiveRadiance += hot * heat * 3.2 * (1.-uCooled);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.05,.045,.045), clamp(a*1.6,0.,1.) * max(uCooled, step(.02,uLava)));`)
  }
  material.customProgramCacheKey = () => 'lava'
}
