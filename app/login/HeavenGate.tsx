"use client";

import { startTransition, useRef, useState, type FormEvent } from "react";

type Action = (formData: FormData) => Promise<void>;
type Phase = "idle" | "focus" | "open" | "enter";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// fixed sparkle positions (no Math.random, so server and browser match)
const SPARKLES = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37) % 100,
  top: (i * 53) % 60,
  delay: (i % 7) * 0.6,
  size: 2 + (i % 3),
}));

function Statue({ x, dir }: { x: number; dir: 1 | -1 }) {
  // dir = 1 means spear on the right side, -1 on the left
  const s = dir * 20;
  return (
    <g>
      {/* halo */}
      <circle cx={x} cy={270} r={19} fill="none" stroke="url(#gold)" strokeWidth={3} className="halo" />
      {/* wings */}
      <path
        d={`M${x - 6} 300 C ${x - 60} 255, ${x - 62} 330, ${x - 50} 372 C ${x - 38} 352, ${x - 24} 350, ${x - 8} 345 Z`}
        fill="url(#stone)"
        stroke="#8f8670"
        strokeWidth={1}
      />
      <path
        d={`M${x + 6} 300 C ${x + 60} 255, ${x + 62} 330, ${x + 50} 372 C ${x + 38} 352, ${x + 24} 350, ${x + 8} 345 Z`}
        fill="url(#stone)"
        stroke="#8f8670"
        strokeWidth={1}
      />
      {/* wing feather lines */}
      {[0, 1, 2].map((k) => (
        <g key={k} stroke="#9c937c" strokeWidth={1} fill="none" opacity={0.7}>
          <path d={`M${x - 12} ${312 + k * 12} Q ${x - 35} ${305 + k * 14}, ${x - 48} ${322 + k * 16}`} />
          <path d={`M${x + 12} ${312 + k * 12} Q ${x + 35} ${305 + k * 14}, ${x + 48} ${322 + k * 16}`} />
        </g>
      ))}
      {/* spear */}
      <line x1={x + s} y1={238} x2={x + s} y2={415} stroke="url(#gold)" strokeWidth={3} />
      <path d={`M${x + s} 224 L ${x + s - 6} 242 L ${x + s + 6} 242 Z`} fill="url(#gold)" />
      {/* robe */}
      <path
        d={`M${x} 286 C ${x - 14} 300, ${x - 20} 360, ${x - 26} 415 L ${x + 26} 415 C ${x + 20} 360, ${x + 14} 300, ${x} 286 Z`}
        fill="url(#stone)"
        stroke="#8f8670"
        strokeWidth={1}
      />
      <path d={`M${x - 6} 320 L ${x - 10} 410 M${x + 6} 320 L ${x + 10} 410`} stroke="#a59d86" strokeWidth={1} />
      {/* arm holding spear */}
      <path d={`M${x} 305 L ${x + s} 300`} stroke="#bdb49c" strokeWidth={5} strokeLinecap="round" />
      {/* head */}
      <circle cx={x} cy={276} r={11} fill="url(#stone)" stroke="#8f8670" strokeWidth={1} />
      {/* pedestal */}
      <rect x={x - 34} y={415} width={68} height={12} fill="#d8d0b8" stroke="#8f8670" />
      <rect x={x - 28} y={427} width={56} height={26} fill="url(#stone)" stroke="#8f8670" />
      <rect x={x - 36} y={453} width={72} height={8} fill="#cfc7ae" stroke="#8f8670" />
      <line x1={x - 22} y1={440} x2={x + 22} y2={440} stroke="url(#gold)" strokeWidth={2} />
    </g>
  );
}

export default function HeavenGate({
  login,
  signup,
  message,
}: {
  login: Action;
  signup: Action;
  message?: string;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const busy = useRef(false);

  // We handle submit ourselves so the gate animation plays first,
  // then we call the server action (login or signup).
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;

    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const action = submitter?.value === "signup" ? signup : login;
    const formData = new FormData(e.currentTarget);

    setPhase("open"); // doors swing open
    await wait(1100);
    setPhase("enter"); // fly inside the gate
    await wait(1000);

    startTransition(async () => {
      try {
        await action(formData);
      } finally {
        // only matters if we stay on this page (for example a login error)
        busy.current = false;
        setPhase("focus");
      }
    });
  };

  return (
    <main className={`hg phase-${phase}`}>
      <style>{css}</style>

      <div className="scene">
        <svg viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" className="sky">
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0d1238" />
              <stop offset="35%" stopColor="#3a3a7a" />
              <stop offset="58%" stopColor="#d9a7a0" />
              <stop offset="72%" stopColor="#ffe2a8" />
              <stop offset="100%" stopColor="#fff4dc" />
            </linearGradient>
            <radialGradient id="glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fffdf2" stopOpacity="1" />
              <stop offset="40%" stopColor="#ffe9a8" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#ffd27a" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="inside" cx="50%" cy="60%" r="70%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#fff3c4" />
              <stop offset="100%" stopColor="#ffd98a" />
            </radialGradient>
            <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff1b8" />
              <stop offset="45%" stopColor="#e0b04a" />
              <stop offset="100%" stopColor="#9a6b16" />
            </linearGradient>
            <linearGradient id="doorGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f3d27a" />
              <stop offset="100%" stopColor="#a8741c" />
            </linearGradient>
            <linearGradient id="stone" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fbf8ee" />
              <stop offset="100%" stopColor="#b9b19a" />
            </linearGradient>
            <linearGradient id="path" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff6dd" />
              <stop offset="100%" stopColor="#e9dcc0" />
            </linearGradient>
            <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="9" />
            </filter>
            <clipPath id="opening">
              <path d="M425 452 L425 300 Q500 196 575 300 L575 452 Z" />
            </clipPath>
          </defs>

          <rect width="1000" height="700" fill="url(#skyGrad)" />
          <rect y={699} width="1000" height="300" fill="#fff4dc" />

          {/* light rays behind the gate */}
          <g className="rays" opacity={0.35}>
            {[-60, -35, -12, 12, 35, 60].map((a) => (
              <polygon
                key={a}
                points="500,330 480,-200 520,-200"
                fill="#fff6d0"
                transform={`rotate(${a} 500 330)`}
              />
            ))}
          </g>
          <circle cx={500} cy={330} r={260} fill="url(#glow)" />

          {/* far clouds near the horizon */}
          <g filter="url(#soft)" fill="#ffffff" opacity={0.9}>
            <ellipse cx={120} cy={470} rx={190} ry={55} />
            <ellipse cx={880} cy={470} rx={190} ry={55} />
            <ellipse cx={270} cy={455} rx={120} ry={38} />
            <ellipse cx={730} cy={455} rx={120} ry={38} />
          </g>

          {/* walkway */}
          <polygon points="458,452 542,452 1180,950 -180,950" fill="url(#path)" />
          <polygon points="494,452 506,452 560,950 440,950" fill="url(#gold)" opacity={0.55} />
          {[470, 495, 528, 572, 630, 700, 790, 900].map((y) => {
            const t = (y - 452) / 248;
            const half = 42 + t * 318;
            return (
              <line key={y} x1={500 - half} y1={y} x2={500 + half} y2={y} stroke="#d6c39a" strokeWidth={1 + t * 2} />
            );
          })}
          <line x1={458} y1={452} x2={-180} y2={950} stroke="url(#gold)" strokeWidth={4} />
          <line x1={542} y1={452} x2={1180} y2={950} stroke="url(#gold)" strokeWidth={4} />

          {/* gate: inside light, doors, pillars, arch */}
          <path d="M425 452 L425 300 Q500 196 575 300 L575 452 Z" fill="url(#inside)" />
          <g clipPath="url(#opening)">
            <g className="door door-left">
              <rect x={425} y={190} width={75} height={262} fill="url(#doorGrad)" stroke="#7a5310" />
              <rect x={436} y={300} width={53} height={60} fill="none" stroke="#fff0b8" strokeWidth={2} />
              <rect x={436} y={372} width={53} height={68} fill="none" stroke="#fff0b8" strokeWidth={2} />
              <circle cx={490} cy={380} r={4} fill="#fff6d0" />
            </g>
            <g className="door door-right">
              <rect x={500} y={190} width={75} height={262} fill="url(#doorGrad)" stroke="#7a5310" />
              <rect x={511} y={300} width={53} height={60} fill="none" stroke="#fff0b8" strokeWidth={2} />
              <rect x={511} y={372} width={53} height={68} fill="none" stroke="#fff0b8" strokeWidth={2} />
              <circle cx={510} cy={380} r={4} fill="#fff6d0" />
            </g>
          </g>
          <path d="M425 452 L425 300 Q500 196 575 300 L575 452" fill="none" stroke="url(#gold)" strokeWidth={6} />
          <rect x={392} y={250} width={33} height={202} fill="url(#stone)" stroke="#8f8670" />
          <rect x={575} y={250} width={33} height={202} fill="url(#stone)" stroke="#8f8670" />
          <rect x={386} y={244} width={45} height={10} fill="url(#gold)" />
          <rect x={569} y={244} width={45} height={10} fill="url(#gold)" />
          <path d="M386 248 Q500 110 614 248" fill="none" stroke="url(#gold)" strokeWidth={12} />
          <path d="M398 250 Q500 132 602 250" fill="none" stroke="#fff3c8" strokeWidth={2} />
          <circle cx={500} cy={170} r={10} fill="url(#gold)" />
          <polygon points="500,140 506,160 494,160" fill="url(#gold)" />

          {/* guardian statues */}
          <Statue x={340} dir={-1} />
          <Statue x={660} dir={1} />

          {/* near clouds on both sides of the walkway */}
          <g filter="url(#soft)" fill="#ffffff">
            <ellipse cx={60} cy={600} rx={170} ry={90} />
            <ellipse cx={210} cy={560} rx={120} ry={60} opacity={0.95} />
            <ellipse cx={20} cy={700} rx={220} ry={90} />
            <ellipse cx={940} cy={600} rx={170} ry={90} />
            <ellipse cx={790} cy={560} rx={120} ry={60} opacity={0.95} />
            <ellipse cx={980} cy={700} rx={220} ry={90} />
            <ellipse cx={-40} cy={850} rx={260} ry={110} />
            <ellipse cx={1040} cy={850} rx={260} ry={110} />
          </g>
        </svg>

        {/* drifting cloud puffs */}
        <div className="cloud c1" />
        <div className="cloud c2" />
        <div className="cloud c3" />
        <div className="cloud c4" />

        {SPARKLES.map((p, i) => (
          <span
            key={i}
            className="spark"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: p.size,
              height: p.size,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>

      <div className="flash" />

      <form
        className="card"
        onSubmit={handleSubmit}
        onFocus={() => phase === "idle" && setPhase("focus")}
        onBlur={(e) => {
          if (phase === "focus" && !e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setPhase("idle");
          }
        }}
      >
        <h1 className="title">HEAVEN&apos;S GATE</h1>
        <p className="sub">ログイン / 新規登録</p>

        <label className="label" htmlFor="email">メールアドレス</label>
        <input id="email" name="email" type="email" required className="input" autoComplete="email" />

        <label className="label" htmlFor="password">パスワード（6文字以上）</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          className="input"
          autoComplete="current-password"
        />

        {message && <p className="msg">{message}</p>}

        <div className="row">
          <button type="submit" name="mode" value="login" className="btn primary">
            ログイン
          </button>
          <button type="submit" name="mode" value="signup" className="btn ghost">
            新規登録
          </button>
        </div>

        <a href="/" className="back">トップへ戻る</a>
      </form>
    </main>
  );
}

const css = `
.hg { position: fixed; inset: 0; overflow: hidden; background: #fff4dc; font-family: "Hiragino Sans", "Noto Sans JP", sans-serif; }
.hg .scene { position: absolute; inset: 0; transform-origin: 50% 50%; transform: translateY(-14vh); transition: transform 1.4s cubic-bezier(.6,.05,.25,1); will-change: transform; }
.hg .sky { width: 100%; height: 100%; display: block; overflow: visible; }

.hg.phase-focus .scene,
.hg.phase-open .scene { transform: translateY(-24vh) scale(1.6); }
.hg.phase-enter .scene { transform: translateY(-24vh) scale(12); transition: transform 1.1s cubic-bezier(.7,0,.9,.4); }

.hg .door { transform-box: fill-box; transition: transform 1s cubic-bezier(.5,0,.2,1); }
.hg .door-left { transform-origin: left center; }
.hg .door-right { transform-origin: right center; }
.hg.phase-open .door, .hg.phase-enter .door { transform: scaleX(0.06); }

.hg .rays { transform-origin: 500px 330px; animation: hg-pulse 5s ease-in-out infinite; }
.hg .halo { animation: hg-halo 3s ease-in-out infinite; }

.hg .flash { position: absolute; inset: 0; background: radial-gradient(circle at 50% 50%, #fff 0%, #fff8e0 60%, #ffe7a8 100%); opacity: 0; pointer-events: none; transition: opacity .9s ease-in .3s; }
.hg.phase-enter .flash { opacity: 1; }

.hg .cloud { position: absolute; border-radius: 50%; background: radial-gradient(ellipse at center, rgba(255,255,255,.95) 0%, rgba(255,255,255,.6) 45%, rgba(255,255,255,0) 70%); filter: blur(6px); pointer-events: none; }
.hg .c1 { width: 420px; height: 160px; left: -120px; top: 55%; animation: hg-drift 18s ease-in-out infinite alternate; }
.hg .c2 { width: 360px; height: 140px; right: -100px; top: 60%; animation: hg-drift 22s ease-in-out infinite alternate-reverse; }
.hg .c3 { width: 300px; height: 110px; left: 4%; top: 78%; animation: hg-drift 15s ease-in-out infinite alternate-reverse; }
.hg .c4 { width: 320px; height: 120px; right: 3%; top: 80%; animation: hg-drift 20s ease-in-out infinite alternate; }

.hg .spark { position: absolute; border-radius: 50%; background: #fff6cf; box-shadow: 0 0 6px #ffe9a0; animation: hg-twinkle 3.5s ease-in-out infinite; pointer-events: none; }

.hg .card { position: absolute; left: 50%; bottom: 3vh; transform: translateX(-50%); width: min(360px, 88vw); padding: 18px 22px 14px; border-radius: 18px;
  background: rgba(20, 22, 50, .6); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 220, 140, .55); box-shadow: 0 10px 40px rgba(0,0,0,.35), inset 0 0 20px rgba(255,220,140,.08);
  color: #fff8e6; transition: opacity .6s ease, transform .6s ease; }
.hg.phase-open .card, .hg.phase-enter .card { opacity: 0; transform: translate(-50%, 30px); pointer-events: none; }

.hg .title { margin: 0; text-align: center; font-family: "Cinzel", Georgia, "Times New Roman", serif; letter-spacing: .25em; font-size: 22px;
  background: linear-gradient(180deg, #fff6d0, #e3b24f); -webkit-background-clip: text; background-clip: text; color: transparent; }
.hg .sub { margin: 4px 0 14px; text-align: center; font-size: 12px; color: #f3dfb0; letter-spacing: .1em; }
.hg .label { display: block; font-size: 12px; color: #f3dfb0; margin: 8px 0 4px; }
.hg .input { width: 100%; box-sizing: border-box; padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(255,220,140,.5);
  background: rgba(255,255,255,.12); color: #fff; font-size: 15px; outline: none; transition: border-color .2s, box-shadow .2s; }
.hg .input:focus { border-color: #ffd877; box-shadow: 0 0 0 3px rgba(255,216,119,.25); }
.hg .msg { margin: 10px 0 0; font-size: 13px; color: #ffb4a8; }
.hg .row { display: flex; gap: 10px; margin-top: 16px; }
.hg .btn { flex: 1; padding: 11px 0; border-radius: 10px; font-weight: 700; font-size: 15px; cursor: pointer; transition: transform .15s, filter .15s; }
.hg .btn:hover { transform: translateY(-1px); filter: brightness(1.08); }
.hg .primary { border: none; color: #3b2a05; background: linear-gradient(180deg, #ffe9a6, #d9a53c); box-shadow: 0 4px 14px rgba(217,165,60,.45); }
.hg .ghost { background: transparent; color: #ffe3a0; border: 1px solid #e3b24f; }
.hg .back { display: block; text-align: center; margin-top: 12px; font-size: 12px; color: #e9d6a8; }

@keyframes hg-drift { from { transform: translateX(-30px); } to { transform: translateX(40px); } }
@keyframes hg-twinkle { 0%,100% { opacity: .15; transform: scale(.7); } 50% { opacity: 1; transform: scale(1.2); } }
@keyframes hg-pulse { 0%,100% { opacity: .25; } 50% { opacity: .45; } }
@keyframes hg-halo { 0%,100% { opacity: .6; } 50% { opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
  .hg .scene, .hg .door, .hg .flash { transition-duration: .01s !important; }
  .hg .cloud, .hg .spark, .hg .rays, .hg .halo { animation: none !important; }
}
`;
