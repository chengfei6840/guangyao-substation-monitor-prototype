/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Thermometer,
  Activity,
  FileSpreadsheet,
  Download,
  Calendar,
  Building2,
  ChevronDown,
  Info,
  CheckCircle2,
  TrendingUp,
  SlidersHorizontal,
  RefreshCw,
  Search
} from "lucide-react";

// Mock Time points from 00:00 to 22:30 in 30-minute intervals
const TIMES_30MIN = [
  "00:00", "01:00", "02:00", "03:00", "04:00", "05:00", "06:00", "07:00", "08:00", "09:00",
  "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00",
  "20:00", "21:00", "22:00", "23:00"
];

// Generates high-fidelity mock data points
const GENERATE_TEMP_DATA = (cable: string) => {
  // Static seed values slightly varying by cable to make the simulation realistic
  const seed = cable === "进线1" ? 28.0 : cable === "进线2" ? 26.5 : 31.0;
  return TIMES_30MIN.map((time, idx) => {
    // Generate slight rise during high load hours (11:00 - 16:50)
    const hourNum = parseInt(time.split(":")[0]);
    const loadFactor = (hourNum >= 10 && hourNum <= 17) ? Math.sin((hourNum - 10) * Math.PI / 8) * 1.8 : -0.5 * Math.sin(idx * 0.4);
    const noiseA = Math.sin(idx * 0.5) * 0.3;
    const noiseB = Math.cos(idx * 0.6) * 0.25;
    const noiseC = Math.sin(idx * 0.8) * 0.4;

    return {
      time,
      phaseA: Number((seed + loadFactor + noiseA).toFixed(1)),
      phaseB: Number((seed + loadFactor + noiseB - 0.2).toFixed(1)),
      phaseC: Number((seed + loadFactor + noiseC + 0.3).toFixed(1)),
    };
  });
};

const GENERATE_UNBALANCE_DATA = () => {
  return TIMES_30MIN.map((time, idx) => {
    const hourNum = parseInt(time.split(":")[0]);
    // Simulate current spikes at load times
    const isLoadSpike = (hourNum >= 9 && hourNum <= 11) || (hourNum >= 14 && hourNum <= 18);
    const currentA = Number((isLoadSpike ? (35.0 + Math.sin(idx) * 8) : (10.0 + Math.cos(idx) * 3)).toFixed(1));
    const currentB = Number((isLoadSpike ? (32.0 + Math.cos(idx) * 7) : (9.5 + Math.sin(idx) * 2)).toFixed(1));
    const currentC = Number((isLoadSpike ? (37.0 + Math.sin(idx * 1.2) * 6) : (10.5 + Math.cos(idx * 1.5) * 3)).toFixed(1));

    // Calculate simulated current imbalance rate (from 5% to 15%)
    const maxCurrent = Math.max(currentA, currentB, currentC);
    const minCurrent = Math.min(currentA, currentB, currentC);
    const avgCurrent = (currentA + currentB + currentC) / 3 || 1;
    let currentImbalance = Number(((maxCurrent - minCurrent) / avgCurrent * 20 + 2).toFixed(2));
    if (idx === 3 || idx === 10) currentImbalance = Number((currentImbalance * 3).toFixed(2)); // add high peak

    // Voltage is relatively stable but has tiny unbalances
    const voltageA = Number((220.0 + Math.sin(idx) * 1.5).toFixed(1));
    const voltageB = Number((219.5 + Math.cos(idx) * 1.2).toFixed(1));
    const voltageC = Number((221.2 + Math.sin(idx * 1.5) * 1.8).toFixed(1));
    const maxVoltage = Math.max(voltageA, voltageB, voltageC);
    const minVoltage = Math.min(voltageA, voltageB, voltageC);
    const avgVoltage = (voltageA + voltageB + voltageC) / 3 || 1;
    const voltageImbalance = Number(((maxVoltage - minVoltage) / avgVoltage * 10).toFixed(2));

    // Power Factor between 0.85 and 0.99
    const pfNoise = 0.95 - Math.abs(Math.sin(idx * 0.5)) * 0.08 + (isLoadSpike ? 0.03 : -0.05);
    const powerFactor = Number(Math.max(0.7, Math.min(0.99, pfNoise)).toFixed(3));

    return {
      time,
      currentA,
      currentB,
      currentC,
      voltageA,
      voltageB,
      voltageC,
      currentImbalance,
      voltageImbalance,
      powerFactor
    };
  });
};

interface HistoryCurvesPageProps {
  activeSubTab: "temp" | "unbalance";
  setActiveSubTab: (tab: "temp" | "unbalance") => void;
}

export default function HistoryCurvesPage({ activeSubTab, setActiveSubTab }: HistoryCurvesPageProps) {

  // Filter States: Temp Curve
  const [tempStation, setTempStation] = useState("宁波市海曙区鄞江镇东兴村股份经济合作社");
  const [tempDate, setTempDate] = useState("2026-05-28");
  const [tempCable, setTempCable] = useState<"进线1" | "进线2" | "出线">("进线1");

  // Filter States: Three Phase Unbalance
  const [unbalanceStation, setUnbalanceStation] = useState("宁波市海曙区鄞江镇东兴村股份经济合作社");
  const [unbalanceDate, setUnbalanceDate] = useState("2026-05-28");

  // Toggle visible series on temperature chart
  const [showPhaseA, setShowPhaseA] = useState(true);
  const [showPhaseB, setShowPhaseB] = useState(true);
  const [showPhaseC, setShowPhaseC] = useState(true);
  const [showThreshold, setShowThreshold] = useState(true);

  // Active hover states for charts
  const [tempHoverIdx, setTempHoverIdx] = useState<number | null>(null);
  const [unbalanceHoverIdx, setUnbalanceHoverIdx] = useState<number | null>(null);

  // Loaded data computed states
  const [tempDataList, setTempDataList] = useState(GENERATE_TEMP_DATA("进线1"));
  const [unbalanceDataList, setUnbalanceDataList] = useState(GENERATE_UNBALANCE_DATA());

  const [isQuerying, setIsQuerying] = useState(false);

  // Query triggers
  const handleTempQuery = () => {
    setIsQuerying(true);
    setTimeout(() => {
      setTempDataList(GENERATE_TEMP_DATA(tempCable));
      setIsQuerying(false);
    }, 400);
  };

  const handleUnbalanceQuery = () => {
    setIsQuerying(true);
    setTimeout(() => {
      setUnbalanceDataList(GENERATE_UNBALANCE_DATA());
      setIsQuerying(false);
    }, 400);
  };

  // Preset resetting
  const handleTempReset = () => {
    setTempStation("宁波市海曙区鄞江镇东兴村股份经济合作社");
    setTempDate("2026-05-28");
    setTempCable("进线1");
    setTempDataList(GENERATE_TEMP_DATA("进线1"));
  };

  const handleUnbalanceReset = () => {
    setUnbalanceStation("宁波市海曙区鄞江镇东兴村股份经济合作社");
    setUnbalanceDate("2026-05-28");
    setUnbalanceDataList(GENERATE_UNBALANCE_DATA());
  };

  // Demo excel exporter
  const handleExportExcel = (sheetName: string) => {
    alert(`📥 正在为您导出明细Excel数据表...\n名称: [${sheetName}_${tempDate}.xlsx]\n导出状态: 写入客户端本地成功。`);
  };

  return (
    <div id="history-curves-root" className="space-y-5">
      
      {/* 1. TOP DUAL HEADER NAVIGATION (Tabs with closing buttons, matching screenshot style) */}
      <div className="bg-slate-100 border-b border-slate-200 px-6 pt-2 flex items-end justify-between shrink-0 select-none z-10 -mx-6 -mt-6 mb-4">
        <div className="flex items-center gap-1">
          {/* Tab 1: 并网柜温度曲线 */}
          <div
            onClick={() => setActiveSubTab("temp")}
            className={`flex items-center gap-2 px-4 h-9 border-t border-x rounded-t-lg text-xs font-black cursor-pointer transition-all ${
              activeSubTab === "temp"
                ? "bg-white border-slate-250 text-[#1460e6] shadow-3xs relative z-10"
                : "bg-slate-50/60 border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            }`}
          >
            <Thermometer className="w-3.5 h-3.5 text-[#1460e6]" />
            <span>并网柜温度曲线</span>
            <span className="text-[10px] text-slate-300 hover:text-rose-500 ml-1 font-mono">×</span>
          </div>

          {/* Tab 2: 三相不平衡曲线 */}
          <div
            onClick={() => setActiveSubTab("unbalance")}
            className={`flex items-center gap-2 px-4 h-9 border-t border-x rounded-t-lg text-xs font-black cursor-pointer transition-all ${
              activeSubTab === "unbalance"
                ? "bg-white border-slate-250 text-[#1460e6] shadow-3xs relative z-10"
                : "bg-slate-50/60 border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-[#1460e6]" />
            <span>三相不平衡曲线</span>
            <span className="text-[10px] text-slate-300 hover:text-rose-500 ml-1 font-mono">×</span>
          </div>
        </div>

        {/* Dynamic breadcrumb identifier */}
        <div className="pb-1.5 text-[10px] text-slate-400 font-bold flex items-center gap-1 font-sans">
          <span>光曜配电运维</span>
          <span>&gt;</span>
          <span>历史曲线</span>
          <span>&gt;</span>
          <span className="text-slate-700 font-extrabold">
            {activeSubTab === "temp" ? "并网柜温度曲线" : "三相不平衡曲线"}
          </span>
        </div>
      </div>

      {/* RENDER TAB A: 并网柜温度曲线 */}
      {activeSubTab === "temp" && (
        <div className="space-y-5">
          
          {/* 1. FILTER AREA (Styled exactly like screenshot 1) */}
          <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-3xs">
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700">
              
              {/* Station Selection dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-bold shrink-0">电站选择:</span>
                <select
                  value={tempStation}
                  onChange={(e) => setTempStation(e.target.value)}
                  className="bg-white border border-slate-300 rounded px-2 py-1.5 min-w-[280px] focus:outline-none focus:border-[#1460e6] text-slate-800 font-extrabold font-sans"
                >
                  <option value="宁波市海曙区鄞江镇东兴村股份经济合作社">
                    宁波市海曙区鄞江镇东兴村股份经济合作社
                  </option>
                  <option value="港龙仓储智慧电站">港龙仓储智慧电站</option>
                  <option value="明营金属屋顶分布式电站">明营金属屋顶分布式电站</option>
                </select>
              </div>

              {/* Date selection query */}
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-bold shrink-0">查询日期:</span>
                <div className="relative flex items-center">
                  <input
                    type="date"
                    value={tempDate}
                    onChange={(e) => setTempDate(e.target.value)}
                    className="bg-white border border-slate-300 rounded pl-7 pr-2 py-1.5 focus:outline-none focus:border-[#1460e6] font-mono text-slate-800"
                  />
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
                </div>
              </div>

              {/* Line/Cable Filter dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-bold shrink-0">线缆筛选:</span>
                <select
                  value={tempCable}
                  onChange={(e: any) => setTempCable(e.target.value)}
                  className="bg-white border border-slate-300 rounded px-3 py-1.5 focus:outline-none focus:border-[#1460e6] text-slate-800 font-bold min-w-[100px]"
                >
                  <option value="进线1">进线1</option>
                  <option value="进线2">进线2</option>
                  <option value="出线">出线</option>
                </select>
              </div>

              {/* Action query triggers */}
              <div className="ml-auto flex items-center gap-2">
                <button
                  onClick={handleTempQuery}
                  disabled={isQuerying}
                  className="bg-[#1460e6] hover:bg-[#0c4fc4] text-white px-5 py-1.5 rounded text-xs font-black transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
                >
                  <Search className="w-3 h-3" />
                  <span>{isQuerying ? "查询中..." : "查询"}</span>
                </button>
                <button
                  onClick={handleTempReset}
                  className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 px-5 py-1.5 rounded text-xs font-bold transition-colors active:scale-95"
                >
                  重置
                </button>
              </div>

            </div>
          </div>

          {/* 2. TEMPERATURE CHART AREA (High-Fidelity rendering & interactive nodes matching screenshot) */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-3xs p-5 relative">
            
            {/* Header section with toggle and settings */}
            <div className="flex items-center justify-between mb-4.5 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-4 bg-[#1460e6] rounded-sm"></span>
                <h4 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                  <span>并网柜线缆温升趋势图</span>
                  <span className="text-slate-400 font-mono text-[11px] font-medium">∧</span>
                </h4>
              </div>

              {/* Legends and active visibility switches corresponding to screenshot */}
              <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold">
                
                {/* Phase A legend checkbox */}
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-600 select-none">
                  <input
                    type="checkbox"
                    checked={showPhaseA}
                    onChange={(e) => setShowPhaseA(e.target.checked)}
                    className="w-3 h-3 rounded text-amber-500 focus:ring-amber-500"
                  />
                  <span className="w-3 h-0.5 bg-amber-500 roundedInline shrink-0"></span>
                  <span className={showPhaseA ? "text-slate-800" : "text-slate-400 line-through"}>
                    A相温度
                  </span>
                </label>

                {/* Phase B legend checkbox */}
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-600 select-none">
                  <input
                    type="checkbox"
                    checked={showPhaseB}
                    onChange={(e) => setShowPhaseB(e.target.checked)}
                    className="w-3 h-3 rounded text-emerald-500 focus:ring-emerald-500"
                  />
                  <span className="w-3 h-0.5 bg-emerald-500 roundedInline shrink-0"></span>
                  <span className={showPhaseB ? "text-slate-800" : "text-slate-400 line-through"}>
                    B相温度
                  </span>
                </label>

                {/* Phase C legend checkbox */}
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-600 select-none">
                  <input
                    type="checkbox"
                    checked={showPhaseC}
                    onChange={(e) => setShowPhaseC(e.target.checked)}
                    className="w-3 h-3 rounded text-rose-500 focus:ring-rose-505"
                  />
                  <span className="w-3 h-0.5 bg-rose-500 roundedInline shrink-0"></span>
                  <span className={showPhaseC ? "text-slate-800" : "text-slate-400 line-through"}>
                    C相温度
                  </span>
                </label>

                {/* Threshold line switch (as in screenshot) */}
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-600 select-none">
                  <input
                    type="checkbox"
                    checked={showThreshold}
                    onChange={(e) => setShowThreshold(e.target.checked)}
                    className="w-3 h-3 rounded text-red-600 focus:ring-red-650"
                  />
                  <span className="w-3 h-0 border-t border-dashed border-red-500 shrink-0"></span>
                  <span className="text-red-500 font-extrabold">
                    告警阈值: 80°C
                  </span>
                </label>

              </div>
            </div>

            {/* SVG Temp Chart rendering with precise math matching 0 to 90 degrees */}
            <div className="relative select-none h-64">
              
              <svg
                viewBox="0 0 1000 240"
                className="w-full h-full"
                onMouseLeave={() => setTempHoverIdx(null)}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const xCoord = e.clientX - rect.left;
                  const percent = xCoord / rect.width;
                  // Map to the index of standard labels
                  const totalPoints = tempDataList.length;
                  let idx = Math.round(percent * (totalPoints - 1));
                  if (idx < 0) idx = 0;
                  if (idx >= totalPoints) idx = totalPoints - 1;
                  setTempHoverIdx(idx);
                }}
              >
                {/* Constants for positioning */}
                {/* Width: 1000, Height: 240 */}
                {/* Left padding for values: 60 */}
                {/* Right padding: 20 */}
                {/* Top padding: 30 */}
                {/* Bottom padding: 30 */}
                {/* Available chart height: 180, width: 920 */}

                {/* 1. Y Axis Grid dashed lines (90, 80, 60, 40, 20, 0) */}
                {[90, 80, 60, 40, 20, 0].map((deg) => {
                  const y = 30 + (1 - deg / 90) * 180;
                  return (
                    <g key={deg} className="opacity-70">
                      <line
                        x1="60"
                        y1={y}
                        x2="980"
                        y2={y}
                        stroke="#e2e8f0"
                        strokeWidth="1"
                        strokeDasharray="4 2"
                      />
                      <text
                        x="48"
                        y={y + 3.5}
                        textAnchor="end"
                        className="fill-slate-400 text-[10px] font-mono font-bold"
                      >
                        {deg}℃
                      </text>
                    </g>
                  );
                })}

                {/* 2. RED DAShed Threshold Line at 80 degrees (Matches mockup 100%!) */}
                {showThreshold && (
                  <g className="transition-all">
                    {/*getY for 80 degrees: 30 + (1 - 80/90)*180 = 50 */}
                    <line
                      x1="60"
                      y1="50"
                      x2="980"
                      y2="50"
                      stroke="#ef4444"
                      strokeWidth="1.5"
                      strokeDasharray="6 3"
                    />
                    <text
                      x="970"
                      y="44"
                      textAnchor="end"
                      className="fill-red-500 font-extrabold text-[9px] font-sans"
                    >
                      ⚠ 物理限温告警阈值: 80.0℃
                    </text>
                  </g>
                )}

                {/* 3. Guide bar indicator for active hover */}
                {tempHoverIdx !== null && (
                  <line
                    x1={60 + (tempHoverIdx / (tempDataList.length - 1)) * 920}
                    y1="30"
                    x2={60 + (tempHoverIdx / (tempDataList.length - 1)) * 920}
                    y2="210"
                    stroke="#1460e6"
                    strokeWidth="1.5"
                    strokeDasharray="3 1"
                    className="opacity-40"
                  />
                )}

                {/* 4. Phase lines */}
                {/* Phase C A B Math map helper */}
                {(() => {
                  const total = tempDataList.length - 1;
                  const getX = (i: number) => 60 + (i / total) * 920;
                  const getY = (val: number) => 30 + (1 - val / 90) * 180;

                  return (
                    <>
                      {/* Line C (Rose/Red) */}
                      {showPhaseC && (
                        <path
                          d={tempDataList.map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.phaseC)}`).join(" ")}
                          fill="none"
                          stroke="#f43f5e"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="transition-all"
                        />
                      )}

                      {/* Line B (Green) */}
                      {showPhaseB && (
                        <path
                          d={tempDataList.map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.phaseB)}`).join(" ")}
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="transition-all"
                        />
                      )}

                      {/* Line A (Amber/Yellow) */}
                      {showPhaseA && (
                        <path
                          d={tempDataList.map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.phaseA)}`).join(" ")}
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="transition-all"
                        />
                      )}

                      {/* Little nodes highlighted on hovered indices */}
                      {tempHoverIdx !== null && (
                        <g>
                          const cur = tempDataList[tempHoverIdx];
                          {showPhaseA && (
                            <circle
                              cx={getX(tempHoverIdx)}
                              cy={getY(tempDataList[tempHoverIdx].phaseA)}
                              r="5"
                              fill="#fff"
                              stroke="#f59e0b"
                              strokeWidth="2.5"
                            />
                          )}
                          {showPhaseB && (
                            <circle
                              cx={getX(tempHoverIdx)}
                              cy={getY(tempDataList[tempHoverIdx].phaseB)}
                              r="5"
                              fill="#fff"
                              stroke="#10b981"
                              strokeWidth="2.5"
                            />
                          )}
                          {showPhaseC && (
                            <circle
                              cx={getX(tempHoverIdx)}
                              cy={getY(tempDataList[tempHoverIdx].phaseC)}
                              r="5"
                              fill="#fff"
                              stroke="#f43f5e"
                              strokeWidth="2.5"
                            />
                          )}
                        </g>
                      )}
                    </>
                  );
                })()}

                {/* 5. X Axis labels matching 00:00 to 22:00 */}
                {tempDataList.map((item, idx) => {
                  const total = tempDataList.length - 1;
                  const x = 60 + (idx / total) * 920;
                  // Display dynamic intervals to prevent cramming: show every 2 hours
                  if (idx % 2 !== 0) return null;
                  return (
                    <g key={idx}>
                      <line x1={x} y1="210" x2={x} y2="214" stroke="#cbd5e1" strokeWidth="1" />
                      <text
                        x={x}
                        y="228"
                        textAnchor="middle"
                        className="fill-slate-400 text-[10px] font-mono font-bold"
                      >
                        {item.time}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Exact tooltip replica matching the screenshot overlay layout! */}
              {tempHoverIdx !== null ? (
                <div
                  className="absolute bg-white border border-slate-205 border-slate-200 p-3.5 rounded-lg shadow-xl text-[11px] font-semibold text-slate-700 min-w-[145px]"
                  style={{
                    left: `${Math.max(10, Math.min(85, (tempHoverIdx / (tempDataList.length - 1)) * 105 - 8))}%`,
                    top: "30px"
                  }}
                >
                  <p className="font-black text-slate-800 border-b border-slate-100 pb-1.5 mb-2 font-mono">
                    {tempDataList[tempHoverIdx].time}
                  </p>
                  <div className="space-y-1.5">
                    {showPhaseA && (
                      <div className="flex justify-between items-center gap-4">
                        <span className="flex items-center gap-1.5 font-bold">
                          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                          A相温度:
                        </span>
                        <span className="font-mono text-amber-600 font-extrabold">
                          {tempDataList[tempHoverIdx].phaseA}℃
                        </span>
                      </div>
                    )}

                    {showPhaseB && (
                      <div className="flex justify-between items-center gap-4">
                        <span className="flex items-center gap-1.5 font-bold">
                          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                          B相温度:
                        </span>
                        <span className="font-mono text-emerald-600 font-extrabold">
                          {tempDataList[tempHoverIdx].phaseB}℃
                        </span>
                      </div>
                    )}

                    {showPhaseC && (
                      <div className="flex justify-between items-center gap-4">
                        <span className="flex items-center gap-1.5 font-bold">
                          <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                          C相温度:
                        </span>
                        <span className="font-mono text-rose-600 font-extrabold">
                          {tempDataList[tempHoverIdx].phaseC}℃
                        </span>
                      </div>
                    )}

                    {showThreshold && (
                      <div className="flex justify-between items-center gap-4 border-t border-slate-100 pt-1.5 mt-1.5 text-[10px]">
                        <span className="flex items-center gap-1.5 text-red-500 font-black">
                          <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span>
                          告警阈值:
                        </span>
                        <span className="font-mono text-red-500 font-black">
                          80.0℃
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="absolute right-4 bottom-14 bg-slate-50/80 border border-slate-200 px-3 py-1.5 rounded text-[10px] text-slate-400 font-bold pointer-events-none">
                  💡 鼠标在图表上划过，可展示对应物理时间的高清三相对齐数据 tooltip
                </div>
              )}

            </div>

          </div>

          {/* 3. TEMPERATURE DETAIL TABLE (Exactly as featured in Mockup) */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-3xs overflow-hidden">
            
            {/* Table top toolbar selector */}
            <div className="p-4.5 bg-slate-50/30 border-b border-slate-150 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-3.5 bg-[#1460e6] rounded-sm"></span>
                <span className="text-xs font-black text-slate-800">数据明细报表 ∧</span>
              </div>

              {/* Excel Exporter with file icon */}
              <button
                onClick={() => handleExportExcel(`并网柜温度曲线-${tempCable}`)}
                className="px-3.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded flex items-center gap-1.5 hover:shadow-xs transition-all active:scale-95"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>导出 Excel</span>
              </button>
            </div>

            {/* Matrix Core Display */}
            <div className="max-h-[400px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-150 text-slate-500 font-bold font-sans">
                    <th className="p-3 pl-8">时间点</th>
                    <th className="p-3 text-center">A相温度(°C)</th>
                    <th className="p-3 text-center">B相温度(°C)</th>
                    <th className="p-3 text-center">C相温度(°C)</th>
                    <th className="p-3 text-center w-40">状态核算</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold text-slate-705 text-slate-700">
                  {tempDataList.map((item, idx) => {
                    const isAnyHot = item.phaseA > 40 || item.phaseB > 40 || item.phaseC > 40;
                    return (
                      <tr key={idx} className="hover:bg-slate-50/30 transition-colors">
                        <td className="p-3 pl-8 font-mono font-bold text-slate-555 text-slate-500">
                          {item.time}
                        </td>
                        <td className="p-3 text-center font-mono font-black text-slate-800">
                          {item.phaseA}
                        </td>
                        <td className="p-3 text-center font-mono font-black text-slate-800">
                          {item.phaseB}
                        </td>
                        <td className="p-3 text-center font-mono font-black text-slate-800">
                          {item.phaseC}
                        </td>
                        <td className="p-3 text-center">
                          {isAnyHot ? (
                            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-bold border border-amber-200">
                              负荷加温
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-100">
                              常温稳定
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}


      {/* RENDER TAB B: 三相不平衡曲线 (Contains 3 side-by-side charts card deck & 10 column unbalance data table) */}
      {activeSubTab === "unbalance" && (
        <div className="space-y-5 animate-fade-in">

          {/* 1. FILTER AREA STYLED TO MATCH MOCKUP IMAGE 2 */}
          <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-3xs">
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-705 text-slate-705">
              
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-bold shrink-0">电站选择:</span>
                <select
                  value={unbalanceStation}
                  onChange={(e) => setUnbalanceStation(e.target.value)}
                  className="bg-white border border-slate-300 rounded px-2 py-1.5 min-w-[280px] focus:outline-none focus:border-[#1460e6] text-slate-800 font-extrabold"
                >
                  <option value="宁波市海曙区鄞江镇东兴村股份经济合作社">
                    宁波市海曙区鄞江镇东兴村股份经济合作社
                  </option>
                  <option value="港龙仓储有限公司">港龙仓储有限公司</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-bold shrink-0">查询日期:</span>
                <div className="relative flex items-center">
                  <input
                    type="date"
                    value={unbalanceDate}
                    onChange={(e) => setUnbalanceDate(e.target.value)}
                    className="bg-white border border-slate-300 rounded pl-7 pr-2 py-1.5 focus:outline-none focus:border-[#1460e6] font-mono text-slate-800"
                  />
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
                </div>
              </div>

              {/* Layout query triggers */}
              <div className="ml-auto flex items-center gap-2">
                <button
                  onClick={handleUnbalanceQuery}
                  disabled={isQuerying}
                  className="bg-[#1460e6] hover:bg-[#0c4fc4] text-white px-5.5 py-1.5 rounded text-xs font-black transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>查询</span>
                </button>
              </div>

            </div>
          </div>

          {/* 2. THREE TREND GRAPHS CARD ROW (电流不平衡趋势图, 电压不平衡趋势图, 功率因数趋势图) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4.5">
            
            {/* Chart 1: 电流不平衡趋势图 */}
            <div className="bg-white rounded-lg border border-slate-200 p-4.5 shadow-3xs flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-1 h-3.5 bg-[#1460e6] rounded-sm"></span>
                  <span className="font-extrabold text-[#111] text-xs">电流不平衡趋势图</span>
                </div>
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  <span className="text-slate-500 font-bold">阈值: 80%</span>
                </div>
              </div>

              {/* Vector Core */}
              <div className="h-44 relative">
                <svg className="w-full h-full" viewBox="0 0 300 130">
                  {/* Grid lines */}
                  {[200, 150, 100, 50, 0].map((rate) => {
                    const y = 10 + (1 - rate / 200) * 100;
                    return (
                      <g key={rate} className="opacity-40">
                        <line x1="30" y1={y} x2="295" y2={y} stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="3 3" />
                        <text x="24" y={y + 3} textAnchor="end" className="fill-slate-400 text-[8px] font-mono">{rate}%</text>
                      </g>
                    );
                  })}

                  {/* Red Dashed Threshold line at 80% */}
                  {/* y for 80%: 10 + (1 - 80/200)*100 = 10 + 0.6*100 = 70 */}
                  <line x1="30" y1="70" x2="295" y2="70" stroke="#f43f5e" strokeWidth="1" strokeDasharray="3 2" />
                  
                  {/* Plot path of current unbalances */}
                  {(() => {
                    const step = 265 / (unbalanceDataList.length - 1);
                    const pathD = unbalanceDataList.map((d, i) => {
                      const x = 30 + i * step;
                      const y = 10 + (1 - d.currentImbalance / 200) * 100;
                      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
                    }).join(" ");
                    return (
                      <path d={pathD} fill="none" stroke="#f43f5e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    );
                  })()}

                  {/* Intersect point indicator on hover */}
                  {unbalanceHoverIdx !== null && (
                    <circle
                      cx={30 + unbalanceHoverIdx * (265 / (unbalanceDataList.length - 1))}
                      cy={10 + (1 - unbalanceDataList[unbalanceHoverIdx].currentImbalance / 200) * 100}
                      r="4"
                      fill="#fff"
                      stroke="#f43f5e"
                      strokeWidth="2"
                    />
                  )}

                  {/* Simple bottom labels */}
                  <text x="35" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">00:00</text>
                  <text x="96" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">06:00</text>
                  <text x="157" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">12:00</text>
                  <text x="218" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">18:00</text>
                  <text x="280" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">22:30</text>
                </svg>
              </div>
            </div>

            {/* Chart 2: 电压不平衡趋势图 */}
            <div className="bg-white rounded-lg border border-slate-200 p-4.5 shadow-3xs flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-1 h-3.5 bg-[#1460e6] rounded-sm"></span>
                  <span className="font-extrabold text-[#111] text-xs">电压不平衡趋势图</span>
                </div>
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="w-2 h-2 rounded-full bg-red-400"></span>
                  <span className="text-slate-500 font-bold">阈值: 10%</span>
                </div>
              </div>

              {/* Vector Core */}
              <div className="h-44 relative">
                <svg className="w-full h-full" viewBox="0 0 300 130">
                  {/* Grid lines */}
                  {[15, 10, 5, 0].map((rate) => {
                    const y = 10 + (1 - rate / 15) * 100;
                    return (
                      <g key={rate} className="opacity-40">
                        <line x1="30" y1={y} x2="295" y2={y} stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="3 3" />
                        <text x="24" y={y + 3} textAnchor="end" className="fill-slate-400 text-[8px] font-mono">{rate}%</text>
                      </g>
                    );
                  })}

                  {/* Red Dashed Threshold line at 10% */}
                  {/* y for 10%: 10 + (1 - 10/15)*100 = 10 + 0.333*100 = 43.3 */}
                  <line x1="30" y1="43.3" x2="295" y2="43.3" stroke="#f43f5e" strokeWidth="1" strokeDasharray="3 2" />

                  {/* Plot path of voltage unbalances */}
                  {(() => {
                    const step = 265 / (unbalanceDataList.length - 1);
                    const pathD = unbalanceDataList.map((d, i) => {
                      const x = 30 + i * step;
                      const y = 10 + (1 - d.voltageImbalance / 15) * 100;
                      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
                    }).join(" ");
                    return (
                      <path d={pathD} fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    );
                  })()}

                  {/* Intersect point indicator on hover */}
                  {unbalanceHoverIdx !== null && (
                    <circle
                      cx={30 + unbalanceHoverIdx * (265 / (unbalanceDataList.length - 1))}
                      cy={10 + (1 - unbalanceDataList[unbalanceHoverIdx].voltageImbalance / 15) * 100}
                      r="4"
                      fill="#fff"
                      stroke="#f59e0b"
                      strokeWidth="2"
                    />
                  )}

                  <text x="35" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">00:00</text>
                  <text x="96" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">06:00</text>
                  <text x="157" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">12:00</text>
                  <text x="218" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">18:00</text>
                  <text x="280" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">22:30</text>
                </svg>
              </div>
            </div>

            {/* Chart 3: 功率因数趋势图 */}
            <div className="bg-white rounded-lg border border-slate-200 p-4.5 shadow-3xs flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-1 h-3.5 bg-[#1460e6] rounded-sm"></span>
                  <span className="font-extrabold text-[#111] text-xs">功率因数趋势图</span>
                </div>
                <div className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-black">
                  标称 &gt; 0.90
                </div>
              </div>

              {/* Vector Core */}
              <div className="h-44 relative">
                <svg className="w-full h-full" viewBox="0 0 300 130">
                  {/* Grid lines */}
                  {[1.0, 0.75, 0.5, 0.25, 0].map((pf) => {
                    const y = 10 + (1 - pf) * 100;
                    return (
                      <g key={pf} className="opacity-40">
                        <line x1="35" y1={y} x2="295" y2={y} stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="3 3" />
                        <text x="28" y={y + 3} textAnchor="end" className="fill-slate-400 text-[8px] font-mono">{pf}</text>
                      </g>
                    );
                  })}

                  {/* Plot path of power factor */}
                  {(() => {
                    const step = 260 / (unbalanceDataList.length - 1);
                    const pathD = unbalanceDataList.map((d, i) => {
                      const x = 35 + i * step;
                      const y = 10 + (1 - d.powerFactor) * 100;
                      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
                    }).join(" ");
                    return (
                      <path d={pathD} fill="none" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    );
                  })()}

                  {/* Intersect point indicator on hover */}
                  {unbalanceHoverIdx !== null && (
                    <circle
                      cx={35 + unbalanceHoverIdx * (260 / (unbalanceDataList.length - 1))}
                      cy={10 + (1 - unbalanceDataList[unbalanceHoverIdx].powerFactor) * 100}
                      r="4"
                      fill="#fff"
                      stroke="#6366f1"
                      strokeWidth="2"
                    />
                  )}

                  <text x="40" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">00:00</text>
                  <text x="96" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">06:00</text>
                  <text x="157" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">12:00</text>
                  <text x="218" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">18:00</text>
                  <text x="280" y="125" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">22:30</text>
                </svg>
              </div>
            </div>

          </div>

          {/* Interactive unified hover info bar */}
          <div className="bg-[#1460e6]/5 border border-[#1460e6]/20 p-3.5 rounded-lg flex items-center justify-between text-xs font-bold text-[#1460e6]">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1460e6] animate-ping"></span>
              <span>并网电能质量实时联通检测:</span>
            </div>

            {/* Dynamic hover node display */}
            <div className="flex items-center gap-6 font-mono text-[11px] text-slate-800">
              <span className="text-slate-400">滑动或点击趋势图：</span>
              <div className="flex gap-4">
                <span>时间: <strong className="text-slate-900">{unbalanceHoverIdx !== null ? unbalanceDataList[unbalanceHoverIdx].time : "22:00"}</strong></span>
                <span>电流不平衡率: <strong className="text-rose-600">{unbalanceHoverIdx !== null ? unbalanceDataList[unbalanceHoverIdx].currentImbalance : "10.20"}%</strong></span>
                <span>电压不平衡率: <strong className="text-amber-600">{unbalanceHoverIdx !== null ? unbalanceDataList[unbalanceHoverIdx].voltageImbalance : "0.41"}%</strong></span>
                <span>功率因数: <strong className="text-indigo-600">{unbalanceHoverIdx !== null ? unbalanceDataList[unbalanceHoverIdx].powerFactor : "0.938"}</strong></span>
              </div>
            </div>

            <div className="flex gap-1">
              {[0, 4, 8, 12, 16, 20].map((tIdx) => (
                <button
                  key={tIdx}
                  onClick={() => setUnbalanceHoverIdx(tIdx)}
                  className={`px-2 py-0.5 text-[10px] rounded border font-mono ${
                    unbalanceHoverIdx === tIdx
                      ? "bg-[#1460e6] text-white border-transparent"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  {unbalanceDataList[tIdx].time}
                </button>
              ))}
            </div>
          </div>

          {/* 3. MULTI COLUMN UNBALANCE DATA TABLE */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-3xs overflow-hidden">
            
            <div className="p-4.5 bg-slate-50/20 border-b border-slate-150 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-3.5 bg-[#1460e6] rounded-sm"></span>
                <span className="text-xs font-black text-slate-800">三相不平衡数据明细 ∧</span>
              </div>

              {/* Excel exporter with file action */}
              <button
                onClick={() => handleExportExcel("三相电能不平衡数据报表")}
                className="px-3.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded flex items-center gap-1.5 hover:shadow-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>导出 Excel</span>
              </button>
            </div>

            {/* Big table database container */}
            <div className="overflow-x-auto max-h-[350px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs min-w-[1000px]">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-150 text-slate-500 font-extrabold font-sans">
                    <th className="p-3 pl-6">时间点</th>
                    <th className="p-3 text-center">A相电流</th>
                    <th className="p-3 text-center">B相电流</th>
                    <th className="p-3 text-center">C相电流</th>
                    <th className="p-3 text-center">A相电压</th>
                    <th className="p-3 text-center">B相电压</th>
                    <th className="p-3 text-center">C相电压</th>
                    <th className="p-3 text-center bg-rose-50/30 text-rose-650 text-rose-700">电流不平衡率</th>
                    <th className="p-3 text-center bg-amber-50/30 text-amber-700">电压不平衡率</th>
                    <th className="p-3 text-center font-black text-indigo-700">功率因数</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-120 divide-slate-100 font-bold text-slate-700">
                  {unbalanceDataList.slice(0, 15).map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3 pl-6 font-mono font-bold text-slate-400">
                        {row.time}
                      </td>
                      <td className="p-3 text-center font-mono font-black text-slate-800">
                        {row.currentA} A
                      </td>
                      <td className="p-3 text-center font-mono font-black text-slate-800">
                        {row.currentB} A
                      </td>
                      <td className="p-3 text-center font-mono font-black text-slate-800">
                        {row.currentC} A
                      </td>
                      <td className="p-3 text-center font-mono text-slate-600">
                        {row.voltageA} V
                      </td>
                      <td className="p-3 text-center font-mono text-slate-600">
                        {row.voltageB} V
                      </td>
                      <td className="p-3 text-center font-mono text-slate-600">
                        {row.voltageC} V
                      </td>
                      <td className="p-3 text-center font-mono font-black text-rose-600 bg-rose-50/10">
                        {row.currentImbalance}%
                      </td>
                      <td className="p-3 text-center font-mono font-black text-amber-600 bg-amber-50/10">
                        {row.voltageImbalance}%
                      </td>
                      <td className="p-3 text-center font-mono font-black text-[#1460e6]">
                        {row.powerFactor}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3.5 bg-slate-50 text-[10px] text-slate-400 font-bold font-sans flex justify-between items-center border-t border-slate-100">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Info className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>由于变电并网现场存在电能容性补偿与不平衡，电流不平衡限值不得大于 80% ；电压不平衡控制点限值不得大于 10%。</span>
              </span>
              <span>数据条数共 #{unbalanceDataList.length} 条</span>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
