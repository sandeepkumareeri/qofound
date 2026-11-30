import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BELIEVERS, Figure, Ravi } from "./characters";
import { C, sans, serif, serifItalic } from "./theme";

/* ------------------------------------------------------------------ */
/* Timeline (30 fps). Each beat is sized to its voiceover clip:          */
/* 6-frame lead-in, `speak` frames of voice, then a short gap.          */
/* ------------------------------------------------------------------ */

type Beat = { from: number; dur: number; speak: number; vo: string; caption?: string };

/** Frames from the start of a beat to the first spoken word. */
export const VO_LEAD = 6;

export const BEATS: Beat[] = [
  { from: 0, dur: 136, speak: 121, vo: "Why is the first five lakh the hardest money a founder will ever raise?", caption: "₹5 LAKH?" },
  { from: 136, dur: 145, speak: 130, vo: "Investors write one-crore cheques… but only after you have traction.", caption: "TRACTION FIRST" },
  { from: 281, dur: 158, speak: 143, vo: "But traction needs money. So most founders get stuck right here.", caption: "STUCK" },
  { from: 439, dur: 176, speak: 161, vo: "What if the first believers weren't VCs… but ten people who believe in you?", caption: "10 BELIEVERS" },
  { from: 615, dur: 246, speak: 231, vo: "On Qofound, founders open a Circle of 10. Believers request a seat. The founder picks their circle.", caption: "CIRCLE OF 10" },
  { from: 861, dur: 165, speak: 111, vo: "Believe first. Own first. Qofound." },
];

export const DURATION = 1026;

/* ------------------------------------------------------------------ */

const fadeIn = (frame: number, len = 8) =>
  interpolate(frame, [0, len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Word-by-word karaoke subtitle at the top of the frame. */
function Subtitle({ text, speak }: { text: string; speak: number }) {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  // reveal each word when it is spoken, weighting by word length
  const weights = words.map((w) => w.length + 2);
  const total = weights.reduce((a, b) => a + b, 0);
  const starts = weights.map((_, i) => VO_LEAD + (weights.slice(0, i).reduce((a, b) => a + b, 0) / total) * speak);
  return (
    <div
      style={{
        position: "absolute",
        top: 120,
        left: 70,
        right: 70,
        padding: "34px 40px",
        borderRadius: 34,
        background: "rgba(255,255,255,0.92)",
        border: `3px solid ${C.line}`,
        fontFamily: sans,
        fontWeight: 700,
        fontSize: 50,
        lineHeight: 1.25,
        color: C.ink,
        opacity: fadeIn(frame),
        textAlign: "center",
      }}
    >
      {words.map((w, i) => {
        const on = frame >= starts[i];
        return (
          <span key={i} style={{ color: on ? C.ink : "rgba(17,20,16,0.22)", transition: "none" }}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </div>
  );
}

/** Big bold caption word that pops in. */
function BigCaption({ text }: { text: string }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 10, fps, config: { damping: 11, stiffness: 160 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1470,
        textAlign: "center",
        transform: `scale(${0.4 + s * 0.6}) rotate(${(1 - s) * -6}deg)`,
        opacity: s,
      }}
    >
      <span
        style={{
          display: "inline-block",
          padding: "18px 46px 24px",
          borderRadius: 999,
          background: C.forest,
          border: `6px solid ${C.ink}`,
          boxShadow: `0 10px 0 ${C.ink}`,
          fontFamily: sans,
          fontWeight: 900,
          fontSize: 96,
          letterSpacing: -1,
          color: C.paper,
        }}
      >
        {text}
      </span>
    </div>
  );
}

function Watermark() {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 70,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 16,
        fontFamily: sans,
        fontWeight: 700,
        fontSize: 38,
        color: C.forest,
        opacity: 0.85,
      }}
    >
      <LogoMark size={52} /> Qofound
    </div>
  );
}

function LogoMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <rect width="32" height="32" rx="8" fill={C.forest} />
      <circle cx="15" cy="15" r="7.25" fill="none" stroke={C.paper} strokeWidth="2.5" />
      <path d="M19.2 19.2 L24 24" stroke={C.paper} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M24 24 C 24.4 21.6, 26.2 20.6, 27 20.8 C 26.8 22.8, 25.6 24, 24 24 Z" fill={C.gold} />
    </svg>
  );
}

/** Illustration stage: an SVG in the middle of the frame (1080 × 1100). */
function Stage({ children, zoom = 1, shake = 0 }: { children: React.ReactNode; zoom?: number; shake?: number }) {
  return (
    <svg
      viewBox="0 0 1080 1100"
      style={{
        position: "absolute",
        top: 360,
        left: 0,
        width: 1080,
        height: 1100,
        transform: `scale(${zoom}) translate(${shake}px, ${shake * -0.6}px)`,
        transformOrigin: "50% 60%",
      }}
    >
      {children}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 1 — "₹5 lakh?"                                                 */
/* ------------------------------------------------------------------ */
function Scene1() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 135], [1, 1.08]);
  const bubble = spring({ frame: frame - 18, fps, config: { damping: 9 } });
  const bob = Math.sin(frame / 9) * 10;
  return (
    <Stage zoom={zoom}>
      {/* night window */}
      <rect x={110} y={110} width={360} height={300} rx={20} fill="#1E2B4A" stroke={C.ink} strokeWidth={7} />
      <circle cx={390} cy={180} r={34} fill="#F6E7B0" />
      {[[170, 170], [240, 260], [320, 320], [200, 350]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={5} fill="#F6E7B0" opacity={0.6 + 0.4 * Math.sin(frame / 6 + i)} />
      ))}
      {/* Ravi (behind the desk) */}
      <Ravi x={400} y={1060} scale={1.15} mood="curious" />
      {/* desk */}
      <rect x={150} y={866} width={780} height={190} fill="#8A5A36" stroke={C.ink} strokeWidth={7} />
      <rect x={120} y={830} width={840} height={36} rx={10} fill="#A47148" stroke={C.ink} strokeWidth={7} />
      <line x1={180} y1={866} x2={180} y2={1060} stroke={C.ink} strokeWidth={9} />
      <line x1={900} y1={866} x2={900} y2={1060} stroke={C.ink} strokeWidth={9} />
      {/* laptop */}
      <path d="M 560 830 L 600 690 L 820 690 L 790 830 Z" fill="#CBD5E1" stroke={C.ink} strokeWidth={7} />
      <rect x={540} y={824} width={290} height={14} rx={6} fill="#94A3B8" stroke={C.ink} strokeWidth={5} />
      {/* ₹? bubble */}
      <g transform={`translate(560 ${250 + bob}) scale(${bubble})`}>
        <circle r={120} fill={C.paper} stroke={C.ink} strokeWidth={8} />
        <path d="M -30 110 L -60 170 L 10 118 Z" fill={C.paper} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <text x={0} y={42} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={120} fill={C.forest}>
          ₹?
        </text>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 2 — VC with ₹1 crore cheque + stamp                            */
/* ------------------------------------------------------------------ */
function Scene2() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cheque = spring({ frame: frame - 8, fps, config: { damping: 12 } });
  const stampT = 62;
  const stamp = spring({ frame: frame - stampT, fps, config: { damping: 14, stiffness: 220 } });
  const shake = frame > stampT + 4 && frame < stampT + 16 ? Math.sin(frame * 3) * 12 : 0;
  return (
    <Stage shake={shake}>
      {/* glass office */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={70 + i * 240} y={70} width={220} height={560} fill="#DCEBF5" stroke={C.ink} strokeWidth={6} />
      ))}
      {[[120, 520, 90], [380, 470, 140], [620, 500, 110], [860, 440, 170]].map(([x, y, h], i) => (
        <rect key={i} x={x} y={y - h + 110} width={70} height={h} fill="#9FB7C9" />
      ))}
      <rect x={60} y={900} width={960} height={30} rx={8} fill="#5B6472" stroke={C.ink} strokeWidth={6} />
      {/* investor */}
      <Figure x={840} y={1060} scale={1.05} mood="stern" shirt="#2B2F36" tie={C.red} hair="#555" armUp />
      {/* giant cheque */}
      <g transform={`translate(370 ${640}) scale(${cheque}) rotate(${-5})`}>
        <rect x={-290} y={-120} width={580} height={240} rx={18} fill="#FFF7E0" stroke={C.ink} strokeWidth={8} />
        <text x={-250} y={-62} fontFamily={sans} fontWeight={700} fontSize={26} fill={C.inkSoft}>
          PAY TO: FOUNDERS WITH TRACTION
        </text>
        <text x={0} y={50} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={96} fill={C.forest}>
          ₹1 CRORE
        </text>
      </g>
      {/* small Ravi */}
      <Ravi x={150} y={1060} scale={0.75} mood="worried" />
      {/* stamp */}
      {frame >= stampT && (
        <g transform={`translate(540 250) rotate(-10) scale(${1.9 - stamp * 1.05})`} opacity={Math.min(1, stamp * 1.4)}>
          <rect x={-330} y={-80} width={660} height={160} rx={16} fill="none" stroke={C.red} strokeWidth={14} />
          <text x={0} y={-8} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={60} fill={C.red}>
            COME BACK
          </text>
          <text x={0} y={58} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={60} fill={C.red}>
            WITH TRACTION
          </text>
        </g>
      )}
    </Stage>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 3 — the money ↔ traction loop                                  */
/* ------------------------------------------------------------------ */
function Scene3() {
  const frame = useCurrentFrame();
  const speed = interpolate(frame, [0, 135], [1.5, 5], { easing: Easing.in(Easing.quad) });
  const angle = (frame * speed) % 360;
  const run = Math.sin(frame / 2.2);
  const zoom = interpolate(frame, [0, 135], [1.06, 0.96]);
  return (
    <Stage zoom={zoom}>
      <g transform={`translate(540 560) rotate(${angle})`}>
        <circle r={320} fill="none" stroke={C.forest} strokeWidth={30} strokeDasharray="410 92" />
        {[0, 120, 240].map((a) => (
          <g key={a} transform={`rotate(${a}) translate(0 -320) rotate(90)`}>
            <path d="M -40 -34 L 34 0 L -40 34 Z" fill={C.forest} />
          </g>
        ))}
        <g transform={`rotate(-90) translate(0 -350) rotate(${90 - angle})`}>
          <rect x={-125} y={-40} width={250} height={80} rx={40} fill={C.gold} stroke={C.ink} strokeWidth={6} />
          <text x={0} y={18} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={42} fill={C.ink}>
            MONEY
          </text>
        </g>
        <g transform={`rotate(90) translate(0 -350) rotate(${-90 - angle})`}>
          <rect x={-145} y={-40} width={290} height={80} rx={40} fill={C.paleGreen} stroke={C.ink} strokeWidth={6} />
          <text x={0} y={18} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={42} fill={C.forest}>
            TRACTION
          </text>
        </g>
      </g>
      <Ravi x={540} y={790} scale={0.85} mood="worried" run={run} />
      {[0, 1].map((i) => {
        const t = ((frame + i * 20) % 40) / 40;
        return (
          <path
            key={i}
            d="M 0 0 Q 10 18 0 26 Q -10 18 0 0 Z"
            transform={`translate(${590 + i * 26} ${500 + t * 50})`}
            fill="#7DD3FC"
            opacity={1 - t}
          />
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 4 — ten believers appear around Ravi                           */
/* ------------------------------------------------------------------ */
function Scene4() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // ten believers on an arc that surrounds Ravi
  const spots = Array.from({ length: 10 }, (_, i) => {
    const t = Math.PI * (1.06 + (0.88 * i) / 9); // ~191° → ~349°
    const x = 540 + Math.cos(t) * 440;
    const y = 960 + Math.sin(t) * 440;
    const depth = (y - 520) / 440; // 0 = back, 1 = sides
    return { x, y, scale: 0.5 + depth * 0.14 };
  });
  return (
    <Stage>
      <ellipse cx={540} cy={820} rx={500} ry={330} fill={C.paleGreen} opacity={0.8} />
      {spots.map((s, i) => {
        const appear = spring({ frame: frame - (14 + i * 11), fps, config: { damping: 10 } });
        return (
          <g key={i} opacity={Math.min(1, appear * 1.5)}>
            <ellipse cx={s.x} cy={s.y + 4} rx={70 * s.scale * 1.4} ry={18} fill={C.goldBright} opacity={appear * 0.9} />
            <g transform={`translate(0 ${(1 - appear) * 120})`}>
              <Figure {...BELIEVERS[i]} x={s.x} y={s.y} scale={s.scale * appear} />
            </g>
          </g>
        );
      })}
      <Ravi x={540} y={1070} scale={1.05} mood={frame > 70 ? "happy" : "curious"} armUp={frame > 90} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 5 — the Circle of 10 on a phone                                */
/* ------------------------------------------------------------------ */
function Scene5() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phone = spring({ frame: frame - 4, fps, config: { damping: 14 } });
  const filled = Math.min(10, Math.max(0, Math.floor((frame - 40) / 12)));
  const tap = frame > 140 && frame < 160;
  return (
    <Stage>
      <g transform={`translate(540 640) scale(${0.5 + phone * 0.34})`}>
        <rect x={-300} y={-520} width={600} height={1040} rx={70} fill="#1F2937" />
        <rect x={-272} y={-490} width={544} height={980} rx={48} fill={C.paper} />
        <rect x={-60} y={-470} width={120} height={22} rx={11} fill="#1F2937" />
        {/* header */}
        <rect x={-272} y={-430} width={544} height={120} fill={C.forest} />
        <text x={-240} y={-356} fontFamily={sans} fontWeight={700} fontSize={30} fill={C.goldBright} letterSpacing={3}>
          COMPANY PASSPORT
        </text>
        {/* company */}
        <circle cx={-200} cy={-230} r={46} fill={C.paleGreen} stroke={C.ink} strokeWidth={4} />
        <text x={-200} y={-214} textAnchor="middle" fontFamily={serif} fontSize={54} fill={C.forest}>
          R
        </text>
        <text x={-136} y={-240} fontFamily={serif} fontSize={56} fill={C.ink}>
          Ravi&apos;s Startup
        </text>
        <text x={-136} y={-196} fontFamily={sans} fontSize={26} fill={C.inkSoft}>
          Pre-funding · Building
        </text>
        {/* circle card */}
        <rect x={-240} y={-140} width={480} height={430} rx={28} fill="#FFFFFF" stroke={C.line} strokeWidth={4} />
        <text x={-210} y={-86} fontFamily={sans} fontWeight={700} fontSize={26} fill={C.forest2} letterSpacing={2}>
          CIRCLE OF FIRST BELIEVERS
        </text>
        <text x={-210} y={-30} fontFamily={serif} fontSize={44} fill={C.ink}>
          10 seats for believers
        </text>
        {Array.from({ length: 10 }, (_, i) => {
          const cx = -190 + (i % 5) * 95;
          const cy = 50 + Math.floor(i / 5) * 90;
          const on = i < filled;
          const pop = spring({ frame: frame - (40 + i * 12), fps, config: { damping: 9 } });
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={30 * (on ? 0.85 + 0.15 * pop : 1)}
              fill={on ? C.forest : "#FFFFFF"}
              stroke={on ? C.forest : "#CFC8B8"}
              strokeWidth={5}
            />
          );
        })}
        <text x={-210} y={250} fontFamily={sans} fontSize={28} fill={C.inkSoft}>
          {filled} of 10 seats
        </text>
        {/* request button */}
        <g transform={`translate(0 380) scale(${tap ? 0.94 : 1})`}>
          <rect x={-240} y={-46} width={480} height={92} rx={46} fill={C.forest} />
          <text x={0} y={12} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={30} fill={C.paper}>
            I believe — request a seat
          </text>
        </g>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 6 — end card                                                   */
/* ------------------------------------------------------------------ */
function Scene6() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: frame - 2, fps, config: { damping: 12 } });
  const line1 = spring({ frame: frame - 14, fps, config: { damping: 14 } });
  const line2 = spring({ frame: frame - 32, fps, config: { damping: 14 } });
  const rest = fadeIn(frame - 56, 14);
  return (
    <AbsoluteFill style={{ background: C.forest, alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${logo})`, display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ background: C.paper, borderRadius: 30, padding: 8 }}>
          <LogoMark size={120} />
        </div>
        <span style={{ fontFamily: sans, fontWeight: 700, fontSize: 92, color: C.paper }}>Qofound</span>
      </div>
      <div style={{ marginTop: 90, textAlign: "center", fontFamily: serif, fontSize: 150, lineHeight: 1.02, color: C.paper }}>
        <div style={{ opacity: line1, transform: `translateY(${(1 - line1) * 40}px)` }}>Believe First.</div>
        <div
          style={{
            fontFamily: serifItalic,
            fontStyle: "italic",
            color: C.goldBright,
            opacity: line2,
            transform: `translateY(${(1 - line2) * 40}px)`,
          }}
        >
          Own First.
        </div>
      </div>
      <div style={{ marginTop: 80, opacity: rest, fontFamily: sans, fontWeight: 700, fontSize: 46, color: C.paper }}>
        qofound.teacherdox.com
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 110,
          left: 90,
          right: 90,
          opacity: rest,
          textAlign: "center",
          fontFamily: sans,
          fontSize: 28,
          lineHeight: 1.4,
          color: "rgba(250,248,243,0.65)",
        }}
      >
        Circles are non-binding. Not an offer of securities. Qofound does not collect money.
      </div>
    </AbsoluteFill>
  );
}

const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6];

/* ------------------------------------------------------------------ */

export const Short01: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {/* voiceover + music + SFX, built by audio/build_audio.py */}
      <Audio src={staticFile("short01-mix.wav")} />
      {BEATS.map((b, i) => {
        const Scene = SCENES[i];
        const isEnd = i === BEATS.length - 1;
        return (
          <Sequence key={i} from={b.from} durationInFrames={b.dur}>
            <SceneFrame>
              <Scene />
            </SceneFrame>
            {!isEnd && <Subtitle text={b.vo} speak={b.speak} />}
            {b.caption && <BigCaption text={b.caption} />}
            {!isEnd && <Watermark />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/** Fades each scene in and gives it the paper background. */
function SceneFrame({ children }: { children: React.ReactNode }) {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ background: C.paper, opacity: fadeIn(frame, 7) }}>{children}</AbsoluteFill>;
}
