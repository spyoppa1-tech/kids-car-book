import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useMode } from '../app/mode';
import { usePlay } from '../app/play';
import { CarSilhouette } from '../components/CarSilhouette';
import { bodyTypeOf, findCar, visibleCars } from '../data/catalog';
import { boards, dayLabel, goalProgress } from '../lib/stamps';
import type { Car } from '../lib/types';
import { PlayOff } from './PlayOff';
import './Stamps.css';

/** Stamp boards: challenges, per brand, per shape, and the list of cars seen (PROMPT 8.2). */
export function Stamps() {
  const { playOn, stamps } = usePlay();
  const { parent } = useMode();
  if (!playOn) return <PlayOff />;

  const all = visibleCars(parent);
  const visible = new Set(all.map((c) => c.id));
  const seenStamps = stamps.filter((s) => visible.has(s.id));
  const seen = seenStamps.map((s) => findCar(s.id)).filter((c): c is Car => !!c);

  return (
    <div className="page stamps">
      <h1 className="page-title">내 도장판 <span className="muted stamps-count">본 차 {seen.length}대</span></h1>
      {!seen.length && (
        <div className="card stamps-empty">
          <p>전시장이나 길에서 본 차를 도감에서 찾아 <b>“봤어요!”</b>를 눌러 보세요.</p>
          <p className="muted">도장에는 본 날짜만 적혀요.</p>
          <Link to="/cars" className="btn">차 찾으러 가기</Link>
        </div>
      )}

      <section className="stamp-section">
        <h2 className="stamp-h2">도전!</h2>
        <div className="goal-grid">
          {goalProgress(all, seen).map(({ goal, done }) => (
            <div key={goal.id} className={`card goal${done >= goal.target ? ' complete' : ''}`}>
              <span className="goal-title">{goal.title}</span>
              <span className="goal-marks" aria-label={`${goal.target}개 중 ${done}개`}>
                {Array.from({ length: goal.target }, (_, i) => (
                  <span key={i} className={`mark${i < done ? ' on' : ''}`} aria-hidden="true">{i < done ? '✓' : ''}</span>
                ))}
              </span>
              {done >= goal.target && <span className="goal-done">다 모았어요!</span>}
            </div>
          ))}
        </div>
      </section>

      <Board title="브랜드별 도장판" items={boards(all, seen, (c) => c.brand.id)} label={(c) => c.brand.nameKo} art={() => null} />
      <Board
        title="차 모양별 도장판"
        items={boards(all, seen, (c) => c.variant.bodyType)}
        label={(c) => bodyTypeOf(c.variant.bodyType)?.kidLabel ?? c.variant.bodyType}
        art={(c) => <CarSilhouette type={c.variant.bodyType} width={56} color="currentColor" />}
      />

      {seen.length > 0 && (
        <section className="stamp-section">
          <h2 className="stamp-h2">내가 본 차</h2>
          <ul className="seen-list">
            {[...seenStamps].sort((a, b) => b.date.localeCompare(a.date)).map((s) => {
              const c = findCar(s.id)!;
              return (
                <li key={s.id}>
                  <Link to={`/car/${c.id}`} className="card seen-item">
                    <span className="seen-stamp" aria-hidden="true">봤어요</span>
                    <span className="seen-name">{c.brand.nameKo} {c.nameKo} <small>{c.variant.rows}열 · {c.variant.seats}인승</small></span>
                    <span className="seen-date">{dayLabel(s.date)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

function Board({ title, items, label, art }: { title: string; items: ReturnType<typeof boards>; label: (c: Car) => string; art: (c: Car) => ReactNode }) {
  return (
    <section className="stamp-section">
      <h2 className="stamp-h2">{title}</h2>
      <div className="board-grid">
        {items.map((b) => (
          <div key={b.key} className={`card board${b.seen === b.total ? ' complete' : ''}`}>
            {art(b.sample) && <span className="board-art">{art(b.sample)}</span>}
            <span className="board-name">{label(b.sample)}</span>
            <span className="board-marks" aria-label={`${b.total}대 중 ${b.seen}대 봤어요`}>
              {Array.from({ length: b.total }, (_, i) => (
                <span key={i} className={`mark small${i < b.seen ? ' on' : ''}`} aria-hidden="true" />
              ))}
            </span>
            <span className="board-count">{b.seen}/{b.total}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
