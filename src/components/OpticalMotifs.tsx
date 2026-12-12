import React from 'react';

export interface IopClinicalTone {
  level: 'critical' | 'elevated' | 'normal' | 'empty';
  label: string;
  textClass: string;
  surfaceClass: string;
  borderClass: string;
  numericValue: number | null;
}

export function getIopClinicalTone(raw: string | number | undefined): IopClinicalTone {
  if (raw === undefined || raw === null) {
    return {
      level: 'empty',
      label: '',
      textClass: 'text-slate-600',
      surfaceClass: 'bg-white',
      borderClass: 'border-slate-200',
      numericValue: null,
    };
  }
  const match = String(raw).match(/\d+(\.\d+)?/);
  if (!match) {
    return {
      level: 'empty',
      label: '',
      textClass: 'text-slate-600',
      surfaceClass: 'bg-white',
      borderClass: 'border-slate-200',
      numericValue: null,
    };
  }
  const val = parseFloat(match[0]);
  if (val >= 30) {
    return {
      level: 'critical',
      label: 'High IOP',
      textClass: 'text-rose-700',
      surfaceClass: 'bg-rose-50/90',
      borderClass: 'border-rose-300',
      numericValue: val,
    };
  }
  if (val > 21) {
    return {
      level: 'elevated',
      label: 'Elevated',
      textClass: 'text-amber-800',
      surfaceClass: 'bg-amber-50/90',
      borderClass: 'border-amber-300',
      numericValue: val,
    };
  }
  return {
    level: 'normal',
    label: 'Normal',
    textClass: 'text-emerald-700',
    surfaceClass: 'bg-emerald-50/50',
    borderClass: 'border-emerald-200',
    numericValue: val,
  };
}

export const IrisTextureOverlay: React.FC<{
  className?: string;
  opacity?: number;
}> = ({ className = '', opacity = 0.14 }) => (
  <svg
    viewBox="0 0 420 420"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    style={{ opacity }}
  >
    {/* Concentric optical iris & slit-lamp lens reticle rings */}
    <circle cx="210" cy="210" r="196" stroke="#93C5FD" strokeWidth="0.8" strokeDasharray="3 7" />
    <circle cx="210" cy="210" r="158" stroke="#60A5FA" strokeWidth="1" />
    <circle cx="210" cy="210" r="118" stroke="#93C5FD" strokeWidth="0.8" strokeOpacity="0.8" />
    <circle cx="210" cy="210" r="78" stroke="#BFDBFE" strokeWidth="1.2" strokeDasharray="2 5" />
    <circle cx="210" cy="210" r="42" stroke="#DBEAFE" strokeWidth="1" />
    {/* Subtle radial iris fibers / astigmatism axis ticks */}
    {Array.from({ length: 24 }).map((_, i) => {
      const deg = i * 15;
      const rad = (deg * Math.PI) / 180;
      const x1 = 210 + Math.cos(rad) * 82;
      const y1 = 210 + Math.sin(rad) * 82;
      const x2 = 210 + Math.cos(rad) * (i % 2 === 0 ? 156 : 124);
      const y2 = 210 + Math.sin(rad) * (i % 2 === 0 ? 156 : 124);
      return (
        <line
          key={deg}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="#93C5FD"
          strokeWidth={i % 6 === 0 ? '1.1' : '0.6'}
          strokeOpacity={i % 6 === 0 ? '0.9' : '0.45'}
        />
      );
    })}
    {/* Crosshair lens axis */}
    <line x1="20" y1="210" x2="72" y2="210" stroke="#BFDBFE" strokeWidth="0.9" />
    <line x1="348" y1="210" x2="400" y2="210" stroke="#BFDBFE" strokeWidth="0.9" />
    <line x1="210" y1="20" x2="210" y2="72" stroke="#BFDBFE" strokeWidth="0.9" />
    <line x1="210" y1="348" x2="210" y2="400" stroke="#BFDBFE" strokeWidth="0.9" />
  </svg>
);

export const Sparkline: React.FC<{
  data: number[];
  strokeColor: string;
  fillId: string;
}> = ({ data, strokeColor, fillId }) => {
  const width = 92;
  const height = 30;
  const pad = 3;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((v, i) => {
    const x = pad + (i / Math.max(data.length - 1, 1)) * (width - pad * 2);
    const y = height - pad - ((v - min) / range) * (height - pad * 2);
    return { x, y };
  });

  const linePath = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height} L ${points[0].x.toFixed(1)} ${height} Z`;
  const last = points[points.length - 1];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${fillId})`} />
      <path
        d={linePath}
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last.x} cy={last.y} r="2.75" fill={strokeColor} />
    </svg>
  );
};
