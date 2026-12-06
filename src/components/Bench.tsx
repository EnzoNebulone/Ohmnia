"use client";

import type { BenchConfig, BenchReading } from "@/engine/bench";
import { colorBands, formatOhms } from "@/engine/e12";
import { LEDS } from "@/engine/leds";

export type MeterMode = "A" | "VR" | "VL";

const fr = (x: number, d: number) => x.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
export const formatMilliamps = (a: number) => {
  const ma = a * 1000;
  return `${fr(ma, ma < 10 ? 2 : 1)} mA`;
};

interface Props {
  config: BenchConfig;
  reading: BenchReading;
  /** LED détruite lors d'un essai précédent. */
  burnt: boolean;
  mode: MeterMode;
  onToggleSwitch?: () => void;
}

const X = 470;

/** Le banc de test dessiné : pile, interrupteur, résistance, LED et multimètre. */
export function Bench({ config, reading, burnt, mode, onToggleSwitch }: Props) {
  const led = LEDS[config.ledColor];
  const on = config.closed && !burnt;
  const ma = on ? reading.current * 1000 : 0;
  const bright = Math.min(ma / 20, 1);
  const ys = config.ledCount === 1 ? [180] : config.ledCount === 2 ? [140, 220] : [112, 180, 248];
  const hot = on && reading.overloaded;
  const batteryColor = config.volts === 9 ? "#ffc21a" : "#2f6bff";
  const display = !config.closed
    ? "---"
    : mode === "A"
      ? formatMilliamps(on ? reading.current : 0)
      : mode === "VR"
        ? `${fr(on ? reading.resistorVolts : 0, 2)} V`
        : `${fr(on ? reading.ledVolts : 0, 2)} V`;
  const meterLabel = mode === "A" ? "Courant" : mode === "VR" ? "Tension résistance" : "Tension LED";
  const wire = (d: string, color: string) => (
    <path d={d} fill="none" style={{ stroke: color }} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
  );

  return (
    <svg viewBox="0 0 600 380" role="img" aria-label="Banc de test : pile, interrupteur, résistance, LED et multimètre">
      <defs>
        <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.3" style={{ fill: "var(--dot)" }} />
        </pattern>
        <radialGradient id="glow">
          <stop offset="0" stopColor={led.hex} stopOpacity=".95" />
          <stop offset="1" stopColor={led.hex} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="380" fill="url(#dots)" />
      {wire("M90 106V60H150", "var(--red)")}
      {wire(`M190 60H${X}V${ys[0]}`, "var(--red)")}
      {wire(`M${X} ${ys[0]}V${ys.at(-1)}`, "#c77b30")}
      {wire(`M${X} ${ys.at(-1)}V330H90V294`, "var(--neg)")}
      {ma > 0.05 && (
        <path
          className="flow"
          d={`M90 106V60H150M190 60H${X}V330H90V294`}
          fill="none"
          stroke="#fff6b0"
          strokeWidth={2.5}
          strokeDasharray="3 13"
          strokeLinecap="round"
          style={{ animationDuration: `${Math.max(0.25, Math.min(4, 6 / ma))}s` }}
        />
      )}

      {/* Pile */}
      <rect x="80" y="98" width="20" height="14" rx="2" fill="#b9bec9" />
      <rect x="80" y="286" width="20" height="10" rx="2" fill="#b9bec9" />
      <rect x="52" y="110" width="76" height="178" rx="10" fill="#1c2232" />
      <rect x="52" y="110" width="76" height="46" rx="10" fill={batteryColor} />
      <rect x="52" y="140" width="76" height="16" fill={batteryColor} />
      <text x="90" y="225" textAnchor="middle" fill="#fff" className="sv-big">{config.volts} V</text>
      <text x="112" y="94" className="sv-sign" style={{ fill: "var(--red)" }}>+</text>
      <text x="110" y="318" className="sv-sign" style={{ fill: "var(--neg)" }}>−</text>

      {/* Interrupteur */}
      <g onClick={onToggleSwitch} style={{ cursor: onToggleSwitch ? "pointer" : "default" }}>
        <rect x="140" y="20" width="60" height="56" fill="transparent" />
        <circle cx="150" cy="60" r="6" fill="#b9bec9" />
        <circle cx="190" cy="60" r="6" fill="#b9bec9" />
        <line x1="150" y1="60" x2={config.closed ? 190 : 184} y2={config.closed ? 60 : 30} stroke="#7c8497" strokeWidth={6} strokeLinecap="round" />
      </g>
      <text x="170" y="96" textAnchor="middle" className="sv-small">{config.closed ? "fermé" : "ouvert"}</text>

      {/* Résistance */}
      {config.ohms === null ? (
        <text x="300" y="96" textAnchor="middle" className="sv-label" style={{ fill: "var(--red)" }}>pont, sans résistance</text>
      ) : (
        <>
          <rect x="240" y="46" width="110" height="28" rx="13" fill={hot ? "#8f3519" : "#e6cf9f"} stroke="#a88a52" />
          {colorBands(config.ohms).map((c, i) => (
            <rect key={i} x={[260, 278, 296, 326][i]} y="46" width="9" height="28" fill={c} />
          ))}
          <text x="295" y="100" textAnchor="middle" className="sv-value">
            {formatOhms(config.ohms)}
            {hot ? " · surchauffe" : ""}
          </text>
          {hot && <path d="M270 38q6-8 0-16M295 38q6-8 0-16M320 38q6-8 0-16" fill="none" stroke="#e0301e" strokeWidth={2} />}
        </>
      )}

      {/* LED */}
      {ys.map((y) => (
        <g key={y}>
          {!burnt && bright > 0 && <circle cx={X} cy={y} r={24 + 32 * bright} fill="url(#glow)" opacity={0.35 + 0.65 * bright} />}
          <circle cx={X} cy={y} r="20" fill={burnt ? "#4a4a4a" : led.hex} fillOpacity={burnt ? 1 : 0.3 + 0.65 * bright} stroke={burnt ? "#2b2b2b" : led.hex} strokeWidth={2} />
          <g transform={`rotate(${config.reversed ? 180 : 0} ${X} ${y})`}>
            <polygon points={`${X - 10},${y - 8} ${X + 10},${y - 8} ${X},${y + 8}`} fill={burnt ? "#222" : "#1c2232"} />
            <line x1={X - 11} y1={y + 8} x2={X + 11} y2={y + 8} stroke="#1c2232" strokeWidth={3} />
          </g>
          {burnt && <path d={`M${X + 16} ${y - 16}q9-10 0-20q-9-10 3-22`} fill="none" stroke="#8b8b8b" strokeWidth={3} opacity=".7" />}
        </g>
      ))}
      <text x={X + 32} y={ys[0] + 6} className="sv-label">
        {led.name}
        {config.ledCount > 1 ? ` ×${config.ledCount}` : ""}
      </text>
      <text x={X + 32} y={ys[0] + 26} className="sv-small">
        {config.reversed ? "inversée" : burnt ? "grillée" : `Uf ${fr(led.forwardVolts, 1)} V`}
      </text>

      {/* Multimètre */}
      <rect x="235" y="292" width="170" height="76" rx="12" fill="#ffc21a" stroke="#c18f00" strokeWidth={2} />
      <rect x="249" y="302" width="142" height="40" rx="5" fill="#cfdcbc" />
      <text x="320" y="331" textAnchor="middle" className="sv-lcd">{display}</text>
      <text x="320" y="360" textAnchor="middle" className="sv-meter">{meterLabel}</text>
    </svg>
  );
}

export function Readout({ reading, on }: { reading: BenchReading; on: boolean }) {
  return (
    <div className="readout">
      <span>Courant <b>{on ? formatMilliamps(reading.current) : "—"}</b></span>
      <span>Tension R <b>{fr(on ? reading.resistorVolts : 0, 2)} V</b></span>
      <span>Puissance R <b>{fr(on ? reading.resistorPower * 1000 : 0, 0)} mW</b></span>
      <span>Tension LED <b>{fr(on ? reading.ledVolts : 0, 2)} V</b></span>
    </div>
  );
}
