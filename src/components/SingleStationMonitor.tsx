/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { StationConfig, TempPoint } from "../types";
import {
  Clock,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Thermometer,
  Zap,
  Power,
  ChevronDown,
  Info,
  Activity,
  Battery,
  Flame,
  Video,
  Shield,
  Eye,
  X,
  Radio,
  FileSpreadsheet,
  Maximize2
} from "lucide-react";

interface SingleStationMonitorProps {
  station: StationConfig;
  onGoToAlarms: () => void;
}

// Full Temperature Point mock database for single station view
interface RichTempPoint {
  id: string;
  name: string;
  location: "进线1" | "进线2" | "出线" | "其他无线测点";
  subGroup: string; // e.g. "A相", "B相", "C相"
  scheme: "有线PT100" | "无源无线";
  temp: number;
  status: "normal" | "warning" | "error" | "offline";
  lastReport: string;
  wiredChannel?: string;
}

export default function SingleStationMonitor({ station, onGoToAlarms }: SingleStationMonitorProps) {
  // Real-time states
  const [countdown, setCountdown] = useState(25);
  const [updateTime, setUpdateTime] = useState("2026-05-28 19:10:06");
  
  // Tabs & Views selection states
  const [tempSchemaFilter, setTempSchemaFilter] = useState<"ALL" | "有线PT100" | "无源无线">("ALL");
  const [tempGroupBy, setTempGroupBy] = useState<"position" | "device" | "status">("position");
  const [meterActiveTab, setMeterActiveTab] = useState<"generation" | "export">("generation");
  
  // Interactive Modal triggers
  const [selectedTempPoint, setSelectedTempPoint] = useState<RichTempPoint | null>(null);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [cameraAngle, setCameraAngle] = useState("并网柜主体(0°)");

  // Temperature Points Full Dataset
  const [tempPointsList, setTempPointsList] = useState<RichTempPoint[]>([
    { id: "T1", name: "进线1 A相电缆", location: "进线1", subGroup: "A相", scheme: "有线PT100", temp: 27.7, status: "normal", lastReport: "19:09:55" },
    { id: "T2", name: "进线1 B相电缆", location: "进线1", subGroup: "B相", scheme: "有线PT100", temp: 27.7, status: "normal", lastReport: "19:09:55" },
    { id: "T3", name: "进线1 C相电缆", location: "进线1", subGroup: "C相", scheme: "有线PT100", temp: 27.8, status: "normal", lastReport: "19:09:55" },
    
    { id: "T4", name: "进线2 A相触头", location: "进线1", subGroup: "A相", scheme: "有线PT100", temp: 28.1, status: "normal", lastReport: "19:09:52" },
    { id: "T5", name: "进线2 B相触头", location: "进线1", subGroup: "B相", scheme: "有线PT100", temp: 28.4, status: "normal", lastReport: "19:09:52" },
    { id: "T6", name: "进线2 C相触头", location: "进线1", subGroup: "C相", scheme: "有线PT100", temp: 28.0, status: "normal", lastReport: "19:09:52" },
    
    { id: "T7", name: "出线柜 A相微触头", location: "出线", subGroup: "A相", scheme: "有线PT100", temp: 29.0, status: "normal", lastReport: "19:09:50" },
    { id: "T8", name: "出线柜 B相微触头", location: "出线", subGroup: "B相", scheme: "有线PT100", temp: 28.9, status: "normal", lastReport: "19:09:50" },
    { id: "T9", name: "出线柜 C相微触头", location: "出线", subGroup: "C相", scheme: "有线PT100", temp: 27.6, status: "normal", lastReport: "19:09:50" },
    
    { id: "T10", name: "10kV母排 A排无源测点", location: "其他无线测点", subGroup: "A相", scheme: "无源无线", temp: 26.4, status: "normal", lastReport: "19:09:44" },
    { id: "T11", name: "高压变接头 B相自感应测温", location: "其他无线测点", subGroup: "B相", scheme: "无源无线", temp: 27.5, status: "normal", lastReport: "19:09:44" },
    { id: "T12", name: "断路器触点 C相无线测温", location: "其他无线测点", subGroup: "C相", scheme: "无源无线", temp: 25.9, status: "normal", lastReport: "19:09:44" },
    
    { id: "T13", name: "电缆端接头 异常模拟点", location: "其他无线测点", subGroup: "B相", scheme: "无源无线", temp: 74.2, status: "warning", lastReport: "19:09:41" },
  ]);

  // Handle countdown loop
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          const now = new Date();
          setUpdateTime(now.toLocaleDateString("zh-CN") + " " + now.toTimeString().split(" ")[0]);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const triggerManualSync = () => {
    const now = new Date();
    setUpdateTime(now.toLocaleDateString("zh-CN") + " " + now.toTimeString().split(" ")[0]);
    setCountdown(30);
  };

  // 1. KPI parameters
  const currentImbalanceRate = 6.83;
  const voltageImbalanceRate = 0.89;
  const powerFactor = 0.9570;
  const currentKWPower = 0.86;
  const currentAlarmsCount = tempPointsList.filter(p => p.status === "warning" || p.status === "error").length;

  // 2. Filter logic for Cabinet Temperatures
  const filteredTempPoints = tempPointsList.filter((pt) => {
    if (tempSchemaFilter === "ALL") return true;
    return pt.scheme === tempSchemaFilter;
  });

  // Camera views
  const cctvViews = [
    "并网柜主体(0°)",
    "母排接线组(45°)",
    "断路装置连锁区(90°)",
    "防孤岛断路板面(270°)"
  ];

  return (
    <div id="single-station-monitor" className="space-y-6">

      {/* ==================== 1. TOP KPI INFRASTRUCTURE CARDS ==================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        
        {/* Card 1: Temp */}
        <div className="bg-white rounded-xl p-4.5 border border-slate-200/90 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 block tracking-wider uppercase">最高高温</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-rose-600 font-mono">27.80</span>
              <span className="text-slate-500 font-bold text-xs">℃</span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium block">在线测温点 13 点正常</span>
          </div>
          <div className="w-11 h-11 rounded-lg bg-rose-50 flex items-center justify-center text-rose-500 shrink-0">
            <Thermometer className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Current Imbalance */}
        <div className="bg-white rounded-xl p-4.5 border border-slate-200/90 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 block tracking-wider uppercase">电流不平衡率</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-amber-600 font-mono">{currentImbalanceRate.toFixed(2)}</span>
              <span className="text-slate-500 font-bold text-xs">%</span>
            </div>
            <span className="text-[10px] text-amber-600 font-medium bg-amber-50 px-1 py-0.2 rounded font-mono">国标正常范围限15%</span>
          </div>
          <div className="w-11 h-11 rounded-lg bg-amber-50 flex items-center justify-center text-amber-500 shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3: Voltage Imbalance */}
        <div className="bg-white rounded-xl p-4.5 border border-slate-200/90 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 block tracking-wider uppercase">电压不平衡率</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-sky-600 font-mono">{voltageImbalanceRate.toFixed(2)}</span>
              <span className="text-slate-500 font-bold text-xs">%</span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium block">工作相角基本平衡(限2%)</span>
          </div>
          <div className="w-11 h-11 rounded-lg bg-sky-50 flex items-center justify-center text-sky-500 shrink-0">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        {/* Card 4: Power Factor */}
        <div className="bg-white rounded-xl p-4.5 border border-slate-200/90 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 block tracking-wider uppercase">功率因数</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-slate-800 font-mono">{powerFactor.toFixed(4)}</span>
              <span className="text-slate-400 text-xs">cosφ</span>
            </div>
            <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.2 rounded">无功功率补偿高</span>
          </div>
          <div className="w-11 h-11 rounded-lg bg-zinc-100 flex items-center justify-center text-slate-600 shrink-0">
            <Zap className="w-5 h-5 text-indigo-500" />
          </div>
        </div>

        {/* Card 5: Current Live Power */}
        <div className="bg-white rounded-xl p-4.5 border border-slate-200/90 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 block tracking-wider uppercase">当前总有功功率</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-emerald-650 text-emerald-600 font-mono">{currentKWPower.toFixed(2)}</span>
              <span className="text-slate-500 font-bold text-xs">kW</span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium block">高压并网主电表读数</span>
          </div>
          <div className="w-11 h-11 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-500 shrink-0">
            <Power className="w-5 h-5" />
          </div>
        </div>

        {/* Card 6: Alarms Quick Link & Trigger */}
        <div
          onClick={onGoToAlarms}
          className="bg-rose-50/50 hover:bg-rose-50 rounded-xl p-4.5 border border-rose-225 border-rose-200 cursor-pointer shadow-sm flex items-center justify-between hover:shadow-md transition-all group"
        >
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-rose-500 block tracking-wider uppercase">当前告警数</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-rose-700 font-mono">{currentAlarmsCount}</span>
              <span className="text-rose-500 font-bold text-xs">条</span>
            </div>
            <span className="text-[10px] text-rose-400 font-bold group-hover:underline flex items-center gap-0.5">
              前往告警页面处理 <ChevronRight className="w-3 h-3" />
            </span>
          </div>
          <div className="w-11 h-11 rounded-lg bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
            <AlertTriangle className="w-5 h-5 animate-bounce" />
          </div>
        </div>

      </div>

      {/* Countdown Timing Header Sync Stamp */}
      <div className="bg-white rounded-lg p-3 px-4 border border-slate-200 flex flex-wrap items-center justify-between text-xs font-bold text-slate-500 gap-4">
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-sky-500" />
          <span>最新上报时间:</span>
          <span className="text-slate-800 font-mono">{updateTime}</span>
          <span className="text-slate-300 mx-2">|</span>
          <span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded text-[10px] font-extrabold">高阶Modbus RTU轮询成功</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            <span>倒计时已锁定:</span>
            <span className="font-mono text-amber-600 text-xs font-black">{countdown}s</span>
          </div>

          <button
            onClick={triggerManualSync}
            className="flex items-center gap-1 text-[11px] text-sky-650 text-sky-600 bg-sky-50 hover:bg-sky-100 px-3 py-1 rounded transition-all focus:outline-none"
          >
            <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: "14s" }} />
            <span>立即更新</span>
          </button>
        </div>
      </div>


      {/* ==================== 2. TWO-COLUMN HIGH FIDELITY LAYOUT ==================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Hand: 配电房概况卡片 (4 Cols) */}
        <div className="xl:col-span-4 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-5 space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <span className="w-1 h-4 bg-sky-500 rounded-full inline-block"></span>
              <h3 className="text-xs font-black text-slate-700">配电房概况</h3>
            </div>

            {/* Header Identity Info */}
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">所属电站</span>
                <p className="text-xs font-black text-slate-800 leading-relaxed">
                  {station.name}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">主并网柜</span>
                  <p className="text-xs font-extrabold text-slate-700">1号低压出线并网主柜</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">运行工况</span>
                  <div className="flex items-center gap-1 text-xs font-extrabold text-emerald-600">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>系统状态正常</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Telemetry quick values */}
            <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <div className="text-center p-1.5 bg-white rounded border border-slate-100 shadow-2xs">
                <span className="text-[9px] text-slate-400 font-bold block">本月发电</span>
                <span className="text-xs font-black font-mono text-slate-700">32.6</span>
                <span className="text-[9px] text-slate-400 block font-mono">MWh</span>
              </div>
              <div className="text-center p-1.5 bg-white rounded border border-slate-100 shadow-2xs">
                <span className="text-[9px] text-slate-400 font-bold block">本月上网</span>
                <span className="text-xs font-black font-mono text-slate-700">148.1</span>
                <span className="text-[9px] text-slate-400 block font-mono">MWh</span>
              </div>
              <div className="text-center p-1.5 bg-white rounded border border-slate-100 shadow-2xs">
                <span className="text-[9px] text-slate-400 font-bold block">实时功率</span>
                <span className="text-xs font-black font-mono text-emerald-600">1.80</span>
                <span className="text-[9px] text-slate-400 block font-mono">kW</span>
              </div>
            </div>

            {/* Status list map matching requirements */}
            <div className="space-y-2 pt-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">设施模块及通信自检:</span>
              
              <div className="grid grid-cols-2 gap-2 text-xs">
                
                <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-150 flex items-center justify-between">
                  <span className="font-bold text-slate-600">边缘网关</span>
                  <span className="flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
                    在线
                  </span>
                </div>

                <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-150 flex items-center justify-between">
                  <span className="font-bold text-slate-600">发电多功能表</span>
                  <span className="flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
                    合闸
                  </span>
                </div>

                <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-150 flex items-center justify-between">
                  <span className="font-bold text-slate-600">上网关口表</span>
                  <span className="flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
                    通信中
                  </span>
                </div>

                <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-150 flex items-center justify-between">
                  <span className="font-bold text-slate-600">安防烟雾</span>
                  <span className="flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
                    无烟报警
                  </span>
                </div>

                <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-150 flex items-center justify-between">
                  <span className="font-bold text-slate-600">监控视频</span>
                  <span className="flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
                    推流正常
                  </span>
                </div>

                <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-150 flex items-center justify-between" title="防孤岛保护开关">
                  <span className="font-bold text-slate-600">防孤岛保护</span>
                  <span className="flex items-center gap-1 text-[10px] font-extrabold text-yellow-600 bg-yellow-50 px-1.5 py-0.2 rounded">
                    合闸使能
                  </span>
                </div>

                <div className="col-span-2 bg-slate-50/50 p-2.5 rounded-lg border border-slate-150 flex items-center justify-between">
                  <span className="font-bold text-slate-600">电能质量多功能网表</span>
                  <span className="flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
                    自检合格 (Class 0.5)
                  </span>
                </div>

              </div>
            </div>

            <div className="text-[10px] font-semibold text-slate-400 leading-relaxed bg-amber-50/60 p-3 rounded-lg border border-amber-100 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>注意：由于配电房采用红外/RS485双全工物理隔离，并网防孤岛装置将在失电及电网失衡状态下强制分闸。</span>
            </div>

          </div>
        </div>

        {/* Right Hand: 并网柜测温卡片 (8 Cols) */}
        <div className="xl:col-span-8 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-6 space-y-5">
            
            {/* Cab Header with dual filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 bg-rose-500 rounded-full inline-block"></span>
                <h3 className="text-xs font-black text-slate-700">并网柜测温监控 Matrix</h3>
              </div>

              {/* Filtering segmented Controls */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {/* View Filters 1: Sensors Scheme */}
                <div className="flex bg-slate-100 p-0.5 rounded border border-slate-200">
                  <button
                    onClick={() => setTempSchemaFilter("ALL")}
                    className={`px-2 py-1 rounded-sm text-[10px] font-bold transition-all ${
                      tempSchemaFilter === "ALL" ? "bg-white text-slate-800 shadow-2xs" : "text-slate-450 text-slate-500"
                    }`}
                  >
                    全部方式
                  </button>
                  <button
                    onClick={() => setTempSchemaFilter("有线PT100")}
                    className={`px-2 py-1 rounded-sm text-[10px] font-bold transition-all ${
                      tempSchemaFilter === "有线PT100" ? "bg-white text-slate-800 shadow-2xs" : "text-slate-550 text-slate-500"
                    }`}
                  >
                    有线PT100
                  </button>
                  <button
                    onClick={() => setTempSchemaFilter("无源无线")}
                    className={`px-2 py-1 rounded-sm text-[10px] font-bold transition-all ${
                      tempSchemaFilter === "无源无线" ? "bg-white text-slate-800 shadow-2xs" : "text-slate-550 text-slate-500"
                    }`}
                  >
                    无源无线
                  </button>
                </div>

                {/* View Filters 2: Grouping strategy */}
                <div className="flex bg-indigo-50 p-0.5 rounded border border-indigo-100">
                  <button
                    onClick={() => setTempGroupBy("position")}
                    className={`px-2.5 py-1 rounded-sm text-[10px] font-black transition-all ${
                      tempGroupBy === "position" ? "bg-indigo-650 bg-indigo-600 text-white shadow-2xs" : "text-indigo-600 hover:bg-white/50"
                    }`}
                  >
                    按位置展示
                  </button>
                  <button
                    onClick={() => setTempGroupBy("device")}
                    className={`px-2.5 py-1 rounded-sm text-[10px] font-black transition-all ${
                      tempGroupBy === "device" ? "bg-indigo-650 bg-indigo-600 text-white shadow-2xs" : "text-indigo-600 hover:bg-white/50"
                    }`}
                  >
                    按设备展示
                  </button>
                  <button
                    onClick={() => setTempGroupBy("status")}
                    className={`px-2.5 py-1 rounded-sm text-[10px] font-black transition-all ${
                      tempGroupBy === "status" ? "bg-indigo-650 bg-indigo-600 text-white shadow-2xs" : "text-indigo-600 hover:bg-white/50"
                    }`}
                  >
                    按告警状态
                  </button>
                </div>
              </div>
            </div>

            {/* RENDER MODE A: By position (进线/出线/其他) */}
            {tempGroupBy === "position" && (
              <div className="space-y-5">
                {/* Sub Group 1: 进线测温 */}
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded flex items-center justify-between">
                    <span>⚡ 进线端局部测温度 (PT100有线测温)</span>
                    <span className="text-[9px] text-slate-400 font-mono">10kV/400V 进线连接母口</span>
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredTempPoints.filter(p => p.location === "进线1").map((pt) => (
                      <div
                        key={pt.id}
                        onClick={() => setSelectedTempPoint(pt)}
                        className={`p-3 rounded-lg border transition-all cursor-pointer hover:shadow-sm hover:border-indigo-500 relative bg-slate-50/20 ${
                          pt.status === "warning" ? "border-amber-200 bg-amber-50/10" : "border-slate-100"
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1">
                          <span className="truncate max-w-[130px] text-slate-700">{pt.name}</span>
                          <span className="text-[9px] bg-slate-100 px-1 py-0.2 text-slate-450 text-slate-500 rounded">
                            {pt.scheme}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between mt-2">
                          <div className="flex items-baseline gap-0.5 font-mono">
                            <span className={`text-lg font-black ${
                              pt.status === "warning" ? "text-amber-600" : "text-slate-800"
                            }`}>{pt.temp.toFixed(1)}</span>
                            <span className="text-[10px] text-slate-400">℃</span>
                          </div>

                          <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${
                            pt.status === "warning"
                              ? "bg-amber-100 text-amber-700 animate-pulse"
                              : "bg-emerald-100 text-emerald-700"
                          }`}>
                            {pt.status === "warning" ? "预警" : "正常"}
                          </span>
                        </div>
                        <div className="text-[9px] text-slate-400 mt-1 flex justify-between font-mono">
                          <span>通道 1A2</span>
                          <span>上报: {pt.lastReport}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sub Group 2: 出线测温 */}
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded flex items-center justify-between">
                    <span>🔌 出线端并网连接测温</span>
                    <span className="text-[9px] text-indigo-400 font-mono">A/B/C 三相出线微动触点</span>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredTempPoints.filter(p => p.location === "出线").map((pt) => (
                      <div
                        key={pt.id}
                        onClick={() => setSelectedTempPoint(pt)}
                        className="p-3 rounded-lg border border-slate-100 bg-slate-50/20 transition-all cursor-pointer hover:shadow-sm hover:border-indigo-500"
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1">
                          <span className="truncate max-w-[130px] text-slate-700">{pt.name}</span>
                          <span className="text-[9px] bg-sky-50 px-1 py-0.2 text-indigo-650 text-indigo-600 rounded">
                            {pt.scheme}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between mt-2">
                          <div className="flex items-baseline gap-0.5 font-mono">
                            <span className="text-lg font-black text-slate-800">{pt.temp.toFixed(1)}</span>
                            <span className="text-[10px] text-slate-400">℃</span>
                          </div>

                          <span className="text-[9px] px-1.5 py-0.2 rounded-full font-bold bg-emerald-100 text-emerald-700">
                            正常
                          </span>
                        </div>
                        <div className="text-[9px] text-slate-400 mt-1 flex justify-between font-mono">
                          <span>通道 2C1</span>
                          <span>上报: {pt.lastReport}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sub Group 3: 其他无线测点 */}
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded flex items-center justify-between">
                    <span>📡 其他无源无线测温点 (CT电磁自感应供电)</span>
                    <span className="text-[9px] text-emerald-500 font-mono">母排/动静触头氧化面</span>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredTempPoints.filter(p => p.location === "其他无线测点").map((pt) => (
                      <div
                        key={pt.id}
                        onClick={() => setSelectedTempPoint(pt)}
                        className={`p-3 rounded-lg border transition-all cursor-pointer hover:shadow-sm hover:border-indigo-500 relative bg-slate-50/20 ${
                          pt.status === "warning" ? "border-amber-250 border-amber-300 bg-amber-50/20" : "border-slate-100"
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1">
                          <span className="truncate max-w-[130px] text-slate-700">{pt.name}</span>
                          <span className="text-[9px] bg-amber-50 px-1 py-0.2 text-amber-700 rounded font-bold">
                            CT自感应
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between mt-2">
                          <div className="flex items-baseline gap-0.5 font-mono">
                            <span className={`text-lg font-black ${
                              pt.status === "warning" ? "text-amber-600 font-extrabold animate-pulse" : "text-slate-800"
                            }`}>{pt.temp.toFixed(1)}</span>
                            <span className="text-[10px] text-slate-400">℃</span>
                          </div>

                          <div className="flex flex-col items-end">
                            <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${
                              pt.status === "warning" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                            }`}>
                              {pt.status === "warning" ? "预警 (超标)" : "正常"}
                            </span>
                          </div>
                        </div>
                        <div className="text-[9px] text-slate-400 mt-1 flex justify-between font-mono">
                          <span className="flex items-center gap-0.5 text-[8px] text-emerald-600">
                            <Battery className="w-2.5 h-2.5 rotate-90" /> CT储能充足
                          </span>
                          <span>上报: {pt.lastReport}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* RENDER MODE B: By device (柜面1/分段端子) */}
            {tempGroupBy === "device" && (
              <div className="space-y-4">
                <div className="border border-slate-150 rounded-lg overflow-hidden text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100 text-[10px]">
                        <th className="p-3">关联设备防区</th>
                        <th className="p-3">测点名称</th>
                        <th className="p-3">采集方案</th>
                        <th className="p-3 text-right">当前温度</th>
                        <th className="p-3 text-center">当前工况</th>
                        <th className="p-3 text-right">重连更新</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-155 divide-slate-100 font-medium text-slate-700">
                      {filteredTempPoints.map((pt) => (
                        <tr
                          key={pt.id}
                          onClick={() => setSelectedTempPoint(pt)}
                          className={`hover:bg-slate-50 cursor-pointer transition-colors ${
                            pt.status === "warning" ? "bg-amber-50/20" : ""
                          }`}
                        >
                          <td className="p-3 font-bold text-slate-800">{pt.location}</td>
                          <td className="p-3">{pt.name}</td>
                          <td className="p-3">
                            <span className="px-1.5 py-0.5 bg-slate-100 text-[10px] text-slate-500 rounded">
                              {pt.scheme}
                            </span>
                          </td>
                          <td className={`p-3 text-right font-mono font-black ${
                            pt.status === "warning" ? "text-amber-600" : ""
                          }`}>{pt.temp.toFixed(1)}℃</td>
                          <td className="p-3 text-center">
                            <span className={`px-2 py-0.5 text-[9px] rounded-full font-bold ${
                              pt.status === "warning" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                            }`}>
                              {pt.status === "warning" ? "温度偏高" : "合格"}
                            </span>
                          </td>
                          <td className="p-3 text-right font-mono text-slate-400 text-[10px]">{pt.lastReport}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* RENDER MODE C: By alarm level (异常在前) */}
            {tempGroupBy === "status" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Category 1: Warnings/Alarms */}
                  <div className="col-span-1 md:col-span-3">
                    <h5 className="text-[10px] font-black text-amber-600 uppercase tracking-widest bg-amber-50 px-3 py-1.5 rounded-md mb-2 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      已触发局部过密升温预警 ({filteredTempPoints.filter(p => p.status === "warning").length})
                    </h5>
                  </div>
                  
                  {filteredTempPoints.filter(p => p.status === "warning").map((pt) => (
                    <div
                      key={pt.id}
                      onClick={() => setSelectedTempPoint(pt)}
                      className="p-3.5 rounded-xl border border-amber-300 bg-amber-50/30 transition-all cursor-pointer shadow-2xs hover:shadow-xs relative"
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold text-amber-800">
                        <span>{pt.name}</span>
                        <span className="px-1.5 py-0.2 bg-amber-500 text-white rounded text-[8px] font-black">预警</span>
                      </div>
                      <div className="flex items-baseline gap-1 mt-3">
                        <span className="text-2xl font-mono font-black text-amber-600 animate-pulse">{pt.temp.toFixed(1)}</span>
                        <span className="text-xs text-amber-500 font-bold">℃</span>
                      </div>
                      <p className="text-[10px] text-amber-700 font-semibold mt-2 bg-white/95 p-1.5 rounded border border-amber-200">
                        提示：电连接阻抗升高，已超越 70℃ 限温阈值 (10s轮询诊断)
                      </p>
                    </div>
                  ))}

                  {/* Category 2: Normals */}
                  <div className="col-span-1 md:col-span-3 pt-2">
                    <h5 className="text-[10px] font-black text-emerald-650 text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1.5 rounded-md mb-2 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      运行温度良好工况合格 ({filteredTempPoints.filter(p => p.status === "normal").length})
                    </h5>
                  </div>

                  {filteredTempPoints.filter(p => p.status === "normal").slice(0, 6).map((pt) => (
                    <div
                      key={pt.id}
                      onClick={() => setSelectedTempPoint(pt)}
                      className="p-3 rounded-lg border border-slate-100 bg-slate-50/20 hover:border-slate-350 hover:border-indigo-500 cursor-pointer text-xs"
                    >
                      <div className="flex justify-between items-center text-slate-500 font-bold">
                        <span className="truncate max-w-[130px]">{pt.name}</span>
                        <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-1 py-0.2 rounded">OK</span>
                      </div>
                      <div className="text-base font-black font-mono text-slate-700 mt-2">{pt.temp.toFixed(1)}℃</div>
                    </div>
                  ))}

                  <div className="col-span-1 md:col-span-3 text-center py-2">
                    <span className="text-[10px] text-slate-400 font-semibold">出于屏幕可视限制，已省略其余正常状态测点。详情请转有线与无线视图查看。</span>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom alert rule threshold config match */}
            <div className="bg-sky-50 border border-sky-200/60 rounded-lg p-3 text-xs flex justify-between items-center flex-wrap gap-3">
              <div className="flex items-center gap-2 text-sky-700">
                <Info className="w-4 h-4 text-sky-550 text-sky-500" />
                <span className="font-bold">报警规则配置: 触点/断路组温度 超过 80.00℃ 触发一级红色最高限制，重合熔丝告警。</span>
              </div>
              <button
                onClick={() => alert("目前用户为 [配电管理员]，已锁定系统阈值配置，请勿跨级修改。")}
                className="text-[11px] font-bold text-sky-655 text-sky-600 hover:underline"
              >
                配置阈值说明
              </button>
            </div>

          </div>
        </div>

      </div>


      {/* ==================== 3. THREE PHASE IMBALANCE DATA & METER COMPLEX ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: 三相不平衡度数据卡片 (7 cols) */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-5 space-y-4 h-full flex flex-col justify-between">
            
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-1 h-4 bg-indigo-500 rounded-full inline-block"></span>
                  <h3 className="text-xs font-black text-slate-700">三相工况不平衡度测量数据</h3>
                </div>
                <span className="text-[10px] font-mono bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-bold">自适应计算值</span>
              </div>

              {/* Table conforming to requirements */}
              <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
                <table className="w-full text-center border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 text-[10px]">
                      <th className="p-3 text-left pl-4">采集物理参数项目</th>
                      <th className="p-3 text-indigo-600 font-extrabold">A相</th>
                      <th className="p-3 text-violet-600 font-extrabold">B相</th>
                      <th className="p-3 text-sky-600 font-extrabold">C相</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-semibold text-slate-700 font-mono">
                    
                    <tr>
                      <td className="p-3 text-left pl-4 font-sans text-slate-450 text-slate-500">工作相电压 (V)</td>
                      <td className="p-3">217.90</td>
                      <td className="p-3">220.50</td>
                      <td className="p-3">227.30</td>
                    </tr>

                    <tr>
                      <td className="p-3 text-left pl-4 font-sans text-slate-450 text-slate-500">工作相电流 (A)</td>
                      <td className="p-3">2.86</td>
                      <td className="p-3">3.28</td>
                      <td className="p-3">2.83</td>
                    </tr>

                    <tr>
                      <td className="p-3 text-left pl-4 font-sans text-slate-450 text-slate-500">有功功率 (kW)</td>
                      <td className="p-3 text-emerald-600">0.72</td>
                      <td className="p-3 text-emerald-600">0.84</td>
                      <td className="p-3 text-emerald-600">0.76</td>
                    </tr>

                    <tr>
                      <td className="p-3 text-left pl-4 font-sans text-slate-450 text-slate-500">无功功率 (kvar)</td>
                      <td className="p-3 text-indigo-500">0.12</td>
                      <td className="p-3 text-indigo-500">0.15</td>
                      <td className="p-3 text-indigo-500">0.13</td>
                    </tr>

                    <tr>
                      <td className="p-3 text-left pl-4 font-sans text-slate-450 text-slate-500">相位功率因数 (PF)</td>
                      <td className="p-3">0.9570</td>
                      <td className="p-3">0.9580</td>
                      <td className="p-3">0.9560</td>
                    </tr>

                  </tbody>
                </table>
              </div>
            </div>

            {/* Imbalance rates & thresholds definitions below table */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-150">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">三相不平衡度计算</span>
                <div className="flex gap-4">
                  <div>
                    <span className="text-[10px] text-slate-500 block">电流不平衡率:</span>
                    <span className="text-sm font-black font-mono text-indigo-650 text-indigo-600">6.83%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">电压不平衡率:</span>
                    <span className="text-sm font-black font-mono text-sky-655 text-sky-650 text-sky-600">0.89%</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1 text-[10px] text-slate-500 leading-relaxed border-l border-slate-200 pl-3 md:pl-4">
                <div className="flex items-center gap-1 font-bold text-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>状态评估: 三相工况极好 (满足国标)</span>
                </div>
                <p className="text-slate-400 mt-1">
                  依据 GB/T 15543 标准，电流正常范围应不超过 15%，电压偏移值应不超过 2.0% 的动态波动。
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Right Side: 多功能结算电表 (5 cols) */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-5 space-y-4 h-full flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-1 h-4 bg-amber-500 rounded-full inline-block"></span>
                  <h3 className="text-xs font-black text-slate-700">防干扰多回路电表读数</h3>
                </div>

                {/* Electrometer Switch tabs */}
                <div className="flex bg-slate-100 p-0.5 rounded border border-slate-200 text-[10px]">
                  <button
                    onClick={() => setMeterActiveTab("generation")}
                    className={`px-3 py-1 font-black rounded-sm transition-all ${
                      meterActiveTab === "generation" ? "bg-white text-slate-900 shadow-3xs" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    1. 发电表
                  </button>
                  <button
                    onClick={() => setMeterActiveTab("export")}
                    className={`px-3 py-1 font-black rounded-sm transition-all ${
                      meterActiveTab === "export" ? "bg-white text-slate-900 shadow-3xs" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    2. 上网表
                  </button>
                </div>
              </div>

              {/* Meter active content displays block */}
              {meterActiveTab === "generation" ? (
                <div className="space-y-4 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">正向总有功电能</span>
                    <span className="text-base font-black font-mono text-slate-800">4,281.45 kWh</span>
                  </div>

                  {/* Sharp Peak Flat Valley details */}
                  <div className="bg-slate-50/70 rounded-lg p-3 border border-slate-100 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs font-bold text-slate-600">
                    <div className="flex justify-between border-b border-slate-200/40 pb-1">
                      <span className="text-slate-400">⚡ 尖峰电量:</span>
                      <span className="font-mono text-amber-600">1,202.40 kWh</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200/40 pb-1">
                      <span className="text-slate-400">☀️ 高峰电量:</span>
                      <span className="font-mono text-slate-700">1,455.10 kWh</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 border-none">☕ 平期电量:</span>
                      <span className="font-mono text-slate-700">1,104.95 kWh</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 border-none">🌙 谷期电量:</span>
                      <span className="font-mono text-emerald-650 text-emerald-600">519.00 kWh</span>
                    </div>
                  </div>

                  {/* Reverse Active Power */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-[11px] font-bold text-slate-400">反向总有功电能</span>
                    <span className="text-xs font-bold font-mono text-slate-500">1.12 kWh</span>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-1 text-[9px] text-slate-400 font-semibold font-mono text-center">
                    <div>反向尖: <span className="font-black">0.2</span></div>
                    <div>反向峰: <span className="font-black">0.3</span></div>
                    <div>反向平: <span className="font-black">0.4</span></div>
                    <div>反向谷: <span className="font-black">0.2</span></div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">正向总有功上网电能</span>
                    <span className="text-base font-black font-mono text-sky-655 text-sky-650 text-sky-600">1,821.90 kWh</span>
                  </div>

                  {/* Sharp Peak Flat Valley details for Export meter */}
                  <div className="bg-sky-50/30 rounded-lg p-3 border border-sky-100 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs font-bold text-slate-650">
                    <div className="flex justify-between border-b border-slate-200/40 pb-1">
                      <span className="text-slate-400">⚡ 尖峰上网:</span>
                      <span className="font-mono text-amber-600">450.12 kWh</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200/40 pb-1">
                      <span className="text-slate-400">☀️ 高峰上网:</span>
                      <span className="font-mono text-slate-700">710.20 kWh</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">☕ 平期上网:</span>
                      <span className="font-mono text-slate-700">421.58 kWh</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">🌙 谷期上网:</span>
                      <span className="font-mono text-emerald-650 text-emerald-600">240.00 kWh</span>
                    </div>
                  </div>

                  {/* Reverse Export Active */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-[11px] font-bold text-slate-400">反向总有功上网电能</span>
                    <span className="text-xs font-bold font-mono text-slate-500">0.05 kWh</span>
                  </div>

                  <div className="grid grid-cols-4 gap-1 text-[9px] text-slate-400 font-semibold font-mono text-center">
                    <div>反向尖: <span className="font-black">0.0</span></div>
                    <div>反向峰: <span className="font-black">0.0</span></div>
                    <div>反向平: <span className="font-black">0.05</span></div>
                    <div>反向谷: <span className="font-black">0.0</span></div>
                  </div>
                </div>
              )}
            </div>

            {/* Static specifications footer summary */}
            <div className="bg-slate-50 border border-slate-150 p-2.5 rounded text-[10px] text-slate-500 font-semibold space-y-1 mt-auto">
              <div className="flex justify-between">
                <span>抄表通讯协议:</span>
                <span className="text-slate-700">DL/T 645 红外远红光抄表</span>
              </div>
              <div className="flex justify-between">
                <span>计量表级精度:</span>
                <span className="text-indigo-600 font-bold">0.2S级高精度双向</span>
              </div>
              <div className="flex justify-between">
                <span>电能最近读取:</span>
                <span className="text-slate-700 font-mono">2026-05-28 19:10:00</span>
              </div>
            </div>

          </div>
        </div>

      </div>


      {/* ==================== 4. POWER QUALITY (HARMONIC SPECTRUM ETC) & SECURITY ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: 电能质量卡片 (7 cols) */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-5 space-y-4">
            
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 bg-teal-500 rounded-full inline-block"></span>
                <h3 className="text-xs font-black text-slate-700">电能质量多回路诊断 analysis</h3>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] font-black text-emerald-600">THD超标评估: 良好</span>
              </div>
            </div>

            {/* Core indicators row */}
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="p-2 bg-slate-50 rounded border border-slate-100">
                <span className="text-[9px] text-slate-400 block font-bold">总谐波畸变 THDu</span>
                <span className="text-sm font-black font-mono text-slate-800">1.25 %</span>
                <span className="text-[8px] text-emerald-600 block">(限值 5.0%)</span>
              </div>
              <div className="p-2 bg-slate-50 rounded border border-slate-100">
                <span className="text-[9px] text-slate-400 block font-bold">总谐波畸变 THDi</span>
                <span className="text-sm font-black font-mono text-slate-800">3.40 %</span>
                <span className="text-[8px] text-emerald-600 block">(健康安全)</span>
              </div>
              <div className="p-2 bg-slate-50 rounded border border-slate-100">
                <span className="text-[9px] text-slate-400 block font-bold">系统稳态频率</span>
                <span className="text-sm font-black font-mono text-slate-800">50.02 Hz</span>
                <span className="text-[8px] text-slate-400 block">±0.05 Hz</span>
              </div>
              <div className="p-2 bg-slate-50 rounded border border-slate-100">
                <span className="text-[9px] text-slate-400 block font-bold">当月最大需量</span>
                <span className="text-sm font-black font-mono text-slate-800">3.52 kW</span>
                <span className="text-[8px] text-slate-450 text-slate-500 block">发生于 05-18</span>
              </div>
            </div>

            {/* Custom interactive Mock Harmonic Spec chart (Native SVG path bar charts) */}
            <div className="space-y-2 pt-1">
              <div className="flex justify-between text-[10px] font-bold text-slate-400">
                <span>各次工作高频电压谐波含有率 (%)</span>
                <span className="text-indigo-600">2-31次奇次极值</span>
              </div>

              {/* Harmonic Bar chart SVG */}
              <div className="relative pt-2 h-28 border border-slate-100 bg-slate-50/50 rounded-lg p-2 flex items-end justify-between px-6">
                {[
                  { order: 1, val: 100, label: "基波" },
                  { order: 3, val: 1.15, label: "3次" },
                  { order: 5, val: 0.95, label: "5次" },
                  { order: 7, val: 0.85, label: "7次" },
                  { order: 9, val: 0.35, label: "9次" },
                  { order: 11, val: 0.52, label: "11次" },
                  { order: 13, val: 0.44, label: "13次" },
                  { order: 15, val: 0.12, label: "15次" },
                  { order: 17, val: 0.18, label: "17次" },
                  { order: 19, val: 0.22, label: "19次" },
                  { order: 21, val: 0.08, label: "21次" }
                ].map((item) => {
                  const maxVal = 100;
                  const barHeight = item.order === 1 ? 40 : (item.val / 2) * 55; // visual compression
                  
                  return (
                    <div key={item.order} className="flex flex-col items-center flex-1 max-w-[24px] group relative cursor-help">
                      
                      {/* Interactive Tooltip values inside chart */}
                      <div className="absolute -top-10 scale-90 z-20 bg-slate-900 border border-slate-800 text-white p-1 px-1.5 rounded text-[8px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all pointer-events-none text-center">
                        <div>{item.label}</div>
                        <div className="font-bold text-indigo-300">{item.val}%</div>
                      </div>

                      <div
                        className={`w-2.5 rounded-t-sm transition-all duration-300 ${
                          item.order === 1 ? "bg-slate-400" : "bg-indigo-500 hover:bg-sky-500"
                        }`}
                        style={{ height: `${Math.max(barHeight, 4)}px` }}
                      ></div>
                      <span className="text-[7px] text-slate-405 text-slate-500 font-bold transform scale-90 mt-1">
                        {item.order}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

        {/* Right Side: 安防与保护装置 (5 cols) */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-5 space-y-4 h-full flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-1 h-4 bg-zinc-650 bg-slate-600 rounded-full inline-block"></span>
                  <h3 className="text-xs font-black text-slate-700">安防报警与防孤岛保护</h3>
                </div>
                <Shield className="w-4 h-4 text-slate-400 shrink-0" />
              </div>

              {/* Status matrix boxes */}
              <div className="space-y-3 pt-2 text-xs">
                
                {/* Smoke detector */}
                <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-150">
                  <div className="flex items-center gap-2 font-bold text-slate-700">
                    <Flame className="w-4 h-4 text-orange-500 shrink-0" />
                    <span>温感烟雾探测</span>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 font-bold text-[10px] rounded-full">
                    探测正常
                  </span>
                </div>

                {/* CCTV Camera viewer trigger */}
                <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-150">
                  <div className="flex items-center gap-2 font-bold text-slate-700">
                    <Video className="w-4 h-4 text-sky-500 shrink-0" />
                    <span>配电房防暴监控</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-emerald-600 font-bold">在线</span>
                    <button
                      onClick={() => setShowVideoModal(true)}
                      className="flex items-center gap-1 text-[10px] font-black bg-sky-655 text-sky-600 hover:text-sky-700 hover:underline px-2 py-1 rounded bg-sky-50 border border-sky-100 transition-all focus:outline-none"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>查看视频</span>
                    </button>
                  </div>
                </div>

                {/* Anti islanding device */}
                <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-150">
                  <div className="flex items-center gap-2 font-bold text-slate-700">
                    <Activity className="w-4 h-4 text-indigo-500 shrink-0" />
                    <span>防孤岛保护装置</span>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 font-bold text-[10px] rounded-full">
                    合闸正常运行
                  </span>
                </div>

              </div>

              {/* Event Logs list */}
              <div className="space-y-1.5 pt-3">
                <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">自检动作事件记录 (近期)</span>
                <div className="space-y-1 text-[10px] font-medium text-slate-500">
                  <div className="flex justify-between bg-slate-50 p-1 rounded font-mono">
                    <span className="font-sans text-slate-600">防孤岛保护开关自检跳合闸正常</span>
                    <span>18:10:04</span>
                  </div>
                  <div className="flex justify-between bg-slate-50 p-1 rounded font-mono">
                    <span className="font-sans text-slate-600">红外监控摄像头断流重连正常</span>
                    <span>15:44:22</span>
                  </div>
                  <div className="flex justify-between bg-slate-50 p-1 rounded font-mono">
                    <span className="font-sans text-slate-600">烟雾温度综合测试通过</span>
                    <span>09:20:10</span>
                  </div>
                </div>
              </div>

            </div>

            <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-[10px] text-slate-400">
              <span>安防合闸校验期效: 2026-11-20</span>
              <span className="text-slate-500 font-bold">Class A 等级</span>
            </div>

          </div>
        </div>

      </div>


      {/* ========================================================================= */}
      {/* ==================== SCREEN POPUP DIALOG MODAL LAYERS ==================== */}
      {/* ========================================================================= */}

      {/* MODAL 1: CAMERA LIVE VIDEO PLAYBACK */}
      {showVideoModal && (
        <div className="fixed inset-0 bg-slate-905 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-zoom-in">
            
            {/* Modal Title bar */}
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping shrink-0"></span>
                <span className="text-xs font-black tracking-wider">配电房CCTV并网柜监控 🎥 LIVE</span>
              </div>
              <button
                onClick={() => setShowVideoModal(false)}
                className="text-slate-400 hover:text-white transition-colors focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Canvas Sandbox */}
            <div className="bg-slate-950 p-8 flex flex-col items-center justify-center relative aspect-video">
              
              {/* Overlay dynamic scanning overlay info */}
              <div className="absolute top-4 left-4 text-emerald-400 font-mono text-[10px] space-y-1 bg-black/40 p-2.5 rounded border border-emerald-500/20 z-10 select-none">
                <div>FPS: 25.0 / H264</div>
                <div>CAM_01_FEED_OK</div>
                <div>PAN/TILT: {cameraAngle}</div>
                <div>UTC TIME: {new Date().toISOString()}</div>
              </div>

              {/* Watermark Logo */}
              <div className="absolute bottom-4 right-4 text-white/30 text-xs font-black tracking-wider select-none z-10 bg-black/3 px-2 py-1 rounded">
                光曜智慧运营监视
              </div>

              {/* Simulated industrial schematic feed vector display inside CCTV */}
              <div className="w-full h-full flex flex-col items-center justify-center border-2 border-emerald-500/20 rounded relative overflow-hidden bg-[#0c1f10]/80">
                
                {/* Schematic lines */}
                <svg className="absolute inset-0 w-full h-full opacity-35" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#10b981" strokeWidth="0.5"/>
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>

                {/* Animated Scanner Lines */}
                <div className="absolute inset-x-0 h-0.5 bg-emerald-500/60 top-0 animate-bounce" style={{ animationDuration: "6s" }}></div>

                {/* Mock physical rendering */}
                <div className="text-center relative z-10 space-y-3 p-4">
                  <div className="w-20 h-20 bg-slate-900 border border-slate-700 mx-auto rounded-lg flex items-center justify-center text-slate-500 flex-col gap-1">
                    <Thermometer className="w-8 h-8 text-rose-500 animate-pulse" />
                    <span className="text-[8px] text-slate-400 font-bold font-mono">1号低压 cabinet</span>
                  </div>
                  <div>
                    <h4 className="text-[13px] font-black text-emerald-300">宁波低压并网 1 号柜视频监视组</h4>
                    <p className="text-[9px] text-emerald-500 mt-1">红外夜视热像融合 · 自动测温状态良好</p>
                  </div>
                </div>

              </div>

            </div>

            {/* Tilt controls footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                PTZ 云台转角切换:
              </span>

              <div className="flex gap-2">
                {cctvViews.map((v) => (
                  <button
                    key={v}
                    onClick={() => setCameraAngle(v)}
                    className={`px-2.5 py-1 text-[10px] font-extrabold rounded border transition-all ${
                      cameraAngle === v
                        ? "bg-slate-900 border-slate-900 text-white"
                        : "bg-white border-slate-205 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}


      {/* MODAL 2: DETAILED TEMPERATURE POINT ANALYSIS OVERLAY */}
      {selectedTempPoint && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-zoom-in">
            
            {/* Modal Title */}
            <div className={`p-4 text-white flex items-center justify-between ${
              selectedTempPoint.status === "warning" ? "bg-amber-600" : "bg-sky-600"
            }`}>
              <div className="flex gap-1.5 items-center text-xs font-black">
                <Thermometer className="w-4 h-4" />
                <span>测温探头监控趋势: {selectedTempPoint.name}</span>
              </div>
              <button
                onClick={() => setSelectedTempPoint(null)}
                className="text-white/80 hover:text-white focus:outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Info Metrics body */}
            <div className="p-5 space-y-4">
              
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">当前读数</span>
                  <p className="text-xl font-mono font-black text-slate-800 mt-1">{selectedTempPoint.temp}℃</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">采集探头类型</span>
                  <p className="text-xs font-black text-slate-700 mt-2">{selectedTempPoint.scheme}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">上报回路通道</span>
                  <p className="text-xs font-bold text-indigo-650 text-slate-600 mt-1">CH_02_MODBUS</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">测探时效状态</span>
                  <p className={`text-xs font-black mt-1 ${
                    selectedTempPoint.status === "warning" ? "text-amber-600 font-extrabold" : "text-emerald-600"
                  }`}>{selectedTempPoint.status === "warning" ? "升温偏差过高" : "合格"}</p>
                </div>
              </div>

              {/* Dynamic static mini history chart */}
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">近 6 小时工作温度负荷走势:</span>
                
                {/* SVG path trending */}
                <div className="h-24 bg-slate-50 border border-slate-150 rounded flex flex-col justify-end p-2 relative">
                  
                  {/* Values lines */}
                  <div className="absolute top-1 right-2 text-[8px] font-mono text-slate-400">
                    上限报警临界 80.0℃
                  </div>

                  {/* Tiny simulated path */}
                  <div className="absolute inset-x-4 top-6 bottom-4">
                    <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                      {/* Warning boundary line */}
                      <line x1="0" y1="5" x2="100" y2="5" stroke="#f43f5e" strokeWidth="0.5" strokeDasharray="2,2" />
                      
                      {/* Dynamic green temperature trace trend */}
                      <path
                        d={selectedTempPoint.status === "warning" 
                          ? "M 0 25 L 20 22 L 40 20 L 60 17 L 80 12 L 100 6" 
                          : "M 0 24 L 20 23 L 40 24 L 60 21 L 80 23 L 100 22"}
                        fill="none"
                        stroke={selectedTempPoint.status === "warning" ? "#d97706" : "#0284c7"}
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>

                  {/* Hourly tick logs */}
                  <div className="flex justify-between text-[8px] font-mono font-bold text-slate-400 px-2 mt-4 z-10 bg-slate-50 pt-1 border-t border-slate-100">
                    <span>14:00</span>
                    <span>15:00</span>
                    <span>16:00</span>
                    <span>17:00</span>
                    <span>18:00</span>
                    <span>19:00</span>
                  </div>
                </div>
              </div>

              {/* Alert threshold rule checklist */}
              <div className="text-[10px] text-slate-500 bg-slate-50 border border-slate-150 p-3 rounded-lg leading-relaxed">
                <span className="font-bold text-slate-700 block">故障排查操作建议:</span>
                {selectedTempPoint.status === "warning" ? (
                  <p className="text-amber-800 mt-1 font-semibold">
                    请调派运维人员携带红外热成像测温枪对 [{selectedTempPoint.location}] 的连接接触母角端子进行螺栓加固紧固，防范由于接触电阻过大诱发弧光火花。
                  </p>
                ) : (
                  <p className="text-slate-400 mt-1">
                    当前测温阻值读数和波形平稳。采集器通过电磁感应CT供电，无机械振动风险，工作良好。
                  </p>
                )}
              </div>

            </div>

            {/* Modal action */}
            <div className="bg-slate-55 bg-slate-100 p-3 border-t border-slate-150 text-right">
              <button
                onClick={() => setSelectedTempPoint(null)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 border border-slate-300 text-white text-xs font-bold rounded transition-all focus:outline-none"
              >
                确定并关闭
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
