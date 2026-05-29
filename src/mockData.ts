/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StationConfig, TempPoint, MeterData, PowerQualityData, DeviceStatus, AlarmItem } from "./types";

// Stations List
export const mockStations: StationConfig[] = [
  {
    id: "ST-01",
    name: "光曜高新高新园区1号并网电站",
    capacity: "1.2 MWp",
    location: "杭州市高新三路12号 配电房1A楼",
    installDate: "2024-05-18",
  },
  {
    id: "ST-02",
    name: "光曜西湖科创2号分布式屋顶电站",
    capacity: "850 kWp",
    location: "杭州市西湖科技园B栋 配电房3F",
    installDate: "2025-01-20",
  }
];

// Hour Labels for charts
export const defaultHourLabels = [
  "00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"
];

// Grid-tied Cabinet Temp Sensors (Wired PT100 & Passive Wireless mixed)
export const initialTempPoints: TempPoint[] = [
  // 进线 1 (有线 PT100 方案)
  {
    id: "T-01",
    pointName: "并网柜进线1 A相触头",
    location: "进线1",
    scheme: "PT100",
    currentValue: 48.6,
    history: [30, 31, 33, 35, 41, 45, 48, 47, 46, 47, 48.6],
    status: "normal",
    wiredChannel: "通道CH1"
  },
  {
    id: "T-02",
    pointName: "并网柜进线1 B相触头",
    location: "进线1",
    scheme: "PT100",
    currentValue: 51.2,
    history: [32, 33, 35, 38, 43, 47, 51.2, 50, 48, 49, 51.2],
    status: "normal",
    wiredChannel: "通道CH2"
  },
  {
    id: "T-03",
    pointName: "并网柜进线1 C相触头",
    location: "进线1",
    scheme: "PT100",
    currentValue: 49.8,
    history: [31, 32, 34, 37, 42, 46, 49.8, 48, 47, 48, 49.8],
    status: "normal",
    wiredChannel: "通道CH3"
  },

  // 进线 2 (同为有线 PT100 方案)
  {
    id: "T-04",
    pointName: "并网柜进线2 A相触头",
    location: "进线2",
    scheme: "PT100",
    currentValue: 71.5, // Alerting
    history: [34, 36, 40, 48, 55, 62, 71.5, 69, 66, 68, 71.5],
    status: "warning",
    wiredChannel: "通道CH4"
  },
  {
    id: "T-05",
    pointName: "并网柜进线2 B相触头",
    location: "进线2",
    scheme: "PT100",
    currentValue: 53.4,
    history: [31, 33, 36, 40, 44, 49, 53.4, 52, 50, 51, 53.4],
    status: "normal",
    wiredChannel: "通道CH5"
  },
  {
    id: "T-06",
    pointName: "并网柜进线2 C相触头",
    location: "进线2",
    scheme: "PT100",
    currentValue: 55.1,
    history: [32, 34, 37, 42, 46, 51, 55.1, 54, 52, 53, 55.1],
    status: "normal",
    wiredChannel: "通道CH6"
  },

  // 进线 3 (无源无线测温方案 - CT自感应能取电)
  {
    id: "T-07",
    pointName: "并网柜进线3 A相接头",
    location: "进线3",
    scheme: "WIRELESS",
    currentValue: 58.2,
    history: [32, 34, 38, 44, 49, 54, 58.2, 56, 55, 57, 58.2],
    status: "normal",
    batteryLevel: "无源(CT磁饱能感应)"
  },
  {
    id: "T-08",
    pointName: "并网柜进线3 B相接头",
    location: "进线3",
    scheme: "WIRELESS",
    currentValue: 86.5, // Error (Alarming Level)
    history: [35, 42, 50, 61, 70, 78, 86.5, 84, 82, 85, 86.5],
    status: "error",
    batteryLevel: "无源(CT磁饱能感应)"
  },
  {
    id: "T-09",
    pointName: "并网柜进线3 C相接头",
    location: "进线3",
    scheme: "WIRELESS",
    currentValue: 61.3,
    history: [33, 35, 40, 46, 52, 57, 61.3, 59, 58, 60, 61.3],
    status: "normal",
    batteryLevel: "无源(CT磁饱能感应)"
  },

  // 母排连接点 (无源无线测温)
  {
    id: "T-10",
    pointName: "配电主母线排 A节点",
    location: "母排",
    scheme: "WIRELESS",
    currentValue: 46.2,
    history: [30, 31, 33, 36, 40, 44, 46.2, 45, 44, 45, 46.2],
    status: "normal",
    batteryLevel: "无源(CT磁饱能感应)"
  },
  {
    id: "T-11",
    pointName: "配电主母线排 B节点",
    location: "母排",
    scheme: "WIRELESS",
    currentValue: 47.5,
    history: [31, 32, 34, 38, 41, 45, 47.5, 46, 45, 46, 47.5],
    status: "normal",
    batteryLevel: "无源(CT磁饱能感应)"
  },
  {
    id: "T-12",
    pointName: "配电主母线排 C节点",
    location: "母排",
    scheme: "WIRELESS",
    currentValue: 45.9,
    history: [29, 30, 32, 35, 39, 43, 45.9, 44, 43, 44, 45.9],
    status: "normal",
    batteryLevel: "无源(CT磁饱能感应)"
  }
];

// Electricity Meter Metrics (Wired/Smart Gateway Serial bus polling)
export const initialMetersData: MeterData = {
  timeLabels: ["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"],
  // 发电表
  genActivePower: [0, 0, 0, 12, 180, 450, 720, 890, 650, 240, 5, 0],
  genTodayEnergy: 3421.5,
  genTotalEnergy: 489124.8,
  // 上网表 (Export to Grid)
  exportActivePower: [0, 0, 0, 8, 140, 380, 610, 760, 550, 190, 2, 0],
  exportTodayEnergy: 2894.2,
  exportTotalEnergy: 395123.6,
};

// Power Quality indices
export const initialPowerQuality: PowerQualityData = {
  timeLabels: ["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"],
  voltageImbalance: [0.32, 0.35, 0.31, 0.42, 0.65, 0.88, 1.15, 0.94, 0.78, 0.52, 0.41, 0.35], // Normal limit is <2%
  currentImbalance: [1.2, 1.4, 1.1, 2.5, 4.8, 8.9, 12.4, 9.8, 7.5, 4.2, 2.1, 1.5], // Limit <15%
  powerFactor: [0.96, 0.96, 0.95, 0.97, 0.98, 0.99, 0.99, 0.99, 0.98, 0.97, 0.96, 0.96],
  harmonics: [
    { order: 3, value: 1.8 },
    { order: 5, value: 3.2 },
    { order: 7, value: 2.1 },
    { order: 11, value: 1.4 },
    { order: 13, value: 0.9 },
    { order: 17, value: 0.6 },
    { order: 19, value: 0.4 },
  ],
  currentIa: 78.4,
  currentIb: 75.2,
  currentIc: 82.1,
  voltageUa: 228.4,
  voltageUb: 226.9,
  voltageUc: 230.1,
};

// Peripheral Devices & Telemetry Gateway Status
export const initialDeviceStatus: DeviceStatus = {
  antiIslanding: {
    status: "合闸运行",
    voltage: 398.5,
    frequency: 50.02,
    lastActionTime: "2026-05-28 06:14:02",
    lastActionType: "自检合闸完成",
    breakerStatus: "ON",
  },
  smokeSensor: {
    status: "正常",
    value: 12, // ppm (Normal obscuration level)
  },
  camera: {
    status: "在线",
    streamUrl: "[Simulated CCTV Matrix Channel 1]",
    ptzAngle: "H: 120° V: -15°",
  },
  gateway: {
    status: "在线",
    signalStrength: -68, // Good
    telemetryRate: "5s / 频发次",
    wiredCount: 6,       // T-01 ~ T-06 PT100
    wirelessCount: 6,    // T-07 ~ T-12 Wireless CT sensors
    ip: "192.168.10.25",
    firmware: "GW-Modbus-v3.4.12",
  }
};

// Initial Core Alarms
export const initialAlarms: AlarmItem[] = [
  {
    id: "AL-1001",
    stationName: "光曜高新高新园区1号并网电站",
    deviceName: "并网柜进线3",
    category: "测温",
    metricName: "B相接头温度",
    level: "error",
    value: "86.5 ℃",
    threshold: "80.0 ℃ (告警阈值)",
    triggerTime: "2026-05-28 09:12:44",
    status: "active",
    desc: "并网进线3测温点达到 86.5℃，超过 80℃ 红色告警设定值，为【无源无线测温方案】。请立即排查触头松动或过负荷。"
  },
  {
    id: "AL-1002",
    stationName: "光曜高新高新园区1号并网电站",
    deviceName: "并网柜进线2",
    category: "测温",
    metricName: "A相触头温度",
    level: "warning",
    value: "71.5 ℃",
    threshold: "70.0 ℃ (预警阈值)",
    triggerTime: "2026-05-28 10:05:12",
    status: "active",
    desc: "并网进线2 A相达到 71.5℃，超过 70℃ 橙色预警设定值，为【有线PT100方案】测得温度。处于持续升温形态。"
  },
  {
    id: "AL-1003",
    stationName: "光曜高新高新园区1号并网电站",
    deviceName: "智能网关",
    category: "通信",
    metricName: "信号弱衰减",
    level: "warning",
    value: "-78 dBm",
    threshold: "-75 dBm (弱信号预警)",
    triggerTime: "2026-05-28 08:31:00",
    status: "active",
    desc: "智能网关4G信号在特定频段抖动衰减，信号偏弱，但心跳与遥测功能目前传输正常。"
  }
];
