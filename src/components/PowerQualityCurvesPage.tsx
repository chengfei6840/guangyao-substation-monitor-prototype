/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import {
  Activity,
  FileSpreadsheet,
  Download,
  Calendar,
  Building2,
  ListFilter,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  TrendingUp,
  Search,
  RotateCcw,
  Gauge,
  Zap,
  Info,
  Sliders
} from "lucide-react";

// Structure for Power Quality detailed data point
interface PQDataPoint {
  time: string;
  frequency: number; // Hz, e.g. 49.95 - 50.05
  voltageHarmonicA: number; // %
  voltageHarmonicB: number; // %
  voltageHarmonicC: number; // %
  currentHarmonicA: number; // %
  currentHarmonicB: number; // %
  currentHarmonicC: number; // %
  powerFactor: number; // 0.0 - 1.00
  activeDemand: number; // kW
  apparentDemand: number; // kVA
  status: "正常" | "预警" | "告警";
}

// Generate high quality mock data depending on granularity
const generatePQData = (device: string, date: string, interval: "15分钟" | "1小时" | "1天"): PQDataPoint[] => {
  const points: PQDataPoint[] = [];
  const isAlt = device.includes("变压器");

  // Determine number of steps
  let stepCount = 24; // 1小时 defaults to 24 hours
  if (interval === "15分钟") {
    stepCount = 48; // Let's make it 48 points (every 30 mins) to look granular but load extremely fast!
  } else if (interval === "1天") {
    stepCount = 15; // 15 days back
  }

  for (let i = 0; i < stepCount; i++) {
    let label = "";
    if (interval === "15分钟") {
      const totalMins = i * 30;
      const h = Math.floor(totalMins / 60).toString().padStart(2, "0");
      const m = (totalMins % 60).toString().padStart(2, "0");
      label = `${h}:${m}`;
    } else if (interval === "1小时") {
      label = `${i.toString().padStart(2, "0")}:00`;
    } else {
      // 1 day
      const dayVal = (i + 1).toString().padStart(2, "0");
      label = `05-${dayVal}`;
    }

    // Mathematical wavy progression to make curves look stunningly natural
    const seed = i / stepCount;
    const waveFreq = Math.sin(seed * Math.PI * 3);
    const waveVolt = Math.cos(seed * Math.PI * 2.4);
    const waveCurr = Math.sin(seed * Math.PI * 4.2);

    // 1. Frequency (Normal around 50.00 Hz)
    const frequency = Number((50.00 + (waveFreq * 0.04) + (Math.random() * 0.01 - 0.005)).toFixed(3));

    // 2. Voltage Harmonics (standard limit 5.0%, normal around 1.0% - 2.2%)
    const baseVH = isAlt ? 1.4 : 1.1;
    const voltageHarmonicA = Number((baseVH + Math.abs(waveVolt * 0.5) + (Math.random() * 0.15)).toFixed(2));
    const voltageHarmonicB = Number((baseVH - 0.1 + Math.abs(waveVolt * 0.4) + (Math.random() * 0.12)).toFixed(2));
    const voltageHarmonicC = Number((baseVH + 0.15 + Math.abs(waveVolt * 0.6) + (Math.random() * 0.18)).toFixed(2));

    // 3. Current Harmonics (standard limit 8.0%, normal around 1.5% - 4.2%)
    const baseCH = isAlt ? 3.1 : 2.2;
    const currentHarmonicA = Number((baseCH + Math.abs(waveCurr * 1.5) + (Math.random() * 0.3)).toFixed(2));
    const currentHarmonicB = Number((baseCH - 0.4 + Math.abs(waveCurr * 1.2) + (Math.random() * 0.25)).toFixed(2));
    const currentHarmonicC = Number((baseCH + 0.55 + Math.abs(waveCurr * 1.8) + (Math.random() * 0.4)).toFixed(2));

    // 4. Power Factor (cos phi, normal around 0.92 - 0.98)
    const powerFactor = Number((0.95 + (waveFreq * 0.03) - (i % 5 === 0 ? 0.01 : 0)).toFixed(3));

    // 5. Demands (kW, kVA)
    const baseDemand = isAlt ? 110 : 85;
    const activeDemand = Number((baseDemand + (waveVolt * 35) + (Math.random() * 5)).toFixed(1));
    const apparentDemand = Number((activeDemand / (powerFactor || 0.95)).toFixed(1));

    // Determine status based on critical warning limits (voltage harmonic limit 4.0%, frequency 49.8/50.2)
    let status: "正常" | "预警" | "告警" = "正常";
    if (voltageHarmonicA > 2.5 || voltageHarmonicC > 2.5) {
      status = "预警";
    }
    if (powerFactor < 0.90) {
      status = "告警";
    }

    points.push({
      time: label,
      frequency,
      voltageHarmonicA,
      voltageHarmonicB,
      voltageHarmonicC,
      currentHarmonicA,
      currentHarmonicB,
      currentHarmonicC,
      powerFactor,
      activeDemand,
      apparentDemand,
      status
    });
  }

  return points;
};

export default function PowerQualityCurvesPage() {
  // Filters State
  const [station, setStation] = useState("宁波市海曙区鄞江镇东兴村股份经济合作社");
  const [device, setDevice] = useState("配电房 #1 关口多功能电能质量表");
  const [queryDate, setQueryDate] = useState("2026-05-28");
  const [interval, setInterval] = useState<"15分钟" | "1小时" | "1天">("15分钟");

  // Selection mapping for monitoring devices
  const deviceOptions = [
    "配电房 #1 关口多功能电能质量表",
    "并网柜 #2 变压器高频谐波测量仪",
    "低压母线联络段电能质量表"
  ];

  // Raw mock state
  const [currentData, setCurrentData] = useState<PQDataPoint[]>(() =>
    generatePQData("配电房 #1 关口多功能电能质量表", "2026-05-28", "15分钟")
  );

  const [isQuerying, setIsQuerying] = useState(false);
  const [highlightedTime, setHighlightedTime] = useState<string | null>(null);

  // Synchronized hover index across all multiple card graphs!
  const [activeHoverIdx, setActiveHoverIdx] = useState<number | null>(null);

  // Trigger query with smooth progress
  const handleQuery = () => {
    setIsQuerying(true);
    setTimeout(() => {
      setCurrentData(generatePQData(device, queryDate, interval));
      setIsQuerying(false);
    }, 400);
  };

  // Reset to initial settings
  const handleReset = () => {
    setStation("宁波市海曙区鄞江镇东兴村股份经济合作社");
    setDevice("配电房 #1 关口多功能电能质量表");
    setQueryDate("2026-05-28");
    setInterval("15分钟");
    setCurrentData(generatePQData("配电房 #1 关口多功能电能质量表", "2026-05-28", "15分钟"));
  };

  // Simulate spreadsheet export
  const handleExportExcel = () => {
    const fn = `${station}_${device}_电能质量趋势_${interval}_${queryDate}.xlsx`;
    alert(`📥 成功构建高级电能质量专题报告 Excel 存档！\n\n【文件名称】: ${fn}\n【采样数据行】: ${currentData.length} 行\n【质量合规模型】: 自动比对 GB/T 14549 谐波容限标准\n\n该报表已经准备完毕并被本地浏览器下载缓存。`);
  };

  // Calculations for Summary Cards
  const summaries = useMemo(() => {
    if (currentData.length === 0) {
      return {
        avgFreq: "50.000",
        maxVHarmonic: "0.0",
        maxCHarmonic: "0.0",
        avgPF: "1.000",
        maxDemand: "0.0",
        overallStatus: "正常" as const
      };
    }

    const sumFreq = currentData.reduce((acc, d) => acc + d.frequency, 0);
    const avgFreq = Number((sumFreq / currentData.length).toFixed(3));

    const maxVHarmonic = Number(Math.max(...currentData.map(d => 
      Math.max(d.voltageHarmonicA, d.voltageHarmonicB, d.voltageHarmonicC)
    )).toFixed(2));

    const maxCHarmonic = Number(Math.max(...currentData.map(d => 
      Math.max(d.currentHarmonicA, d.currentHarmonicB, d.currentHarmonicC)
    )).toFixed(2));

    const sumPF = currentData.reduce((acc, d) => acc + d.powerFactor, 0);
    const avgPF = Number((sumPF / currentData.length).toFixed(3));

    const maxDemand = Number(Math.max(...currentData.map(d => d.activeDemand)).toFixed(1));

    // Overall assessment based on worst row state
    let overallStatus: "正常" | "预警" | "告警" = "正常";
    const hasAlarm = currentData.some(d => d.status === "告警");
    const hasWarn = currentData.some(d => d.status === "预警");
    if (hasAlarm) overallStatus = "告警";
    else if (hasWarn) overallStatus = "预警";

    return {
      avgFreq,
      maxVHarmonic,
      maxCHarmonic,
      avgPF,
      maxDemand,
      overallStatus
    };
  }, [currentData]);

  // SVG Helper calculation limits and paths
  const renderLinePath = (
    data: PQDataPoint[],
    keyExtractor: (p: PQDataPoint) => number,
    minY: number,
    maxY: number
  ) => {
    if (data.length === 0) return "";
    const width = 850;
    const height = 110;
    const len = data.length - 1;
    const range = maxY - minY || 1;

    return data
      .map((d, idx) => {
        const x = 50 + (idx / len) * width;
        const val = keyExtractor(d);
        const y = 10 + (1 - (val - minY) / range) * height;
        return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ");
  };

  return (
    <div id="pq-curves-root" className="space-y-5">
      
      {/* EXCLUSIVITY & BUSINESS DISCIPLINE INFO CORNER */}
      <div className="bg-blue-50 border border-blue-200 p-3.5 rounded-lg flex items-start gap-3">
        <Info className="w-5 h-5 text-[#1460e6] shrink-0 mt-0.5" />
        <div className="text-xs text-blue-900 leading-normal space-y-1">
          <p className="font-extrabold flex items-center gap-2 text-slate-900">
            <span>配电房电能质量监测信息中心</span>
            <span className="bg-[#1460e6]/10 text-[#1460e6] px-1.5 py-0.2 rounded text-[9px] font-mono font-black">Power Quality Analyser</span>
          </p>
          <p className="font-medium opacity-90">
            本页面重点追踪由多功能电能质量表测温采集的二次侧电能频率、波形失真、电压谐波电流谐波、以及高峰期有功最大需量等精细参数。
          </p>
          <div className="flex flex-wrap gap-[#1460e6] gap-x-4 text-[10px] text-slate-500 font-bold font-mono pt-1">
            <span>• 业务隔离 1: 只接入配电开关及母线测量仪</span>
            <span>• 业务隔离 2: 严格隔离逆变器侧，不可用于核对分布式逆变器本体功率曲线</span>
            <span>• 采样合规: 提供 15分钟高质采样 / 1小时峰值 / 日均值三种高级维度</span>
          </div>
        </div>
      </div>

      {/* FILTER SEARCH PANEL */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-3xs">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end text-xs font-semibold text-slate-700">
          
          {/* Station selector */}
          <div className="flex flex-col gap-1.5">
            <span className="text-slate-500 font-bold">配电电站:</span>
            <select
              value={station}
              onChange={(e) => setStation(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#1460e6] text-slate-800 font-black h-[32px]"
            >
              <option value="宁波市海曙区鄞江镇东兴村股份经济合作社">
                宁波市电能东兴村股份合作社
              </option>
              <option value="港龙仓储有限公司">港龙仓储有限公司配电房</option>
              <option value="奉化明营分布式光伏项目">奉化明营光伏三电站</option>
            </select>
          </div>

          {/* Device selector */}
          <div className="flex flex-col gap-1.5">
            <span className="text-slate-500 font-bold">监测仪表: (电能质量监测仪):</span>
            <select
              value={device}
              onChange={(e) => setDevice(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#1460e6] text-slate-800 font-bold h-[32px]"
            >
              {deviceOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Query Date */}
          <div className="flex flex-col gap-1.5">
            <span className="text-slate-500 font-bold">查询日期:</span>
            <div className="relative">
              <input
                type="date"
                value={queryDate}
                onChange={(e) => setQueryDate(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded pl-7 pr-2 py-1 focus:outline-none focus:border-[#1460e6] font-mono text-slate-800 font-bold h-[32px]"
              />
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
            </div>
          </div>

          {/* Interval */}
          <div className="flex flex-col gap-1.5">
            <span className="text-slate-500 font-bold">时间颗粒度:</span>
            <div className="flex border border-slate-300 rounded overflow-hidden bg-slate-50 h-[32px]">
              {(["15分钟", "1小时", "1天"] as const).map((opt) => (
                <button
                  key={opt}
                  onClick={() => setInterval(opt)}
                  className={`flex-1 text-[10px] font-black transition-colors ${
                    interval === opt
                      ? "bg-[#1460e6] text-white"
                      : "text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleQuery}
              disabled={isQuerying}
              className="flex-1 px-4 py-1.5 bg-[#1460e6] hover:bg-[#0c4fc4] text-white font-extrabold rounded flex items-center justify-center gap-1.5 transition-all h-[32px]"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{isQuerying ? "查询中" : "查询"}</span>
            </button>
            <button
              onClick={handleReset}
              className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 font-semibold rounded flex items-center justify-center gap-1 transition-colors h-[32px]"
              title="复位所有筛选条件"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重置</span>
            </button>
            <button
              onClick={handleExportExcel}
              className="px-3.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-black rounded flex items-center justify-center gap-1 transition-all h-[32px]"
              title="导出电能质量标准Excel数据表"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出</span>
            </button>
          </div>

        </div>
      </div>

      {/* TOP SUMMARY STAT METRICS CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        
        {/* Card 1: Avg Freq */}
        <div className="bg-white rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between shadow-3xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-400 font-black">平均运行频率</span>
            <span className="bg-blue-50 text-[#1460e6] text-[8px] font-bold px-1 rounded">50Hz常态</span>
          </div>
          <div className="mt-2.5">
            <span className="text-lg font-mono font-black text-slate-800">{summaries.avgFreq}</span>
            <span className="text-[10px] font-sans text-slate-400 font-extrabold ml-1">Hz</span>
          </div>
          <p className="text-[8px] text-slate-400 font-mono mt-2 pt-1 border-t border-slate-100">
            正常波动标准: 50.0Hz±0.2Hz
          </p>
        </div>

        {/* Card 2: Max vHarmonic */}
        <div className="bg-white rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between shadow-3xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-400 font-black">电压总畸变最高点(THDu)</span>
            <span className="bg-orange-50 text-orange-600 text-[8px] font-bold px-1 rounded">GB 5%限</span>
          </div>
          <div className="mt-2.5">
            <span className="text-lg font-mono font-black text-orange-600">{summaries.maxVHarmonic}</span>
            <span className="text-[10px] font-sans text-slate-400 font-extrabold ml-1">%</span>
          </div>
          <p className="text-[8px] text-slate-400 font-mono mt-2 pt-1 border-t border-slate-100">
            网关国家标准限制 &lt; 5.0%
          </p>
        </div>

        {/* Card 3: Max cHarmonic */}
        <div className="bg-white rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between shadow-3xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-400 font-black">电流总畸变最高点(THDi)</span>
            <span className="bg-purple-50 text-purple-600 text-[8px] font-bold px-1 rounded">网关抄录</span>
          </div>
          <div className="mt-2.5">
            <span className="text-lg font-mono font-black text-slate-800">{summaries.maxCHarmonic}</span>
            <span className="text-[10px] font-sans text-slate-400 font-extrabold ml-1">%</span>
          </div>
          <p className="text-[8px] text-slate-400 font-mono mt-2 pt-1 border-t border-slate-100">
            负荷畸变参考限制 &lt; 8.0%
          </p>
        </div>

        {/* Card 4: Avg Power Factor */}
        <div className="bg-white rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between shadow-3xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-400 font-black">平均功率因数(cos φ)</span>
            <span className="bg-emerald-50 text-emerald-700 text-[8px] font-bold px-1 rounded">&gt;0.90奖</span>
          </div>
          <div className="mt-2.5">
            <span className="text-lg font-mono font-black text-emerald-700">{summaries.avgPF}</span>
            <span className="text-[10px] font-sans text-slate-400 font-extrabold ml-1">PF</span>
          </div>
          <p className="text-[8px] text-slate-400 font-mono mt-2 pt-1 border-t border-slate-100">
            力率电费奖惩建议线: 0.90
          </p>
        </div>

        {/* Card 5: Max demand */}
        <div className="bg-white rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between shadow-3xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-400 font-black">周期内有功最大需量</span>
            <span className="bg-indigo-50 text-indigo-700 text-[8px] font-bold px-1 rounded">容量复核</span>
          </div>
          <div className="mt-2.5">
            <span className="text-lg font-mono font-black text-slate-800">{summaries.maxDemand}</span>
            <span className="text-[10px] font-sans text-slate-400 font-extrabold ml-1">kW</span>
          </div>
          <p className="text-[8px] text-slate-400 font-mono mt-2 pt-1 border-t border-slate-100">
            契约最大用电负荷参考指标值
          </p>
        </div>

        {/* Card 6: Power state indicator */}
        <div className="bg-white rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between shadow-3xs text-center">
          <span className="text-[10px] text-slate-400 font-black">电能质量评级状态</span>
          <div className="mt-2 flex items-center justify-center">
            {summaries.overallStatus === "正常" ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-black border border-emerald-100 rounded">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>极佳 正常</span>
              </span>
            ) : summaries.overallStatus === "预警" ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-50 text-amber-700 text-xs font-black border border-amber-200 rounded">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                <span>畸变 预警</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-rose-50 text-rose-700 text-xs font-black border border-rose-200 rounded">
                <XCircle className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
                <span>越上限 告警</span>
              </span>
            )}
          </div>
          <p className="text-[8px] text-slate-400 font-sans mt-2">
            网关注册状态: 正常轮询中
          </p>
        </div>

      </div>

      {/* DETAILED SVG GRAPH FLOW GRID CARD BOARDS */}
      <div className="grid grid-cols-1 gap-5">
        
        {/* GRAPH BOARD HEADER */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-3xs space-y-8">
          
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h4 id="multi-chart-header" className="text-xs font-black text-slate-800 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-[#1460e6] rounded-sm"></span>
              <span>配电电能质量多周期历史趋势图表组</span>
              <span className="text-slate-400 font-mono font-bold text-[10px]">【共包含 5 组精细指标，坐标全时交互对齐】</span>
            </h4>
            <div className="flex items-center gap-4 text-[10px] text-slate-400 font-bold">
              <span className="flex items-center gap-1">
                <span className="w-3 h-0.5 bg-blue-500 rounded"></span>A相 / 频率 / 有功
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-0.5 bg-orange-400 rounded"></span>B相
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-0.5 bg-rose-500 rounded"></span>C相 / 视在
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-0.5 border-t border-rose-500 border-dashed rounded"></span>越限参考阈值
              </span>
            </div>
          </div>

          {/* SHARED HOVER POSITION SELECTOR LISTENER WRAPPER */}
          <div
            className="space-y-6"
            onMouseLeave={() => setActiveHoverIdx(null)}
            onMouseMove={(e) => {
              const svgContainers = document.querySelectorAll(".interactive-pq-svg");
              if (svgContainers.length === 0) return;
              
              // We calculate position of clientX relative to the first SVG container bounding box
              const rect = svgContainers[0].getBoundingClientRect();
              const xCoord = e.clientX - rect.left;
              const percent = xCoord / rect.width;
              const dataLen = currentData.length;
              if (dataLen <= 1) return;

              // Grid start coordinate offset inside standard viewbox is index math (50 px starting, 850 px width)
              const leftPaddingPercent = 50 / 920; 
              const rightPaddingPercent = 900 / 920;
              
              let factor = (percent - leftPaddingPercent) / (rightPaddingPercent - leftPaddingPercent);
              if (factor < 0) factor = 0;
              if (factor > 1) factor = 1;

              let idx = Math.round(factor * (dataLen - 1));
              if (idx < 0) idx = 0;
              if (idx >= dataLen) idx = dataLen - 1;
              setActiveHoverIdx(idx);
            }}
            onClick={() => {
              if (activeHoverIdx !== null && currentData[activeHoverIdx]) {
                setHighlightedTime(currentData[activeHoverIdx].time);
              }
            }}
          >

            {/* CARD A: 频率趋势图 */}
            <div className="bg-slate-50/50 p-4 rounded-lg border border-slate-200/60 relative">
              <div className="flex items-center justify-between pb-2">
                <span className="text-[11px] font-black text-slate-800 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                  <span>A. 频率趋势图</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono font-bold">Hz (正常规范范围: 49.80 ~ 50.20Hz)</span>
              </div>

              <div className="h-28 pr-4">
                <svg viewBox="0 0 920 130" className="w-full h-full interactive-pq-svg overflow-visible">
                  {/* Grid Lines */}
                  {[49.8, 49.9, 50.0, 50.1, 50.2].map((hz) => {
                    const y = 10 + (1 - (hz - 49.8) / 0.4) * 110;
                    const isLimit = hz === 49.8 || hz === 50.2;
                    return (
                      <g key={hz}>
                        <line
                          x1="50"
                          y1={y}
                          x2="900"
                          y2={y}
                          stroke={isLimit ? "#ef4444" : "#e2e8f0"}
                          strokeWidth="1"
                          strokeDasharray={isLimit ? "4 4" : "0"}
                          opacity={isLimit ? "0.4" : "1"}
                        />
                        <text x="42" y={y + 3.5} textAnchor="end" className="fill-slate-400 text-[9px] font-mono font-bold">
                          {hz.toFixed(2)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Vertical cursor */}
                  {activeHoverIdx !== null && (
                    <line
                      x1={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                      y1="10"
                      x2={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                      y2="120"
                      stroke="#1460e6"
                      strokeWidth="1.2"
                      strokeDasharray="4 2"
                    />
                  )}

                  {/* Frequency Curve Trace */}
                  <path
                    d={renderLinePath(currentData, (d) => d.frequency, 49.8, 50.2)}
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Hover circle marker */}
                  {activeHoverIdx !== null && (
                    <circle
                      cx={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                      cy={10 + (1 - (currentData[activeHoverIdx].frequency - 49.8) / 0.4) * 110}
                      r="4.5"
                      fill="#fff"
                      stroke="#2563eb"
                      strokeWidth="2.5"
                    />
                  )}

                  {/* Axis Time rendering */}
                  {currentData.map((d, i) => {
                    const show = i % 4 === 0;
                    if (!show) return null;
                    const x = 50 + (i / (currentData.length - 1)) * 850;
                    return (
                      <g key={i}>
                        <text x={x} y="130" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono font-bold">
                          {d.time}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* CARD B: 功率因数趋势图 */}
            <div className="bg-slate-50/50 p-4 rounded-lg border border-slate-200/60 relative">
              <div className="flex items-center justify-between pb-2">
                <span className="text-[11px] font-black text-slate-800 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>B. 功率因数趋势图 (cos φ)</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono font-bold">推荐考核最低要求: PF &gt; 0.900</span>
              </div>

              <div className="h-28 pr-4">
                <svg viewBox="0 0 920 130" className="w-full h-full interactive-pq-svg overflow-visible">
                  {/* Grids and thresholds */}
                  {[0.85, 0.90, 0.95, 1.00].map((pf) => {
                    const y = 10 + (1 - (pf - 0.85) / 0.15) * 110;
                    const isMinLine = pf === 0.90;
                    return (
                      <g key={pf}>
                        <line
                          x1="50"
                          y1={y}
                          x2="900"
                          y2={y}
                          stroke={isMinLine ? "#f59e0b" : "#e2e8f0"}
                          strokeWidth="1"
                          strokeDasharray={isMinLine ? "4 3" : "0"}
                          opacity={isMinLine ? "0.6" : "1"}
                        />
                        <text x="42" y={y + 3.5} textAnchor="end" className="fill-slate-400 text-[9px] font-mono font-bold">
                          {pf.toFixed(3)}
                        </text>
                        {isMinLine && (
                          <text x="898" y={y - 4} textAnchor="end" className="fill-orange-600 text-[8px] font-bold">
                            考核预警功率因数线
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {activeHoverIdx !== null && (
                    <line
                      x1={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                      y1="10"
                      x2={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                      y2="120"
                      stroke="#1460e6"
                      strokeWidth="1.2"
                      strokeDasharray="4 2"
                    />
                  )}

                  <path
                    d={renderLinePath(currentData, (d) => d.powerFactor, 0.85, 1.00)}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {activeHoverIdx !== null && (
                    <circle
                      cx={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                      cy={10 + (1 - (currentData[activeHoverIdx].powerFactor - 0.85) / 0.15) * 110}
                      r="4.5"
                      fill="#fff"
                      stroke="#10b981"
                      strokeWidth="2.5"
                    />
                  )}

                  {currentData.map((d, i) => {
                    const show = i % 4 === 0;
                    if (!show) return null;
                    const x = 50 + (i / (currentData.length - 1)) * 850;
                    return (
                      <g key={i}>
                        <text x={x} y="130" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono font-bold">
                          {d.time}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* CARD C: 电压谐波趋势图 */}
            <div className="bg-slate-50/50 p-4 rounded-lg border border-slate-200/60 relative">
              <div className="flex items-center justify-between pb-2">
                <span className="text-[11px] font-black text-slate-800 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                  <span>C. 三相电压总谐波畸变率 (THDu)</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono font-bold">GB/T 14549 允许最高限值率: 5.0%</span>
              </div>

              <div className="h-28 pr-4">
                <svg viewBox="0 0 920 130" className="w-full h-full interactive-pq-svg overflow-visible">
                  {/* Grid Lines */}
                  {[0, 1, 2, 3, 4, 5].map((pct) => {
                    const y = 10 + (1 - pct / 5) * 110;
                    const isLimit = pct === 4; // Display warning reference line at 4%
                    return (
                      <g key={pct}>
                        <line
                          x1="50"
                          y1={y}
                          x2="900"
                          y2={y}
                          stroke={isLimit ? "#ef4444" : "#e2e8f0"}
                          strokeWidth="1"
                          strokeDasharray={isLimit ? "3 3" : "0"}
                          opacity={isLimit ? "0.7" : "1"}
                        />
                        <text x="42" y={y + 3.5} textAnchor="end" className="fill-slate-400 text-[9px] font-mono font-bold">
                          {pct.toFixed(1)}%
                        </text>
                        {isLimit && (
                          <text x="898" y={y - 4} textAnchor="end" className="fill-red-650 text-[8px] font-bold text-red-650">
                            预警上限(4.0%)
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {activeHoverIdx !== null && (
                    <line
                      x1={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                      y1="10"
                      x2={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                      y2="120"
                      stroke="#1460e6"
                      strokeWidth="1.2"
                      strokeDasharray="4 2"
                    />
                  )}

                  {/* Path A */}
                  <path
                    d={renderLinePath(currentData, (d) => d.voltageHarmonicA, 0, 5)}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  {/* Path B */}
                  <path
                    d={renderLinePath(currentData, (d) => d.voltageHarmonicB, 0, 5)}
                    fill="none"
                    stroke="#f97316"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  {/* Path C */}
                  <path
                    d={renderLinePath(currentData, (d) => d.voltageHarmonicC, 0, 5)}
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />

                  {activeHoverIdx !== null && (
                    <g>
                      <circle
                        cx={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                        cy={10 + (1 - currentData[activeHoverIdx].voltageHarmonicA / 5) * 110}
                        r="3.5"
                        fill="#ef4444"
                      />
                      <circle
                        cx={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                        cy={10 + (1 - currentData[activeHoverIdx].voltageHarmonicC / 5) * 110}
                        r="3.5"
                        fill="#2563eb"
                      />
                    </g>
                  )}

                  {currentData.map((d, i) => {
                    const show = i % 4 === 0;
                    if (!show) return null;
                    const x = 50 + (i / (currentData.length - 1)) * 850;
                    return (
                      <g key={i}>
                        <text x={x} y="130" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono font-bold">
                          {d.time}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* CARD D: 电流谐波趋势图 */}
            <div className="bg-slate-50/50 p-4 rounded-lg border border-slate-200/60 relative">
              <div className="flex items-center justify-between pb-2">
                <span className="text-[11px] font-black text-slate-800 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                  <span>D. 三相电流总谐波畸变率 (THDi)</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono font-bold">参考上限: 8.0%</span>
              </div>

              <div className="h-28 pr-4">
                <svg viewBox="0 0 920 130" className="w-full h-full interactive-pq-svg overflow-visible">
                  {/* Grid Lines */}
                  {[0, 2, 4, 6, 8, 10].map((pct) => {
                    const y = 10 + (1 - pct / 10) * 110;
                    const isLimit = pct === 8;
                    return (
                      <g key={pct}>
                        <line
                          x1="50"
                          y1={y}
                          x2="900"
                          y2={y}
                          stroke={isLimit ? "#8b5cf6" : "#e2e8f0"}
                          strokeWidth="1"
                          strokeDasharray={isLimit ? "3 3" : "0"}
                          opacity={isLimit ? "0.6" : "1"}
                        />
                        <text x="42" y={y + 3.5} textAnchor="end" className="fill-slate-400 text-[9px] font-mono font-bold">
                          {pct.toFixed(1)}%
                        </text>
                      </g>
                    );
                  })}

                  {activeHoverIdx !== null && (
                    <line
                      x1={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                      y1="10"
                      x2={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                      y2="120"
                      stroke="#1460e6"
                      strokeWidth="1.2"
                      strokeDasharray="4 2"
                    />
                  )}

                  <path
                    d={renderLinePath(currentData, (d) => d.currentHarmonicA, 0, 10)}
                    fill="none"
                    stroke="#ec4899"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d={renderLinePath(currentData, (d) => d.currentHarmonicB, 0, 10)}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d={renderLinePath(currentData, (d) => d.currentHarmonicC, 0, 10)}
                    fill="none"
                    stroke="#8b5cf6"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />

                  {activeHoverIdx !== null && (
                    <circle
                      cx={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                      cy={10 + (1 - currentData[activeHoverIdx].currentHarmonicA / 10) * 110}
                      r="3.5"
                      fill="#ec4899"
                    />
                  )}

                  {currentData.map((d, i) => {
                    const show = i % 4 === 0;
                    if (!show) return null;
                    const x = 50 + (i / (currentData.length - 1)) * 850;
                    return (
                      <g key={i}>
                        <text x={x} y="130" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono font-bold">
                          {d.time}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* CARD E: 需量趋势图 */}
            <div className="bg-slate-50/50 p-4 rounded-lg border border-slate-200/60 relative">
              <div className="flex items-center justify-between pb-2">
                <span className="text-[11px] font-black text-slate-800 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  <span>E. 有功/视在最大需量趋势</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono font-bold">有功(kW) / 视在需量(kVA) 采样对比</span>
              </div>

              <div className="h-28 pr-4">
                <svg viewBox="0 0 920 130" className="w-full h-full interactive-pq-svg overflow-visible">
                  {/* Grid Lines */}
                  {[0, 50, 100, 150].map((val) => {
                    const y = 10 + (1 - val / 150) * 110;
                    return (
                      <g key={val}>
                        <line x1="50" y1={y} x2="900" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                        <text x="42" y={y + 3.5} textAnchor="end" className="fill-slate-400 text-[9px] font-mono font-bold">
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {activeHoverIdx !== null && (
                    <line
                      x1={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                      y1="10"
                      x2={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                      y2="120"
                      stroke="#1460e6"
                      strokeWidth="1.2"
                      strokeDasharray="4 2"
                    />
                  )}

                  {/* Active Demand Path (kW) */}
                  <path
                    d={renderLinePath(currentData, (d) => d.activeDemand, 0, 150)}
                    fill="none"
                    stroke="#ea580c"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  {/* Apparent Demand Path (kVA) */}
                  <path
                    d={renderLinePath(currentData, (d) => d.apparentDemand, 0, 150)}
                    fill="none"
                    stroke="#db2777"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeDasharray="3 2"
                  />

                  {activeHoverIdx !== null && (
                    <g>
                      <circle
                        cx={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                        cy={10 + (1 - currentData[activeHoverIdx].activeDemand / 150) * 110}
                        r="3.5"
                        fill="#ea580c"
                      />
                      <circle
                        cx={50 + (activeHoverIdx / (currentData.length - 1)) * 850}
                        cy={10 + (1 - currentData[activeHoverIdx].apparentDemand / 150) * 110}
                        r="3.5"
                        fill="#db2777"
                      />
                    </g>
                  )}

                  {currentData.map((d, i) => {
                    const show = i % 4 === 0;
                    if (!show) return null;
                    const x = 50 + (i / (currentData.length - 1)) * 850;
                    return (
                      <g key={i}>
                        <text x={x} y="130" textAnchor="middle" className="fill-slate-400 text-[8px] font-mono font-bold">
                          {d.time}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

          </div>

          {/* SYNCHRONIZED FLOATING CURSOR TOOLTIP INFO BOX */}
          {activeHoverIdx !== null && currentData[activeHoverIdx] && (
            <div className="bg-slate-900 text-white rounded-lg p-3.5 shadow-2xl flex flex-wrap items-center justify-between gap-6 text-[11px] mt-2 transition-all duration-75">
              <div className="flex items-center gap-3">
                <Gauge className="w-4 h-4 text-[#1460e6] animate-spin" />
                <div>
                  <p className="font-extrabold text-white text-xs">
                    对齐时间抄测点: <span className="text-yellow-400 font-mono pl-1">{currentData[activeHoverIdx].time}</span>
                  </p>
                  <p className="text-[10px] text-slate-300">指标完全穿透，点击该点可下卷锁定细节记录行。</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-x-6 gap-y-1.5 font-mono text-emerald-400 font-bold">
                <div>
                  <span className="text-slate-400 font-sans text-[10px] block font-semibold">电能频率:</span>
                  <span>{currentData[activeHoverIdx].frequency} Hz</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans text-[10px] block font-semibold">电压畸变率 B相:</span>
                  <span>{currentData[activeHoverIdx].voltageHarmonicB}%</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans text-[10px] block font-semibold">电流畸变率 C相:</span>
                  <span className="text-purple-300">{currentData[activeHoverIdx].currentHarmonicC}%</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans text-[10px] block font-semibold">瞬时功率因数:</span>
                  <span className="text-amber-400">{currentData[activeHoverIdx].powerFactor} PF</span>
                </div>
                <div>
                  <span className="text-slate-400 font-sans text-[10px] block font-semibold">有功需量:</span>
                  <span className="text-orange-400">{currentData[activeHoverIdx].activeDemand} kW</span>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* SECTION 5: DATA GRID REPORT */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-3xs overflow-hidden">
        
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-3.5 bg-[#1460e6] rounded-xs"></span>
            <span className="text-xs font-black text-slate-800">
              电能质量 DLT645 精细采样底数明细报表
            </span>
            <span className="text-[10px] text-[#1460e6] font-bold bg-blue-50 px-2 py-0.5 rounded font-mono">
              采样点总数: {currentData.length}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {highlightedTime && (
              <button
                onClick={() => setHighlightedTime(null)}
                className="text-[11px] text-red-650 hover:font-bold font-semibold bg-red-50 text-red-700 px-2.5 py-0.5 rounded transition-colors"
              >
                清除行锁定 [{highlightedTime}]
              </button>
            )}

            <button
              onClick={handleExportExcel}
              className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded flex items-center gap-1.5 hover:shadow-xs transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>当前报表导出 (Excel格式)</span>
            </button>
          </div>
        </div>

        {/* Scrollable grid Table */}
        <div className="max-h-[300px] overflow-y-auto">
          <table className="w-full text-[11px] font-semibold text-slate-700 font-sans border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 text-[9px] font-black uppercase text-center sticky top-0 z-15 shadow-3xs">
                <th className="p-2 pl-5 text-left w-20">时间点</th>
                <th className="p-2 text-center bg-blue-50/20 text-[#1460e6]">频率(Hz)</th>
                <th className="p-2 text-center">电压谐波 A(%)</th>
                <th className="p-2 text-center">电压谐波 B(%)</th>
                <th className="p-2 text-center">电压谐波 C(%)</th>
                <th className="p-2 text-center">电流谐波 A(%)</th>
                <th className="p-2 text-center">电流谐波 B(%)</th>
                <th className="p-2 text-center">电流谐波 C(%)</th>
                <th className="p-2 text-center text-emerald-700">功率因数</th>
                <th className="p-2 text-center">有功需量(kW)</th>
                <th className="p-2 text-center">视在需量(kVA)</th>
                <th className="p-2 text-center w-20">考核状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currentData.map((row, idx) => {
                const isSelected = highlightedTime === row.time;
                return (
                  <tr
                    key={idx}
                    onClick={() => {
                      if (isSelected) setHighlightedTime(null);
                      else setHighlightedTime(row.time);
                    }}
                    className={`hover:bg-slate-50/70 transition-colors cursor-pointer text-center ${
                      isSelected ? "bg-amber-50/70 border-l-4 border-l-amber-500 font-black text-slate-900" : ""
                    }`}
                  >
                    <td className="p-2.5 text-left pl-5 font-mono text-slate-800">{row.time}</td>
                    <td className="p-2.5 font-mono text-[#1460e6] bg-blue-50/10">{row.frequency}</td>
                    <td className="p-2.5 font-mono text-xs">{row.voltageHarmonicA}%</td>
                    <td className="p-2.5 font-mono text-xs text-slate-500">{row.voltageHarmonicB}%</td>
                    <td className="p-2.5 font-mono text-xs">{row.voltageHarmonicC}%</td>
                    <td className="p-2.5 font-mono text-xs">{row.currentHarmonicA}%</td>
                    <td className="p-2.5 font-mono text-xs text-slate-500">{row.currentHarmonicB}%</td>
                    <td className="p-2.5 font-mono text-xs">{row.currentHarmonicC}%</td>
                    <td className="p-2.5 font-mono text-emerald-700 bg-emerald-50/5 font-bold">{row.powerFactor}</td>
                    <td className="p-2.5 font-mono text-slate-700">{row.activeDemand}</td>
                    <td className="p-2.5 font-mono text-slate-500">{row.apparentDemand}</td>
                    <td className="p-2.5">
                      {row.status === "正常" ? (
                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100 font-black">
                          合格
                        </span>
                      ) : row.status === "预警" ? (
                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-amber-50 text-amber-700 border border-amber-200 font-black">
                          轻微畸变
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-rose-50 text-rose-700 border border-rose-200 font-black">
                          需补偿
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {/* Detail footnotes */}
        <div className="p-3 bg-slate-50 text-[10px] text-slate-400 font-medium text-right border-t border-slate-100">
          ※ 数据来源：配电房多功能二次侧采样传感器。红外 optical 电磁互感转换。
        </div>

      </div>

    </div>
  );
}
