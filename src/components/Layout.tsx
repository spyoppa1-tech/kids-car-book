import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useMode } from '../app/mode';
import { searcherFor } from '../data/search';
import { CarSilhouette } from './CarSilhouette';
import { HeartIcon } from './CarActions';
import { CompareBasket } from './CompareBasket';
import { ParentButton } from './ParentButton';
import { SeatPills } from './SeatBadge';
import './Layout.css';

function SearchIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="7" />
      <path d="M16 16l5 5" />
    </svg>
  );
}

export function Layout() {
  const { parent } = useMode();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const onList = pathname === '/cars';
  const [q, setQ] = useState(() => (onList ? params.get('q') ?? '' : ''));
  const [open, setOpen] = useState(false);

  // On the list page the words live in the URL, so back/forward and shared links keep them.
  const urlQ = onList ? params.get('q') ?? '' : null;
  useEffect(() => {
    if (urlQ !== null) setQ(urlQ);
  }, [urlQ]);

  const change = (text: string) => {
    setQ(text);
    setOpen(true);
    if (onList) {
      const next = new URLSearchParams(params);
      if (text.trim()) next.set('q', text.trim());
      else next.delete('q');
      setParams(next, { replace: true });
    }
  };

  // Autocomplete with pictures (PROMPT 6.2); the list page shows results itself.
  const found = !onList && open && q.trim() ? searcherFor(parent).search(q) : [];
  const showBox = !onList && open && q.trim() !== '';

  return (
    <div className={`app${parent ? ' is-parent' : ''}`}>
      {parent && <div className="mode-strip">엄마·아빠 모드 — 확인 중인 차와 자세한 정보도 보여요</div>}
      <header className="topbar">
        <Link to="/" className="brandmark" aria-label="자동차 도감 처음 화면">
          <span className="brandmark-dot"><CarSilhouette type="suv" width={30} color="var(--ink)" /></span>
          <span className="brandmark-text">자동차 도감</span>
        </Link>
        <form
          className="search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
            navigate(q.trim() ? `/cars?q=${encodeURIComponent(q.trim())}` : '/cars');
          }}
        >
          <SearchIcon />
          <label htmlFor="search-input" className="visually-hidden">차 이름 찾기</label>
          <input
            id="search-input"
            type="search"
            value={q}
            onChange={(e) => change(e.target.value)}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
            role="combobox"
            aria-expanded={showBox}
            aria-controls="search-suggest"
            placeholder="차 이름을 써 보세요 (예: ㅋㄴㅂ)"
            autoComplete="off"
            enterKeyHint="search"
          />
          {showBox && (
            // Keep focus in the box while a suggestion is tapped.
            <div id="search-suggest" className="suggest" onPointerDown={(e) => e.preventDefault()}>
              {found.length ? (
                <>
                  {found.slice(0, 5).map((c) => (
                    <Link key={c.id} to={`/car/${c.id}`} className="suggest-item" onClick={() => setOpen(false)}>
                      <span className="suggest-art"><CarSilhouette type={c.variant.bodyType} width={64} /></span>
                      <span className="suggest-name">{c.brand.nameKo} {c.nameKo}</span>
                      <SeatPills variant={c.variant} />
                    </Link>
                  ))}
                  <Link to={`/cars?q=${encodeURIComponent(q.trim())}`} className="suggest-all" onClick={() => setOpen(false)}>
                    {found.length}대 모두 보기
                  </Link>
                </>
              ) : (
                <div className="suggest-empty">
                  <p>찾는 차가 없어요. 다른 말로 찾아볼까요?</p>
                  <div className="suggest-paths">
                    <Link to="/find/brand" className="btn soft" onClick={() => setOpen(false)}>로고로</Link>
                    <Link to="/find/shape" className="btn soft" onClick={() => setOpen(false)}>차 모양으로</Link>
                    <Link to="/find/seats" className="btn soft" onClick={() => setOpen(false)}>좌석으로</Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </form>
        <div className="parent-slot">
          <Link to="/favorites" className="fav-link" aria-label="즐겨찾기">
            <HeartIcon on />
          </Link>
          <ParentButton />
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <CompareBasket />
    </div>
  );
}
