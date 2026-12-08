import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useMode } from '../app/mode';
import { SegmentStairs } from '../components/SegmentStairs';
import { glossary, segments } from '../data/catalog';
import './Words.css';

/** 말 사전: every word the site uses, and what 차 크기 등급 means (PROMPT 3.1, 3.3). */
export function Words() {
  const { parent } = useMode();
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  const terms = glossary.filter((t) => parent || t.kidMode);
  return (
    <div className="page words">
      <h1 className="page-title">말 사전</h1>
      <ul className="word-list">
        {terms.map((t) => (
          <li key={t.id} className="card word">
            <span className="word-name">
              {t.kid}
              {parent && <small> ({t.official})</small>}
            </span>
            <span className="word-explain">{t.explain}</span>
          </li>
        ))}
      </ul>

      <section id="segment" className="card word-segment">
        <h2 className="word-h2">차 크기 등급이 뭐예요?</h2>
        <p>차를 크기에 따라 나눈 반이에요. 작은 차부터 큰 차까지 계단처럼 올라가요.</p>
        <SegmentStairs />
        <details className="word-parent" open={parent || undefined}>
          <summary>엄마·아빠가 읽어 주세요</summary>
          <p>
            차 크기 등급은 나라마다 나누는 기준이 달라요. 이 도감은 국내 제조사와 국내 시장에서 흔히 쓰는 이름(경형·소형·준중형·중형·준대형·대형)을 먼저 따르고,
            유럽식 알파벳 표시(A~F, SUV는 J, 미니밴은 M, 스포츠카는 S)는 참고로만 작게 적어요.
            같은 차라도 자료마다 등급이 다를 수 있어서, 차마다 어느 등급으로 넣었는지는 데이터 파일에 적어 둬요.
          </p>
          <table className="word-table">
            <thead>
              <tr>
                <th scope="col">도감 이름</th>
                <th scope="col">국내 이름</th>
                <th scope="col">유럽식</th>
              </tr>
            </thead>
            <tbody>
              {segments.filter((s) => s.id !== 'other').map((s) => (
                <tr key={s.id}>
                  <td>{s.kidLabel}</td>
                  <td>{s.kr}</td>
                  <td>{s.eu}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>
    </div>
  );
}
