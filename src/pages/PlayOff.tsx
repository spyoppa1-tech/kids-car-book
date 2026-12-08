import { Link } from 'react-router-dom';

/** Shown when a parent turned play off (PROMPT 8.3). */
export function PlayOff() {
  return (
    <div className="page" style={{ textAlign: 'center', paddingTop: 24 }}>
      <h1 className="page-title">지금은 놀이 시간이 아니에요</h1>
      <p className="muted">엄마·아빠가 퀴즈와 도장판을 쉬게 해 두었어요.</p>
      <Link to="/" className="btn">처음으로</Link>
    </div>
  );
}
