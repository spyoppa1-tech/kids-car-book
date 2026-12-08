import { usePlay } from '../app/play';
import { dayLabel } from '../lib/stamps';
import './StampButton.css';

/** Big "봤어요!" button for a car seen in real life (PROMPT 8.2). Only the date is kept. */
export function StampButton({ id, name }: { id: string; name: string }) {
  const { playOn, stampOf, stamp, unstamp } = usePlay();
  if (!playOn) return null;
  const s = stampOf(id);
  if (!s) {
    return (
      <button type="button" className="stamp-btn" onClick={() => stamp(id)} aria-label={`${name} 봤어요! 도장 찍기`}>
        봤어요! 도장 찍기
      </button>
    );
  }
  return (
    <div className="stamp-done" role="status">
      <span className="stamp-mark" aria-hidden="true">봤어요</span>
      <span className="stamp-text">{dayLabel(s.date)}에 봤어요!</span>
      <button type="button" className="stamp-undo" onClick={() => unstamp(id)} aria-label={`${name} 도장 지우기`}>
        지우기
      </button>
    </div>
  );
}
