import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/base.css';

// Placeholder until stage 1-4 builds the real screens.
function App() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: 24 }}>
      <div>
        <h1 style={{ fontSize: 'calc(var(--badge) * 1.4)', color: 'var(--blue)', margin: 0 }}>자동차 도감</h1>
        <p style={{ fontSize: 'var(--text)', color: 'var(--sub)' }}>지금 열심히 만들고 있어요. 조금만 기다려 주세요!</p>
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
