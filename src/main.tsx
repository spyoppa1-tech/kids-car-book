import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { ModeProvider } from './app/mode';
import { Layout } from './components/Layout';
import { CarList } from './pages/CarList';
import { Find } from './pages/Find';
import { Home } from './pages/Home';
import { NotFound, Placeholder } from './pages/Placeholder';
import './styles/base.css';

// Hash URLs (#/car/…) so GitHub Pages never answers a refresh with 404.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ModeProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="find/:kind" element={<Find />} />
            <Route path="cars" element={<CarList />} />
            <Route path="car/:id" element={<Placeholder title="차 자세히 보기" step="1-6" />} />
            <Route path="compare" element={<Placeholder title="비교하기" step="1-7" />} />
            <Route path="favorites" element={<Placeholder title="즐겨찾기" step="1-7" />} />
            <Route path="brand/:id" element={<Placeholder title="브랜드" step="3단계" />} />
            <Route path="words" element={<Placeholder title="말 사전" step="1-6" />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
    </ModeProvider>
  </StrictMode>,
);
