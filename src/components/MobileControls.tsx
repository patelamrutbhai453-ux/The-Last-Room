import React, { useRef, useState } from 'react';
import { Hand } from 'lucide-react';
import type { InteractableTarget } from '../types/game';

interface MobileControlsProps {
  onMove: (x: number, y: number) => void;
  onInteract: () => void;
  target: InteractableTarget | null;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  onMove,
  onInteract,
  target,
}) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const touchIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const maxRadius = 42;

  const updateStick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / maxRadius, -dy / maxRadius);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    if (touchIdRef.current !== null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    touchIdRef.current = t.identifier;
    updateStick(t.clientX, t.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    e.stopPropagation();
    if (touchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === touchIdRef.current) {
        updateStick(t.clientX, t.clientY);
        break;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.stopPropagation();
    if (touchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touchIdRef.current) {
        touchIdRef.current = null;
        setKnob({ x: 0, y: 0 });
        onMove(0, 0);
        break;
      }
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between px-4 pb-3 sm:px-7 sm:pb-5">
      {/* Left Virtual Movement Joystick */}
      <div
        ref={baseRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        aria-label="Movement joystick"
        className="pointer-events-auto relative flex h-28 w-28 items-center justify-center rounded-full border border-[#d4a259]/35 bg-[#0a0f18]/75 sm:h-32 sm:w-32"
      >
        <div className="h-12 w-12 rounded-full border border-[#d4a259]/20 sm:h-14 sm:w-14" />
        <div
          style={{
            transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
          }}
          className="absolute h-11 w-11 rounded-full border border-[#e7be72]/70 bg-[#d4a259]/35 shadow-lg transition-transform duration-75 sm:h-12 sm:w-12"
        />
      </div>

      {/* Right Context-Sensitive Interact Button */}
      <div className="pointer-events-auto flex flex-col items-end gap-1.5">
        <button
          type="button"
          onClick={onInteract}
          disabled={!target}
          className={`flex h-14 min-w-14 items-center justify-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors sm:h-16 sm:px-5 sm:text-sm ${
            target
              ? 'border-[#e7be72] bg-[#d4a259] text-[#090d14] active:scale-95'
              : 'border-white/15 bg-[#0a0f18]/70 text-[#8a94a6]'
          }`}
        >
          <Hand className="h-4 w-4 sm:h-5 sm:w-5" />
          <span className="whitespace-nowrap">Interact</span>
        </button>
        <span className="text-[10px] text-[#9aa5b8] sm:text-[11px]">Drag screen to look</span>
      </div>
    </div>
  );
};
