import { Link, useParams } from 'react-router-dom';
import { useMode } from '../app/mode';
import { CarActions } from '../components/CarActions';
import { CarSilhouette } from '../components/CarSilhouette';
import { HelpLabel } from '../components/HelpLabel';
import { SeatBadge } from '../components/SeatBadge';
import { SeatMap } from '../components/SeatMap';
import { StampButton } from '../components/StampButton';
import { SegmentStairs } from '../components/SegmentStairs';
import { SizeDiagram } from '../components/SizeDiagram';
import { SizePanel } from '../components/SizePanel';
import { bodyTypeOf, findCar, glossary, segmentOf, visibleCars } from '../data/catalog';
import { countryOf } from '../lib/country';
import { meters, mm } from '../lib/measure';
import type { Car, SourceField } from '../lib/types';
import { NotFound } from './Placeholder';
import '../components/CarCard.css';
import './Detail.css';

const term = (id: string) => glossary.find((t) => t.id === id)!;

export function Detail() {
  const { id = '' } = useParams();
  const { parent } = useMode();
  const car = findCar(id);
  if (!car) return <NotFound />;
  if (!parent && !car.kidReady) return <StillChecking />;

  const v = car.variant;
  const seg = segmentOf(v.segment);
  const country = countryOf(car.brand.country);
  const making = car.generation.to === null;
  const siblings = visibleCars(parent).filter((c) => c.generation.id === car.generation.id);
  /** Kid mode says only the kid word; parent mode adds the official one (PROMPT 3.1). */
  const word = (tid: string) => (parent ? `${term(tid).kid} (${term(tid).official})` : term(tid).kid);

  return (
    <div className="page detail">
      <div className="detail-col">
        <figure className="detail-photo">
          {v.image ? (
            <>
              <img src={`${import.meta.env.BASE_URL}images/${v.image.file}`} alt={`${car.brand.nameKo} ${car.nameKo}`} />
              <figcaption className="small muted">
                사진: {v.image.author} · {v.image.license}
              </figcaption>
            </>
          ) : (
            <>
              <CarSilhouette type={v.bodyType} width="100%" label={`${car.brand.nameKo} ${car.nameKo} 모양 그림`} />
              <figcaption className="small muted">사진은 준비하고 있어요</figcaption>
            </>
          )}
        </figure>
        <div className="detail-size">
          <SizePanel dims={v.dimensions} parent={parent} />
        </div>
        <div className="detail-diagram">
          <SizeDiagram type={v.bodyType} />
        </div>
      </div>

      <div className="detail-col">
        <header className="detail-head">
          <h1 className="detail-name">
            {car.brand.nameKo} {car.nameKo}
            <small>{car.brand.nameEn} {car.nameEn}</small>
          </h1>
          <div className="detail-tags">
            <span className="tag">
              <span aria-hidden="true">{country.flag}</span> {country.nameKo}
            </span>
            <span className={`tag ${making ? 'tag-now' : 'tag-old'}`}>{making ? '지금 만드는 차' : term('discontinued').kid}</span>
          </div>
          <SeatBadge variant={v} big />
          {parent && <p className="muted small detail-label">{v.label} · {car.generation.name}</p>}
          <CarActions id={car.id} name={`${car.brand.nameKo} ${car.nameKo}`} big />
          <StampButton id={car.id} name={`${car.brand.nameKo} ${car.nameKo}`} />
        </header>

        <section className="card detail-seats">
          <SeatMap variant={v} width={v.seatLayout.length > 3 ? 150 : 140} />
          <div>
            <h2 className="detail-h2">
              <HelpLabel label={word('seatLayout')} explain={term('seatLayout').explain} />
            </h2>
            <ul className="seat-lines">
              {v.seatLayout.map((n, i) => (
                <li key={i}>{i + 1}줄: 의자 {n}개</li>
              ))}
            </ul>
            <p className="seat-code small muted">{v.seatLayout.join('-')}</p>
          </div>
        </section>

        <section className="card detail-stairs">
          <h2 className="detail-h2">
            <HelpLabel label={word('segment')} explain={term('segment').explain} />
          </h2>
          <SegmentStairs current={seg} bodyType={v.bodyType} showCode />
          <Link to="/words#segment" className="more-link">차 크기 등급이 뭐예요?</Link>
        </section>

        {siblings.length > 1 && (
          <section className="card detail-siblings">
            <h2 className="detail-h2">같은 차, 다른 좌석</h2>
            <div className="chip-row">
              {siblings.map((c) => (
                <Link key={c.id} to={`/car/${c.id}`} className={`chip${c.id === car.id ? ' on' : ''}`} aria-current={c.id === car.id ? 'page' : undefined}>
                  {c.variant.rows}열 · {c.variant.seats}인승
                </Link>
              ))}
            </div>
          </section>
        )}

        <MoreInfo car={car} parent={parent} word={word} />
      </div>
    </div>
  );
}

const FIELD_WORD: Record<SourceField, string> = {
  dimensions: '크기',
  seats: '탈 수 있는 사람 수',
  seatLayout: '좌석 모양',
  seatType: '의자 종류',
  period: '생산 기간',
  specs: '그 밖의 정보',
  history: '회사 역사',
};

/** "더 자세히 보기(엄마·아빠랑)": everything else, folded (PROMPT 5.1–5.3). */
function MoreInfo({ car, parent, word }: { car: Car; parent: boolean; word: (id: string) => string }) {
  const v = car.variant;
  const d = v.dimensions;
  const seg = segmentOf(v.segment);
  const size = (n: number | null) => (n === null ? '확인 중' : `${mm(n)}mm${parent ? ` (${meters(n)})` : ''}`);
  const rows: [string, string][] = [
    [word('length'), size(d.length)],
    [word('width'), size(d.width)],
    [word('height'), size(d.height)],
    [word('wheelbase'), size(d.wheelbase)],
    [word('rows'), `${v.rows}열`],
    [word('seatLayout'), v.seatLayout.join('-')],
    [word('seats'), `${v.seats}인승`],
    [word('segment'), `${seg?.kidLabel ?? '확인 중'}${seg?.eu ? ` (유럽식 ${seg.eu})` : ''}`],
    [word('bodyType'), bodyTypeOf(v.bodyType)?.kidLabel ?? v.bodyType],
    ['생산 기간', `${car.generation.from}년 ~ ${car.generation.to === null ? '지금' : `${car.generation.to}년`}`],
    ['브랜드 나라', countryOf(car.brand.country).nameKo],
  ];
  if (parent) {
    rows.push(
      ['사양', v.label],
      ['세대', `${car.generation.name}${car.generation.code ? ` (${car.generation.code})` : ''}`],
      ['기준 시장', v.market],
      ['확인 상태', v.confidence],
    );
    if (car.model.aliases?.length) rows.push(['다른 이름', car.model.aliases.join(', ')]);
  }

  return (
    <details className="card more" open={parent || undefined}>
      <summary>더 자세히 보기 (엄마·아빠랑)</summary>
      <table className="more-table">
        <tbody>
          {rows.map(([k, val]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td>{val}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {parent && (
        <>
          {v.note && <p className="more-note">메모: {v.note}</p>}
          <h3 className="more-h3">출처</h3>
          <ul className="more-sources">
            {v.sources.map((s) => (
              <li key={s.url + s.title}>
                <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
                <span className="muted small"> — {s.fields.map((f) => FIELD_WORD[f]).join(', ')} · 확인 {s.verifiedAt}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  );
}

/** A real car that kids cannot see yet because some facts are not checked (PROMPT 4.6). */
function StillChecking() {
  return (
    <div className="page" style={{ textAlign: 'center', paddingTop: 24 }}>
      <h1 className="page-title">이 차는 아직 확인하고 있어요</h1>
      <p className="muted">다 확인하면 여기에 나와요.</p>
      <Link to="/" className="btn">처음으로</Link>
    </div>
  );
}
