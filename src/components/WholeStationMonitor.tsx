/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { StationConfig, AlarmItem } from "../types";
import {
  Search,
  SlidersHorizontal,
  Clock,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Thermometer,
  Zap,
  Power,
  BarChart3,
  ListTodo,
  TrendingDown,
  Info,
  Activity
} from "lucide-react";

// Rich Mock Stations matching the visual style of the reference image
export interface FullStationData {
  id: string;
  name: string;
  type: "工商业屋顶" | "自发自用余电上网" | "全额上网";
  maxTemp: number | null; // null represents '--'
  currentImbalance: number | null;
  voltageImbalance: number | null;
  currentPower: number; // kW
  monthlyEnergy: number; // kWh
  isOnline: boolean;
  hasAlarm: boolean;
  alarmLevel?: "warning" | "error";
  alarmMessage?: string;
  offlineDeviceCount: number;
}

const mockFullStations: FullStationData[] = [
  {
    id: "ST-港龙",
    name: "港龙仓储有限公司",
    type: "工商业屋顶",
    maxTemp: null,
    currentImbalance: null,
    voltageImbalance: null,
    currentPower: 0.0,
    monthlyEnergy: 0.0,
    isOnline: true,
    hasAlarm: false,
    offlineDeviceCount: 0,
  },
  {
    id: "ST-WQ0001",
    name: "WQ0001宁波奉化明营金属贸易有限公司",
    type: "工商业屋顶",
    maxTemp: 38.6,
    currentImbalance: 2.1,
    voltageImbalance: 0.15,
    currentPower: 120.5,
    monthlyEnergy: 8421.5,
    isOnline: true,
    hasAlarm: false,
    offlineDeviceCount: 0,
  },
  {
    id: "ST-WQ0002",
    name: "WQ0002宁波铁民机械有限公司",
    type: "自发自用余电上网",
    maxTemp: 84.5, // 异常高温
    currentImbalance: 14.2, // 接近异常
    voltageImbalance: 1.15,
    currentPower: 445.0,
    monthlyEnergy: 24192.0,
    isOnline: true,
    hasAlarm: true,
    alarmLevel: "error",
    alarmMessage: "B相连接点温度异常过高 (84.5℃)",
    offlineDeviceCount: 1,
  },
  {
    id: "ST-WQ0003",
    name: "WQ0003宁波勇盛精密机械制造有限公司",
    type: "自发自用余电上网",
    maxTemp: 46.1,
    currentImbalance: 18.5, // 电流不平衡
    voltageImbalance: 0.8,
    currentPower: 156.2,
    monthlyEnergy: 9842.1,
    isOnline: true,
    hasAlarm: true,
    alarmLevel: "warning",
    alarmMessage: "A/C相三相负载电流不平衡度超标 (18.5%)",
    offlineDeviceCount: 0,
  },
  {
    id: "ST-WQ0005",
    name: "WQ0005宁波市恒辉盛业过滤科技有限公司",
    type: "工商业屋顶",
    maxTemp: 35.8,
    currentImbalance: 1.8,
    voltageImbalance: 0.3,
    currentPower: 0.0,
    monthlyEnergy: 4512.2,
    isOnline: false, // 设备离线
    hasAlarm: true,
    alarmLevel: "warning",
    alarmMessage: "监控通信采集器离线",
    offlineDeviceCount: 4,
  },
  {
    id: "ST-WQ0006",
    name: "WQ0006宁波奉化卓越金属制品有限公司",
    type: "工商业屋顶",
    maxTemp: 41.5,
    currentImbalance: 2.4,
    voltageImbalance: 0.4,
    currentPower: 88.0,
    monthlyEnergy: 5618.3,
    isOnline: true,
    hasAlarm: false,
    offlineDeviceCount: 0,
  },
  {
    id: "ST-东兴村",
    name: "宁波海曙区鄞江镇东兴村股份经济合作社",
    type: "全额上网",
    maxTemp: 36.4,
    currentImbalance: 1.2,
    voltageImbalance: 0.25,
    currentPower: 180.0,
    monthlyEnergy: 15402.5,
    isOnline: true,
    hasAlarm: false,
    offlineDeviceCount: 0,
  },
  {
    id: "ST-慈溪",
    name: "慈溪市龙宇电子配件有限公司",
    type: "工商业屋顶",
    maxTemp: 45.8,
    currentImbalance: 16.5, // 异常电流不平衡
    voltageImbalance: 0.6,
    currentPower: 64.2,
    monthlyEnergy: 3820.0,
    isOnline: true,
    hasAlarm: true,
    alarmLevel: "warning",
    alarmMessage: "逆变输出A、B侧电流不平衡偏大",
    offlineDeviceCount: 0,
  },
  {
    id: "ST-余姚",
    name: "余姚华星塑料成型模具厂",
    type: "自发自用余电上网",
    maxTemp: 76.2, // 温度异常
    currentImbalance: 3.5,
    voltageImbalance: 1.62, // 电压不平衡
    currentPower: 210.0,
    monthlyEnergy: 14780.0,
    isOnline: true,
    hasAlarm: true,
    alarmLevel: "warning",
    alarmMessage: "进线变压器电压不平衡度告警 (1.62%)",
    offlineDeviceCount: 0,
  },
];

interface WholeStationMonitorProps {
  onSelectStation: (stationId: string) => void;
}

export default function WholeStationMonitor({ onSelectStation }: WholeStationMonitorProps) {
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<"ALL" | "工商业屋顶" | "自发自用余电上网" | "全额上网">("ALL");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<
    "ALL" | "温度异常" | "电流不平衡" | "电压不平衡" | "设备离线" | "有告警"
  >("ALL");

  // Timer simulation countdown stats
  const [countdown, setCountdown] = useState(20);
  const [updateTime, setUpdateTime] = useState("2026-05-28 17:14:00");
  const [listUpdateTime, setListUpdateTime] = useState("2026-05-28 17:14:00");

  // Active tooltip hover states
  const [tempChartHover, setTempChartHover] = useState<string | null>(null);
  const [imbalanceHover, setImbalanceHover] = useState<string | null>(null);
  const [offlineHover, setOfflineHover] = useState<string | null>(null);

  // Auto-refresh countdown effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          const now = new Date();
          const timeStr = now.toLocaleDateString("zh-CN") + " " + now.toTimeString().split(" ")[0];
          setUpdateTime(timeStr);
          setListUpdateTime(timeStr);
          return 20;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleManualRefresh = () => {
    const now = new Date();
    const timeStr = now.toLocaleDateString("zh-CN") + " " + now.toTimeString().split(" ")[0];
    setUpdateTime(timeStr);
    setListUpdateTime(timeStr);
    setCountdown(20);
  };

  // Compute stats card values dynamically
  const totalScaleNumber = 234;
  const totalCapacityMWp = 103.90;
  
  // Dynamic power total for the visible mock list
  const activePowerTotal = mockFullStations.reduce((sum, st) => sum + st.currentPower, 0) / 1000; // converted to MW

  const alarmCount = mockFullStations.filter((st) => st.hasAlarm).length;
  const onlineCount = mockFullStations.filter((st) => st.isOnline).length;
  const offlineCount = mockFullStations.filter((st) => !st.isOnline).length;

  const tempAnomalyCount = mockFullStations.filter((st) => st.maxTemp && st.maxTemp >= 70).length;
  const currentAnomalyCount = mockFullStations.filter((st) => st.currentImbalance && st.currentImbalance >= 15).length;
  const voltageAnomalyCount = mockFullStations.filter((st) => st.voltageImbalance && st.voltageImbalance >= 1.0).length;

  // Filter application
  const filteredStations = mockFullStations.filter((st) => {
    // 1. Search Query
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch = query === "" || st.name.toLowerCase().includes(query) || st.type.toLowerCase().includes(query);

    // 2. Station Type
    const matchesType = selectedType === "ALL" || st.type === selectedType;

    // 3. Special Status Filter
    let matchesStatus = true;
    if (selectedStatusFilter === "温度异常") {
      matchesStatus = (st.maxTemp !== null && st.maxTemp >= 70);
    } else if (selectedStatusFilter === "电流不平衡") {
      matchesStatus = (st.currentImbalance !== null && st.currentImbalance >= 15);
    } else if (selectedStatusFilter === "电压不平衡") {
      matchesStatus = (st.voltageImbalance !== null && st.voltageImbalance >= 1.0);
    } else if (selectedStatusFilter === "设备离线") {
      matchesStatus = !st.isOnline;
    } else if (selectedStatusFilter === "有告警") {
      matchesStatus = st.hasAlarm;
    }

    return matchesSearch && matchesType && matchesStatus;
  });

  // Bottom Graphs dataset computation:
  // 1. Temp ranges
  const tempRanges = [
    { range: "20-40℃", count: mockFullStations.filter(s => s.maxTemp && s.maxTemp >= 20 && s.maxTemp < 40).length, stations: ["WQ0001", "WQ0005", "东兴村"] },
    { range: "40-60℃", count: mockFullStations.filter(s => s.maxTemp && s.maxTemp >= 40 && s.maxTemp < 60).length, stations: ["WQ0006", "慈溪龙宇"] },
    { range: "60-75℃", count: mockFullStations.filter(s => s.maxTemp && s.maxTemp >= 60 && s.maxTemp < 75).length, stations: ["港龙仓储"] },
    { range: "75℃+", count: mockFullStations.filter(s => s.maxTemp && s.maxTemp >= 75).length, stations: ["WQ0002铁民", "余姚华星"] },
  ];

  // 2. Imbalance Top 5 (sort descending)
  const imbalanceTop5 = [...mockFullStations]
    .filter(s => s.currentImbalance !== null)
    .sort((a, b) => (b.currentImbalance || 0) - (a.currentImbalance || 0))
    .slice(0, 5);

  // 3. Offline device counter Top 5
  const offlineTop5 = [...mockFullStations]
    .filter(s => s.offlineDeviceCount > 0)
    .sort((a, b) => b.offlineDeviceCount - a.offlineDeviceCount)
    .slice(0, 5);

  return (
    <div id="whole-station-monitor" className="space-y-6">
      
      {/* 1. TOP MAIN INDICATOR CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
        
        {/* KPI Panel 1: Scale */}
        <div className="bg-white rounded-xl p-4.5 border border-slate-200/90 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 block tracking-wider uppercase">电站总规模</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-800 font-mono">{totalScaleNumber}</span>
              <span className="text-slate-500 font-bold text-xs">个</span>
              <span className="text-slate-300 mx-1">/</span>
              <span className="text-lg font-extrabold text-sky-600 font-mono">{totalCapacityMWp}</span>
              <span className="text-sky-600/80 text-[10px] font-bold">MWp</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-50 flex items-center justify-center text-sky-500">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* KPI Panel 2: Live Power */}
        <div className="bg-white rounded-xl p-4.5 border border-slate-200/90 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 block tracking-wider uppercase">实时总功率</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-emerald-600 font-mono">{activePowerTotal.toFixed(2)}</span>
              <span className="text-emerald-500 text-xs font-bold">MW</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-500">
            <Zap className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        {/* KPI Panel 3: Active Alarms */}
        <div className="bg-white rounded-xl p-4.5 border border-slate-200/90 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 block tracking-wider uppercase">告警动态</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-rose-500 font-mono">{alarmCount}</span>
              <span className="text-rose-400 text-xs font-bold">条活动限制</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        {/* KPI Panel 4: Online/Offline Devices */}
        <div className="bg-white rounded-xl p-4.5 border border-slate-200/90 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 block tracking-wider uppercase">网关设备在线统计</span>
            <div className="flex items-center gap-3 mt-1 text-[11px] font-bold">
              <div className="flex items-center gap-1 bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>在线 {onlineCount}</span>
              </div>
              <div className="flex items-center gap-1 bg-slate-50 text-slate-600 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                <span>离线 {offlineCount}</span>
              </div>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
            <Power className="w-5 h-5" />
          </div>
        </div>

        {/* KPI Panel 5: Specific Anomaly Stats */}
        <div className="bg-white rounded-xl p-4.5 border border-slate-200/90 shadow-sm transition-all hover:shadow-md">
          <span className="text-[11px] font-bold text-slate-400 block tracking-wider uppercase mb-1.5">异常分布摘要</span>
          <div className="grid grid-cols-3 gap-1 text-center">
            <div className="bg-amber-50 rounded p-1" title="温度超70℃站点">
              <span className="text-amber-600 text-xs font-extrabold block font-mono">{tempAnomalyCount}</span>
              <span className="text-[8px] text-amber-500 font-bold block transform scale-90">超温</span>
            </div>
            <div className="bg-violet-50 rounded p-1" title="负载电流不平衡超15%站点">
              <span className="text-violet-600 text-xs font-extrabold block font-mono">{currentAnomalyCount}</span>
              <span className="text-[8px] text-violet-500 font-bold block transform scale-90">不平衡</span>
            </div>
            <div className="bg-sky-50 rounded p-1" title="工作电压不平衡超1.0%站点">
              <span className="text-sky-600 text-xs font-extrabold block font-mono">{voltageAnomalyCount}</span>
              <span className="text-[8px] text-sky-500 font-bold block transform scale-90">电压差</span>
            </div>
          </div>
        </div>

      </div>

      {/* 2. FILTER & SORTING BAR AREA */}
      <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm space-y-4">
        
        {/* Main interactive controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Leftside: Search & Segment Control */}
          <div className="flex flex-wrap items-center gap-3 flex-1 max-w-4xl">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索电站名称 / 类型..."
                className="w-full pl-9 pr-4 py-1.5 bg-slate-50 hover:bg-slate-100/70 text-slate-700 placeholder-slate-400 border border-slate-200 rounded-lg text-xs outline-none focus:bg-white focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition-all font-medium"
              />
            </div>

            {/* Station Type Segments */}
            <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200/60 text-xs">
              <button
                onClick={() => setSelectedType("ALL")}
                className={`px-3 py-1.5 rounded-md font-bold transition-all ${
                  selectedType === "ALL" ? "bg-white text-sky-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                全部电站
              </button>
              <button
                onClick={() => setSelectedType("工商业屋顶")}
                className={`px-3 py-1.5 rounded-md font-bold transition-all ${
                  selectedType === "工商业屋顶" ? "bg-white text-sky-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                工商业屋顶
              </button>
              <button
                onClick={() => setSelectedType("自发自用余电上网")}
                className={`px-3 py-1.5 rounded-md font-bold transition-all ${
                  selectedType === "自发自用余电上网" ? "bg-white text-sky-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                自用余量
              </button>
              <button
                onClick={() => setSelectedType("全额上网")}
                className={`px-3 py-1.5 rounded-md font-bold transition-all ${
                  selectedType === "全额上网" ? "bg-white text-sky-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                全额上网
              </button>
            </div>
          </div>

          {/* Rightside: Real-time telemetry indicators */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            {/* Live Indicator Stamps */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-150 rounded-lg text-[11px] text-slate-500">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>汇总更新: </span>
              <span className="font-bold text-slate-700 font-mono">{updateTime}</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-150 rounded-lg text-[11px] text-slate-500">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>列表更新: </span>
              <span className="font-bold text-slate-700 font-mono">{listUpdateTime}</span>
            </div>

            {/* Countdown Badge */}
            <button
              onClick={handleManualRefresh}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-lg text-[11px] font-bold transition-all focus:outline-none"
              title="立即同步全部网关及电站主线Modbus数据"
            >
              <RefreshCw className="w-3.5 h-3.5 text-amber-600 animate-spin" style={{ animationDuration: "10s" }} />
              <span>下一次更新: </span>
              <span className="font-mono text-xs">{countdown}秒后</span>
            </button>
          </div>

        </div>

        {/* Second row: Quick status filters */}
        <div className="flex items-center gap-2 border-t border-slate-100 pt-3 flex-wrap">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mr-2">状态快捷筛选:</span>
          
          <button
            onClick={() => setSelectedStatusFilter("ALL")}
            className={`px-2.5 py-1 rounded text-xs transition-all border ${
              selectedStatusFilter === "ALL"
                ? "bg-slate-800 border-slate-800 text-white font-extrabold"
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            全部
          </button>
          
          <button
            onClick={() => setSelectedStatusFilter("温度异常")}
            className={`px-2.5 py-1 rounded text-xs transition-all border flex items-center gap-1 ${
              selectedStatusFilter === "温度异常"
                ? "bg-rose-500 border-rose-500 text-white font-extrabold"
                : "bg-rose-50/50 border-rose-200 text-rose-700 hover:bg-rose-50"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            <span>温度异常 ({tempAnomalyCount})</span>
          </button>

          <button
            onClick={() => setSelectedStatusFilter("电流不平衡")}
            className={`px-2.5 py-1 rounded text-xs transition-all border flex items-center gap-1 ${
              selectedStatusFilter === "电流不平衡"
                ? "bg-violet-500 border-violet-500 text-white font-extrabold"
                : "bg-violet-50/50 border-violet-200 text-violet-700 hover:bg-violet-50"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500"></span>
            <span>电流不平衡 ({currentAnomalyCount})</span>
          </button>

          <button
            onClick={() => setSelectedStatusFilter("电压不平衡")}
            className={`px-2.5 py-1 rounded text-xs transition-all border flex items-center gap-1 ${
              selectedStatusFilter === "电压不平衡"
                ? "bg-sky-500 border-sky-500 text-white font-extrabold"
                : "bg-sky-50/50 border-sky-200 text-sky-700 hover:bg-sky-50"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
            <span>电压不平衡 ({voltageAnomalyCount})</span>
          </button>

          <button
            onClick={() => setSelectedStatusFilter("设备离线")}
            className={`px-2.5 py-1 rounded text-xs transition-all border flex items-center gap-1 ${
              selectedStatusFilter === "设备离线"
                ? "bg-slate-700 border-slate-700 text-white font-extrabold"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            <span>设备离线 ({offlineCount})</span>
          </button>

          <button
            onClick={() => setSelectedStatusFilter("有告警")}
            className={`px-2.5 py-1 rounded text-xs transition-all border flex items-center gap-1 ${
              selectedStatusFilter === "有告警"
                ? "bg-amber-500 border-amber-500 text-slate-950 font-extrabold"
                : "bg-amber-50/50 border-amber-200 text-amber-700 hover:bg-amber-50"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            <span>有告警提示 ({alarmCount})</span>
          </button>

          {/* Quick Clear Filter trigger */}
          {(searchTerm || selectedType !== "ALL" || selectedStatusFilter !== "ALL") && (
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedType("ALL");
                setSelectedStatusFilter("ALL");
              }}
              className="ml-auto text-[10px] font-bold text-sky-600 hover:text-sky-700 hover:underline"
            >
              清除所有筛选条件
            </button>
          )}
        </div>

      </div>

      {/* 3. CORE ELECTRICITY STATION GRID */}
      {filteredStations.length === 0 ? (
        <div className="bg-white rounded-xl p-16 border border-slate-200 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-700">未找到符合当前筛选条件的电站</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              建议核对搜索拼写，或切换不同的状态与分类选项（“温度异常”、“设备离线”等）来获取最新站点列表。
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredStations.map((station) => (
            <div
              key={station.id}
              onClick={() => onSelectStation(station.id)}
              className={`bg-white rounded-xl border transition-all cursor-pointer relative group flex flex-col justify-between overflow-hidden ${
                station.hasAlarm
                  ? "border-rose-200 shadow-sm hover:border-rose-500 hover:shadow-md"
                  : "border-slate-200 shadow-sm hover:border-sky-500 hover:shadow-md"
              }`}
            >
              
              {/* Card top banner for warnings */}
              {station.hasAlarm && (
                <div className={`text-[10px] text-white px-4 py-1 flex items-center gap-1.5 ${
                  station.alarmLevel === "error" ? "bg-rose-500" : "bg-amber-500"
                }`}>
                  <AlertTriangle className="w-3.5 h-3.5 animate-bounce" />
                  <span className="font-extrabold tracking-wide truncate">{station.alarmMessage}</span>
                </div>
              )}

              {/* Station Main Header */}
              <div className="p-4.5 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-slate-800 leading-snug group-hover:text-sky-600 transition-colors truncate max-w-[210px] sm:max-w-xs" title={station.name}>
                      {station.name}
                    </h3>
                    <span className="inline-block px-2 py-0.5 bg-slate-155 text-[10px] font-bold text-slate-500 rounded">
                      {station.type}
                    </span>
                  </div>

                  {/* Online/Offline network state badge */}
                  <div className="shrink-0 flex items-center gap-1">
                    {station.isOnline ? (
                      <span className="flex items-center gap-1 bg-emerald-50 text-emerald-600 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        运行中
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 bg-slate-100 text-slate-500 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                        通信离线
                      </span>
                    )}
                  </div>
                </div>

                {/* Core 3 parameters block matching the reference screenshot */}
                <div className="grid grid-cols-3 gap-2 pt-2">
                  
                  {/* Option A: Temp */}
                  <div className={`p-2.5 rounded-lg border flex flex-col items-center justify-center text-center transition-all ${
                    station.maxTemp && station.maxTemp >= 70
                      ? "bg-rose-50 border-rose-100 text-rose-700"
                      : "bg-slate-50/50 border-slate-100 text-slate-600"
                  }`}>
                    <Thermometer className="w-4 h-4 mb-1 opacity-70" />
                    <span className="text-[10px] block text-slate-400 font-bold">最高温</span>
                    <span className="text-xs font-black font-mono mt-0.5">
                      {station.maxTemp !== null ? `${station.maxTemp.toFixed(1)}℃` : "--"}
                    </span>
                  </div>

                  {/* Option B: Current Imbalance */}
                  <div className={`p-2.5 rounded-lg border flex flex-col items-center justify-center text-center transition-all ${
                    station.currentImbalance && station.currentImbalance >= 15
                      ? "bg-violet-50 border-violet-100 text-violet-700"
                      : "bg-slate-50/50 border-slate-100 text-slate-600"
                  }`}>
                    <Zap className="w-4 h-4 mb-1 opacity-70" />
                    <span className="text-[10px] block text-slate-400 font-bold">电流不平衡</span>
                    <span className="text-xs font-black font-mono mt-0.5">
                      {station.currentImbalance !== null ? `${station.currentImbalance.toFixed(1)}%` : "--"}
                    </span>
                  </div>

                  {/* Option C: Voltage Imbalance */}
                  <div className={`p-2.5 rounded-lg border flex flex-col items-center justify-center text-center transition-all ${
                    station.voltageImbalance && station.voltageImbalance >= 1.0
                      ? "bg-sky-50 border-sky-100 text-sky-700"
                      : "bg-slate-50/50 border-slate-100 text-slate-600"
                  }`}>
                    <Activity className="w-4 h-4 mb-1 opacity-70" />
                    <span className="text-[10px] block text-slate-400 font-bold">电压不平衡</span>
                    <span className="text-xs font-black font-mono mt-0.5">
                      {station.voltageImbalance !== null ? `${station.voltageImbalance.toFixed(2)}%` : "--"}
                    </span>
                  </div>

                </div>

              </div>

              {/* Station Power Footer block */}
              <div className="bg-slate-50/80 p-4 border-t border-slate-100 flex items-center justify-between text-xs mt-auto">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-bold">当前总有功功率</span>
                  <div className="flex items-baseline gap-0.5 font-mono">
                    <span className="text-[13px] font-black text-sky-600">
                      {station.isOnline ? station.currentPower.toFixed(2) : "0.00"}
                    </span>
                    <span className="text-[9px] text-slate-400 font-bold">kW</span>
                  </div>
                </div>

                <div className="text-right space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-bold">当月累计发电量</span>
                  <div className="flex items-baseline gap-0.5 font-mono justify-end">
                    <span className="text-[13px] font-black text-slate-700">
                      {station.monthlyEnergy.toLocaleString()}
                    </span>
                    <span className="text-[9px] text-slate-400 font-bold">kWh</span>
                  </div>
                </div>

                {/* Card hover overlay dynamic access trigger */}
                <div className="absolute right-3 bottom-14 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                  <div className="bg-sky-600 text-white rounded-full p-1.5 shadow-md shadow-sky-600/30">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* 4. FOOTER DETAILED INTERACTIVE GRAPHICS (Bento style grid) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Chart A: 温升分布直方图 */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 bg-sky-500 rounded-full inline-block"></span>
                <h4 className="text-xs font-black text-slate-700">温升分布直方图</h4>
              </div>
              <span className="text-[10px] text-slate-400 font-bold">全部12测点范围占比</span>
            </div>

            {/* Custom Interactive SVG Graph */}
            <div className="relative pt-4 h-56 flex flex-col justify-between">
              
              {/* Chart Grid Lines */}
              <div className="absolute inset-x-0 top-4 bottom-10 flex flex-col justify-between pointer-events-none">
                <div className="border-b border-dashed border-slate-100 w-full text-[9px] text-slate-300 text-right pr-1 pt-1">4个站</div>
                <div className="border-b border-dashed border-slate-100 w-full text-[9px] text-slate-300 text-right pr-1 pt-1">3个站</div>
                <div className="border-b border-dashed border-slate-100 w-full text-[9px] text-slate-300 text-right pr-1 pt-1">2个站</div>
                <div className="border-b border-dashed border-slate-100 w-full text-[9px] text-slate-300 text-right pr-1 pt-1">1个站</div>
              </div>

              {/* Bars container */}
              <div className="relative z-10 flex-1 flex items-end justify-around px-4 pb-2">
                {tempRanges.map((val) => {
                  const maxPossibleHeight = 135;
                  const barHeight = (val.count / 4) * maxPossibleHeight; // scaled relative to max count of 4

                  return (
                    <div
                      key={val.range}
                      className="group flex flex-col items-center flex-1 max-w-[50px] relative"
                      onMouseEnter={() => setTempChartHover(val.range)}
                      onMouseLeave={() => setTempChartHover(null)}
                    >
                      {/* Count tooltip on hover */}
                      <div className={`absolute -top-12 z-20 bg-slate-900 text-white rounded text-[10px] p-2 shadow-lg transition-opacity duration-150 pointer-events-none text-center whitespace-nowrap ${
                        tempChartHover === val.range ? "opacity-100" : "opacity-0 scale-95"
                      }`}>
                        <div className="font-extrabold text-sky-400">{val.range}: {val.count}个电站</div>
                        <div className="text-[8px] text-slate-300">{val.stations.join(", ")}</div>
                        <div className="absolute left-1/2 bottom-0 transform -translate-x-1/2 translate-y-full w-0 h-0 border-t-4 border-t-slate-900 border-x-4 border-x-transparent"></div>
                      </div>

                      {/* Bar itself */}
                      <div
                        className={`w-10 rounded-t-md transition-all duration-300 relative ${
                          val.range === "75℃+"
                            ? "bg-gradient-to-t from-rose-500 to-rose-400 hover:from-rose-600 hover:to-rose-500"
                            : "bg-gradient-to-t from-sky-500 to-sky-400 hover:from-sky-600 hover:to-sky-500"
                        }`}
                        style={{ height: `${Math.max(barHeight, 14)}px` }}
                      >
                        {/* Display inline number inside the bar */}
                        <span className="absolute inset-x-0 top-1 text-center text-[10px] font-black text-white">
                          {val.count}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* X-Axis titles */}
              <div className="flex justify-around border-t border-slate-200 pt-2 text-[10px] font-bold text-slate-500 z-10 bg-white">
                {tempRanges.map((val) => (
                  <span key={val.range} className="w-[50px] text-center">
                    {val.range}
                  </span>
                ))}
              </div>

            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] text-slate-400 flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-sky-500 animate-pulse shrink-0" />
            <span>温度异常站点多出现在负荷触头接头氧化及散热较差处。</span>
          </div>
        </div>

        {/* Chart B: 三相不平衡排行 Top 5 */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 bg-indigo-500 rounded-full inline-block"></span>
                <h4 className="text-xs font-black text-slate-700">三相不平衡排行 Top 5</h4>
              </div>
              <span className="text-[10px] text-slate-400 font-bold">不平衡负载比 (%)</span>
            </div>

            {/* Horizontal Bar Lists */}
            <div className="space-y-3.5 pt-3">
              {imbalanceTop5.map((st, i) => {
                const percentage = st.currentImbalance || 0;
                // Maximum scale limit is 20%
                const barWidth = Math.min((percentage / 20) * 100, 100);

                return (
                  <div
                    key={st.id}
                    className="relative group cursor-help"
                    onMouseEnter={() => setImbalanceHover(st.id)}
                    onMouseLeave={() => setImbalanceHover(null)}
                  >
                    {/* Tooltip */}
                    <div className={`absolute -top-10 left-10 z-20 bg-slate-900 text-white rounded text-[10px] px-2 py-1 shadow-lg transition-all pointer-events-none truncate ${
                      imbalanceHover === st.id ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1 scale-95"
                    }`}>
                      <span className="font-extrabold text-indigo-300">{st.name}</span>: {percentage}% (限15%)
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1">
                      <span className="truncate max-w-[200px] text-slate-700">
                        {i + 1}. {st.name.replace("WQ", "")}
                      </span>
                      <span className="font-mono text-indigo-600">{percentage.toFixed(1)}%</span>
                    </div>

                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          percentage >= 15
                            ? "bg-rose-500"
                            : percentage >= 12
                            ? "bg-amber-400"
                            : "bg-indigo-500"
                        }`}
                        style={{ width: `${barWidth}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between">
            <span>标准限定: 电流负载差小过 15%</span>
            <span className="text-indigo-500 bg-indigo-50 px-1.5 py-0.2 rounded font-extrabold text-[9px]">
              监测三相不平衡
            </span>
          </div>
        </div>

        {/* Chart C: 网关设备离线/通信排行 Top 5 */}
        <div className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 bg-slate-650 inline-block bg-slate-600 rounded-full"></span>
                <h4 className="text-xs font-black text-slate-700">网关设备离线故障排查</h4>
              </div>
              <span className="text-[10px] text-slate-400 font-bold">离线测点数</span>
            </div>

            {/* Offline ranks */}
            <div className="space-y-3.5 pt-3">
              {offlineTop5.map((st, i) => {
                const count = st.offlineDeviceCount;
                const maxDeviceCount = 6;
                const barWidth = (count / maxDeviceCount) * 100;

                return (
                  <div
                    key={st.id}
                    className="relative group cursor-help"
                    onMouseEnter={() => setOfflineHover(st.id)}
                    onMouseLeave={() => setOfflineHover(null)}
                  >
                    {/* Tooltip */}
                    <div className={`absolute -top-10 left-10 z-20 bg-slate-900 text-white rounded text-[10px] px-2 py-1 shadow-lg transition-all pointer-events-none ${
                      offlineHover === st.id ? "opacity-100" : "opacity-0"
                    }`}>
                      <span className="font-extrabold text-amber-300">{st.name}</span>: 离点数量 {count}
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1">
                      <span className="truncate max-w-[200px] text-slate-700">
                        {i + 1}. {st.name.replace("WQ", "")}
                      </span>
                      <span className="font-mono text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded text-[10px]">
                        {count} 个传感器丢包
                      </span>
                    </div>

                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-500 transition-all duration-500"
                        style={{ width: `${barWidth}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between">
            <span>在线网关状态良好: {onlineCount}/{mockFullStations.length}</span>
            <span className="text-slate-500 font-bold bg-slate-100 px-1.5 py-0.2 rounded text-[9px]">
              轮询重连中
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}
