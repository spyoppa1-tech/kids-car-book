import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCollections } from '../app/collections';
import { useMode } from '../app/mode';
import { useMyHeight } from '../app/myHeight';
import { useBand } from '../app/useBand';
import { roofOf, SHAPES } from '../components/CarSilhouette';
import { Chip } from '../components/Chip';
import { SeatMap } from '../components/SeatMap';
import { bodyTypeOf, findCar, glossary, segmentOf } from '../data/catalog';
import { CROWN_LABEL, crowns, extremes, parseIds, type CrownKey } from '../lib/collections';
import { countryOf } from '../lib/country';
import { mm } from '../lib/measure';
import type { Car } from '../lib/types';
import '../components/CarCard.css';
import './Compare.css';

/** One colour per basket place, used in every picture and table on this page. */
const COLORS = ['#1F6FD6', '#D2462A', '#17804F', '#7B4CE0', '#B35F06'];
const PER_PAGE = { landscape: 5, portrait: 3, phone: 2 } as const;
const word = (id: string, parent: boolean) => {
  const t = glossary.find((g) => g.id === id)!;
  return parent ? `${t.kid} (${t.official})` : t.kid;
};

export function Compare() {
  const { parent } = useMode();
  const { compare, setCompare } = useCollections();
  const [params, setParams] = useSearchParams();
  const band = useBand();

  // A shared link fills the basket once; after that the basket is written back into the link (PROMPT 7.2).
  const fromLink = useRef(parseIds(params.get('ids')));
  const first = useRef(true);
  useEffect(() => {
    if (fromLink.current.length) setCompare(fromLink.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on arrival
  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (fromLink.current.length) return;
    }
    const next = new URLSearchParams(params);
    if (compare.length) next.set('ids', compare.join(','));
    else next.delete('ids');
    if (next.toString() !== params.toString()) setParams(next, { replace: true });
  }, [compare]); // eslint-disable-line react-hooks/exhaustive-deps

  const all = compare.map(findCar).filter((c): c is Car => !!c);
  const list = parent ? all : all.filter((c) => c.kidReady);
  const hidden = all.length - list.length;
  const color = (c: Car) => COLORS[compare.indexOf(c.id) % COLORS.length];

  const view = params.get('view') === 'table' ? 'table' : 'picture';
  const setView = (v: string) => {
    const next = new URLSearchParams(params);
    if (v === 'table') next.set('view', 'table');
    else next.delete('view');
    setParams(next, { replace: true });
  };

  if (!list.length) {
    return (
      <div className="page compare-empty">
        <h1 className="page-title">비교하기</h1>
        <div className="card no-cars">
          <p>비교할 차를 담아 주세요.</p>
          <p className="muted">차 카드의 “+ 비교” 버튼을 누르면 여기에 모여요. 5대까지 담을 수 있어요.</p>
          <Link to="/cars" className="btn">차 고르러 가기</Link>
          {hidden > 0 && <p className="muted small">확인 중인 차 {hidden}대는 엄마·아빠 모드에서 보여요.</p>}
        </div>
      </div>
    );
  }

  const won = crowns(list);
  return (
    <div className="page compare">
      <div className="compare-top">
        <h1 className="page-title">비교하기 <span className="muted compare-count">{list.length}대</span></h1>
        <div className="tabs" role="tablist" aria-label="보는 방법">
          <button type="button" role="tab" aria-selected={view === 'picture'} className={`tab${view === 'picture' ? ' on' : ''}`} onClick={() => setView('picture')}>
            그림으로 보기
          </button>
          <button type="button" role="tab" aria-selected={view === 'table'} className={`tab${view === 'table' ? ' on' : ''}`} onClick={() => setView('table')}>
            숫자로 보기
          </button>
        </div>
      </div>
      {hidden > 0 && <p className="muted small">확인 중인 차 {hidden}대는 엄마·아빠 모드에서 보여요.</p>}

      {view === 'picture' ? (
        <>
          <Silhouettes list={list} color={color} won={won} band={band} />
          <Paged list={list} perPage={PER_PAGE[band]} label="좌석 모양">
            {(page) => (
              <div className="seat-cards" style={{ gridTemplateColumns: `repeat(${PER_PAGE[band]}, minmax(0, 1fr))` }}>
                {page.map((c) => (
                  <SeatCard key={c.id} car={c} color={color(c)} crown={won.seats.includes(c.id)} onRemove={() => setCompare(compare.filter((x) => x !== c.id))} />
                ))}
              </div>
            )}
          </Paged>
        </>
      ) : (
        <NumberTable list={list} color={color} parent={parent} perPage={PER_PAGE[band]} />
      )}

      <div className="compare-foot">
        <Link to="/cars" className="btn soft">차 더 담기</Link>
        <button type="button" className="btn soft" onClick={() => setCompare([])}>모두 비우기</button>
      </div>
    </div>
  );
}

/** Splits the cars into pages of 2 (phone) or 3 (tablet portrait) with big ◀ ▶ buttons (PROMPT 7.2). */
function Paged({ list, perPage, label, children }: { list: Car[]; perPage: number; label: string; children: (page: Car[]) => ReactNode }) {
  const [start, setStart] = useState(0);
  const max = Math.max(0, list.length - perPage);
  const from = Math.min(start, max);
  const page = list.slice(from, from + perPage);
  return (
    <section className="paged" aria-label={label}>
      {list.length > perPage && (
        <div className="pager">
          <button type="button" className="btn soft" disabled={from === 0} onClick={() => setStart(Math.max(0, from - perPage))} aria-label="앞의 차 보기">◀</button>
          <span className="pager-text">{from + 1}~{from + page.length}번째 / {list.length}대</span>
          <button type="button" className="btn soft" disabled={from >= max} onClick={() => setStart(Math.min(max, from + perPage))} aria-label="다음 차 보기">▶</button>
        </div>
      )}
      {children(page)}
    </section>
  );
}

function SeatCard({ car, color, crown, onRemove }: { car: Car; color: string; crown: boolean; onRemove: () => void }) {
  return (
    <div className="card seat-card" style={{ borderTopColor: color }}>
      {crown && <span className="crown-tag">👑 제일 많이 타요</span>}
      <Link to={`/car/${car.id}`} className="seat-card-name" style={{ color }}>
        {car.brand.nameKo} {car.nameKo}
      </Link>
      <SeatMap variant={car.variant} width={car.variant.seatLayout.length > 3 ? 112 : 104} color={color} />
      <span className="seat-pills seat-card-pills" aria-label={`${car.variant.rows}열 · ${car.variant.seats}인승`}>
        <span className="pill" style={{ background: color }} aria-hidden="true">{car.variant.rows}열</span>
        <span className="pill" style={{ background: color }} aria-hidden="true">{car.variant.seats}인승</span>
      </span>
      <button type="button" className="remove" onClick={onRemove} aria-label={`${car.brand.nameKo} ${car.nameKo} 비교에서 빼기`}>
        빼기
      </button>
    </div>
  );
}

/**
 * Side views drawn to the same scale from real length and height (PROMPT 7.2), stacked or side by side.
 * If the child saved a height, a small figure of them stands next to the cars.
 */
function Silhouettes({ list, color, won, band }: { list: Car[]; color: (c: Car) => string; won: Record<CrownKey, string[]>; band: string }) {
  const [side, setSide] = useState(false);
  const { cm } = useMyHeight();
  const drawable = list.filter((c) => c.variant.dimensions.length !== null && c.variant.dimensions.height !== null);
  const maxL = Math.max(...drawable.map((c) => c.variant.dimensions.length!));
  const maxH = Math.max(...drawable.map((c) => c.variant.dimensions.height!), cm ? cm * 10 : 0);
  const me = cm ? cm * 10 : 0;
  const PAD = 120;
  const meW = me ? me * 0.3 + 160 : 0;
  const W = maxL + PAD * 2 + meW;

  const shape = (c: Car, ground: number) => {
    const s = SHAPES[c.variant.bodyType] ?? SHAPES.sedan;
    const L = c.variant.dimensions.length!;
    const H = c.variant.dimensions.height!;
    const kx = L / 95;
    const ky = H / (38 - roofOf(s.d));
    const col = color(c);
    return (
      <g key={c.id}>
        <path
          d={s.d}
          transform={`translate(${PAD}, ${ground}) scale(${kx}, ${ky}) translate(-3, -38)`}
          fill={side ? col : 'none'}
          fillOpacity={side ? 0.18 : 0}
          stroke={col}
          strokeWidth="4"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
        />
        {/* Wheels stay round: same size rule as the body length, not stretched by the height. */}
        {s.wheels.map((x) => {
          const r = 7 * Math.min(kx, ky);
          return <circle key={x} cx={PAD + (x - 3) * kx} cy={ground - r} r={r} fill="none" stroke={col} strokeWidth="4" vectorEffect="non-scaling-stroke" />;
        })}
      </g>
    );
  };
  const person = (ground: number) =>
    me ? (
      <g fill="#E08A1E" aria-hidden="true">
        <circle cx={PAD * 2 + maxL + me * 0.15} cy={ground - me + me * 0.08} r={me * 0.08} />
        <rect x={PAD * 2 + maxL + me * 0.05} y={ground - me * 0.83} width={me * 0.2} height={me * 0.83} rx={me * 0.06} />
      </g>
    ) : null;

  const legend = (
    <ul className="legend">
      {list.map((c) => (
        <li key={c.id}>
          <span className="legend-line" style={{ background: color(c) }} />
          <span style={{ color: color(c) }} className="legend-name">{c.brand.nameKo} {c.nameKo}</span>
          <span className="legend-seats">{c.variant.seats}인승</span>
        </li>
      ))}
      {me > 0 && (
        <li>
          <span className="legend-line" style={{ background: '#E08A1E' }} />
          <span className="legend-name">나 ({cm}cm)</span>
        </li>
      )}
    </ul>
  );
  const crownBox = (
    <div className="crowns">
      {(Object.keys(CROWN_LABEL) as CrownKey[]).map((k) =>
        won[k].length ? (
          <p key={k}>
            👑 {CROWN_LABEL[k]}: <b>{won[k].map((id) => { const c = list.find((x) => x.id === id)!; return `${c.brand.nameKo} ${c.nameKo}${list.filter((x) => x.model.id === c.model.id).length > 1 ? ` ${c.variant.seats}인승` : ''}`; }).join(', ')}</b>
          </p>
        ) : null,
      )}
      {!won.length.length && !won.height.length && !won.seats.length && <p>모두 비슷한 차예요!</p>}
    </div>
  );

  return (
    <section className="card silhouettes" aria-label="실루엣 비교">
      <div className="sil-head">
        <h2 className="sil-title">누가 더 길고 높을까?</h2>
        <button type="button" className="chip" onClick={() => setSide(!side)} aria-pressed={side}>
          {side ? '겹쳐 보기' : '나란히 보기'}
        </button>
      </div>
      <div className={`sil-body${band === 'landscape' ? ' wide' : ''}`}>
        <div className="sil-pictures">
          {side ? (
            drawable.map((c) => {
              const H = c.variant.dimensions.height!;
              return (
                <div key={c.id} className="sil-row">
                  <span className="sil-row-name" style={{ color: color(c) }}>{c.brand.nameKo} {c.nameKo}</span>
                  <svg viewBox={`0 0 ${W} ${H + 160}`} role="img" aria-label={`${c.brand.nameKo} ${c.nameKo} 옆모습`}>
                    {shape(c, H + 80)}
                    <line x1="0" x2={W} y1={H + 80} y2={H + 80} stroke="var(--ink)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
                  </svg>
                </div>
              );
            })
          ) : (
            <svg viewBox={`0 0 ${W} ${maxH + 220}`} role="img" aria-label="차들의 옆모습을 같은 크기로 겹친 그림">
              {drawable.map((c) => shape(c, maxH + 120))}
              {person(maxH + 120)}
              <line x1="0" x2={W} y1={maxH + 120} y2={maxH + 120} stroke="var(--ink)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
            </svg>
          )}
        </div>
        <div className="sil-side">
          {legend}
          {crownBox}
        </div>
      </div>
    </section>
  );
}

type Row = { label: string; values: (number | null)[]; show: (v: number | null, c: Car) => string } | { label: string; text: (c: Car) => string };

/** "숫자로 보기": items as rows, cars as columns; biggest and smallest marked (PROMPT 7.2). */
function NumberTable({ list, color, parent, perPage }: { list: Car[]; color: (c: Car) => string; parent: boolean; perPage: number }) {
  const [onlyDiff, setOnlyDiff] = useState(false);
  const size = (v: number | null) => (v === null ? '확인 중' : `${mm(v)}mm`);
  const rows: Row[] = [
    { label: word('length', parent), values: list.map((c) => c.variant.dimensions.length), show: size },
    { label: word('width', parent), values: list.map((c) => c.variant.dimensions.width), show: size },
    { label: word('height', parent), values: list.map((c) => c.variant.dimensions.height), show: size },
    { label: word('wheelbase', parent), values: list.map((c) => c.variant.dimensions.wheelbase), show: size },
    { label: word('rows', parent), values: list.map((c) => c.variant.rows), show: (v) => `${v}열` },
    { label: word('seats', parent), values: list.map((c) => c.variant.seats), show: (v) => `${v}인승` },
    { label: word('seatLayout', parent), text: (c) => c.variant.seatLayout.join('-') },
    { label: word('segment', parent), text: (c) => segmentOf(c.variant.segment)?.kidLabel ?? '확인 중' },
    { label: word('bodyType', parent), text: (c) => bodyTypeOf(c.variant.bodyType)?.kidLabel ?? c.variant.bodyType },
    { label: '브랜드 나라', text: (c) => countryOf(c.brand.country).nameKo },
    { label: '나온 해', text: (c) => `${c.generation.from}년` },
  ];
  const same = (r: Row) => ('values' in r ? new Set(r.values).size === 1 : new Set(list.map(r.text)).size === 1);
  const shown = onlyDiff ? rows.filter((r) => !same(r)) : rows;

  return (
    <section className="card numbers" aria-label="숫자로 보기">
      <div className="numbers-head">
        <Chip on={onlyDiff} onClick={() => setOnlyDiff(!onlyDiff)}>다른 것만 보기</Chip>
        <span className="small muted">👑 제일 커요 · 🔹 제일 작아요</span>
      </div>
      <Paged list={list} perPage={perPage} label="비교 표">
        {(page) => {
          const idx = page.map((c) => list.indexOf(c));
          return (
            <div className="table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th scope="col" className="item-col"><span className="visually-hidden">항목</span></th>
                    {page.map((c) => (
                      <th key={c.id} scope="col" style={{ color: color(c), borderTopColor: color(c) }}>
                        <Link to={`/car/${c.id}`}>{c.brand.nameKo} {c.nameKo}</Link>
                        <small>{c.variant.rows}열 · {c.variant.seats}인승</small>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((r) => {
                    const ex = 'values' in r ? extremes(r.values) : null;
                    return (
                      <tr key={r.label}>
                        <th scope="row" className="item-col">{r.label}</th>
                        {page.map((c, i) => {
                          if (!('values' in r)) return <td key={c.id}>{r.text(c)}</td>;
                          const v = r.values[idx[i]];
                          const big = ex && v === ex.max;
                          const small = ex && v === ex.min;
                          return (
                            <td key={c.id} className={big ? 'is-max' : small ? 'is-min' : undefined}>
                              {big && <span aria-label="제일 커요">👑 </span>}
                              {small && <span aria-label="제일 작아요">🔹 </span>}
                              {r.show(v, c)}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                  {!shown.length && (
                    <tr>
                      <td colSpan={page.length + 1}>모든 항목이 똑같아요!</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          );
        }}
      </Paged>
    </section>
  );
}
