import { useMemo, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMode } from '../app/mode';
import { CarCard } from '../components/CarCard';
import { CarSilhouette } from '../components/CarSilhouette';
import { Chip } from '../components/Chip';
import { bodyTypeOf, segmentOf, visibleCars } from '../data/catalog';
import { searcherFor } from '../data/search';
import {
  applyFilters,
  chipOptions,
  clearFilters,
  FILTER_KEYS,
  hasFilters,
  KID_SORTS,
  PARENT_SORTS,
  parseFilters,
  seatsLabel,
  sortCars,
  toggleParam,
  type SortKey,
} from '../lib/filters';
import type { Confidence } from '../lib/types';
import './CarList.css';

const SORT_LABEL: Record<SortKey, string> = {
  big: '큰 차부터',
  small: '작은 차부터',
  new: '새 차부터',
  name: '이름순',
  width: '너비 큰 순',
  height: '키 큰 순',
  wheelbase: '바퀴 사이 긴 순',
  seats: '좌석 많은 순',
};
const CONFIDENCE: Confidence[] = ['확인됨', '부분 확인', '미확인'];

export function CarList() {
  const { parent } = useMode();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  const f = parseFilters(params, parent);

  const all = visibleCars(parent);
  const found = useMemo(() => (f.q ? searcherFor(parent).search(f.q) : all), [f.q, parent, all]);
  const list = sortCars(applyFilters(found, f), f);
  const opts = chipOptions(found);

  const toggle = (key: string, value: string) => setParams(toggleParam(params, key, value), { replace: true });
  const reset = () => setParams(clearFilters(params), { replace: true });
  const onCount = FILTER_KEYS.filter((k) => f[k] !== undefined).length + (f.sort ? 1 : 0);

  return (
    <div className="page list-page">
      <h1 className="page-title">{f.q ? <>“{f.q}” 찾은 차</> : '차 모두 보기'}</h1>
      <div className="list-layout">
        <button type="button" className="btn soft filter-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? '고르기 닫기' : '골라 보기'}
          {onCount > 0 && <span className="on-count">{onCount}개 켜짐</span>}
        </button>

        <aside className={`filters card${open ? ' open' : ''}`} aria-label="골라 보기">
          {opts.rows.length > 1 || f.rows ? (
            <ChipGroup title="좌석 줄 수">
              {opts.rows.map((r) => (
                <Chip key={r} on={f.rows === r} onClick={() => toggle('rows', String(r))}>{r}열</Chip>
              ))}
            </ChipGroup>
          ) : null}
          <ChipGroup title="탈 수 있는 사람">
            {opts.seats.map((s) => (
              <Chip key={s} on={f.seats === s} onClick={() => toggle('seats', s)}>{seatsLabel(s)}</Chip>
            ))}
          </ChipGroup>
          <ChipGroup title="차 모양">
            {opts.shapes.map((s) => (
              <Chip key={s} on={f.shape === s} onClick={() => toggle('shape', s)}>
                <CarSilhouette type={s} width={44} color="currentColor" />
                {bodyTypeOf(s)?.kidLabel ?? s}
              </Chip>
            ))}
          </ChipGroup>
          <ChipGroup title="브랜드">
            {opts.brands.map((b) => (
              <Chip key={b.id} on={f.brand === b.id} onClick={() => toggle('brand', b.id)}>{b.nameKo}</Chip>
            ))}
          </ChipGroup>
          {opts.eras.now && opts.eras.old && (
            <ChipGroup title="언제 차">
              <Chip on={f.era === 'now'} onClick={() => toggle('era', 'now')}>지금 만드는 차</Chip>
              <Chip on={f.era === 'old'} onClick={() => toggle('era', 'old')}>옛날 차</Chip>
            </ChipGroup>
          )}
          {parent && (
            <>
              <ChipGroup title="차 크기 등급 (엄마·아빠)">
                {opts.segments.map((s) => (
                  <Chip key={s} on={f.segment === s} onClick={() => toggle('segment', s)}>{segmentOf(s)?.kidLabel ?? s}</Chip>
                ))}
              </ChipGroup>
              <ChipGroup title="확인 상태 (엄마·아빠)">
                {CONFIDENCE.map((c) => (
                  <Chip key={c} on={f.confidence === c} onClick={() => toggle('confidence', c)}>{c}</Chip>
                ))}
              </ChipGroup>
            </>
          )}
          {hasFilters(f) && (
            <button type="button" className="btn reset" onClick={reset}>처음으로 (모두 끄기)</button>
          )}
        </aside>

        <section className="results" aria-live="polite">
          <div className="sort-row" role="group" aria-label="줄 세우기">
            {(parent ? PARENT_SORTS : KID_SORTS).map((s) => (
              <Chip key={s} on={f.sort === s} onClick={() => toggle('sort', s)}>{SORT_LABEL[s]}</Chip>
            ))}
          </div>
          <p className="result-count">{list.length}대 있어요</p>
          {list.length ? (
            <ul className="car-grid">
              {list.map((c) => (
                <li key={c.id}><CarCard car={c} parent={parent} /></li>
              ))}
            </ul>
          ) : (
            <NoResult filtered={hasFilters(f)} onReset={reset} />
          )}
        </section>
      </div>
    </div>
  );
}

function ChipGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="chip-group" role="group" aria-label={title}>
      <h2 className="chip-title">{title}</h2>
      <div className="chip-row">{children}</div>
    </div>
  );
}

/** PROMPT 6.2: no dead end — offer the picture paths instead. */
export function NoResult({ filtered, onReset }: { filtered: boolean; onReset?: () => void }) {
  return (
    <div className="no-result card">
      <CarSilhouette type="mpv" width={160} color="var(--line)" />
      <p className="no-result-title">찾는 차가 없어요. 다른 말로 찾아볼까요?</p>
      <div className="no-result-paths">
        {filtered && onReset && <button type="button" className="btn" onClick={onReset}>고른 것 모두 끄기</button>}
        <Link to="/find/brand" className="btn soft">로고로 찾기</Link>
        <Link to="/find/shape" className="btn soft">차 모양으로 찾기</Link>
        <Link to="/find/seats" className="btn soft">좌석으로 찾기</Link>
      </div>
    </div>
  );
}
