import { useId, useState, type ReactNode } from 'react';

/** A label with a "?" that opens a one-line explanation underneath (PROMPT 3.1). */
export function HelpLabel({ label, explain, extra }: { label: ReactNode; explain: string; extra?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className="help">
      <button type="button" className="help-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="help-label">{label}</span>
        <span className="help-q" aria-hidden="true">?</span>
        <span className="visually-hidden">설명 보기</span>
      </button>
      {extra}
      {open && <span id={id} className="help-text">{explain}</span>}
    </span>
  );
}
