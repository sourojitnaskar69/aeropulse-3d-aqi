import { useEffect } from 'react';

/**
 * Lightweight zero-UI Gamepad navigation hook.
 * Activates ONLY when a physical gamepad/controller is connected:
 *  - D-Pad Left/Right or Up/Down moves keyboard focus across interactive controls
 *  - Button A (0) clicks the currently focused element
 *  - Smoothly respects cooldown so couch/TV navigation feels crisp and deliberate
 */
export default function useGamepadNav() {
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return undefined;

    let rafId = null;
    let lastMove = 0;
    let lastConfirm = 0;
    let active = false;

    const getFocusable = () => {
      const modal = document.querySelector('[aria-modal="true"]');
      const scope = modal || document;
      return Array.from(
        scope.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex="0"]'
        )
      ).filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      });
    };

    const moveFocus = (delta) => {
      const items = getFocusable();
      if (!items.length) return;
      const idx = items.indexOf(document.activeElement);
      const nextIdx = idx < 0 ? 0 : (idx + delta + items.length) % items.length;
      const target = items[nextIdx];
      target.focus({ preventScroll: false });
      target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    };

    const dispatchKey = (target, key) => {
      target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    };

    let lastBack = 0;
    const poll = (now) => {
      if (!active) return;
      const pads = navigator.getGamepads();
      const pad = pads && Array.from(pads).find(Boolean);
      if (pad) {
        const axisX = pad.axes?.[0] ?? 0;
        const axisY = pad.axes?.[1] ?? 0;
        const rAxisX = pad.axes?.[2] ?? 0;
        const rAxisY = pad.axes?.[3] ?? 0;
        const right = pad.buttons?.[15]?.pressed || axisX > 0.55;
        const left = pad.buttons?.[14]?.pressed || axisX < -0.55;
        const down = pad.buttons?.[13]?.pressed || axisY > 0.55;
        const up = pad.buttons?.[12]?.pressed || axisY < -0.55;
        const confirm = pad.buttons?.[0]?.pressed;
        const back = pad.buttons?.[1]?.pressed;
        const zoomOut = pad.buttons?.[6]?.pressed;
        const zoomIn = pad.buttons?.[7]?.pressed;

        const focusedEl = document.activeElement;
        const onCanvas = focusedEl && focusedEl.tagName === 'CANVAS';

        if (back && now - lastBack > 320) {
          lastBack = now;
          dispatchKey(focusedEl || document, 'Escape');
        } else if (onCanvas && (Math.abs(rAxisX) > 0.45 || Math.abs(rAxisY) > 0.45 || zoomIn || zoomOut)) {
          if (now - lastMove > 80) {
            lastMove = now;
            if (rAxisX > 0.45) dispatchKey(focusedEl, 'ArrowRight');
            if (rAxisX < -0.45) dispatchKey(focusedEl, 'ArrowLeft');
            if (rAxisY > 0.45) dispatchKey(focusedEl, 'ArrowDown');
            if (rAxisY < -0.45) dispatchKey(focusedEl, 'ArrowUp');
            if (zoomIn) dispatchKey(focusedEl, '+');
            if (zoomOut) dispatchKey(focusedEl, '-');
          }
        } else if ((right || down) && now - lastMove > 220) {
          lastMove = now;
          moveFocus(1);
        } else if ((left || up) && now - lastMove > 220) {
          lastMove = now;
          moveFocus(-1);
        }
        if (confirm && now - lastConfirm > 320) {
          lastConfirm = now;
          if (focusedEl && typeof focusedEl.click === 'function') focusedEl.click();
        }
      }
      rafId = requestAnimationFrame(poll);
    };

    const onConnect = () => {
      if (!active) {
        active = true;
        rafId = requestAnimationFrame(poll);
      }
    };
    const onDisconnect = () => {
      const remaining = Array.from(navigator.getGamepads() || []).some(Boolean);
      if (!remaining) {
        active = false;
        if (rafId) cancelAnimationFrame(rafId);
      }
    };

    window.addEventListener('gamepadconnected', onConnect);
    window.addEventListener('gamepaddisconnected', onDisconnect);
    if (Array.from(navigator.getGamepads() || []).some(Boolean)) onConnect();

    return () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('gamepadconnected', onConnect);
      window.removeEventListener('gamepaddisconnected', onDisconnect);
    };
  }, []);
}
