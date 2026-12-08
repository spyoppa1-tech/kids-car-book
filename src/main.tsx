import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { CollectionsProvider } from './app/collections';
import { ModeProvider } from './app/mode';
import { PlayProvider } from './app/play';
import { Layout } from './components/Layout';
import { CarList } from './pages/CarList';
import { Compare } from './pages/Compare';
import { Detail } from './pages/Detail';
import { Favorites } from './pages/Favorites';
import { Find } from './pages/Find';
import { Home } from './pages/Home';
import { NotFound, Placeholder } from './pages/Placeholder';
import { Quiz } from './pages/Quiz';
import { Stamps } from './pages/Stamps';
import { Words } from './pages/Words';
import './styles/base.css';

// Hash URLs (#/car/…) so GitHub Pages never answers a refresh with 404.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ModeProvider>
      <CollectionsProvider>
      <PlayProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="find/:kind" element={<Find />} />
            <Route path="cars" element={<CarList />} />
            <Route path="car/:id" element={<Detail />} />
            <Route path="compare" element={<Compare />} />
            <Route path="favorites" element={<Favorites />} />
            <Route path="brand/:id" element={<Placeholder title="브랜드" step="3단계" />} />
            <Route path="words" element={<Words />} />
            <Route path="quiz" element={<Quiz />} />
            <Route path="stamps" element={<Stamps />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
      </PlayProvider>
      </CollectionsProvider>
    </ModeProvider>
  </StrictMode>,
);
