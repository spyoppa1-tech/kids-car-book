import { useEffect, useRef, useState } from 'react';
import { useMode } from '../app/mode';
import './ParentButton.css';

export const HOLD_MS = 3000;

/**
 * Kid mode: hold for 3 seconds to enter parent mode; a ring fills while holding,
 * and letting go early cancels. Parent mode: one tap returns to kid mode.
 */
export function ParentButton({ compact = false }: { compact?: boolean }) {
  const { parent, enterParent, exitParent } = useMode();
  const [progress, setProgress] = useState(0);
  const start = useRef<number | null>(null);
  const frame = useRef<number | null>(null);

  const stop = () => {
    if (frame.current != null) cancelAnimationFrame(frame.current);
    frame.current = null;
    start.current = null;
    setProgress(0);
  };
  useEffect(() => stop, []);

  const tick = () => {
    if (start.current == null) return;
    const p = Math.min(1, (performance.now() - start.current) / HOLD_MS);
    setProgress(p);
    if (p >= 1) {
      stop();
      enterParent();
    } else frame.current = requestAnimationFrame(tick);
  };

  if (parent) {
    return (
      <button className="parent-btn on" onClick={exitParent}>
        {compact ? '아이 모드로' : '아이 모드로 돌아가기'}
      </button>
    );
  }

  const r = 11;
  const c = 2 * Math.PI * r;
  return (
    <button
      className="parent-btn"
      aria-label="엄마·아빠 모드: 3초 동안 길게 누르세요"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        start.current = performance.now();
        frame.current = requestAnimationFrame(tick);
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onPointerLeave={stop}
      onContextMenu={(e) => e.preventDefault()}
    >
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <circle cx="13" cy="13" r={r} fill="none" stroke="var(--line)" strokeWidth="3" />
        <circle
          cx="13" cy="13" r={r} fill="none" stroke="var(--blue)" strokeWidth="3" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - progress)} transform="rotate(-90 13 13)"
        />
      </svg>
      <span>{progress > 0 ? '계속 누르세요…' : compact ? '엄마·아빠' : '엄마·아빠 모드'}</span>
    </button>
  );
}
