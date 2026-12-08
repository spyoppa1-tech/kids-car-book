import { Link } from 'react-router-dom';
import { useMode } from '../app/mode';
import { CarSilhouette } from '../components/CarSilhouette';
import { SeatBadge } from '../components/SeatBadge';
import { brands, segmentOf, visibleCars } from '../data/catalog';
import './Home.css';

const STAIRS = ['car-mini', 'car-small', 'car-compact', 'car-mid', 'car-large', 'car-full'];

/** Same car all day, a different one tomorrow. */
function carOfTheDay<T>(list: T[]): T | undefined {
  if (!list.length) return undefined;
  const d = new Date();
  const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  return list[day % list.length];
}

export function Home() {
  const { parent } = useMode();
  const list = visibleCars(parent);
  const today = carOfTheDay(list);
  const seg = today && segmentOf(today.variant.segment);

  return (
    <div className="page home">
      <section className="paths" aria-label="찾는 방법 고르기">
        <Link to="/find/brand" className="path card p-brand">
          <h2>로고로 찾기</h2>
          <p className="muted">좋아하는 브랜드를 눌러요</p>
          <div className="path-art">
            {brands.slice(0, 8).map((b) => (
              <span key={b.id} className="logo-tile">{b.nameKo}</span>
            ))}
          </div>
        </Link>
        <Link to="/find/shape" className="path card p-shape">
          <h2>차 모양으로 찾기</h2>
          <p className="muted">세단, SUV, 미니밴…</p>
          <div className="path-art">
            {['sedan', 'suv', 'mpv', 'convertible'].map((t) => (
              <CarSilhouette key={t} type={t} width={96} color="var(--green)" />
            ))}
          </div>
        </Link>
        <Link to="/find/seats" className="path card p-seats">
          <h2>좌석으로 찾기</h2>
          <p className="muted">몇 줄? 몇 명이 탈까?</p>
          <div className="path-art">
            {['2열', '3열', '4열', '5인승', '7인승', '9인승'].map((t) => (
              <span key={t} className="seat-tile">{t}</span>
            ))}
          </div>
        </Link>
      </section>

      <section className="home-row">
        <div className="card panel">
          <h2 className="panel-title">오늘의 자동차</h2>
          {today ? (
            <Link to={`/car/${today.id}`} className="today">
              <div className="today-art"><CarSilhouette type={today.variant.bodyType} width="100%" /></div>
              <div className="today-info">
                <div className="car-name">
                  {today.brand.nameKo} {today.nameKo}
                  <small>{today.brand.nameEn} {today.nameEn}</small>
                </div>
                <SeatBadge variant={today.variant} />
                {seg && <span className="muted">{seg.kidLabel}</span>}
              </div>
            </Link>
          ) : (
            <p className="muted">아직 차가 없어요.</p>
          )}
        </div>
        <div className="card panel">
          <h2 className="panel-title">차 크기 등급</h2>
          <div className="stairs" role="list">
            {STAIRS.map((id, i) => {
              const s = segmentOf(id)!;
              const on = seg?.id === id;
              return (
                <div key={id} className={`stair${on ? ' on' : ''}`} role="listitem">
                  {on && <CarSilhouette type="sedan" width={40} color="var(--ink)" />}
                  <div className="step" style={{ height: 18 + i * 12 }} />
                  <span className="stair-name">{s.kidLabel}</span>
                </div>
              );
            })}
          </div>
          <div className="stairs-side">
            {['suv', 'mpv', 'sports'].map((g) => {
              const on = seg?.group === g;
              const label = g === 'suv' ? (on ? seg!.kidLabel : 'SUV') : g === 'mpv' ? '미니밴' : '스포츠카';
              return <span key={g} className={on ? 'on' : ''}>{label}</span>;
            })}
          </div>
        </div>
      </section>
      <p className="muted small count-note">지금 도감에 있는 차: {list.length}대{parent ? ' (확인 중인 차 포함)' : ''}</p>
    </div>
  );
}
