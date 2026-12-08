import { Link, useParams } from 'react-router-dom';
import { useMode } from '../app/mode';
import { CarSilhouette } from '../components/CarSilhouette';
import { bodyTypeOf, visibleCars } from '../data/catalog';
import { chipOptions, seatsLabel, seatsMatch } from '../lib/filters';
import type { Car } from '../lib/types';
import { NotFound } from './Placeholder';
import './Find.css';

/** Picture paths for children who cannot type a name yet (PROMPT 6.1). */
export function Find() {
  const { kind } = useParams();
  const { parent } = useMode();
  const list = visibleCars(parent);
  if (kind === 'brand') return <FindBrand list={list} />;
  if (kind === 'shape') return <FindShape list={list} />;
  if (kind === 'seats') return <FindSeats list={list} />;
  return <NotFound />;
}

const count = (n: number) => <span className="tile-count">{n}대</span>;

function FindBrand({ list }: { list: Car[] }) {
  const { brands } = chipOptions(list);
  return (
    <div className="page">
      <h1 className="page-title">로고로 찾기</h1>
      <p className="muted find-lead">좋아하는 브랜드를 눌러요</p>
      <div className="tiles">
        {brands.map((b) => (
          <Link key={b.id} to={`/cars?brand=${b.id}`} className="tile card">
            <span className="brand-badge">{b.nameKo}</span>
            <span className="tile-sub">{b.nameEn}</span>
            {count(list.filter((c) => c.brand.id === b.id).length)}
          </Link>
        ))}
      </div>
    </div>
  );
}

function FindShape({ list }: { list: Car[] }) {
  const { shapes } = chipOptions(list);
  return (
    <div className="page">
      <h1 className="page-title">차 모양으로 찾기</h1>
      <p className="muted find-lead">어떤 모양의 차를 볼까요?</p>
      <div className="tiles">
        {shapes.map((s) => {
          const t = bodyTypeOf(s);
          return (
            <Link key={s} to={`/cars?shape=${s}`} className="tile card">
              <CarSilhouette type={s} width="100%" color="var(--green)" />
              <span className="tile-title">{t?.kidLabel ?? s}</span>
              {t && <span className="tile-sub">{t.explain}</span>}
              {count(list.filter((c) => c.variant.bodyType === s).length)}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/** Rows drawn from above: one line of seats per row. */
function RowsPicture({ rows }: { rows: number }) {
  return (
    <svg viewBox={`0 0 60 ${rows * 16 + 8}`} width="64" aria-hidden="true">
      <rect x="2" y="2" width="56" height={rows * 16 + 4} rx="12" fill="none" stroke="var(--blue)" strokeWidth="3" />
      {Array.from({ length: rows }, (_, i) => (
        <rect key={i} x="12" y={8 + i * 16} width="36" height="9" rx="4" fill="var(--blue)" />
      ))}
    </svg>
  );
}

function PeoplePicture({ n }: { n: number }) {
  const shown = Math.min(n, 9);
  return (
    <svg viewBox="0 0 66 44" width="72" aria-hidden="true">
      {Array.from({ length: shown }, (_, i) => {
        const x = 8 + (i % 5) * 12.5;
        const y = 10 + Math.floor(i / 5) * 22;
        return (
          <g key={i} fill="#17804F">
            <circle cx={x} cy={y} r="4.5" />
            <rect x={x - 5} y={y + 5} width="10" height="9" rx="4" />
          </g>
        );
      })}
    </svg>
  );
}

function FindSeats({ list }: { list: Car[] }) {
  const { rows, seats } = chipOptions(list);
  return (
    <div className="page">
      <h1 className="page-title">좌석으로 찾기</h1>
      <h2 className="find-sub">좌석이 몇 줄일까?</h2>
      <div className="tiles small-tiles">
        {rows.map((r) => (
          <Link key={r} to={`/cars?rows=${r}`} className="tile card">
            <RowsPicture rows={r} />
            <span className="tile-title">{r}열</span>
            {count(list.filter((c) => c.variant.rows === r).length)}
          </Link>
        ))}
      </div>
      <h2 className="find-sub">몇 명이 탈 수 있을까?</h2>
      <div className="tiles small-tiles">
        {seats.map((s) => (
          <Link key={s} to={`/cars?seats=${encodeURIComponent(s)}`} className="tile card">
            <PeoplePicture n={parseInt(s, 10)} />
            <span className="tile-title">{seatsLabel(s)}</span>
            {count(list.filter((c) => seatsMatch(c.variant.seats, s)).length)}
          </Link>
        ))}
      </div>
    </div>
  );
}
