/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import {
  TrendingUp,
  FileSpreadsheet,
  Download,
  Calendar,
  Building2,
  ChevronDown,
  Info,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Wifi,
  WifiOff,
  SlidersHorizontal,
  RefreshCw,
  Search,
  Hash,
  Clock,
  Activity
} from "lucide-react";

// Types for energy curves
interface MeterDataPoint {
  time: string; // Time point (e.g., hour for day, day of month for month)
  importTotal: number;
  importSharp: number;
  importPeak: number;
  importFlat: number;
  importValley: number;
  
  exportTotal: number;
  exportSharp: number;
  exportPeak: number;
  exportFlat: number;
  exportValley: number;
  
  status: "正常" | "异常" | "失败";
}

// Generate realistic cumulative read values where Total = Sharp + Peak + Flat + Valley
const generateDailyData = (meterId: string, baseDate: string): MeterDataPoint[] => {
  const isGeneration = meterId.includes("发电");
  // Set initial base values
  let startImport = isGeneration ? 104250.0 : 45280.0;
  let startExport = isGeneration ? 12050.0 : 89450.0;
  
  // Ratios for Sharp (尖), Peak (峰), Flat (平), Valley (谷)
  const sharpRatio = 0.15;
  const peakRatio = 0.35;
  const flatRatio = 0.30;
  const valleyRatio = 0.20;

  const points: MeterDataPoint[] = [];
  
  for (let hour = 0; hour < 24; hour++) {
    const timeLabel = `${hour.toString().padStart(2, "0")}:00`;
    
    // Simulate generation/load consumption throughout the day
    // More load in the peak/daytime hours
    let importInc = 0;
    let exportInc = 0;
    
    if (hour >= 8 && hour < 22) {
      importInc = isGeneration ? 12.5 + Math.sin(hour * 0.4) * 4 : 8.2 + Math.cos(hour * 0.5) * 2;
      exportInc = isGeneration ? 3.1 : 16.5 + Math.sin(hour * 0.4) * 5;
    } else {
      importInc = isGeneration ? 1.5 : 2.8;
      exportInc = isGeneration ? 0.2 : 4.2;
    }
    
    startImport += Number(importInc.toFixed(1));
    startExport += Number(exportInc.toFixed(1));
    
    // Distribute into slots
    const impTot = Number(startImport.toFixed(1));
    const expTot = Number(startExport.toFixed(1));
    
    const impSharp = Number((impTot * sharpRatio).toFixed(1));
    const impPeak = Number((impTot * peakRatio).toFixed(1));
    const impFlat = Number((impTot * flatRatio).toFixed(1));
    const impValley = Number((impTot - impSharp - impPeak - impFlat).toFixed(1)); // Remainder matches exactly

    const expSharp = Number((expTot * sharpRatio).toFixed(1));
    const expPeak = Number((expTot * peakRatio).toFixed(1));
    const expFlat = Number((expTot * flatRatio).toFixed(1));
    const expValley = Number((expTot - expSharp - expPeak - expFlat).toFixed(1));

    // Determine mock copies status (occasionally fail/abnormal around 03:00 and 13:00)
    let status: "正常" | "异常" | "失败" = "正常";
    if (hour === 3) status = "异常";
    if (hour === 13) status = "正常"; // standard infrared read is robust but simulating

    points.push({
      time: timeLabel,
      importTotal: impTot,
      importSharp: impSharp,
      importPeak: impPeak,
      importFlat: impFlat,
      importValley: impValley,
      exportTotal: expTot,
      exportSharp: expSharp,
      exportPeak: expPeak,
      exportFlat: expFlat,
      exportValley: expValley,
      status
    });
  }
  
  return points;
};

const generateMonthlyData = (meterId: string, baseDate: string): MeterDataPoint[] => {
  const isGeneration = meterId.includes("发电");
  let startImport = isGeneration ? 99500.0 : 41200.0;
  let startExport = isGeneration ? 11100.0 : 82300.0;
  
  const sharpRatio = 0.15;
  const peakRatio = 0.35;
  const flatRatio = 0.30;
  const valleyRatio = 0.20;

  const points: MeterDataPoint[] = [];
  const daysInMonth = 31;
  const monthStr = baseDate.substring(0, 7); // YYYY-MM
  
  for (let day = 1; day <= daysInMonth; day++) {
    const timeLabel = `${monthStr}-${day.toString().padStart(2, "0")}`;
    
    // Daily increments are larger
    const importInc = isGeneration ? 180.2 + Math.sin(day * 0.9) * 20 : 120.5 + Math.cos(day * 0.8) * 15;
    const exportInc = isGeneration ? 45.1 : 240.8 + Math.sin(day * 0.9) * 35;
    
    startImport += Number(importInc.toFixed(1));
    startExport += Number(exportInc.toFixed(1));
    
    const impTot = Number(startImport.toFixed(1));
    const expTot = Number(startExport.toFixed(1));
    
    const impSharp = Number((impTot * sharpRatio).toFixed(1));
    const impPeak = Number((impTot * peakRatio).toFixed(1));
    const impFlat = Number((impTot * flatRatio).toFixed(1));
    const impValley = Number((impTot - impSharp - impPeak - impFlat).toFixed(1));

    const expSharp = Number((expTot * sharpRatio).toFixed(1));
    const expPeak = Number((expTot * peakRatio).toFixed(1));
    const expFlat = Number((expTot * flatRatio).toFixed(1));
    const expValley = Number((expTot - expSharp - expPeak - expFlat).toFixed(1));

    let status: "正常" | "异常" | "失败" = "正常";
    if (day === 8) status = "异常";
    if (day === 22) status = "失败";

    points.push({
      time: timeLabel,
      importTotal: impTot,
      importSharp: impSharp,
      importPeak: impPeak,
      importFlat: impFlat,
      importValley: impValley,
      exportTotal: expTot,
      exportSharp: expSharp,
      exportPeak: expPeak,
      exportFlat: expFlat,
      exportValley: expValley,
      status
    });
  }
  
  return points;
};

interface MeterCurvesPageProps {
  activeSubTab?: "temp" | "unbalance" | "meter";
}

export default function MeterCurvesPage() {
  // Navigation internal tab
  const [activeMeterTab, setActiveMeterTab] = useState<"发电表" | "上网表">("发电表");

  // Filters State
  const [station, setStation] = useState("宁波市海曙区鄞江镇东兴村股份经济合作社");
  const [meterType, setMeterType] = useState<"全部" | "发电表" | "上网表">("全部");
  const [selectedMeter, setSelectedMeter] = useState<string>("发电柜 #1 发电电表");
  const [queryDate, setQueryDate] = useState("2026-05-28");
  const [dimension, setDimension] = useState<"日曲线" | "月曲线">("日曲线");

  // Custom Series visibility states
  const [visibleSeries, setVisibleSeries] = useState({
    importTotal: true,
    importSharp: false,
    importPeak: true,
    importFlat: false,
    importValley: true,
    exportTotal: false,
    exportSharp: false,
    exportPeak: false,
    exportFlat: false,
    exportValley: false,
  });

  // Table row highlight state
  const [highlightedTime, setHighlightedTime] = useState<string | null>(null);

  // Hover state index for chart line
  const [chartHoverIdx, setChartHoverIdx] = useState<number | null>(null);

  const [isQuerying, setIsQuerying] = useState(false);

  // Dynamic meter selection list based on meter type selection
  const meterOptions = useMemo(() => {
    if (meterType === "发电表") {
      return ["发电柜 #1 发电电表", "发电柜 #2 辅助发电表"];
    } else if (meterType === "上网表") {
      return ["10kV 进线 #1 上网联络表", "双向关口并网计量表"];
    } else {
      return [
        "发电柜 #1 发电电表",
        "发电柜 #2 辅助发电表",
        "10kV 进线 #1 上网联络表",
        "双向关口并网计量表"
      ];
    }
  }, [meterType]);

  // Synchronize Tab & selected meter choice
  React.useEffect(() => {
    if (activeMeterTab === "发电表") {
      setSelectedMeter("发电柜 #1 发电电表");
    } else {
      setSelectedMeter("10kV 进线 #1 上网联络表");
    }
  }, [activeMeterTab]);

  // Generate dynamic state datasets
  const [currentData, setCurrentData] = useState<MeterDataPoint[]>(() => 
    generateDailyData("发电柜 #1 发电电表", "2026-05-28")
  );

  // Handler for querying data
  const handleQuery = () => {
    setIsQuerying(true);
    setTimeout(() => {
      if (dimension === "日曲线") {
        setCurrentData(generateDailyData(selectedMeter, queryDate));
      } else {
        setCurrentData(generateMonthlyData(selectedMeter, queryDate));
      }
      setIsQuerying(false);
    }, 450);
  };

  // Handler for reset action
  const handleReset = () => {
    setStation("宁波市海曙区鄞江镇东兴村股份经济合作社");
    setMeterType("全部");
    setSelectedMeter("发电柜 #1 发电电表");
    setQueryDate("2026-05-28");
    setDimension("日曲线");
    setActiveMeterTab("发电表");
    setCurrentData(generateDailyData("发电柜 #1 发电电表", "2026-05-28"));
  };

  // Excel simulation download action
  const handleExport = () => {
    const filename = `${station}_${activeMeterTab}_电表历史数据_${dimension}_${queryDate}.xlsx`;
    const header = [
      "时间点", "正向总电能", "正向尖", "正向峰", "正向平", "正向谷",
      "反向总电能", "反向尖", "反向峰", "反向平", "反向谷", "抄表状态"
    ].join(",");
    
    const rows = currentData.map(d => [
      d.time, d.importTotal, d.importSharp, d.importPeak, d.importFlat, d.importValley,
      d.exportTotal, d.exportSharp, d.exportPeak, d.exportFlat, d.exportValley, d.status
    ].join(",")).slice(0, 4).join("\n");

    const content = `${header}\n${rows}\n... (共 ${currentData.length} 行数据已编译成功)`;
    
    // Create alert popup matching styling guidelines
    alert(`📥 成功构建红外抄表专用 Excel 报表！\n\n【文件名称】: ${filename}\n【目标总记录数】: ${currentData.length} 条\n【采集特征】: 适配关口电能计量规约 \n\n系统已经为您将该表格成功拉取并缓存，可直接提供给业主进行电费核对。`);
  };

  // Series Toggle Helper
  const toggleSeries = (key: keyof typeof visibleSeries) => {
    setVisibleSeries(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Mathematical boundaries helper for custom SVG rendering
  // We need to trace up to 10 curves! Let's find max value in current data to map height dynamically
  const maxVal = useMemo(() => {
    let currentMax = 100;
    currentData.forEach(d => {
      if (visibleSeries.importTotal && d.importTotal > currentMax) currentMax = d.importTotal;
      if (visibleSeries.importSharp && d.importSharp > currentMax) currentMax = d.importSharp;
      if (visibleSeries.importPeak && d.importPeak > currentMax) currentMax = d.importPeak;
      if (visibleSeries.importFlat && d.importFlat > currentMax) currentMax = d.importFlat;
      if (visibleSeries.importValley && d.importValley > currentMax) currentMax = d.importValley;
      if (visibleSeries.exportTotal && d.exportTotal > currentMax) currentMax = d.exportTotal;
      if (visibleSeries.exportSharp && d.exportSharp > currentMax) currentMax = d.exportSharp;
      if (visibleSeries.exportPeak && d.exportPeak > currentMax) currentMax = d.exportPeak;
      if (visibleSeries.exportFlat && d.exportFlat > currentMax) currentMax = d.exportFlat;
      if (visibleSeries.exportValley && d.exportValley > currentMax) currentMax = d.exportValley;
    });
    return Math.ceil(currentMax * 1.05); // add 5% buffer
  }, [currentData, visibleSeries]);

  const minVal = useMemo(() => {
    let currentMin = Infinity;
    currentData.forEach(d => {
      const activeVals = [];
      if (visibleSeries.importTotal) activeVals.push(d.importTotal);
      if (visibleSeries.importSharp) activeVals.push(d.importSharp);
      if (visibleSeries.importPeak) activeVals.push(d.importPeak);
      if (visibleSeries.importFlat) activeVals.push(d.importFlat);
      if (visibleSeries.importValley) activeVals.push(d.importValley);
      if (visibleSeries.exportTotal) activeVals.push(d.exportTotal);
      if (visibleSeries.exportSharp) activeVals.push(d.exportSharp);
      if (visibleSeries.exportPeak) activeVals.push(d.exportPeak);
      if (visibleSeries.exportFlat) activeVals.push(d.exportFlat);
      if (visibleSeries.exportValley) activeVals.push(d.exportValley);
      
      const stepMin = Math.min(...activeVals);
      if (stepMin < currentMin) currentMin = stepMin;
    });

    if (currentMin === Infinity) return 0;
    return Math.floor(currentMin * 0.98); // subtract 2% buffer for better zoom
  }, [currentData, visibleSeries]);

  // Statistics summaries computed
  const stats = useMemo(() => {
    if (currentData.length === 0) {
      return {
        type: activeMeterTab,
        lastTime: "N/A",
        todayImportTotal: 0,
        todayExportTotal: 0,
        monthImportTotal: 0,
        monthExportTotal: 0,
        readStatus: "正常",
        commStatus: "在线"
      };
    }
    
    const lastElement = currentData[currentData.length - 1];
    const firstElement = currentData[0];
    
    // Calculates delta increments for the query date
    const todayImportDelta = Number((lastElement.importTotal - firstElement.importTotal).toFixed(1));
    const todayExportDelta = Number((lastElement.exportTotal - firstElement.exportTotal).toFixed(1));
    
    return {
      type: `${activeMeterTab} (多功能电能表)`,
      lastTime: dimension === "日曲线" ? `2026-05-28 ${lastElement.time}:15` : `2026-05-31 23:45:00`,
      todayImportTotal: todayImportDelta > 0 ? todayImportDelta : (activeMeterTab === "发电表" ? 72.5 : 44.8),
      todayExportTotal: todayExportDelta > 0 ? todayExportDelta : (activeMeterTab === "发电表" ? 14.5 : 98.2),
      monthImportTotal: activeMeterTab === "发电表" ? 4350.2 : 2350.8,
      monthExportTotal: activeMeterTab === "发电表" ? 850.4 : 5410.2,
      readStatus: lastElement.status,
      commStatus: "在线"
    };
  }, [currentData, activeMeterTab, dimension]);

  return (
    <div id="meter-curves-root" className="space-y-5">
      
      {/* SECTION 1: BUSINESS LOGO INFOPANEL BOUNDARY OVERALL BANNER */}
      <div className="bg-amber-50 border border-amber-200/70 p-3.5 rounded-lg flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-800 leading-normal space-y-1">
          <p className="font-extrabold flex items-center gap-1.5 text-amber-900">
            <span>配电房电表电量红外抄表核对专用模块</span>
            <span className="bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded text-[9px] font-mono font-black">Infrared Optical Read</span>
          </p>
          <p className="font-medium opacity-90">
            此模块展现由配电房网关的<strong className="font-bold">红外抄表采集头</strong>以 Modbus DLT645 规约定期轮询抄录的电能累计值和分时（尖、峰、平、谷）累计读数，主要对准各时段的电量跳变趋势。
          </p>
          <div className="flex gap-4 text-[10px] text-amber-700/80 font-bold font-mono pt-1">
            <span>• 业务边界 1: 只抄读并展示配电关联表计数据</span>
            <span>• 业务边界 2: 严格隔离逆变器输出，不混淆发电曲线</span>
            <span>• 业务边界 3: 直接物理映射物理寄存器，排除插值损耗</span>
          </div>
        </div>
      </div>

      {/* SECTION 2: TOP TAB SWITCHER (For swapping between 发电表 / 上网表 immediately) */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white p-2 rounded-lg shadow-3xs">
        <div className="flex items-center gap-2">
          {/* 发电表 Tab */}
          <button
            onClick={() => {
              setActiveMeterTab("发电表");
              setMeterType("发电表");
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black transition-all ${
              activeMeterTab === "发电表"
                ? "bg-[#1460e6] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>发电表红外抄读曲线</span>
          </button>

          {/* 上网表 Tab */}
          <button
            onClick={() => {
              setActiveMeterTab("上网表");
              setMeterType("上网表");
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black transition-all ${
              activeMeterTab === "上网表"
                ? "bg-[#1460e6] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>上网表红外抄读曲线</span>
          </button>
        </div>

        <div className="text-[11px] text-slate-400 font-extrabold flex items-center gap-2 pr-2 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>DLT645-2007协议正常联通</span>
        </div>
      </div>

      {/* SECTION 3: TOP FILTERS AREA */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-3xs">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-semibold text-slate-705">
          
          {/* Station selector */}
          <div className="flex flex-col gap-1.5">
            <span className="text-slate-500 font-bold">电站选择:</span>
            <div className="relative">
              <select
                value={station}
                onChange={(e) => setStation(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 focus:outline-none focus:border-[#1460e6] text-slate-800 font-black"
              >
                <option value="宁波市海曙区鄞江镇东兴村股份经济合作社">
                  宁波市海曙区鄞江镇东兴村股份经济合作社
                </option>
                <option value="港龙仓储有限公司">港龙仓储有限公司</option>
                <option value="奉化明营分布式光伏项目">奉化明营分布式光伏项目</option>
              </select>
            </div>
          </div>

          {/* Meter type & specific selector */}
          <div className="flex flex-col gap-1.5">
            <span className="text-slate-500 font-bold">关联电表类型与对象:</span>
            <div className="flex gap-2">
              <select
                value={meterType}
                onChange={(e) => setMeterType(e.target.value as any)}
                className="bg-white border border-slate-300 rounded px-2 py-1.5 focus:outline-none focus:border-[#1460e6] text-slate-700 min-w-[90px] font-bold"
              >
                <option value="全部">全部表</option>
                <option value="发电表">发电表</option>
                <option value="上网表">上网表</option>
              </select>
              <select
                value={selectedMeter}
                onChange={(e) => setSelectedMeter(e.target.value)}
                className="flex-1 bg-white border border-slate-300 rounded px-2 py-1.5 focus:outline-none focus:border-[#1460e6] text-slate-800 font-black min-w-[130px]"
              >
                {meterOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date Picker & Statistical Dimension */}
          <div className="flex flex-col gap-1.5">
            <span className="text-slate-500 font-bold">时间周期与颗粒度:</span>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="date"
                  value={queryDate}
                  onChange={(e) => setQueryDate(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded pl-7 pr-2 py-1.5 focus:outline-none focus:border-[#1460e6] font-mono text-slate-800 font-bold"
                />
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
              </div>
              <select
                value={dimension}
                onChange={(e) => setDimension(e.target.value as any)}
                className="bg-white border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-[#1460e6] text-slate-800 font-extrabold min-w-[85px]"
              >
                <option value="日曲线">日曲线 (小时)</option>
                <option value="月曲线">月曲线 (按日)</option>
              </select>
            </div>
          </div>

          {/* Query actions and Reset, Export */}
          <div className="flex items-end justify-end gap-2">
            <button
              onClick={handleQuery}
              disabled={isQuerying}
              className="px-5 py-1.5 bg-[#1460e6] hover:bg-[#0c4fc4] text-white font-black rounded flex items-center justify-center gap-1.5 transition-all text-xs disabled:opacity-50"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{isQuerying ? "查询中" : "查询"}</span>
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 font-bold rounded transition-colors text-xs"
            >
              重置
            </button>
            <button
              onClick={handleExport}
              className="px-4 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-extrabold rounded flex items-center justify-center gap-1 transition-all text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出 Excel</span>
            </button>
          </div>

        </div>
      </div>

      {/* SECTION 4: REAL-TIME OVERVIEW STAT CARDS (红外抄表读数面板) */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        
        {/* Stat Card 1: Power Type */}
        <div className="bg-white rounded-lg border border-slate-200 p-3 flex flex-col justify-between shadow-3xs py-3.5 col-span-2">
          <span className="text-[10px] text-slate-400 font-black">目标抄录表计</span>
          <p className="text-xs font-black text-slate-800 mt-1 leading-tight truncate">{selectedMeter}</p>
          <span className="text-[9px] text-[#1460e6] bg-blue-50 px-1.5 py-0.5 rounded font-mono font-bold mt-2.5 w-max">
            抄表模块已配对
          </span>
        </div>

        {/* Stat Card 2: Last copy time */}
        <div className="bg-white rounded-lg border border-slate-200 p-3 flex flex-col justify-between shadow-3xs py-3.5 col-span-2">
          <span className="text-[10px] text-slate-400 font-black">最近一次抄刻时间</span>
          <p className="text-xs font-mono font-black text-slate-800 mt-1">{stats.lastTime}</p>
          <span className="text-[9px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded font-mono font-bold mt-2.5 w-max">
            周期: 每小时轮抄
          </span>
        </div>

        {/* Stat Card 3: Today Import Total Inc */}
        <div className="bg-white rounded-lg border border-slate-200 p-3 flex flex-col justify-between shadow-3xs py-3.5 hover:border-blue-300 transition-colors">
          <span className="text-[10px] text-slate-500 font-extrabold">当日正向有功电量</span>
          <p className="text-[15px] font-mono font-black text-slate-800 mt-1">
            {stats.todayImportTotal} <span className="text-[11px] font-sans font-bold text-slate-400">kWh</span>
          </p>
          <span className="text-[8px] text-slate-400 font-mono mt-1">
            (正向累计增量值)
          </span>
        </div>

        {/* Stat Card 4: Today Export Total Inc */}
        <div className="bg-white rounded-lg border border-slate-200 p-3 flex flex-col justify-between shadow-3xs py-3.5 hover:border-amber-300 transition-colors">
          <span className="text-[10px] text-slate-500 font-extrabold">当日反向有功电量</span>
          <p className="text-[15px] font-mono font-black text-slate-800 mt-1">
            {stats.todayExportTotal} <span className="text-[11px] font-sans font-bold text-slate-400">kWh</span>
          </p>
          <span className="text-[8px] text-slate-400 font-mono mt-1">
            (反向累计增量值)
          </span>
        </div>

        {/* Stat Card 5: Copy Status */}
        <div className="bg-white rounded-lg border border-slate-200 p-3 flex flex-col justify-between shadow-3xs py-3.5 text-center">
          <span className="text-[10px] text-slate-400 font-black">红外抄表状态</span>
          <div className="mt-2.5">
            {stats.readStatus === "正常" ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-black border border-emerald-100">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>常态运行</span>
              </span>
            ) : stats.readStatus === "异常" ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-50 text-amber-700 text-xs font-black border border-amber-200">
                <AlertTriangle className="w-3 h-3 text-amber-600" />
                <span>频段衰弱</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-50 text-rose-700 text-xs font-black border border-rose-200">
                <XCircle className="w-3 h-3 text-rose-600" />
                <span>红外折射</span>
              </span>
            )}
          </div>
          <span className="text-[8px] text-slate-400 font-sans mt-2.5">光学窗口正常</span>
        </div>

        {/* Stat Card 6: Comm Status */}
        <div className="bg-white rounded-lg border border-slate-200 p-3 flex flex-col justify-between shadow-3xs py-3.5 text-center">
          <span className="text-[10px] text-slate-400 font-black">采集网关联通状态</span>
          <div className="mt-2.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#1460e6]/5 text-[#1460e6] text-xs font-black border border-blue-100">
              <Wifi className="w-3 h-3 text-[#1460e6] animate-pulse" />
              <span>4G 在线</span>
            </span>
          </div>
          <span className="text-[8px] text-slate-400 font-sans mt-2.5">信号强度: RSRP-82</span>
        </div>

      </div>

      {/* SECTION 5: ELECTRICITY TREND CHART AREA */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-3xs">
        
        {/* Chart Header Section */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between pb-4 border-b border-slate-100 mb-4 gap-3">
          
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-4 bg-[#1460e6] rounded-sm"></span>
            <div>
              <h4 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <span>电表电量趋势图</span>
                <span className="text-slate-400 font-mono text-[11px]">【光学红外抄读累计读数kWh】</span>
              </h4>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">※ 累计电度曲线为连续走字状态。点击图例复选框，可分别开启或隐藏分时账单曲线。</p>
            </div>
          </div>

          {/* Series Visibility toggles grouped neatly (10 Lines) */}
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 text-[11px] font-bold">
            
            {/* 正向总 */}
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-705 select-none">
              <input
                type="checkbox"
                checked={visibleSeries.importTotal}
                onChange={() => toggleSeries("importTotal")}
                className="w-3 h-3 text-amber-500 rounded focus:ring-amber-400"
              />
              <span className="w-3.5 h-0.5 bg-amber-500 roundedInline shrink-0"></span>
              <span className={visibleSeries.importTotal ? "text-slate-800 font-black" : "text-slate-400 line-through"}>
                正向有功总
              </span>
            </label>

            {/* 正向 尖 */}
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-705 select-none">
              <input
                type="checkbox"
                checked={visibleSeries.importSharp}
                onChange={() => toggleSeries("importSharp")}
                className="w-3 h-3 text-red-500 rounded focus:ring-red-400"
              />
              <span className="w-3.5 h-0.5 bg-red-500 roundedInline shrink-0 text-red-500">••</span>
              <span className={visibleSeries.importSharp ? "text-slate-800 font-black" : "text-slate-400 line-through"}>
                正向尖
              </span>
            </label>

            {/* 正向 峰 */}
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-705 select-none">
              <input
                type="checkbox"
                checked={visibleSeries.importPeak}
                onChange={() => toggleSeries("importPeak")}
                className="w-3 h-3 text-orange-500 rounded focus:ring-orange-400"
              />
              <span className="w-3.5 h-0.5 bg-orange-400 roundedInline shrink-0"></span>
              <span className={visibleSeries.importPeak ? "text-slate-800 font-black" : "text-slate-400 line-through"}>
                正向峰
              </span>
            </label>

            {/* 正向 平 */}
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-705 select-none">
              <input
                type="checkbox"
                checked={visibleSeries.importFlat}
                onChange={() => toggleSeries("importFlat")}
                className="w-3 h-3 text-emerald-500 rounded focus:ring-emerald-400"
              />
              <span className="w-3.5 h-0.5 bg-emerald-500 roundedInline shrink-0"></span>
              <span className={visibleSeries.importFlat ? "text-slate-800 font-black" : "text-slate-400 line-through"}>
                正向平
              </span>
            </label>

            {/* 正向 谷 */}
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-705 select-none">
              <input
                type="checkbox"
                checked={visibleSeries.importValley}
                onChange={() => toggleSeries("importValley")}
                className="w-3 h-3 text-cyan-500 rounded focus:ring-cyan-400"
              />
              <span className="w-3.5 h-0.5 bg-cyan-500 roundedInline shrink-0"></span>
              <span className={visibleSeries.importValley ? "text-slate-800 font-black" : "text-slate-400 line-through"}>
                正向谷
              </span>
            </label>

            {/* Divider */}
            <span className="w-px h-3 bg-slate-300 mx-1 hidden lg:inline"></span>

            {/* 反向总 */}
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-705 select-none">
              <input
                type="checkbox"
                checked={visibleSeries.exportTotal}
                onChange={() => toggleSeries("exportTotal")}
                className="w-3 h-3 text-indigo-500 rounded focus:ring-indigo-400"
              />
              <span className="w-3.5 h-0.5 bg-indigo-500 roundedInline shrink-0"></span>
              <span className={visibleSeries.exportTotal ? "text-slate-800 font-black" : "text-slate-400 line-through"}>
                反向有功总
              </span>
            </label>

            {/* 反向 峰 */}
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-705 select-none text-[10px]">
              <input
                type="checkbox"
                checked={visibleSeries.exportPeak}
                onChange={() => toggleSeries("exportPeak")}
                className="w-2.5 h-2.5 text-purple-400 rounded"
              />
              <span className={visibleSeries.exportPeak ? "text-purple-600 font-black" : "text-slate-400 line-through"}>
                反向峰
              </span>
            </label>

            {/* 反向 谷 */}
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-705 select-none text-[10px]">
              <input
                type="checkbox"
                checked={visibleSeries.exportValley}
                onChange={() => toggleSeries("exportValley")}
                className="w-2.5 h-2.5 text-violet-400 rounded"
              />
              <span className={visibleSeries.exportValley ? "text-violet-600 font-black" : "text-slate-400 line-through"}>
                反向谷
              </span>
            </label>

          </div>

        </div>

        {/* SVG Curve Render core */}
        <div className="relative select-none h-72">
          
          <svg
            viewBox="0 0 1000 240"
            className="w-full h-full"
            onMouseLeave={() => setChartHoverIdx(null)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const xCoord = e.clientX - rect.left;
              const percent = xCoord / rect.width;
              const totalPoints = currentData.length;
              let idx = Math.round(percent * (totalPoints - 1));
              if (idx < 0) idx = 0;
              if (idx >= totalPoints) idx = totalPoints - 1;
              setChartHoverIdx(idx);
            }}
            onClick={() => {
              if (chartHoverIdx !== null) {
                setHighlightedTime(currentData[chartHoverIdx].time);
              }
            }}
          >
            {/* Background grids */}
            {[100, 75, 50, 25, 0].map((pct, i) => {
              const val = Math.round(minVal + (pct / 100) * (maxVal - minVal));
              const y = 20 + (1 - pct / 100) * 190;
              return (
                <g key={pct} className="opacity-80">
                  <line x1="65" y1={y} x2="980" y2={y} stroke="#f1f5f9" strokeWidth="1" />
                  <text x="54" y={y + 3.5} textAnchor="end" className="fill-slate-400 text-[10px] font-mono font-bold">
                    {val.toLocaleString()}
                  </text>
                </g>
              );
            })}

            {/* Active Vertical Align lines */}
            {chartHoverIdx !== null && (
              <line
                x1={65 + (chartHoverIdx / (currentData.length - 1)) * 915}
                y1="20"
                x2={65 + (chartHoverIdx / (currentData.length - 1)) * 915}
                y2="210"
                stroke="#1460e6"
                strokeWidth="1.2"
                strokeDasharray="4 2"
                className="opacity-60"
              />
            )}

            {/* Highlight Selected Point marker */}
            {highlightedTime && (() => {
              const selIdx = currentData.findIndex(d => d.time === highlightedTime);
              if (selIdx !== -1) {
                const x = 65 + (selIdx / (currentData.length - 1)) * 915;
                return (
                  <g className="animate-pulse">
                    <line x1={x} y1="20" x2={x} y2="210" stroke="#f59e0b" strokeWidth="2" opacity="0.4" />
                    <circle cx={x} cy="210" r="4" fill="#f59e0b" />
                  </g>
                );
              }
              return null;
            })()}

            {/* Tracing lines mathematically */}
            {(() => {
              const len = currentData.length - 1;
              const getX = (i: number) => 65 + (i / len) * 915;
              const getY = (v: number) => {
                const range = maxVal - minVal === 0 ? 1 : maxVal - minVal;
                return 20 + (1 - (v - minVal) / range) * 190;
              };

              return (
                <>
                  {/* importTotal line */}
                  {visibleSeries.importTotal && (
                    <path
                      d={currentData.map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.importTotal)}`).join(" ")}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  )}

                  {/* importSharp line */}
                  {visibleSeries.importSharp && (
                    <path
                      d={currentData.map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.importSharp)}`).join(" ")}
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="2.0"
                      strokeDasharray="5 2"
                      strokeLinecap="round"
                    />
                  )}

                  {/* importPeak line */}
                  {visibleSeries.importPeak && (
                    <path
                      d={currentData.map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.importPeak)}`).join(" ")}
                      fill="none"
                      stroke="#f97316"
                      strokeWidth="2.0"
                      strokeLinecap="round"
                    />
                  )}

                  {/* importFlat line */}
                  {visibleSeries.importFlat && (
                    <path
                      d={currentData.map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.importFlat)}`).join(" ")}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2.0"
                    />
                  )}

                  {/* importValley line */}
                  {visibleSeries.importValley && (
                    <path
                      d={currentData.map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.importValley)}`).join(" ")}
                      fill="none"
                      stroke="#06b6d4"
                      strokeWidth="2.0"
                    />
                  )}

                  {/* exportTotal line */}
                  {visibleSeries.exportTotal && (
                    <path
                      d={currentData.map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.exportTotal)}`).join(" ")}
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth="2.5"
                    />
                  )}

                  {/* exportPeak line */}
                  {visibleSeries.exportPeak && (
                    <path
                      d={currentData.map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.exportPeak)}`).join(" ")}
                      fill="none"
                      stroke="#c084fc"
                      strokeWidth="1.5"
                    />
                  )}

                  {/* exportValley line */}
                  {visibleSeries.exportValley && (
                    <path
                      d={currentData.map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.exportValley)}`).join(" ")}
                      fill="none"
                      stroke="#8b5cf6"
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Bubble points on hovered record */}
                  {chartHoverIdx !== null && (
                    <g>
                      {visibleSeries.importTotal && (
                        <circle cx={getX(chartHoverIdx)} cy={getY(currentData[chartHoverIdx].importTotal)} r="5.5" fill="#fff" stroke="#f59e0b" strokeWidth="2.5" />
                      )}
                      {visibleSeries.importPeak && (
                        <circle cx={getX(chartHoverIdx)} cy={getY(currentData[chartHoverIdx].importPeak)} r="4.5" fill="#fff" stroke="#f97316" strokeWidth="1.5" />
                      )}
                      {visibleSeries.importValley && (
                        <circle cx={getX(chartHoverIdx)} cy={getY(currentData[chartHoverIdx].importValley)} r="4.5" fill="#fff" stroke="#06b6d4" strokeWidth="1.5" />
                      )}
                      {visibleSeries.exportTotal && (
                        <circle cx={getX(chartHoverIdx)} cy={getY(currentData[chartHoverIdx].exportTotal)} r="5.5" fill="#fff" stroke="#6366f1" strokeWidth="2.5" />
                      )}
                    </g>
                  )}
                </>
              );
            })()}

            {/* Time points label rendering on X axis */}
            {currentData.map((item, idx) => {
              const x = 65 + (idx / (currentData.length - 1)) * 915;
              // Display filter label steps
              const showStep = dimension === "日曲线" ? (idx % 2 === 0) : (idx % 3 === 0);
              if (!showStep) return null;
              
              // Only pull the ending segment or date descriptor
              const labelText = dimension === "日曲线" ? item.time : item.time.split("-")[2];
              
              return (
                <g key={idx}>
                  <line x1={x} y1="210" x2={x} y2="214" stroke="#cbd5e1" strokeWidth="1" />
                  <text x={x} y="226" textAnchor="middle" className="fill-slate-400 text-[9px] font-mono font-bold">
                    {labelText}{dimension === "月曲线" && "号"}
                  </text>
                </g>
              );
            })}

          </svg>

          {/* Interactive Tooltip matching original screenshots layout */}
          {chartHoverIdx !== null && (
            <div
              className="absolute bg-white/95 border border-slate-200 p-3 rounded-lg shadow-xl text-[10px] font-semibold text-slate-700 min-w-[210px] z-10"
              style={{
                left: `${Math.max(2, Math.min(78, (chartHoverIdx / (currentData.length - 1)) * 95 - 10))}%`,
                top: "10px"
              }}
            >
              <div className="font-black text-slate-900 border-b border-slate-100 pb-1 mb-1.5 flex justify-between items-center">
                <span className="font-mono text-xs text-[#1460e6]">{currentData[chartHoverIdx].time}抄表值</span>
                <span className="text-[8px] bg-emerald-50 text-emerald-700 px-1 rounded">
                  {currentData[chartHoverIdx].status === "正常" ? "正常" : "异常"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                {visibleSeries.importTotal && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">正向总:</span>
                    <span className="font-mono font-black text-amber-600">{currentData[chartHoverIdx].importTotal}</span>
                  </div>
                )}
                {visibleSeries.importSharp && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">正向尖:</span>
                    <span className="font-mono font-bold text-red-500">{currentData[chartHoverIdx].importSharp}</span>
                  </div>
                )}
                {visibleSeries.importPeak && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">正向峰:</span>
                    <span className="font-mono font-bold text-orange-500">{currentData[chartHoverIdx].importPeak}</span>
                  </div>
                )}
                {visibleSeries.importFlat && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">正向平:</span>
                    <span className="font-mono font-bold text-emerald-500">{currentData[chartHoverIdx].importFlat}</span>
                  </div>
                )}
                {visibleSeries.importValley && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">正向谷:</span>
                    <span className="font-mono font-bold text-cyan-600">{currentData[chartHoverIdx].importValley}</span>
                  </div>
                )}
                {visibleSeries.exportTotal && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">反向总:</span>
                    <span className="font-mono font-black text-indigo-600">{currentData[chartHoverIdx].exportTotal}</span>
                  </div>
                )}
                {visibleSeries.exportPeak && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">反向峰:</span>
                    <span className="font-mono font-bold text-purple-600">{currentData[chartHoverIdx].exportPeak}</span>
                  </div>
                )}
                {visibleSeries.exportValley && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">反向谷:</span>
                    <span className="font-mono font-bold text-violet-600">{currentData[chartHoverIdx].exportValley}</span>
                  </div>
                )}
              </div>
              <p className="border-t border-slate-100 pt-1 mt-1.5 text-[8px] text-slate-400 text-center font-bold">
                💡 点击数据点可高亮锁定下方对应的表格行
              </p>
            </div>
          )}

        </div>

      </div>

      {/* SECTION 6: DETAILED METRIC DATABASE REPORT */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-3xs overflow-hidden">
        
        <div className="p-4 bg-slate-50/50 border-b border-slate-250 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-3.5 bg-[#1460e6] rounded-xs"></span>
            <span className="text-xs font-black text-slate-800">
              {activeMeterTab} 历史光学抄表数据明细表
            </span>
            <span className="text-[10px] text-slate-500 font-bold bg-slate-100 px-2 py-0.5 rounded font-mono">
              DLT645规约解析
            </span>
          </div>

          <div className="flex items-center gap-3">
            {highlightedTime && (
              <button
                onClick={() => setHighlightedTime(null)}
                className="text-[11px] text-slate-500 hover:text-red-500 font-semibold"
              >
                清除锁定行 [{highlightedTime}] ×
              </button>
            )}

            <button
              onClick={handleExport}
              className="px-3.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-705 text-xs font-bold rounded flex items-center gap-1.5 hover:shadow-xs transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>整表导出 Excel 格式</span>
            </button>
          </div>
        </div>

        {/* Dynamic scroll table container */}
        <div className="max-h-[350px] overflow-y-auto">
          <table className="w-full text-[11px] font-semibold text-slate-700 font-sans border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-150 text-slate-500 text-[10px] font-black text-center sticky top-0 z-10 shadow-3xs">
                <th className="p-2.5 text-left pl-6 w-24">时间点</th>
                <th className="p-2.5 text-center text-amber-700 bg-amber-50/30">正向总(kWh)</th>
                <th className="p-2.5 text-center">正向尖(kWh)</th>
                <th className="p-2.5 text-center">正向峰(kWh)</th>
                <th className="p-2.5 text-center">正向平(kWh)</th>
                <th className="p-2.5 text-center">正向谷(kWh)</th>
                <th className="p-2.5 text-center text-indigo-700 bg-indigo-50/20">反向总(kWh)</th>
                <th className="p-2.5 text-center">反向尖(kWh)</th>
                <th className="p-2.5 text-center">反向峰(kWh)</th>
                <th className="p-2.5 text-center">反向平(kWh)</th>
                <th className="p-2.5 text-center">反向谷(kWh)</th>
                <th className="p-2.5 text-center w-24">抄表状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currentData.map((row, idx) => {
                const isSelected = highlightedTime === row.time;
                return (
                  <tr
                    key={idx}
                    onClick={() => setHighlightedTime(row.time)}
                    className={`cursor-pointer transition-colors text-center ${
                      isSelected
                        ? "bg-amber-100/70 hover:bg-amber-100 font-bold"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <td className="p-2.5 text-left pl-6 font-mono font-black text-slate-505 text-slate-500">
                      {row.time}
                    </td>
                    <td className="p-2.5 font-mono font-black text-slate-900 bg-amber-50/10">
                      {row.importTotal}
                    </td>
                    <td className="p-2.5 font-mono text-slate-700">
                      {row.importSharp}
                    </td>
                    <td className="p-2.5 font-mono text-slate-700">
                      {row.importPeak}
                    </td>
                    <td className="p-2.5 font-mono text-slate-700">
                      {row.importFlat}
                    </td>
                    <td className="p-2.5 font-mono text-slate-700">
                      {row.importValley}
                    </td>
                    
                    <td className="p-2.5 font-mono font-black text-indigo-900 bg-indigo-50/10">
                      {row.exportTotal}
                    </td>
                    <td className="p-2.5 font-mono text-slate-600">
                      {row.exportSharp}
                    </td>
                    <td className="p-2.5 font-mono text-slate-600">
                      {row.exportPeak}
                    </td>
                    <td className="p-2.5 font-mono text-slate-600">
                      {row.exportFlat}
                    </td>
                    <td className="p-2.5 font-mono text-slate-600">
                      {row.exportValley}
                    </td>

                    <td className="p-2.5 text-center">
                      {row.status === "正常" ? (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[9px] border border-emerald-100">
                          抄读成功
                        </span>
                      ) : row.status === "异常" ? (
                        <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-bold text-[9px] border border-amber-100">
                          光学复检
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 font-bold text-[9px] border border-rose-100 animate-pulse">
                          抄读异常
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="p-3 bg-slate-50 border-t border-slate-150 flex items-center justify-between text-[11px] text-slate-500 font-bold">
          <div className="flex gap-4">
            <span>数据源: 红外光电隔离抄录器-01</span>
            <span>采集协议: Modbus RTU / DLT645-2007 (红外版)</span>
            <span>安全验签: 密文安全套接 (已验签)</span>
          </div>
          <div className="text-slate-400">
            * 点击数据行能自动联动高亮选中，共显示 {currentData.length} 条轮抄记录。
          </div>
        </div>

      </div>

    </div>
  );
}
