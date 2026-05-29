/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { defaultHourLabels } from "../mockData";

interface LineChartProps {
  title: string;
  labels: string[];
  series: {
    name: string;
    data: number[];
    color: string;
    lineType?: "solid" | "dashed";
  }[];
  yUnit: string;
  yMin?: number;
  yMax?: number;
  warningThreshold?: number;
  dangerThreshold?: number;
}

export function InteractiveLineChart({
  title,
  labels,
  series,
  yUnit,
  yMin = 0,
  yMax,
  warningThreshold,
  dangerThreshold,
}: LineChartProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [hiddenSeries, setHiddenSeries] = useState<Record<string, boolean>>({});

  // Calc adaptive bounds
  let maxVal = 0;
  series.forEach((s) => {
    if (hiddenSeries[s.name]) return;
    s.data.forEach((v) => {
      if (v > maxVal) maxVal = v;
    });
  });
  if (warningThreshold && warningThreshold > maxVal) maxVal = warningThreshold;
  if (dangerThreshold && dangerThreshold > maxVal) maxVal = dangerThreshold;
  
  const computedMaxY = yMax !== undefined ? yMax : Math.ceil(maxVal * 1.15) || 100;
  const computedMinY = yMin;

  const height = 180;
  const width = 600;
  const paddingLeft = 45;
  const paddingRight = 15;
  const paddingTop = 20;
  const paddingBottom = 25;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Convert values to coordinates
  const getX = (index: number) => {
    return paddingLeft + (index / (labels.length - 1)) * chartWidth;
  };

  const getY = (val: number) => {
    const ratio = (val - computedMinY) / (computedMaxY - computedMinY || 1);
    return paddingTop + chartHeight - ratio * chartHeight;
  };

  const handleToggle = (seriesName: string) => {
    setHiddenSeries(prev => ({
      ...prev,
      [seriesName]: !prev[seriesName]
    }));
  };

  return (
    <div className="bg-white rounded-xl p-4 border border-slate-100 flex flex-col h-full shadow-inner-xs">
      <div className="flex justify-between items-center mb-3">
        <h5 className="text-xs font-bold text-slate-700">{title}</h5>
        
        {/* Legends / Toggles */}
        <div className="flex flex-wrap gap-2.5 items-center">
          {series.map((s) => (
            <button
              key={s.name}
              onClick={() => handleToggle(s.name)}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
                hiddenSeries[s.name]
                  ? "bg-slate-50 text-slate-400 line-through"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600"
              }`}
            >
              <span
                className="w-2.5 h-1.5 rounded-xs"
                style={{
                  backgroundColor: hiddenSeries[s.name] ? "#cbd5e1" : s.color,
                  border: s.lineType === "dashed" ? "1px dashed #64748b" : "none"
                }}
              ></span>
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative flex-1 min-h-[160px]">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full"
          onMouseLeave={() => setHoverIndex(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const normalizedX = (mouseX / rect.width) * width;
            const relativeX = normalizedX - paddingLeft;
            const step = chartWidth / (labels.length - 1);
            let idx = Math.round(relativeX / step);
            if (idx < 0) idx = 0;
            if (idx >= labels.length) idx = labels.length - 1;
            setHoverIndex(idx);
          }}
        >
          {/* Y Axis Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const val = computedMinY + ratio * (computedMaxY - computedMinY);
            const y = paddingBottom + chartHeight - ratio * chartHeight;
            return (
              <g key={i} className="opacity-40">
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                  strokeDasharray="4 2"
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[9px] font-mono font-medium"
                >
                  {val.toFixed(0)}
                  {yUnit}
                </text>
              </g>
            );
          })}

          {/* Warning / Critical Threshold Lines */}
          {warningThreshold && warningThreshold <= computedMaxY && (
            <g className="opacity-60">
              <line
                x1={paddingLeft}
                y1={getY(warningThreshold)}
                x2={width - paddingRight}
                y2={getY(warningThreshold)}
                stroke="#f97316"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <text
                x={width - paddingRight - 10}
                y={getY(warningThreshold) - 4}
                className="fill-orange-500 font-semibold text-[8px] font-mono"
                textAnchor="end"
              >
                预警阈值 {warningThreshold}℃
              </text>
            </g>
          )}

          {dangerThreshold && dangerThreshold <= computedMaxY && (
            <g className="opacity-70">
              <line
                x1={paddingLeft}
                y1={getY(dangerThreshold)}
                x2={width - paddingRight}
                y2={getY(dangerThreshold)}
                stroke="#ef4444"
                strokeWidth="1.2"
                strokeDasharray="5 3"
              />
              <text
                x={width - paddingRight - 10}
                y={getY(dangerThreshold) - 4}
                className="fill-red-500 font-bold text-[8px] font-mono"
                textAnchor="end"
              >
                告警阈值 {dangerThreshold}℃
              </text>
            </g>
          )}

          {/* Dynamic Interactive Guide Pillar */}
          {hoverIndex !== null && (
            <g>
              <line
                x1={getX(hoverIndex)}
                y1={paddingTop}
                x2={getX(hoverIndex)}
                y2={height - paddingBottom}
                stroke="#6366f1"
                strokeWidth="1.5"
                opacity="0.3"
              />
            </g>
          )}

          {/* Plotting Line Paths */}
          {series.map((s) => {
            if (hiddenSeries[s.name]) return null;

            // Generate Path command
            const pathData = s.data
              .map((val, idx) => `${idx === 0 ? "M" : "L"} ${getX(idx)} ${getY(val)}`)
              .join(" ");

            return (
              <g key={s.name}>
                {/* Area under line */}
                <path
                  d={`${pathData} L ${getX(s.data.length - 1)} ${height - paddingBottom} L ${getX(0)} ${height - paddingBottom} Z`}
                  fill={s.color}
                  fillOpacity="0.05"
                />
                {/* Line Path */}
                <path
                  d={pathData}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={s.lineType === "dashed" ? "3 3" : "none"}
                />
                {/* Interactive Node Highlights */}
                {s.data.map((val, idx) => {
                  const isHovered = hoverIndex === idx;
                  return (
                    <circle
                      key={idx}
                      cx={getX(idx)}
                      cy={getY(val)}
                      r={isHovered ? 4.5 : 2.5}
                      fill={isHovered ? "#fff" : s.color}
                      stroke={s.color}
                      strokeWidth={isHovered ? 3 : 1.5}
                      className="transition-all duration-75"
                    />
                  );
                })}
              </g>
            );
          })}

          {/* X Axis Labels */}
          {labels.map((lbl, idx) => {
            const x = getX(idx);
            // Label sparseness to avoid overlaps
            if (labels.length > 8 && idx % 2 !== 0) return null;
            return (
              <text
                key={idx}
                x={x}
                y={height - 8}
                textAnchor="middle"
                className="fill-slate-400 text-[10px] font-mono font-medium"
              >
                {lbl}
              </text>
            );
          })}
        </svg>

        {/* Dynamic Interactive Overlay Tooltip Box */}
        {hoverIndex !== null && (
          <div
            className="absolute bg-slate-900/95 text-white p-2.5 rounded-lg border border-slate-700/50 shadow-xl pointer-events-none z-30 min-w-[120px] transition-all duration-100 ease-out"
            style={{
              left: `${(getX(hoverIndex) / width) * 100}%`,
              transform: `translateX(-50%)`,
              bottom: "45px",
            }}
          >
            <div className="text-[9px] text-slate-400 font-mono font-bold uppercase mb-1">
              时间点: {labels[hoverIndex]}
            </div>
            <div className="space-y-1">
              {series.map((s) => {
                if (hiddenSeries[s.name]) return null;
                return (
                  <div key={s.name} className="flex justify-between items-center text-[10px] gap-4">
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: s.color }}></span>
                      <span className="text-slate-300 font-medium">{s.name}:</span>
                    </span>
                    <span className="font-mono font-bold text-white">
                      {s.data[hoverIndex]?.toFixed(1)} {yUnit}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Power Harmonic Distortion Column Meter (For Power Quality Analysis)
interface HarmonicSpectrumProps {
  data: { order: number; value: number }[];
}

export function HarmonicSpectrumChart({ data }: HarmonicSpectrumProps) {
  const maxValue = Math.ceil(Math.max(...data.map(d => d.value)) * 1.2) || 5;

  return (
    <div className="bg-white rounded-xl p-4 border border-slate-100 flex flex-col h-full shadow-inner-xs">
      <div className="flex justify-between items-center mb-3">
        <h5 className="text-xs font-bold text-slate-700">并网电能质量 - 奇次谐波畸变谱率</h5>
        <span className="text-[10px] font-mono font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
          国标限度: ≤ 4.0% (正常)
        </span>
      </div>

      <div className="flex-1 flex items-end gap-3 pt-6 pb-2 px-2">
        {data.map((bar) => {
          const fillRatio = (bar.value / maxValue) * 100;
          return (
            <div key={bar.order} className="flex-1 flex flex-col items-center group cursor-pointer">
              {/* Value Label shown on hover */}
              <span className="text-[9px] font-mono font-bold text-indigo-500 mb-1 opacity-80 group-hover:opacity-100 transition-opacity">
                {bar.value.toFixed(1)}%
              </span>
              
              {/* The bar block */}
              <div className="w-full bg-slate-100/70 h-28 rounded-md overflow-hidden relative flex flex-col justify-end">
                <div
                  className="w-full rounded-md bg-gradient-to-t from-sky-400 to-indigo-500 transition-all duration-500 group-hover:from-sky-500 group-hover:to-indigo-600"
                  style={{ height: `${fillRatio}%` }}
                ></div>
              </div>

              {/* Order Label */}
              <span className="text-[10px] font-mono font-bold text-slate-600 mt-2 bg-slate-50 px-1 py-0.2 rounded">
                第 {bar.order} 次
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
