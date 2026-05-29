/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { AlarmItem, TempPoint, DeviceStatus, MeterData, PowerQualityData, StationConfig } from "../types";
import { mockStations, defaultHourLabels } from "../mockData";
import VisualDiagram from "./VisualDiagram";
import WholeStationMonitor from "./WholeStationMonitor";
import SingleStationMonitor from "./SingleStationMonitor";
import AlarmConfigPage from "./AlarmConfigPage";
import AlarmDataPage from "./AlarmDataPage";
import DeviceConfigPage from "./DeviceConfigPage";
import HistoryCurvesPage from "./HistoryCurvesPage";
import MeterCurvesPage from "./MeterCurvesPage";
import PowerQualityCurvesPage from "./PowerQualityCurvesPage";
import SecurityEventsPage from "./SecurityEventsPage";
import { InteractiveLineChart, HarmonicSpectrumChart } from "./InteractiveGraph";
import {
  Activity,
  Thermometer,
  Zap,
  ShieldCheck,
  AlertTriangle,
  Eye,
  Server,
  FileSpreadsheet,
  Settings,
  Bell,
  RefreshCw,
  Search,
  CheckCircle,
  Clock,
  Video,
  Database,
  ArrowRight,
  Info,
  LayoutGrid,
  FolderOpen,
  ChevronDown,
  ChevronRight,
  TrendingUp
} from "lucide-react";

interface WebDashboardProps {
  stations: StationConfig[];
  selectedStation: StationConfig;
  setSelectedStation: (st: StationConfig) => void;
  tempPoints: TempPoint[];
  metersData: MeterData;
  pqData: PowerQualityData;
  deviceStatus: DeviceStatus;
  alarms: AlarmItem[];
  onTriggerSimulation: (type: "NORMAL" | "HIGH_TEMP" | "SMOKE" | "IMBALANCE") => void;
  onClearAlarm: (alarmId: string) => void;
  onModifyThreshold: (warning: number, error: number) => void;
  warningThreshold: number;
  errorThreshold: number;
}

export default function WebDashboard({
  stations,
  selectedStation,
  setSelectedStation,
  tempPoints,
  metersData,
  pqData,
  deviceStatus,
  alarms,
  onTriggerSimulation,
  onClearAlarm,
  onModifyThreshold,
  warningThreshold,
  errorThreshold,
}: WebDashboardProps) {
  // View switcher: "whole" (整站监控) vs "single" (单站监控) vs "alarm-config" (告警配置) vs "alarm-data" (告警数据) vs "device-config" (设备配置)
  const [viewMode, setViewMode] = useState<"whole" | "single" | "alarm-config" | "alarm-data" | "device-config" | "temp-curve" | "unbalance-curve" | "meter-curve" | "power-quality" | "security-event">("whole");

  // Dynamic open tabs state
  const [openTabs, setOpenTabs] = useState<string[]>([
    "whole"
  ]);

  const selectTab = (mode: typeof viewMode) => {
    if (!openTabs.includes(mode)) {
      setOpenTabs([...openTabs, mode]);
    }
    setViewMode(mode);
  };

  const closeTab = (e: React.MouseEvent, mode: typeof viewMode) => {
    e.stopPropagation();
    const updatedTabs = openTabs.filter(t => t !== mode);
    setOpenTabs(updatedTabs);
    if (viewMode === mode) {
      if (updatedTabs.length > 0) {
        setViewMode(updatedTabs[updatedTabs.length - 1] as any);
      } else {
        setViewMode("whole");
        setOpenTabs(["whole"]);
      }
    }
  };

  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"realtime" | "temp" | "power" | "alarms" | "assets">("realtime");

  const handleStationSelectWhole = (stationId: string) => {
    const stationNameMap: Record<string, string> = {
      "ST-港龙": "港龙仓储有限公司",
      "ST-WQ0001": "WQ0001宁波奉化明营金属贸易有限公司",
      "ST-WQ0002": "WQ0002宁波铁民机械有限公司",
      "ST-WQ0003": "WQ0003宁波勇盛精密机械制造有限公司",
      "ST-WQ0005": "WQ0005宁波市恒辉盛业过滤科技有限公司",
      "ST-WQ0006": "WQ0006宁波奉化卓越金属制品有限公司",
      "ST-东兴村": "宁波海曙区鄞江镇东兴村股份经济合作社",
      "ST-慈溪": "慈溪市龙宇电子配件有限公司",
      "ST-余遥": "余姚华星塑料成型模具厂",
    };
    const mappedName = stationNameMap[stationId] || "港龙仓储有限公司";
    setSelectedStation({
      id: stationId,
      name: mappedName,
      capacity: stationId === "ST-WQ0002" || stationId === "ST-WQ0003" ? "2.5 MWp" : "1.2 MWp",
      location: "宁波市高新区华金路88号 配电房102室",
      installDate: "2025-11-12"
    });
    selectTab("single");
    setActiveTab("realtime");
  };
  
  // Selected temp point for history viewing
  const [selectedPoint, setSelectedPoint] = useState<TempPoint>(tempPoints[0]);

  // Filters for temperature page
  const [tempSchemeFilter, setTempSchemeFilter] = useState<"ALL" | "PT100" | "WIRELESS">("ALL");
  const [tempLocationFilter, setTempLocationFilter] = useState<"ALL" | "进线1" | "进线2" | "进线3" | "母排">("ALL");

  // Local temperature threshold controls
  const [localWarning, setLocalWarning] = useState(warningThreshold);
  const [localError, setLocalError] = useState(errorThreshold);
  const [isConfigSaving, setIsConfigSaving] = useState(false);

  const handleSaveThreshold = () => {
    setIsConfigSaving(true);
    setTimeout(() => {
      onModifyThreshold(localWarning, localError);
      setIsConfigSaving(false);
      alert(`阈值已成功更新并下发至Modbus采集单元！\n预警设定值: ${localWarning}℃\n告警设定值: ${localError}℃`);
    }, 600);
  };

  // Status counters
  const activeAlarmsCount = alarms.filter(a => a.status === "active").length;
  const activeWarnAlarmsCount = alarms.filter(a => a.status === "active" && a.level === "warning").length;
  const activeErrorAlarmsCount = alarms.filter(a => a.status === "active" && a.level === "error").length;

  return (
    <div id="web-dashboard-root" className="flex h-screen bg-slate-100 overflow-hidden font-sans">
      
      {/* 1. LEFT NAVIGATION BAR (Blue sidebar theme) */}
      <div id="web-sidebar" className="w-64 bg-[#1460e6] text-slate-100 flex flex-col justify-between shrink-0 shadow-lg z-20">
        <div>
          {/* Header/Logo */}
          <div className="p-5 border-b border-white/10 flex items-center gap-3 bg-[#0c4fc4]">
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shadow-md text-[#1460e6]">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h1 className="text-xs font-black tracking-tight text-white leading-tight uppercase font-sans">光曜智慧运营平台</h1>
              <p className="text-[10px] text-blue-100 opacity-90 font-medium">配电房技改监测系统</p>
            </div>
          </div>

          {/* Nav Categories */}
          <div className="p-4 space-y-4">
            
            {/* Folder 1: 配电房数据监控 */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-black tracking-wider text-blue-100/95 uppercase">
                <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                <span>配电房数据监控</span>
                <ChevronDown className="w-3.5 h-3.5 ml-auto text-blue-200/60" />
              </div>

              {/* Sub Item A: 整站监控 */}
              <button
                onClick={() => selectTab("whole")}
                className={`w-full flex items-center gap-3 pl-8 pr-3 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  viewMode === "whole"
                    ? "bg-white text-[#1460e6] font-extrabold shadow-sm"
                    : "text-blue-100 hover:bg-white/10"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>整站监控</span>
                <span className={`ml-auto text-[9px] px-1.5 py-0.2 rounded font-mono ${
                  viewMode === "whole" ? "bg-blue-100 text-[#1460e6]" : "bg-blue-500/40 text-blue-100"
                }`}>
                  汇总
                </span>
              </button>

              {/* Sub Item B: 单站监控 */}
              <button
                onClick={() => selectTab("single")}
                className={`w-full flex items-center gap-3 pl-8 pr-3 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  viewMode === "single"
                    ? "bg-white text-[#1460e6] font-extrabold shadow-sm"
                    : "text-blue-100 hover:bg-white/10"
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>单站监控</span>
                <span className={`ml-auto text-[9px] px-1.5 py-0.2 rounded font-mono ${
                  viewMode === "single" ? "bg-blue-100 text-[#1460e6]" : "bg-blue-500/40 text-blue-100"
                }`}>
                  单站
                </span>
              </button>
            </div>

            {/* Folder 2: 告警管理 */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-black tracking-wider text-blue-100/95 uppercase">
                <Bell className="w-3.5 h-3.5 shrink-0" />
                <span>告警管理</span>
                <ChevronDown className="w-3.5 h-3.5 ml-auto text-blue-200/60" />
              </div>

              {/* Sub Item A: 告警配置 */}
              <button
                onClick={() => {
                  selectTab("alarm-config");
                }}
                className={`w-full flex items-center gap-3 pl-8 pr-3 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  viewMode === "alarm-config"
                    ? "bg-white text-[#1460e6] font-extrabold shadow-sm"
                    : "text-blue-100 hover:bg-white/10"
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>告警配置</span>
              </button>

              {/* Sub Item B: 告警数据 */}
              <button
                onClick={() => {
                  selectTab("alarm-data");
                }}
                className={`w-full flex items-center gap-3 pl-8 pr-3 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  viewMode === "alarm-data"
                    ? "bg-white text-[#1460e6] font-extrabold shadow-sm"
                    : "text-blue-100 hover:bg-white/10"
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 animate-bounce" />
                <span>告警数据</span>
              </button>
            </div>

            {/* Folder 3: 历史曲线 */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-black tracking-wider text-blue-100/95 uppercase">
                <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                <span>历史曲线</span>
                <ChevronDown className="w-3.5 h-3.5 ml-auto text-blue-200/60" />
              </div>

              {/* Temperature Trend Option */}
              <button
                onClick={() => {
                  selectTab("temp-curve");
                }}
                className={`w-full flex items-center gap-3 pl-8 pr-3 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  viewMode === "temp-curve"
                    ? "bg-white text-[#1460e6] font-extrabold shadow-sm"
                    : "text-blue-100 hover:bg-white/10"
                }`}
              >
                <Thermometer className="w-3.5 h-3.5" />
                <span>并网柜温度曲线</span>
              </button>

              {/* Power Quality Imbalances Option */}
              <button
                onClick={() => {
                  selectTab("unbalance-curve");
                }}
                className={`w-full flex items-center gap-3 pl-8 pr-3 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  viewMode === "unbalance-curve"
                    ? "bg-white text-[#1460e6] font-extrabold shadow-sm"
                    : "text-blue-100 hover:bg-white/10"
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>三相不平衡曲线</span>
              </button>

              {/* Meter Power Curves Option */}
              <button
                onClick={() => {
                  selectTab("meter-curve");
                }}
                className={`w-full flex items-center gap-3 pl-8 pr-3 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  viewMode === "meter-curve"
                    ? "bg-white text-[#1460e6] font-extrabold shadow-sm"
                    : "text-blue-100 hover:bg-white/10"
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>电表电量曲线</span>
              </button>

              {/* Power Quality Curves Option */}
              <button
                onClick={() => {
                  selectTab("power-quality");
                }}
                className={`w-full flex items-center gap-3 pl-8 pr-3 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  viewMode === "power-quality"
                    ? "bg-white text-[#1460e6] font-extrabold shadow-sm"
                    : "text-blue-100 hover:bg-white/10"
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>电能质量曲线</span>
              </button>

              {/* Security Event Log Option */}
              <button
                onClick={() => {
                  selectTab("security-event");
                }}
                className={`w-full flex items-center gap-3 pl-8 pr-3 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  viewMode === "security-event"
                    ? "bg-white text-[#1460e6] font-extrabold shadow-sm"
                    : "text-blue-100 hover:bg-white/10"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>安防事件记录</span>
              </button>
            </div>

            <div className="pt-2 border-t border-white/5">
              {/* Device Asset List */}
              <button
                onClick={() => {
                  selectTab("device-config");
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold tracking-wide tracking-tight transition-all ${
                  viewMode === "device-config"
                    ? "bg-white text-[#1460e6] font-extrabold shadow-sm"
                    : "text-blue-150 hover:bg-white/10"
                }`}
              >
                <Server className="w-4 h-4 text-white" />
                <span>设备配置与网关</span>
              </button>
            </div>

          </div>
        </div>

        {/* User profile & Version identifier */}
        <div className="p-4 border-t border-white/10 bg-[#0c4fc4]/85">
          <div className="bg-white/5 p-3 rounded-lg border border-white/10">
            <div className="text-[10px] font-bold tracking-wider text-blue-200 mb-1.5">现场技改配置</div>
            <div className="space-y-1 text-[10px] text-blue-100">
              <div className="flex justify-between">
                <span>测温方案A:</span>
                <span className="text-yellow-300 font-bold">PT100 有线</span>
              </div>
              <div className="flex justify-between">
                <span>测温方案B:</span>
                <span className="text-cyan-300 font-bold">无源无线 315M</span>
              </div>
              <div className="flex justify-between text-[8px] text-blue-300 border-t border-white/5 mt-2 pt-1.5 font-mono">
                <span>VER: v2.5 (光曜智慧)</span>
                <span>STATE: ONLINE</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN WORKSPACE (Top white bar, bottom active visualizer card) */}
      <div id="web-workspace" className="flex-1 flex flex-col overflow-hidden">
        
        {/* Top Navbar */}
        <header id="web-topbar" className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 z-10">
          
          {/* Station Selection and Status metrics */}
          <div className="flex items-center gap-4">
            <span className="text-slate-400 text-xs font-medium">当前观测电站:</span>
            <div className="relative">
              <select
                value={selectedStation.id}
                onChange={(e) => {
                  const target = stations.find((st) => st.id === e.target.value);
                  if (target) setSelectedStation(target);
                }}
                className="bg-slate-50 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-200 outline-none focus:ring-1 focus:ring-sky-500 cursor-pointer"
              >
                {stations.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.capacity})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Middle: Simulation controller for proofing warning logic */}
          <div className="hidden xl:flex items-center gap-2 bg-slate-50 p-1.5 rounded-lg border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-500 px-2 flex items-center gap-1">
              <RefreshCw className="w-3.5 h-3.5 text-sky-500" />
              技改业务预警演练:
            </span>
            <button
              onClick={() => onTriggerSimulation("NORMAL")}
              className="px-2.5 py-1 text-[10px] font-semibold bg-white text-slate-700 hover:bg-slate-100 rounded border border-slate-200 tracking-tight"
            >
              模拟全线正常状态
            </button>
            <button
              onClick={() => onTriggerSimulation("HIGH_TEMP")}
              className="px-2.5 py-1 text-[10px] font-semibold bg-red-50 text-red-600 hover:bg-red-100/80 rounded border border-red-200 tracking-tight"
              title="测试无源无线测温点异常升温(86.5℃)和告警下发"
            >
              + 进线3_B相异常告警
            </button>
            <button
              onClick={() => onTriggerSimulation("SMOKE")}
              className="px-2.5 py-1 text-[10px] font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100/80 rounded border border-amber-200 tracking-tight"
              title="测试配电房火警烟雾联动逻辑"
            >
              + 烟雾传感器火警模拟
            </button>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-4">
            
            {/* Quick alert notifications summary */}
            <div className="flex items-center gap-1 text-slate-600">
              <span className="text-xs font-semibold mr-1 font-mono">
                {activeAlarmsCount > 0 ? (
                  <span className="flex items-center gap-1.5 text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                    {activeAlarmsCount}条活动告警
                  </span>
                ) : (
                  <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    配电房无异常
                  </span>
                )}
              </span>
            </div>

            {/* Operator Info */}
            <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
              <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center font-bold text-slate-600 text-xs">
                技
              </div>
              <div className="text-right">
                <p className="text-[11px] font-bold text-slate-800">技改验证专属账户</p>
                <span className="text-[9px] text-slate-400 bg-slate-50 px-1 py-0.2 rounded">需求核对员</span>
              </div>
            </div>
          </div>
        </header>

        {/* Tab-styled Navigation Deck underneath Header */}
        <div className="bg-slate-100 border-b border-slate-200 px-6 pt-2 flex items-end justify-between shrink-0 select-none z-10">
          <div className="flex items-center gap-1">
            {/* Tab 1: 首页 / 整站 */}
            {openTabs.includes("whole") && (
              <div
                onClick={() => selectTab("whole")}
                className={`flex items-center gap-1.2 px-3 h-9 border-t border-x rounded-t-lg text-xs font-bold cursor-pointer transition-all ${
                  viewMode === "whole"
                    ? "bg-white border-slate-250 text-[#1460e6] font-extrabold shadow-3xs relative z-10"
                    : "bg-slate-50/60 border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <span>首页</span>
                <span
                  onClick={(e) => closeTab(e, "whole")}
                  className="text-[9px] text-slate-400 hover:text-rose-500 hover:bg-slate-200/80 w-4 h-4 flex items-center justify-center rounded-full ml-1 font-mono transition-all"
                  title="关闭标签"
                >
                  ×
                </span>
              </div>
            )}

            {/* Tab 2: 设备管理 */}
            {openTabs.includes("device-config") && (
              <div
                onClick={() => selectTab("device-config")}
                className={`flex items-center gap-1.5 px-3 h-9 border-t border-x rounded-t-lg text-xs font-black cursor-pointer transition-all ${
                  viewMode === "device-config"
                    ? "bg-white border-slate-200 text-[#1460e6] shadow-xs relative z-10"
                    : "bg-slate-50/60 border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <Server className="w-3.5 h-3.5 text-[#1460e6]" />
                <span>设备管理</span>
                <span
                  onClick={(e) => closeTab(e, "device-config")}
                  className="text-[10px] text-slate-400 hover:text-rose-500 hover:bg-slate-200/80 w-4 h-4 flex items-center justify-center rounded-full ml-1 font-mono transition-all"
                  title="关闭标签"
                >
                  ×
                </span>
              </div>
            )}

            {/* Tab 3: 告警配置 */}
            {openTabs.includes("alarm-config") && (
              <div
                onClick={() => selectTab("alarm-config")}
                className={`flex items-center gap-1.5 px-3 h-9 border-t border-x rounded-t-lg text-xs font-black cursor-pointer transition-all ${
                  viewMode === "alarm-config"
                    ? "bg-white border-slate-200 text-[#1460e6] shadow-xs relative z-10"
                    : "bg-slate-50/60 border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <Settings className="w-3.5 h-3.5 text-[#1460e6]" />
                <span>告警配置</span>
                <span
                  onClick={(e) => closeTab(e, "alarm-config")}
                  className="text-[10px] text-slate-400 hover:text-rose-500 hover:bg-slate-200/80 w-4 h-4 flex items-center justify-center rounded-full ml-1 font-mono transition-all"
                  title="关闭标签"
                >
                  ×
                </span>
              </div>
            )}

            {/* Tab 4: 告警数据 */}
            {openTabs.includes("alarm-data") && (
              <div
                onClick={() => selectTab("alarm-data")}
                className={`flex items-center gap-1.5 px-3 h-9 border-t border-x rounded-t-lg text-xs font-black cursor-pointer transition-all ${
                  viewMode === "alarm-data"
                    ? "bg-white border-slate-200 text-[#1460e6] shadow-xs relative z-10"
                    : "bg-slate-50/60 border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-[#1460e6]" />
                <span>告警数据</span>
                <span
                  onClick={(e) => closeTab(e, "alarm-data")}
                  className="text-[10px] text-slate-400 hover:text-rose-500 hover:bg-slate-200/80 w-4 h-4 flex items-center justify-center rounded-full ml-1 font-mono transition-all"
                  title="关闭标签"
                >
                  ×
                </span>
              </div>
            )}

            {/* Tab 5: 单站监控 */}
            {openTabs.includes("single") && (
              <div
                onClick={() => selectTab("single")}
                className={`flex items-center gap-1.5 px-3 h-9 border-t border-x rounded-t-lg text-xs font-black cursor-pointer transition-all ${
                  viewMode === "single"
                    ? "bg-white border-slate-200 text-[#1460e6] shadow-xs relative z-10"
                    : "bg-slate-50/60 border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>单站监控</span>
                <span
                  onClick={(e) => closeTab(e, "single")}
                  className="text-[9px] text-slate-400 hover:text-rose-500 hover:bg-slate-200/80 w-4 h-4 flex items-center justify-center rounded-full ml-1 font-mono transition-all"
                  title="关闭标签"
                >
                  ×
                </span>
              </div>
            )}

            {/* Tab 6: 并网柜温度曲线 */}
            {openTabs.includes("temp-curve") && (
              <div
                onClick={() => selectTab("temp-curve")}
                className={`flex items-center gap-1.5 px-3 h-9 border-t border-x rounded-t-lg text-xs font-black cursor-pointer transition-all ${
                  viewMode === "temp-curve"
                    ? "bg-white border-slate-200 text-[#1460e6] shadow-xs relative z-10"
                    : "bg-slate-50/60 border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <Thermometer className="w-3.5 h-3.5 text-[#1460e6]" />
                <span>并网柜温度曲线</span>
                <span
                  onClick={(e) => closeTab(e, "temp-curve")}
                  className="text-[9px] text-slate-400 hover:text-rose-500 hover:bg-slate-200/80 w-4 h-4 flex items-center justify-center rounded-full ml-1 font-mono transition-all"
                  title="关闭标签"
                >
                  ×
                </span>
              </div>
            )}

            {/* Tab 7: 三相不平衡曲线 */}
            {openTabs.includes("unbalance-curve") && (
              <div
                onClick={() => selectTab("unbalance-curve")}
                className={`flex items-center gap-1.5 px-3 h-9 border-t border-x rounded-t-lg text-xs font-black cursor-pointer transition-all ${
                  viewMode === "unbalance-curve"
                    ? "bg-white border-slate-200 text-[#1460e6] shadow-xs relative z-10"
                    : "bg-slate-50/60 border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <Activity className="w-3.5 h-3.5 text-[#1460e6]" />
                <span>三相不平衡曲线</span>
                <span
                  onClick={(e) => closeTab(e, "unbalance-curve")}
                  className="text-[9px] text-slate-400 hover:text-rose-500 hover:bg-slate-200/80 w-4 h-4 flex items-center justify-center rounded-full ml-1 font-mono transition-all"
                  title="关闭标签"
                >
                  ×
                </span>
              </div>
            )}

            {/* Tab 8: 电表电量曲线 */}
            {openTabs.includes("meter-curve") && (
              <div
                onClick={() => selectTab("meter-curve")}
                className={`flex items-center gap-1.5 px-3 h-9 border-t border-x rounded-t-lg text-xs font-black cursor-pointer transition-all ${
                  viewMode === "meter-curve"
                    ? "bg-white border-slate-200 text-[#1460e6] shadow-xs relative z-10"
                    : "bg-slate-50/60 border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5 text-[#1460e6]" />
                <span>电表电量曲线</span>
                <span
                  onClick={(e) => closeTab(e, "meter-curve")}
                  className="text-[9px] text-slate-400 hover:text-rose-500 hover:bg-slate-200/80 w-4 h-4 flex items-center justify-center rounded-full ml-1 font-mono transition-all"
                  title="关闭标签"
                >
                  ×
                </span>
              </div>
            )}

            {/* Tab 9: 电能质量曲线 */}
            {openTabs.includes("power-quality") && (
              <div
                onClick={() => selectTab("power-quality")}
                className={`flex items-center gap-1.5 px-3 h-9 border-t border-x rounded-t-lg text-xs font-black cursor-pointer transition-all ${
                  viewMode === "power-quality"
                    ? "bg-white border-slate-200 text-[#1460e6] shadow-xs relative z-10"
                    : "bg-slate-50/60 border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-[#1460e6]" />
                <span>电能质量曲线</span>
                <span
                  onClick={(e) => closeTab(e, "power-quality")}
                  className="text-[9px] text-slate-400 hover:text-rose-500 hover:bg-slate-200/80 w-4 h-4 flex items-center justify-center rounded-full ml-1 font-mono transition-all"
                  title="关闭标签"
                >
                  ×
                </span>
              </div>
            )}

            {/* Tab 10: 安防事件记录 */}
            {openTabs.includes("security-event") && (
              <div
                onClick={() => selectTab("security-event")}
                className={`flex items-center gap-1.5 px-3 h-9 border-t border-x rounded-t-lg text-xs font-black cursor-pointer transition-all ${
                  viewMode === "security-event"
                    ? "bg-white border-slate-200 text-[#1460e6] shadow-xs relative z-10"
                    : "bg-slate-50/60 border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#1460e6]" />
                <span>安防事件记录</span>
                <span
                  onClick={(e) => closeTab(e, "security-event")}
                  className="text-[9px] text-slate-400 hover:text-rose-500 hover:bg-slate-200/80 w-4 h-4 flex items-center justify-center rounded-full ml-1 font-mono transition-all"
                  title="关闭标签"
                >
                  ×
                </span>
              </div>
            )}
          </div>

          <div className="pb-1.5 text-[10px] text-slate-400 font-black flex items-center gap-1 font-sans">
            <span>配电房监测</span>
            <ChevronRight className="w-2.5 h-2.5" />
            <span className="text-slate-550 text-slate-500 font-bold">
              {viewMode === "device-config" ? "设备配置" : (viewMode === "temp-curve" || viewMode === "unbalance-curve" || viewMode === "meter-curve" || viewMode === "power-quality" || viewMode === "security-event") ? "历史曲线" : "告警管理"}
            </span>
            <ChevronRight className="w-2.5 h-2.5" />
            <span className="text-slate-700 font-extrabold">
              {viewMode === "device-config" ? "并网柜网关" : viewMode === "alarm-config" ? "告警配置" : viewMode === "alarm-data" ? "告警数据" : viewMode === "whole" ? "首页" : viewMode === "temp-curve" ? "并网柜温度曲线" : viewMode === "unbalance-curve" ? "三相不平衡曲线" : viewMode === "meter-curve" ? "电表电量曲线" : viewMode === "power-quality" ? "电能质量曲线" : viewMode === "security-event" ? "安防事件记录" : "单站监控"}
            </span>
          </div>
        </div>

        {/* Page Inner Content Container */}
        <main className="flex-1 overflow-y-auto p-[#f0f2f5] p-6 space-y-6">
          {viewMode === "whole" ? (
            <WholeStationMonitor onSelectStation={handleStationSelectWhole} />
          ) : viewMode === "device-config" ? (
            <DeviceConfigPage />
          ) : viewMode === "alarm-config" ? (
            <AlarmConfigPage />
          ) : viewMode === "alarm-data" ? (
            <AlarmDataPage />
          ) : viewMode === "temp-curve" ? (
            <HistoryCurvesPage
              activeSubTab="temp"
              setActiveSubTab={(tab) => selectTab(tab === "temp" ? "temp-curve" : "unbalance-curve")}
            />
          ) : viewMode === "unbalance-curve" ? (
            <HistoryCurvesPage
              activeSubTab="unbalance"
              setActiveSubTab={(tab) => selectTab(tab === "temp" ? "temp-curve" : "unbalance-curve")}
            />
          ) : viewMode === "meter-curve" ? (
            <MeterCurvesPage />
          ) : viewMode === "power-quality" ? (
            <PowerQualityCurvesPage />
          ) : viewMode === "security-event" ? (
            <SecurityEventsPage />
          ) : (
            <SingleStationMonitor
              station={selectedStation}
              onGoToAlarms={() => {
                alert("系统已将您重定向到该单站的告警管理卡片区域；在 Matrix 监视区，您可以切换到“按告警状态展示”实时排查。");
              }}
            />
          )}

          {/* Legacy Blocks Bypassed */}
          {false && (
            <>
              {/* Active Banner for Simulation warning */}
          {activeAlarmsCount > 0 && (
            <div className="bg-gradient-to-r from-red-500 to-amber-600 text-white rounded-xl p-3 flex items-center justify-between shadow-md">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-white animate-bounce shrink-0" />
                <div>
                  <h4 className="text-xs font-extrabold">🚨 配电监测系统检测到异常触发</h4>
                  <p className="text-[11px] text-red-50 opacity-90 mt-0.5">
                    检测到系统告警，其中核心测温点存在阻抗升高升温。防孤岛系统及通信处于连锁验证中。
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab("alarms")}
                className="bg-white/10 hover:bg-white/25 text-white font-semibold text-[10px] px-3 py-1 rounded-lg border border-white/20 transition-all"
              >
                前往告警响应中心 →
              </button>
            </div>
          )}

          {/* SECTION: TAB SELECTION RENDER */}
          
          {/* TAB 1: REAL-TIME OVERVIEW & INFRASTRUCTURE LOGIC */}
          {activeTab === "realtime" && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Dynamic Station Info Header */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap justify-between items-center gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-800">{selectedStation.name}</h3>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500 font-medium">
                    <span>📍 建设位置: {selectedStation.location}</span>
                    <span>⚡ 额定容量: {selectedStation.capacity}</span>
                    <span>📅 并网运行期: {selectedStation.installDate}</span>
                  </div>
                </div>

                {/* Inline device stats count */}
                <div className="flex gap-4">
                  <div className="bg-slate-50 px-4 py-2 border border-slate-200/60 rounded-lg text-center">
                    <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">测温点混编数</span>
                    <span className="text-sm font-mono font-bold text-indigo-600">6有线+6无线</span>
                  </div>
                  <div className="bg-slate-50 px-4 py-2 border border-slate-200/60 rounded-lg text-center">
                    <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">防孤岛保护</span>
                    <span className="text-sm font-bold text-emerald-600 flex items-center justify-center gap-1">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                      已合闸
                    </span>
                  </div>
                  <div className="bg-slate-50 px-4 py-2 border border-slate-200/60 rounded-lg text-center">
                    <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">网关上报深度</span>
                    <span className="text-sm font-mono font-bold text-slate-600">5秒1次</span>
                  </div>
                </div>
              </div>

              {/* High Fidelity Topology Diagram Panel */}
              <VisualDiagram
                tempPoints={tempPoints}
                deviceStatus={deviceStatus}
                metersData={metersData}
                pqData={pqData}
                onSelectTempPoint={(pt) => {
                  setSelectedPoint(pt);
                  setActiveTab("temp");
                }}
                selectedPointId={selectedPoint?.id}
              />

              {/* Two Column Grid: Power Factors vs Local Alert controls */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* 1. Electricity Meter real-time active graphs */}
                <div className="lg:col-span-8">
                  <InteractiveLineChart
                    title="高压并网表实时有功功率对比曲线 (不含逆变器侧数据)"
                    labels={defaultHourLabels}
                    series={[
                      {
                        name: "并网发电表 (发电侧有功/kW)",
                        data: metersData.genActivePower,
                        color: "#3b82f6",
                      },
                      {
                        name: "高压上网表 (送电网有功/kW)",
                        data: metersData.exportActivePower,
                        color: "#14b8a6",
                        lineType: "dashed",
                      },
                    ]}
                    yUnit="kW"
                  />
                  <div className="bg-sky-50/50 rounded-xl p-3 border border-sky-100 flex items-start gap-2.5 mt-3">
                    <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-sky-800 leading-normal">
                      <strong>💡 配电监测重要提示</strong>: 按照业务边界约定，此处仅监测并网柜侧及高压侧电能质量指标，<strong>逆变器</strong>侧数据和逆变器告警隶属于电站运维主平台。当前数据仅统计配电房上网及发电高压表参数。
                    </p>
                  </div>
                </div>

                {/* 2. Temperature Warning Configuration Logic verify */}
                <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Settings className="w-4 h-4 text-slate-500" />
                      <h4 className="text-xs font-bold text-slate-700">并网柜温度警告逻辑配比(核对)</h4>
                    </div>
                    
                    <p className="text-[11px] text-slate-500 mb-4 leading-normal">
                      此面板用于向客户现场演示与确认<strong>有线PT100 方案</strong>与<strong>无源无线 方案</strong>在平台层统一的等级响应规则：
                    </p>

                    <div className="space-y-4">
                      {/* Warning Temperature Slider */}
                      <div>
                        <div className="flex justify-between items-center text-xs mb-1">
                          <span className="text-slate-600 font-medium flex items-center gap-1">
                            <span className="w-2 h-2 rounded bg-orange-400"></span>
                            橙色温度预警阈值
                          </span>
                          <span className="font-mono font-bold text-amber-600">{localWarning} ℃</span>
                        </div>
                        <input
                          type="range"
                          min="50"
                          max="79"
                          value={localWarning}
                          onChange={(e) => setLocalWarning(Number(e.target.value))}
                          className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-400"
                        />
                        <span className="text-[9px] text-slate-400 mt-1 block">高于此温度系统标记预警，提示巡检排查</span>
                      </div>

                      {/* Error Temperature Slider */}
                      <div>
                        <div className="flex justify-between items-center text-xs mb-1">
                          <span className="text-slate-600 font-medium flex items-center gap-1">
                            <span className="w-2 h-2 rounded bg-red-500"></span>
                            红色温度告警阈值
                          </span>
                          <span className="font-mono font-bold text-red-500">{localError} ℃</span>
                        </div>
                        <input
                          type="range"
                          min="80"
                          max="100"
                          value={localError}
                          onChange={(e) => setLocalError(Number(e.target.value))}
                          className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-red-500"
                        />
                        <span className="text-[9px] text-slate-400 mt-1 block">高于此温度系统触发报警声、邮件督办</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-5 border-t border-slate-100 mt-4">
                    <button
                      onClick={handleSaveThreshold}
                      disabled={isConfigSaving}
                      className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs py-2 rounded-lg transition-all flex items-center justify-center gap-2"
                    >
                      {isConfigSaving ? "正在下发通讯命令..." : "确认并修改监测阈值"}
                    </button>
                    <span className="text-[9px] text-slate-400 text-center block mt-1.5">
                      提示: 确认后即时写入智能网关通讯缓存
                    </span>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: DETAILED CABINET TEMPERATURE SCHEMES (MIXED DEMO) */}
          {activeTab === "temp" && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Temperature Schemes introduction Header */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap justify-between items-center gap-4">
                <div className="max-w-xl">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Thermometer className="w-5 h-5 text-indigo-500" />
                    并网柜混编测温技改方案对比 (有线 PT100 方案 &amp; 无源无线测温方案)
                  </h4>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    为了满足复杂运行环境，该并网柜设计中支持
                    <strong className="text-indigo-600 ml-1">有线 PT100 在线方案</strong> (采样贴片) 与 
                    <strong className="text-teal-600 ml-1">315M 无源无线测温方案</strong> (CT自感应动能取电组件) 共存于一个监控平面。下面是根据实时监测到的混合情况：
                  </p>
                </div>

                <div className="flex gap-3">
                  <div className="bg-indigo-50/50 p-2 border border-indigo-100 rounded-lg text-xs">
                    <span className="text-indigo-700 font-bold block">方案A (有线 PT100)</span>
                    <span className="text-slate-500 text-[10px]">稳定性极高 / 使用六通道传感器</span>
                  </div>
                  <div className="bg-teal-50/50 p-2 border border-teal-100 rounded-lg text-xs">
                    <span className="text-teal-700 font-bold block">方案B (无源无线)</span>
                    <span className="text-slate-500 text-[10px]">免去长线布置 / 触头动能感能</span>
                  </div>
                </div>
              </div>

              {/* Data Filters and lists */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left table of temperature nodes */}
                <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col">
                  
                  {/* Sorting Header */}
                  <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-3 items-center justify-between">
                    <div className="flex gap-2">
                      <select
                        value={tempSchemeFilter}
                        onChange={(e) => setTempSchemeFilter(e.target.value as any)}
                        className="bg-white text-xs border border-slate-200 px-2 py-1 rounded outline-none text-slate-700"
                      >
                        <option value="ALL">全部方案类型 (共存)</option>
                        <option value="PT100">仅看 [有线 PT100 方案]</option>
                        <option value="WIRELESS">仅看 [无源无线方案]</option>
                      </select>

                      <select
                        value={tempLocationFilter}
                        onChange={(e) => setTempLocationFilter(e.target.value as any)}
                        className="bg-white text-xs border border-slate-200 px-2 py-1 rounded outline-none text-slate-700"
                      >
                        <option value="ALL">所有进线柜/母线位置</option>
                        <option value="进线1">并网进线 1</option>
                        <option value="进线2">并网进线 2</option>
                        <option value="进线3">并网进线 3</option>
                        <option value="母排">主配电母排</option>
                      </select>
                    </div>

                    <div className="text-[10px] text-slate-400 font-mono">
                      更新速率: {deviceStatus.gateway.telemetryRate}
                    </div>
                  </div>

                  <div className="overflow-x-auto flex-1">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 font-bold font-sans uppercase">
                          <th className="p-3">测温回路名称</th>
                          <th className="p-3">技术方案</th>
                          <th className="p-3">安装位置</th>
                          <th className="p-3 text-right">实时温感</th>
                          <th className="p-3 text-center">状态</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {tempPoints
                          .filter((p) => tempSchemeFilter === "ALL" || p.scheme === tempSchemeFilter)
                          .filter((p) => tempLocationFilter === "ALL" || p.location === tempLocationFilter)
                          .map((pt) => {
                            const isSel = selectedPoint.id === pt.id;
                            return (
                              <tr
                                key={pt.id}
                                onClick={() => setSelectedPoint(pt)}
                                className={`cursor-pointer transition-all ${
                                  isSel ? "bg-sky-50/70" : "hover:bg-slate-50/80"
                                }`}
                              >
                                <td className="p-3">
                                  <div className="flex items-center gap-2">
                                    <Thermometer className={`w-3.5 h-3.5 ${
                                      pt.status === 'error' ? 'text-red-500 animate-pulse' :
                                      pt.status === 'warning' ? 'text-orange-500' : 'text-slate-400'
                                    }`} />
                                    <div>
                                      <p className="font-bold text-slate-800">{pt.pointName}</p>
                                      <p className="text-[9px] text-slate-400 font-mono font-normal">
                                        {pt.scheme === "PT100" ? `采集通道: ${pt.wiredChannel}` : `CT能量机制: ${pt.batteryLevel}`}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-3">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    pt.scheme === "PT100"
                                      ? "text-indigo-700 bg-indigo-50 border border-indigo-100"
                                      : "text-teal-700 bg-teal-50 border border-teal-100"
                                  }`}>
                                    {pt.scheme === "PT100" ? "有线 PT100 方案" : "315M 无源无线"}
                                  </span>
                                </td>
                                <td className="p-3">
                                  <span className="text-slate-500 font-semibold">{pt.location}</span>
                                </td>
                                <td className="p-3 text-right font-mono font-bold text-slate-900 text-sm">
                                  {pt.currentValue.toFixed(1)} ℃
                                </td>
                                <td className="p-3 text-center">
                                  <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                    pt.status === "error"
                                      ? "bg-red-500 text-white animate-pulse"
                                      : pt.status === "warning"
                                      ? "bg-orange-400 text-white"
                                      : "bg-emerald-50 text-emerald-700"
                                  }`}>
                                    {pt.status === "error" ? "超温告警" : pt.status === "warning" ? "超温预警" : "正常"}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>

                </div>

                {/* Right interactive graph representation */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                  <InteractiveLineChart
                    title={`温度24h分析曲线: ${selectedPoint.pointName}`}
                    labels={defaultHourLabels}
                    series={[
                      {
                        name: `${selectedPoint.pointName} (℃)`,
                        data: selectedPoint.history,
                        color: selectedPoint.scheme === "PT100" ? "#4f46e5" : "#0d9488",
                      }
                    ]}
                    yUnit="℃"
                    warningThreshold={warningThreshold}
                    dangerThreshold={errorThreshold}
                  />

                  {/* Scheme verification card */}
                  <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                    <h5 className="text-xs font-bold text-slate-700 flex items-center gap-2">
                      <Database className="w-4 h-4 text-indigo-500" />
                      当前选中测温方案原理核对
                    </h5>
                    
                    <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-600">
                      <strong>传感器配置:</strong> {selectedPoint.pointName}<br/>
                      <strong>接入技术方式:</strong> {selectedPoint.scheme === "PT100" ? "有线六芯电缆铠装测温方案" : "高压电磁感应 CT 自感吸能模块"}<br/>
                      <strong>优势机制确认:</strong> {selectedPoint.scheme === "PT100" ? "点位连续物理回路，温度无中断，适合触头后方排布。" : "无需外部供电，安装在极具带电的高压接头上，1.5kVRMS电气隔离，数据不丢包。"}
                    </div>

                    <div className="space-y-1.5 text-[11px] text-slate-500 leading-normal">
                      <p>✅ 两个测温模式混合组网，通过一个Modbus总线池注入智能网关上传；</p>
                      <p>✅ 告警状态标志在服务器统一翻译判别并触发派发。</p>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 3: POWER QUALITY AND BALANCING INDICATORS */}
          {activeTab === "power" && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Core metrics summary row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Imbalance card */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4">
                  <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
                    <Activity className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">今日峰值三相不平衡</span>
                    <h4 className="text-lg font-bold text-slate-800 font-mono">12.4 %</h4>
                    <span className="text-[9px] text-slate-500">电压不平衡度 1.15% (均在国家规范内)</span>
                  </div>
                </div>

                {/* Power Factor card */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4">
                  <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">实时并网功率因数 (COS φ)</span>
                    <h4 className="text-lg font-bold text-slate-800 font-mono">0.99</h4>
                    <span className="text-[9px] text-emerald-600 font-semibold bg-emerald-50 px-1 py-0.2 rounded inline-block mt-0.5">高水准补偿运行中</span>
                  </div>
                </div>

                {/* Voltage monitor */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4">
                  <div className="p-3 bg-sky-50 text-sky-600 rounded-xl">
                    <Server className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">并网线电压 (Uab / Ubc / Uca)</span>
                    <h4 className="text-sm font-bold text-slate-800 font-mono">398.5V / 397.2V / 399.1V</h4>
                    <span className="text-[9px] text-slate-500">基准频率 50.02 Hz | 谐波总畸变 &lt; 3%</span>
                  </div>
                </div>

              </div>

              {/* Core Charts mapping three-phase load balancing and distortion spectrum */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <InteractiveLineChart
                  title="并网电网三相不平衡度趋势曲线"
                  labels={defaultHourLabels}
                  series={[
                    {
                      name: "电流三相不平衡度 (%)",
                      data: pqData.currentImbalance,
                      color: "#f43f5e",
                    },
                    {
                      name: "电压三相不平衡度 (%)",
                      data: pqData.voltageImbalance,
                      color: "#0ea5e9",
                      lineType: "dashed",
                    }
                  ]}
                  yUnit="%"
                />

                <HarmonicSpectrumChart data={pqData.harmonics} />
              </div>

              {/* Electrical Parameters Table Verification */}
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <h5 className="text-xs font-bold text-slate-700 mb-3 uppercase tracking-wider">并网高压电表测量参数映射表</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                  
                  {/* Phase A */}
                  <div className="p-3 bg-slate-50 rounded-lg space-y-1.5 font-mono">
                    <span className="text-slate-800 font-extrabold font-sans text-[11px] block border-b border-slate-200 pb-1 flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-yellow-400"></span>
                      A相并网参数 (有功/无功/谐波)
                    </span>
                    <div className="flex justify-between"><span>相电压 Ua:</span><span className="text-slate-800 font-bold">{pqData.voltageUa} V</span></div>
                    <div className="flex justify-between"><span>相电流 Ia:</span><span className="text-slate-800 font-bold">{pqData.currentIa} A</span></div>
                    <div className="flex justify-between"><span>有功功率 Pa:</span><span className="text-slate-850 font-bold">182.1 kW</span></div>
                  </div>

                  {/* Phase B */}
                  <div className="p-3 bg-slate-50 rounded-lg space-y-1.5 font-mono">
                    <span className="text-slate-800 font-extrabold font-sans text-[11px] block border-b border-slate-200 pb-1 flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                      B相并网参数
                    </span>
                    <div className="flex justify-between"><span>相电压 Ub:</span><span className="text-slate-800 font-bold">{pqData.voltageUb} V</span></div>
                    <div className="flex justify-between"><span>相电流 Ib:</span><span className="text-slate-800 font-bold">{pqData.currentIb} A</span></div>
                    <div className="flex justify-between"><span>有功功率 Pb:</span><span className="text-slate-850 font-bold">174.6 kW</span></div>
                  </div>

                  {/* Phase C */}
                  <div className="p-3 bg-slate-50 rounded-lg space-y-1.5 font-mono">
                    <span className="text-slate-800 font-extrabold font-sans text-[11px] block border-b border-slate-200 pb-1 flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                      C相并网参数
                    </span>
                    <div className="flex justify-between"><span>相电压 Uc:</span><span className="text-slate-800 font-bold">{pqData.voltageUc} V</span></div>
                    <div className="flex justify-between"><span>相电流 Ic:</span><span className="text-slate-800 font-bold">{pqData.currentIc} A</span></div>
                    <div className="flex justify-between"><span>有功功率 Pc:</span><span className="text-slate-850 font-bold">191.3 kW</span></div>
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* TAB 4: ALARM MANAGEMENT CENTER */}
          {activeTab === "alarms" && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Control Header */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">配电系统告警拦截与处理平面 (交互演示)</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    系统根据有线温度、无线温度、环境探测器反馈阈值进行实时判别，可模拟清消、派遣工单。
                  </p>
                </div>
                
                {/* One click restore */}
                <button
                  onClick={() => onTriggerSimulation("NORMAL")}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-200 flex items-center gap-1.5 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-indigo-500" />
                  一键重置/清除所有活动告警
                </button>
              </div>

              {/* Real-time active alerts table */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                  <h5 className="text-xs font-extrabold text-slate-700">当前活动事件列表 ({alarms.filter(a => a.status === "active").length})</h5>
                  <span className="text-[10px] text-slate-400 font-mono">告警自动锁定机制</span>
                </div>

                <div className="overflow-x-auto">
                  {alarms.length === 0 ? (
                    <div className="p-10 text-center text-slate-400 space-y-2">
                       <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
                       <p className="text-xs">所有的环境和并网柜测温数据都在安全指标之内</p>
                    </div>
                  ) : (
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/55 text-slate-400 font-bold font-sans uppercase">
                          <th className="p-3">事件时间/单号</th>
                          <th className="p-3">技术来源</th>
                          <th className="p-3">异常部件</th>
                          <th className="p-3">告警级别</th>
                          <th className="p-3">采集数值 / 报警值</th>
                          <th className="p-3">故障详细描述</th>
                          <th className="p-3 text-center">操作响应</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150 font-medium">
                        {alarms.map((al) => (
                          <tr key={al.id} className="hover:bg-slate-50/40">
                            <td className="p-3 font-mono text-slate-500">
                              <div>{al.triggerTime}</div>
                              <div className="text-[8px] text-slate-400">ID: {al.id}</div>
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                al.category === "测温" ? "text-indigo-700 bg-indigo-50" : "text-amber-700 bg-amber-50"
                              }`}>
                                {al.category}
                              </span>
                            </td>
                            <td className="p-3 text-slate-700">{al.deviceName} - {al.metricName}</td>
                            <td className="p-3">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                                al.level === "error"
                                  ? "bg-red-500 text-white animate-pulse"
                                  : "bg-orange-400 text-white"
                              }`}>
                                <AlertTriangle className="w-3 h-3" />
                                {al.level === "error" ? "二级红色故障" : "三级橙色预警"}
                              </span>
                            </td>
                            <td className="p-3">
                              <span className="font-mono font-bold text-slate-800">{al.value}</span>
                              <span className="text-[10px] text-slate-400 block font-normal">限值: {al.threshold}</span>
                            </td>
                            <td className="p-3 text-slate-500 font-normal leading-relaxed max-w-sm">
                              {al.desc}
                            </td>
                            <td className="p-3 text-center space-x-2">
                              {al.status === "active" ? (
                                <>
                                  <button
                                    onClick={() => {
                                      onClearAlarm(al.id);
                                      alert("告警状态标记清除。提示: 测温探头如未物理降温，下一轮扫描将会再次上触发告警！");
                                    }}
                                    className="px-2.5 py-1 text-[10px] font-bold text-slate-700 bg-white hover:bg-slate-100 rounded border border-slate-200 transition-all"
                                  >
                                    消除
                                  </button>
                                  <button
                                    onClick={() => {
                                      alert(`已向负责【${selectedStation.location}】运维团队派遣巡检工单！\n工单号: EO-2026-${al.id.split('-')[1]}\n触发内容: 并网回路测温/通信排查`);
                                    }}
                                    className="px-2.5 py-1 text-[10px] font-bold text-white bg-slate-800 hover:bg-slate-900 rounded transition-all"
                                  >
                                    派遣消缺工单
                                  </button>
                                </>
                              ) : (
                                <span className="text-slate-400 italic text-[10px]">已联动处置</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              {/* Warning logic explanation */}
              <div className="bg-slate-55 border border-slate-200 rounded-xl p-5 space-y-4">
                <h5 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase">
                  <Activity className="w-4 h-4 text-sky-500" />
                  配电房重点技改为预警和告警系统带来的能力优化对比
                </h5>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-600">
                  <div className="bg-white border border-slate-100 rounded-lg p-3.5 space-y-2">
                    <p className="font-bold text-indigo-700 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                      有线 PT100 铠装测温方案逻辑说明
                    </p>
                    <p className="leading-relaxed text-[11px] text-slate-500">
                      通过精细PT100感温探头串接并网柜进线，数据以毫伏电压信号直连至数据汇集单元，不经无线，不受任何电磁干扰(EMI)。此部分设置了 <strong>橙色 70℃</strong>、<strong>红色 80℃</strong> 二等报警阈值规则。
                    </p>
                  </div>

                  <div className="bg-white border border-slate-100 rounded-lg p-3.5 space-y-2">
                    <p className="font-bold text-teal-700 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
                      无源无线测温方案逻辑说明 (磁饱和感吸取能)
                    </p>
                    <p className="leading-relaxed text-[11px] text-slate-500">
                      315M 无损绑扎包覆在高压母排连接段。只要进线电流大于等效功率，机载CT即可自感励磁产生动能工作，每 5s 发送高精准温度。同样适用服务器判别，从而消除任何传统干电池不耐热和电联接危险。
                    </p>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 5: PHYSICAL DEVICE ASSETS AND MODBUS POLLING DATA */}
          {activeTab === "assets" && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Schematic details and Gateway specs */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Gateway Detail info */}
                <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                  <h4 className="text-xs font-bold text-slate-700 flex items-center gap-2 uppercase">
                    <Settings className="w-4 h-4 text-slate-500" />
                    技改智能数据网关规格
                  </h4>
                  
                  <div className="space-y-3.5 text-xs text-slate-600 font-medium">
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                      <span>网关工作状态</span>
                      <span className="text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full font-bold font-mono">
                        {deviceStatus.gateway.status}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                      <span>设备IP</span>
                      <span className="font-mono text-slate-800">{deviceStatus.gateway.ip}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                      <span>固件版本</span>
                      <span className="font-mono text-slate-800">{deviceStatus.gateway.firmware}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                      <span>有线采集总线端口</span>
                      <span className="text-indigo-600 bg-indigo-50 px-2 rounded-xs font-bold font-mono">
                        MODBUS-RTU Comm 2
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                      <span>无线 Lora 射频段</span>
                      <span className="text-teal-600 bg-teal-50 px-2 rounded-xs font-bold font-mono">
                        315.5 MHz 专属组网
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-2">
                      <span>网络信号质量指数</span>
                      <span className="font-mono font-bold text-emerald-600">{deviceStatus.gateway.signalStrength} dBm (优)</span>
                    </div>
                  </div>

                  <div className="p-3.5 bg-yellow-50 text-yellow-800 rounded-lg text-[11px] leading-relaxed border border-yellow-105/50">
                    💡 <strong>网关级联说明</strong>: 网关包含一个串口输入模组（负责 100m 铠装内 PT100 集线箱的 Modbus 轮询）与无线模块（负责电磁励磁取能传感器数据的接收、解码以及抗杂散滤波算法）。
                  </div>
                </div>

                {/* Technical inventory devices */}
                <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <h5 className="text-xs font-bold text-slate-700 mb-4 uppercase tracking-wider">配电监测改扩建现场硬件登记台账</h5>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-slate-400 font-bold uppercase">
                            <th className="p-3">硬件设备项</th>
                            <th className="p-3">型号/厂家</th>
                            <th className="p-3">接口形式</th>
                            <th className="p-3 text-center">设计接入数量</th>
                            <th className="p-3">说明</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-600">
                          <tr>
                            <td className="p-3 font-bold text-slate-800">有线 PT105 直贴式热敏电阻</td>
                            <td className="p-3">PT100-B铠装 / 光曜智造</td>
                            <td className="p-3 font-mono">CH1-CH6 铠装输入</td>
                            <td className="p-3 text-center font-bold">6 点</td>
                            <td className="p-3 text-slate-400">安装于：进线1（A/B/C）、进线2（A/B/C）</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-bold text-slate-800">高压线夹式无源无线测温传感器</td>
                            <td className="p-3">GY-WTS-CT / 许继电气协作款</td>
                            <td className="p-3 font-mono">315MHz 磁耦合调幅</td>
                            <td className="p-3 text-center font-bold">6 点</td>
                            <td className="p-3 text-slate-400">安装于：进线3（A/B/C）、主母线排（A/B/C）</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-bold text-slate-800">并网多功能电力仪表</td>
                            <td className="p-3">GY-APM810 / 施耐德联合定制</td>
                            <td className="p-3 font-mono">RS485 Modbus TCP</td>
                            <td className="p-3 text-center font-bold">2 台</td>
                            <td className="p-3 text-slate-400">监测 发电表 &amp; 上网表 有功/无功/谐波参数</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-bold text-slate-800">防孤岛保护执行断路器</td>
                            <td className="p-3">GY-ISL-AC / 德力西</td>
                            <td className="p-3 font-mono">以太网自复位干接点</td>
                            <td className="p-3 text-center font-bold">1 套</td>
                            <td className="p-3 text-slate-400">电网异常（电压波动/频率发散）自动跳闸切断并网</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-bold text-slate-800">配电防火光电烟雾浓度传感器</td>
                            <td className="p-3 font-semibold">GY-SD-02 / 正泰安全</td>
                            <td className="p-3 font-mono">4-20mA 模拟量回路</td>
                            <td className="p-3 text-center font-bold">1 台</td>
                            <td className="p-3 text-slate-400">监测配电房烟雾并回馈智能网关发出即时消确锁</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="bg-slate-50 text-[11px] p-4 rounded-xl text-slate-500 space-y-1 mt-6 border border-slate-200">
                    <p className="font-bold text-slate-700">📌 原型客户核对签署提醒：</p>
                    <p>1. 本次技术改造将原有的老旧并网柜无测温缺陷补充完整。两套测温方案通过智能数据网关统一上传，不需要部署外置动力箱。</p>
                    <p>2. 对接平台已完全隔离 <strong>逆变器</strong> 监控流（该流通过并网前一级的电站运维模块管理，不在此配电监控显示，避免资产指标冲突）。</p>
                  </div>
                </div>

              </div>

            </div>
          )}
          </>
          )}
        </main>
      </div>
    </div>
  );
}
