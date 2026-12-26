import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Lightweight fixed-depth Three.js WebGL ambient 3D starfield & floating geometric
 * violet depth rings that react smoothly to page scroll and mouse movement.
 */
export function Ambient3DBackground() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const isSoftwareGl = detectSoftwareGl();

    const width = window.innerWidth;
    const height = window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.z = 16;

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Instanced subtle glowing violet particles spanning deep Z
    const count = 88;
    const geo = new THREE.OctahedronGeometry(0.06, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.42,
    });
    const instanced = new THREE.InstancedMesh(geo, mat, count);
    instanced.frustumCulled = false;

    const seeds = Array.from({ length: count }, (_, i) => ({
      x: ((i * 37) % 100 - 50) * 0.46,
      y: ((i * 53) % 100 - 50) * 0.34,
      z: -14 + ((i * 19) % 24),
      speed: 0.15 + (i % 5) * 0.06,
      scale: 0.45 + (i % 4) * 0.25,
    }));

    const dummy = new THREE.Object3D();
    scene.add(instanced);

    // Two subtle cosmic depth rings drifting on scroll
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x7c3aed,
      transparent: true,
      opacity: 0.14,
      wireframe: true,
    });
    const deepRing1 = new THREE.Mesh(new THREE.TorusGeometry(9.5, 0.08, 8, 64), ringMat);
    deepRing1.position.set(6, 2, -10);
    deepRing1.rotation.set(0.6, 0.3, 0.2);

    const deepRing2 = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.06, 8, 56), ringMat);
    deepRing2.position.set(-7, -3, -8);
    deepRing2.rotation.set(-0.4, 0.5, 0.1);
    scene.add(deepRing1, deepRing2);

    let scrollProgress = 0;
    const pointer = { x: 0, y: 0 };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = window.scrollY / maxScroll;
    };
    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 1.4;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 1.0;
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 110);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x, 2.5, delta);
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        -pointer.y - scrollProgress * 4.5,
        2.5,
        delta
      );

      deepRing1.rotation.z = elapsed * 0.06 + scrollProgress * 1.8;
      deepRing2.rotation.z = -elapsed * 0.05 - scrollProgress * 1.4;

      for (let i = 0; i < count; i++) {
        const s = seeds[i];
        dummy.position.set(
          s.x + Math.sin(elapsed * s.speed + i) * 0.45,
          s.y + Math.cos(elapsed * s.speed + i) * 0.35,
          s.z
        );
        dummy.rotation.set(elapsed * 0.3 + i, elapsed * 0.25, 0);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        instanced.setMatrixAt(i, dummy.matrix);
      }
      instanced.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      ringMat.dispose();
      deepRing1.geometry.dispose();
      deepRing2.geometry.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-75"
    />
  );
}
