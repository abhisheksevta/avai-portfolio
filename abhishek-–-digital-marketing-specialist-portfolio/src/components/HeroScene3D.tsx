import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  computePortfolioPerformance,
  DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG,
} from '../data/portfolioPerformanceConfig';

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

function createHologramHudTexture(): THREE.CanvasTexture {
  const perf = computePortfolioPerformance(DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  // Dark obsidian translucent holographic plate
  const bg = ctx.createLinearGradient(0, 0, 512, 320);
  bg.addColorStop(0, '#140D32');
  bg.addColorStop(1, '#080518');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 320);

  // Subtle purple HUD grid
  ctx.strokeStyle = 'rgba(168, 85, 247, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 0; y <= 320; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Border glow frame
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.72)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 304);

  // Header
  ctx.fillStyle = '#D8B4FE';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('META ADS PERFORMANCE MODEL', 28, 48);

  // Centralized experience & projection metrics
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText(`${perf.formatted.campaignExperience} CAMPAIGNS`, 28, 108);

  ctx.fillStyle = '#C084FC';
  ctx.font = '600 20px monospace';
  ctx.fillText(
    `${perf.formatted.clientsServed} CLIENTS · ${perf.formatted.totalSpendShort.toUpperCase()}`,
    28,
    146
  );

  // Ascending trend curve
  const pts = [
    [32, 275],
    [110, 252],
    [190, 258],
    [275, 212],
    [360, 198],
    [468, 155],
  ];
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.strokeStyle = '#C084FC';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Area glow under curve
  ctx.lineTo(468, 290);
  ctx.lineTo(32, 290);
  ctx.closePath();
  const area = ctx.createLinearGradient(0, 155, 0, 290);
  area.addColorStop(0, 'rgba(168, 85, 247, 0.42)');
  area.addColorStop(1, 'rgba(168, 85, 247, 0.02)');
  ctx.fillStyle = area;
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function HeroScene3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    const width = container.clientWidth || 580;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060510, 0.035);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 8.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // 3-Point Warm/Cool + Neon Purple Studio Rim Rig
    const hemiLight = new THREE.HemisphereLight(0xe9d5ff, 0x090717, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfef3c7, 1.45);
    keyLight.position.set(4.5, 6, 5.5);
    scene.add(keyLight);

    const violetLight = new THREE.PointLight(0xa855f7, 11, 20);
    violetLight.position.set(-2.6, 1.8, 3.2);
    scene.add(violetLight);

    const electricLight = new THREE.PointLight(0x7c3aed, 9, 18);
    electricLight.position.set(2.8, -1.8, 2.8);
    scene.add(electricLight);

    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // PBR Materials
    const neonTrailMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8b4fe,
      emissive: 0x9333ea,
      emissiveIntensity: 1.45,
      metalness: 0.3,
      roughness: 0.12,
      clearcoat: 1.0,
    });

    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x581c87,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.72,
      metalness: 0.88,
      roughness: 0.2,
    });

    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x15112e,
      metalness: 0.85,
      roughness: 0.26,
    });

    const chromeAccentMat = new THREE.MeshStandardMaterial({
      color: 0xf3e8ff,
      emissive: 0xa855f7,
      emissiveIntensity: 0.95,
      metalness: 0.92,
      roughness: 0.12,
    });

    // 1. Multi-Axis Glowing Orbital Rings framing Abhishek's Transparent PNG Cutout
    const sweepRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.75, 0.044, 22, 128),
      neonTrailMat
    );
    sweepRing.rotation.set(Math.PI * 0.36, -Math.PI * 0.18, 0.22);
    sweepRing.position.set(0, -0.35, -0.45);
    masterGroup.add(sweepRing);

    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.28, 0.022, 16, 112),
      outerRingMat
    );
    haloRing.rotation.set(-Math.PI * 0.12, Math.PI * 0.16, 0.45);
    haloRing.position.set(0, 0.2, -1.0);
    masterGroup.add(haloRing);

    const outerArc = new THREE.Mesh(
      new THREE.TorusGeometry(3.32, 0.016, 14, 120),
      outerRingMat
    );
    outerArc.rotation.set(Math.PI * 0.46, Math.PI * 0.08, -0.25);
    outerArc.position.set(0, -0.55, -0.75);
    masterGroup.add(outerArc);

    // 2. Composite 3D Floating Holographic Analytics Dashboard (Left-Bottom Depth Anchor)
    const hudGroup = new THREE.Group();
    hudGroup.position.set(-2.35, -1.55, 0.65);
    hudGroup.rotation.set(-0.08, 0.36, -0.04);

    const hudTexture = createHologramHudTexture();
    hudTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const hudBezel = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.24, 0.08), darkMetalMat);
    const hudScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.86, 1.14),
      new THREE.MeshBasicMaterial({ map: hudTexture, transparent: true, opacity: 0.94 })
    );
    hudScreen.position.z = 0.045;
    hudGroup.add(hudBezel, hudScreen);

    // 5 Animated 3D Neon KPI Columns emerging from the Hologram Base
    const barMeshes: THREE.Mesh[] = [];
    const barHeights = [0.24, 0.38, 0.32, 0.52, 0.68];
    const barMat = new THREE.MeshPhysicalMaterial({
      color: 0xc084fc,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.9,
      metalness: 0.25,
      roughness: 0.18,
      clearcoat: 0.9,
    });
    barHeights.forEach((h, i) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, h, 0.14), barMat);
      bar.position.set(-0.56 + i * 0.28, -0.72 + h / 2, 0.22);
      hudGroup.add(bar);
      barMeshes.push(bar);
    });
    masterGroup.add(hudGroup);

    // 3. Composite 3D Extruded Upward Growth Arrow (Top-Right Energy Accent)
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(0, 0);
    arrowShape.lineTo(0.28, 0);
    arrowShape.lineTo(0.28, 0.58);
    arrowShape.lineTo(0.46, 0.58);
    arrowShape.lineTo(0.14, 0.98);
    arrowShape.lineTo(-0.18, 0.58);
    arrowShape.lineTo(0, 0.58);
    arrowShape.closePath();

    const arrowGeo = new THREE.ExtrudeGeometry(arrowShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    arrowGeo.center();

    const growthArrowGroup = new THREE.Group();
    const arrowMesh = new THREE.Mesh(arrowGeo, neonTrailMat);
    const arrowRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.02, 12, 48), chromeAccentMat);
    arrowRing.rotation.x = Math.PI * 0.42;
    growthArrowGroup.add(arrowMesh, arrowRing);
    growthArrowGroup.position.set(2.45, 1.55, 0.2);
    growthArrowGroup.rotation.set(0.12, -0.32, -0.25);
    masterGroup.add(growthArrowGroup);

    // 4. Orbital Luminous Energy Satellites
    const satellite1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), chromeAccentMat);
    const satellite2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), neonTrailMat);
    const satellite3 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 0), chromeAccentMat);
    masterGroup.add(satellite1, satellite2, satellite3);

    // 5. Instanced Floating Ambient Diamond Particles (54 lightweight faceted crystals)
    const sparkCount = 54;
    const sparkGeo = new THREE.OctahedronGeometry(0.048, 0);
    const sparkMat = new THREE.MeshStandardMaterial({
      color: 0xf3e8ff,
      emissive: 0x9333ea,
      emissiveIntensity: 0.95,
      metalness: 0.45,
      roughness: 0.18,
    });
    const instancedSparks = new THREE.InstancedMesh(sparkGeo, sparkMat, sparkCount);
    instancedSparks.frustumCulled = false;

    const sparkSeeds = Array.from({ length: sparkCount }, (_, i) => ({
      angle: (i / sparkCount) * Math.PI * 2,
      radius: 2.25 + (i % 7) * 0.34,
      yOffset: ((i % 11) - 5) * 0.44,
      speed: 0.11 + (i % 5) * 0.055,
      scale: 0.5 + (i % 4) * 0.28,
    }));

    const dummy = new THREE.Object3D();
    scene.add(instancedSparks);

    // Mouse + scroll controlled smooth parallax
    const targetRot = { x: 0, y: 0 };
    let scrollFactor = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetRot.y = THREE.MathUtils.clamp(nx * 0.32, -0.38, 0.38);
      targetRot.x = THREE.MathUtils.clamp(ny * 0.18, -0.24, 0.24);
    };

    const handleScroll = () => {
      scrollFactor = Math.min(1, window.scrollY / Math.max(window.innerHeight, 600));
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 580;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Pause when scrolled out of viewport to save GPU/CPU
    let isVisible = true;
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    visibilityObserver.observe(container);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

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
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateScene(elapsed: number, delta: number) {
      const m = prefersReducedMotion ? 0 : 1;

      masterGroup.rotation.y = THREE.MathUtils.damp(
        masterGroup.rotation.y,
        targetRot.y + Math.sin(elapsed * 0.28) * 0.1 * m + scrollFactor * 0.35,
        4.2,
        delta
      );
      masterGroup.rotation.x = THREE.MathUtils.damp(
        masterGroup.rotation.x,
        targetRot.x + Math.cos(elapsed * 0.24) * 0.04 * m - scrollFactor * 0.14,
        4.2,
        delta
      );

      camera.position.z = THREE.MathUtils.damp(camera.position.z, 8.2 - scrollFactor * 0.85, 3.5, delta);

      sweepRing.rotation.z = 0.22 + elapsed * 0.22 * m;
      haloRing.rotation.z = 0.45 - elapsed * 0.28 * m;
      outerArc.rotation.z = -0.25 + elapsed * 0.14 * m;

      // Floating holographic HUD panel & animated 3D KPI columns
      hudGroup.position.y = -1.55 + Math.sin(elapsed * 1.1 * m) * 0.14;
      hudGroup.rotation.y = 0.36 + Math.sin(elapsed * 0.65 * m) * 0.09;
      barMeshes.forEach((bar, i) => {
        const pulse = 1 + Math.sin(elapsed * 1.8 * m + i * 0.7) * 0.16;
        bar.scale.y = pulse;
      });

      // Floating 3D extruded growth arrow
      growthArrowGroup.position.y = 1.55 + Math.cos(elapsed * 1.25 * m) * 0.16;
      growthArrowGroup.rotation.y = -0.32 + elapsed * 0.55 * m;

      // Orbiting luminous satellites
      satellite1.position.set(
        Math.cos(elapsed * 0.78 * m) * 2.75,
        -0.35 + Math.sin(elapsed * 0.78 * m) * 1.2,
        -0.3 + Math.sin(elapsed * 0.78 * m) * 0.95
      );
      satellite1.rotation.set(elapsed, elapsed * 0.7, 0);

      satellite2.position.set(
        Math.cos(-elapsed * 0.64 * m + 2.1) * 2.28,
        0.2 + Math.sin(-elapsed * 0.64 * m + 2.1) * 1.4,
        -0.65 + Math.cos(-elapsed * 0.64 * m) * 0.7
      );
      satellite2.rotation.set(-elapsed * 0.8, elapsed * 0.5, 0);

      satellite3.position.set(
        Math.cos(elapsed * 0.45 * m + 4.2) * 3.32,
        -0.55 + Math.sin(elapsed * 0.45 * m + 4.2) * 1.05,
        -0.5 + Math.cos(elapsed * 0.45 * m) * 0.8
      );
      satellite3.rotation.set(elapsed * 0.6, -elapsed * 0.9, 0);

      for (let i = 0; i < sparkCount; i++) {
        const s = sparkSeeds[i];
        const a = s.angle + elapsed * s.speed * m;
        dummy.position.set(
          Math.cos(a) * s.radius,
          s.yOffset + Math.sin(elapsed * 0.95 + i) * 0.18 * m,
          Math.sin(a) * s.radius - 0.65
        );
        dummy.rotation.set(elapsed * 0.55 + i, elapsed * 0.42, 0);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        instancedSparks.setMatrixAt(i, dummy.matrix);
      }
      instancedSparks.instanceMatrix.needsUpdate = true;
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (isVisible) {
        updateScene(elapsed, delta);
        renderer.render(scene, camera);
      }

      if (prefersReducedMotion) return;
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
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      envRT.dispose();
      hudTexture.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((mat) => mat.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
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
      className="pointer-events-none w-full h-full"
    />
  );
}
