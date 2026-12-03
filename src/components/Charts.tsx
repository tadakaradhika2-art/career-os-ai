"use client";

import React, { useState } from "react";
import { DnaDimension, SimulationPoint } from "@/types/career";

export function ReadinessRing({
  value,
  size = 112,
  strokeWidth = 9,
  label = "Readiness",
  accent = "indigo",
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  accent?: "indigo" | "emerald" | "violet" | "amber";
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColors = {
    indigo: "stroke-indigo-400",
    emerald: "stroke-emerald-400",
    violet: "stroke-violet-400",
    amber: "stroke-amber-400",
  };

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          strokeWidth={strokeWidth}
          className="stroke-slate-800/90"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`${strokeColors[accent]} transition-all duration-700 ease-out`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xl font-bold tracking-tight text-white">
          {clamped}%
        </span>
        {label && (
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

export function DnaRadarChart({
  dimensions,
}: {
  dimensions: DnaDimension[];
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = 104;
  const count = dimensions.length || 6;

  const getPoint = (index: number, score: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = (Math.max(10, Math.min(100, score)) / 100) * maxRadius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const rings = [25, 50, 75, 100];
  const polygonPoints = dimensions
    .map((d, i) => {
      const p = getPoint(i, d.score);
      return `${p.x},${p.y}`;
    })
    .join(" ");

  return (
    <div className="flex w-full flex-col items-center">
      <svg
        viewBox="-28 -10 376 340"
        className="w-full max-w-[340px]"
        role="img"
        aria-label="Career DNA 6-axis radar chart"
      >
        <defs>
          <radialGradient id="dnaFill" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#818cf8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0.18" />
          </radialGradient>
        </defs>

        {rings.map((ring) => {
          const pts = dimensions
            .map((_, i) => {
              const p = getPoint(i, ring);
              return `${p.x},${p.y}`;
            })
            .join(" ");
          return (
            <polygon
              key={ring}
              points={pts}
              fill="none"
              stroke="rgba(148, 163, 184, 0.16)"
              strokeWidth={1}
            />
          );
        })}

        {dimensions.map((_, i) => {
          const outer = getPoint(i, 100);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="rgba(148, 163, 184, 0.18)"
              strokeWidth={1}
            />
          );
        })}

        <polygon
          points={polygonPoints}
          fill="url(#dnaFill)"
          stroke="#818cf8"
          strokeWidth={2.2}
          className="transition-all duration-500"
        />

        {dimensions.map((d, i) => {
          const p = getPoint(i, d.score);
          const labelPt = getPoint(i, 122);
          const isHovered = hoveredIdx === i;
          return (
            <g
              key={d.label}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <circle
                cx={p.x}
                cy={p.y}
                r={isHovered ? 6 : 4.2}
                fill={isHovered ? "#34d399" : "#a5b4fc"}
                stroke="#060913"
                strokeWidth={1.8}
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className={`text-[10px] font-medium ${
                  isHovered ? "fill-emerald-300" : "fill-slate-300"
                }`}
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>

      {hoveredIdx !== null && dimensions[hoveredIdx] ? (
        <div className="mt-2 w-full rounded-xl border border-indigo-500/30 bg-indigo-950/30 px-3 py-2 text-xs text-slate-200">
          <div className="flex items-center justify-between font-semibold text-indigo-300">
            <span>{dimensions[hoveredIdx].label}</span>
            <span>{dimensions[hoveredIdx].score}/100</span>
          </div>
          <p className="mt-0.5 text-slate-300">
            {dimensions[hoveredIdx].description}
          </p>
        </div>
      ) : (
        <p className="mt-2 text-center text-xs text-slate-400">
          Hover any axis node to inspect dimension insight
        </p>
      )}
    </div>
  );
}

export function TrajectoryChart({
  points,
  primaryLabel,
}: {
  points: SimulationPoint[];
  primaryLabel: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number>(
    Math.max(0, points.length - 1)
  );

  React.useEffect(() => {
    setActiveIndex(Math.max(0, points.length - 1));
  }, [points]);

  const width = 560;
  const height = 220;
  const padLeft = 38;
  const padRight = 24;
  const padTop = 18;
  const padBottom = 32;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minY = 30;
  const maxY = 100;

  const toX = (idx: number) =>
    points.length <= 1
      ? padLeft
      : padLeft + (idx / (points.length - 1)) * plotW;

  const toY = (val: number) => {
    const norm = (Math.max(minY, Math.min(maxY, val)) - minY) / (maxY - minY);
    return padTop + plotH - norm * plotH;
  };

  const baselinePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(p.baselineReadiness)}`)
    .join(" ");

  const acceleratedPath = points
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(p.acceleratedReadiness)}`
    )
    .join(" ");

  const areaPath =
    points.length > 0
      ? `${acceleratedPath} L ${toX(points.length - 1)} ${padTop + plotH} L ${toX(0)} ${padTop + plotH} Z`
      : "";

  const activePoint = points[activeIndex] ?? points[points.length - 1];

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-emerald-300">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            CareerOS Accelerated ({primaryLabel})
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
            Unassisted Baseline
          </span>
        </div>
        {activePoint && (
          <div className="rounded-lg border border-white/10 bg-slate-900/90 px-2.5 py-1 font-mono text-[11px] text-slate-200">
            {activePoint.label}:{" "}
            <span className="text-emerald-400">
              {activePoint.acceleratedReadiness}%
            </span>{" "}
            vs{" "}
            <span className="text-slate-400">
              {activePoint.baselineReadiness}%
            </span>
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label="Simulated career readiness trajectory chart"
      >
        <defs>
          <linearGradient id="accelArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[40, 60, 80, 100].map((tick) => {
          const y = toY(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="rgba(148, 163, 184, 0.12)"
                strokeDasharray="3 4"
              />
              <text
                x={padLeft - 8}
                y={y}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-slate-500 text-[10px] font-mono"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#accelArea)" />}

        <path
          d={baselinePath}
          fill="none"
          stroke="#64748b"
          strokeWidth={2}
          strokeDasharray="5 4"
        />

        <path
          d={acceleratedPath}
          fill="none"
          stroke="#34d399"
          strokeWidth={2.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((p, i) => {
          const x = toX(i);
          const yAcc = toY(p.acceleratedReadiness);
          const yBase = toY(p.baselineReadiness);
          const isActive = i === activeIndex;
          return (
            <g
              key={p.label}
              onMouseEnter={() => setActiveIndex(i)}
              className="cursor-pointer"
            >
              <line
                x1={x}
                y1={padTop}
                x2={x}
                y2={padTop + plotH}
                stroke={isActive ? "rgba(52, 211, 153, 0.25)" : "transparent"}
              />
              <circle
                cx={x}
                cy={yBase}
                r={isActive ? 4 : 2.5}
                fill="#64748b"
              />
              <circle
                cx={x}
                cy={yAcc}
                r={isActive ? 5.5 : 3.8}
                fill="#34d399"
                stroke="#060913"
                strokeWidth={1.8}
              />
              <text
                x={x}
                y={height - 10}
                textAnchor="middle"
                className={`text-[10px] ${
                  isActive ? "fill-emerald-300 font-semibold" : "fill-slate-400"
                }`}
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
