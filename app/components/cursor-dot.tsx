"use client";

import { useEffect, useRef } from "react";

export function CursorDot() {
  const ballRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ball = ballRef.current;
    if (!ball) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (reducedMotion || !finePointer) return;

    const mouse = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    const ratio = 0.07;
    let firstMove = true;
    let rafId = 0;
    let lastTime = performance.now();

    const applyTransform = () => {
      ball.style.transform = `translate3d(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px, 0) translate(-50%, -50%)`;
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;

      if (firstMove) {
        pos.x = mouse.x;
        pos.y = mouse.y;
        firstMove = false;
        ball.style.opacity = "1";
        applyTransform();
      }
    };

    const onMouseLeave = () => {
      ball.style.opacity = "0";
    };

    const onMouseEnter = () => {
      if (!firstMove) {
        ball.style.opacity = "1";
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!firstMove) {
        const step = 1 - Math.pow(1 - ratio, dt * 60);
        const dx = mouse.x - pos.x;
        const dy = mouse.y - pos.y;

        if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
          pos.x += dx * step;
          pos.y += dy * step;
          applyTransform();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
    };
  }, []);

  return (
    <div
      ref={ballRef}
      aria-hidden="true"
      className="fixed top-0 left-0 w-2 h-2 rounded-full bg-[#059669] pointer-events-none z-[9999] hidden md:block will-change-transform opacity-0 transition-opacity duration-150"
    />
  );
}
