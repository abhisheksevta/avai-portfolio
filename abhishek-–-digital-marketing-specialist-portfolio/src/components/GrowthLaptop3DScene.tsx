import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCw, Sparkles } from 'lucide-react';
import {
  computePortfolioPerformance,
  DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG,
  formatIndianCurrencyShort,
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

function createLaptopScreenTexture(): THREE.CanvasTexture {
  const perf = computePortfolioPerformance(DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG);
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 640, 400);
  grad.addColorStop(0, '#120A2E');
  grad.addColorStop(1, '#05040F');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 400);

  // Subtle dashboard grid
  ctx.strokeStyle = 'rgba(168, 85, 247, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 640; i += 40) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 400);
    ctx.stroke();
  }
  for (let j = 0; j <= 400; j += 40) {
    ctx.beginPath();
    ctx.moveTo(0, j);
    ctx.lineTo(640, j);
    ctx.stroke();
  }

  // Top bar
  ctx.fillStyle = 'rgba(124, 58, 237, 0.25)';
  ctx.fillRect(0, 0, 640, 48);
  ctx.fillStyle = '#E9D5FF';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('ABHISHEK · PERFORMANCE PROJECTION', 24, 31);

  // KPI Tiles synced to centralized model
  const cards = [
    { x: 24, label: 'CLIENTS SERVED', val: perf.formatted.clientsServed },
    { x: 224, label: 'PROJ. AD SPEND', val: formatIndianCurrencyShort(perf.totalAdvertisingSpend) },
    { x: 424, label: 'WEIGHTED CPL', val: perf.formatted.leadGenCpl },
  ];
  cards.forEach((c) => {
    ctx.fillStyle = 'rgba(168, 85, 247, 0.16)';
    ctx.fillRect(c.x, 70, 184, 88);
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(c.x, 70, 184, 88);
    ctx.fillStyle = '#D8B4FE';
    ctx.font = '600 13px monospace';
    ctx.fillText(c.label, c.x + 14, 98);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(c.val, c.x + 14, 138);
  });

  // Glowing growth curve
  ctx.beginPath();
  ctx.moveTo(36, 345);
  ctx.bezierCurveTo(160, 320, 260, 275, 390, 235);
  ctx.bezierCurveTo(475, 210, 540, 170, 604, 130);
  ctx.strokeStyle = '#C084FC';
  ctx.lineWidth = 6;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKeyboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#110D24';
  ctx.fillRect(0, 0, 512, 256);

  // Illuminated violet keys grid
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 14; col++) {
      const x = 24 + col * 33;
      const y = 24 + row * 28;
      ctx.fillStyle = '#1E163E';
      ctx.fillRect(x, y, 27, 20);
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x, y, 27, 20);
    }
  }

  // Trackpad glow outline
  ctx.fillStyle = '#181233';
  ctx.fillRect(176, 174, 160, 66);
  ctx.strokeStyle = 'rgba(168, 85, 247, 0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(176, 174, 160, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Genuine Composite 12-Part Three.js 3D Interactive Laptop, Ascending Neon Chart Bars,
 * and Launching Growth Rocket resting on a Luminous Purple Ring Platform.
 */
export function GrowthLaptop3DScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const boostRef = useRef<number>(0);
  const spinRef = useRef<number>(0);
  const [boosted, setBoosted] = useState(false);

  const triggerLaunchBoost = () => {
    boostRef.current = 1.0;
    setBoosted(true);
    window.setTimeout(() => setBoosted(false), 1100);
  };

  const triggerSpin = () => {
    spinRef.current += Math.PI * 2;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060510, 0.032);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0.3, 2.35, 6.4);
    camera.lookAt(0, 0.35, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // 3-Point Warm/Cool + Violet Rim Studio Lighting
    scene.add(new THREE.HemisphereLight(0xe9d5ff, 0x090717, 0.95));
    const keyLight = new THREE.DirectionalLight(0xfef3c7, 1.5);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight);

    const purpleGlow = new THREE.PointLight(0xa855f7, 14, 18);
    purpleGlow.position.set(-2.5, 2.2, 2.5);
    scene.add(purpleGlow);

    const underGlow = new THREE.PointLight(0x7c3aed, 10, 12);
    underGlow.position.set(0, -0.4, 1.4);
    scene.add(underGlow);

    // Master Turntable Group
    const root = new THREE.Group();
    root.position.y = -0.55;
    scene.add(root);

    // 1. Glowing Concentric Neon Energy Ring Platform (Contact Grounding)
    const ringMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8b4fe,
      emissive: 0x9333ea,
      emissiveIntensity: 1.65,
      metalness: 0.3,
      roughness: 0.14,
      clearcoat: 1.0,
    });
    const platformRing = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.045, 20, 120), ringMat);
    platformRing.rotation.x = Math.PI / 2;
    platformRing.position.y = 0.02;
    root.add(platformRing);

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.85, 0.018, 16, 96),
      new THREE.MeshStandardMaterial({
        color: 0x7c3aed,
        emissive: 0x7c3aed,
        emissiveIntensity: 0.9,
        metalness: 0.85,
        roughness: 0.2,
      })
    );
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = 0.04;
    root.add(innerRing);

    // 2. Composite 3D Laptop Assembly (Chassis + Backlit Keyboard + Hinged Lid + Screen)
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(-0.2, 0.16, 0.15);
    laptopGroup.rotation.y = 0.34;
    root.add(laptopGroup);

    const brushedMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0x262140,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.4,
    });

    const matteDeckMat = new THREE.MeshStandardMaterial({
      color: 0x110d24,
      metalness: 0.35,
      roughness: 0.65,
    });

    const keyboardTex = createKeyboardTexture();
    keyboardTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const baseChassis = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.11, 1.72), brushedMetalMat);
    laptopGroup.add(baseChassis);

    const keyboardPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.35, 1.5),
      new THREE.MeshBasicMaterial({ map: keyboardTex })
    );
    keyboardPlane.rotation.x = -Math.PI / 2;
    keyboardPlane.position.y = 0.062;
    laptopGroup.add(keyboardPlane);

    // Hinge bar
    const hinge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 2.2, 16),
      matteDeckMat
    );
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, 0.08, -0.82);
    laptopGroup.add(hinge);

    // Display Lid Group tilted back at ergonomic 108 deg
    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, 0.08, -0.82);
    lidGroup.rotation.x = -0.26;
    laptopGroup.add(lidGroup);

    const screenTex = createLaptopScreenTexture();
    screenTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const lidBack = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.64, 0.075), brushedMetalMat);
    lidBack.position.set(0, 0.82, 0);
    lidGroup.add(lidBack);

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.38, 1.48),
      new THREE.MeshBasicMaterial({ map: screenTex })
    );
    screenMesh.position.set(0, 0.82, 0.042);
    lidGroup.add(screenMesh);

    // 3. Ascending 3D Translucent Violet Analytics Bars rising off the laptop
    const barMat = new THREE.MeshPhysicalMaterial({
      color: 0xc084fc,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.85,
      metalness: 0.22,
      roughness: 0.15,
      clearcoat: 1.0,
    });
    const chartBars: THREE.Mesh[] = [];
    const heights = [0.36, 0.56, 0.48, 0.82, 1.08, 1.38];
    heights.forEach((h, idx) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.22, h, 0.22), barMat);
      bar.position.set(-0.78 + idx * 0.31, 0.08 + h / 2, -0.15 + idx * 0.04);
      laptopGroup.add(bar);
      chartBars.push(bar);
    });

    // 4. Composite 3D Launching Growth Rocket (Fuselage + Nose Cone + 3 Fins + Glowing Thruster)
    const rocketGroup = new THREE.Group();
    rocketGroup.position.set(1.15, 1.85, 0.25);
    rocketGroup.rotation.z = -0.44;
    root.add(rocketGroup);

    const rocketBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xe9d5ff,
      metalness: 0.86,
      roughness: 0.16,
      clearcoat: 0.9,
    });
    const rocketAccentMat = new THREE.MeshStandardMaterial({
      color: 0x9333ea,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.8,
      metalness: 0.45,
      roughness: 0.25,
    });
    const plumeMat = new THREE.MeshStandardMaterial({
      color: 0xf5d0fe,
      emissive: 0xc084fc,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });

    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.72, 24), rocketBodyMat);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 24), rocketAccentMat);
    nose.position.y = 0.55;
    const porthole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 20), rocketAccentMat);
    porthole.rotation.x = Math.PI / 2;
    porthole.position.set(0, 0.1, 0.17);

    rocketGroup.add(fuselage, nose, porthole);

    // 3 Rocket Fins
    for (let f = 0; f < 3; f++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.22), rocketAccentMat);
      const angle = (f / 3) * Math.PI * 2;
      fin.position.set(Math.sin(angle) * 0.23, -0.22, Math.cos(angle) * 0.23);
      fin.rotation.y = angle;
      rocketGroup.add(fin);
    }

    const thrusterPlume = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 16), plumeMat);
    thrusterPlume.rotation.x = Math.PI;
    thrusterPlume.position.y = -0.56;
    rocketGroup.add(thrusterPlume);

    // 5. Instanced Floating Orbit Sparks
    const sparkCount = 28;
    const sparkMesh = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.045, 0),
      plumeMat,
      sparkCount
    );
    sparkMesh.frustumCulled = false;
    const dummy = new THREE.Object3D();
    root.add(sparkMesh);

    // Interactive pointer tilt
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 0.85;
      pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 0.45;
    };
    const onPointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
    };
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 460;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let isVisible = true;
    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    visObs.observe(container);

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

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let currentSpin = 0;
    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const m = prefersReducedMotion ? 0 : 1;

      if (isVisible) {
        boostRef.current = THREE.MathUtils.damp(boostRef.current, 0, 2.5, delta);
        currentSpin = THREE.MathUtils.damp(currentSpin, spinRef.current, 4.0, delta);

        root.rotation.y = THREE.MathUtils.damp(
          root.rotation.y,
          pointer.x + Math.sin(elapsed * 0.45 * m) * 0.16 + currentSpin,
          4.2,
          delta
        );
        root.rotation.x = THREE.MathUtils.damp(root.rotation.x, pointer.y * 0.5, 4.2, delta);

        // Animate chart bars wave
        chartBars.forEach((bar, i) => {
          const wave = 1 + Math.sin(elapsed * 2.1 * m + i * 0.55) * 0.12 + boostRef.current * 0.22;
          bar.scale.y = wave;
        });

        // Animate launching rocket hover + boost surge
        const boostLift = boostRef.current * 0.95;
        rocketGroup.position.y = 1.85 + Math.sin(elapsed * 1.9 * m) * 0.16 + boostLift;
        rocketGroup.position.x = 1.15 + boostLift * 0.42;
        rocketGroup.rotation.y = elapsed * 0.7 * m;
        thrusterPlume.scale.setScalar(0.9 + Math.sin(elapsed * 14 * m) * 0.18 + boostRef.current * 0.65);

        // Orbiting sparks
        for (let i = 0; i < sparkCount; i++) {
          const a = (i / sparkCount) * Math.PI * 2 + elapsed * (0.35 + (i % 3) * 0.12) * m;
          const r = 1.95 + (i % 4) * 0.22;
          dummy.position.set(
            Math.cos(a) * r,
            0.35 + ((i % 7) * 0.34 + Math.sin(elapsed * 1.4 + i) * 0.15) * m,
            Math.sin(a) * r
          );
          dummy.rotation.set(elapsed + i, elapsed * 0.6, 0);
          dummy.scale.setScalar(0.6 + (i % 3) * 0.25);
          dummy.updateMatrix();
          sparkMesh.setMatrixAt(i, dummy.matrix);
        }
        sparkMesh.instanceMatrix.needsUpdate = true;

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
      visObs.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      envRT.dispose();
      screenTex.dispose();
      keyboardTex.dispose();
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
    <div className="relative w-full h-[320px] sm:h-[380px] flex flex-col items-center justify-center">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="absolute bottom-2 inset-x-0 flex items-center justify-center gap-2 z-10">
        <button
          type="button"
          onClick={triggerLaunchBoost}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#140E2E]/90 border border-purple-400/40 hover:border-purple-300 text-[11px] font-semibold text-[#E9D5FF] hover:text-white transition-all active:scale-95 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#C084FC]" />
          <span>{boosted ? 'Boosting Growth...' : 'Boost 3D Rocket'}</span>
        </button>
        <button
          type="button"
          onClick={triggerSpin}
          aria-label="Rotate 3D Laptop 360 degrees"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#140E2E]/90 border border-purple-400/40 hover:border-purple-300 text-[11px] font-semibold text-slate-200 hover:text-white transition-all active:scale-95 cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5 text-[#C084FC]" />
          <span>360° Spin</span>
        </button>
      </div>
    </div>
  );
}
