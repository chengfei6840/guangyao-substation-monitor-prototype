/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { TempPoint, DeviceStatus, MeterData, PowerQualityData } from "../types";
import { Thermometer, Zap, ShieldCheck, Activity, Eye, Wifi, AlertTriangle } from "lucide-react";

interface VisualDiagramProps {
  tempPoints: TempPoint[];
  deviceStatus: DeviceStatus;
  metersData: MeterData;
  pqData: PowerQualityData;
  onSelectTempPoint: (point: TempPoint) => void;
  selectedPointId?: string;
}

export default function VisualDiagram({
  tempPoints,
  deviceStatus,
  metersData,
  pqData,
  onSelectTempPoint,
  selectedPointId,
}: VisualDiagramProps) {
  // Get latest values
  const lastActivePowerGen = metersData.genActivePower[metersData.genActivePower.length - 1] || 0;
  const lastActivePowerExp = metersData.exportActivePower[metersData.exportActivePower.length - 1] || 0;

  // Active status groupings
  const line1Temp = tempPoints.filter((t) => t.location === "进线1");
  const line2Temp = tempPoints.filter((t) => t.location === "进线2");
  const line3Temp = tempPoints.filter((t) => t.location === "进线3");
  const busbarTemp = tempPoints.filter((t) => t.location === "母排");

  // Temperature average or critical state
  const getGroupStatus = (points: TempPoint[]) => {
    if (points.some((p) => p.status === "error")) return "error";
    if (points.some((p) => p.status === "warning")) return "warning";
    return "normal";
  };

  const getStatusColor = (status: "normal" | "warning" | "error") => {
    if (status === "error") return "bg-red-500 text-white animate-pulse border-red-600";
    if (status === "warning") return "bg-orange-500 text-white animate-pulse border-orange-600";
    return "bg-emerald-500 text-white border-emerald-600";
  };

  const getStatusBorderLightColor = (status: "normal" | "warning" | "error") => {
    if (status === "error") return "border-red-500 shadow-lg shadow-red-200/50";
    if (status === "warning") return "border-orange-400 shadow-md shadow-orange-100/50";
    return "border-emerald-500/30";
  };

  return (
    <div id="visual-diagram-container" className="relative bg-gradient-to-tr from-slate-50 via-white to-slate-50 border border-slate-100 rounded-2xl p-6 shadow-xs overflow-hidden">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Activity className="w-4 h-4 text-sky-500" />
            配电房一系统接入与测温技改系统拓扑图 (交互式)
          </h4>
          <p className="text-xs text-slate-500 mt-1">
            动态展示现场传感器接入架构，可点击各测温点及设备节点进行关联核对
          </p>
        </div>
        <div className="flex gap-4 text-xs font-medium">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> 正常
          </span>
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-400"></span> 橙色预警 (≥70℃)
          </span>
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span> 红色告警 (≥80℃)
          </span>
        </div>
      </div>

      {/* Grid Flow Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[460px] relative">
        
        {/* Left Side: Local Telemetry Gateway */}
        <div className="lg:col-span-3 flex flex-col justify-between border border-slate-100 bg-slate-50/50 rounded-xl p-4 relative">
          <div className="absolute top-2 right-2 flex items-center gap-1 text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            {deviceStatus.gateway.status}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                <Wifi className="w-4 h-4" />
              </div>
              <div>
                <h5 className="text-xs font-semibold text-slate-700">智能数据网关</h5>
                <p className="text-[10px] text-slate-400 font-mono font-medium">{deviceStatus.gateway.ip}</p>
              </div>
            </div>
            
            <div className="space-y-2 mt-4 text-[11px] text-slate-600">
              <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-100">
                <span className="text-slate-400">固件版本:</span>
                <span className="font-mono text-slate-700">{deviceStatus.gateway.firmware}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-100">
                <span className="text-slate-400 font-medium text-amber-700">有线PT100接入:</span>
                <span className="font-mono text-indigo-600 font-bold bg-indigo-50 px-1.5 py-0.2 rounded">
                  {deviceStatus.gateway.wiredCount} 回路
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-100">
                <span className="text-slate-400 font-medium text-teal-700">无源无线传感器:</span>
                <span className="font-mono text-teal-600 font-bold bg-teal-50 px-1.5 py-0.2 rounded">
                  {deviceStatus.gateway.wirelessCount} 节点
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-400">通信信道:</span>
                <span className="text-slate-700">Modbus/Lora混编</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <h6 className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">配电房外设/安全</h6>
            <div className="space-y-2">
              {/* Smoke Sensor */}
              <div className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-100">
                <span className="text-xs text-slate-600 font-medium flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${deviceStatus.smokeSensor.status === '正常' ? 'bg-emerald-500' : 'bg-red-500 animate-ping'}`}></span>
                  烟纹探测
                </span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${deviceStatus.smokeSensor.status === '正常' ? 'text-emerald-700 bg-emerald-50' : 'text-red-700 bg-red-50'}`}>
                  {deviceStatus.smokeSensor.status} ({deviceStatus.smokeSensor.value}ppm)
                </span>
              </div>

              {/* Camera Video channel */}
              <div className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-100">
                <span className="text-xs text-slate-600 font-medium flex items-center gap-1.5">
                  <Eye className="w-3 w-3 text-slate-400" />
                  摄像头监控
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded text-sky-700 bg-sky-50 flex items-center gap-1">
                  {deviceStatus.camera.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Central: High fidelity Power Flow Wiring Diagram */}
        <div className="lg:col-span-9 flex flex-col justify-between border border-slate-100 rounded-xl p-5 bg-white relative shadow-inner-xs min-h-[460px]">
          
          {/* Main busbar trunk line representation (Horizontal blue paths) */}
          <div className="absolute top-2 w-[85%] border-t-4 border-slate-800 left-10 flex justify-between px-10">
            <span className="text-[9px] text-slate-500 font-mono -mt-5 bg-white px-2">主母线 A相 (35kV变电/并网)</span>
            <span className="text-[9px] text-slate-500 font-mono -mt-5 bg-white px-2">主母线 B相</span>
            <span className="text-[9px] text-slate-500 font-mono -mt-5 bg-white px-2">主母线 C相</span>
          </div>

          {/* Interactive Busbar wireless temps */}
          <div className="absolute top-[8px] left-[45%] flex gap-2">
            {busbarTemp.map(pt => (
              <button
                key={pt.id}
                onClick={() => onSelectTempPoint(pt)}
                className={`py-0.5 px-2 rounded text-[10px] font-mono font-bold transition-all border ${
                  selectedPointId === pt.id ? 'ring-2 ring-indigo-500 scale-105' : ''
                } ${
                  pt.status === "error" ? 'bg-red-500 text-white animate-pulse' :
                  pt.status === "warning" ? 'bg-orange-400 text-white animate-pulse' :
                  'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                }`}
                title={`${pt.pointName}: ${pt.currentValue}℃ | ${pt.scheme === 'WIRELESS' ? '无源无线' : 'PT100'}`}
              >
                母排 {pt.pointName.includes("A") ? "A" : pt.pointName.includes("B") ? "B" : "C"}: {pt.currentValue}℃
              </button>
            ))}
          </div>

          {/* Incoming Lines 1, 2, 3 Grid-tied Cabinets */}
          <div className="grid grid-cols-3 gap-4 mt-8 relative z-10">
            
            {/* 进线 1 Container (有线测温) */}
            <div className={`relative border rounded-xl p-3 bg-slate-50/20 transition-all ${getStatusBorderLightColor(getGroupStatus(line1Temp))}`}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h6 className="text-[11px] font-bold text-slate-800">并网进线1</h6>
                  <p className="text-[9px] text-indigo-600 flex items-center font-semibold mt-0.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-500 mr-1"></span>
                    有线 PT100 方案
                  </p>
                </div>
                <span className={`text-[9px] px-1 rounded font-bold ${getStatusColor(getGroupStatus(line1Temp))}`}>
                  {line1Temp.some(x => x.status !== "normal") ? "异常" : "正常"}
                </span>
              </div>

              {/* Three Phases Temperature Buttons */}
              <div className="space-y-1.5">
                {line1Temp.map(pt => (
                  <button
                    key={pt.id}
                    onClick={() => onSelectTempPoint(pt)}
                    className={`w-full flex justify-between items-center px-2 py-1.5 rounded-md text-[11px] font-mono transition-all border text-left ${
                      selectedPointId === pt.id ? 'bg-slate-900 text-white ring-2 ring-indigo-500' : 'bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 font-sans font-medium text-[10px]">
                      <Thermometer className="w-3 h-3 text-indigo-500" />
                      {pt.pointName.includes("A") ? "A相" : pt.pointName.includes("B") ? "B相" : "C相"}触头
                    </span>
                    <span className={`px-1.5 py-0.2 rounded font-bold ${
                      pt.status === "error" ? "text-red-600 font-extrabold" :
                      pt.status === "warning" ? "text-orange-500 font-extrabold" : "text-slate-800"
                    }`}>
                      {pt.currentValue}℃
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* 进线 2 Container (有线测温 - 有告警) */}
            <div className={`relative border rounded-xl p-3 bg-slate-50/20 transition-all ${getStatusBorderLightColor(getGroupStatus(line2Temp))}`}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h6 className="text-[11px] font-bold text-slate-800">并网进线2</h6>
                  <p className="text-[9px] text-indigo-600 flex items-center font-semibold mt-0.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-500 mr-1"></span>
                    有线 PT100 方案
                  </p>
                </div>
                <span className={`text-[9px] px-1 rounded font-bold ${getStatusColor(getGroupStatus(line2Temp))}`}>
                  {line2Temp.some(x => x.status === "error") ? "红色告警" : line2Temp.some(x => x.status === "warning") ? "橙色预警" : "正常"}
                </span>
              </div>

              {/* Three Phases Temperature Buttons */}
              <div className="space-y-1.5">
                {line2Temp.map(pt => (
                  <button
                    key={pt.id}
                    onClick={() => onSelectTempPoint(pt)}
                    className={`w-full flex justify-between items-center px-2 py-1.5 rounded-md text-[11px] font-mono transition-all border text-left ${
                      selectedPointId === pt.id ? 'bg-slate-900 text-white ring-2 ring-indigo-500' : 'bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 font-sans font-medium text-[10px]">
                      <Thermometer className={`w-3 h-3 ${pt.status === "warning" ? 'text-orange-400 animate-pulse' : 'text-indigo-500'}`} />
                      {pt.pointName.includes("A") ? "A相" : pt.pointName.includes("B") ? "B相" : "C相"}触头
                    </span>
                    <span className={`px-1.5 py-0.2 rounded font-bold ${
                      pt.status === "error" ? "text-red-600 font-extrabold" :
                      pt.status === "warning" ? "text-orange-500 font-extrabold bg-orange-50" : "text-slate-800"
                    }`}>
                      {pt.currentValue}℃
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* 进线 3 Container (无源无线测温 - 有紧急红色告警) */}
            <div className={`relative border rounded-xl p-3 bg-rose-50/5 transition-all ${getStatusBorderLightColor(getGroupStatus(line3Temp))}`}>
              <div className="absolute -top-3.5 right-2 bg-teal-500 text-white px-1.5 py-0.5 rounded text-[8px] font-bold flex items-center gap-0.5 uppercase">
                <Zap className="w-2.5 h-2.5" /> CT自感应无线
              </div>
              
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h6 className="text-[11px] font-bold text-slate-800">并网进线3</h6>
                  <p className="text-[9px] text-teal-600 flex items-center font-semibold mt-0.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-teal-500 mr-1 animate-ping"></span>
                    无源无线方案
                  </p>
                </div>
                <span className={`text-[9px] px-1 rounded font-bold ${getStatusColor(getGroupStatus(line3Temp))}`}>
                  {line3Temp.some(x => x.status === "error") ? "红色告警" : "正常"}
                </span>
              </div>

              {/* Three Phases Temperature Buttons */}
              <div className="space-y-1.5">
                {line3Temp.map(pt => (
                  <button
                    key={pt.id}
                    onClick={() => onSelectTempPoint(pt)}
                    className={`w-full flex justify-between items-center px-2 py-1.5 rounded-md text-[11px] font-mono transition-all border text-left ${
                      selectedPointId === pt.id ? 'bg-slate-900 text-white ring-2 ring-indigo-500' : 'bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 font-sans font-medium text-[10px]">
                      <Thermometer className={`w-3 h-3 ${pt.status === "error" ? 'text-red-500 animate-pulse' : 'text-teal-500'}`} />
                      {pt.pointName.includes("A") ? "A相" : pt.pointName.includes("B") ? "B相" : "C相"}接头
                    </span>
                    <span className={`px-1.5 py-0.2 rounded font-bold ${
                      pt.status === "error" ? "text-red-500 font-black bg-red-100 px-1 rounded animate-pulse" :
                      pt.status === "warning" ? "text-orange-500 font-extrabold" : "text-slate-800"
                    }`}>
                      {pt.currentValue}℃
                    </span>
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Lower Flow Section: Metering Instruments and Islanding Protections */}
          <div className="flex justify-between gap-4 items-center bg-slate-50/55 p-3 rounded-xl border border-slate-100 mt-6 relative">
            
            {/* Anti-islanding system (防孤岛保护) */}
            <div className="flex-1 bg-white border border-slate-100 rounded-lg p-2.5 text-xs">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-slate-700 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  防孤岛保护装置
                </span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                  deviceStatus.antiIslanding.status === '合闸运行' ? 'text-emerald-700 bg-emerald-50' : 'text-red-700 bg-red-50'
                }`}>
                  {deviceStatus.antiIslanding.status}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-2 text-[10px] text-slate-500">
                <div>并网电压: <span className="font-mono text-slate-700">{deviceStatus.antiIslanding.voltage}V</span></div>
                <div>电网频率: <span className="font-mono text-slate-700">{deviceStatus.antiIslanding.frequency}Hz</span></div>
                <div className="col-span-2 text-slate-400 mt-1 leading-tight text-[9px]">
                  上次动作: {deviceStatus.antiIslanding.lastActionType} ({deviceStatus.antiIslanding.lastActionTime})
                </div>
              </div>
            </div>

            {/* Smart Power Meters representing generation & export */}
            <div className="flex-1 bg-white border border-slate-100 rounded-lg p-2.5 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-700 font-bold flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  高压并网电表
                </span>
                <span className="text-[10px] text-slate-400">RS485 Polling</span>
              </div>
              <div className="space-y-1.5 text-[10px] text-slate-600">
                <div className="flex justify-between items-center">
                  <span>发电表有功功率:</span>
                  <span className="font-mono text-slate-800 font-bold">{lastActivePowerGen} kW</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>上网表有功功率:</span>
                  <span className="font-mono text-slate-800 font-bold">{lastActivePowerExp} kW</span>
                </div>
                <div className="flex justify-between items-center text-[9px] border-t border-dashed border-slate-100 pt-1 text-slate-400">
                  <span>本月发电比: {(lastActivePowerExp && lastActivePowerGen) ? ((lastActivePowerExp / lastActivePowerGen) * 100).toFixed(1) : 0}%</span>
                  <span>今日发电: {metersData.genTodayEnergy} kWh</span>
                </div>
              </div>
            </div>

            {/* Three-Phase Imbalance indicators and power factor summary */}
            <div className="flex-1 bg-white border border-slate-100 rounded-lg p-2.5 text-xs">
              <span className="text-slate-700 font-bold flex items-center gap-1 mb-1.5">
                <Activity className="w-3.5 h-3.5 text-sky-500" />
                电能质量诊断
              </span>
              <div className="space-y-1 text-[10px] text-slate-500">
                <div className="flex justify-between">
                  <span>电流不平衡度:</span>
                  <span className={`font-mono font-bold ${pqData.currentImbalance[pqData.currentImbalance.length-1] > 10 ? 'text-amber-500' : 'text-slate-700'}`}>
                    {pqData.currentImbalance[pqData.currentImbalance.length - 1]}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>功率因数 (PF):</span>
                  <span className="font-mono font-bold text-slate-700">
                    {pqData.powerFactor[pqData.powerFactor.length - 1]}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>谐波畸变率:</span>
                  <span className="font-mono font-bold text-slate-700">
                    THD-u: 1.5% | THD-i: 3.4%
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Power flow connection wires representation (SVG background flow overlay) */}
          <div className="absolute inset-0 pointer-events-none flex flex-col justify-end">
            {/* Elegant schematic connector lines using grid lines */}
            <svg className="w-full h-full absolute inset-0 z-0 opacity-10">
              <path d="M 120 180 L 120 340 L 400 340" fill="none" stroke="#6366f1" strokeWidth="2" strokeDasharray="4 4" />
              <path d="M 400 180 L 400 340" fill="none" stroke="#3b82f6" strokeWidth="2" />
              <path d="M 680 180 L 680 340 L 400 340" fill="none" stroke="#14b8a6" strokeWidth="2" strokeDasharray="4 4" />
            </svg>
          </div>

        </div>

      </div>
    </div>
  );
}
