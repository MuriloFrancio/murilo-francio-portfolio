import { useEffect, useRef, useSyncExternalStore } from 'react';
import { chooseDestination, freeDestinations, restingPhases } from './behavior.js';

const motionQuery = '(min-width: 64rem) and (min-height: 34rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const motionAllowed = () => window.matchMedia(motionQuery).matches && !document.hidden;
const serverSnapshot = () => false;

function subscribeToMotion(update) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  return () => {
    media.removeEventListener('change', update);
    document.removeEventListener('visibilitychange', update);
  };
}

export default function useTuxBehavior({ enabled, paused, popup, pose, sceneKey }) {
  const spriteRef = useRef(null);
  const canMove = useSyncExternalStore(subscribeToMotion, motionAllowed, serverSnapshot);
  const allowAnimation = canMove && enabled && !paused && !popup;

  useEffect(() => {
    const sprite = spriteRef.current;
    if (!sprite) return undefined;

    let current = {
      x: Number.parseFloat(sprite.style.getPropertyValue('--tux-x')) || 0,
      y: Number.parseFloat(sprite.style.getPropertyValue('--tux-y')) || 0,
    };
    let heading = Number(sprite.style.getPropertyValue('--tux-facing')) || -1;
    let phaseIndex = 0;
    let timer;
    let lastLook = -Infinity;
    let lastRun = -Infinity;

    function show(nextPose, target = current) {
      const distance = Math.hypot(target.x - current.x, target.y - current.y);
      if (target.x !== current.x) heading = Math.sign(target.x - current.x);
      if (nextPose === 'point') heading = -1;
      const time = Math.round(Math.min(1300, distance * (nextPose === 'run' ? 3 : 9)));

      sprite.dataset.tuxState = nextPose;
      if (distance > 0) {
        sprite.style.setProperty('--tux-x', `${target.x}px`);
        sprite.style.setProperty('--tux-y', `${target.y}px`);
        sprite.style.setProperty('--tux-travel', `${time}ms`);
      }
      sprite.style.setProperty('--tux-facing', heading);
      current = target;
      return time;
    }

    function later(callback, delay) {
      window.clearTimeout(timer);
      timer = window.setTimeout(callback, delay);
    }

    function targetAwayFrom(pointer) {
      const rect = sprite.getBoundingClientRect();
      const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      const transform = getComputedStyle(sprite).transform;
      const matrix = transform === 'none' ? null : new DOMMatrixReadOnly(transform);
      const position = matrix ? { x: matrix.m41, y: matrix.m42 } : current;
      const destination = chooseDestination(freeDestinations(rect, position), position, center, pointer);
      return destination === position ? current : destination;
    }

    function nextPhase() {
      const phase = restingPhases[phaseIndex];
      phaseIndex = (phaseIndex + 1) % restingPhases.length;
      const target = phase.pose === 'walk' ? targetAwayFrom() : current;
      const time = show(phase.pose === 'walk' && target === current ? 'look' : phase.pose, target);
      if (time > 0) {
        later(() => {
          show('idle');
          later(nextPhase, phase.delay - time);
        }, time);
      } else {
        later(nextPhase, phase.delay);
      }
    }

    function reactToPointer(event) {
      if (event.pointerType !== 'mouse' || event.clientX < window.innerWidth - 400) return;
      const now = performance.now();
      if (now - lastRun < 2200 || sprite.dataset.tuxState === 'celebrate') return;

      const rect = sprite.getBoundingClientRect();
      const distance = Math.hypot(event.clientX - rect.left - rect.width / 2, event.clientY - rect.top - rect.height / 2);
      if (distance < 48) {
        lastRun = now;
        const target = targetAwayFrom({ x: event.clientX, y: event.clientY });
        show(target === current ? 'look' : 'run', target);
        later(nextPhase, 850);
      } else if (distance < 85 && now - lastLook >= 2800) {
        lastLook = now;
        show('look');
        later(nextPhase, 1600);
      }
    }

    show(allowAnimation ? pose : 'sit');
    if (!allowAnimation) return undefined;

    later(nextPhase, pose === 'celebrate' ? 2500 : 4800);
    window.addEventListener('pointermove', reactToPointer, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointermove', reactToPointer);
    };
  }, [allowAnimation, pose, sceneKey]);

  return spriteRef;
}
