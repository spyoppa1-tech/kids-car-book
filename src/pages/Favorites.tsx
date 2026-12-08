import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCollections } from '../app/collections';
import { useMode } from '../app/mode';
import { CarCard } from '../components/CarCard';
import '../components/CarCard.css';
import { findCar } from '../data/catalog';
import { COMPARE_MAX, favoritesFile, readFavoritesFile } from '../lib/collections';
import type { Car } from '../lib/types';

/** Hearted cars, with compare buttons on every card (PROMPT 7.1). */
export function Favorites() {
  const { parent } = useMode();
  const { favorites, setFavorites, setCompare, notify } = useCollections();
  const all = favorites.map(findCar).filter((c): c is Car => !!c);
  const list = parent ? all : all.filter((c) => c.kidReady);
  const hidden = all.length - list.length;

  return (
    <div className="page favorites">
      <h1 className="page-title">즐겨찾기 <span className="muted" style={{ fontSize: 'var(--text)' }}>{list.length}대</span></h1>
      {list.length ? (
        <>
          <ul className="car-grid">
            {list.map((c) => (
              <li key={c.id}><CarCard car={c} parent={parent} /></li>
            ))}
          </ul>
          {list.length > 1 && (
            <p style={{ textAlign: 'center' }}>
              <Link
                to={`/compare?ids=${list.slice(0, COMPARE_MAX).map((c) => c.id).join(',')}`}
                className="btn"
                onClick={() => {
                  setCompare(list.slice(0, COMPARE_MAX).map((c) => c.id));
                  if (list.length > COMPARE_MAX) notify(`앞의 ${COMPARE_MAX}대만 비교할게요`);
                }}
              >
                {list.length > COMPARE_MAX ? `앞의 ${COMPARE_MAX}대 비교하기` : '모두 비교하기'}
              </Link>
            </p>
          )}
        </>
      ) : (
        <div className="card" style={{ padding: 'var(--pad)', textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--font-head)', fontSize: 'var(--text-name)', margin: '0 0 8px' }}>아직 좋아하는 차가 없어요</p>
          <p className="muted" style={{ margin: '0 0 12px' }}>차 카드의 하트를 누르면 여기에 모여요.</p>
          <Link to="/cars" className="btn">차 보러 가기</Link>
        </div>
      )}
      {hidden > 0 && <p className="muted small">확인 중인 차 {hidden}대는 엄마·아빠 모드에서 보여요.</p>}
      {parent && <MoveFavorites ids={favorites} onLoad={setFavorites} />}
    </div>
  );
}

/** Parent mode: save the list as a file and load it on another device (PROMPT 7.1). */
function MoveFavorites({ ids, onLoad }: { ids: string[]; onLoad: (ids: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');
  const download = () => {
    const blob = new Blob([JSON.stringify(favoritesFile(ids), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kids-car-book-favorites.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <section className="card" style={{ padding: 'var(--pad)', marginTop: 'var(--pad)', display: 'flex', flexWrap: 'wrap', gap: 'var(--gap)', alignItems: 'center' }}>
      <h2 style={{ fontSize: 'var(--text)', width: '100%' }}>다른 기기로 옮기기 (엄마·아빠)</h2>
      <button type="button" className="btn soft" onClick={download} disabled={!ids.length}>파일로 내보내기</button>
      <button type="button" className="btn soft" onClick={() => input.current?.click()}>파일 가져오기</button>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          const got = readFavoritesFile(await f.text());
          if (!got) return setMsg('이 파일은 즐겨찾기 파일이 아니에요.');
          const known = got.filter((id) => findCar(id));
          onLoad([...new Set([...ids, ...known])]);
          setMsg(`${known.length}대를 가져왔어요.${got.length > known.length ? ` (도감에 없는 차 ${got.length - known.length}대는 건너뜀)` : ''}`);
        }}
      />
      {msg && <p className="small" role="status" style={{ width: '100%', margin: 0 }}>{msg}</p>}
    </section>
  );
}
