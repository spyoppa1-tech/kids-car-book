import { Link, useLocation } from 'react-router-dom';
import { useCollections } from '../app/collections';
import { findCar } from '../data/catalog';
import { COMPARE_MAX } from '../lib/collections';
import { CarSilhouette } from './CarSilhouette';
import './CompareBasket.css';

/** Floating basket at the bottom, like a shopping site's compare bar (PROMPT 7.2). */
export function CompareBasket() {
  const { compare, setCompare, notice } = useCollections();
  const { pathname } = useLocation();
  const show = compare.length > 0 && pathname !== '/compare';

  return (
    <>
      {show && (
        <aside className="basket" aria-label="비교 바구니">
          <div className="basket-cars">
            {compare.map((id) => {
              const c = findCar(id);
              return (
                <span key={id} className="basket-car" title={c ? `${c.brand.nameKo} ${c.nameKo}` : id}>
                  <CarSilhouette type={c?.variant.bodyType ?? 'sedan'} width={44} color="var(--blue)" />
                </span>
              );
            })}
          </div>
          <span className="basket-count">
            <span className="visually-hidden">비교 바구니에 </span>
            {compare.length}/{COMPARE_MAX}
          </span>
          <Link to={`/compare?ids=${compare.join(',')}`} className="btn basket-go">비교하기</Link>
          <button type="button" className="basket-clear" aria-label="비교 바구니 비우기" onClick={() => setCompare([])}>
            ✕
          </button>
        </aside>
      )}
      <div className={`notice${notice ? ' on' : ''}`} role="status" aria-live="polite">
        {notice}
      </div>
    </>
  );
}
