import React from "react";
import { C } from "./theme";

export type Mood = "curious" | "worried" | "happy" | "neutral" | "stern";

type FigureProps = {
  /** Centre-bottom position (feet) in the parent SVG's coordinates. */
  x: number;
  y: number;
  scale?: number;
  mood?: Mood;
  shirt: string;
  hair?: string;
  hairStyle?: "short" | "long" | "bun" | "none";
  /** Leg phase for running (-1..1). 0 = standing. */
  run?: number;
  /** Raise one arm (waving / holding). */
  armUp?: boolean;
  glasses?: boolean;
  tie?: string;
  children?: React.ReactNode;
};

const STROKE = 7;

function Mouth({ mood }: { mood: Mood }) {
  switch (mood) {
    case "happy":
      return <path d="M -22 18 Q 0 40 22 18" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />;
    case "worried":
      return <path d="M -18 30 Q 0 16 18 30" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />;
    case "curious":
      return <circle cx={6} cy={24} r={7} fill="none" stroke={C.ink} strokeWidth={5} />;
    case "stern":
      return <line x1={-18} y1={24} x2={18} y2={24} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />;
    default:
      return <path d="M -16 20 Q 0 28 16 20" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />;
  }
}

function Brows({ mood }: { mood: Mood }) {
  if (mood === "worried")
    return (
      <g stroke={C.ink} strokeWidth={5} strokeLinecap="round">
        <line x1={-34} y1={-22} x2={-14} y2={-28} />
        <line x1={34} y1={-22} x2={14} y2={-28} />
      </g>
    );
  if (mood === "stern")
    return (
      <g stroke={C.ink} strokeWidth={5} strokeLinecap="round">
        <line x1={-34} y1={-30} x2={-14} y2={-22} />
        <line x1={34} y1={-30} x2={14} y2={-22} />
      </g>
    );
  if (mood === "curious")
    return <line x1={12} y1={-34} x2={34} y2={-30} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />;
  return null;
}

/**
 * Qofound's round-head, stick-limb cartoon figure. Coordinates are in a local
 * frame where the feet are at (0,0) and the head centre is at (0,-300).
 */
export function Figure({
  x,
  y,
  scale = 1,
  mood = "neutral",
  shirt,
  hair = C.ink,
  hairStyle = "short",
  run = 0,
  armUp = false,
  glasses = false,
  tie,
  children,
}: FigureProps) {
  const legA = run * 34;
  const legB = -run * 34;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* legs */}
      <g stroke={C.ink} strokeWidth={STROKE} strokeLinecap="round">
        <line x1={-14} y1={-120} x2={-14 + legA} y2={0} />
        <line x1={14} y1={-120} x2={14 + legB} y2={0} />
      </g>
      {/* arms */}
      <g stroke={C.ink} strokeWidth={STROKE} strokeLinecap="round" fill="none">
        <path d={`M -46 -200 L -86 ${-140 + run * 10}`} />
        {armUp ? <path d="M 46 -200 L 92 -262" /> : <path d={`M 46 -200 L 86 ${-140 - run * 10}`} />}
      </g>
      {/* body / shirt */}
      <rect x={-50} y={-232} width={100} height={124} rx={34} fill={shirt} stroke={C.ink} strokeWidth={STROKE} />
      {tie && <path d="M 0 -228 L -9 -206 L 0 -160 L 9 -206 Z" fill={tie} stroke={C.ink} strokeWidth={4} />}
      {/* head */}
      <g transform="translate(0 -300)">
        {hairStyle === "long" && <path d="M -72 -6 Q -76 70 -50 86 L 50 86 Q 76 70 72 -6 Z" fill={hair} />}
        <circle r={70} fill={C.skin} stroke={C.ink} strokeWidth={STROKE} />
        {hairStyle === "short" && <path d="M -68 -14 Q -60 -78 0 -74 Q 60 -78 68 -14 Q 40 -44 0 -42 Q -40 -44 -68 -14 Z" fill={hair} />}
        {hairStyle === "long" && <path d="M -70 -6 Q -58 -80 0 -74 Q 58 -80 70 -6 Q 34 -40 0 -40 Q -34 -40 -70 -6 Z" fill={hair} />}
        {hairStyle === "bun" && (
          <>
            <circle cx={0} cy={-84} r={24} fill={hair} />
            <path d="M -68 -14 Q -60 -78 0 -74 Q 60 -78 68 -14 Q 40 -44 0 -42 Q -40 -44 -68 -14 Z" fill={hair} />
          </>
        )}
        <Brows mood={mood} />
        <circle cx={-22} cy={-6} r={7} fill={C.ink} />
        <circle cx={22} cy={-6} r={7} fill={C.ink} />
        {glasses && (
          <g fill="none" stroke={C.ink} strokeWidth={4}>
            <circle cx={-22} cy={-6} r={16} />
            <circle cx={22} cy={-6} r={16} />
            <line x1={-6} y1={-6} x2={6} y2={-6} />
          </g>
        )}
        <Mouth mood={mood} />
      </g>
      {children}
    </g>
  );
}

/** Ravi — the founder hero (forest-green hoodie). */
export function Ravi(props: Omit<FigureProps, "shirt">) {
  return <Figure {...props} shirt={C.forest} hair="#1b1b1b" />;
}

/** Ten distinct believers for the circle scene. */
export const BELIEVERS: Omit<FigureProps, "x" | "y">[] = [
  { shirt: "#2F6FDB", hairStyle: "short", glasses: true, mood: "happy" }, // engineer
  { shirt: "#C2410C", hairStyle: "bun", hair: "#2b2b2b", mood: "happy" }, // teacher
  { shirt: "#7C3AED", hairStyle: "long", hair: "#3a2516", mood: "happy" }, // student
  { shirt: "#B8862F", hairStyle: "bun", hair: "#9ca3af", glasses: true, mood: "happy" }, // auntie
  { shirt: "#0F766E", hairStyle: "short", hair: "#4b5563", mood: "happy" }, // shopkeeper
  { shirt: "#BE185D", hairStyle: "long", hair: "#111", mood: "happy" }, // designer
  { shirt: "#1F5E45", hairStyle: "short", glasses: true, mood: "happy" }, // doctor
  { shirt: "#D97706", hairStyle: "none", mood: "happy" }, // uncle
  { shirt: "#2563EB", hairStyle: "long", hair: "#5b3a1e", mood: "happy" }, // operator
  { shirt: "#6B7280", hairStyle: "short", hair: "#111", mood: "happy" }, // farmer
];
