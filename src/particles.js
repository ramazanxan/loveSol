import * as THREE from 'three';

// пыльца, которая летает над садом
export function createPollen(count) {
  const rnd = Math.random, p = new Float32Array(count*3), r = new Float32Array(count*3);
  for (let i = 0; i < count; i++) { p.set([(rnd()*2-1)*11, rnd()*4.5, -3-rnd()*14], i*3); r.set([rnd(), rnd(), rnd()], i*3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aRnd', new THREE.BufferAttribute(r, 3));
  const u = { uTime:{value:0}, uPx:{value:1} };
  const mesh = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms:u, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
    vertexShader:`attribute vec3 aRnd; uniform float uTime, uPx; varying float vA; void main() {
      vec3 p = position + vec3(sin(uTime*.4+aRnd.x*40.), sin(uTime*.6+aRnd.y*50.)*.6, 0.)*.6; vec4 mv = modelViewMatrix*vec4(p, 1.);
      gl_Position = projectionMatrix*mv; gl_PointSize = (.04+aRnd.z*.06)*uPx/-mv.z; vA = .45+.45*sin(uTime*(1.+aRnd.y*2.)+aRnd.x*40.); }`,
    fragmentShader:'varying float vA; void main() { float r = length(gl_PointCoord*2.-1.); gl_FragColor = vec4(1., .94, .7, exp(-r*r*3.)*smoothstep(1., .6, r)*vA); }' }));
  mesh.frustumCulled = false; mesh.renderOrder = 5; return { mesh, u };
}
