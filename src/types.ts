/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Define core interfaces and types for the Photovoltaic Distribution Room Monitoring

export interface AlarmItem {
  id: string;
  stationName: string;
  deviceName: string;
  category: string; // "测温" | "烟雾" | "防孤岛" | "通信" | "电能质量"
  metricName: string; // e.g., "A相温度", "烟雾浓度"
  level: "warning" | "error"; // warning: 橙色预警, error: 红色告警
  value: string;
  threshold: string;
  triggerTime: string;
  status: "active" | "cleared" | "processing";
  desc: string;
}

export type TempScheme = "PT100" | "WIRELESS"; // PT100: 有线PT100测温, WIRELESS: 无源无线测温

export interface TempPoint {
  id: string;
  pointName: string; // e.g. "并网进线1 A相"
  location: "进线1" | "进线2" | "进线3" | "线缆接头" | "母排";
  scheme: TempScheme;
  currentValue: number;
  history: number[]; // Array of last 10 hourly data
  status: "normal" | "warning" | "error";
  batteryLevel?: string; // For wireless, CT self-powered so maybe "无源(CT自感应)"
  wiredChannel?: string; // For PT100, e.g., "第1通道"
}

export interface MeterData {
  timeLabels: string[];
  // 发电表
  genActivePower: number[];      // 发电有功功率 kW
  genTodayEnergy: number;         // 今日发电电量 kWh
  genTotalEnergy: number;         // 累计发电电量 kWh
  // 上网表
  exportActivePower: number[];   // 上网有功功率 kW
  exportTodayEnergy: number;      // 今日上网电量 kWh
  exportTotalEnergy: number;      // 累计上网电量 kWh
}

export interface PowerQualityData {
  timeLabels: string[];
  voltageImbalance: number[];     // 三相电压不平衡度 %
  currentImbalance: number[];     // 三相电流不平衡度 %
  powerFactor: number[];          // 功率因数 (0.0 - 1.0)
  harmonics: { order: number; value: number }[]; // 谐波分析 (% of fundamental)
  currentIa: number;
  currentIb: number;
  currentIc: number;
  voltageUa: number;
  voltageUb: number;
  voltageUc: number;
}

export interface DeviceStatus {
  antiIslanding: {
    status: "合闸运行" | "分闸跳闸" | "故障故障";
    voltage: number;
    frequency: number;
    lastActionTime: string;
    lastActionType: string;
    breakerStatus: "ON" | "OFF";
  };
  smokeSensor: {
    status: "正常" | "探测有烟报警";
    value: number; // ppm or obscuration
  };
  camera: {
    status: "在线" | "离线";
    streamUrl: string;
    ptzAngle: string;
  };
  gateway: {
    status: "在线" | "离线";
    signalStrength: number; // dBm
    telemetryRate: string;   // e.g. "10s / 次"
    wiredCount: number;      // pt100 sensors reading
    wirelessCount: number;   // wireless sensors reading
    ip: string;
    firmware: string;
  };
}

export interface StationConfig {
  id: string;
  name: string;
  capacity: string;
  location: string;
  installDate: string;
}
