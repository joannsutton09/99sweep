'use client';

import { useEffect, useRef } from 'react';

/**
 * iOS-style touch indicator: a translucent soft circle that appears at the
 * pointer/finger on press, follows while dragging or scrolling, and fades out
 * shortly after release / scroll end. Purely decorative (pointer-events: none),
 * all listeners passive so scrolling is never blocked. Native cursor untouched.
 */
const SIZE = 48;
const HIDE_DELAY = 250;

export function TouchIndicator() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    let x = 0, y = 0, tx = 0, ty = 0;
    let raf = 0;
    let pressed = false;
    let visible = false;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const render = () => {
      // Light smoothing; snap when reduced motion is requested.
      const k = reduced.matches ? 1 : 0.45;
      x += (tx - x) * k;
      y += (ty - y) * k;
      el.style.transform = `translate3d(${x - SIZE / 2}px, ${y - SIZE / 2}px, 0)`;
      el.style.scale = visible ? "1" : "0.6";
      if (visible && (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3)) {
        raf = requestAnimationFrame(render);
      } else {
        raf = 0;
      }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(render); };

    const show = (px: number, py: number, snap: boolean) => {
      tx = px; ty = py;
      if (snap || !visible) { x = px; y = py; }
      if (hideTimer) clearTimeout(hideTimer);
      if (!visible) { visible = true; el.style.opacity = '1'; }
      kick();
    };
    const scheduleHide = () => {
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        if (pressed) return;
        visible = false;
        el.style.opacity = '0';
        kick();
      }, HIDE_DELAY);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button > 0) return;
      pressed = true;
      show(e.clientX, e.clientY, true);
    };
    const onMove = (e: PointerEvent) => { if (pressed) show(e.clientX, e.clientY, false); };
    const onUp = () => { pressed = false; scheduleHide(); };
    // Touch scrolling cancels pointer events; follow via touch events.
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) { pressed = true; show(t.clientX, t.clientY, false); }
    };
    const onTouchEnd = (e: TouchEvent) => { if (e.touches.length === 0) onUp(); };
    let lastX = -1, lastY = -1;
    const onHover = (e: PointerEvent) => { if (e.pointerType === 'mouse') { lastX = e.clientX; lastY = e.clientY; } };
    const onWheel = (e: WheelEvent) => {
      show(lastX >= 0 ? lastX : e.clientX, lastY >= 0 ? lastY : e.clientY, false);
      scheduleHide();
    };

    const opts: AddEventListenerOptions = { passive: true };
    window.addEventListener('pointerdown', onDown, opts);
    window.addEventListener('pointermove', onMove, opts);
    window.addEventListener('pointermove', onHover, opts);
    window.addEventListener('pointerup', onUp, opts);
    window.addEventListener('pointercancel', onUp, opts);
    window.addEventListener('touchmove', onTouchMove, opts);
    window.addEventListener('touchend', onTouchEnd, opts);
    window.addEventListener('touchcancel', onTouchEnd, opts);
    window.addEventListener('wheel', onWheel, opts);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointermove', onHover);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('wheel', onWheel);
      if (raf) cancelAnimationFrame(raf);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="touch-indicator"
      style={{ width: SIZE, height: SIZE }}
    />
  );
}
