// Simple side-view silhouettes used when a car has no photo, and on picture buttons.

export const SHAPES: Record<string, { d: string; wheels: [number, number] }> = {
  sedan: { d: 'M4 28 Q4 22 12 21 L28 19 Q36 9 50 9 L64 9 Q74 10 82 19 L94 21 Q98 22 98 28 L98 31 L4 31 Z', wheels: [22, 78] },
  hatchback: { d: 'M4 29 Q4 21 12 20 L24 18 Q32 7 48 7 L70 7 Q76 7 80 16 L94 19 Q98 20 98 26 L98 31 L4 31 Z', wheels: [22, 78] },
  wagon: { d: 'M4 29 Q4 21 12 20 L24 18 Q32 8 46 7 L86 7 Q91 7 93 14 L96 20 Q98 22 98 28 L98 31 L4 31 Z', wheels: [22, 79] },
  suv: { d: 'M3 30 L3 18 Q3 14 8 13 L22 12 Q28 4 38 4 L76 4 Q84 4 88 12 L95 14 Q98 15 98 20 L98 31 L3 31 Z', wheels: [22, 79] },
  mpv: { d: 'M3 30 L3 12 Q3 4 12 4 L80 4 Q88 4 92 11 L97 18 Q98 20 98 24 L98 31 L3 31 Z', wheels: [20, 80] },
  van: { d: 'M3 30 L3 6 Q3 3 7 3 L84 3 Q90 3 93 9 L97 17 Q98 20 98 24 L98 31 L3 31 Z', wheels: [20, 80] },
  coupe: { d: 'M3 29 Q3 23 10 22 L28 19 Q40 10 54 10 L66 11 Q76 13 84 20 L95 23 Q99 24 98 29 L98 31 L3 31 Z', wheels: [22, 80] },
  convertible: { d: 'M3 29 Q3 25 10 24 L32 22 L40 17 L44 22 L84 22 L95 24 Q99 25 98 29 L98 31 L3 31 Z', wheels: [22, 80] },
  pickup: { d: 'M3 30 L3 16 L50 16 L52 6 Q53 4 58 4 L78 4 Q84 4 87 11 L95 14 Q98 15 98 20 L98 31 L3 31 Z', wheels: [20, 80] },
};

/** Highest point of a silhouette path (smallest y). Shapes stand on y = 38 (bottom of the wheels). */
export function roofOf(d: string): number {
  const nums = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  let top = Infinity;
  for (let i = 1; i < nums.length; i += 2) top = Math.min(top, nums[i]);
  return top;
}

interface Props {
  type: string;
  width?: number | string;
  color?: string;
  outline?: boolean;
  label?: string;
}

export function CarSilhouette({ type, width = 200, color = 'var(--blue)', outline = false, label }: Props) {
  const s = SHAPES[type] ?? SHAPES.sedan;
  return (
    <svg
      width={width}
      viewBox="0 -1 100 40"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ display: 'block', overflow: 'visible' }}
    >
      <path d={s.d} fill={outline ? 'none' : color} stroke={outline ? color : 'none'} strokeWidth={outline ? 2 : 0} strokeLinejoin="round" />
      {s.wheels.map((x) => (
        <g key={x}>
          <circle cx={x} cy={31} r={7} fill={outline ? 'none' : 'var(--ink)'} stroke={outline ? color : 'none'} strokeWidth={outline ? 2 : 0} />
          {!outline && <circle cx={x} cy={31} r={3} fill="#C9D3E0" />}
        </g>
      ))}
    </svg>
  );
}
