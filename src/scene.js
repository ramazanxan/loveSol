// 3D-сцена: огромный сад. Собирается в scene.js командой npm run build.
import * as THREE from 'three';
import { createGarden } from './garden.js';
import { createPollen } from './particles.js';

const damp = (a, b, k, dt) => a + (b-a)*(1-Math.exp(-dt*k));

window.createInviteScene = (canvas, calm) => {
  const low = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, powerPreference:'high-performance' });
  renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const garden = createGarden(low, innerWidth < innerHeight);
  const pollen = createPollen(low ? 160 : 320); garden.scene.add(pollen.mesh);
  const cam = new THREE.PerspectiveCamera(50, 1, .1, 400);
  let W = 1, H = 1, dpr = 1, limit = low ? 1.75 : 2, state = 'idle', clock = 0, last = 0, raf = 0, look = 0, want = 0;

  function resize() {
    W = innerWidth; H = innerHeight; if (!W || !H) return;
    dpr = Math.min(devicePixelRatio || 1, limit); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    cam.aspect = W/H; cam.updateProjectionMatrix();
  }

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
    const evening = state === 'yes' || state === 'invite';
    garden.update(dt, clock, +evening, calm); pollen.u.uTime.value = calm ? 0 : clock; pollen.u.uPx.value = H*dpr;
    look = damp(look, calm ? 0 : want, 2, dt);
    cam.position.set(0, 2.15 + (calm ? 0 : .06*Math.sin(clock*.5)), 0); cam.rotation.set(-.17, look + (calm ? 0 : .025*Math.sin(clock*.17)), 0, 'YXZ');
    renderer.clear(); renderer.render(garden.scene, cam);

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
