import { segmentOf } from '../data/catalog';
import type { Segment } from '../lib/types';
import { CarSilhouette } from './CarSilhouette';
import './SegmentStairs.css';

const STAIRS = ['car-mini', 'car-small', 'car-compact', 'car-mid', 'car-large', 'car-full'];
const SIDE = ['suv-small', 'suv-compact', 'suv-mid', 'suv-large', 'mpv', 'sports'];

/** Size classes as stairs (PROMPT 3.3); SUV, minivan and sports cars sit beside them. */
export function SegmentStairs({ current, bodyType, showCode = false }: { current?: Segment; bodyType?: string; showCode?: boolean }) {
  return (
    <div className="segment-stairs">
      <div className="stairs" role="list">
        {STAIRS.map((id, i) => {
          const s = segmentOf(id)!;
          const on = current?.id === id;
          return (
            <div key={id} className={`stair${on ? ' on' : ''}`} role="listitem" aria-current={on || undefined}>
              {on && <CarSilhouette type={bodyType ?? 'sedan'} width={40} color="var(--ink)" />}
              <div className="step" style={{ height: 18 + i * 12 }} />
              <span className="stair-name">{s.kidLabel}</span>
            </div>
          );
        })}
      </div>
      <div className="stairs-side" role="list">
        {SIDE.map((id) => {
          const s = segmentOf(id)!;
          const on = current?.id === id;
          return (
            <span key={id} role="listitem" className={on ? 'on' : ''} aria-current={on || undefined}>
              {s.kidLabel}
              {on && ' ★'}
            </span>
          );
        })}
      </div>
      {showCode && current?.eu && <p className="stairs-code">유럽식 표시: {current.eu}</p>}
    </div>
  );
}
