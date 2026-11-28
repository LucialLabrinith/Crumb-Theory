import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Pause, Play, RotateCw } from 'lucide-react';

export type PastryModelType =
  | 'croissant'
  | 'macarons'
  | 'cupcake'
  | 'basque-cheesecake'
  | 'lemon-tea-cake'
  | 'chocolate-walnut-cake'
  | 'cinnamon-apple-cake';

interface Pastry3DViewerProps {
  model: PastryModelType;
  textureUrl: string;
  label: string;
  heightClass?: string;
  className?: string;
  /** Retained for fallback layout compatibility when WebGL is unavailable */
  keyOutCreamBg?: boolean;
  onTogglePause?: (paused: boolean) => void;
}

const MODELS_MODULE_URL = '/assets/aistudio/crumbtheory3dmodels_9e48c1f1.js';

const MODEL_KEY_MAP: Record<PastryModelType, string> = {
  'basque-cheesecake': 'basqueCheesecake',
  'lemon-tea-cake': 'lemonTeaCake',
  'chocolate-walnut-cake': 'chocolateWalnutCake',
  'cinnamon-apple-cake': 'cinnamonAppleCake',
  croissant: 'frenchCroissant',
  macarons: 'parisianMacarons',
  cupcake: 'chocolateDripCupcake',
};

const BASE_PITCH = 0.24;

let modelsRegistryPromise: Promise<Record<string, string>> | null = null;
const decodedGlbCache = new Map<PastryModelType, ArrayBuffer>();

function decodeBase64DataUriToArrayBuffer(dataUri: string): ArrayBuffer {
  const commaIdx = dataUri.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUri.slice(commaIdx + 1) : dataUri;
  const binaryStr = window.atob(base64);
  const len = binaryStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return bytes.buffer;
}

async function fetchCrumb3DModelsRegistry(): Promise<Record<string, string>> {
  const response = await fetch(MODELS_MODULE_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch 3D models bundle (HTTP ${response.status})`);
  }
  const source = await response.text();
  const registry: Record<string, string> = {};
  const entryPattern =
    /["']?([A-Za-z0-9_]+)["']?\s*:\s*["'](data:model\/gltf-binary;base64,[^"']+)["']/g;
  let match: RegExpExecArray | null;
  while ((match = entryPattern.exec(source)) !== null) {
    registry[match[1]] = match[2];
  }
  if (Object.keys(registry).length === 0) {
    throw new Error('No GLB model entries found in 3D models bundle');
  }
  return registry;
}

async function loadCrumb3DModelBuffer(model: PastryModelType): Promise<ArrayBuffer> {
  const cached = decodedGlbCache.get(model);
  if (cached) {
    return cached.slice(0);
  }

  if (!modelsRegistryPromise) {
    modelsRegistryPromise = fetchCrumb3DModelsRegistry();
  }

  const registry = await modelsRegistryPromise;
  const exportKey = MODEL_KEY_MAP[model];
  const dataUri = registry[exportKey];
  if (!dataUri) {
    throw new Error(`3D model "${exportKey}" not found in bundle`);
  }

  const buffer = decodeBase64DataUriToArrayBuffer(dataUri);
  decodedGlbCache.set(model, buffer);
  return buffer.slice(0);
}

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry?.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of materials) {
      if (!mat) continue;
      const std = mat as THREE.MeshStandardMaterial;
      std.map?.dispose();
      std.normalMap?.dispose();
      std.roughnessMap?.dispose();
      std.metalnessMap?.dispose();
      std.aoMap?.dispose();
      std.emissiveMap?.dispose();
      mat.dispose();
    }
  });
}

const isSoftwareWebGL = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
})();

interface ViewerInteractionState {
  paused: boolean;
  hovered: boolean;
  visible: boolean;
  autoSweepRemaining: number;
  hoverAnchorYaw: number;
  targetYaw: number;
  targetPitch: number;
  currentYaw: number;
  currentPitch: number;
  isDragging: boolean;
  dragLastX: number;
  dragLastY: number;
  dragMoved: boolean;
}

interface ActiveViewerEntry {
  canvas: HTMLCanvasElement;
  ctx2d: CanvasRenderingContext2D;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  pivot: THREE.Group;
  state: ViewerInteractionState;
  cssWidth: number;
  cssHeight: number;
  elapsed: number;
  needsRender: boolean;
}

/**
 * Shared single-WebGLRenderer stage pool so all 7+ 3D pastry viewers share ONE WebGL context
 * and ONE studio RoomEnvironment texture—preventing browser WebGL context-limit exhaustion.
 */
interface SharedWebGLPool {
  renderer: THREE.WebGLRenderer;
  envTexture: THREE.Texture;
  maxAnisotropy: number;
  dpr: number;
  currentW: number;
  currentH: number;
  entries: Set<ActiveViewerEntry>;
  rafId: number;
  swTimerId: number | null;
  lastNow: number;
  running: boolean;
}

let sharedPool: SharedWebGLPool | null = null;
let sharedPoolFailed = false;

function getSharedWebGLPool(): SharedWebGLPool | null {
  if (sharedPoolFailed) return null;
  if (sharedPool) return sharedPool;

  try {
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareWebGL,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.setPixelRatio(1);
    renderer.setSize(320, 260, false);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    pmrem.dispose();

    const dpr = isSoftwareWebGL ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    sharedPool = {
      renderer,
      envTexture: envRT.texture,
      maxAnisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()),
      dpr,
      currentW: 320,
      currentH: 260,
      entries: new Set(),
      rafId: 0,
      swTimerId: null,
      lastNow: performance.now(),
      running: false,
    };
    return sharedPool;
  } catch {
    sharedPoolFailed = true;
    return null;
  }
}

function renderViewerEntry(pool: SharedWebGLPool, entry: ActiveViewerEntry): void {
  const pixelW = Math.max(1, Math.round(entry.cssWidth * pool.dpr));
  const pixelH = Math.max(1, Math.round(entry.cssHeight * pool.dpr));

  if (entry.canvas.width !== pixelW || entry.canvas.height !== pixelH) {
    entry.canvas.width = pixelW;
    entry.canvas.height = pixelH;
  }

  if (pool.currentW !== pixelW || pool.currentH !== pixelH) {
    pool.renderer.setSize(pixelW, pixelH, false);
    pool.currentW = pixelW;
    pool.currentH = pixelH;
  }

  const aspect = entry.cssWidth / Math.max(1, entry.cssHeight);
  if (Math.abs(entry.camera.aspect - aspect) > 0.001) {
    entry.camera.aspect = aspect;
    entry.camera.updateProjectionMatrix();
  }

  pool.renderer.render(entry.scene, entry.camera);
  entry.ctx2d.clearRect(0, 0, pixelW, pixelH);
  entry.ctx2d.drawImage(pool.renderer.domElement, 0, 0, pixelW, pixelH);
  entry.needsRender = false;
}

function ensurePoolLoopRunning(pool: SharedWebGLPool): void {
  if (pool.running) return;
  pool.running = true;
  pool.lastNow = performance.now();

  const scheduleNext = () => {
    if (pool.entries.size === 0) {
      pool.running = false;
      return;
    }
    if (isSoftwareWebGL) {
      pool.swTimerId = window.setTimeout(() => {
        pool.swTimerId = null;
        if (pool.entries.size > 0) {
          pool.rafId = window.requestAnimationFrame(step);
        } else {
          pool.running = false;
        }
      }, 45);
    } else {
      pool.rafId = window.requestAnimationFrame(step);
    }
  };

  const step = (now: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - pool.lastNow) * 0.001));
    pool.lastNow = now;

    for (const entry of pool.entries) {
      const st = entry.state;
      if (!st.visible && !entry.needsRender) continue;

      if (!st.paused) {
        entry.elapsed += dt;

        // 1. On mouse enter -> smoothly perform ONE full 360° all-sides showcase spin on its own
        if (st.autoSweepRemaining > 0.001) {
          const spinStep = Math.min(st.autoSweepRemaining, dt * 3.15);
          st.autoSweepRemaining -= spinStep;
          st.currentYaw += spinStep;
          st.targetYaw = st.currentYaw;
          st.hoverAnchorYaw = st.currentYaw;
          const progress = 1 - st.autoSweepRemaining / (Math.PI * 2);
          const sweepPitch = BASE_PITCH + Math.sin(progress * Math.PI * 2) * 0.14;
          st.currentPitch = THREE.MathUtils.damp(st.currentPitch, sweepPitch, 7.5, dt);
        } else if (st.hovered || st.isDragging) {
          // 2. Follow mouse direction across all 360° sides & vertical tilt
          st.currentYaw = THREE.MathUtils.damp(st.currentYaw, st.targetYaw, 6.8, dt);
          st.currentPitch = THREE.MathUtils.damp(st.currentPitch, st.targetPitch, 6.8, dt);
        } else {
          // 3. Gentle continuous 360° turntable rotation when idle
          st.currentYaw += dt * 0.42;
          st.targetYaw = st.currentYaw;
          st.hoverAnchorYaw = st.currentYaw;
          st.currentPitch = THREE.MathUtils.damp(
            st.currentPitch,
            BASE_PITCH + Math.sin(entry.elapsed * 0.7) * 0.05,
            3.2,
            dt
          );
        }

        entry.pivot.position.y = Math.sin(entry.elapsed * 1.6) * 0.03;
      }

      entry.pivot.rotation.y = st.currentYaw;
      entry.pivot.rotation.x = st.currentPitch;

      renderViewerEntry(pool, entry);
    }

    scheduleNext();
  };

  pool.rafId = window.requestAnimationFrame(step);
}

/**
 * Real 3D GLB Interactive Pastry & Cake Viewer
 * Loads the authentic binary glTF (.glb) 3D models from CRUMB_3D_MODELS and renders them
 * in a studio-lit Three.js PBR showcase backed by a shared single-WebGLRenderer pool:
 * - Visible immediately on page load with a gentle 360° turntable rotation.
 * - Hover -> performs ONE complete smooth 360° all-sides showcase spin on its own.
 * - Mouse movement / drag -> smoothly rotates across all 360° sides & top angles in your mouse direction.
 * - Click -> immediately STOPS / locks at that exact angle; click again to resume.
 */
export function Pastry3DViewer({
  model,
  textureUrl,
  label,
  heightClass = 'h-[260px]',
  className = '',
  keyOutCreamBg = false,
  onTogglePause,
}: Pastry3DViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [fallbackMode, setFallbackMode] = useState(false);

  const stateRef = useRef<ViewerInteractionState>({
    paused: false,
    hovered: false,
    visible: true,
    autoSweepRemaining: 0,
    hoverAnchorYaw: 0,
    targetYaw: 0.35,
    targetPitch: BASE_PITCH,
    currentYaw: 0.35,
    currentPitch: BASE_PITCH,
    isDragging: false,
    dragLastX: 0,
    dragLastY: 0,
    dragMoved: false,
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const pool = getSharedWebGLPool();
    const ctx2d = canvas.getContext('2d');
    if (!pool || !ctx2d) {
      setFallbackMode(true);
      return;
    }

    let disposed = false;
    setModelLoaded(false);
    setFallbackMode(false);

    const scene = new THREE.Scene();
    scene.environment = pool.envTexture;

    const width = Math.max(1, container.clientWidth || 300);
    const height = Math.max(1, container.clientHeight || 260);

    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 50);
    camera.position.set(0, 0.36, 4.18);
    camera.lookAt(0, -0.02, 0);

    // Balanced patisserie studio lighting tuned for rich photographic GLB textures
    const hemiLight = new THREE.HemisphereLight(0xfff7ec, 0x7b564a, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e4, 1.05);
    keyLight.position.set(3.4, 4.6, 3.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf1f5ff, 0.35);
    fillLight.position.set(-3.6, 2.0, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffe1b6, 0.42);
    rimLight.position.set(0.4, 3.0, -3.8);
    scene.add(rimLight);

    const pivot = new THREE.Group();
    scene.add(pivot);

    // Soft grounded contact shadow underneath the 3D model
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(64, 64, 6, 64, 64, 60);
      grad.addColorStop(0, 'rgba(36, 19, 21, 0.24)');
      grad.addColorStop(0.55, 'rgba(36, 19, 21, 0.09)');
      grad.addColorStop(1, 'rgba(36, 19, 21, 0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.CircleGeometry(1, 48);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, -0.74, 0);
    shadowMesh.visible = false;
    scene.add(shadowMesh);

    const entry: ActiveViewerEntry = {
      canvas,
      ctx2d,
      scene,
      camera,
      pivot,
      state: stateRef.current,
      cssWidth: width,
      cssHeight: height,
      elapsed: 0,
      needsRender: true,
    };

    pool.entries.add(entry);
    ensurePoolLoopRunning(pool);

    let loadedRoot: THREE.Object3D | null = null;
    const gltfLoader = new GLTFLoader();

    loadCrumb3DModelBuffer(model)
      .then((buffer) => {
        if (disposed) return;
        gltfLoader.parse(
          buffer,
          '',
          (gltf) => {
            if (disposed) {
              disposeObject3D(gltf.scene);
              return;
            }

            const root = gltf.scene;
            root.traverse((obj) => {
              const mesh = obj as THREE.Mesh;
              if (!mesh.isMesh) return;
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              for (const mat of mats) {
                if (!mat) continue;
                const std = mat as THREE.MeshStandardMaterial;
                if (std.map) {
                  std.map.colorSpace = THREE.SRGBColorSpace;
                  std.map.anisotropy = pool.maxAnisotropy;
                  std.map.needsUpdate = true;
                }
                if ('envMapIntensity' in std) {
                  std.envMapIntensity = 0.32;
                }
                std.needsUpdate = true;
              }
            });

            // Auto-center and uniformly normalize every model so zero edges clip during 360° spin
            root.updateMatrixWorld(true);
            const box = new THREE.Box3().setFromObject(root);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z, 0.001);
            const targetSpan = 1.92;
            const scaleFactor = targetSpan / maxDim;

            root.scale.setScalar(scaleFactor);
            root.position.set(
              -center.x * scaleFactor,
              -center.y * scaleFactor,
              -center.z * scaleFactor
            );

            loadedRoot = root;
            pivot.add(root);

            const halfH = size.y * 0.5 * scaleFactor;
            shadowMesh.position.y = -halfH - 0.08;
            const footprint = Math.max(size.x, size.z) * scaleFactor * 0.6;
            shadowMesh.scale.set(footprint, footprint, 1);
            shadowMesh.visible = true;

            entry.needsRender = true;
            renderViewerEntry(pool, entry);
            setModelLoaded(true);
          },
          () => {
            if (!disposed) setFallbackMode(true);
          }
        );
      })
      .catch(() => {
        if (!disposed) setFallbackMode(true);
      });

    const io = new IntersectionObserver(
      (entries) => {
        stateRef.current.visible = entries[0]?.isIntersecting ?? true;
        if (stateRef.current.visible) {
          entry.needsRender = true;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const ro = new ResizeObserver(() => {
      entry.cssWidth = Math.max(1, container.clientWidth);
      entry.cssHeight = Math.max(1, container.clientHeight);
      entry.needsRender = true;
    });
    ro.observe(container);

    return () => {
      disposed = true;
      pool.entries.delete(entry);
      io.disconnect();
      ro.disconnect();
      if (loadedRoot) {
        pivot.remove(loadedRoot);
        disposeObject3D(loadedRoot);
        loadedRoot = null;
      }
      shadowGeo.dispose();
      shadowTex.dispose();
      shadowMat.dispose();
    };
  }, [model]);

  const handlePointerEnter = () => {
    setIsHovered(true);
    const st = stateRef.current;
    st.hovered = true;
    st.hoverAnchorYaw = st.currentYaw;
    if (!st.paused && st.autoSweepRemaining <= 0.01) {
      st.autoSweepRemaining = Math.PI * 2;
    }
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    const st = stateRef.current;
    st.hovered = false;
    st.isDragging = false;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = stateRef.current;
    st.isDragging = true;
    st.dragLastX = e.clientX;
    st.dragLastY = e.clientY;
    st.dragMoved = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = stateRef.current;
    if (st.paused) return;

    if (st.isDragging) {
      const dx = e.clientX - st.dragLastX;
      const dy = e.clientY - st.dragLastY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        st.dragMoved = true;
        st.autoSweepRemaining = 0;
      }
      st.targetYaw += dx * 0.015;
      st.hoverAnchorYaw = st.targetYaw;
      st.targetPitch = THREE.MathUtils.clamp(st.targetPitch + dy * 0.012, -0.45, 1.15);
      st.dragLastX = e.clientX;
      st.dragLastY = e.clientY;
      return;
    }

    if (st.hovered && st.autoSweepRemaining <= 0.05) {
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      st.targetYaw = st.hoverAnchorYaw + nx * Math.PI * 2;
      st.targetPitch = THREE.MathUtils.clamp(BASE_PITCH + ny * 0.95, -0.35, 1.05);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = stateRef.current;
    const wasDrag = st.dragMoved;
    st.isDragging = false;

    if (!wasDrag) {
      e.stopPropagation();
      const nextPaused = !st.paused;
      st.paused = nextPaused;
      if (nextPaused) {
        st.autoSweepRemaining = 0;
      } else {
        st.hoverAnchorYaw = st.currentYaw;
      }
      setIsPaused(nextPaused);
      onTogglePause?.(nextPaused);
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const next = !stateRef.current.paused;
          stateRef.current.paused = next;
          if (next) stateRef.current.autoSweepRemaining = 0;
          setIsPaused(next);
          onTogglePause?.(next);
        }
      }}
      aria-label={`Interactive 360-degree 3D model of ${label}. Hover to spin 360 degrees, move or drag mouse to inspect all sides, click to stop or resume.`}
      className={`relative w-full ${heightClass} select-none cursor-grab active:cursor-grabbing ${className}`}
    >
      {fallbackMode ? (
        <img
          src={textureUrl}
          alt={label}
          referrerPolicy="no-referrer"
          className={`w-full h-full ${keyOutCreamBg ? 'object-contain p-3' : 'object-cover rounded-2xl'}`}
        />
      ) : (
        <>
          <canvas ref={canvasRef} className="block w-full h-full" />
          {!modelLoaded && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <img
                src={textureUrl}
                alt={label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain opacity-35 blur-[2px] p-6"
              />
            </div>
          )}
        </>
      )}

      <div className="pointer-events-none absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF6F0]/95 border border-[#6E1E2A]/15 text-[10px] font-mono font-semibold text-[#5B4245]">
        {isPaused ? (
          <>
            <Play className="w-2.5 h-2.5 text-[#6E1E2A]" />
            <span>Stopped · Click</span>
          </>
        ) : isHovered ? (
          <>
            <Pause className="w-2.5 h-2.5 text-[#C59B43]" />
            <span>360° · Click to Stop</span>
          </>
        ) : (
          <>
            <RotateCw className="w-2.5 h-2.5 text-[#C59B43]" />
            <span>3D 360° · Hover</span>
          </>
        )}
      </div>
    </div>
  );
}
