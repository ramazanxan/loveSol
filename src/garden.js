import * as THREE from 'three';

const { PI, random, sin, cos } = Math;
// 8 сортов цветов; поля одного сорта тянутся волнами до горизонта
const FIELD = ['#ff2f87', '#ff8a14', '#ff3b3b', '#9a4dff', '#ffd21a', '#1fa8ff', '#fff3f8', '#ff6fb5'];

// картинка-атлас: 4 x 2 цветка в полный рост
function atlas() {
  const W = 256, H = 512, c = document.createElement('canvas'); c.width = W*4; c.height = H*2; const g = c.getContext('2d');
  const stem = (y, leaf = '#2fa84a') => {
    const s = g.createLinearGradient(118, 0, 138, 0); s.addColorStop(0, '#1d7a3a'); s.addColorStop(.5, '#59cf5c'); s.addColorStop(1, '#1d7a3a');
    g.strokeStyle = s; g.lineWidth = 10; g.beginPath(); g.moveTo(128, H); g.quadraticCurveTo(120, 380, 128, y); g.stroke();
    for (const [d, y0, l] of [[-1, 480, 108], [1, 455, 100], [-1, 370, 72], [1, 345, 62]]) {
      const x = 128+d*l, lg = g.createLinearGradient(128, y0, x, y0-l); lg.addColorStop(0, '#17703a'); lg.addColorStop(1, leaf); g.fillStyle = lg;
      g.beginPath(); g.moveTo(126, y0); g.bezierCurveTo(128+d*l*.35, y0-l*.95, x, y0-l*.9, x, y0-l*1.05); g.bezierCurveTo(x+d*4, y0-l*.35, 128+d*l*.5, y0, 126, y0); g.fill(); }
  };
  // кольцо лепестков: r0 начало, r1 длина, w ширина
  const ring = (x, y, n, r0, r1, w, a0, inner, outer, sq = 1) => { for (let i = 0; i < n; i++) {
    g.save(); g.translate(x, y); g.scale(1, sq); g.rotate(a0+i/n*2*PI); const l = g.createLinearGradient(0, -r0, 0, -r1); l.addColorStop(0, inner); l.addColorStop(1, outer);
    g.fillStyle = l; g.beginPath(); g.moveTo(0, -r0*.6); g.bezierCurveTo(-w, -r1*.55, -w*.9, -r1, 0, -r1); g.bezierCurveTo(w*.9, -r1, w, -r1*.55, 0, -r0*.6); g.fill();
    g.strokeStyle = 'rgba(120,0,90,.24)'; g.lineWidth = 2; g.stroke(); g.restore(); } };
  const disc = (x, y, r, a, b) => { const l = g.createRadialGradient(x-r*.3, y-r*.3, r*.1, x, y, r); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const seeds = (x, y, r, col) => { g.fillStyle = col; for (let i = 0; i < 60; i++) { const q = r*Math.sqrt(i/60), a = i*2.39996; g.beginPath(); g.arc(x+cos(a)*q, y+sin(a)*q, 2.6, 0, 7); g.fill(); } };
  const rose = (deep, mid, light) => { stem(150); disc(128, 124, 70, mid, deep); ring(128, 124, 8, 30, 112, 50, 0, deep, light); ring(128, 124, 7, 24, 88, 42, .4, deep, mid); ring(128, 122, 6, 16, 66, 34, .1, deep, light); ring(128, 120, 5, 8, 44, 25, .5, deep, mid); ring(128, 118, 4, 2, 25, 16, .2, deep, light); };
  const draw = [
    () => rose('#b3004f', '#ff2f87', '#ff8fc4'),
    () => { stem(140); ring(128, 124, 20, 26, 114, 17, 0, '#e84a00', '#ffa62b'); ring(128, 124, 18, 22, 90, 15, .15, '#ff5a00', '#ffc04d'); disc(128, 124, 30, '#8a3b12', '#3b1408'); seeds(128, 124, 27, '#ffb84a'); },
    () => { stem(190); const p = (x, w, a, b) => { const l = g.createLinearGradient(0, 40, 0, 230); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.beginPath(); g.moveTo(128, 232); g.bezierCurveTo(x-w, 225, x-w*1.1, 120, x, 34); g.bezierCurveTo(x+w*1.1, 120, x+w, 225, 128, 232); g.fill(); };
      p(82, 48, '#ff5a4d', '#b80f2e'); p(174, 48, '#ff5a4d', '#b80f2e'); p(104, 46, '#ff7a5c', '#d1173a'); p(152, 46, '#ff7a5c', '#d1173a'); p(128, 46, '#ff9b78', '#ee2745'); },
    () => { stem(60); for (let y = 270; y > 26; y -= 27) { const k = Math.min(1, (y-6)/120); for (const x of [-1, 1, -.35, .35]) ring(128+x*58*k, y+Math.abs(x)*9, 5, 3, 29*(.55+k*.45), 13, y, '#5a1fd0', y%2 ? '#b98aff' : '#d6a4ff'); } },
    () => { stem(140); ring(128, 124, 18, 34, 118, 20, 0, '#ff9d00', '#ffe23d'); ring(128, 124, 18, 34, 102, 17, .17, '#ff8a00', '#ffd21a'); disc(128, 124, 45, '#7a4312', '#341505'); seeds(128, 124, 41, '#c98a35'); },
    () => { stem(140); ring(128, 124, 12, 16, 112, 27, 0, '#0647c9', '#35c3ff'); ring(128, 124, 10, 12, 78, 22, .3, '#1a2fd0', '#5fdcff'); disc(128, 124, 22, '#fff2a0', '#ffb300'); seeds(128, 124, 18, '#ff8a00'); },
    () => { stem(140); ring(128, 124, 17, 22, 114, 19, 0, '#c79bff', '#ffffff'); ring(128, 124, 15, 20, 92, 17, .2, '#ff9fd0', '#fff4fa'); disc(128, 124, 31, '#ffe45c', '#ff9d00'); seeds(128, 124, 27, '#e07a00'); },
    () => rose('#e0447f', '#ff8fbe', '#ffd9ea'),
  ];
  draw.forEach((f, i) => { g.save(); g.translate(i%4*W, (i>>2)*H); g.beginPath(); g.rect(3, 3, W-6, H-3); g.clip(); f(); g.restore(); });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}

const COMMON = `uniform float uScroll, uTime, uN;
float hill(float x, float wz, float d) { return .32*sin(x*.3+wz*.21)+.22*sin(wz*.37-x*.17) + smoothstep(9., 80., d)*(6.2+2.1*sin(x*.085+wz*.03)+1.2*sin(x*.19-1.)) + x*x*.0022; }
float band(float x, float wz) { return wz*.17 + sin(x*.2+wz*.06)*1.25 + sin(x*.07)*1.6; }
vec3 haze() { return mix(vec3(1.,.80,.72), vec3(.62,.16,.46), uN); }`;

export function createGarden(low, portrait) {
  const scene = new THREE.Scene(), u = { uScroll:{value:0}, uTime:{value:0}, uN:{value:0}, uBow:{value:new THREE.Vector2(portrait ? .185 : .4, 0)}, uTex:{value:atlas()}, uCol:{value:FIELD.map(h => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n>>16)/255, (n>>8&255)/255, (n&255)/255); })} };

  // небо: облака, солнце и радуга, после «Да» закат со звёздами
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 16), new THREE.ShaderMaterial({ uniforms:u, side:THREE.BackSide, depthWrite:false, depthTest:false,
    vertexShader:'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader:`varying vec3 vD; uniform vec2 uBow; ${COMMON}
    float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5453); }
    float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
    float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a*ns(p); p = p*2.03+7.; a *= .5; } return s; }
    void main() { vec3 d = normalize(vD); float y = max(d.y, 0.);
      vec3 day = mix(vec3(1.,.80,.72), vec3(1.,.62,.84), smoothstep(.02, .13, y)); day = mix(day, vec3(.42,.80,1.), smoothstep(.09, .22, y)); day = mix(day, vec3(.10,.52,1.), smoothstep(.18, .5, y));
      vec3 eve = mix(vec3(1.,.36,.45), vec3(.62,.12,.50), smoothstep(.0, .13, y)); eve = mix(eve, vec3(.20,.05,.36), smoothstep(.10, .30, y)); eve = mix(eve, vec3(.07,.03,.20), smoothstep(.28, .6, y));
      vec3 c = mix(day, eve, uN);
      float sun = max(0., dot(d, normalize(vec3(-.17, .2, -1.)))); c = mix(c, vec3(1.,.86,.62), (1.-uN)*pow(sun, 60.)*.55); c = mix(c, vec3(1.,.97,.80), (1.-uN)*smoothstep(.9984, .9990, sun));
      float r = length(vec2(d.x*.95-uBow.x*.15, d.y+.02)/-min(d.z, -.1)); float k = (r-uBow.x)/(uBow.x*.19); // радуга
      if (k > 0. && k < 1.) { vec3 rb = clamp(abs(mod((1.-k)*4.6+vec3(0.,4.,2.), 6.)-3.)-1., 0., 1.); c = mix(c, rb, .42*(1.-uN)*smoothstep(0., .2, k)*smoothstep(1., .8, k)); }
      vec2 q = d.xz/(y+.16)*1.1+vec2(uTime*.012, 0.); float cl = smoothstep(.5, .78, fbm(q)); c = mix(c, mix(vec3(1.,.96,.98), vec3(.85,.25,.50), uN), cl*smoothstep(.02, .12, y)*mix(.9, .35, uN));
      vec2 sp = d.xy/-min(d.z, -.1)*70.; float st = h2(floor(sp)); if (st > .985) c += uN*smoothstep(.12, .3, y)*smoothstep(.35, 0., length(fract(sp)-.5))*(.5+.5*sin(uTime*2.+st*900.));
      gl_FragColor = vec4(c, 1.); }` })); sky.frustumCulled = false; sky.renderOrder = -2; scene.add(sky);

  // земля, окрашенная в цвет полей
  const X = portrait ? 34 : 75, gg = new THREE.PlaneGeometry(X*2, 92, 60, 110); gg.rotateX(-PI/2); gg.translate(0, 0, -44);
  const ground = new THREE.Mesh(gg, new THREE.ShaderMaterial({ uniforms:u,
    vertexShader:`${COMMON} varying vec3 vP; void main() { vec3 p = position; float wz = p.z-uScroll; p.y = hill(p.x, wz, -p.z); vP = vec3(p.x, wz, -p.z); gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }`,
    fragmentShader:`${COMMON} uniform vec3 uCol[8]; varying vec3 vP; void main() { float b = band(vP.x, vP.y); int k = int(mod(floor(b), 8.)); vec3 col = uCol[0];
      for (int i = 1; i < 8; i++) if (i == k) col = uCol[i];
      vec3 grass = mix(vec3(.05,.30,.13), vec3(.16,.55,.20), .5+.5*sin(vP.x*3.+vP.y*2.)*sin(vP.y*4.)); vec3 c = mix(grass, col*.86, smoothstep(8., 34., vP.z)*.72);
      c *= mix(vec3(1.), vec3(.50,.30,.62), uN); gl_FragColor = vec4(mix(c, haze(), smoothstep(30., 95., vP.z)*.55), 1.); }` })); ground.frustumCulled = false; ground.renderOrder = -1; scene.add(ground);

  // цветы: ближний слой густой, дальний крупнее и реже
  const layer = (n, half, near, len, size) => {
    const q = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv;
    const a = new Float32Array(n*4), z = [...Array(n)].map((_, i) => (i+random())/n).sort((p, r) => p-r); // ближние первыми, меньше перерисовки
    for (let i = 0; i < n; i++) a.set([(random()*2-1)*half, z[i], random(), random()], i*4);
    g.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms:{ ...u, uL:{value:new THREE.Vector3(near, len, size)} }, side:THREE.DoubleSide, alphaToCoverage:true,
      vertexShader:`${COMMON} attribute vec4 aS; uniform vec3 uL; varying vec2 vU; varying float vH, vD, vR;
      void main() { float d = uL.x+mod(aS.y*uL.y-uScroll, uL.y), wz = -d-uScroll, x = aS.x; float k = mod(floor(band(x, wz)+(aS.z-.5)*.5), 8.);
        float s = uL.z*(.72+.5*aS.w)*smoothstep(uL.x+uL.y, uL.x+uL.y*.88, d); vec2 c = position.xy; float m = aS.z > .5 ? 1. : -1.;
        float w = sin(uTime*1.5+x*.45+wz*.3)*.09+sin(uTime*2.7+aS.w*30.)*.035;
        vec3 p = vec3(x+(c.x*.5+w*c.y*c.y)*s, hill(x, wz, d)-.06+c.y*s, -d);
        vU = vec2((mod(k, 4.)+.5+c.x*m*.98)/4., 1.-(floor(k/4.)+1.-uv.y)/2.); vH = c.y; vD = d; vR = aS.w; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }`,
      fragmentShader:`${COMMON} uniform sampler2D uTex; varying vec2 vU; varying float vH, vD, vR;
      void main() { vec4 t = texture2D(uTex, vU); if (t.a < .3) discard; vec3 c = t.rgb*(.5+.5*smoothstep(0., .8, vH))*(.86+.16*vR);
        c *= mix(vec3(1.), vec3(.50,.27,.66)+vec3(.55,.28,.34)*step(.8, vR)*(.5+.5*sin(uTime*1.3+vR*90.)), uN);
        gl_FragColor = vec4(mix(c, haze(), smoothstep(30., 95., vD)*.5), smoothstep(.3, .6, t.a)); }` })); m.frustumCulled = false; scene.add(m);
  };
  layer(low ? 1500 : 3000, portrait ? 6 : 13, 1.5, 15, 1.25);
  layer(low ? 5200 : 13000, portrait ? 24 : 56, 14, 66, 1.75);

  return { scene, u, update(dt, t, night, calm) { u.uTime.value = calm ? 0 : t; if (!calm) u.uScroll.value += dt*.42; u.uN.value += (night-u.uN.value)*(1-Math.exp(-dt*1.5)); } };
}
