import { Fragment } from 'react';

// ไอคอนลายเส้นจาก Lucide (ISC License)
const PATHS = {
  pre: (<><path d="M16 4h2a2 2 0 0 1 2 2v2" /><path d="M21.34 15.664a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" /><path d="M8 22H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><rect x="8" y="2" width="8" height="4" rx="1" /></>),
  content: (<><path d="M12 5v16" /><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" /></>),
  post: (<><path d="M21.801 10A10 10 0 1 1 17 3.335" /><path d="m9 11 3 3L22 4" /></>),
  game: (<path d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z" />),
  score: (<><path d="M5 21v-6" /><path d="M12 21V3" /><path d="M19 21V9" /></>),
  status: (<><rect width="8" height="4" x="8" y="2" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="m9 14 2 2 4-4" /></>),
  logout: (<><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /></>),
  arrow: (<><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>),
  external: (<><path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></>),
  lock: (<><rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>),
  timer: (<><path d="M10 2h4" /><path d="m12 14 3-3" /><circle cx="12" cy="14" r="8" /></>),
  check: (<path d="M20 6 9 17l-5-5" />),
  x: (<><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>),
  retry: (<><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></>),
  database: (<><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14a9 3 0 0 0 18 0V5" /><path d="M3 12a9 3 0 0 0 18 0" /></>),
};

export function Icon({ name, size = 20 }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}

/* โลโก้ของบทเรียน: ใบทองกวาว (ต้นไม้ประจำโรงเรียน) ไม่ใช่ตราโรงเรียน */
export function Logo() {
  return <img className="logo" src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="40" height="40" />;
}

/* โลโก้ + ชื่อเว็บบนแถบเมนู */
export function Brand() {
  return (
    <div className="brand">
      <Logo />
      <b>
        นวมินทราชินูทิศ
        <br />
        เบญจมราชาลัย
      </b>
    </div>
  );
}

/* ชื่อเฉพาะที่ห้ามตัดบรรทัดกลางคำ (เบราว์เซอร์ตัดคำไทยพวกนี้ผิดบ่อย) */
const KEEP = [
  'นวมินทราชินูทิศ',
  'เบญจมราชาลัย 3',
  'เบญจมราชาลัย',
  'วัดพระยาสุเรนทร์',
  'สมเด็จพระนางเจ้าสิริกิติ์',
  'พระบรมราชินีนาถ',
  'พระบรมราชชนนีพันปีหลวง',
  'พระราชทานนาม',
  'รักศักดิ์ศรี',
  'มีคุณธรรม',
  'นำวิชาการ',
  'สืบสานงานพระราชดำริ',
  'เขตคลองสามวา',
  '4 มีนาคม',
  'พ.ศ. 2534',
];
const KEEP_RE = new RegExp(`(“?(?:${KEEP.join('|')})”?)`);

export function Thai({ children }) {
  return children.split(KEEP_RE).map((part, i) =>
    i % 2 ? (
      <Fragment key={i}>
        <wbr />
        <span className="keep">{part}</span>
      </Fragment>
    ) : (
      part
    )
  );
}
