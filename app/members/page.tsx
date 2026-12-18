import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { logout } from "../login/actions";
import { addMemo, deleteMemo } from "./actions";

type Memo = { id: number; content: string; created_at: string };

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
}

/* one open hand, palm facing up (this is the left one, the right one is mirrored) */
function Hand() {
  return (
    <g className="hand">
      {/* sleeve coming from the shoulder */}
      <path
        d="M408 262 C 345 300, 305 420, 292 500 L 338 522 C 352 440, 385 345, 448 300 Z"
        fill="url(#robe)"
        stroke="#e6c983"
        strokeWidth={1.5}
        opacity={0.9}
      />
      {/* fingers curling up at the outer side */}
      <g stroke="url(#skin)" strokeLinecap="round" fill="none" filter="url(#handGlow)">
        <path d="M170 548 C 150 540, 140 525, 138 508" strokeWidth={13} />
        <path d="M182 558 C 160 552, 148 536, 146 516" strokeWidth={13} />
        <path d="M196 566 C 176 562, 162 548, 158 528" strokeWidth={12} />
        <path d="M210 572 C 192 570, 178 560, 172 542" strokeWidth={11} />
        {/* cupped palm */}
        <path d="M168 548 C 200 590, 285 592, 330 530" strokeWidth={30} />
        {/* thumb */}
        <path d="M312 540 C 312 525, 302 512, 288 506" strokeWidth={13} />
      </g>
      {/* soft light resting in the palm */}
      <ellipse cx={240} cy={548} rx={60} ry={14} fill="#fffbe8" opacity={0.7} className="palmGlow" />
    </g>
  );
}

function Figure() {
  return (
    <svg viewBox="0 0 1000 700" className="figure" aria-hidden="true">
      <defs>
        <radialGradient id="aura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffdf3" stopOpacity="1" />
          <stop offset="45%" stopColor="#ffe8a8" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="head" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f3d79a" />
        </radialGradient>
        <linearGradient id="robe" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffaf0" stopOpacity="0.95" />
          <stop offset="70%" stopColor="#f6e3b8" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#f6e3b8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffaf0" />
          <stop offset="100%" stopColor="#f1d495" />
        </linearGradient>
        <filter id="handGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="blurBig">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {/* aura and halo */}
      <circle cx={500} cy={170} r={240} fill="url(#aura)" className="aura" />
      <circle cx={500} cy={150} r={78} fill="none" stroke="#ffe3a0" strokeWidth={4} opacity={0.8} className="haloRing" />
      {Array.from({ length: 16 }, (_, i) => (
        <line
          key={i}
          x1={500}
          y1={150}
          x2={500}
          y2={40}
          stroke="#fff3c8"
          strokeWidth={3}
          opacity={0.45}
          transform={`rotate(${i * 22.5} 500 150)`}
          strokeDasharray="0 92 30"
        />
      ))}

      {/* body and robe, fading out at the bottom */}
      <path
        d="M478 196 L 522 196 C 560 230, 610 240, 640 262 C 690 330, 720 520, 740 700 L 260 700 C 280 520, 310 330, 360 262 C 390 240, 440 230, 478 196 Z"
        fill="url(#robe)"
      />
      <path d="M500 230 L 500 700" stroke="#f0d79c" strokeWidth={2} opacity={0.5} />
      <path d="M440 250 C 470 300, 530 300, 560 250" stroke="#ecd08e" strokeWidth={3} fill="none" opacity={0.6} />

      {/* head (faceless, made of light) */}
      <ellipse cx={500} cy={150} rx={42} ry={52} fill="url(#head)" filter="url(#blurBig)" opacity={0.9} />
      <ellipse cx={500} cy={150} rx={36} ry={46} fill="url(#head)" />

      {/* two open hands */}
      <Hand />
      <g transform="translate(1000 0) scale(-1 1)">
        <Hand />
      </g>
    </svg>
  );
}

async function MembersContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: memos } = await supabase
    .from("memos")
    .select("id, content, created_at")
    .order("created_at", { ascending: false });

  const list = (memos ?? []) as Memo[];

  return (
    <>
      {/* small glass box in the top right corner */}
      <div className="member glass">
        <p className="memberTitle">会員ページ</p>
        <p className="memberEmail" title={user.email ?? ""}>
          {user.email}
        </p>
        <form action={logout}>
          <button className="logout">ログアウト</button>
        </form>
      </div>

      <div className="stage">
        <Figure />

        {/* left palm: write a memo */}
        <section className="panel left glass float">
          <h2 className="panelTitle">メモを入力</h2>
          <form action={addMemo} className="addForm">
            <textarea name="content" required rows={3} placeholder="天に届けたいことを書いてください" className="textarea" />
            <button className="save">保存</button>
          </form>
        </section>

        {/* right palm: saved memos */}
        <section className="panel right glass float delay">
          <h2 className="panelTitle">保存したメモ（{list.length}）</h2>
          {list.length === 0 ? (
            <p className="empty">まだメモがありません</p>
          ) : (
            <ul className="list">
              {list.map((memo) => (
                <li key={memo.id} className="item">
                  <div className="itemText">
                    <p className="itemContent">{memo.content}</p>
                    <p className="itemTime">{formatTime(memo.created_at)}</p>
                  </div>
                  <form action={deleteMemo}>
                    <input type="hidden" name="id" value={memo.id} />
                    <button className="del" aria-label="削除">
                      削除
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

export default function MembersPage() {
  return (
    <main className="heaven">
      <style>{css}</style>

      {/* background: sky, light beams, clouds */}
      <div className="sky" />
      <div className="beams">
        {[-28, -14, -4, 6, 16, 30].map((deg, i) => (
          <span key={i} className="beam" style={{ transform: `rotate(${deg}deg)`, animationDelay: `${i * 0.8}s` }} />
        ))}
      </div>
      <div className="cloud c1" />
      <div className="cloud c2" />
      <div className="cloud c3" />
      <div className="cloud c4" />
      <div className="cloud c5" />
      <div className="cloud c6" />

      <Suspense fallback={<p className="loading">Loading…</p>}>
        <MembersContent />
      </Suspense>
    </main>
  );
}

const css = `
.heaven { position: fixed; inset: 0; overflow: hidden; font-family: "Hiragino Sans", "Noto Sans JP", sans-serif; color: #3d2f12; }
.heaven .sky { position: absolute; inset: 0; background: linear-gradient(180deg, #2f2c72 0%, #7b6fb8 28%, #e9b9a8 55%, #ffe7bf 75%, #fff6e2 100%); animation: hv-fadein 1.2s ease-out; }

.heaven .beams { position: absolute; left: 50%; top: -20%; width: 0; height: 0; }
.heaven .beam { position: absolute; left: -60px; top: 0; width: 120px; height: 140vh; transform-origin: 60px 0;
  background: linear-gradient(180deg, rgba(255,250,225,.75) 0%, rgba(255,240,190,.35) 50%, rgba(255,240,190,0) 100%);
  filter: blur(10px); mix-blend-mode: screen; animation: hv-beam 6s ease-in-out infinite; }

.heaven .cloud { position: absolute; border-radius: 50%; pointer-events: none; filter: blur(8px);
  background: radial-gradient(ellipse at center, rgba(255,255,255,.95) 0%, rgba(255,255,255,.65) 40%, rgba(255,255,255,0) 70%); }
.heaven .c1 { width: 520px; height: 180px; left: -160px; top: 12%; animation: hv-drift 26s ease-in-out infinite alternate; }
.heaven .c2 { width: 460px; height: 160px; right: -140px; top: 20%; animation: hv-drift 30s ease-in-out infinite alternate-reverse; }
.heaven .c3 { width: 380px; height: 130px; left: 18%; top: 4%; opacity: .7; animation: hv-drift 22s ease-in-out infinite alternate-reverse; }
.heaven .c4 { width: 420px; height: 140px; right: 15%; top: 2%; opacity: .6; animation: hv-drift 28s ease-in-out infinite alternate; }
.heaven .c5 { width: 700px; height: 220px; left: -200px; bottom: -80px; animation: hv-drift 24s ease-in-out infinite alternate; }
.heaven .c6 { width: 700px; height: 220px; right: -200px; bottom: -80px; animation: hv-drift 32s ease-in-out infinite alternate-reverse; }

/* the stage keeps the figure and the floating panels lined up */
.heaven .stage { position: absolute; left: 50%; top: 52%; transform: translate(-50%, -50%);
  width: min(100vw, calc(100vh * 10 / 7)); aspect-ratio: 10 / 7; }
.heaven .figure { position: absolute; inset: 0; width: 100%; height: 100%; animation: hv-rise 1.4s ease-out; }
.heaven .aura { animation: hv-glow 5s ease-in-out infinite; transform-origin: 500px 170px; }
.heaven .palmGlow { animation: hv-glow 3s ease-in-out infinite; }

.heaven .glass { background: rgba(255,255,255,.28); border: 1px solid rgba(255,255,255,.65);
  backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 8px 30px rgba(120,80,20,.18), inset 0 0 18px rgba(255,255,255,.35); }

/* panels float a little above each palm */
.heaven .panel { position: absolute; width: 30%; bottom: 31%; border-radius: 18px; padding: 16px 16px 14px; box-sizing: border-box; }
.heaven .left { left: 8.5%; }
.heaven .right { right: 8.5%; max-height: 52%; display: flex; flex-direction: column; }
.heaven .float { animation: hv-float 4.5s ease-in-out infinite; }
.heaven .delay { animation-delay: -2.2s; }

.heaven .panelTitle { margin: 0 0 10px; font-size: 15px; font-weight: 700; color: #5a4114; letter-spacing: .08em; text-align: center; }
.heaven .addForm { display: flex; flex-direction: column; gap: 10px; }
.heaven .textarea { width: 100%; box-sizing: border-box; resize: none; padding: 10px 12px; border-radius: 12px; font-size: 14px; color: #3d2f12;
  border: 1px solid rgba(214,170,80,.7); background: rgba(255,255,255,.6); outline: none; font-family: inherit; }
.heaven .textarea:focus { border-color: #d9a53c; box-shadow: 0 0 0 3px rgba(217,165,60,.25); }
.heaven .save { align-self: center; padding: 9px 34px; border: none; border-radius: 999px; font-weight: 700; font-size: 14px; cursor: pointer;
  color: #3b2a05; background: linear-gradient(180deg, #ffeeb5, #dcaa44); box-shadow: 0 4px 16px rgba(217,165,60,.5); transition: transform .15s; }
.heaven .save:hover { transform: translateY(-1px); }

.heaven .list { list-style: none; margin: 0; padding: 0 2px 0 0; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
.heaven .item { display: flex; align-items: center; gap: 8px; padding: 9px 10px; border-radius: 12px; background: rgba(255,255,255,.55); border: 1px solid rgba(255,255,255,.8); }
.heaven .itemText { flex: 1; min-width: 0; }
.heaven .itemContent { margin: 0; font-size: 14px; word-break: break-word; }
.heaven .itemTime { margin: 2px 0 0; font-size: 11px; color: #8a7448; }
.heaven .del { border: none; background: transparent; color: #c0563f; font-size: 12px; cursor: pointer; padding: 4px; }
.heaven .empty { margin: 6px 0; text-align: center; font-size: 13px; color: #7a6438; }

/* members box, top right */
.heaven .member { position: fixed; top: 14px; right: 14px; z-index: 10; width: 170px; padding: 12px; border-radius: 14px; text-align: center; background: rgba(70,60,140,.28); }
.heaven .memberTitle { margin: 0; font-size: 13px; font-weight: 700; color: #fff; text-shadow: 0 1px 6px rgba(60,40,120,.6); letter-spacing: .1em; }
.heaven .memberEmail { margin: 4px 0 8px; font-size: 11px; color: #fff; opacity: .9; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-shadow: 0 1px 4px rgba(60,40,120,.6); }
.heaven .logout { width: 100%; padding: 6px 0; border-radius: 8px; border: 1px solid rgba(255,255,255,.8); background: rgba(255,255,255,.2); color: #fff; font-size: 12px; cursor: pointer; }
.heaven .logout:hover { background: rgba(255,255,255,.35); }
.heaven .loading { position: absolute; inset: 0; display: grid; place-items: center; color: #fff; }

/* phones: panels stack, figure stays in the background */
@media (max-width: 760px) {
  .heaven { overflow-y: auto; }
  .heaven .stage { position: relative; left: auto; top: auto; transform: none; width: 100%; aspect-ratio: auto; min-height: 100vh; padding: 140px 16px 40px; box-sizing: border-box; display: flex; flex-direction: column; gap: 18px; }
  .heaven .figure { position: fixed; inset: auto 0 0 0; height: 70vh; opacity: .6; }
  .heaven .panel { position: relative; width: 100%; left: auto; right: auto; bottom: auto; max-height: none; }
}

@keyframes hv-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
@keyframes hv-drift { from { transform: translateX(-40px); } to { transform: translateX(50px); } }
@keyframes hv-beam { 0%,100% { opacity: .55; } 50% { opacity: 1; } }
@keyframes hv-glow { 0%,100% { opacity: .7; } 50% { opacity: 1; } }
@keyframes hv-rise { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
@keyframes hv-fadein { from { filter: brightness(2.2); } to { filter: brightness(1); } }

@media (prefers-reduced-motion: reduce) {
  .heaven * { animation: none !important; }
}
`;
