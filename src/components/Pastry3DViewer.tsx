import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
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
  /** True for studio cream-cutout pastries (croissant, macarons, cupcake) so cream bg keys out transparently */
  keyOutCreamBg?: boolean;
  onTogglePause?: (paused: boolean) => void;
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

/**
 * Photorealistic 3D Relief Shader (Vertex Displacement + Dynamic Studio Specular)
 * Converts a REAL 8K studio food photograph into a true sculpted 3D volumetric relief
 * with real depth parallax, dynamic directional bakery highlights, and zero cartoon clay geometry!
 */
const RELIEF_VERTEX = `
  uniform sampler2D uMap;
  uniform float uDepth;
  uniform float uKeyOutCream;
  varying vec2 vUv;
  varying float vHeight;
  varying vec3 vNormalDir;

  float sampleHeight(vec2 uv) {
    vec3 c = texture2D(uMap, clamp(uv, 0.002, 0.998)).rgb;
    vec2 centered = (uv - 0.5) * 2.0;
    float radialDome = max(0.0, 1.0 - dot(centered, centered) * 0.92);
    float luma = dot(c, vec3(0.299, 0.587, 0.114));

    if (uKeyOutCream > 0.5) {
      // Detect warm cream studio backdrop (#F4EBD9 .. #FAF6F0) and flatten it to 0 depth
      float bgDist = length(c - vec3(0.955, 0.915, 0.855));
      float subjectMask = smoothstep(0.055, 0.155, bgDist);
      // Sculpt real pastry folds & volume forward in Z-space
      return subjectMask * (0.48 * radialDome + 0.52 * (0.35 + (1.0 - abs(luma - 0.55)) * 0.65));
    }

    // For full-bleed studio cake photography, create rich sculptural spherical-dome + micro-relief depth
    return radialDome * 0.65 + luma * 0.35;
  }

  void main() {
    vUv = uv;
    float h = sampleHeight(uv);
    vHeight = h;

    // Finite-difference 3D surface normal from real photographic luminance & dome curvature
    float eps = 0.012;
    float hR = sampleHeight(uv + vec2(eps, 0.0));
    float hL = sampleHeight(uv - vec2(eps, 0.0));
    float hU = sampleHeight(uv + vec2(0.0, eps));
    float hD = sampleHeight(uv - vec2(0.0, eps));
    vec3 localNormal = normalize(vec3((hL - hR) * uDepth * 2.8, (hD - hU) * uDepth * 2.8, 1.0));
    vNormalDir = normalize(normalMatrix * localNormal);

    vec3 displaced = position + normal * (h * uDepth);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const RELIEF_FRAGMENT = `
  uniform sampler2D uMap;
  uniform float uKeyOutCream;
  uniform vec3 uLightDir;
  varying vec2 vUv;
  varying float vHeight;
  varying vec3 vNormalDir;

  void main() {
    vec3 col = texture2D(uMap, vUv).rgb;
    float alpha = 1.0;

    if (uKeyOutCream > 0.5) {
      // Smoothly remove the seamless warm cream studio background so ONLY the real 3D pastry floats
      float bgDist = length(col - vec3(0.955, 0.915, 0.855));
      float edgeFade = 1.0 - smoothstep(0.84, 0.98, length((vUv - 0.5) * 2.0));
      alpha = smoothstep(0.042, 0.125, bgDist) * edgeFade;
      if (alpha < 0.02) discard;
    } else {
      // Softly rounded luxury editorial bevel around full-frame cake photos
      vec2 edge = abs(vUv - 0.5) * 2.0;
      float corner = length(max(edge - vec2(0.84), 0.0));
      alpha = 1.0 - smoothstep(0.12, 0.16, corner);
      if (alpha < 0.02) discard;
    }

    // Subtle physically inspired directional studio lighting + warm rim catchlight as pastry turns
    vec3 N = normalize(vNormalDir);
    vec3 L = normalize(uLightDir);
    vec3 V = vec3(0.0, 0.0, 1.0);
    vec3 H = normalize(L + V);

    float diff = clamp(dot(N, L), 0.0, 1.0);
    float spec = pow(max(dot(N, H), 0.0), 26.0) * 0.14 * vHeight;
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.5) * 0.09 * vHeight;

    vec3 lit = col * (0.92 + diff * 0.14) + vec3(1.0, 0.95, 0.88) * (spec + rim);
    gl_FragColor = vec4(lit, alpha);
  }
`;

/**
 * 3D Realistic Photo-Relief Viewer (100% REAL Food Photography Sculpted in WebGL 3D)
 * - ZERO cartoon clay shapes, ZERO flat paper-card flipping!
 * - Always visible immediately on page load.
 * - Hover -> automatically performs ONE smooth 3D volumetric showcase orbit sweep on its own.
 * - Mouse movement -> smoothly rotates in the direction of your mouse with real 3D depth parallax & shifting studio light.
 * - Click -> immediately STOPS / locks at the exact angle; click again to resume.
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
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const stateRef = useRef({
    paused: false,
    hovered: false,
    visible: true,
    autoSweepRemaining: 0,
    targetYaw: 0,
    targetPitch: 0,
    currentYaw: 0,
    currentPitch: 0,
    isDragging: false,
    dragLastX: 0,
    dragLastY: 0,
    dragMoved: false,
  });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    camera.position.set(0, 0, 3.65);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareWebGL,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareWebGL ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 300, container.clientHeight || 260);
    container.appendChild(renderer.domElement);

    const texLoader = new THREE.TextureLoader();
    const photoTex = texLoader.load(textureUrl, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      const img = tex.image as HTMLImageElement | undefined;
      if (img && img.width && img.height) {
        const aspect = img.width / img.height;
        const baseH = keyOutCreamBg ? 2.15 : 2.05;
        mesh.scale.set(baseH * aspect, baseH, 1);
      }
    });

    // High-density subdivided plane sculpted in vertex shader by the real photo's depth
    const geo = new THREE.PlaneGeometry(1, 1, 80, 80);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: photoTex },
        uDepth: { value: keyOutCreamBg ? 0.42 : 0.28 },
        uKeyOutCream: { value: keyOutCreamBg ? 1.0 : 0.0 },
        uLightDir: { value: new THREE.Vector3(0.45, 0.55, 0.85) },
      },
      vertexShader: RELIEF_VERTEX,
      fragmentShader: RELIEF_FRAGMENT,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.scale.set(keyOutCreamBg ? 2.15 : 2.6, 2.05, 1);
    scene.add(mesh);

    // Soft dynamic contact shadow underneath floating studio pastries
    let shadowMesh: THREE.Mesh | null = null;
    if (keyOutCreamBg) {
      const sc = document.createElement('canvas');
      sc.width = 128;
      sc.height = 128;
      const sctx = sc.getContext('2d');
      if (sctx) {
        const g = sctx.createRadialGradient(64, 64, 4, 64, 64, 58);
        g.addColorStop(0, 'rgba(36, 19, 21, 0.24)');
        g.addColorStop(0.55, 'rgba(36, 19, 21, 0.08)');
        g.addColorStop(1, 'rgba(36, 19, 21, 0)');
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 128, 128);
      }
      const shadowTex = new THREE.CanvasTexture(sc);
      shadowMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 0.45),
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
        })
      );
      shadowMesh.position.set(0, -0.94, -0.2);
      scene.add(shadowMesh);
    }

    const io = new IntersectionObserver(
      (entries) => {
        stateRef.current.visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const handleResize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastNow) * 0.001);
      lastNow = now;

      const st = stateRef.current;
      if (!st.visible) return;

      if (!st.paused) {
        elapsed += dt;

        // 1. On mouse enter -> smoothly complete ONE full orbital 3D inspection sweep on its own
        if (st.autoSweepRemaining > 0.001) {
          const step = Math.min(st.autoSweepRemaining, dt * 3.0);
          st.autoSweepRemaining -= step;
          const p = 1 - st.autoSweepRemaining / (Math.PI * 2);
          // Rich volumetric 3D inspection orbit (never flips backwards into a blank card!)
          st.currentYaw = Math.sin(p * Math.PI * 2) * 0.56;
          st.currentPitch = Math.sin(p * Math.PI * 4) * 0.16;
        } else if (st.hovered || st.isDragging) {
          // 2. Follow mouse direction smoothly
          st.currentYaw = THREE.MathUtils.damp(st.currentYaw, st.targetYaw, 6.5, dt);
          st.currentPitch = THREE.MathUtils.damp(st.currentPitch, st.targetPitch, 6.5, dt);
        } else {
          // Gentle alive studio breath when idle
          st.currentYaw = THREE.MathUtils.damp(
            st.currentYaw,
            Math.sin(elapsed * 0.85) * 0.12,
            3.5,
            dt
          );
          st.currentPitch = THREE.MathUtils.damp(
            st.currentPitch,
            Math.cos(elapsed * 0.65) * 0.05,
            3.5,
            dt
          );
        }

        mesh.position.y = Math.sin(elapsed * 1.7) * 0.04;
      }

      mesh.rotation.y = st.currentYaw;
      mesh.rotation.x = st.currentPitch;

      // Dynamic studio specular light shifts naturally with rotation
      mat.uniforms.uLightDir.value.set(
        0.45 - st.currentYaw * 0.9,
        0.55 + st.currentPitch * 0.8,
        0.85
      );

      if (shadowMesh) {
        shadowMesh.position.x = -st.currentYaw * 0.22;
        const scale = 1 - Math.abs(st.currentYaw) * 0.15;
        shadowMesh.scale.set(scale, 1, 1);
      }

      renderer.render(scene, camera);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      geo.dispose();
      mat.dispose();
      photoTex.dispose();
      if (shadowMesh) {
        shadowMesh.geometry.dispose();
        const sm = shadowMesh.material as THREE.MeshBasicMaterial;
        sm.map?.dispose();
        sm.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [model, textureUrl, keyOutCreamBg]);

  const handlePointerEnter = () => {
    setIsHovered(true);
    const st = stateRef.current;
    st.hovered = true;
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
      st.targetYaw = THREE.MathUtils.clamp(st.targetYaw + dx * 0.012, -0.68, 0.68);
      st.targetPitch = THREE.MathUtils.clamp(st.targetPitch + dy * 0.01, -0.45, 0.45);
      st.dragLastX = e.clientX;
      st.dragLastY = e.clientY;
      return;
    }

    if (st.hovered && st.autoSweepRemaining <= 0.05) {
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      st.targetYaw = nx * 1.1;
      st.targetPitch = ny * 0.65;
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
      if (nextPaused) st.autoSweepRemaining = 0;
      setIsPaused(nextPaused);
      onTogglePause?.(nextPaused);
    }
  };

  return (
    <div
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
          setIsPaused(next);
          onTogglePause?.(next);
        }
      }}
      aria-label={`Interactive 3D realistic ${label}. Hover to inspect in 3D, move mouse to direct angle, click to stop or resume.`}
      className={`relative w-full ${heightClass} select-none cursor-grab active:cursor-grabbing ${className}`}
    >
      <div ref={mountRef} className="w-full h-full" />

      <div className="pointer-events-none absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF6F0]/95 border border-[#6E1E2A]/15 text-[10px] font-mono font-semibold text-[#5B4245]">
        {isPaused ? (
          <>
            <Play className="w-2.5 h-2.5 text-[#6E1E2A]" />
            <span>Stopped · Click</span>
          </>
        ) : isHovered ? (
          <>
            <Pause className="w-2.5 h-2.5 text-[#C59B43]" />
            <span>Click to Stop</span>
          </>
        ) : (
          <>
            <RotateCw className="w-2.5 h-2.5 text-[#C59B43]" />
            <span>3D Real · Hover</span>
          </>
        )}
      </div>
    </div>
  );
}
