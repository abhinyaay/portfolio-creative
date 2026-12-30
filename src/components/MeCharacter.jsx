import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { profile } from "../data/content";
import { buildMe } from "../three/buildMe";

/**
 * The hero character: Abhinay, modelled in code (see src/three/buildMe.js).
 * His head follows the pointer, and he waves on arrival and when clicked.
 *
 * There are no camera controls at all, so scrolling can't move him in frame.
 */
export default function MeCharacter() {
  const wrap = useRef(null);

  useEffect(() => {
    const el = wrap.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return; // no WebGL: the hero copy stands on its own
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 1, 1, 40);
    camera.position.set(0, 1.9, 13.8);
    camera.lookAt(0, 0.98, 0);

    const me = buildMe(profile.look);
    scene.add(me.root);
    if (import.meta.env.DEV) window.me = { ...me, scene, camera, renderer };

    const gaze = { x: 0, y: 0 };
    let time = 0;
    let last = 0;
    const draw = (now) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      time += dt;
      me.update(time, dt, gaze);
      renderer.render(scene, camera);
    };

    const resize = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      draw(last);
    });
    resize.observe(el);

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      gaze.x = gsap.utils.clamp(-1, 1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.5));
      gaze.y = gsap.utils.clamp(-1, 1, (e.clientY - (r.top + r.height * 0.33)) / (window.innerHeight * 0.5));
    };

    // only animate while he is on screen
    const seen = new IntersectionObserver(([entry]) => {
      last = 0;
      renderer.setAnimationLoop(entry.isIntersecting ? draw : null);
    });
    let hello;
    if (!still) {
      seen.observe(el);
      window.addEventListener("pointermove", onMove, { passive: true });
      el.addEventListener("click", me.wave);
      hello = gsap.delayedCall(1.4, me.wave);
    }
    const fade = gsap.to(el, { opacity: 1, duration: 1.2, ease: "power2.out" });

    return () => {
      fade.kill();
      hello?.kill();
      seen.disconnect();
      resize.disconnect();
      window.removeEventListener("pointermove", onMove);
      el.removeEventListener("click", me.wave);
      renderer.setAnimationLoop(null);
      me.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      className="me-wrap"
      ref={wrap}
      role="img"
      aria-label={`Illustrated 3D character of ${profile.firstName} sitting on a river rock`}
    />
  );
}
