import { useCollections } from '../app/collections';

export function HeartIcon({ on }: { on: boolean }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 21s-7.5-4.6-9.6-9.3C1 8.4 3 5 6.4 5c2 0 3.3 1.1 4 2.3h3.2C14.3 6.1 15.6 5 17.6 5 21 5 23 8.4 21.6 11.7 19.5 16.4 12 21 12 21z"
        fill={on ? '#D2462A' : 'none'}
        stroke="#D2462A"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Heart and "비교 담기" buttons used on cards and on the detail page (PROMPT 7.1, 7.2). */
export function CarActions({ id, name, big = false }: { id: string; name: string; big?: boolean }) {
  const { isFavorite, toggleFavorite, inCompare, toggleCompare } = useCollections();
  const fav = isFavorite(id);
  const cmp = inCompare(id);
  return (
    <div className={`car-actions${big ? ' big' : ''}`}>
      <button
        type="button"
        className={`act act-heart${fav ? ' on' : ''}`}
        aria-pressed={fav}
        aria-label={fav ? `${name} 즐겨찾기에서 빼기` : `${name} 즐겨찾기에 넣기`}
        onClick={() => toggleFavorite(id)}
      >
        <HeartIcon on={fav} />
        {big && <span>{fav ? '좋아요!' : '좋아요'}</span>}
      </button>
      <button
        type="button"
        className={`act act-compare${cmp ? ' on' : ''}`}
        aria-pressed={cmp}
        onClick={() => toggleCompare(id)}
      >
        {cmp ? '✓ 비교 담음' : big ? '+ 비교 담기' : '+ 비교'}
      </button>
    </div>
  );
}
