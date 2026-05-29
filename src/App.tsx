/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { StationConfig, TempPoint, MeterData, PowerQualityData, DeviceStatus, AlarmItem } from "./types";
import {
  mockStations,
  initialTempPoints,
  initialMetersData,
  initialPowerQuality,
  initialDeviceStatus,
  initialAlarms
} from "./mockData";
import WebDashboard from "./components/WebDashboard";
import MobileDashboard from "./components/MobileDashboard";
import { Smartphone, Monitor, Info, CheckCircle2, ShieldEllipsis, ShieldCheck } from "lucide-react";

export default function App() {
  // Client mode switcher: "web" (🖥️ Web端后台) vs "mobile" (📱 微信小程序)
  const [platformMode, setPlatformMode] = useState<"web" | "mobile">("web");

  // Global Interactive States
  const [selectedStation, setSelectedStation] = useState<StationConfig>(mockStations[0]);

  // Devices & Measurements State
  const [tempPoints, setTempPoints] = useState<TempPoint[]>(initialTempPoints);
  const [metersData, setMetersData] = useState<MeterData>(initialMetersData);
  const [pqData, setPqData] = useState<PowerQualityData>(initialPowerQuality);
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>(initialDeviceStatus);
  const [alarms, setAlarms] = useState<AlarmItem[]>(initialAlarms);

  // Warning thresholds
  const [warningThreshold, setWarningThreshold] = useState<number>(70);
  const [errorThreshold, setErrorThreshold] = useState<number>(80);

  // INTERACTIVE ALARM SIMULATION LOGIC:
  const handleTriggerSimulation = (type: "NORMAL" | "HIGH_TEMP" | "SMOKE" | "IMBALANCE") => {
    if (type === "NORMAL") {
      // Restore all temperatures to safe values
      setTempPoints((prev) =>
        prev.map((p) => {
          let normalVal = p.currentValue;
          if (p.id === "T-04") normalVal = 52.4; // Was warning
          if (p.id === "T-08") normalVal = 56.1; // Was error
          return {
            ...p,
            currentValue: normalVal,
            status: "normal",
            history: p.history.map((h, i) => (i === p.history.length - 1 ? normalVal : h)),
          };
        })
      );
      // Reset smoke
      setDeviceStatus((prev) => ({
        ...prev,
        smokeSensor: { status: "正常", value: 12 },
      }));
      // Wipe active warnings
      setAlarms([]);
    } else if (type === "HIGH_TEMP") {
      // Heat up Wired and wireless nodes specifically
      setTempPoints((prev) =>
        prev.map((p) => {
          let val = p.currentValue;
          let status: "normal" | "warning" | "error" = "normal";
          if (p.id === "T-04") {
            val = 71.5; // Wired warning
            status = "warning";
          }
          if (p.id === "T-08") {
            val = 86.5; // Wireless error alarm
            status = "error";
          }
          return {
            ...p,
            currentValue: val,
            status,
            history: p.history.map((h, i) => (i === p.history.length - 1 ? val : h)),
          };
        })
      );

      // Append alarms if not existing
      setAlarms((prev) => {
        const tempAlarms: AlarmItem[] = [
          {
            id: "AL-1001",
            stationName: selectedStation.name,
            deviceName: "并网柜进线3",
            category: "测温",
            metricName: "B相接头温度",
            level: "error",
            value: "86.5 ℃",
            threshold: `${errorThreshold}.0 ℃ (红色告警)`,
            triggerTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
            status: "active",
            desc: "【无源无线测温点】进线3 B相接头突破 80℃ 红色大负荷报警保护线，探测高阻抗阻力引起的热效应。请立即指派团队排查高负荷触头松动。"
          },
          {
            id: "AL-1002",
            stationName: selectedStation.name,
            deviceName: "并网柜进线2",
            category: "测温",
            metricName: "A相触头温度",
            level: "warning",
            value: "71.5 ℃",
            threshold: `${warningThreshold}.0 ℃ (橙色预警)`,
            triggerTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
            status: "active",
            desc: "【有线PT100传感器】并网柜进线2 A相检测温度达 71.5℃，进入预警防线。"
          }
        ];

        // Clean out duplicates
        const filteredPrev = prev.filter(a => a.id !== "AL-1001" && a.id !== "AL-1002");
        return [...tempAlarms, ...filteredPrev];
      });
    } else if (type === "SMOKE") {
      // Trigger Smoke densityObscuration
      setDeviceStatus((prev) => ({
        ...prev,
        smokeSensor: { status: "探测有烟报警", value: 78 },
      }));

      // Append fire alarm item
      setAlarms((prev) => {
        const smokeAlarm: AlarmItem = {
          id: "AL-1005",
          stationName: selectedStation.name,
          deviceName: "配电房环境",
          category: "烟雾",
          metricName: "防火烟雾传感器动作",
          level: "error",
          value: "78 ppm",
          threshold: "30 ppm (消防阀值)",
          triggerTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
          status: "active",
          desc: "光电探测器反馈配电高位房中出现高浓度浮悬颗粒物累计 78ppm。已开启强制抽风与消防告警下行联动！"
        };
        const hasIt = prev.some(a => a.id === "AL-1005");
        return hasIt ? prev : [smokeAlarm, ...prev];
      });
    }
  };

  // Clear single alarm item
  const handleClearAlarm = (alarmId: string) => {
    setAlarms((prev) => prev.filter((a) => a.id !== alarmId));
    
    // Also reset values back to safe limits
    if (alarmId === "AL-1001") {
      setTempPoints((current) =>
        current.map((pt) =>
          pt.id === "T-08" ? { ...pt, currentValue: 54.2, status: "normal" } : pt
        )
      );
    }
    if (alarmId === "AL-1002") {
      setTempPoints((current) =>
        current.map((pt) =>
          pt.id === "T-04" ? { ...pt, currentValue: 52.1, status: "normal" } : pt
        )
      );
    }
    if (alarmId === "AL-1005") {
      setDeviceStatus((prev) => ({
        ...prev,
        smokeSensor: { status: "正常", value: 12 },
      }));
    }
  };

  // Upward threshold modifier
  const handleModifyThreshold = (warning: number, error: number) => {
    setWarningThreshold(warning);
    setErrorThreshold(error);

    // Dynamic warning reevaluation base on new levels set
    setTempPoints((prev) =>
      prev.map((pt) => {
        let status: "normal" | "warning" | "error" = "normal";
        if (pt.currentValue >= error) {
          status = "error";
        } else if (pt.currentValue >= warning) {
          status = "warning";
        }
        return { ...pt, status };
      })
    );
  };

  return (
    <div id="application-wrapper" className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans transition-all">
      
      {/* PERSISTENT TOP PROTOTYPE WORKSPACE CONTROL BAR */}
      <div id="prototype-stage-header" className="bg-slate-950 px-6 py-3 flex flex-wrap items-center justify-between gap-4 border-b border-slate-850 z-50">
        
        {/* Stage Header Info */}
        <div className="flex items-center gap-3">
          <div className="px-2.5 py-1 bg-sky-500/10 border border-sky-400/20 text-sky-400 rounded text-[10px] font-extrabold uppercase tracking-widest animate-pulse">
            高保真交互原型 Workspace
          </div>
          <div className="hidden sm:block">
            <h2 className="text-xs font-bold text-slate-200">
              配电房监测技改项目 · 需求核对与功能确认看板
            </h2>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
              <span>业务边界及逻辑核定中 (支持PT100有线/Ct无源无线两套混用)</span>
            </div>
          </div>
        </div>

        {/* Client Selector (Desktop Web view VS WeChat mini-program mockup toggle) */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setPlatformMode("web")}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all duration-200 ${
              platformMode === "web"
                ? "bg-sky-600 text-white shadow-md shadow-sky-600/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>🖥️ 电脑端管理大屏 (SaaS后台)</span>
          </button>
          
          <button
            onClick={() => setPlatformMode("mobile")}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all duration-200 ${
              platformMode === "mobile"
                ? "bg-[#00796b] text-white shadow-md shadow-[#00796b]/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>📱 手机端 (微信小程序)</span>
          </button>
        </div>

        {/* Action guidelines */}
        <div className="text-[10px] text-slate-400 bg-slate-900 border border-slate-850 px-3 py-1.5 rounded-lg">
          <span className="font-extrabold text-sky-400">💡 演示说明: </span>
          <span>双端深度数据联动，上方面板提供“测试告警一键写入”来验证预警指示逻辑！</span>
        </div>
      </div>

      {/* CORE ACTIVE SCREEN AREA */}
      <div id="active-visual-surface" className="flex-1 overflow-auto bg-slate-950">
        {platformMode === "web" ? (
          <WebDashboard
            stations={mockStations}
            selectedStation={selectedStation}
            setSelectedStation={setSelectedStation}
            tempPoints={tempPoints}
            metersData={metersData}
            pqData={pqData}
            deviceStatus={deviceStatus}
            alarms={alarms}
            onTriggerSimulation={handleTriggerSimulation}
            onClearAlarm={handleClearAlarm}
            onModifyThreshold={handleModifyThreshold}
            warningThreshold={warningThreshold}
            errorThreshold={errorThreshold}
          />
        ) : (
          <div className="py-10 bg-slate-900 flex-1 min-h-[calc(100vh-65px)]">
            <MobileDashboard
              stations={mockStations}
              selectedStation={selectedStation}
              setSelectedStation={setSelectedStation}
              tempPoints={tempPoints}
              metersData={metersData}
              pqData={pqData}
              deviceStatus={deviceStatus}
              alarms={alarms}
              onTriggerSimulation={handleTriggerSimulation}
              onClearAlarm={handleClearAlarm}
            />
          </div>
        )}
      </div>

    </div>
  );
}
