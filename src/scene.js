// 3D-сцена: огромный сад и сердце из лепестков. Собирается в scene.js командой npm run build.
import * as THREE from 'three';
import { createGarden } from './garden.js';
import { createParticles } from './particles.js';

const damp = (a, b, k, dt) => a + (b-a)*(1-Math.exp(-dt*k));

// rects.heart() возвращает место на экране, куда вписать сердце
window.createInviteScene = (canvas, rects, calm) => {
  const low = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, powerPreference:'high-performance' });
  renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const garden = createGarden(low, innerWidth < innerHeight);
  const parts = createParticles(low ? 6500 : 13000), fx = new THREE.Scene(); fx.add(parts.mesh);
  const cam = new THREE.PerspectiveCamera(50, 1, .1, 400), fcam = new THREE.PerspectiveCamera(40, 1, .1, 200);
  const T = Math.tan(20*Math.PI/180);
  let W = 1, H = 1, dpr = 1, limit = low ? 1.75 : 2, state = 'idle', clock = 0, last = 0, f = null, raf = 0, look = 0, want = 0;

  function resize() {
    W = innerWidth; H = innerHeight; if (!W || !H) return;
    dpr = Math.min(devicePixelRatio || 1, limit); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    cam.aspect = W/H; cam.updateProjectionMatrix();
  }
  const fit = (r, w, h) => ({ d:H/(2*T)*Math.max(h/r.h, w/r.w), x:W/2-(r.x+r.w/2), y:H/2-(r.y+r.h/2) });

  function setState(name) {
    if (name === state) return; state = name; resize();
    if (!raf && name !== 'idle') { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  addEventListener('resize', resize);
  // сад чуть поворачивается за пальцем или мышью
  addEventListener('pointermove', e => { want = (e.clientX/innerWidth-.5)*-.14; }, { passive:true });

  // если телефон не успевает, снижаем чёткость
  let sum = 0, n = 0, odd = false;
  const adapt = ms => { if (ms > 120) return; sum += ms; if (++n < 45) return; if (sum/n > 24 && limit > 1) { limit = Math.max(1, Math.min(limit, dpr)*.8); resize(); } sum = n = 0; };

  function draw(dt) {
    const hs = state === 'heart' || state === 'invite', u = parts.u;
    garden.update(dt, clock, +hs, calm);
    look = damp(look, calm ? 0 : want, 2, dt);
    cam.position.set(0, 2.15 + (calm ? 0 : .06*Math.sin(clock*.5)), 0); cam.rotation.set(-.17, look + (calm ? 0 : .025*Math.sin(clock*.17)), 0, 'YXZ');
    renderer.clear(); renderer.render(garden.scene, cam);

    const tgt = fit(rects.heart(), 8, 7.6); if (!f) f = tgt; for (const k in tgt) f[k] = damp(f[k], tgt[k], 2.2, dt);
    fcam.aspect = W/H; fcam.setViewOffset(W, H, f.x, f.y, W, H); fcam.position.set(0, 0, f.d);
    u.uTime.value = clock; u.uPx.value = H*dpr/(2*T);
    u.uT.value = calm ? +hs : Math.min(1, Math.max(0, u.uT.value + (hs ? dt/2.6 : -dt)));
    u.uO.value = damp(u.uO.value, 1, 1.4, dt);
    const bt = clock%1.5; u.uBeat.value = calm ? 1 : 1 + .055*Math.exp(-(((bt-.12)/.07)**2)) + .035*Math.exp(-(((bt-.38)/.09)**2));
    renderer.clearDepth(); renderer.render(fx, fcam);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (low && state === 'invite' && (odd = !odd)) return; // под приглашением хватает половины кадров
    const ms = now-last, dt = Math.min(.05, ms/1000); last = now; clock += dt; if (state !== 'invite') adapt(ms);
    draw(dt);
  }
  resize(); draw(0); // шейдеры компилируются заранее, пока экран закрыт розами
  return { setState };
};
