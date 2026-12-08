import { Link } from 'react-router-dom';
import { CarSilhouette } from '../components/CarSilhouette';

/** Screens that later stages fill in (순서도 1-5 ~ 1-7). */
export function Placeholder({ title, step }: { title: string; step: string }) {
  return (
    <div className="page" style={{ textAlign: 'center', paddingTop: 24 }}>
      <h1 className="page-title">{title}</h1>
      <div style={{ maxWidth: 260, margin: '16px auto' }}>
        <CarSilhouette type="mpv" width="100%" color="var(--line)" />
      </div>
      <p className="muted">이 화면은 지금 만들고 있어요. ({step})</p>
      <Link to="/" className="btn" style={{ marginTop: 8 }}>처음으로</Link>
    </div>
  );
}

export function NotFound() {
  return <Placeholder title="길을 잃었어요" step="없는 화면" />;
}
