import * as THREE from 'three';

const rnd = Math.random;
const heartF = (x, y, z) => { const a = x*x + 2.25*z*z + y*y - 1; return a*a*a - x*x*y*y*y - .1125*z*z*y*y*y; };

// Одни и те же частицы: пыльца над садом, а после «Да» сердце из лепестков.
export function createParticles(count) {
  const gal = new Float32Array(count*3), heart = new Float32Array(count*3), r4 = new Float32Array(count*4), col = new Float32Array(count*3), c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    gal.set([(rnd()*2-1)*11, -13 + rnd()*13, (rnd()*2-1)*3], i*3);
    c.set(rnd() < .7 ? '#fff0b0' : '#ffd0ea').multiplyScalar(rnd() < .05 ? 1 : 0); // пыльцы видно немного, остальные ждут своего часа
    col.set([c.r, c.g, c.b], i*3);
    const u = rnd()*2-1, ph = rnd()*6.283, s = Math.sqrt(1-u*u), dx = s*Math.cos(ph), dy = u, dz = s*Math.sin(ph);
    let lo = 0, hi = 1.6; for (let b = 0; b < 16; b++) { const m = (lo+hi)/2; heartF(dx*m, dy*m, dz*m) < 0 ? lo = m : hi = m; }
    const k = lo*3.3*(rnd() < .06 ? 1.05 + rnd()*.35 : .97 + rnd()*.05);
    heart.set([dx*k, dy*k, dz*k], i*3); r4.set([rnd(), rnd(), rnd(), rnd()], i*4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(gal, 3)); g.setAttribute('aHeart', new THREE.BufferAttribute(heart, 3));
  g.setAttribute('aRnd', new THREE.BufferAttribute(r4, 4)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
  const u = { uT:{value:0}, uTime:{value:0}, uBeat:{value:1}, uPx:{value:1}, uO:{value:0} };
  const mesh = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms:u, transparent:true, depthTest:false, depthWrite:false,
    blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcColorFactor,
    vertexShader:`attribute vec3 aHeart, aCol; attribute vec4 aRnd; uniform float uT, uTime, uBeat, uPx, uO;
    varying vec3 vC; varying float vA, vP, vR;
    void main() {
      float t = clamp(uT*1.7 - aRnd.x*.7, 0., 1.); t = t*t*t*(t*(t*6.-15.)+10.);
      vec3 a = position + vec3(sin(uTime*.4+aRnd.x*40.), sin(uTime*.6+aRnd.y*50.), 0.)*.5;
      float w = sin(uTime*.55)*.55; vec3 b = aHeart*uBeat; b.xz = mat2(cos(w), sin(w), -sin(w), cos(w))*b.xz;
      vec3 p = mix(a, b, t) + normalize(aRnd.yzw-.5)*sin(t*3.14159)*2.2;
      vec4 mv = modelViewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*mv;
      float facing = smoothstep(-.35, .7, normalize(vec3(b.x, b.y*.7, b.z*2.)).z);
      float tw = .7+.3*sin(uTime*(1.+aRnd.y*2.)+aRnd.z*40.);
      gl_PointSize = max(1., mix(.06+aRnd.y*aRnd.y*.07, .15+aRnd.y*.15, t)*uPx/-mv.z);
      vec3 pet = mix(vec3(.78,.09,.28), vec3(1.,.55,.7), aRnd.w); if (aRnd.w > .93) pet = vec3(1.,.9,.88);
      vC = mix(aCol*tw, pet*(.3+.7*facing), t); vA = uO*mix(1., .2+.8*facing, t); vP = t; vR = aRnd.z*6.283 + uTime*(aRnd.y-.5)*.8*t;
    }`,
    fragmentShader:`varying vec3 vC; varying float vA, vP, vR;
    void main() { vec2 q = gl_PointCoord*2.-1.; float r = length(q); float dotA = exp(-r*r*4.)*smoothstep(1., .7, r);
      q = mat2(cos(vR), sin(vR), -sin(vR), cos(vR))*q; float e = length(vec2(q.x*(1.75+q.y*.6), q.y)); float petA = smoothstep(.95, .8, e);
      vec3 pc = vC*(.72+.5*smoothstep(-.9, .8, q.y)); gl_FragColor = vec4(mix(vC*dotA, pc*petA, vP)*vA, 1.); }` }));
  mesh.frustumCulled = false; return { mesh, u };
}
