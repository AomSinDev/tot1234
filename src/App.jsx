import { useEffect, useState } from 'react';
import Teacher from './Teacher.jsx';
import { Icon, Brand, Logo, Thai } from './ui.jsx';
import { SCHOOL, TOPICS, SLIDES, VIDEOS, PRE_QUIZ, POST_QUIZ, GAME_PAIRS } from './data.js';

const SITE_SUB = 'ม.4 · สังคมศึกษา';

const PRE_LABEL = 'แบบทดสอบก่อนเรียน';
const POST_LABEL = 'แบบทดสอบหลังเรียน';
const SECONDS_PER_Q = 10;

// แท็บหลัก: [key, ชื่อสั้นบนเมนู, หัวข้อใหญ่ของหน้า, คำอธิบาย, ตำแหน่งครอปภาพหัวหน้า]
// ภาพของแต่ละหน้าอยู่ที่ public/bg/<key>.webp
const TABS = [
  ['pre', 'ก่อนเรียน', PRE_LABEL, 'มาดูกันว่าตอนนี้รู้จักโรงเรียนแห่งนี้แค่ไหน', '50% 48%'],
  ['content', 'เนื้อหา', 'รู้จักโรงเรียน นมร.บร.', 'ประวัติ ที่มาของชื่อ และสัญลักษณ์ประจำโรงเรียน', '50% 62%'],
  ['post', 'หลังเรียน', POST_LABEL, 'เรียนจบแล้ว ลองวัดผลอีกครั้ง', '50% 55%'],
  ['game', 'เกม', 'เกมจับคู่', 'เลือกหัวข้อทางซ้าย แล้วจับคู่กับคำอธิบายที่ตรงกันทางขวา', '50% 52%'],
  ['score', 'คะแนน', 'คะแนนและพัฒนาการ', 'เทียบผลก่อนเรียนกับหลังเรียน', '50% 55%'],
  ['status', 'สถานะ', 'สถานะการส่งงาน', 'ทำครบแล้วกดบันทึกเพื่อส่งคะแนนให้ครู', '50% 58%'],
];

const SUBS = [
  ['topics', 'อ่านเนื้อหา'],
  ['slides', 'สไลด์'],
  ...(VIDEOS.length ? [['video', 'คลิปวิดีโอ']] : []),
];

// ข้อมูลในเบราว์เซอร์ ใช้คำนำหน้าเฉพาะของบทเรียนนี้ คะแนนจากบทเรียนอื่นจะได้ไม่ปนกัน
const KEY = (k) => `nbr_${k}`;

function load(key, fallback) {
  try {
    const v = localStorage.getItem(KEY(key));
    return v === null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
}

function useStored(key, fallback) {
  const [value, setValue] = useState(() => load(key, fallback));
  useEffect(() => {
    localStorage.setItem(KEY(key), JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// เกณฑ์ระดับคุณภาพ เทียบเป็นคะแนนเต็ม 25
const LEVELS = [
  { min: 21, range: '21-25', name: 'เลิศเลย', msg: 'ยอดเยี่ยมมาก รู้จักโรงเรียนนี้เป็นอย่างดี' },
  { min: 16, range: '16-20', name: 'เก่งอะ', msg: 'เก่งมาก ทบทวนนิดหน่อยก็พร้อมสอบ' },
  { min: 11, range: '11-15', name: 'อึกนิด', msg: 'ใกล้ถึงแล้ว ลองทบทวนเนื้อหาอีกรอบ' },
  { min: 0, range: '0-10', name: 'สู้หน่อยแม่', msg: 'ไม่เป็นไร อ่านเนื้อหาแล้วลองใหม่ได้เสมอ' },
];
const levelOf = (total) => LEVELS.find((l) => total >= l.min);

const bgUrl = (file) => `${import.meta.env.BASE_URL}bg/${file}`;

/* ======================= App ======================= */
export default function App() {
  const [user, setUser] = useStored('user', null);
  const [order, setOrder] = useStored('order', null);
  const [scores, setScores] = useStored('scores', { pre: null, post: null });
  const [saved, setSaved] = useStored('saved', null);
  const [tab, setTab] = useState('pre');
  const [sub, setSub] = useState('topics');
  const [teacherMode, setTeacherMode] = useState(false);
  const [quizActive, setQuizActive] = useState(false);

  // เปลี่ยนหน้าหรือเริ่มทำข้อสอบ ให้กลับไปบนสุด
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab, quizActive, teacherMode, user]);

  if (teacherMode) return <Teacher onExit={() => setTeacherMode(false)} />;
  if (!user) return <Login onLogin={setUser} onTeacher={() => setTeacherMode(true)} />;

  // ไปหน้าอื่น (ปิดการเปลี่ยนหน้าระหว่างทำแบบทดสอบ)
  function go(nextTab) {
    if (quizActive) return;
    setTab(nextTab);
    setSub('topics');
  }

  function logout() {
    // ล้างข้อมูลของผู้ใช้เดิม เพื่อไม่ให้คะแนนค้างไปถึงนักเรียนคนถัดไป
    setScores({ pre: null, post: null });
    setOrder(null);
    setSaved(null);
    setTab('pre');
    setUser(null);
  }

  const quizProps = { order, setOrder, scores, setScores, setQuizActive };

  return (
    <div className={quizActive ? 'page is-quiz' : 'page'}>
      <header className="bar">
        <Brand />
        <nav className="nav" aria-label="เมนูหลัก">
          {TABS.map(([key, short]) => (
            <button
              key={key}
              disabled={quizActive}
              className={tab === key ? 'nav-item on' : 'nav-item'}
              aria-current={tab === key ? 'page' : undefined}
              onClick={() => go(key)}
            >
              <Icon name={key} size={22} />
              {short}
            </button>
          ))}
        </nav>
        <div className="who">
          <div>
            <b>{user.name}</b>
            <small>
              ชั้น {user.cls} เลขที่ {user.no}
            </small>
          </div>
          <button className="icon-btn" disabled={quizActive} onClick={logout} aria-label="ออกจากระบบ" title="ออกจากระบบ">
            <Icon name="logout" />
          </button>
        </div>
      </header>

      <Hero tab={tab} compact={quizActive} scores={scores} />

      <main className="wrap main" key={tab}>
        {tab === 'pre' && <QuizGate which="pre" {...quizProps} onNext={() => go('content')} nextLabel="ไปอ่านเนื้อหา" />}
        {tab === 'content' && <Content sub={sub} setSub={setSub} onGoPost={() => go('post')} />}
        {tab === 'post' && <QuizGate which="post" {...quizProps} onNext={() => go('score')} nextLabel="ดูคะแนนของฉัน" />}
        {tab === 'game' && <Game />}
        {tab === 'score' && <Scores scores={scores} />}
        {tab === 'status' && <Status scores={scores} saved={saved} setSaved={setSaved} user={user} />}
      </main>
    </div>
  );
}

/* ======================= ภาพหัวหน้าเว็บ ======================= */
function Hero({ tab, compact, scores }) {
  const [key, , title, desc, pos] = TABS.find(([k]) => k === tab);
  return (
    <section className={compact ? 'hero compact' : 'hero'}>
      <img key={key} className="hero-img" src={bgUrl(`${key}.webp`)} alt="" style={{ objectPosition: pos }} />
      <div className="wrap hero-text">
        <h1>{title}</h1>
        <p>{compact ? 'ทำให้ครบทุกข้อก่อน จึงจะเปลี่ยนหน้าได้' : desc}</p>
        {!compact && <Steps tab={tab} scores={scores} />}
      </div>
    </section>
  );
}

function Steps({ tab, scores }) {
  const active = { pre: 0, content: 1, post: 2 }[tab] ?? 3;
  const steps = [
    ['ก่อนเรียน', scores.pre !== null],
    ['เนื้อหา', active > 1],
    ['หลังเรียน', scores.post !== null],
    ['สรุปผล', false],
  ];
  return (
    <ol className="steps">
      {steps.map(([label, done], i) => (
        <li key={label} className={`${done ? 'done' : ''} ${i === active ? 'active' : ''}`}>
          {done && <Icon name="check" size={16} />}
          {label}
        </li>
      ))}
    </ol>
  );
}

/* ======================= Login ======================= */
function Login({ onLogin, onTeacher }) {
  const [form, setForm] = useState({ name: '', cls: '', no: '' });
  const ready = form.name.trim() && form.cls.trim() && form.no.trim();

  function submit(e) {
    e.preventDefault();
    if (!ready) return;
    const isAdmin = [form.name, form.cls, form.no].every((v) => v.trim().toLowerCase() === 'admin');
    if (isAdmin) {
      onTeacher();
      return;
    }
    onLogin({ name: form.name.trim(), cls: form.cls.trim(), no: form.no.trim() });
  }

  const field = (key, label, hint) => (
    <label className={`field f-${key}`}>
      <span>{label}</span>
      <input value={form[key]} placeholder={hint} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  return (
    <div className="login">
      <div className="login-side">
        <form className="login-form" onSubmit={submit}>
          <Logo />
          <h1>
            โรงเรียน
            <br />
            นวมินทราชินูทิศ
            <br />
            เบญจมราชาลัย
          </h1>
          <p>บทเรียนออนไลน์ {SITE_SUB}</p>
          <div className="fields">
            {field('name', 'ชื่อ-นามสกุล', '')}
            {field('cls', 'ชั้นเรียน', 'เช่น ม.4/1')}
            {field('no', 'เลขที่', 'เช่น 12')}
          </div>
          <button className="btn wide" disabled={!ready} type="submit">
            เข้าสู่บทเรียน
            <Icon name="arrow" />
          </button>
        </form>
      </div>
      <img className="login-photo" src={bgUrl('login.webp')} alt="นักเรียนเดินผ่านป้ายชื่อโรงเรียนหน้าประตู" />
    </div>
  );
}

/* ======================= เพลงพื้นหลัง ======================= */
const BG_VIDEO_ID = 'hydZZtATXK4';

export function BgMusic() {
  const [kick, setKick] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const onPause = (e) => setPaused(e.detail);
    window.addEventListener('bgm-pause', onPause);
    return () => window.removeEventListener('bgm-pause', onPause);
  }, []);

  useEffect(() => {
    // เบราว์เซอร์จะยอมให้มีเสียงหลังจากผู้ใช้คลิกหรือกดปุ่มครั้งแรกเท่านั้น จึงเริ่มเล่นใหม่ตอนนั้น
    const onFirstInput = () => setKick((k) => k + 1);
    window.addEventListener('pointerdown', onFirstInput, { once: true });
    window.addEventListener('keydown', onFirstInput, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstInput);
      window.removeEventListener('keydown', onFirstInput);
    };
  }, []);

  if (paused) return null;

  return (
    <iframe
      key={kick}
      className="bgm-frame"
      title="เพลงพื้นหลัง"
      tabIndex={-1}
      allow="autoplay; encrypted-media"
      src={`https://www.youtube.com/embed/${BG_VIDEO_ID}?autoplay=1&loop=1&playlist=${BG_VIDEO_ID}`}
    />
  );
}

/* ======================= แบบทดสอบ: หน้าเริ่ม / ทำข้อสอบ / ผล ======================= */
function QuizGate({ which, order, setOrder, scores, setScores, setQuizActive, onNext, nextLabel }) {
  const [started, setStarted] = useState(false);
  const questions = which === 'pre' ? PRE_QUIZ : POST_QUIZ;
  const label = which === 'pre' ? PRE_LABEL : POST_LABEL;

  // 1) ยังไม่ถึงคิว: ต้องทำชุดที่เริ่มไว้ก่อนให้เสร็จ
  const unlocked = order === null || which === order || scores[order] !== null;
  if (!unlocked) {
    return (
      <div className="card empty">
        <Icon name="lock" size={32} />
        <h2>ยังไม่เปิดให้ทำ{label}</h2>
        <p>ต้องทำ{order === 'pre' ? PRE_LABEL : POST_LABEL}ให้เสร็จก่อน</p>
      </div>
    );
  }

  // 2) ทำเสร็จแล้ว
  if (scores[which] !== null) {
    return <ResultCard score={scores[which]} total={questions.length} onNext={onNext} nextLabel={nextLabel} />;
  }

  // 3) หน้าเริ่มทำ
  if (!started) {
    return (
      <div className="card intro">
        <div>
          <h2>ก่อนเริ่มทำ</h2>
          <ul className="rules">
            <li>ทำทีละข้อ ไม่สามารถข้ามข้อได้</li>
            <li>หมดเวลาแล้วจะถือว่าไม่ได้ตอบ</li>
            <li>ระหว่างทำจะเปลี่ยนหน้าไม่ได้จนกว่าจะทำครบ</li>
          </ul>
        </div>
        <div className="intro-go">
          <p>
            <b>{questions.length}</b> ข้อ
          </p>
          <p>
            <b>{SECONDS_PER_Q}</b> วินาทีต่อข้อ
          </p>
          <button
            className="btn wide"
            onClick={() => {
              if (order === null) setOrder(which);
              setStarted(true);
              setQuizActive(true);
            }}
          >
            เริ่มทำแบบทดสอบ
          </button>
        </div>
      </div>
    );
  }

  // 4) ทำแบบทดสอบ
  return (
    <div className="card">
      <Quiz
        questions={questions}
        onDone={(s) => {
          setQuizActive(false);
          setScores((prev) => ({ ...prev, [which]: s }));
        }}
      />
    </div>
  );
}

function Quiz({ questions, onDone }) {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(SECONDS_PER_Q);
  const [picked, setPicked] = useState(null); // null = ยังไม่ตอบ, -1 = หมดเวลา
  const q = questions[i];
  const answered = picked !== null;
  const isCorrect = picked === q.a;
  const last = i + 1 >= questions.length;

  // นับถอยหลัง ถ้าหมดเวลาจะนับเป็นไม่ได้ตอบ
  useEffect(() => {
    if (answered) return;
    if (left <= 0) {
      setPicked(-1);
      return;
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, answered]);

  function choose(idx) {
    if (answered) return;
    setPicked(idx);
    if (idx === q.a) setScore((s) => s + 1);
  }

  function next() {
    if (last) {
      onDone(score);
      return;
    }
    setI(i + 1);
    setLeft(SECONDS_PER_Q);
    setPicked(null);
  }

  return (
    <div className="quiz">
      <div className="quiz-head">
        <Segments total={questions.length} filled={i + (answered ? 1 : 0)} />
        <span className={`timer ${left <= 3 && !answered ? 'urgent' : ''}`}>
          <Icon name="timer" size={18} />
          {answered ? 'หยุดเวลา' : `${left} วินาที`}
        </span>
      </div>

      <p className="quiz-count">
        ข้อ {i + 1} จาก {questions.length}
      </p>
      <h2 className="question">
        <Thai>{q.q}</Thai>
      </h2>

      <div className="choices">
        {q.c.map((c, idx) => {
          const state = !answered ? '' : idx === q.a ? 'ok' : idx === picked ? 'bad' : 'dim';
          return (
            <button key={`${i}-${idx}`} className={`choice ${state}`} disabled={answered} onClick={() => choose(idx)}>
              <span className="letter">
                {state === 'ok' ? <Icon name="check" size={18} /> : state === 'bad' ? <Icon name="x" size={18} /> : 'กขคงจฉชซฌญ'[idx]}
              </span>
              <span>
                <Thai>{c}</Thai>
              </span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div className={`feedback ${isCorrect ? 'good' : 'warn'}`} role="status">
          <div>
            <b>{picked === -1 ? 'หมดเวลา' : isCorrect ? 'ถูกต้อง' : 'ยังไม่ถูก'}</b>
            {!isCorrect && <p><Thai>{`คำตอบที่ถูกคือ “${q.c[q.a]}”`}</Thai></p>}
            {q.exp && <p>{q.exp}</p>}
          </div>
          <button className="btn" onClick={next} autoFocus>
            {last ? 'ดูผลคะแนน' : 'ข้อถัดไป'}
            <Icon name="arrow" />
          </button>
        </div>
      )}
    </div>
  );
}

function Segments({ total, filled }) {
  return (
    <div className="segments" aria-hidden="true">
      {Array.from({ length: total }, (_, n) => (
        <span key={n} className={n < filled ? 'on' : ''} />
      ))}
    </div>
  );
}

function ResultCard({ score, total, onNext, nextLabel }) {
  const ratio = score / total;
  const msg =
    ratio >= 0.9 ? 'ยอดเยี่ยมมาก' : ratio >= 0.6 ? 'ทำได้ดีมาก' : ratio >= 0.3 ? 'พอใช้ ลองทบทวนเนื้อหาดูนะ' : 'ไม่เป็นไร เรียนรู้ไปด้วยกัน';
  return (
    <div className="card result">
      <p className="result-score">
        {score}
        <span>/{total}</span>
      </p>
      <div className="result-side">
        <h2>{msg}</h2>
        <Segments total={total} filled={score} />
        <button className="btn" onClick={onNext}>
          {nextLabel}
          <Icon name="arrow" />
        </button>
      </div>
    </div>
  );
}

/* ======================= เนื้อหา ======================= */
function Content({ sub, setSub, onGoPost }) {
  return (
    <>
      <div className="subnav" role="group" aria-label="รูปแบบเนื้อหา">
        {SUBS.map(([k, label]) => (
          <button key={k} className={sub === k ? 'on' : ''} aria-pressed={sub === k} onClick={() => setSub(k)}>
            {label}
          </button>
        ))}
      </div>

      {sub === 'topics' && (
        <div className="topics">
          <section className="card lead">
            <p>
              <Thai>{SCHOOL.lead}</Thai>
            </p>
            <dl>
              {SCHOOL.facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>
                    <Thai>{v}</Thai>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          {TOPICS.map((t) => (
            <article key={t.title} className={`topic ${t.wide ? 'wide' : ''} ${t.img ? '' : 'solid'}`}>
              {t.img && <img src={bgUrl(t.img)} alt={t.alt} loading="lazy" style={{ objectPosition: t.pos }} />}
              <div>
                <h2>
                  <Thai>{t.title}</Thai>
                </h2>
                <p>
                  <Thai>{t.body}</Thai>
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {sub === 'video' && <VideoClip file={VIDEOS[0]} />}
      {sub === 'slides' && <DriveEmbed file={SLIDES[0]} openLabel="เปิดสไลด์ในแท็บใหม่" />}

      <div className="next-step">
        <p>พร้อมแล้วใช่ไหม</p>
        <button className="btn" onClick={onGoPost}>
          ทำแบบทดสอบหลังเรียน
          <Icon name="arrow" />
        </button>
      </div>
    </>
  );
}

/* คลิปวิดีโอ: หยุดเพลงพื้นหลังระหว่างอยู่แท็บนี้ เสียงจะได้ไม่ตีกัน */
function VideoClip({ file }) {
  useEffect(() => {
    const pause = (on) => window.dispatchEvent(new CustomEvent('bgm-pause', { detail: on }));
    pause(true);
    return () => pause(false);
  }, []);
  return <DriveEmbed file={file} openLabel="เปิดคลิปในแท็บใหม่" />;
}

/* ฝังไฟล์จาก Google Drive (สไลด์ / คลิปวิดีโอ) */
function DriveEmbed({ file, openLabel }) {
  return (
    <section className={file.portrait ? 'card embed portrait' : 'card embed'}>
      <iframe
        title={file.title}
        src={`https://drive.google.com/file/d/${file.id}/preview`}
        allow="autoplay; fullscreen"
        allowFullScreen
      />
      <a href={`https://drive.google.com/file/d/${file.id}/view`} target="_blank" rel="noreferrer">
        {openLabel}
        <Icon name="external" size={18} />
      </a>
    </section>
  );
}

/* ======================= เกมจับคู่ ======================= */
function Game() {
  const [terms, setTerms] = useState(() => shuffle(GAME_PAIRS.map((p) => p.t)));
  const [defs, setDefs] = useState(() => shuffle(GAME_PAIRS.map((p) => p.d)));
  const [selTerm, setSelTerm] = useState(null);
  const [matched, setMatched] = useState([]);
  const [wrong, setWrong] = useState(null);
  const [misses, setMisses] = useState(0);

  const matchedDefs = GAME_PAIRS.filter((p) => matched.includes(p.t)).map((p) => p.d);
  const finished = matched.length === GAME_PAIRS.length;

  function pickDef(d) {
    if (!selTerm) return;
    const ok = GAME_PAIRS.some((p) => p.t === selTerm && p.d === d);
    if (ok) {
      setMatched((m) => [...m, selTerm]);
    } else {
      setMisses((n) => n + 1);
      setWrong(d);
      setTimeout(() => setWrong(null), 600);
    }
    setSelTerm(null);
  }

  function reset() {
    setTerms(shuffle(GAME_PAIRS.map((p) => p.t)));
    setDefs(shuffle(GAME_PAIRS.map((p) => p.d)));
    setSelTerm(null);
    setMatched([]);
    setMisses(0);
  }

  return (
    <section className="card">
      <div className="game-head">
        <p role="status">
          {finished ? <b>เก่งมาก จับคู่ครบทุกคู่แล้ว</b> : selTerm ? <>คำอธิบายไหนตรงกับ <b>{selTerm}</b></> : 'เลือกหัวข้อทางซ้ายก่อน'}
        </p>
        {finished ? (
          <button className="btn" onClick={reset}>
            <Icon name="retry" />
            เล่นอีกครั้ง
          </button>
        ) : (
          <p className="game-stats">
            ถูก {matched.length}/{GAME_PAIRS.length} · ผิด {misses} ครั้ง
          </p>
        )}
      </div>

      <div className="game-grid">
        <div className="game-col">
          {terms.map((t) => (
            <button
              key={t}
              className={`tile term ${matched.includes(t) ? 'done' : ''} ${selTerm === t ? 'sel' : ''}`}
              disabled={matched.includes(t)}
              aria-pressed={selTerm === t}
              onClick={() => setSelTerm(t)}
            >
              <Thai>{t}</Thai>
            </button>
          ))}
        </div>
        <div className="game-col">
          {defs.map((d) => (
            <button
              key={d}
              className={`tile ${matchedDefs.includes(d) ? 'done' : ''} ${wrong === d ? 'bad' : ''}`}
              disabled={matchedDefs.includes(d)}
              onClick={() => pickDef(d)}
            >
              <Thai>{d}</Thai>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ======================= คะแนน ======================= */
function Scores({ scores }) {
  const bothDone = scores.pre !== null && scores.post !== null;
  const total = (scores.pre ?? 0) + (scores.post ?? 0);
  const maxTotal = PRE_QUIZ.length + POST_QUIZ.length;
  const level = levelOf(Math.round((total / maxTotal) * 25)); // เทียบเป็นเกณฑ์คะแนนเต็ม 25
  const diff = (scores.post ?? 0) - (scores.pre ?? 0);
  const trend = diff > 0 ? `เพิ่มขึ้น ${diff} คะแนน` : diff < 0 ? `ลดลง ${-diff} คะแนน` : 'เท่าเดิม';

  return (
    <div className="score-grid">
      <section className="card score-total">
        <p>คะแนนรวม</p>
        <p className="result-score">
          {bothDone ? total : '–'}
          <span>/{maxTotal}</span>
        </p>
        <h2>{bothDone ? level.name : 'ยังประเมินไม่ได้'}</h2>
        <p>{bothDone ? level.msg : 'ทำแบบทดสอบให้ครบทั้งสองชุดก่อนนะ'}</p>
      </section>

      <section className="card">
        <ScoreBar label="ก่อนเรียน" value={scores.pre} max={PRE_QUIZ.length} />
        <ScoreBar label="หลังเรียน" value={scores.post} max={POST_QUIZ.length} strong />
        {bothDone && (
          <p className="trend">
            เทียบกับก่อนเรียน <b>{trend}</b>
          </p>
        )}
        <h3>เกณฑ์ระดับคุณภาพ (เทียบเป็นคะแนนเต็ม 25)</h3>
        <ul className="levels">
          {LEVELS.map((l) => (
            <li key={l.name} className={bothDone && l === level ? 'on' : ''}>
              <span>{l.name}</span>
              <span>{l.range}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ScoreBar({ label, value, max, strong }) {
  return (
    <div className="scorebar">
      <div>
        <span>{label}</span>
        <b>
          {value ?? '–'}/{max}
        </b>
      </div>
      <div className="track">
        <div className={strong ? 'fill strong' : 'fill'} style={{ width: `${((value ?? 0) / max) * 100}%` }} />
      </div>
    </div>
  );
}

/* ======================= สถานะการส่งงาน ======================= */
function Status({ scores, saved, setSaved, user }) {
  const [msg, setMsg] = useState('');
  const preDone = scores.pre !== null;
  const postDone = scores.post !== null;
  const bothDone = preDone && postDone;
  const total = (scores.pre ?? 0) + (scores.post ?? 0);
  const maxTotal = PRE_QUIZ.length + POST_QUIZ.length;

  async function save() {
    const url = import.meta.env.VITE_SHEET_URL;
    if (!url) {
      setMsg('ยังไม่ได้ตั้งค่า VITE_SHEET_URL');
      return;
    }
    const sentAt = new Date().toISOString();
    const base = { sentAt, name: user.name, cls: user.cls, no: user.no };
    const rows = [];
    if (preDone) rows.push({ ...base, test: 'pre', score: scores.pre, total: PRE_QUIZ.length });
    if (postDone) rows.push({ ...base, test: 'post', score: scores.post, total: POST_QUIZ.length });
    if (rows.length === 0) {
      setMsg('ยังไม่มีผลสอบให้บันทึก');
      return;
    }
    setMsg('กำลังบันทึก...');
    try {
      // Apps Script ตอบกลับแบบ cross-origin จึงใช้ no-cors (อ่านผลตอบกลับไม่ได้ ต้องตรวจในชีต)
      await Promise.all(rows.map((r) => fetch(url, { method: 'POST', mode: 'no-cors', body: JSON.stringify(r) })));
      setSaved({ at: new Date().toLocaleString('th-TH'), user, scores });
      setMsg('บันทึกข้อมูลเรียบร้อยแล้ว');
    } catch {
      setMsg('บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง');
    }
  }

  const checklist = [
    [PRE_LABEL, preDone],
    [POST_LABEL, postDone],
    ['บันทึกผลการเรียน', !!saved],
  ];

  return (
    <section className="card status">
      <ul className="checklist">
        {checklist.map(([label, ok]) => (
          <li key={label} className={ok ? 'ok' : ''}>
            <span className="check">{ok && <Icon name="check" size={18} />}</span>
            {label}
            <small>{ok ? 'เสร็จแล้ว' : 'ยังไม่ทำ'}</small>
          </li>
        ))}
      </ul>

      <div className="status-side">
        <span className={`pill ${bothDone ? 'pill-wait' : 'pill-none'}`}>{bothDone ? 'รอตรวจ' : 'ยังทำไม่ครบ'}</span>
        <p>
          คะแนนรวม <b>{bothDone ? `${total}/${maxTotal}` : '–'}</b>
        </p>
        <button className="btn wide" onClick={save}>
          บันทึกข้อมูล
        </button>
        <p className="note" role="status">
          {msg || (saved ? `บันทึกล่าสุด ${saved.at}` : '')}
        </p>
      </div>
    </section>
  );
}
