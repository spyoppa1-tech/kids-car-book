import { useState } from 'react';
import { useMyHeight } from '../app/myHeight';
import { glossary } from '../data/catalog';
import { heightByMe, lengthByBed, lengthByMe, meters, mm, MY_HEIGHT_MAX, MY_HEIGHT_MIN, parseMyHeight } from '../lib/measure';
import type { Dimensions } from '../lib/types';
import { HelpLabel } from './HelpLabel';
import './SizePanel.css';

const ROWS = ['length', 'height', 'wheelbase'] as const;
/** One scale for every bar, so a car's height bar really looks shorter than its length bar. */
const SCALE_MM = 6000;

export function SizePanel({ dims, parent }: { dims: Dimensions; parent: boolean }) {
  return (
    <div className="size-panel card">
      <h2 className="visually-hidden">차 크기</h2>
      {ROWS.map((key) => {
        const term = glossary.find((t) => t.id === key)!;
        const value = dims[key];
        return (
          <div key={key} className="size-row">
            <HelpLabel label={parent ? `${term.kid} (${term.official})` : term.kid} explain={term.explain} />
            <span className="size-value">
              {value === null ? (
                <span className="checking">확인 중</span>
              ) : (
                <>
                  {mm(value)}
                  <small>mm</small>
                  {parent && <small className="size-m"> {meters(value)}</small>}
                </>
              )}
            </span>
            <span className="size-bar" aria-hidden="true">
              <span style={{ width: `${value === null ? 0 : Math.min(100, (value / SCALE_MM) * 100)}%` }} />
            </span>
          </div>
        );
      })}
      <MeasureByMe dims={dims} />
    </div>
  );
}

function MeasureByMe({ dims }: { dims: Dimensions }) {
  const { cm, save } = useMyHeight();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const [wrong, setWrong] = useState(false);

  if (editing) {
    return (
      <form
        noValidate
        className="by-me"
        onSubmit={(e) => {
          e.preventDefault();
          const n = parseMyHeight(text);
          if (n === null) return setWrong(true);
          save(n);
          setEditing(false);
        }}
      >
        <label htmlFor="my-height" className="by-me-title">내 키는 몇 cm예요?</label>
        <div className="by-me-input">
          <input
            id="my-height"
            type="number"
            inputMode="numeric"
            min={MY_HEIGHT_MIN}
            max={MY_HEIGHT_MAX}
            step={1}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setWrong(false);
            }}
            placeholder="예: 125"
            autoFocus
          />
          <span>cm</span>
          <button type="submit" className="btn">저장</button>
          <button type="button" className="btn soft" onClick={() => setEditing(false)}>그만</button>
        </div>
        {wrong && <p className="by-me-wrong">{MY_HEIGHT_MIN}부터 {MY_HEIGHT_MAX} 사이 숫자로 써 주세요.</p>}
      </form>
    );
  }

  return (
    <div className="by-me">
      <span className="by-me-person" aria-hidden="true" />
      <div className="by-me-lines">
        {cm === null ? (
          dims.length !== null && <p>{lengthByBed(dims.length)}</p>
        ) : (
          <>
            {dims.length !== null && <p>{lengthByMe(dims.length, cm)}</p>}
            {dims.height !== null && <p>{heightByMe(dims.height, cm)}</p>}
          </>
        )}
      </div>
      <button
        type="button"
        className="btn soft by-me-btn"
        onClick={() => {
          setText(cm ? String(cm) : '');
          setEditing(true);
        }}
      >
        {cm === null ? '내 키로 재 보기' : `내 키 ${cm}cm 바꾸기`}
      </button>
    </div>
  );
}
