import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMode } from '../app/mode';
import { usePlay } from '../app/play';
import { CarSilhouette } from '../components/CarSilhouette';
import { visibleCars } from '../data/catalog';
import { makeQuiz, type Question } from '../lib/quiz';
import { seeded } from '../lib/random';
import { PlayOff } from './PlayOff';
import './Quiz.css';

/** Five questions, then stop: no timer, no endless next round (PROMPT 8.1, 8.3). */
export function Quiz() {
  const { playOn } = usePlay();
  const { parent } = useMode();
  const make = () => makeQuiz(visibleCars(parent).filter((c) => c.kidReady), seeded(Date.now()));
  const [quiz, setQuiz] = useState<Question[]>(make);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  if (!playOn) return <PlayOff />;
  if (!quiz.length) return <div className="page"><p>퀴즈를 낼 차가 아직 없어요.</p></div>;

  if (at >= quiz.length) {
    return (
      <div className="page quiz">
        <div className="card quiz-end">
          <h1 className="page-title">{quiz.length}문제 중 {score}개 맞혔어요!</h1>
          <p className="quiz-stars" aria-hidden="true">{'⭐'.repeat(score)}{'☆'.repeat(quiz.length - score)}</p>
          <p className="muted">{score === quiz.length ? '모두 맞혔어요. 자동차 박사예요!' : '틀린 차는 도감에서 다시 살펴봐요.'}</p>
          <div className="quiz-buttons">
            <button
              type="button"
              className="btn"
              onClick={() => {
                setQuiz(make());
                setAt(0);
                setPicked(null);
                setScore(0);
              }}
            >
              다시 하기
            </button>
            <Link to="/" className="btn soft">처음으로</Link>
          </div>
        </div>
      </div>
    );
  }

  const q = quiz[at];
  const answered = picked !== null;
  const right = answered && q.options[picked].correct;

  return (
    <div className="page quiz">
      <div className="quiz-progress" aria-label={`${quiz.length}문제 중 ${at + 1}번째`}>
        {quiz.map((_, i) => (
          <span key={i} className={`dot${i < at ? ' done' : ''}${i === at ? ' now' : ''}`} />
        ))}
      </div>
      <div className="card quiz-card">
        <h1 className="quiz-q">{q.prompt}</h1>

        {q.kind === 'country' ? (
          <div className="quiz-brand">{q.cars[0].brand.nameKo}</div>
        ) : q.kind !== 'longer' ? (
          <figure className="quiz-art">
            <CarSilhouette type={q.cars[0].variant.bodyType} width="100%" />
            <figcaption className="quiz-name">{q.cars[0].brand.nameKo} {q.cars[0].nameKo}</figcaption>
          </figure>
        ) : null}

        <div className={`quiz-options${q.kind === 'longer' ? ' two' : ''}`}>
          {q.options.map((o, i) => {
            const state = !answered ? '' : o.correct ? ' right' : i === picked ? ' wrong' : ' dim';
            return (
              <button
                key={o.label}
                type="button"
                className={`quiz-option${state}`}
                disabled={answered}
                onClick={() => {
                  setPicked(i);
                  if (o.correct) setScore(score + 1);
                }}
              >
                {o.car && <CarSilhouette type={o.car.variant.bodyType} width="100%" color="currentColor" />}
                <span>{o.label}</span>
              </button>
            );
          })}
        </div>

        {answered && (
          <div className={`quiz-result${right ? ' right' : ' wrong'}`} role="status">
            {right && <span className="burst" aria-hidden="true">{'⭐'.repeat(5)}</span>}
            <p className="quiz-verdict">{right ? '딩동댕! 맞았어요' : '아쉬워요!'}</p>
            <p>{q.answer}</p>
            <div className="quiz-buttons">
              {!right && <Link to={`/car/${q.answerCar.id}`} className="btn soft">이 차 자세히 보기</Link>}
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setAt(at + 1);
                  setPicked(null);
                }}
              >
                {at + 1 < quiz.length ? '다음 문제' : '점수 보기'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
