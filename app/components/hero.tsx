"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { CtaButton } from "@/components/cta-button";


export const SPHERE_PRIMARY_COLOR = "#059669";   // Main brand particle color (Emerald)
export const SPHERE_SECONDARY_COLOR = "#1f2937"; // Contrast/shadow particle color (Dark Slate)
export const SPHERE_DESKTOP_OPACITY = 0.95;     // Desktop sphere opacity (bolder)
export const SPHERE_MOBILE_OPACITY = 0.70;      // Mobile sphere opacity (lighter, prevents bold clumping)

const HERO_HEADLINE = "Build the website you actually need?";

export function Hero() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Handle Three.js Interactive Particle Sphere
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 767px)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
      });
    } catch (e) {
      console.warn("Three.js WebGL unavailable:", e);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.touchAction = "pan-y";
    canvas.style.cursor = "grab";
    const initialOpacity = mobile ? SPHERE_MOBILE_OPACITY : SPHERE_DESKTOP_OPACITY;
    canvas.style.opacity = mobile ? "0.95" : "0.95";

    mount.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.5, 100);
    camera.position.z = 5;

    // Mobile uses fewer particles to prevent dense clumping on small screens
    const count = mobile ? 3600 : 12000;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const angle = i * goldenAngle;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      seeds[i] = Math.random();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const uniforms = {
      uTime: { value: 0 },
      uRadius: { value: 1.4 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uRotation: { value: new THREE.Vector2() },
      uPointer: { value: new THREE.Vector2(100, 100) },
      uHover: { value: 0 },
      uColor1: { value: new THREE.Color(SPHERE_PRIMARY_COLOR) },
      uColor2: { value: new THREE.Color(SPHERE_SECONDARY_COLOR) },
      uOpacity: { value: initialOpacity },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,

      vertexShader: `
        uniform float uTime;
        uniform float uRadius;
        uniform float uPixelRatio;
        uniform vec2 uRotation;
        uniform vec2 uPointer;
        uniform float uHover;

        attribute float aSeed;

        varying float vAlpha;
        varying float vSeed;

        void main() {
          vSeed = aSeed;
          vec3 n = normalize(position);

          float wave =
            sin(n.x * 12.0 + uTime * 0.65) *
            cos(n.y * 10.0 - uTime * 0.45) *
            sin(n.z * 11.0 + uTime * 0.35);

          vec3 p = n * uRadius * (1.0 + wave * 0.045);

          float cy = cos(uRotation.y);
          float sy = sin(uRotation.y);
          p.xz = mat2(cy, -sy, sy, cy) * p.xz;

          float cx = cos(uRotation.x);
          float sx = sin(uRotation.x);
          p.yz = mat2(cx, -sx, sx, cx) * p.yz;

          float rim = pow(
            1.0 - abs(p.z / max(length(p), 0.001)),
            2.5
          );

          vec4 viewPosition = modelViewMatrix * vec4(p, 1.0);
          vec4 clipPosition = projectionMatrix * viewPosition;

          vec2 screenPosition = clipPosition.xy / clipPosition.w;
          vec2 difference = screenPosition - uPointer;

          float distanceToMouse = length(difference);
          float influence = (1.0 - smoothstep(0.0, 0.38, distanceToMouse)) * uHover;

          vec2 direction = normalize(difference + vec2(0.0001));

          // Push particles outward near pointer
          viewPosition.xy += direction * influence * (0.2 + aSeed * 0.35);
          viewPosition.z += sin(aSeed * 70.0 + uTime * 2.0) * influence * 0.25;

          gl_Position = projectionMatrix * viewPosition;

          gl_PointSize = clamp(
            (1.4 + aSeed * 1.5 + influence)
            * uPixelRatio
            * (5.0 / -viewPosition.z),
            1.0,
            9.0
          );

          vAlpha = 0.12 + rim * 0.60 + influence * 0.25;
        }
      `,

      fragmentShader: `
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform float uOpacity;

        varying float vAlpha;
        varying float vSeed;

        void main() {
          float distanceFromCenter = length(gl_PointCoord - 0.5);
          float shape = 1.0 - smoothstep(0.12, 0.48, distanceFromCenter);
          float alpha = shape * vAlpha;

          if (alpha < 0.015) discard;

          // Smooth gradient mix between Color 1 and Color 2
          vec3 col = mix(uColor1, uColor2, vSeed * 0.65);

          gl_FragColor = vec4(col, alpha * uOpacity);
        }
      `,
    });

    const sphere = new THREE.Points(geometry, material);
    sphere.frustumCulled = false;
    scene.add(sphere);

    function resize() {
      if (!mount) return;
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (!width || !height) return;

      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      const visibleHeight = 2 * Math.tan(THREE.MathUtils.degToRad(22.5)) * 5;
      const screenWidth = window.innerWidth;

      let sphereScale: number;
      if (screenWidth < 640) {
        sphereScale = 0.42;
      } else if (screenWidth < 768) {
        sphereScale = 0.38;
      } else if (screenWidth < 1024) {
        sphereScale = 0.40;
      } else if (screenWidth < 1280) {
        sphereScale = 0.43;
      } else if (screenWidth < 1536) {
        sphereScale = 0.45;
      } else {
        sphereScale = 0.46;
      }

      const isMobileNow = screenWidth < 768;
      uniforms.uOpacity.value = isMobileNow ? SPHERE_MOBILE_OPACITY : SPHERE_DESKTOP_OPACITY;
      canvas.style.opacity = isMobileNow ? "0.65" : "0.95";

      uniforms.uRadius.value =
        Math.min(visibleHeight, visibleHeight * camera.aspect) * sphereScale;

      if (reducedMotion) {
        renderer.render(scene, camera);
      }
    }

    const pointer = new THREE.Vector2(100, 100);
    const targetRotation = new THREE.Vector2(0.15, 0);

    let hoverTarget = 0;
    let dragging = false;
    let previousX = 0;
    let previousY = 0;
    let capturedPointer: number | null = null;

    function updatePointer(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
      );
    }

    function onMove(event: PointerEvent) {
      if (reducedMotion) return;
      updatePointer(event);
      hoverTarget = 1;

      if (!dragging) return;
      targetRotation.y += (event.clientX - previousX) * 0.006;
      targetRotation.x += (event.clientY - previousY) * 0.006;
      targetRotation.x = THREE.MathUtils.clamp(targetRotation.x, -1.2, 1.2);

      previousX = event.clientX;
      previousY = event.clientY;
    }

    function onDown(event: PointerEvent) {
      if (reducedMotion || event.pointerType === "touch" || event.button !== 0) return;
      dragging = true;
      capturedPointer = event.pointerId;
      previousX = event.clientX;
      previousY = event.clientY;

      updatePointer(event);
      hoverTarget = 1;
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = "grabbing";
    }

    function onUp() {
      dragging = false;
      if (capturedPointer !== null && canvas.hasPointerCapture(capturedPointer)) {
        canvas.releasePointerCapture(capturedPointer);
      }
      capturedPointer = null;
      canvas.style.cursor = "grab";
      hoverTarget = 0;
    }

    function onLeave() {
      if (!dragging) hoverTarget = 0;
    }

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);

    let frame: number | null = null;
    let lastTime = 0;
    let visible = true;
    let disposed = false;

    function render(time: number) {
      frame = null;
      if (disposed || !visible || document.hidden) return;

      const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;

      if (!reducedMotion) {
        uniforms.uTime.value += delta;
        if (!dragging) {
          targetRotation.y += delta * (mobile ? 0.20 : 0.15);
        }

        const easing = 1 - Math.exp(-delta * 7);
        uniforms.uRotation.value.lerp(targetRotation, easing);
        uniforms.uPointer.value.lerp(pointer, easing);
        uniforms.uHover.value += (hoverTarget - uniforms.uHover.value) * easing;
      }

      renderer.render(scene, camera);

      if (!reducedMotion) {
        frame = requestAnimationFrame(render);
      }
    }

    function resume() {
      if (!disposed && visible && !document.hidden && frame === null) {
        lastTime = 0;
        frame = requestAnimationFrame(render);
      }
    }

    function onVisibilityChange() {
      if (document.hidden) {
        if (frame !== null) {
          cancelAnimationFrame(frame);
          frame = null;
        }
      } else {
        resume();
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        resume();
      } else if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    });

    const resizeObserver = new ResizeObserver(resize);
    resize();
    observer.observe(mount);
    resizeObserver.observe(mount);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      if (frame !== null) cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);

      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);

      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (mount.contains(canvas)) {
        mount.removeChild(canvas);
      }
    };
  }, []);

  const handleContactClick = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-contact-modal"));
    }
  };

  return (
    <section
      id="hero"
      data-sphere-hero
      className="relative isolate z-10 flex min-h-[100svh] items-center justify-center overflow-hidden bg-white py-20 sm:py-24 lg:py-28 text-neutral-900"
    >
      {/* Interactive 3D particle sphere background */}
      <div
        ref={mountRef}
        data-sphere-mount
        aria-hidden="true"
        className="absolute inset-0 z-0 pointer-events-auto"
      />

      {/* Hero Content Overlay */}
      <div className="pointer-events-none relative z-10 container mx-auto flex w-full max-w-5xl flex-col items-center px-3 sm:px-6 lg:px-10 text-center">
        {/* Eyebrow Badge with rotating light gradient border */}
        <div className="mb-6 sm:mb-7 lg:mb-8 pointer-events-auto">
          <span className="relative inline-flex overflow-hidden rounded-full p-[1.5px] shadow-sm">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2 animate-[spin_4s_linear_infinite] motion-reduce:animate-none"
              style={{
                background:
                  "conic-gradient(from 0deg, rgba(0,0,0,0.08) 0deg, rgba(0,0,0,0.08) 185deg, rgba(52,211,153,0.45) 245deg, #10b981 305deg, #6ee7b7 335deg, rgba(0,0,0,0.08) 360deg)",
              }}
            />
            <span className="relative z-10 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 sm:px-4 sm:py-1.5 text-[10px] sm:text-xs font-medium uppercase tracking-[0.22em] text-[#059669]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#059669] animate-pulse" />
              ZYWEBS DIGITAL STUDIO
            </span>
          </span>
        </div>

        {/* Static Hero Headline */}
        <h1 className="w-full max-w-[700px] text-[clamp(2.4rem,5.5vw,4.9rem)] font-light leading-[1.15] tracking-tight text-neutral-900 px-1 sm:px-0">
          {HERO_HEADLINE}
        </h1>

        {/* Description Paragraph (2 lines) */}
        <p className="mt-6 max-w-[800px] text-sm font-normal leading-relaxed text-black/65 sm:mt-7 sm:text-base lg:mt-8">
          We craft high-performing websites and digital experiences for ambitious businesses,
          <br className="hidden sm:inline" /> engineered to look sharp, load fast, and convert visitors into clients.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-3.5 sm:mt-10 md:mt-12 lg:mt-14 pointer-events-auto">
          <CtaButton href="#services" variant="primary">
            View Services
          </CtaButton>

          <CtaButton onClick={handleContactClick} variant="secondary">
            Let&apos;s Connect
          </CtaButton>
        </div>
      </div>

      {/* Trust Badge at Bottom Left (Mobile & Desktop) */}
      <div className="absolute bottom-8 lg:bottom-15 left-4 lg:left-10 z-20 pointer-events-auto flex items-center gap-2.5 sm:gap-3 select-none">
        <div className="h-8 sm:h-9 w-[2.5px] rounded-full bg-[#059669] shrink-0" />
        <div className="flex flex-col text-left">
          <span className="text-xs sm:text-sm font-normal sm:font-medium text-neutral-800 tracking-tight leading-tight">
            Trusted by <span className="text-[#059669] font-medium">10+</span> Clients
          </span>
          <span className="text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400 mt-0.5 leading-tight">
            ACROSS VARIOUS INDUSTRIES
          </span>
        </div>
      </div>
    </section>
  );
}

export default Hero;
