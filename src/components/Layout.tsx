import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useMode } from '../app/mode';
import { CarSilhouette } from './CarSilhouette';
import { ParentButton } from './ParentButton';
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
  const [q, setQ] = useState('');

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
            navigate(q.trim() ? `/cars?q=${encodeURIComponent(q.trim())}` : '/cars');
          }}
        >
          <SearchIcon />
          <label htmlFor="search-input" className="visually-hidden">차 이름 찾기</label>
          <input
            id="search-input"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="차 이름을 써 보세요 (예: ㅋㄴㅂ)"
            autoComplete="off"
            enterKeyHint="search"
          />
        </form>
        <div className="parent-slot">
          <ParentButton />
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
