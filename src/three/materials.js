import * as THREE from 'three'
import { GLSL_NOISE } from './noise'

// Glowing lava that flows along the tube's length (uv.x).
export function makeLavaMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    toneMapped: false,
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec2 vUv;
      ${GLSL_NOISE}
      void main(){
        float n = fbm(vec2(vUv.x*14. - uTime*0.55, vUv.y*3.));
        float crust = smoothstep(.45,.75, fbm(vec2(vUv.x*9. - uTime*0.3, vUv.y*4.+3.)));
        vec3 hot = vec3(1.0, 0.86, 0.45);
        vec3 mid = vec3(1.0, 0.42, 0.36);
        vec3 deep = vec3(0.62, 0.12, 0.28);
        vec3 col = mix(mid, hot, smoothstep(.45,.8,n));
        col = mix(col, deep, crust*smoothstep(.15,1.,vUv.x)*0.85);
        col *= mix(1.25, 0.55, vUv.x);
        gl_FragColor = vec4(col, 1.);
      }`,
  })
}

// Bubbling lava pool for the crater.
export function makePoolMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    toneMapped: false,
    transparent: true,
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec2 vUv;
      ${GLSL_NOISE}
      void main(){
        vec2 p = vUv-.5; float d = length(p)*2.;
        float n = fbm(p*6. + vec2(uTime*.15, -uTime*.1));
        float cells = smoothstep(.35,.6, fbm(p*10. - uTime*.12));
        vec3 col = mix(vec3(1.,.45,.38), vec3(1.,.9,.55), n);
        col = mix(col, vec3(.55,.12,.25), cells*.6);
        gl_FragColor = vec4(col*1.15, 1.-smoothstep(.85,1.,d));
      }`,
  })
}

let _soft
// Soft round sprite texture used by smoke and glows.
export function softTexture() {
  if (_soft) return _soft
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.35, 'rgba(255,255,255,.55)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128)
  _soft = new THREE.CanvasTexture(c)
  return _soft
}

let _smoke
export function smokeTexture() {
  if (_smoke) return _smoke
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')
  for (let i = 0; i < 14; i++) {
    const x = 40 + Math.random() * 48, y = 40 + Math.random() * 48, r = 22 + Math.random() * 22
    const grd = g.createRadialGradient(x, y, 0, x, y, r)
    grd.addColorStop(0, 'rgba(255,255,255,.35)')
    grd.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill()
  }
  _smoke = new THREE.CanvasTexture(c)
  return _smoke
}
