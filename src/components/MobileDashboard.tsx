/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { TempPoint, DeviceStatus, MeterData, PowerQualityData, StationConfig, AlarmItem } from "../types";
import {
  Activity,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Video,
  ShieldAlert,
  ChevronRight,
  Sparkles,
  Smartphone,
  Grid,
  TrendingUp,
  Home,
  User,
  Zap,
  ArrowRight,
  Server,
  Power,
  Search,
  Check,
  RefreshCw,
  Clock,
  ExternalLink,
  ShieldCheck,
  CameraOff
} from "lucide-react";

interface MobileDashboardProps {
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
}

export default function MobileDashboard({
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
}: MobileDashboardProps) {
  // Mobile active root tab: "home" | "station" | "mine"
  const [activeTab, setActiveTab] = useState<"home" | "station" | "mine">("home");

  // Middle sub-segment selector: "ops" (电站运维) vs "cabinet" (配电房监测, Default)
  const [selectedSegment, setSelectedSegment] = useState<"ops" | "cabinet">("cabinet");

  // Sub-page overlay state to drill down into the 4 shortcut options:
  // "dashboard" (Default) | "whole" | "single" | "alarm" | "curves"
  const [subPage, setSubPage] = useState<"dashboard" | "whole" | "single" | "alarm" | "curves">("dashboard");

  // High fidelity states matching the provided screenshots
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(true);
  const [riskTab, setRiskTab] = useState<"temp" | "balance">("temp");
  const [searchQuery, setSearchQuery] = useState("");
  const [stationFilter, setStationFilter] = useState<"all" | "temp" | "current" | "voltage">("all");
  const [isStationSelectorDropdownOpen, setIsStationSelectorDropdownOpen] = useState(false);
  const [tempTab, setTempTab] = useState<"inlet" | "outlet">("inlet");

  // WeChat High Fidelity Alarm page States
  const [alarmTab, setAlarmTab] = useState<"all" | "handled" | "unhandled">("all");
  const [selectedAlarmForDetail, setSelectedAlarmForDetail] = useState<any>(null);
  const [isAlarmFilterDropdownOpen, setIsAlarmFilterDropdownOpen] = useState(false);
  const [alarmFilterConfig, setAlarmFilterConfig] = useState({
    station: "all",
    category: "all",
    point: "all"
  });

  // Curves page High Fidelity states matching screenshots
  const [curvesActiveTab, setCurvesActiveTab] = useState<"temp" | "unbalance" | "meter" | "quality" | "security">("meter");
  const [isCurvesStationDropdownOpen, setIsCurvesStationDropdownOpen] = useState(false);
  const [curvesStationIndex, setCurvesStationIndex] = useState(0); // index of station / cable selected
  const [curvesDate, setCurvesDate] = useState("2026-05-29");
  const [hoveredTempPoint, setHoveredTempPoint] = useState<number | null>(null);
  const [hoveredUnbalancePoint, setHoveredUnbalancePoint] = useState<number | null>(null);
  const [curvesMeterType, setCurvesMeterType] = useState<"generation" | "export">("generation");
  const [curvesDetailSegment, setCurvesDetailSegment] = useState<"all" | "sharp" | "peak" | "flat" | "valley">("all");
  const [hoveredMeterPoint, setHoveredMeterPoint] = useState<number | null>(null);
  const [curvesQualityDevice, setCurvesQualityDevice] = useState<string>("0");
  const [isCurvesDeviceDropdownOpen, setIsCurvesDeviceDropdownOpen] = useState(false);
  const [hoveredFreqPoint, setHoveredFreqPoint] = useState<number | null>(null);
  const [hoveredFactorPoint, setHoveredFactorPoint] = useState<number | null>(null);
  const [hoveredVoltHarmPoint, setHoveredVoltHarmPoint] = useState<number | null>(null);
  const [hoveredCurrHarmPoint, setHoveredCurrHarmPoint] = useState<number | null>(null);

  // Security curves and alarm history events states
  const [securityEventCatFilter, setSecurityEventCatFilter] = useState<"all" | "smoke" | "camera" | "islanding" | "gateway">("all");
  const [securityEventStatusFilter, setSecurityEventStatusFilter] = useState<"all" | "handled" | "unhandled">("all");
  const [selectedSecurityEvent, setSelectedSecurityEvent] = useState<any>(null);

  const [mobileAlarmList, setMobileAlarmList] = useState([
    {
      id: "AL001",
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      category: "三相不平衡 / 东兴工业区并网柜网关-上网表1",
      deviceType: "三相不平衡",
      deviceName: "东兴工业区并网柜网关-上网表1",
      pointName: "电流不平衡率",
      content: "测试",
      value: "188.03",
      time: "2026-05-29 04:02:20",
      status: "handled", // handled = 已处理, unhandled = 未处理
      handledTime: "2026-05-29 05:17:21",
      handledBy: "-",
      plan: "系统上报解除",
      image: "--"
    },
    {
      id: "AL002",
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      category: "三相不平衡 / 东兴工业区并网柜网关-上网表1",
      deviceType: "三相不平衡",
      deviceName: "东兴工业区并网柜网关-上网表1",
      pointName: "电流不平衡率",
      content: "测试",
      value: "128.13",
      time: "2026-05-29 03:02:20",
      status: "handled",
      handledTime: "2026-05-29 04:15:10",
      handledBy: "-",
      plan: "系统上报解除",
      image: "--"
    },
    {
      id: "AL003",
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      category: "三相不平衡 / 东兴工业区并网柜网关-上网表1",
      deviceType: "三相不平衡",
      deviceName: "东兴工业区并网柜网关-上网表1",
      pointName: "电流不平衡率",
      content: "测试",
      value: "126.63",
      time: "2026-05-29 01:47:21",
      status: "handled",
      handledTime: "2026-05-29 02:30:15",
      handledBy: "-",
      plan: "系统上报解除",
      image: "--"
    },
    {
      id: "AL004",
      stationName: "慈溪龙宇电子分布式并网点",
      category: "并网柜温升 / 慈溪主受、进线开关101",
      deviceType: "并网柜测温",
      deviceName: "慈溪主受、进线开关101",
      pointName: "C相触头温度",
      content: "触头连接点温升异常",
      value: "74.50 °C",
      time: "2026-05-29 07:11:05",
      status: "unhandled",
      handledTime: "",
      handledBy: "",
      plan: "等待现场核线和接头红外校验",
      image: "--"
    },
    {
      id: "AL005",
      stationName: "东兴村并网配电微网电站",
      category: "通讯中断 / 东兴村集中采集网关A",
      deviceType: "通讯在线监控",
      deviceName: "东兴村集中采集网关A",
      pointName: "网关在线心跳值",
      content: "保持链路网络丢动率偏高",
      value: "92.5%",
      time: "2026-05-29 08:24:02",
      status: "unhandled",
      handledTime: "",
      handledBy: "",
      plan: "重启路由器和交换机通道",
      image: "--"
    }
  ]);

  // Active alarm items
  const activeAlarmList = useMemo(() => {
    return alarms.filter((a) => a.status === "active");
  }, [alarms]);

  // Dynamic high fidelity simulation of 1440 points for Switchgear Temperature (24h * 60m)
  const tempTableData = useMemo(() => {
    const data = [];
    for (let i = 0; i < 1440; i++) {
      const hh = Math.floor(i / 60).toString().padStart(2, "0");
      const mm = (i % 60).toString().padStart(2, "0");
      
      // Temperature wave with realistic morning coolness and daytime peak load variations
      const timeFactor = (i / 1440) * Math.PI * 2;
      const baseTemp = 25.1 + 1.2 * Math.sin(timeFactor - Math.PI / 2) + Math.sin(i / 15) * 0.06;
      
      const valA = baseTemp + Math.sin(i / 60) * 0.05;
      const valB = baseTemp + Math.cos(i / 50) * 0.04;
      const valC = baseTemp + 0.2 + Math.sin(i / 70) * 0.08;
      
      data.push({
        time: `${hh}:${mm}`,
        a: `${valA.toFixed(1)}°C`,
        b: `${valB.toFixed(1)}°C`,
        c: `${valC.toFixed(1)}°C`,
        valA,
        valB,
        valC
      });
    }
    return data;
  }, []);

  // Three phase unbalance data 96 points (24h * 4 intervals per hour)
  const unbalanceTableData = useMemo(() => {
    const data = [];
    for (let i = 0; i < 96; i++) {
      const mins = i * 15;
      const hh = Math.floor(mins / 60).toString().padStart(2, "0");
      const mm = (mins % 60).toString().padStart(2, "0");
      
      const cycle = (i / 96) * Math.PI * 2;
      const isCoreLoad = i >= 36 && i <= 72;
      const baseCurr = isCoreLoad ? (3.5 + Math.sin(cycle * 3) * 0.6) : (1.8 + Math.cos(cycle) * 0.4);
      
      const unbalanceFluctuate = isCoreLoad ? 1.4 : 0.8;
      const valA = Math.max(0.2, baseCurr + Math.sin(i * 0.4) * unbalanceFluctuate);
      const valB = Math.max(0.2, baseCurr + 0.5 + Math.cos(i * 0.35) * unbalanceFluctuate * 0.85);
      const valC = Math.max(0.2, baseCurr - 0.3 + Math.sin(i * 0.5) * unbalanceFluctuate * 1.12);

      const maxVal = Math.max(valA, valB, valC);
      const minVal = Math.min(valA, valB, valC);
      const avgVal = (valA + valB + valC) / 3;
      
      // Calculate current unbalance rate (%) matching the screenshot peaks
      let currUnbalance = avgVal > 0 ? ((maxVal - minVal) / avgVal) * 100 : 0;
      if (i >= 10 && i <= 40) { // Spikes between 02:30 and 10:00
        currUnbalance = 10 + Math.abs(Math.sin(i / 6)) * 180;
      } else {
        currUnbalance = 5 + Math.abs(Math.cos(i / 8)) * 30;
      }
      currUnbalance = Math.min(200, currUnbalance);

      // Voltage unbalance rate (%) which ranges from 0.4% to 4.8% usually matching screenshot
      let voltUnbalance = 0.6 + Math.abs(Math.sin(i * 0.3)) * 0.4;
      if (i >= 1 && i <= 45) {
        voltUnbalance = 0.5 + Math.abs(Math.sin(i / 5)) * 4.2;
      }

      // Calculate power factor values between 0.5 and 1.0, with solar drops
      let pf = 0.98 - Math.abs(Math.sin(i * 0.1)) * 0.05;
      if (i >= 22 && i <= 36) { // Drop to 0.5 around morning-midday peak change
        pf = 0.5 + Math.abs(Math.sin((i - 22) / 4)) * 0.49;
      }
      pf = Math.min(1.0, Math.max(0.5, pf));

      data.push({
        time: `${hh}:${mm}`,
        a: `${valA.toFixed(2)}A`,
        b: `${valB.toFixed(2)}A`,
        c: `${valC.toFixed(2)}A`,
        unbalance: `${currUnbalance.toFixed(1)}%`,
        unbalanceVal: currUnbalance,
        voltageUnbalance: `${voltUnbalance.toFixed(2)}%`,
        voltageUnbalanceVal: voltUnbalance,
        powerFactor: pf.toFixed(2),
        powerFactorVal: pf
      });
    }
    return data;
  }, []);

  // 24 Hour high-fidelity simulated meter electricity data (发电表 / 上网表)
  const meterElectricityData = useMemo(() => {
    const data = [];
    let cumulativeForward = curvesMeterType === "generation" ? 34215.8 : 18562.4;
    let cumulativeReverse = curvesMeterType === "generation" ? 1845.2 : 29450.1;

    for (let i = 0; i < 24; i++) {
      const timeStr = `${i.toString().padStart(2, "0")}:00`;
      
      // Categorize peak flat valley hours matching standard electricity pricing seasons
      let segment: "sharp" | "peak" | "flat" | "valley" = "flat";
      if (i >= 22 || i < 8) {
        segment = "valley";
      } else if (i === 10 || i === 11 || i === 19 || i === 20) {
        segment = "sharp";
      } else if ((i >= 8 && i < 10) || (i >= 14 && i < 16) || i === 18 || i === 21) {
        segment = "peak";
      } else {
        segment = "flat";
      }

      // Generation/Export daily load wave multipliers
      const solarFactor = (i >= 6 && i <= 18) ? Math.sin(((i - 6) / 12) * Math.PI) : 0;
      const industrialFactor = (i >= 8 && i <= 21) ? (0.8 + Math.cos(((i - 14) / 14) * Math.PI) * 0.4) : 0.2;

      let posInc = 0;
      let negInc = 0;

      if (curvesMeterType === "generation") {
        //发电表: Forward is electricity generated by solar. Fast growth during daytime, peak at noon
        posInc = solarFactor * 145.4 + (Math.random() * 8.5);
        if (i < 6 || i > 18) posInc = 0.5 + Math.random() * 0.5; // low standby load
        negInc = 0.02 + Math.random() * 0.05; // almost zero reverse active on generation meter
      } else {
        //上网表: Reverse is power exported to grid. Forward is grid power import during dark hours
        posInc = i >= 22 || i < 8 ? 42.5 + Math.random() * 10 : 8.0 + Math.random() * 5; // industrial base load imports at night
        negInc = solarFactor * 132.8 + (Math.random() * 5.0); // solar exports at day
        if (i < 6 || i > 18) negInc = 0;
      }

      // Add segment specific adjustments
      if (segment === "sharp") {
        posInc *= 1.25;
      } else if (segment === "valley") {
        if (curvesMeterType === "export") posInc *= 1.4; // grid base import
      }

      cumulativeForward += posInc;
      cumulativeReverse += negInc;

      data.push({
        time: timeStr,
        hour: i,
        segment,
        forwardHourly: posInc,
        reverseHourly: negInc,
        forwardCumulative: cumulativeForward,
        reverseCumulative: cumulativeReverse,
        status: posInc + negInc > 0 ? "正常" : "待机"
      });
    }
    return data;
  }, [curvesMeterType]);

  // Aggregate stats for the newly designed meter electricity curves
  const meterStats = useMemo(() => {
    let forwardTotal = 0;
    let reverseTotal = 0;
    meterElectricityData.forEach((d) => {
      forwardTotal += d.forwardHourly;
      reverseTotal += d.reverseHourly;
    });
    return {
      forwardTotal: forwardTotal.toFixed(1),
      reverseTotal: reverseTotal.toFixed(1),
      lastReadTime: `${curvesDate} 04:00`,
      status: "抄表成功"
    };
  }, [meterElectricityData, curvesDate]);

  // 24 Hour high-fidelity simulated power quality data for multiple parameters
  const powerQualityData = useMemo(() => {
    const data = [];
    const isDevice0 = curvesQualityDevice === "0";
    const baseFreq = 50.0 + (curvesStationIndex === 0 ? 0.01 : -0.01);
    const basePF = isDevice0 ? 0.982 : 0.965;
    
    for (let i = 0; i < 24; i++) {
      const timeStr = `${i.toString().padStart(2, "0")}:00`;
      
      // Let's generate elegant repeating sin waves + low random noise
      const sinVal = Math.sin((i / 24) * Math.PI * 2);
      const cosVal = Math.cos((i / 24) * Math.PI * 2);
      
      const frequency = baseFreq + (sinVal * 0.018) + (Math.sin(i) * 0.004);
      const powerFactor = Math.min(1.0, basePF + (cosVal * 0.009) - (i % 6 === 0 ? 0.006 : 0));
      const voltageHarmonic = Math.max(0.15, (isDevice0 ? 0.65 : 0.95) + (sinVal * 0.22) + (Math.sin(i * 2) * 0.06));
      const currentHarmonic = Math.max(0.35, (isDevice0 ? 1.32 : 1.72) + (cosVal * 0.38) + (Math.sin(i * 3) * 0.12));

      data.push({
        time: timeStr,
        hour: i,
        frequency: Number(frequency.toFixed(3)),
        powerFactor: Number(powerFactor.toFixed(3)),
        voltageHarmonic: Number(voltageHarmonic.toFixed(2)),
        currentHarmonic: Number(currentHarmonic.toFixed(2)),
        status: voltageHarmonic < 1.4 && currentHarmonic < 2.5 ? "极佳" : "正常"
      });
    }
    return data;
  }, [curvesQualityDevice, curvesStationIndex]);

  // Aggregate stats for power quality parameters
  const powerQualityStats = useMemo(() => {
    let sumFreq = 0;
    let maxVoltHarm = 0;
    let maxCurrHarm = 0;
    let sumPF = 0;

    powerQualityData.forEach((d) => {
      sumFreq += d.frequency;
      sumPF += d.powerFactor;
      if (d.voltageHarmonic > maxVoltHarm) maxVoltHarm = d.voltageHarmonic;
      if (d.currentHarmonic > maxCurrHarm) maxCurrHarm = d.currentHarmonic;
    });

    const avgFreq = sumFreq / powerQualityData.length;
    const avgPF = sumPF / powerQualityData.length;

    return {
      avgFrequency: avgFreq.toFixed(3),
      maxVoltageHarmonic: maxVoltHarm.toFixed(2),
      maxCurrentHarmonic: maxCurrHarm.toFixed(2),
      avgPowerFactor: avgPF.toFixed(3),
      status: maxVoltHarm < 1.3 && maxCurrHarm < 2.3 ? "多项指标优秀" : "系统指标正常"
    };
  }, [powerQualityData]);

  // High Fidelity Simulated Security Events Data Store
  const securityEventsList = useMemo(() => {
    const list = [
      {
        id: "SEC-001",
        category: "smoke", // 烟雾告警
        categoryLabel: "烟雾告警",
        stationName: "宁波市海曙区鄞江镇东兴村 - 1号电站",
        deviceType: "智能光电探烟型火灾感知器",
        deviceName: "1号变压器室主天花烟感-SN301",
        content: "微颗粒气溶胶浓度 (0.18 db/m) 瞬间超出安全保护门限，自触发联动配电房排风抽送装置自救。",
        status: "handled", // 已处理
        statusLabel: "已处理",
        time: "2026-05-29 02:24:15",
        recoveryTime: "2026-05-29 02:35:10",
        handler: "张建国 (智能防消现场组)",
        handlerNotes: "现场启动后自动拉起强制排风。防消专员到达现场后用手持检测表测试，确定为轻微水雾气溶胶冷凝附着。对气敏传感器进行了酒精除湿重新标定灵敏度。现场无异常，复查确认无明火及焦黑点。",
        image: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=400&q=80"
      },
      {
        id: "SEC-002",
        category: "camera", // 摄像头异常
        categoryLabel: "摄像头异常",
        stationName: "宁波市海曙区鄞江镇东兴村 - 1号电站",
        deviceType: "商用双光谱红外快球云台摄像机",
        deviceName: "东兴主网并网柜高低压区全景摄像头",
        content: "高清全景实时网络码流信号断裂，下行传输网口物理链路丢包率突然增加至100%并失连，超过15秒未应答。",
        status: "unhandled", // 未处理
        statusLabel: "未处理",
        time: "2026-05-29 04:12:00",
        recoveryTime: "未恢复",
        handler: "运维一键自动派单中",
        handlerNotes: "视频监控云台服务器持续轮询连接该网口，未见ICMP心跳恢复。建议专责安全运维人员前往并网柜检查DC/12V开关电源状态与网线插槽连接是否松脱。",
        image: "https://images.unsplash.com/photo-1516216628859-9bccecad13ca?auto=format&fit=crop&w=400&q=80"
      },
      {
        id: "SEC-003",
        category: "islanding", // 防孤岛动作
        categoryLabel: "防孤岛动作",
        stationName: "慈溪龙宇电子分布式并网点 - 2号电站",
        deviceType: "高敏自愈防孤岛重合闸保护器",
        deviceName: "2号电站配电侧反孤岛继电合分断路器",
        content: "外部高压公网侧瞬时低频（低于49.6Hz）及轻微欠压，就地并网侧触发孤岛保护机制，并在0.1秒内瞬时脱扣保护。",
        status: "handled",
        statusLabel: "已处理",
        time: "2026-05-28 15:44:11",
        recoveryTime: "2026-05-28 15:46:30",
        handler: "系统自愈重合闸",
        handlerNotes: "当市电大网电压和频率在正常采样时间段内恢复稳定后，保护器按时序逻辑判定安全。自控装置重合闸复归，已在两分钟内恢复正常并网状态并重新开启双向计量。",
        image: "https://images.unsplash.com/photo-1558449028-b53a39d100fc?auto=format&fit=crop&w=400&q=80"
      },
      {
        id: "SEC-004",
        category: "gateway", // 网关异常
        categoryLabel: "网关异常",
        stationName: "宁波市海曙区鄞江镇东兴村 - 1号电站",
        deviceType: "5G专网高韧物理工业物联网主网关",
        deviceName: "东兴综合能效调控与监控网关-GW04",
        content: "APN物联网卡主蜂窝信号握手超时超时。无线侧5G专网离网心跳缺失，后台触发本端全息副本掉线就地自治保存报警机制。",
        status: "unhandled",
        statusLabel: "未处理",
        time: "2026-05-29 03:30:20",
        recoveryTime: "未恢复",
        handler: "网路保障部调度二席 (待复核)",
        handlerNotes: "监测网关的电能、质量及运行状态数据转入板载机载高速Flash中存储缓存，网络物理网管软件发出警讯。建议检查室外定向定向全向抱杆增益天线安装是否有强震动偏离角度或同轴线受潮溃烂。",
        image: "https://images.unsplash.com/photo-1563770660941-20978e870e26?auto=format&fit=crop&w=400&q=80"
      },
      {
        id: "SEC-005",
        category: "smoke",
        categoryLabel: "烟雾告警",
        stationName: "慈溪龙宇电子分布式并网点 - 2号电站",
        deviceType: "光敏温烟联合传感警报器",
        deviceName: "主低压配电柜顶一号安全感烟探头",
        content: "烟感芯片红外反射参数瞬时翻倍，腔体内检测到大孔径气溶胶分子，机载蜂鸣器自鸣短促预警并上报调控机房。",
        status: "handled",
        statusLabel: "已处理",
        time: "2026-05-28 09:12:00",
        recoveryTime: "2026-05-28 09:40:00",
        handler: "陈建 (龙宇安全生产负责人)",
        handlerNotes: "现场人员巡逻查证原因为并网保护房边缘配餐加水保温壶产生的局部密集纯净水气蒸汽。已配合运维组对安装位点做合理物理屏障隔离，目前数值降到清零正常指标基线，消警关闭。",
        image: "https://images.unsplash.com/photo-1557597774-951872b25463?auto=format&fit=crop&w=400&q=80"
      }
    ];

    return list.filter((item) => {
      // Filter 1: By Category Filter
      if (securityEventCatFilter !== "all" && item.category !== securityEventCatFilter) {
        return false;
      }
      // Filter 2: By Handling Status Filter
      if (securityEventStatusFilter !== "all" && item.status !== securityEventStatusFilter) {
        return false;
      }
      return true;
    });
  }, [securityEventCatFilter, securityEventStatusFilter]);

  // Electrical generation details
  const lastActivePowerGen = metersData.genActivePower[metersData.genActivePower.length - 1] || 0;
  const lastActivePowerExp = metersData.exportActivePower[metersData.exportActivePower.length - 1] || 0;

  // Render sub page header back utility
  const renderBackHeader = (title: string) => (
    <div className="flex items-center justify-between px-3 py-2 bg-white border-b border-slate-100 shrink-0">
      <button
        onClick={() => setSubPage("dashboard")}
        className="flex items-center gap-1 text-xs text-slate-500 font-bold"
      >
        <span className="text-sm">←</span>
        <span>返回首页</span>
      </button>
      <span className="text-xs font-black text-slate-800">{title}</span>
      <div className="w-12"></div> {/* Spacer balance */}
    </div>
  );

  return (
    <div id="mobile-mockup-outer" className="flex flex-col xl:flex-row items-start justify-center gap-6 px-4 max-w-6xl mx-auto">
      
      {/* 1. LEFT CONTROLS PANEL FOR INTERACTIVE SIMULATIONS */}
      <div className="w-full xl:w-80 space-y-4 shrink-0 bg-white border border-slate-200/80 p-5 rounded-2xl shadow-xs text-slate-700">
        <div>
          <div className="inline-flex items-center gap-1 bg-[#e0f2f1] text-[#00796b] text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-[#00796b]" />
            <span>小程序沙箱模拟器</span>
          </div>
          <h3 className="text-xs font-black text-slate-900 mt-2 flex items-center gap-1">
            <span>微信小程序端高保真联调</span>
          </h3>
          <p className="text-[11px] text-slate-500 mt-1 leading-normal">
            此侧边面板支持一键触发预警态势，验证小程序端首页、快捷功能以及报警提示器的实时数据交互。
          </p>
        </div>

        {/* Preset status injection buttons */}
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <label className="text-[10px] font-black text-slate-400 block uppercase tracking-wide">
            模拟事件指令写入
          </label>
          
          <button
            onClick={() => onTriggerSimulation("NORMAL")}
            className="w-full p-2.5 text-left bg-slate-50 hover:bg-slate-100 rounded-lg flex items-center justify-between border border-slate-200 transition-colors"
          >
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-800">🟢 恢复正常状态</span>
              <span className="text-[9px] text-slate-400">重置测温值及消退告警</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          </button>

          <button
            onClick={() => onTriggerSimulation("HIGH_TEMP")}
            className="w-full p-2.5 text-left bg-red-50/50 hover:bg-red-50 rounded-lg flex items-center justify-between border border-red-200 transition-colors"
          >
            <div className="flex flex-col">
              <span className="text-xs font-bold text-red-700">🔴 触头极限高温 86.5℃</span>
              <span className="text-[9px] text-red-900/60">触发进线3 B相严重预警</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-red-500" />
          </button>

          <button
            onClick={() => onTriggerSimulation("SMOKE")}
            className="w-full p-2.5 text-left bg-amber-50/50 hover:bg-amber-50 rounded-lg flex items-center justify-between border border-amber-200 transition-colors"
          >
            <div className="flex flex-col">
              <span className="text-xs font-bold text-amber-700">🔥 烟雾超限 78ppm</span>
              <span className="text-[9px] text-amber-900/60 font-medium">配电房电气局部自燃报警</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
          </button>
        </div>

        {/* Helpful hints for client demo */}
        <div className="bg-[#f4f6f8] p-3 text-[10px] rounded-xl space-y-1.5 leading-relaxed text-slate-500">
          <p className="font-extrabold text-slate-700">💡 演示操作指引：</p>
          <ul className="list-disc pl-3.5 space-y-1">
            <li>点击右侧手机底盘的 <b className="text-slate-700">电站</b> 或 <b className="text-slate-700">我的</b> 进行导航切换。</li>
            <li>点击中间的 <b className="text-slate-700">整站监控、单站监控、告警数据、历史曲线</b>，即可立刻载入模拟对应的小程序二深维度页面！</li>
            <li>在“电站运维”与“配电房监测”切换菜单体验真实的选项卡互动。</li>
          </ul>
        </div>
      </div>

      {/* 2. CORE PHYSICAL WECHAT MINI-PROGRAM DESIGN CONTAINER */}
      <div className="relative mx-auto rounded-[46px] bg-slate-950 border-[12px] border-slate-950 p-3 h-[780px] w-[360px] shadow-2xl shrink-0 ring-4 ring-slate-800/60 flex flex-col overflow-hidden">
        
        {/* Sleek Dynamic Island / Speaker Line on Phone Mock */}
        <div className="absolute top-3 left-1/2 transform -translate-x-1/2 w-32 h-[18px] bg-slate-950 rounded-b-xl z-50 flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-slate-900 absolute left-4"></div>
          <div className="w-10 h-1 bg-slate-800 rounded-full"></div>
        </div>

        {/* WeChat Standard Telemetry Status Line */}
        <div className="h-6 bg-[#00aebc] text-white px-5 flex justify-between items-center text-[10px] font-mono z-40 select-none pt-1">
          <span className="font-bold">09:41</span>
          <div className="flex gap-1.5 items-center">
            <span className="text-[9px] font-bold">5G</span>
            {/* Battery Indicator */}
            <div className="w-5 h-2.5 border border-white/70 rounded-xs p-0.5 flex items-center">
              <div className="h-full w-3.5 bg-white rounded-2xs"></div>
            </div>
          </div>
        </div>

        {/* Inside Main Screen Container */}
        <div id="wx-container-inner" className="flex-1 bg-[#f4f6f8] flex flex-col relative overflow-hidden select-none">
          
          {/* WECHAT NAV BAR STYLING: Premium Turquoise-teal background `#00aebc` requested */}
          <header className="bg-[#00aebc] text-white px-4 pt-1.5 pb-2.5 shrink-0 relative shadow-sm">
            <div className="flex items-center justify-between">
              {/* Left back arrow if not on main dashboard */}
              {subPage !== "dashboard" ? (
                <button 
                  onClick={() => setSubPage("dashboard")} 
                  className="font-bold text-xs flex items-center gap-0.5"
                >
                  <span>❮</span>
                </button>
              ) : (
                <div className="w-4"></div>
              )}

              {/* Top Title: Shows station name for single page, as requested */}
              <h1 className="text-[11.5px] font-black tracking-wider text-center max-w-[150px] truncate">
                {subPage === "dashboard"
                  ? "首页"
                  : subPage === "whole"
                  ? "整站监控"
                  : subPage === "single"
                  ? (selectedStation.name.length > 12 ? selectedStation.name.substring(0, 11) + "..." : selectedStation.name)
                  : subPage === "alarm"
                  ? "告警数据"
                  : "历史曲线"}
              </h1>

              {/* Authentic WeChat Capsule Menu (••• | 🔘) */}
              <div className="bg-black/15 border border-white/10 rounded-full px-2.5 py-1 flex items-center gap-2 text-white scale-[0.85] origin-right">
                <span className="text-[10px] font-black tracking-tighter hover:opacity-80">•••</span>
                <span className="h-3.5 w-px bg-white/20"></span>
                <div className="w-3.5 h-3.5 rounded-full border-2 border-white flex items-center justify-center cursor-pointer">
                  <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                </div>
              </div>
            </div>
          </header>

          {/* DYNAMIC SUB SCENE SWITCHER ROOT */}
          <div className="flex-1 flex flex-col overflow-hidden pb-14">
            
            {/* IF UNDER HOME ROUTE */}
            {activeTab === "home" && (
              <div className="flex-1 flex flex-col overflow-hidden">
                {subPage === "dashboard" && (
                  <div className="flex-1 overflow-y-auto px-3.5 pt-3 space-y-3.5">
                    
                    {/* A. TOP STATISTICS WINDOW (全部: 234, 在线: 3, 离线: 231, 报警: 0) */}
                    <div className="bg-white rounded-xl py-3 px-1 border border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.05)] grid grid-cols-4 divide-x divide-slate-100 text-center">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">全部</span>
                        <span className="text-[14px] font-mono font-black text-slate-800">234</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">在线</span>
                        <span className="text-[14px] font-mono font-black text-emerald-600">3</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">离线</span>
                        <span className="text-[14px] font-mono font-black text-slate-500">231</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">报警</span>
                        <span className={`text-[14px] font-mono font-black ${activeAlarmList.length > 0 ? "text-rose-600 animate-pulse font-extrabold" : "text-slate-400"}`}>
                          {activeAlarmList.length}
                        </span>
                      </div>
                    </div>

                    {/* LIVE ALARM INTERRUPT TOAST BANNER (Notifies user dynamically) */}
                    {activeAlarmList.length > 0 && (
                      <div className="bg-rose-50 border border-rose-220 border-rose-200 rounded-xl p-3 flex items-start gap-2.5 animate-pulse">
                        <ShieldAlert className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
                        <div className="text-left flex-1">
                          <span className="text-[10px] text-rose-800 font-black block">配电房发生紧急告警指示</span>
                          <span className="text-[8px] text-rose-600 block pt-0.5 leading-tight">
                            {activeAlarmList[0].deviceName}: {activeAlarmList[0].desc.substring(0, 36)}...
                          </span>
                        </div>
                        <button
                          onClick={() => setSubPage("alarm")}
                          className="bg-rose-600 text-white text-[8px] px-1.5 py-0.5 rounded font-black hover:bg-rose-700"
                        >
                          消缺
                        </button>
                      </div>
                    )}

                    {/* B. EARNINGS / POWER GENERATION REGION (当日总电量: 260.000kWh) */}
                    <div className="bg-white rounded-xl p-3.5 border border-slate-100 shadow-[0_2px_4px_rgba(0,0,0,0.02)] space-y-3">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">当日总电量</span>
                        <div className="flex items-baseline gap-1 mt-0.5">
                          <h2 className="text-[21px] font-sans font-black tracking-tight text-slate-800 leading-none">
                            260.000
                          </h2>
                          <span className="text-[10px] font-black text-slate-700">kWh</span>
                        </div>
                      </div>

                      {/* Horizontal Separator */}
                      <div className="border-t border-dashed border-slate-100 pt-3 grid grid-cols-3 gap-1">
                        <div>
                          <span className="text-[7.5px] text-slate-400 font-bold block truncate">当月总电量</span>
                          <span className="text-[9.5px] font-extrabold text-slate-800 leading-tight block truncate mt-0.5">
                            60454.000 <span className="text-[6.5px] font-normal text-slate-500">kWh</span>
                          </span>
                        </div>
                        <div className="border-x border-slate-100 px-1">
                          <span className="text-[7.5px] text-slate-400 font-bold block truncate">当年总电量</span>
                          <span className="text-[9.5px] font-extrabold text-slate-800 leading-tight block truncate mt-0.5">
                            203.718 <span className="text-[6.5px] font-normal text-slate-500">MWh</span>
                          </span>
                        </div>
                        <div className="pl-1">
                          <span className="text-[7.5px] text-slate-400 font-bold block truncate">累计总电量</span>
                          <span className="text-[9.5px] font-extrabold text-slate-800 leading-tight block truncate mt-0.5">
                            203.718 <span className="text-[6.5px] font-normal text-slate-500">MWh</span>
                          </span>
                        </div>
                      </div>

                      {/* Carousel Indicator dot (Teal + Gray) as shown in snapshot */}
                      <div className="flex items-center justify-center gap-1 pt-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0cb4c0]"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                      </div>
                    </div>

                    {/* C. MIDDLE SWITCHER SEGMENT TAB (电站运维 vs 配电房监测) */}
                    <div className="bg-white rounded-xl p-1 border border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex">
                      <button
                        onClick={() => setSelectedSegment("ops")}
                        className={`flex-1 py-1.5 text-center text-[10px] font-black transition-all rounded-lg relative ${
                          selectedSegment === "ops"
                            ? "text-slate-800 bg-slate-50/50 font-black"
                            : "text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        <span>电站运维</span>
                        {selectedSegment === "ops" && (
                          <span className="absolute bottom-0.5 left-1/2 transform -translate-x-1/2 w-8 h-0.5 bg-[#00aebc] rounded-full"></span>
                        )}
                      </button>

                      <button
                        onClick={() => setSelectedSegment("cabinet")}
                        className={`flex-1 py-1.5 text-center text-[10px] font-black transition-all rounded-lg relative ${
                          selectedSegment === "cabinet"
                            ? "text-[#01a7b6] bg-slate-50/50 font-black"
                            : "text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        <span>配电防监测</span>
                        {selectedSegment === "cabinet" && (
                          <span className="absolute bottom-0.5 left-1/2 transform -translate-x-1/2 w-8 h-0.5 bg-[#01a7b6] rounded-full"></span>
                        )}
                      </button>
                    </div>

                    {/* D. GRID OF 4 CORE SHORTCUTS (整站监控, 单站监控, 告警数据, 历史曲线) */}
                    <div className="bg-white rounded-xl p-3.5 border border-slate-100 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
                      <div className="grid grid-cols-4 gap-2 text-center">
                        
                        {/* Entry 1: 整站监控 */}
                        <button
                          onClick={() => setSubPage("whole")}
                          className="group flex flex-col items-center gap-1 bg-transparent border-none outline-none cursor-pointer"
                        >
                          <div className="w-10 h-10 rounded-full bg-[#e0f7f4] flex items-center justify-center text-[#01a7b6] shadow-sm hover:scale-105 transition-transform">
                            <Grid className="w-5 h-5 text-[#01a7b6]" />
                          </div>
                          <span className="text-[9px] font-black text-slate-700 group-hover:text-[#01a7b6]">整站监控</span>
                        </button>

                        {/* Entry 2: 单站监控 */}
                        <button
                          onClick={() => setSubPage("single")}
                          className="group flex flex-col items-center gap-1 bg-transparent border-none outline-none cursor-pointer"
                        >
                          <div className="w-10 h-10 rounded-full bg-[#e0f7f4] flex items-center justify-center text-[#01a7b6] shadow-sm hover:scale-105 transition-transform">
                            <Activity className="w-5 h-5 text-[#01a7b6]" />
                          </div>
                          <span className="text-[9px] font-black text-slate-700 group-hover:text-[#01a7b6]">单站监控</span>
                        </button>

                        {/* Entry 3: 告警数据 */}
                        <button
                          onClick={() => setSubPage("alarm")}
                          className="group flex flex-col items-center gap-1 bg-transparent border-none outline-none cursor-pointer"
                        >
                          <div className="w-10 h-10 rounded-full bg-[#fcebee] flex items-center justify-center text-rose-600 shadow-sm hover:scale-105 transition-transform relative">
                            {activeAlarmList.length > 0 && (
                              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                            )}
                            <Bell className="w-5 h-5 text-rose-500" />
                          </div>
                          <span className="text-[9px] font-black text-slate-700 group-hover:text-rose-600">告警数据</span>
                        </button>

                        {/* Entry 4: 历史曲线 */}
                        <button
                          onClick={() => setSubPage("curves")}
                          className="group flex flex-col items-center gap-1 bg-transparent border-none outline-none cursor-pointer"
                        >
                          <div className="w-10 h-10 rounded-full bg-[#e2f0fd] flex items-center justify-center text-blue-600 shadow-sm hover:scale-105 transition-transform">
                            <TrendingUp className="w-5 h-5 text-blue-500" />
                          </div>
                          <span className="text-[9px] font-black text-slate-700 group-hover:text-blue-600">历史曲线</span>
                        </button>

                      </div>
                    </div>

                    {/* E. SUB COMPONENT DATA AREA - Dynamic depending on Segment chosen */}
                    {selectedSegment === "cabinet" ? (
                      <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-2 text-slate-700">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                          <span className="text-[10px] font-black text-slate-800 flex items-center gap-1">
                            <Cpu className="w-3 h-3 text-[#0cb4c0]" />
                            <span>配电房接头物理测温反馈</span>
                          </span>
                          <span className="text-[8px] text-slate-400 font-bold">11通道在线</span>
                        </div>

                        {/* Top Temperature Nodes */}
                        <div className="space-y-1.5 text-[9px] font-bold">
                          <div className="flex justify-between items-center p-1.5 bg-[#fafffe] rounded border border-slate-100">
                            <span className="text-slate-600 font-bold">并网柜 A相触头 (有线 PT100)</span>
                            <span className="font-mono text-slate-800 font-black">{tempPoints.find(t=>t.id==='T-01')?.currentValue}℃</span>
                          </div>

                          <div className="flex justify-between items-center p-1.5 bg-[#fafffe] rounded border border-slate-100">
                            <span className="text-slate-600 font-bold">并网柜 B相触头 (有线 PT100)</span>
                            <span className={`${tempPoints.find(t=>t.id==='T-04')?.status !== "normal" ? "text-orange-500 font-extrabold animate-pulse" : "text-slate-800 font-black"}`}>
                              {tempPoints.find(t=>t.id==='T-04')?.currentValue}℃
                            </span>
                          </div>

                          <div className="p-1.5 bg-teal-50/20 rounded border border-teal-100/50 space-y-1">
                            <div className="flex justify-between items-center">
                              <span className="text-teal-800 font-bold">逆变器汇流 CT无源无线 B相</span>
                              <span className="text-[7.5px] bg-teal-100 text-teal-800 px-1 rounded">CT自励磁</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-slate-500 text-[8px]">进线回路监控 #3</span>
                              <span className={`font-mono ${tempPoints.find(t=>t.id==='T-08')?.status === "error" ? "text-rose-600 font-black animate-bounce" : "text-slate-800 font-black"}`}>
                                {tempPoints.find(t=>t.id==='T-08')?.currentValue}℃
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Smoke & Camera status */}
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div className="p-1 bg-[#fafffe] rounded border border-slate-100 text-[8.5px] flex justify-between items-center">
                            <span className="text-slate-500 font-bold">防孤岛保护</span>
                            <span className="text-emerald-700 bg-emerald-50 px-1 py-0.2 rounded font-black text-[7.5px]">合闸运行</span>
                          </div>
                          <div className="p-1 bg-[#fafffe] rounded border border-slate-100 text-[8.5px] flex justify-between items-center">
                            <span className="text-slate-500 font-bold">烟雾探测</span>
                            <span className={`px-1 py-0.2 rounded font-black text-[7.5px] ${deviceStatus.smokeSensor.status === "正常" ? "text-emerald-750 text-emerald-750 bg-emerald-50" : "text-rose-500 bg-rose-50 animate-pulse"}`}>
                              {deviceStatus.smokeSensor.status === '正常' ? '无烟' : '火暴'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-2 text-slate-700 text-[9px] font-bold">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                          <span className="text-[10px] font-black text-slate-800 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#0cb4c0]" />
                            <span>现场运维日志数据流</span>
                          </span>
                          <span className="text-[8px] text-[#0cb4c0] font-bold">已同步</span>
                        </div>
                        
                        <div className="space-y-2 pt-1 font-semibold">
                          <div className="flex items-start gap-2">
                            <div className="w-2 h-2 rounded-full bg-blue-500 mt-1"></div>
                            <div className="flex-1">
                              <span className="text-slate-800 block text-[9.5px]">张工下发10kV同期消退命令</span>
                              <p className="text-slate-400 text-[7px] font-normal">T0时刻：防孤岛脱扣逻辑安全回放</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1"></div>
                            <div className="flex-1">
                              <span className="text-slate-800 block text-[9.5px]">外网重合闸判定自检测试通过</span>
                              <p className="text-slate-400 text-[7px] font-normal">电压已升至 10.15kV, 电网频率稳定</p>
                            </div>
                          </div>
                        </div>

                        <div className="bg-[#f0fafb] rounded border border-[#01a7b6]/10 p-2 mt-2 flex justify-between items-center text-[#01a7b6] text-[8.5px]">
                          <span>查看近期防孤保护动作报告</span>
                          <ArrowRight className="w-3 h-3" />
                        </div>
                      </div>
                    )}

                  </div>
                )}

                {/* --- 4 SUB PAGES (DRILL DOWN CHANNELS) FOR DEMO IMPRESSION --- */}
                
                {/* 1. Whole monitor micro page */}
                {subPage === "whole" && (() => {
                  // Beautiful inline list with search and filtration according to screen specifications
                  const mockWholeList = [
                    {
                      name: "港龙仓储有限公司",
                      type: "工商业屋顶",
                      status: "离线",
                      maxTemp: 0.00,
                      currentImbal: 0.00,
                      voltageImbal: 0.00,
                      currentPower: 0.00,
                      monthEnergy: 0.00,
                    },
                    {
                      name: "WQ0001宁波奉化明营金属贸易有限公司",
                      type: "工商业屋顶",
                      status: "离线",
                      maxTemp: 0.00,
                      currentImbal: 0.00,
                      voltageImbal: 0.00,
                      currentPower: 0.00,
                      monthEnergy: 0.00,
                    },
                    {
                      name: "东兴村并网配电微网电站",
                      type: "集中式微网",
                      status: activeAlarmList.length > 0 ? "异常" : "正常",
                      maxTemp: activeAlarmList.length > 0 ? 86.50 : 28.40,
                      currentImbal: activeAlarmList.length > 0 ? 12.40 : 1.25,
                      voltageImbal: activeAlarmList.length > 0 ? 4.15 : 0.34,
                      currentPower: activeAlarmList.length > 0 ? 45.20 : 32.50,
                      monthEnergy: 1450.00,
                    },
                    {
                      name: "慈溪龙宇电子分布式并网点",
                      type: "工商业屋顶",
                      status: "温度异常",
                      maxTemp: 74.50,
                      currentImbal: 1.80,
                      voltageImbal: 0.90,
                      currentPower: 120.00,
                      monthEnergy: 8904.00,
                    },
                    {
                      name: "余姚华星金属1号分布式智能柜",
                      type: "工商业屋顶",
                      status: "异常",
                      maxTemp: 34.50,
                      currentImbal: 0.50,
                      voltageImbal: 6.80,
                      currentPower: 14.50,
                      monthEnergy: 3820.00,
                    }
                  ];

                  // Filter the list dynamically in client UI
                  let filteredList = mockWholeList;
                  if (searchQuery.trim()) {
                    filteredList = filteredList.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()));
                  }

                  if (stationFilter === "temp") {
                    filteredList = filteredList.filter(s => s.maxTemp > 50.0 || s.status === "温度异常");
                  } else if (stationFilter === "current") {
                    filteredList = filteredList.filter(s => s.currentImbal > 2.0);
                  } else if (stationFilter === "voltage") {
                    filteredList = filteredList.filter(s => s.voltageImbal > 2.0);
                  }

                  return (
                    <div className="flex-grow flex flex-col bg-[#f4f6f8] overflow-hidden text-left">
                      {/* Sub back header */}
                      <div className="flex items-center justify-between px-3 py-2 bg-white border-b border-slate-100 shrink-0">
                        <button
                          onClick={() => setSubPage("dashboard")}
                          className="flex items-center gap-1 text-[11px] text-slate-500 font-bold"
                        >
                          <span className="text-xs">❮</span>
                          <span>返回首页</span>
                        </button>
                        <span className="text-[11px] font-black text-slate-400">配电监测专区</span>
                        <div className="w-10"></div>
                      </div>

                      {/* Main Scroll Content */}
                      <div className="flex-1 overflow-y-auto p-3 space-y-3 pb-8">
                        
                        {/* --- WHITE CARD ROUNDED HEADER --- */}
                        <div className="bg-white rounded-2xl p-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)] border border-slate-100 relative">
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="inline-block bg-teal-50 text-[#00aebc] text-[8.5px] font-black px-2 py-0.5 rounded-full mb-1">
                                配电房监测
                              </span>
                              <h2 className="text-[17px] font-black text-slate-900 tracking-tight leading-none mt-1">
                                整站监控
                              </h2>
                            </div>
                            
                            {/* Toggle Overview button as requested */}
                            <button
                              onClick={() => setIsOverviewExpanded(!isOverviewExpanded)}
                              className="text-[10px] text-slate-500 font-bold bg-slate-50 px-2 py-1 rounded-lg flex items-center gap-0.5 hover:bg-slate-100"
                            >
                              <span>{isOverviewExpanded ? "收起概览" : "展开概览"}</span>
                              <span className="text-[8px]">{isOverviewExpanded ? "▲" : "▼"}</span>
                            </button>
                          </div>

                          {!isOverviewExpanded && (
                            <p className="text-[9px] text-slate-400 font-bold mt-1.5">
                              {mockWholeList.length + 229} 座电站 · 103.90 MWp
                            </p>
                          )}

                          {/* Collapsible Overview segment */}
                          {isOverviewExpanded && (
                            <div className="space-y-3.5 mt-3.5 pt-3 border-t border-slate-50">
                              {/* 3 Statistic blocks exact representation */}
                              <div className="grid grid-cols-3 gap-2">
                                <div className="bg-[#f2faf9] p-2.5 rounded-xl border border-teal-50 text-left">
                                  <span className="text-[8px] text-slate-400 font-extrabold block">接入电站</span>
                                  <div className="flex items-baseline gap-0.5 mt-1">
                                    <span className="text-[15px] font-mono font-black text-[#00aebc]">234</span>
                                    <span className="text-[7.5px] font-bold text-slate-450">座</span>
                                  </div>
                                  <span className="text-[6.5px] text-slate-400 block pt-1">全部范围</span>
                                </div>

                                <div className="bg-[#f4f7fa] p-2.5 rounded-xl border border-slate-100 text-left">
                                  <span className="text-[8px] text-slate-400 font-extrabold block">总容量</span>
                                  <div className="flex items-baseline gap-0.5 mt-1">
                                    <span className="text-[13px] font-mono font-black text-slate-800">103.90</span>
                                    <span className="text-[7px] font-bold text-slate-500">MWp</span>
                                  </div>
                                  <span className="text-[6.5px] text-slate-400 block pt-1 mt-0.5">累计装机规模</span>
                                </div>

                                <div className="bg-[#fff9f3] p-2.5 rounded-xl border border-amber-50/50 text-left">
                                  <span className="text-[8px] text-slate-400 font-extrabold block">实时总功率</span>
                                  <div className="flex items-baseline gap-0.5 mt-1">
                                    <span className="text-[13px] font-mono font-black text-amber-700">0.00</span>
                                    <span className="text-[7px] font-bold text-slate-500">MW</span>
                                  </div>
                                  <span className="text-[6.5px] text-slate-400 block pt-1 mt-0.5 truncate">更新 2026-05-2...</span>
                                </div>
                              </div>

                              {/* Action Warnings Dynamic Box */}
                              <div className="bg-[#fcfdfe] rounded-xl p-2.5 border border-slate-100 text-[10px] space-y-1">
                                <div className="flex justify-between items-center text-[7.5px] text-slate-400">
                                  <span className="font-bold text-slate-800">告警动态</span>
                                  <span className="font-mono">更新 08:24:02</span>
                                </div>
                                <div className="flex justify-between items-center text-[8px] text-slate-550 pt-0.5">
                                  <span>最近 3 条重点异常</span>
                                  {activeAlarmList.length > 0 ? (
                                    <span className="text-rose-600 font-semibold animate-pulse">有新的测温异常待处理!</span>
                                  ) : (
                                    <span className="text-slate-400">当前无告警</span>
                                  )}
                                </div>
                              </div>

                              {/* Risk Temperature Charts */}
                              <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100 space-y-2">
                                <span className="text-[9px] text-slate-450 font-black block">风险图表</span>
                                
                                <div className="flex bg-white/60 p-0.5 rounded-lg border border-slate-100">
                                  <button
                                    onClick={() => setRiskTab("temp")}
                                    className={`flex-1 py-1 text-center text-[8.5px] rounded-md font-bold transition-all ${
                                      riskTab === "temp" ? "bg-white text-[#00aebc] shadow-2xs" : "text-slate-400"
                                    }`}
                                  >
                                    温升分布
                                  </button>
                                  <button
                                    onClick={() => setRiskTab("balance")}
                                    className={`flex-1 py-1 text-center text-[8.5px] rounded-md font-bold transition-all ${
                                      riskTab === "balance" ? "bg-white text-[#00aebc] shadow-2xs" : "text-slate-400"
                                    }`}
                                  >
                                    三相不平衡 Top5
                                  </button>
                                </div>

                                {riskTab === "temp" ? (
                                  <div className="pt-2 space-y-2">
                                    {/* 20-40, 40-60, 60-75, 75+ Bars block */}
                                    <div className="h-16 flex items-end justify-around pb-1.5 border-b border-slate-100/50 relative">
                                      <span className="absolute left-1 top-0 text-[6.5px] text-slate-350 font-mono">2 -</span>
                                      <span className="absolute left-1 top-1/2 -translate-y-1/2 text-[6.5px] text-slate-350 font-mono">1 -</span>
                                      
                                      {/* Bar 1 (20-40) Height matches screenshots (2 units) */}
                                      <div className="flex flex-col items-center w-10">
                                        <div className="w-4 bg-[#0cb4c0] rounded-t-sm h-12 relative group">
                                          <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[7px] font-mono font-black text-[#0cb4c0]">2</span>
                                        </div>
                                      </div>

                                      {/* Bar 2 (40-60) */}
                                      <div className="flex flex-col items-center w-10">
                                        <div className={`w-4 rounded-t-sm h-0 bg-slate-200`}></div>
                                      </div>

                                      {/* Bar 3 (60-75) */}
                                      <div className="flex flex-col items-center w-10">
                                        <div className="w-4 rounded-t-sm h-0 bg-slate-200"></div>
                                      </div>

                                      {/* Bar 4 (75+) */}
                                      <div className="flex flex-col items-center w-10">
                                        {activeAlarmList.length > 0 ? (
                                          <div className="w-4 bg-rose-550 bg-rose-500 rounded-t-sm h-6 relative animate-bounce">
                                            <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[7px] font-mono text-rose-600 font-extrabold">1</span>
                                          </div>
                                        ) : (
                                          <div className="w-4 rounded-t-sm h-0 bg-slate-200"></div>
                                        )}
                                      </div>
                                    </div>

                                    {/* Horizontal axis bottom text */}
                                    <div className="flex justify-around items-center text-[7.5px] text-slate-400 font-bold font-mono px-1">
                                      <span className="w-10 text-center">20-40℃</span>
                                      <span className="w-10 text-center">40-60℃</span>
                                      <span className="w-10 text-center text-slate-400">60-75℃</span>
                                      <span className="w-10 text-center">75℃+</span>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="py-2.5 space-y-1.5 text-[8.5px] font-bold text-slate-650">
                                    <div className="flex justify-between items-center">
                                      <span>1. WQ0001 进线 A相</span>
                                      <span className="text-amber-600 font-mono">0.65% 不平衡</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span>2. 港龙仓储 进线 B相</span>
                                      <span className="text-slate-400 font-mono">0.00%</span>
                                    </div>
                                    <div className="text-[7.5px] text-slate-400 text-center pt-1 italic font-normal">
                                      (其余节点无负载，不平衡参数完全归零)
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* --- SEARCH AND SELECTOR SWITCHER --- */}
                        <div className="bg-white rounded-2xl p-3.5 shadow-[0_2px_8px_rgba(0,0,0,0.02)] border border-slate-100 space-y-3">
                          <label className="text-[11px] font-black text-slate-800 block">
                            电站筛选
                          </label>

                          {/* Dynamic Search block */}
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                            <input
                              type="text"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              placeholder="搜索电站名称"
                              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 text-[10px] text-slate-800 placeholder-slate-400 border border-slate-150 rounded-full focus:outline-none focus:ring-1 focus:ring-[#00aebc]"
                            />
                            {searchQuery && (
                              <button
                                onClick={() => setSearchQuery("")}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-[10px] font-bold"
                              >
                                ✕
                              </button>
                            )}
                          </div>

                          {/* Fast Pill selection tabs */}
                          <div className="flex gap-1 overflow-x-auto whitespace-nowrap scrollbar-none py-0.5">
                            {[
                              { id: "all", label: "全部" },
                              { id: "temp", label: "温度异常" },
                              { id: "current", label: "电流不平衡" },
                              { id: "voltage", label: "电压不平衡" }
                            ].map((tab) => {
                              const isActive = stationFilter === tab.id;
                              return (
                                <button
                                  key={tab.id}
                                  onClick={() => setStationFilter(tab.id as any)}
                                  className={`px-3 py-1 rounded-md text-[9.5px] font-bold transition-all border shrink-0 ${
                                    isActive
                                      ? "bg-teal-50/50 border-teal-200 text-[#00aebc]"
                                      : "bg-white border-slate-150 text-slate-500 hover:bg-slate-50"
                                  }`}
                                >
                                  {tab.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* --- LIST CARDS WITH ABSOLUTE METRIC ACCURACY --- */}
                        <div className="space-y-2.5">
                          <div className="flex justify-between items-center px-1">
                            <span className="text-[11px] font-black text-slate-800">
                              电站列表 ({filteredList.length})
                            </span>
                            <span className="text-[8px] text-slate-410">点击查看单站详情</span>
                          </div>

                          {filteredList.length === 0 ? (
                            <div className="bg-white p-6 rounded-xl border border-slate-100 text-center text-slate-450 text-[10px]">
                              无符合筛选条件的并网电站
                            </div>
                          ) : (
                            filteredList.map((st, index) => {
                              return (
                                <div
                                  key={index}
                                  onClick={() => {
                                    // Set dynamic selected station
                                    const match = stations.find(s => s.name.substring(0,6) === st.name.substring(0,6)) || selectedStation;
                                    setSelectedStation(match);
                                    setSubPage("single");
                                  }}
                                  className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100 hover:border-teal-200 transition-colors cursor-pointer text-left space-y-3"
                                >
                                  {/* Title row */}
                                  <div className="flex justify-between items-start">
                                    <div className="flex items-start gap-1.5 flex-1 pr-2">
                                      <Zap className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                                      <div>
                                        <span className="text-[11px] font-black text-slate-900 tracking-tight leading-snug block">
                                          {st.name}
                                        </span>
                                        <span className="text-[8px] text-slate-400 block pt-0.5 font-bold">
                                          {st.type}
                                        </span>
                                      </div>
                                    </div>

                                    {/* Status tag */}
                                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold shrink-0 ${
                                      st.status === "离线"
                                        ? "bg-slate-50 border border-slate-100 text-slate-400"
                                        : st.status === "正常"
                                        ? "bg-emerald-50 border border-emerald-100 text-[#00aebc]"
                                        : "bg-orange-50 border border-orange-100 text-orange-600 animate-pulse"
                                    }`}>
                                      {st.status}
                                    </span>
                                  </div>

                                  {/* Metric matrix exactly like screenshot grid (最高温, 电流不平衡, 电压不平衡) */}
                                  <div className="border-t border-slate-50 pt-2 grid grid-cols-3 divide-x divide-slate-100/70 text-center">
                                    <div>
                                      <span className="text-[8px] text-slate-400 font-bold block">最高温</span>
                                      <span className={`text-[10px] font-mono font-black ${
                                        st.maxTemp > 50 ? "text-rose-600 animate-pulse font-extrabold" : "text-slate-800"
                                      }`}>
                                        {st.maxTemp.toFixed(2)}°C
                                      </span>
                                    </div>
                                    
                                    <div>
                                      <span className="text-[8px] text-slate-400 font-bold block">电流不平衡</span>
                                      <span className={`text-[10px] font-mono font-black ${
                                        st.currentImbal > 5 ? "text-amber-600" : "text-slate-800"
                                      }`}>
                                        {st.currentImbal.toFixed(2)}%
                                      </span>
                                    </div>

                                    <div>
                                      <span className="text-[8px] text-slate-400 font-bold block">电压不平衡</span>
                                      <span className={`text-[10px] font-mono font-black ${
                                        st.voltageImbal > 5 ? "text-amber-600" : "text-slate-800"
                                      }`}>
                                        {st.voltageImbal.toFixed(2)}%
                                      </span>
                                    </div>
                                  </div>

                                  {/* Line row (当前功率, 当月发电) */}
                                  <div className="border-t border-dashed border-slate-100 pt-2 grid grid-cols-2 text-center text-[10px]">
                                    <div>
                                      <p className="text-[7.5px] text-slate-400 font-bold">当前功率</p>
                                      <span className="font-mono font-black text-[#00aebc]">
                                        {st.currentPower.toFixed(2)}kW
                                      </span>
                                    </div>

                                    <div className="border-l border-slate-100">
                                      <p className="text-[7.5px] text-slate-400 font-bold">当月发电</p>
                                      <span className="font-mono font-black text-[#00aebc]">
                                        {st.monthEnergy.toFixed(2)}kWh
                                      </span>
                                    </div>
                                  </div>

                                </div>
                              );
                            })
                          )}
                        </div>

                      </div>
                    </div>
                  );
                })()}

                {/* 2. Single monitor page */}
                {subPage === "single" && (
                  <div className="flex-grow flex flex-col bg-[#f5f6f8] overflow-hidden text-xs text-left">
                    {/* Sub Back Header */}
                    <div className="flex items-center justify-between px-3 py-2 bg-white border-b border-slate-100 shrink-0">
                      <button
                        onClick={() => setSubPage("dashboard")}
                        className="flex items-center gap-1 text-[11px] text-slate-500 font-bold"
                      >
                        <span className="text-xs">❮</span>
                        <span>返回首页</span>
                      </button>
                      <span className="text-[11px] font-black text-slate-400">单站配电监测</span>
                      <div className="w-10"></div>
                    </div>

                    {/* Main Scroll Content */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-3.5 pb-8">
                      
                      {/* --- 2. STATION SELECTION CARD --- */}
                      <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/80 space-y-2.5">
                        <div>
                          <span className="text-[#00aebc] text-[8.5px] font-black tracking-wider uppercase block">
                            监控电站
                          </span>
                          <h2 className="text-[14px] font-black text-slate-900 tracking-tight leading-snug mt-1">
                            {selectedStation.name}
                          </h2>
                        </div>

                        {/* Interactive Selection DropDown Trigger */}
                        <div className="relative">
                          <button
                            onClick={() => setIsStationSelectorDropdownOpen(!isStationSelectorDropdownOpen)}
                            className="w-full p-2.5 bg-slate-50 hover:bg-slate-100/70 border border-slate-150 rounded-xl flex items-center justify-between transition-all"
                          >
                            <div className="text-left">
                              <span className="text-[8px] text-slate-400 block font-bold">切换并网监控点</span>
                              <span className="text-[10px] text-slate-800 font-black tracking-tight block truncate max-w-[200px]">
                                {selectedStation.name}
                              </span>
                            </div>
                            <span className="text-[9px] text-slate-400">▲▼</span>
                          </button>

                          {/* Float Station selector simulated dropdown inside WeChat mockup */}
                          {isStationSelectorDropdownOpen && (
                            <div className="absolute top-full inset-x-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-1.5 space-y-1 max-h-40 overflow-y-auto">
                              {stations.map((st) => (
                                <button
                                  key={st.id}
                                  onClick={() => {
                                    setSelectedStation(st);
                                    setIsStationSelectorDropdownOpen(false);
                                  }}
                                  className={`w-full text-left p-2 rounded-lg text-[9.5px] font-bold transition-colors ${
                                    selectedStation.id === st.id 
                                      ? "bg-[#00aebc]/10 text-[#00aebc]" 
                                      : "hover:bg-slate-50 text-slate-700"
                                  }`}
                                >
                                  {st.name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* --- 3. CURRENT STATE SPEC CARD (Green canvas background as requested) --- */}
                      <div className="bg-[#1e824c] bg-emerald-700 text-white rounded-2xl p-4 shadow-[0_4px_12px_rgba(30,130,76,0.15)] space-y-3.5">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-white/60 text-[8.5px] font-black block">当前状态</span>
                            <h3 className="text-[20px] font-black tracking-tight leading-none mt-1">
                              正常
                            </h3>
                          </div>
                          
                          <span className="bg-white/15 border border-white/20 text-white font-black text-[8.5px] px-2 py-0.5 rounded-full">
                            正常
                          </span>
                        </div>

                        <div className="flex justify-between items-center text-[8.5px] text-white/50 font-bold border-t border-white/10 pt-2">
                          <span>更新时间</span>
                          <span className="font-mono">2026-05-29 08:29:31</span>
                        </div>

                        {/* Translucent Green stats block grid */}
                        <div className="grid grid-cols-3 gap-1.5">
                          <div className="bg-white/10 rounded-xl p-2 border border-white/5">
                            <span className="text-[7.5px] text-white/70 font-semibold block uppercase tracking-wider">
                              当前功率
                            </span>
                            <div className="flex items-baseline gap-0.5 mt-1">
                              <span className="text-[13px] font-mono font-black">0.68</span>
                              <span className="text-[7.5px] text-white/70">kW</span>
                            </div>
                          </div>

                          <div className="bg-white/10 rounded-xl p-2 border border-white/5">
                            <span className="text-[7.5px] text-white/70 font-semibold block uppercase tracking-wider">
                              本月发电量
                            </span>
                            <div className="flex items-baseline gap-0.5 mt-1">
                              <span className="text-[11.5px] font-mono font-black">32748</span>
                              <span className="text-[7.5px] text-white/70">kWh</span>
                            </div>
                          </div>

                          <div className="bg-white/10 rounded-xl p-2 border border-white/5">
                            <span className="text-[7.5px] text-white/70 font-semibold block uppercase tracking-wider">
                              本月上网电量
                            </span>
                            <div className="flex items-baseline gap-0.5 mt-1 text-emerald-100">
                              <span className="text-[11.5px] font-mono font-black">148.9</span>
                              <span className="text-[7.5px] text-white/70">kWh</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* --- 4. INDICATOR CARDS (Grid of 4 White blocks exactly matching screenshots) --- */}
                      <div className="grid grid-cols-2 gap-2.5">
                        {/* Box 1 */}
                        <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100">
                          <span className="text-[9.5px] text-slate-400 font-bold block">最高温度</span>
                          <div className="flex items-baseline gap-1 mt-3.5">
                            <span className="text-[19px] font-mono font-black text-slate-800 leading-none">
                              {tempPoints.find(t=>t.status==='error')?.currentValue || "26.50"}
                            </span>
                            <span className="text-[9.5px] text-slate-500 font-bold">°C</span>
                          </div>
                        </div>

                        {/* Box 2 */}
                        <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100">
                          <span className="text-[9.5px] text-slate-400 font-bold block">电流不平衡</span>
                          <div className="flex items-baseline gap-1 mt-3.5">
                            <span className="text-[19px] font-mono font-black text-slate-800 leading-none">4.03</span>
                            <span className="text-[9.5px] text-slate-500 font-bold">%</span>
                          </div>
                        </div>

                        {/* Box 3 */}
                        <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100">
                          <span className="text-[9.5px] text-slate-400 font-bold block">电压不平衡</span>
                          <div className="flex items-baseline gap-1 mt-3.5">
                            <span className="text-[19px] font-mono font-black text-slate-800 leading-none">0.36</span>
                            <span className="text-[9.5px] text-slate-500 font-bold">%</span>
                          </div>
                        </div>

                        {/* Box 4 */}
                        <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100">
                          <span className="text-[9.5px] text-slate-400 font-bold block flex items-center gap-0.5">
                            <span>功率因数</span>
                          </span>
                          <div className="flex items-baseline gap-1 mt-3.5">
                            <span className="text-[19px] font-mono font-black text-slate-800 leading-none">0.8910</span>
                          </div>
                        </div>
                      </div>

                      {/* --- 5. GRID TEMP CARD (并网柜测温) --- */}
                      <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100 space-y-3">
                        <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                          <span className="text-[11px] font-black text-slate-800 flex items-center gap-1">
                            <Cpu className="w-3.5 h-3.5 text-[#00aebc]" />
                            <span>并网柜测温</span>
                          </span>
                          <span className="bg-teal-50 text-[#00aebc] text-[8px] font-black px-1.5 py-0.2 rounded">
                            1 柜
                          </span>
                        </div>

                        <div className="bg-slate-50/70 rounded-xl p-3 border border-slate-100 space-y-2.5">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black text-slate-850 truncate max-w-[150px]">
                              东兴工业区并网柜网关-测温1
                            </span>
                            
                            <span className="bg-teal-50 text-[#00aebc] text-[7.5px] font-black px-1.5 py-0.2 rounded">
                              阈值 80.00°C
                            </span>
                          </div>

                          {/* Dual selection switchers (Chinese "进线" and "出线" tab selectors) */}
                          <div className="flex border border-slate-150/80 p-0.5 rounded-lg bg-white w-28 text-center">
                            <button
                              onClick={() => setTempTab("inlet")}
                              className={`flex-1 py-0.8 text-[8.5px] font-bold rounded ${
                                tempTab === "inlet" ? "bg-teal-50/50 text-[#00aebc] font-extrabold" : "text-slate-400"
                              }`}
                            >
                              进线
                            </button>
                            <button
                              onClick={() => setTempTab("outlet")}
                              className={`flex-1 py-0.8 text-[8.5px] font-bold rounded ${
                                tempTab === "outlet" ? "bg-teal-50/50 text-[#00aebc] font-extrabold" : "text-slate-400"
                              }`}
                            >
                              出线
                            </button>
                          </div>

                          {/* Wired PT100/Wireless compatible block display */}
                          <div className="space-y-1 bg-white p-2 rounded-lg border border-slate-100">
                            <div className="flex justify-between items-center text-[7.5px] text-slate-400 font-semibold mb-1">
                              <span>{tempTab === "inlet" ? "进线1 回路传感器" : "出线1 监测点"}</span>
                              <span className="text-[7.5px] text-[#00aebc] bg-teal-50 px-1 rounded font-normal">三机相连 (无损温度)</span>
                            </div>

                            {/* Phase Blocks */}
                            <div className="grid grid-cols-3 gap-1.5 text-center mt-1">
                              {/* A相 */}
                              <div className="bg-slate-50/50 p-1.5 rounded-lg border border-slate-100 text-[9.5px]">
                                <span className="text-[7.5px] text-slate-400 block font-semibold">A相</span>
                                <span className="font-mono font-black text-slate-850">
                                  {tempTab === "inlet" ? "26.40" : "24.10"}°C
                                </span>
                              </div>

                              {/* B相 */}
                              <div className="bg-slate-50/50 p-1.5 rounded-lg border border-slate-100 text-[9.5px]">
                                <span className="text-[7.5px] text-slate-400 block font-semibold">B相</span>
                                <span className="font-mono font-black text-slate-850">
                                  {tempTab === "inlet" ? "26.40" : "24.20"}°C
                                </span>
                              </div>

                              {/* C相 */}
                              <div className="bg-slate-50/50 p-1.5 rounded-lg border border-slate-100 text-[9.5px]">
                                <span className="text-[7.5px] text-slate-400 block font-semibold">C相</span>
                                <span className="font-mono font-black text-slate-850">
                                  {tempTab === "inlet" ? "26.50" : "24.50"}°C
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* --- 6. THREE PHASE UNBALANCE CARD --- */}
                      <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100 space-y-3.5">
                        <div className="flex justify-between items-center">
                          <span className="text-[11px] font-black text-slate-800 flex items-center gap-1">
                            <Activity className="w-3.5 h-3.5 text-[#00aebc]" />
                            <span>三相不平衡</span>
                          </span>
                          
                          <span className="bg-slate-100 text-slate-500 text-[8px] font-black px-1.5 py-0.2 rounded">
                            3 项
                          </span>
                        </div>

                        {/* Parameter Table exact screenshot compliance */}
                        <div className="border border-slate-100 rounded-xl overflow-hidden">
                          <table className="w-full text-center text-[9px] border-collapse">
                            <thead>
                              <tr className="bg-slate-50 text-slate-450 border-b border-slate-100 font-extrabold text-[8px]">
                                <th className="py-2 px-1 text-left font-bold pl-3">参数</th>
                                <th className="py-2 px-1">A相</th>
                                <th className="py-2 px-1">B相</th>
                                <th className="py-2 px-1">C相</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-800 font-black font-mono">
                              <tr>
                                <td className="py-2 px-1 text-left font-sans text-slate-500 font-semibold pl-3">电压 (V)</td>
                                <td className="py-2 px-1">221.90</td>
                                <td className="py-2 px-1">221.50</td>
                                <td className="py-2 px-1">222.30</td>
                              </tr>
                              <tr>
                                <td className="py-2 px-1 text-left font-sans text-slate-500 font-semibold pl-3">电流 (A)</td>
                                <td className="py-2 px-1">1.44</td>
                                <td className="py-2 px-1">1.45</td>
                                <td className="py-2 px-1">1.50</td>
                              </tr>
                              <tr>
                                <td className="py-2 px-1 text-left font-sans text-slate-500 font-semibold pl-3">有功功率 (kW)</td>
                                <td className="py-2 px-1">0.21</td>
                                <td className="py-2 px-1">0.22</td>
                                <td className="py-2 px-1">0.23</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* --- 7. EXTENDED MODULE SHORTCUTS --- */}
                      <div className="bg-white rounded-2xl p-2 shadow-3xs border border-slate-100 divide-y divide-slate-50 font-bold text-slate-700">
                        {/* Option 1 */}
                        <button
                          onClick={() => {
                            alert("这将在后期升级时为您加载多功能数字电表日结寄存器数据。");
                          }}
                          className="w-full p-3 flex justify-between items-center hover:bg-slate-50 transition-colors"
                        >
                          <span className="text-[10px] text-slate-800">电表数据</span>
                          <span className="text-slate-350">❯</span>
                        </button>

                        {/* Option 2 */}
                        <button
                          onClick={() => setSubPage("alarm")}
                          className="w-full p-3 flex justify-between items-center hover:bg-slate-50 transition-colors"
                        >
                          <span className="text-[10px] text-slate-850">告警记录</span>
                          <span className="text-slate-350">❯</span>
                        </button>

                        {/* Option 3 */}
                        <button
                          onClick={() => setSubPage("curves")}
                          className="w-full p-3 flex justify-between items-center hover:bg-slate-50 transition-colors"
                        >
                          <span className="text-[10px] text-slate-850">历史曲线</span>
                          <span className="text-slate-350">❯</span>
                        </button>
                      </div>

                    </div>
                  </div>
                )}

                {/* 3. Alarm list micro page */}
                {subPage === "alarm" && (
                  <div className="flex-grow flex flex-col bg-[#f5f6f8] overflow-hidden text-xs text-left">
                    {selectedAlarmForDetail ? (
                      /* --- DETAILED PAGE (告警详情) --- */
                      <div className="flex-grow flex flex-col bg-[#f5f6f8] overflow-hidden">
                        {/* Sub Header tailored specifically for Details as in the screenshot */}
                        <div className="flex items-center justify-between px-3 py-2.5 bg-[#00aebc] text-white shrink-0">
                          <button
                            onClick={() => setSelectedAlarmForDetail(null)}
                            className="flex items-center gap-1 text-[11px] font-bold"
                          >
                            <span className="text-xs">❮</span>
                            <span>返回列表</span>
                          </button>
                          <span className="text-[11.5px] font-black tracking-wide">告警详情</span>
                          <div className="w-12"></div>
                        </div>

                        {/* Details Card Content */}
                        <div className="flex-grow overflow-y-auto p-3.5 space-y-3.5 pb-8">
                          <div className="bg-white rounded-2xl overflow-hidden shadow-3xs border border-slate-100 divide-y divide-slate-100/70 text-[9.5px]">
                            
                            {/* Row 1: 告警状态 */}
                            <div className="flex justify-between items-center p-3.5">
                              <span className="text-slate-500 font-bold">告警状态</span>
                              <span className={`px-2 py-0.5 rounded text-[8.5px] font-black ${
                                selectedAlarmForDetail.status === "handled"
                                  ? "bg-teal-50 text-[#00aebc] border border-teal-100"
                                  : "bg-orange-50 text-orange-600 border border-orange-100 animate-pulse"
                              }`}>
                                {selectedAlarmForDetail.status === "handled" ? "已处理" : "未处理"}
                              </span>
                            </div>

                            {/* Row 2: 电站名称 */}
                            <div className="flex justify-between items-start p-3.5">
                              <span className="text-slate-500 font-bold shrink-0">电站名称</span>
                              <span className="text-slate-800 font-bold text-right pl-4">
                                {selectedAlarmForDetail.stationName}
                              </span>
                            </div>

                            {/* Row 3: 设备类型 */}
                            <div className="flex justify-between items-center p-3.5">
                              <span className="text-slate-500 font-bold">设备类型</span>
                              <span className="text-slate-800 font-medium font-mono">
                                {selectedAlarmForDetail.deviceType}
                              </span>
                            </div>

                            {/* Row 4: 设备名称 */}
                            <div className="flex justify-between items-start p-3.5">
                              <span className="text-slate-500 font-bold shrink-0">设备名称</span>
                              <span className="text-slate-800 font-medium text-right pl-4">
                                {selectedAlarmForDetail.deviceName}
                              </span>
                            </div>

                            {/* Row 5: 监测点 */}
                            <div className="flex justify-between items-center p-3.5">
                              <span className="text-slate-500 font-bold">监测点</span>
                              <span className="text-slate-800 font-black">
                                {selectedAlarmForDetail.pointName}
                              </span>
                            </div>

                            {/* Row 6: 告警内容 */}
                            <div className="flex justify-between items-start p-3.5">
                              <span className="text-slate-500 font-bold shrink-0">告警内容</span>
                              <span className="text-slate-800 font-medium text-right pl-4">
                                {selectedAlarmForDetail.content}
                              </span>
                            </div>

                            {/* Row 7: 告警值 */}
                            <div className="flex justify-between items-center p-3.5">
                              <span className="text-slate-500 font-bold">告警值</span>
                              <span className="text-rose-600 font-black font-mono">
                                {selectedAlarmForDetail.value}
                              </span>
                            </div>

                            {/* Row 8: 告警时间 */}
                            <div className="flex justify-between items-center p-3.5">
                              <span className="text-slate-500 font-bold">告警时间</span>
                              <span className="text-slate-650 font-medium font-mono">
                                {selectedAlarmForDetail.time}
                              </span>
                            </div>

                            {/* Row 9: 处理时间 */}
                            <div className="flex justify-between items-center p-3.5">
                              <span className="text-slate-500 font-bold">处理时间</span>
                              <span className="text-slate-650 font-medium font-mono">
                                {selectedAlarmForDetail.status === "handled"
                                  ? selectedAlarmForDetail.handledTime
                                  : "等待运维人工解除处理"
                                }
                              </span>
                            </div>

                            {/* Row 10: 处理人 */}
                            <div className="flex justify-between items-center p-3.5">
                              <span className="text-slate-500 font-bold">处理人</span>
                              <span className="text-slate-800 font-mono">
                                {selectedAlarmForDetail.handledBy || "-"}
                              </span>
                            </div>

                            {/* Row 11: 处理方案 */}
                            <div className="flex justify-between items-center p-3.5">
                              <span className="text-slate-500 font-bold">处理方案</span>
                              <span className="text-[#00aebc] font-black">
                                {selectedAlarmForDetail.plan || "系统排队排程处理"}
                              </span>
                            </div>

                            {/* Row 12: 处理图片 */}
                            <div className="flex justify-between items-center p-3.5">
                              <span className="text-slate-500 font-bold">处理图片</span>
                              <span className="text-slate-400 font-mono font-bold">
                                {selectedAlarmForDetail.image}
                              </span>
                            </div>

                          </div>

                          {/* Action Button for simulation resolution */}
                          {selectedAlarmForDetail.status === "unhandled" && (
                            <button
                              onClick={() => {
                                // Mutate status to handled in local state list
                                const updated = mobileAlarmList.map((al) => {
                                  if (al.id === selectedAlarmForDetail.id) {
                                    return {
                                      ...al,
                                      status: "handled",
                                      handledTime: "2026-05-29 08:34:50",
                                      handledBy: "管理员(chengfei)"
                                    };
                                  }
                                  return al;
                                });
                                setMobileAlarmList(updated);
                                setSelectedAlarmForDetail({
                                  ...selectedAlarmForDetail,
                                  status: "handled",
                                  handledTime: "2026-05-29 08:34:50",
                                  handledBy: "管理员(chengfei)"
                                });
                              }}
                              className="w-full bg-[#00aebc] hover:bg-[#009ca8] text-white p-3 font-black text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1"
                            >
                              <span>立即人工消除 & 确认处理完成</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      /* --- LIST PAGE (告警数据列表) --- */
                      <div className="flex-grow flex flex-col bg-[#f5f6f8] overflow-hidden">
                        
                        {/* 1. Header with dynamic navigation */}
                        <div className="bg-white border-b border-slate-100 shrink-0">
                          {/* Tab bar switching as in screenshot */}
                          <div className="flex text-center border-b border-slate-50">
                            {[
                              { id: "all", label: "全部" },
                              { id: "handled", label: "已处理" },
                              { id: "unhandled", label: "未处理" }
                            ].map((tab) => {
                              const isActive = alarmTab === tab.id;
                              return (
                                <button
                                  key={tab.id}
                                  onClick={() => setAlarmTab(tab.id as any)}
                                  className="flex-1 py-3 text-[10.5px] font-black relative transition-all"
                                  style={{ color: isActive ? "#00aebc" : "#64748b" }}
                                >
                                  <span>{tab.label}</span>
                                  {isActive && (
                                    <span className="absolute bottom-0 inset-x-12 h-0.5 bg-[#00aebc] rounded-full"></span>
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {/* 2. Filter dropdown trigger button */}
                          <div className="py-2.5 px-3 flex justify-center items-center">
                            <button
                              onClick={() => setIsAlarmFilterDropdownOpen(!isAlarmFilterDropdownOpen)}
                              className="text-[10px] text-slate-650 font-black flex items-center gap-1 bg-slate-50 hover:bg-slate-100/80 px-4 py-1.2 rounded-full border border-slate-150 transition-colors"
                            >
                              <span>筛选</span>
                              <span className="text-[7.5px] text-slate-400">
                                {isAlarmFilterDropdownOpen ? "▲" : "▼"}
                              </span>
                            </button>
                          </div>

                          {/* 3. Dropdown Menu Body */}
                          {isAlarmFilterDropdownOpen && (
                            <div className="bg-slate-50/95 border-t border-slate-150/70 p-3 space-y-3.5 shadow-inner transition-all text-[9.5px]">
                              
                              {/* Station filter row */}
                              <div className="space-y-1">
                                <span className="text-slate-400 font-bold block">电站范围筛选</span>
                                <div className="flex gap-1.5 overflow-x-auto whitespace-nowrap pb-1 scrollbar-none">
                                  {[
                                    { id: "all", label: "全部电站" },
                                    { id: "coop", label: "东兴村合作社" },
                                    { id: "cixi", label: "慈溪龙宇" },
                                    { id: "dongxing", label: "东兴配电房" }
                                  ].map((opt) => {
                                    const isActive = alarmFilterConfig.station === opt.id;
                                    return (
                                      <button
                                        key={opt.id}
                                        onClick={() => setAlarmFilterConfig({ ...alarmFilterConfig, station: opt.id })}
                                        className={`px-2.5 py-1 rounded-md border text-[8.5px] font-bold shrink-0 ${
                                          isActive
                                            ? "bg-teal-50 border-teal-200 text-[#00aebc]"
                                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                                        }`}
                                      >
                                        {opt.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Monitor Point category filter */}
                              <div className="space-y-1">
                                <span className="text-slate-400 font-bold block">重要指标类型</span>
                                <div className="flex gap-1.5 overflow-x-auto whitespace-nowrap pb-1 scrollbar-none">
                                  {[
                                    { id: "all", label: "全部类型" },
                                    { id: "unbalance", label: "三相不平衡" },
                                    { id: "temp", label: "柜内测温" },
                                    { id: "conn", label: "通讯及丢包" }
                                  ].map((opt) => {
                                    const isActive = alarmFilterConfig.point === opt.id;
                                    return (
                                      <button
                                        key={opt.id}
                                        onClick={() => setAlarmFilterConfig({ ...alarmFilterConfig, point: opt.id })}
                                        className={`px-2.5 py-1 rounded-md border text-[8.5px] font-bold shrink-0 ${
                                          isActive
                                            ? "bg-teal-50 border-teal-200 text-[#00aebc]"
                                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                                        }`}
                                      >
                                        {opt.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="flex justify-end gap-2 pt-1.5 border-t border-slate-200/50">
                                <button
                                  onClick={() => {
                                    setAlarmFilterConfig({ station: "all", category: "all", point: "all" });
                                    setIsAlarmFilterDropdownOpen(false);
                                  }}
                                  className="px-2.5 py-1 text-[8.5px] text-slate-500 font-bold hover:underline"
                                >
                                  重置
                                </button>
                                <button
                                  onClick={() => setIsAlarmFilterDropdownOpen(false)}
                                  className="px-3.5 py-1 bg-[#00aebc] text-white text-[8.5px] font-black rounded-md"
                                >
                                  确定筛选
                                </button>
                              </div>

                            </div>
                          )}

                        </div>

                        {/* List cards section with precise screenshot styles */}
                        <div className="flex-grow overflow-y-auto p-3.5 space-y-3 pb-8">
                          {(() => {
                            // Filter logic
                            let list = mobileAlarmList;

                            // Tab filtering
                            if (alarmTab === "handled") {
                              list = list.filter((a) => a.status === "handled");
                            } else if (alarmTab === "unhandled") {
                              list = list.filter((a) => a.status === "unhandled");
                            }

                            // Interactive Dropdown Filters simulation
                            if (alarmFilterConfig.station === "coop") {
                              list = list.filter((a) => a.stationName.includes("股份经济合作社") || a.stationName.includes("东兴村"));
                            } else if (alarmFilterConfig.station === "cixi") {
                              list = list.filter((a) => a.stationName.includes("慈溪"));
                            } else if (alarmFilterConfig.station === "dongxing") {
                              list = list.filter((a) => a.stationName.includes("微网"));
                            }

                            if (alarmFilterConfig.point === "unbalance") {
                              list = list.filter((a) => a.deviceType === "三相不平衡");
                            } else if (alarmFilterConfig.point === "temp") {
                              list = list.filter((a) => a.deviceType === "并网柜测温");
                            } else if (alarmFilterConfig.point === "conn") {
                              list = list.filter((a) => a.deviceType === "通讯在线监控");
                            }

                            if (list.length === 0) {
                              return (
                                <div className="bg-white p-8 rounded-2xl border border-slate-100 text-center text-slate-450 text-[10px] space-y-2">
                                  <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto" />
                                  <p className="font-bold">无符合筛选条件的告警异常</p>
                                </div>
                              );
                            }

                            return list.map((al) => {
                              return (
                                <div
                                  key={al.id}
                                  onClick={() => setSelectedAlarmForDetail(al)}
                                  className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/80 hover:border-teal-150 transition-colors cursor-pointer text-left space-y-3 relative overflow-hidden"
                                >
                                  {/* Top Title: Station name and status Badge as in screenshot */}
                                  <div className="flex justify-between items-start gap-4">
                                    <h4 className="text-[11px] font-black text-slate-900 leading-snug tracking-tight">
                                      {al.stationName}
                                    </h4>

                                    <span className={`px-2 py-0.5 rounded text-[8.5px] font-black shrink-0 ${
                                      al.status === "handled"
                                        ? "bg-teal-50 text-[#00aebc] border border-teal-100/50"
                                        : "bg-orange-50 text-orange-600 border border-orange-100 animate-pulse"
                                    }`}>
                                      {al.status === "handled" ? "已处理" : "未处理"}
                                    </span>
                                  </div>

                                  {/* Dynamic metadata row block */}
                                  <p className="text-[8px] text-slate-400 font-bold tracking-tight">
                                    {al.category}
                                  </p>

                                  {/* Detailed field-key indicators of WeChat program card style */}
                                  <div className="space-y-1.5 pt-1.5 border-t border-slate-50 text-[9px] text-slate-650">
                                    <div className="flex items-baseline">
                                      <span className="w-16 text-slate-450 font-medium">监测点：</span>
                                      <span className="text-slate-800 font-black">{al.pointName}</span>
                                    </div>
                                    
                                    <div className="flex items-baseline">
                                      <span className="w-16 text-slate-450 font-medium">告警内容：</span>
                                      <span className="text-slate-800 font-bold">{al.content}</span>
                                    </div>

                                    <div className="flex items-baseline">
                                      <span className="w-16 text-slate-450 font-medium">告警值：</span>
                                      <span className="text-slate-900 font-black font-mono">{al.value}</span>
                                    </div>

                                    <div className="flex items-baseline">
                                      <span className="w-16 text-slate-450 font-medium">告警时间：</span>
                                      <span className="text-[#333333] font-mono">{al.time}</span>
                                    </div>
                                  </div>

                                  {/* Guide touch footer indicator */}
                                  <div className="pt-2 text-[7.5px] text-[#00aebc] flex justify-between items-center bg-slate-50/50 -mx-4 -mb-4 px-4 py-1.5 font-bold border-t border-slate-100/50">
                                    <span>点击进入详情卡片</span>
                                    <span>详情❯</span>
                                  </div>

                                </div>
                              );
                            });
                          })()}
                        </div>

                      </div>
                    )}
                  </div>
                )}

                {/* 4. Curves page */}
                {subPage === "curves" && (
                  <div className="flex-grow flex flex-col bg-[#f5f6f8] overflow-hidden text-xs text-left">
                    
                    {/* CUSTOM HIGH FIDELITY WECHAT HEADER (历史曲线) */}
                    <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#00aebc] text-white shrink-0 relative">
                      <button
                        onClick={() => setSubPage("dashboard")}
                        style={{ minHeight: "32px", minWidth: "32px" }}
                        className="flex items-center gap-1 text-[11px] font-bold text-white/90 active:opacity-75"
                      >
                        <span className="text-sm">❮</span>
                        <span>首页</span>
                      </button>
                      
                      <span className="text-[12px] font-black tracking-wider">历史曲线</span>
                      
                      {/* WeChat Capsule Simulator buttons matching screenshots */}
                      <div className="bg-black/15 rounded-full px-2 py-1 flex items-center gap-2 border border-white/10 scale-90">
                        <span className="w-1.5 h-1.5 rounded-full bg-white/95"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-white/95"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-white/95"></span>
                        <span className="h-3 w-px bg-white/20"></span>
                        <span className="w-2.5 h-2.5 rounded-full border border-white/90 bg-transparent flex items-center justify-center text-[5px] text-white font-extrabold">●</span>
                      </div>
                    </div>

                    {/* SUB-TABS (Horizontal scrollable with custom stylish indicators) */}
                    <div className="bg-white border-b border-indigo-50/10 shrink-0 flex overflow-x-auto whitespace-nowrap scrollbar-none items-center shadow-4xs select-none">
                      {[
                        { id: "temp", label: "并网柜温度曲线" },
                        { id: "unbalance", label: "三相不平衡曲线" },
                        { id: "meter", label: "电表电量曲线" },
                        { id: "quality", label: "电能质量曲线" },
                        { id: "security", label: "安防事件记录" }
                      ].map((tab) => {
                        const active = curvesActiveTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            onClick={() => setCurvesActiveTab(tab.id as any)}
                            className="inline-block px-4 py-3 text-[10.5px] font-black relative transition-all shrink-0"
                            style={{ color: active ? "#00aebc" : "#64748b" }}
                          >
                            <span>{tab.label}</span>
                            {active && (
                              <span className="absolute bottom-0 inset-x-3.5 h-0.5 bg-[#00aebc] rounded-full"></span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* MAIN SCROLLER SCENE */}
                    <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 pb-20">

                      {/* FILTER BAR ROW (ADAPTIVE BASED ON TAB) */}
                      {curvesActiveTab === "security" ? (
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100/70 shadow-4xs text-[9.5px] space-y-3 text-left">
                          {/* 顶部标签式/按钮式分类筛选区 */}
                          <div className="space-y-1.5">
                            <span className="text-[8px] text-slate-400 font-bold block">1. 类别筛选：</span>
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                { id: "all", label: "全部" },
                                { id: "smoke", label: "烟雾告警" },
                                { id: "camera", label: "摄像头异常" },
                                { id: "islanding", label: "防孤岛动作" },
                                { id: "gateway", label: "网关异常" }
                              ].map((item) => (
                                <button
                                  key={item.id}
                                  onClick={() => setSecurityEventCatFilter(item.id as any)}
                                  className={`px-2 py-1 rounded-lg text-[8.5px] font-black border tracking-tight transition-all shrink-0 ${
                                    securityEventCatFilter === item.id
                                      ? "bg-[#00aebc] text-white border-[#00aebc] shadow-3xs"
                                      : "bg-slate-50 text-slate-650 border-slate-100 hover:bg-slate-100"
                                  }`}
                                >
                                  {item.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* 状态 Tab: 全部、已处理、未处理 */}
                          <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                            <span className="text-[8px] text-slate-400 font-bold">2. 状态：</span>
                            <div className="bg-slate-100 p-0.5 rounded-lg flex border border-slate-200/40">
                              {[
                                { id: "all", label: "全部" },
                                { id: "handled", label: "已处理" },
                                { id: "unhandled", label: "未处理" }
                              ].map((stateTab) => (
                                <button
                                  key={stateTab.id}
                                  onClick={() => setSecurityEventStatusFilter(stateTab.id as any)}
                                  className={`px-2.5 py-0.5 rounded text-[8.5px] font-black tracking-tight transition-all shrink-0 ${
                                    securityEventStatusFilter === stateTab.id
                                      ? "bg-white text-slate-900 shadow-3xs"
                                      : "text-slate-500 hover:text-slate-700"
                                  }`}
                                >
                                  {stateTab.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : curvesActiveTab === "meter" ? (
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100/70 shadow-4xs text-[9.5px] space-y-3">
                          {/* Station Select & Filter Tag Indicator */}
                          <div className="flex items-center gap-2">
                            <span className="bg-[#e2f6f5] text-[#00aebc] border border-teal-100 text-[8.5px] font-black px-1.5 py-0.5 rounded shrink-0">
                              已筛选
                            </span>
                            <div className="flex-1 relative">
                              <button
                                onClick={() => setIsCurvesStationDropdownOpen(!isCurvesStationDropdownOpen)}
                                className="w-full text-left font-black text-slate-700 flex justify-between items-center pr-1 active:bg-slate-50"
                              >
                                <span className="truncate">
                                  {curvesStationIndex === 0 ? "宁波市海曙区鄞江镇东兴村股份经济合作社 - 1号电站" : "慈溪龙宇电子分布式并网点 - 2号电站"}
                                </span>
                                <span className="text-[7.5px] text-slate-400">▼</span>
                              </button>

                              {isCurvesStationDropdownOpen && (
                                <div className="absolute top-6 left-0 right-0 bg-white border border-slate-200 shadow-md rounded-lg z-50 p-1 divide-y divide-slate-50">
                                  {[
                                    "宁波市海曙区鄞江镇东兴村股份经济合作社 - 1号电站",
                                    "慈溪龙宇电子分布式并网点 - 2号电站"
                                  ].map((item, id) => (
                                    <button
                                      key={id}
                                      onClick={() => {
                                        setCurvesStationIndex(id);
                                        setIsCurvesStationDropdownOpen(false);
                                      }}
                                      className="w-full text-left p-2 hover:bg-slate-50 text-[8.5px] font-semibold text-slate-800"
                                    >
                                      {item}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Row 2: Meter Type Selection & Date Input */}
                          <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-slate-55 flex-wrap">
                            {/* Meter Type Segment Toggles */}
                            <div className="flex flex-col gap-1.5">
                              <span className="text-[8px] text-slate-400 font-bold">电表类型</span>
                              <div className="bg-slate-50 p-0.5 rounded-lg flex border border-slate-100">
                                <button
                                  onClick={() => setCurvesMeterType("generation")}
                                  className={`flex-1 py-1 rounded text-[8.5px] font-black transition-all ${
                                    curvesMeterType === "generation"
                                      ? "bg-[#00aebc] text-white shadow-3xs"
                                      : "text-slate-500 hover:text-slate-700"
                                  }`}
                                >
                                  发电表
                                </button>
                                <button
                                  onClick={() => setCurvesMeterType("export")}
                                  className={`flex-1 py-1 rounded text-[8.5px] font-black transition-all ${
                                    curvesMeterType === "export"
                                      ? "bg-[#00aebc] text-white shadow-3xs"
                                      : "text-slate-500 hover:text-slate-700"
                                  }`}
                                >
                                  上网表
                                </button>
                              </div>
                            </div>

                            {/* Date Picker Select Input */}
                            <div className="flex flex-col gap-1.5">
                              <span className="text-[8px] text-slate-400 font-bold">查询日期</span>
                              <div className="relative">
                                <input
                                  type="date"
                                  value={curvesDate}
                                  onChange={(e) => setCurvesDate(e.target.value)}
                                  className="w-full bg-slate-50 border border-slate-100/90 rounded-lg px-2 py-1 text-[9px] font-mono font-bold text-slate-700 outline-none focus:border-teal-400"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : curvesActiveTab === "quality" ? (
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100/70 shadow-4xs text-[9.5px] space-y-3">
                          {/* Station Select & Filter Tag Indicator */}
                          <div className="flex items-center gap-2">
                            <span className="bg-[#e2f6f5] text-[#00aebc] border border-teal-100 text-[8.5px] font-black px-1.5 py-0.5 rounded shrink-0">
                              已筛选
                            </span>
                            <div className="flex-1 relative">
                              <button
                                onClick={() => setIsCurvesStationDropdownOpen(!isCurvesStationDropdownOpen)}
                                className="w-full text-left font-black text-slate-700 flex justify-between items-center pr-1 active:bg-slate-50"
                              >
                                <span className="truncate">
                                  {curvesStationIndex === 0 ? "宁波市海曙区鄞江镇东兴村股份经济合作社 - 1号电站" : "慈溪龙宇电子分布式并网点 - 2号电站"}
                                </span>
                                <span className="text-[7.5px] text-slate-400">▼</span>
                              </button>

                              {isCurvesStationDropdownOpen && (
                                <div className="absolute top-6 left-0 right-0 bg-white border border-slate-200 shadow-md rounded-lg z-50 p-1 divide-y divide-slate-50">
                                  {[
                                    "宁波市海曙区鄞江镇东兴村股份经济合作社 - 1号电站",
                                    "慈溪龙宇电子分布式并网点 - 2号电站"
                                  ].map((item, id) => (
                                    <button
                                      key={id}
                                      onClick={() => {
                                        setCurvesStationIndex(id);
                                        setIsCurvesStationDropdownOpen(false);
                                      }}
                                      className="w-full text-left p-2 hover:bg-slate-50 text-[8.5px] font-semibold text-slate-800"
                                    >
                                      {item}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* 设备选择 & 日期选择 */}
                          <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-slate-55 flex-wrap">
                            {/* Device Selector */}
                            <div className="flex flex-col gap-1.5 relative">
                              <span className="text-[8px] text-slate-400 font-bold">设备选择</span>
                              <button
                                onClick={() => setIsCurvesDeviceDropdownOpen(!isCurvesDeviceDropdownOpen)}
                                className="w-full bg-slate-50 border border-slate-100/90 rounded-lg px-2 py-1 text-[9px] font-bold text-slate-700 flex justify-between items-center outline-none h-6"
                              >
                                <span className="truncate">
                                  {curvesQualityDevice === "0" ? "1号多功能智能表" : "2号多功能智能表"}
                                </span>
                                <span className="text-[7px] text-slate-400">▼</span>
                              </button>

                              {isCurvesDeviceDropdownOpen && (
                                <div className="absolute top-11 left-0 right-0 bg-white border border-slate-200 shadow-md rounded-lg z-50 p-1 divide-y divide-slate-50">
                                  {[
                                    { id: "0", label: "1号多功能智能表" },
                                    { id: "1", label: "2号多功能智能表" }
                                  ].map((dev) => (
                                    <button
                                      key={dev.id}
                                      onClick={() => {
                                        setCurvesQualityDevice(dev.id);
                                        setIsCurvesDeviceDropdownOpen(false);
                                      }}
                                      className="w-full text-left p-2 hover:bg-slate-50 text-[8.5px] font-semibold text-slate-800"
                                    >
                                      {dev.label}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Date Picker Select Input */}
                            <div className="flex flex-col gap-1.5">
                              <span className="text-[8px] text-slate-400 font-bold">查询日期</span>
                              <div className="relative">
                                <input
                                  type="date"
                                  value={curvesDate}
                                  onChange={(e) => setCurvesDate(e.target.value)}
                                  className="w-full bg-slate-50 border border-slate-100/90 rounded-lg px-2 py-1 text-[9px] font-mono font-bold text-slate-700 outline-none focus:border-teal-400 h-6"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-100/70 shadow-4xs text-[9.5px]">
                          <button
                            onClick={() => alert("目前已为您精准圈定站线缆")}
                            className="bg-[#e2f6f5] text-[#00aebc] border border-teal-100 text-[8.5px] font-black px-2 py-0.5 rounded animate-pulse"
                          >
                            已筛选
                          </button>
                          
                          <div className="flex-1 relative">
                            <button
                              onClick={() => setIsCurvesStationDropdownOpen(!isCurvesStationDropdownOpen)}
                              className="w-full text-left font-black text-slate-700 flex justify-between items-center pr-1 active:bg-slate-50"
                            >
                              <span className="truncate">
                                {curvesActiveTab === "temp"
                                  ? [
                                      "宁波市海曙区鄞江镇东兴村股份经济合作社 / 线缆1",
                                      "宁波市海曙区鄞江镇东兴村股份经济合作社 / 线缆2",
                                      "慈溪龙宇电子分布式并网点 / 主线温引排"
                                    ][curvesStationIndex]
                                  : "宁波市海曙区鄞江镇东兴村股份经济合作社 / " + curvesDate
                                }
                              </span>
                              <span className="text-[7.5px] text-slate-400">▼</span>
                            </button>

                          {isCurvesStationDropdownOpen && (
                            <div className="absolute top-6 left-0 right-0 bg-white border border-slate-200 shadow-lg rounded-lg z-50 p-1 divide-y divide-slate-50">
                              {[
                                "东兴工业区并网柜网关 - 线缆（上网表1）",
                                "东兴工业区主保护开关 - 触头温控2",
                                "慈溪主受进线线路101 - 母线温升排"
                              ].map((item, id) => (
                                <button
                                  key={id}
                                  onClick={() => {
                                    setCurvesStationIndex(id % 3);
                                    setIsCurvesStationDropdownOpen(false);
                                  }}
                                  className="w-full text-left p-2 hover:bg-slate-50 text-[8.5px] font-semibold text-slate-800"
                                >
                                  {item}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                      {/* Tab Content 1: 并网柜温度曲线 */}
                      {curvesActiveTab === "temp" && (
                        <>
                          {/* TREND CHART CARD */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 space-y-4">
                            <div className="flex justify-between items-center">
                              <h4 className="text-[11px] font-black text-slate-900">
                                并网柜线缆温升趋势图
                              </h4>
                              <span className="bg-red-50 text-red-650 border border-red-100/60 text-[8.5px] font-black px-2 py-0.5 rounded-full">
                                阈值 80°C
                              </span>
                            </div>

                            {/* Dynamic SVG with line charts exactly replicating the screenshot */}
                            <div className="relative">
                              {/* Horizontal dotted grid backgrounds */}
                              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[6.5px] text-slate-400 font-mono pb-4">
                                {[30, 25, 20, 15, 10, 5, 0].map((t) => (
                                  <div key={t} className="flex items-center w-full">
                                    <span className="w-7 text-right pr-1.5">{t}℃</span>
                                    <div className="flex-1 border-t border-dashed border-slate-100"></div>
                                  </div>
                                ))}
                              </div>

                              {/* Interactive Hover Line Indicator */}
                              {hoveredTempPoint !== null && (
                                <div
                                  className="absolute top-0 bottom-4 w-px bg-slate-400/80 border-dashed pointer-events-none z-10 animate-fade-in"
                                  style={{ left: `calc(28px + ${hoveredTempPoint * (100 / 11)}% - ${hoveredTempPoint * 2.5}px)` }}
                                >
                                  {/* Tooltip detail element */}
                                  <div className="bg-slate-900/95 text-white p-1.5 rounded-md shadow-md text-[7px] space-y-0.5 absolute -top-8 -left-12 z-20 whitespace-nowrap leading-tight shadow-md">
                                    <div className="font-bold border-b border-white/20 pb-0.5 mb-0.5">
                                      时间：{["00:00","02:55","05:50","08:45","11:40","14:35","17:30","20:25","21:30","23:59"][Math.min(9, hoveredTempPoint)]}
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                      <span>A相: {(26.1 + Math.sin(hoveredTempPoint) * 0.4).toFixed(1)}°C</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-teal-500"></span>
                                      <span>B相: {(26.1 + Math.cos(hoveredTempPoint) * 0.3).toFixed(1)}°C</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                                      <span>C相: {(26.3 + Math.sin(hoveredTempPoint * 0.5) * 0.5).toFixed(1)}°C</span>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* SVG Plotting Workspace Area */}
                              <div className="h-40 pl-7 pb-4 pt-1 flex items-end relative">
                                <svg
                                  className="w-full h-full"
                                  viewBox="0 0 100 100"
                                  preserveAspectRatio="none"
                                  onMouseMove={(e) => {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const x = e.clientX - rect.left;
                                    const index = Math.min(9, Math.max(0, Math.floor((x / rect.width) * 10)));
                                    setHoveredTempPoint(index);
                                  }}
                                  onMouseLeave={() => setHoveredTempPoint(null)}
                                >
                                  {/* A Phase (Amber color line) matching the screenshot curve */}
                                  <path
                                    d="M 0,26 Q 20,28 35,30 T 70,26 T 100,20"
                                    fill="none"
                                    stroke="#f59e0b"
                                    strokeWidth="3.5"
                                    strokeLinecap="round"
                                  />
                                  <circle cx="0" cy="26" r="3.2" fill="#f59e0b" />
                                  <circle cx="35" cy="30" r="3.2" fill="#f59e0b" stopColor="#fbbf24" />
                                  <circle cx="70" cy="26" r="3.2" fill="#f59e0b" />
                                  <circle cx="100" cy="20" r="3.2" fill="#f59e0b" />

                                  {/* B Phase (Teal color line) */}
                                  <path
                                    d="M 0,27 Q 20,29 35,31 T 70,27 T 100,21"
                                    fill="none"
                                    stroke="#0cb4c0"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                  />
                                  <circle cx="0" cy="27" r="2.5" fill="#0cb4c0" />
                                  <circle cx="35" cy="31" r="2.5" fill="#0cb4c0" />
                                  <circle cx="70" cy="27" r="2.5" fill="#0cb4c0" />
                                  <circle cx="100" cy="21" r="2.5" fill="#0cb4c0" />

                                  {/* C Phase (Rose/Red color line) */}
                                  <path
                                    d="M 0,25 Q 20,27 35,29 T 70,25 T 100,19"
                                    fill="none"
                                    stroke="#ef4444"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                  />
                                  <circle cx="0" cy="25" r="2.5" fill="#ef4444" />
                                  <circle cx="35" cy="29" r="2.5" fill="#ef4444" />
                                  <circle cx="70" cy="25" r="2.5" fill="#ef4444" />
                                  <circle cx="100" cy="19" r="2.5" fill="#ef4444" />
                                </svg>
                              </div>

                              {/* X-Axis Labels */}
                              <div className="flex justify-between text-[6.5px] text-slate-400 font-mono pl-7 mt-1 tracking-tight">
                                <span>00:00</span>
                                <span>02:55</span>
                                <span>05:50</span>
                                <span>08:45</span>
                                <span>11:40</span>
                                <span>14:35</span>
                                <span>17:30</span>
                                <span>20:25</span>
                                <span>23:20</span>
                              </div>
                            </div>

                            {/* Legend region with aligned color bullets */}
                            <div className="flex justify-center items-center gap-4 pt-1.5 border-t border-slate-50 text-[8.5px] font-bold text-slate-500">
                              <span className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                <span>A相</span>
                              </span>
                              <span className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#0cb4c0]"></span>
                                <span>B相</span>
                              </span>
                              <span className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                                <span>C相</span>
                              </span>
                              <span className="flex items-center gap-1">
                                <span className="w-2 h-0.5 bg-rose-600 border border-transparent inline-block"></span>
                                <span>告警阈值</span>
                              </span>
                            </div>

                          </div>

                          {/* DATA SHEET REPORT BLOCK */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 space-y-3.5">
                            <div className="flex justify-between items-center">
                              <h4 className="text-[11px] font-black text-slate-900">
                                数据明细报表
                              </h4>
                              <span className="bg-slate-100 text-slate-500 text-[8.5px] font-mono font-black px-2 py-0.5 rounded-full">
                                1440 条
                              </span>
                            </div>

                            {/* Search filter within 1440 rows */}
                            <div className="bg-slate-50 p-1.5 rounded-lg flex items-center gap-1.5 border border-slate-100">
                              <span className="text-[7.5px] text-slate-400 font-bold shrink-0">实时速查：</span>
                              <input
                                type="text"
                                placeholder="输入时间(如 00:0 or 12:) 精准比对"
                                className="bg-transparent flex-1 text-[8.5px] text-slate-700 placeholder-slate-400 font-mono outline-none border-b border-transparent focus:border-teal-400"
                                onChange={(e) => setSearchQuery(e.target.value)}
                              />
                            </div>

                            {/* Infinite scroll / Scroll box Table */}
                            <div className="border border-slate-100/80 rounded-xl overflow-hidden max-h-60 overflow-y-auto">
                              <table className="w-full text-center text-[9px] border-collapse">
                                <tbody className="divide-y divide-slate-100/70 font-black font-mono text-slate-700">
                                  <tr className="bg-slate-50 sticky top-0 shadow-3xs text-slate-500 font-bold">
                                    <td className="py-2 font-mono font-bold">时间</td>
                                    <td className="py-2 text-amber-600">A相</td>
                                    <td className="py-2 text-[#00aebc]">B相</td>
                                    <td className="py-2 text-rose-600">C相</td>
                                  </tr>
                                  {tempTableData
                                    .filter(row => !searchQuery || row.time.includes(searchQuery))
                                    .slice(0, 15) // show realistic subset of 1440. If searched, filters properly.
                                    .map((row) => (
                                      <tr key={row.time} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="py-2 text-slate-500 font-semibold">{row.time}</td>
                                        <td className="py-2">{row.a}</td>
                                        <td className="py-2">{row.b}</td>
                                        <td className="py-2">{row.c}</td>
                                      </tr>
                                    ))}
                                </tbody>
                              </table>
                            </div>
                            
                            <p className="text-[7.5px] text-center text-slate-400 font-bold">
                              * 滚动容器检索全部 1440 条分钟级线缆温升数值 (宁波供配电中心统一存档)
                            </p>
                          </div>
                        </>
                      )}

                      {/* Tab Content 2: 三相不平衡曲线 */}
                      {curvesActiveTab === "unbalance" && (
                        <>
                          {/* THREE CHART STACKS */}
                          
                          {/* Chart 1: 电流不平衡趋势图 */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 space-y-3.5">
                            <div className="flex justify-between items-center">
                              <h4 className="text-[11px] font-black text-slate-900 leading-tight">
                                电流不平衡趋势图
                              </h4>
                              <span className="bg-rose-50 text-rose-600 border border-rose-100 text-[8.5px] font-black px-2 py-0.5 rounded-full">
                                阈值 80%
                              </span>
                            </div>

                            <div className="relative">
                              {/* Horizontal dotted grid backgrounds */}
                              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[6.5px] text-slate-400 font-mono pb-4">
                                {["210%", "180%", "150%", "120%", "90%", "60%", "30%", "0%"].map((tick) => (
                                  <div key={tick} className="flex items-center w-full">
                                    <span className="w-8 text-right pr-1.5">{tick}</span>
                                    <div className="flex-1 border-t border-dashed border-slate-100"></div>
                                  </div>
                                ))}
                              </div>

                              {/* Interactive hovered tooltip */}
                              {hoveredUnbalancePoint !== null && (
                                <div
                                  className="absolute top-0 bottom-4 w-px bg-rose-400/80 border-dashed pointer-events-none z-10"
                                  style={{ left: `calc(32px + ${hoveredUnbalancePoint * (100 / 8)}% - ${hoveredUnbalancePoint * 3.5}px)` }}
                                >
                                  <div className="bg-slate-900/95 text-white p-1.5 rounded-md shadow-md text-[7px] space-y-0.5 absolute -top-8 -left-12 z-20 whitespace-nowrap leading-tight">
                                    <div className="font-bold border-b border-white/20 pb-0.5 mb-0.5">
                                      时间：{["00:00","03:00","06:00","09:00","12:00","15:00","18:00","21:00","23:59"][Math.min(8, hoveredUnbalancePoint)]}
                                    </div>
                                    <div className="text-rose-400 font-black">
                                      电流不平衡率: {(hoveredUnbalancePoint >= 1 && hoveredUnbalancePoint <= 3) ? (130 + hoveredUnbalancePoint*20).toFixed(1) : (14 + hoveredUnbalancePoint*4).toFixed(1)}%
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* SVG Plot for current unbalance - replicates the screenshot exactly with big spikes */}
                              <div className="h-32 pl-8 pb-4 pt-1 flex items-end relative">
                                <svg
                                  className="w-full h-full"
                                  viewBox="0 0 100 100"
                                  preserveAspectRatio="none"
                                  onMouseMove={(e) => {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const x = e.clientX - rect.left;
                                    const index = Math.min(8, Math.max(0, Math.floor((x / rect.width) * 9)));
                                    setHoveredUnbalancePoint(index);
                                  }}
                                  onMouseLeave={() => setHoveredUnbalancePoint(null)}
                                >
                                  {/* Red Fluctuation path with major spikes replicating the screenshot */}
                                  <path
                                    d="M 0,85 Q 12,87 18,35 T 28,8 T 35,46 T 43,10 T 52,82 T 66,86 T 80,92 T 100,88"
                                    fill="none"
                                    stroke="#ef4444"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                  />
                                  <circle cx="0" cy="85" r="2.5" fill="#ef4444" />
                                  <circle cx="18" cy="35" r="2.5" fill="#ef4444" />
                                  <circle cx="28" cy="8" r="2.5" fill="#ef4444" />
                                  <circle cx="35" cy="46" r="2.5" fill="#ef4444" />
                                  <circle cx="43" cy="10" r="2.5" fill="#ef4444" />
                                  <circle cx="52" cy="82" r="2.5" fill="#ef4444" />
                                  <circle cx="100" cy="88" r="2.5" fill="#ef4444" />
                                </svg>
                              </div>

                              {/* X Axis Labels */}
                              <div className="flex justify-between text-[6.5px] text-slate-400 font-mono pl-8 mt-1 tracking-tight">
                                <span>00:00</span>
                                <span>03:00</span>
                                <span>06:00</span>
                                <span>09:00</span>
                                <span>12:00</span>
                                <span>15:00</span>
                                <span>18:00</span>
                                <span>21:00</span>
                              </div>
                            </div>
                          </div>

                          {/* Chart 2: 电压不平衡趋势图 */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 space-y-3.5">
                            <div className="flex justify-between items-center">
                              <h4 className="text-[11px] font-black text-slate-900 leading-tight">
                                电压不平衡趋势图
                              </h4>
                              <span className="bg-amber-50 text-amber-650 border border-amber-100 text-[8.5px] font-black px-2 py-0.5 rounded-full">
                                阈值 10%
                              </span>
                            </div>

                            <div className="relative">
                              {/* Horizontal dotted grid backgrounds */}
                              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[6.5px] text-slate-400 font-mono pb-4">
                                {["5%", "4%", "3%", "2%", "1%", "0%"].map((tick) => (
                                  <div key={tick} className="flex items-center w-full">
                                    <span className="w-8 text-right pr-1.5">{tick}</span>
                                    <div className="flex-1 border-t border-dashed border-slate-100"></div>
                                  </div>
                                ))}
                              </div>

                              {/* SVG Plot for voltage unbalance */}
                              <div className="h-32 pl-8 pb-4 pt-1 flex items-end relative">
                                <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                                  {/* Orange fluctuating path replicating screenshot */}
                                  <path
                                    d="M 0,10 Q 5,60 10,25 T 20,75 T 28,30 T 36,45 T 44,82 T 55,70 T 70,35 T 85,30 T 100,60"
                                    fill="none"
                                    stroke="#f59e0b"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                  />
                                  <circle cx="0" cy="10" r="1.5" fill="#f59e0b" />
                                  <circle cx="10" cy="25" r="1.5" fill="#f59e0b" />
                                  <circle cx="28" cy="30" r="1.5" fill="#f59e0b" />
                                  <circle cx="100" cy="60" r="1.5" fill="#f59e0b" />
                                </svg>
                              </div>

                              {/* X Axis Labels */}
                              <div className="flex justify-between text-[6.5px] text-slate-400 font-mono pl-8 mt-1 tracking-tight">
                                <span>00:00</span>
                                <span>03:00</span>
                                <span>06:00</span>
                                <span>09:00</span>
                                <span>12:00</span>
                                <span>15:00</span>
                                <span>18:00</span>
                                <span>21:00</span>
                              </div>
                            </div>
                          </div>

                          {/* Chart 3: 功率因数趋势图 */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 space-y-3.5">
                            <div className="flex justify-between items-center">
                              <h4 className="text-[11px] font-black text-slate-900 leading-tight">
                                功率因数趋势图
                              </h4>
                              <span className="bg-blue-50 text-blue-600 border border-blue-100 text-[8.5px] font-black px-2 py-0.5 rounded-full">
                                范围 [0, 1]
                              </span>
                            </div>

                            <div className="relative">
                              {/* Horizontal dotted grid backgrounds */}
                              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[6.5px] text-slate-400 font-mono pb-4">
                                {["1", "0.8", "0.6", "0.4", "0.2", "0"].map((tick) => (
                                  <div key={tick} className="flex items-center w-full">
                                    <span className="w-8 text-right pr-1.5">{tick}</span>
                                    <div className="flex-1 border-t border-dashed border-slate-100"></div>
                                  </div>
                                ))}
                              </div>

                              {/* SVG Plot for Power Factor */}
                              <div className="h-32 pl-8 pb-4 pt-1 flex items-end relative">
                                <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                                  {/* Blue path matching screenshot */}
                                  <path
                                    d="M 0,10 Q 12,12 24,10 T 36,45 L 38,90 L 40,20 T 50,11 T 60,10 T 70,55 A 15 15 0 0 1 80,44"
                                    fill="none"
                                    stroke="#2563eb"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                  />
                                  <circle cx="0" cy="10" r="1.5" fill="#2563eb" />
                                  <circle cx="24" cy="10" r="1.5" fill="#2563eb" />
                                  <circle cx="38" cy="90" r="1.5" fill="#2563eb" />
                                  <circle cx="80" cy="44" r="1.5" fill="#2563eb" />
                                </svg>
                              </div>

                              {/* X Axis Labels */}
                              <div className="flex justify-between text-[6.5px] text-slate-400 font-mono pl-8 mt-1 tracking-tight">
                                <span>00:00</span>
                                <span>03:00</span>
                                <span>06:00</span>
                                <span>09:00</span>
                                <span>12:00</span>
                                <span>15:00</span>
                                <span>18:00</span>
                                <span>21:00</span>
                              </div>
                            </div>
                          </div>

                          {/* DATA DETAIL SHEET */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 space-y-3.5">
                            <div className="flex justify-between items-center">
                              <h4 className="text-[11px] font-black text-slate-900 leading-tight">
                                三相不平衡数据明细
                              </h4>
                              <span className="bg-slate-100 text-slate-500 text-[8.5px] font-mono font-black px-2 py-0.5 rounded-full">
                                96 条
                              </span>
                            </div>

                            {/* Tables details row */}
                            <div className="border border-slate-100/80 rounded-xl overflow-hidden max-h-60 overflow-y-auto">
                              <table className="w-full text-center text-[9px] border-collapse">
                                <thead className="sticky top-0 bg-slate-100 shadow-3xs text-slate-505 font-bold">
                                  <tr className="border-b border-slate-150">
                                    <th className="py-2 pl-2 text-left font-mono font-bold">时间点</th>
                                    <th className="py-2">A相电流</th>
                                    <th className="py-2">B相电流</th>
                                    <th className="py-2">C相电流</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 font-black font-mono text-slate-700">
                                  {/* Custom matching row data */}
                                  <tr className="bg-slate-50/20">
                                    <td className="py-2.5 pl-2 text-left font-semibold font-sans text-slate-450">00:00</td>
                                    <td className="py-2.5 text-slate-755">2.58A</td>
                                    <td className="py-2.5 text-slate-755">3A</td>
                                    <td className="py-2.5 text-slate-755">2.53A</td>
                                  </tr>
                                  <tr>
                                    <td className="py-2.5 pl-2 text-left font-semibold font-sans text-slate-450">00:15</td>
                                    <td className="py-2.5 text-slate-755">3.88A</td>
                                    <td className="py-2.5 text-slate-755">4.1A</td>
                                    <td className="py-2.5 text-slate-755">3.98A</td>
                                  </tr>
                                  <tr className="bg-slate-50/20">
                                    <td className="py-2.5 pl-2 text-left font-semibold font-sans text-slate-450">00:30</td>
                                    <td className="py-2.5 text-slate-755">1.86A</td>
                                    <td className="py-2.5 text-slate-755">1.8A</td>
                                    <td className="py-2.5 text-slate-755">1.77A</td>
                                  </tr>
                                  <tr>
                                    <td className="py-2.5 pl-2 text-left font-semibold font-sans text-slate-450">00:45</td>
                                    <td className="py-2.5 text-slate-755">3.54A</td>
                                    <td className="py-2.5 text-slate-755">3.96A</td>
                                    <td className="py-2.5 text-slate-755">3.56A</td>
                                  </tr>
                                  <tr className="bg-slate-50/20">
                                    <td className="py-2.5 pl-2 text-left font-semibold font-sans text-slate-450">01:00</td>
                                    <td className="py-2.5 text-slate-755">2.06A</td>
                                    <td className="py-2.5 text-slate-755">2.06A</td>
                                    <td className="py-2.5 text-slate-755">1.96A</td>
                                  </tr>
                                  {unbalanceTableData.slice(4, 15).map((row, idx) => (
                                    <tr key={row.time + idx} className="hover:bg-slate-50/50">
                                      <td className="py-2.5 pl-2 text-left font-semibold font-sans text-slate-450">{row.time}</td>
                                      <td className="py-2.5 font-normal text-slate-600">{row.a}</td>
                                      <td className="py-2.5 font-normal text-slate-600">{row.b}</td>
                                      <td className="py-2.5 font-normal text-slate-600">{row.c}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                            
                            <p className="text-[7.5px] text-center text-slate-400 font-bold">
                              * 共计 96 组核心时段采集数据 (电压不平衡振动因子 0.08)
                            </p>
                          </div>
                        </>
                      )}

                      {/* Tab Content 3: 电表电量曲线 */}
                      {curvesActiveTab === "meter" && (
                        <>
                          {/* CHART CARD */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 space-y-3.5">
                            <div className="flex flex-col gap-1.5">
                              <div className="flex justify-between items-center">
                                <h4 className="text-[11px] font-black text-slate-900 leading-tight">
                                  电表电量趋势图
                                </h4>
                                <span className="bg-teal-50 text-[#00aebc] border border-teal-100 text-[8.5px] font-black px-2 py-0.5 rounded-full">
                                  小时级采集
                                </span>
                              </div>
                              
                              {/* Detail segment switcher (尖峰平谷) */}
                              <div className="flex items-center justify-between pt-1">
                                <span className="text-[8px] text-slate-400 font-bold">时段明细筛选：</span>
                                <div className="flex bg-slate-50 border border-slate-100 rounded-lg p-0.5">
                                  {[
                                    { id: "all", label: "全部" },
                                    { id: "sharp", label: "尖" },
                                    { id: "peak", label: "峰" },
                                    { id: "flat", label: "平" },
                                    { id: "valley", label: "谷" }
                                  ].map((seg) => (
                                    <button
                                      key={seg.id}
                                      onClick={() => setCurvesDetailSegment(seg.id as any)}
                                      className={`px-1.5 py-0.5 rounded text-[8px] font-black tracking-tighter transition-all ${
                                        curvesDetailSegment === seg.id
                                          ? "bg-[#00aebc] text-white"
                                          : "text-slate-500 hover:text-slate-700"
                                      }`}
                                    >
                                      {seg.label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Dynamic SVG Plotting Workspace Area */}
                            <div className="relative pt-1">
                              {/* Y-Axis Label Grid lines */}
                              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[6.5px] text-slate-400 font-mono pb-4">
                                {["160kW", "120kW", "80kW", "40kW", "0kW"].map((tick) => (
                                  <div key={tick} className="flex items-center w-full">
                                    <span className="w-8 text-right pr-1">{tick}</span>
                                    <div className="flex-1 border-t border-dashed border-slate-100/90"></div>
                                  </div>
                                ))}
                              </div>

                              {/* Interactive Hover Vertical Bar Indicator */}
                              {hoveredMeterPoint !== null && (
                                <div
                                  className="absolute top-0 bottom-4 w-px bg-teal-300 border-dashed pointer-events-none z-10"
                                  style={{ left: `calc(32px + ${hoveredMeterPoint * (100 / 23)}% - ${hoveredMeterPoint * 1.5}px)` }}
                                >
                                  {/* Tooltip Popup Elements */}
                                  {(() => {
                                    const point = meterElectricityData[hoveredMeterPoint];
                                    if (!point) return null;
                                    const segChinese = { sharp: "尖段(超峰)", peak: "峰段(高峰)", flat: "平段(常规)", valley: "谷段(低谷)" }[point.segment];
                                    return (
                                      <div className="bg-slate-900/95 text-white p-2 rounded-xl shadow-lg text-[7.5px] space-y-1 absolute -top-12 -left-16 z-20 whitespace-nowrap leading-tight">
                                        <div className="font-black border-b border-white/10 pb-0.5 mb-1 text-slate-100 flex justify-between gap-3">
                                          <span>时间点：{point.time}</span>
                                          <span className="text-[#00aebc]">{segChinese}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                          <span className="inline-block w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                                          <span>正向电量: <b className="font-mono text-emerald-300">{point.forwardHourly.toFixed(2)}</b> kWh</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                          <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                                          <span>反向电量: <b className="font-mono text-amber-300">{point.reverseHourly.toFixed(2)}</b> kWh</span>
                                        </div>
                                      </div>
                                    );
                                  })()}
                                </div>
                              )}

                              {/* Realtime SVG Chart Rendering Area */}
                              <div className="h-32 pl-8 pb-4 pt-1 flex items-end relative">
                                <svg
                                  className="w-full h-full overflow-visible"
                                  viewBox="0 0 100 100"
                                  preserveAspectRatio="none"
                                  onMouseMove={(e) => {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const x = e.clientX - rect.left;
                                    const index = Math.min(23, Math.max(0, Math.floor((x / rect.width) * 24)));
                                    setHoveredMeterPoint(index);
                                  }}
                                  onMouseLeave={() => setHoveredMeterPoint(null)}
                                >
                                  {/* Highlight segment background column bars */}
                                  {meterElectricityData.map((d, idx) => {
                                    if (curvesDetailSegment !== "all" && d.segment !== curvesDetailSegment) return null;
                                    const x = (idx / 23) * 100;
                                    return (
                                      <rect
                                        key={idx}
                                        x={x - 1.2}
                                        y={0}
                                        width={2.4}
                                        height={100}
                                        fill="#00aebc"
                                        fillOpacity={hoveredMeterPoint === idx ? 0.15 : 0.05}
                                        className="transition-all"
                                      />
                                    );
                                  })}

                                  {/* SVG Polyline 1: 正向总电能 (Teal color) */}
                                  <path
                                    d={meterElectricityData.map((d, idx) => {
                                      const x = (idx / 23) * 100;
                                      const maxH = Math.max(...meterElectricityData.map(val => Math.max(val.forwardHourly, val.reverseHourly))) || 1;
                                      const y = 90 - (d.forwardHourly / maxH) * 80;
                                      return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
                                    }).join(" ")}
                                    fill="none"
                                    stroke="#00aebc"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />

                                  {/* SVG Polyline 2: 反向总电能 (Amber/Orange color) */}
                                  <path
                                    d={meterElectricityData.map((d, idx) => {
                                      const x = (idx / 23) * 100;
                                      const maxH = Math.max(...meterElectricityData.map(val => Math.max(val.forwardHourly, val.reverseHourly))) || 1;
                                      const y = 90 - (d.reverseHourly / maxH) * 80;
                                      return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
                                    }).join(" ")}
                                    fill="none"
                                    stroke="#f59e0b"
                                    strokeWidth="2.5"
                                    strokeDasharray="2,2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />

                                  {/* Highlight selected markers points */}
                                  {meterElectricityData.map((d, idx) => {
                                    if (idx % 4 !== 0 && idx !== 23) return null;
                                    const x = (idx / 23) * 100;
                                    const maxH = Math.max(...meterElectricityData.map(val => Math.max(val.forwardHourly, val.reverseHourly))) || 1;
                                    const yForward = 90 - (d.forwardHourly / maxH) * 80;
                                    const yReverse = 90 - (d.reverseHourly / maxH) * 80;
                                    return (
                                      <g key={idx}>
                                        <circle cx={x} cy={yForward} r="2.8" fill="#00aebc" stroke="#ffffff" strokeWidth="1" />
                                        <circle cx={x} cy={yReverse} r="2.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />
                                      </g>
                                    );
                                  })}
                                </svg>
                              </div>

                              {/* X Axis Labels (24H hourly checkpoints) */}
                              <div className="flex justify-between text-[6.5px] text-slate-400 font-mono pl-8 mt-1.5 tracking-tighter select-none">
                                <span>00:00</span>
                                <span>04:00</span>
                                <span>08:00</span>
                                <span>12:00</span>
                                <span>16:00</span>
                                <span>20:00</span>
                                <span>23:59</span>
                              </div>
                            </div>

                            {/* Dynamic Legend indicators */}
                            <div className="flex justify-center items-center gap-4 pt-2 border-t border-slate-50 text-[8.5px] font-bold text-slate-500">
                              <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-[#00aebc]"></span>
                                <span>正向总电能(发电/输电)</span>
                              </span>
                              <span className="flex items-center gap-1.5">
                                <span className="w-2 h-0.5 bg-amber-500 border border-transparent inline-block"></span>
                                <span className="text-slate-500">反向总电能(受电/反送)</span>
                              </span>
                            </div>
                          </div>

                          {/* AGGREGATED STATISTIC ROUNDED CARD */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 space-y-3">
                            <h4 className="text-[11px] font-black text-slate-900 leading-tight">
                              当日电量抄表汇总 ({curvesMeterType === "generation" ? "发电表" : "上网表"})
                            </h4>

                            <div className="grid grid-cols-2 gap-3 text-left">
                              <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100/60">
                                <span className="text-[8px] text-slate-400 font-bold block mb-1">当日正向总电能</span>
                                <div className="flex items-baseline gap-1">
                                  <span className="text-xs font-black text-slate-800 font-mono">{meterStats.forwardTotal}</span>
                                  <span className="text-[7.5px] text-slate-400 font-medium">kWh</span>
                                </div>
                              </div>

                              <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100/60">
                                <span className="text-[8px] text-slate-400 font-bold block mb-1">当日反向总电能</span>
                                <div className="flex items-baseline gap-1">
                                  <span className="text-xs font-black text-amber-600 font-mono">{meterStats.reverseTotal}</span>
                                  <span className="text-[7.5px] text-slate-400 font-medium">kWh</span>
                                </div>
                              </div>

                              <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100/60">
                                <span className="text-[8px] text-slate-400 font-bold block mb-1">最近抄表时间</span>
                                <span className="text-[8.5px] font-bold text-slate-700 block font-mono">{meterStats.lastReadTime}</span>
                              </div>

                              <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100/60 flex flex-col justify-center">
                                <span className="text-[8px] text-slate-400 font-bold block mb-1">采集通讯状态</span>
                                <div className="flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                  <span className="text-[9px] font-black text-emerald-600">{meterStats.status}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* DATA DETAIL TABLE */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 space-y-3">
                            <div className="flex justify-between items-center">
                              <h4 className="text-[11px] font-black text-slate-900 leading-tight">
                                日常电量明细数据
                              </h4>
                              <span className="bg-slate-100 text-slate-500 text-[8px] font-mono font-black px-2 py-0.5 rounded-full">
                                24 小时记录
                              </span>
                            </div>

                            {/* Live mini search filters inside table */}
                            <div className="bg-slate-50 p-1.5 rounded-xl flex items-center gap-1.5 border border-slate-100">
                              <span className="text-[7.5px] text-slate-400 font-black shrink-0">快捷时段定位：</span>
                              <input
                                type="text"
                                placeholder="输入具体小时 (如 08: 或 15:) 快捷对比"
                                className="bg-transparent flex-1 text-[8.5px] text-slate-700 placeholder-slate-400 font-mono outline-none border-b border-transparent focus:border-teal-400"
                                onChange={(e) => setSearchQuery(e.target.value)}
                              />
                            </div>

                            {/* Table scrollbox */}
                            <div className="border border-slate-100 rounded-xl overflow-hidden max-h-64 overflow-y-auto">
                              <table className="w-full text-center text-[9px] border-collapse">
                                <thead className="sticky top-0 bg-slate-50 shadow-3xs text-slate-500 font-bold z-10 border-b border-slate-100">
                                  <tr>
                                    <th className="py-2 pl-2 text-left font-sans font-bold">时间点</th>
                                    <th className="py-2 text-center">时段</th>
                                    <th className="py-2 text-right">正向(kWh)</th>
                                    <th className="py-2 text-right pr-2">反向(kWh)</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 font-black text-slate-700 font-mono">
                                  {meterElectricityData
                                    .filter(row => !searchQuery || row.time.includes(searchQuery))
                                    .filter(row => curvesDetailSegment === "all" || row.segment === curvesDetailSegment)
                                    .slice(0, 24)
                                    .map((row) => {
                                      // Multi color style badge for peak/valley segment
                                      const badgeColors = {
                                        sharp: "bg-red-50 text-red-650 border border-red-100/80",
                                        peak: "bg-orange-50 text-orange-650 border border-orange-100/80",
                                        flat: "bg-emerald-50 text-emerald-650 border border-emerald-100/80",
                                        valley: "bg-blue-50 text-blue-650 border border-blue-100/80"
                                      }[row.segment];
                                      
                                      const labelText = { sharp: "尖", peak: "峰", flat: "平", valley: "谷" }[row.segment];

                                      return (
                                        <tr key={row.time} className="hover:bg-slate-50/60 transition-colors">
                                          <td className="py-2 pl-2 text-left text-slate-500 font-semibold">{row.time}</td>
                                          <td className="py-2 text-center">
                                            <span className={`px-1.5 py-0.5 rounded text-[7.5px] font-black leading-none ${badgeColors}`}>
                                              {labelText}
                                            </span>
                                          </td>
                                          <td className="py-2 text-right text-[#00aebc]">{row.forwardHourly.toFixed(2)}</td>
                                          <td className="py-2 text-right text-amber-500 pr-2">{row.reverseHourly.toFixed(2)}</td>
                                        </tr>
                                      );
                                    })}
                                </tbody>
                              </table>
                            </div>

                            <p className="text-[7.5px] text-center text-slate-400 font-semibold leading-relaxed">
                              * 高压测控网关电网双向度数同步机制 (采样精度千分之五)
                            </p>
                          </div>
                        </>
                      )}

                      {/* Tab Content 4: 电能质量监控 (全高保真四大图表卡片 & 指标摘要 & 明细表) */}
                      {curvesActiveTab === "quality" && (
                        <>
                          {/* 1. 指标摘要卡片 */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 space-y-3 text-left">
                            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
                              <h4 className="text-[11px] font-black text-slate-900 leading-tight">
                                电能质量实时监测摘要 ({curvesQualityDevice === "0" ? "1号智能表" : "2号智能表"})
                              </h4>
                              <div className="flex items-center gap-1 bg-[#e2f6f5] px-2 py-0.5 rounded-full border border-teal-100">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                <span className="text-[8.5px] font-black text-[#00aebc]">{powerQualityStats.status}</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2.5">
                              <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100/60 text-left">
                                <span className="text-[8px] text-slate-400 font-bold block mb-0.5">平均工频频率</span>
                                <div className="flex items-baseline gap-0.5">
                                  <span className="text-[11px] font-black text-slate-800 font-mono">{powerQualityStats.avgFrequency}</span>
                                  <span className="text-[7.5px] text-slate-450 font-medium font-mono">Hz</span>
                                </div>
                              </div>

                              <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100/60 text-left">
                                <span className="text-[8px] text-slate-400 font-bold block mb-0.5">平均功率因数</span>
                                <div className="flex items-baseline gap-0.5">
                                  <span className="text-[11px] font-black text-slate-800 font-mono">{powerQualityStats.avgPowerFactor}</span>
                                  <span className="text-[7.5px] text-slate-450 font-medium font-mono font-sans">Cosφ</span>
                                </div>
                              </div>

                              <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100/60 text-left">
                                <span className="text-[8px] text-slate-400 font-bold block mb-0.5">最大电压总谐波含有率 (THDu)</span>
                                <div className="flex items-baseline gap-0.5">
                                  <span className="text-[11px] font-black text-emerald-600 font-mono">{powerQualityStats.maxVoltageHarmonic}%</span>
                                  <span className="text-[7.5px] text-slate-400 font-semibold font-sans"> (A级)</span>
                                </div>
                              </div>

                              <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100/60 text-left">
                                <span className="text-[8px] text-slate-400 font-bold block mb-0.5">最大电流总谐波含有率 (THDi)</span>
                                <div className="flex items-baseline gap-0.5">
                                  <span className="text-[11px] font-black text-sky-600 font-mono">{powerQualityStats.maxCurrentHarmonic}%</span>
                                  <span className="text-[7.5px] text-slate-400 font-semibold font-sans"> (合格)</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* 2. 四大独立图表卡片 */}
                          
                          {/* A. 频率趋势图 */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 text-left space-y-3">
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-1.5">
                                <span className="w-1.5 h-3 bg-teal-500 rounded-full inline-block"></span>
                                <h4 className="text-[10.5px] font-black text-slate-900">A. 频率趋势图 (Hz)</h4>
                              </div>
                              <span className="text-[7.5px] text-slate-400 font-mono">国标范围: 50±0.2Hz</span>
                            </div>

                            {/* SVG Trend Graph container */}
                            <div className="relative pt-1">
                              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[6.5px] text-slate-400 font-mono pb-4">
                                {["50.100Hz", "50.000Hz", "49.900Hz"].map((tick) => (
                                  <div key={tick} className="flex items-center w-full">
                                    <span className="w-11 text-right pr-1">{tick}</span>
                                    <div className="flex-1 border-t border-dashed border-slate-100/90"></div>
                                  </div>
                                ))}
                              </div>

                              {hoveredFreqPoint !== null && (
                                <div
                                  className="absolute top-0 bottom-4 w-px bg-teal-400 border-dashed pointer-events-none z-10"
                                  style={{ left: `calc(44px + ${hoveredFreqPoint * (100 / 23)}% - ${hoveredFreqPoint * 1.9}px)` }}
                                >
                                  {(() => {
                                    const point = powerQualityData[hoveredFreqPoint];
                                    if (!point) return null;
                                    return (
                                      <div className="bg-slate-950/95 text-white p-1.5 rounded-lg shadow-lg text-[7.5px] absolute -top-8 -left-12 z-20 whitespace-nowrap">
                                        时间:{point.time} / <span className="text-teal-400 font-mono font-bold">{point.frequency}Hz</span>
                                      </div>
                                    );
                                  })()}
                                </div>
                              )}

                              <div className="h-20 pl-11 pb-4 pt-1 flex items-end">
                                <svg
                                  className="w-full h-full overflow-visible"
                                  viewBox="0 0 100 100"
                                  preserveAspectRatio="none"
                                  onMouseMove={(e) => {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const x = e.clientX - rect.left;
                                    const idx = Math.min(23, Math.max(0, Math.floor((x / rect.width) * 24)));
                                    setHoveredFreqPoint(idx);
                                  }}
                                  onMouseLeave={() => setHoveredFreqPoint(null)}
                                >
                                  {/* Curve Path */}
                                  <path
                                    d={powerQualityData.map((d, idx) => {
                                      const x = (idx / 23) * 100;
                                      const y = 100 - ((d.frequency - 49.9) / 0.2) * 100;
                                      return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
                                    }).join(" ")}
                                    fill="none"
                                    stroke="#00aebc"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </div>
                              <div className="flex justify-between text-[6px] text-slate-400 font-mono pl-11 tracking-tighter mt-1 select-none">
                                <span>00:00</span>
                                <span>08:00</span>
                                <span>16:00</span>
                                <span>23:59</span>
                              </div>
                            </div>
                          </div>

                          {/* B. 功率因数趋势图 */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 text-left space-y-3">
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-1.5">
                                <span className="w-1.5 h-3 bg-amber-500 rounded-full inline-block"></span>
                                <h4 className="text-[10.5px] font-black text-slate-900">B. 功率因数趋势图 (Cosφ)</h4>
                              </div>
                              <span className="text-[7.5px] text-slate-400 font-mono">考核标准: 0.90以上</span>
                            </div>

                            <div className="relative pt-1">
                              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[6.5px] text-slate-400 font-mono pb-4">
                                {["1.00", "0.95", "0.90"].map((tick) => (
                                  <div key={tick} className="flex items-center w-full">
                                    <span className="w-8 text-right pr-1">{tick}</span>
                                    <div className="flex-1 border-t border-dashed border-slate-100/90"></div>
                                  </div>
                                ))}
                              </div>

                              {hoveredFactorPoint !== null && (
                                <div
                                  className="absolute top-0 bottom-4 w-px bg-amber-400 border-dashed pointer-events-none z-10"
                                  style={{ left: `calc(32px + ${hoveredFactorPoint * (100 / 23)}% - ${hoveredFactorPoint * 1.5}px)` }}
                                >
                                  {(() => {
                                    const point = powerQualityData[hoveredFactorPoint];
                                    if (!point) return null;
                                    return (
                                      <div className="bg-slate-950/95 text-white p-1.5 rounded-lg shadow-lg text-[7.5px] absolute -top-8 -left-12 z-20 whitespace-nowrap animate-fade-in">
                                        时间:{point.time} / <span className="text-amber-500 font-mono font-bold">{point.powerFactor}</span>
                                      </div>
                                    );
                                  })()}
                                </div>
                              )}

                              <div className="h-20 pl-8 pb-4 pt-1 flex items-end">
                                <svg
                                  className="w-full h-full overflow-visible"
                                  viewBox="0 0 100 100"
                                  preserveAspectRatio="none"
                                  onMouseMove={(e) => {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const x = e.clientX - rect.left;
                                    const idx = Math.min(23, Math.max(0, Math.floor((x / rect.width) * 24)));
                                    setHoveredFactorPoint(idx);
                                  }}
                                  onMouseLeave={() => setHoveredFactorPoint(null)}
                                >
                                  <path
                                    d={powerQualityData.map((d, idx) => {
                                      const x = (idx / 23) * 100;
                                      const y = 100 - ((d.powerFactor - 0.90) / 0.10) * 100;
                                      return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
                                    }).join(" ")}
                                    fill="none"
                                    stroke="#f59e0b"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                  />
                                </svg>
                              </div>
                              <div className="flex justify-between text-[6px] text-slate-400 font-mono pl-8 tracking-tighter mt-1 select-none">
                                <span>00:00</span>
                                <span>08:00</span>
                                <span>16:00</span>
                                <span>23:59</span>
                              </div>
                            </div>
                          </div>

                          {/* C. 电压谐波趋势图 */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 text-left space-y-3">
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-1.5">
                                <span className="w-1.5 h-3 bg-emerald-500 rounded-full inline-block"></span>
                                <h4 className="text-[10.5px] font-black text-slate-900">C. 电压谐波趋势图 (THDu %)</h4>
                              </div>
                              <span className="text-[7.5px] text-slate-450 font-mono">国标合格: &lt; 5.0%</span>
                            </div>

                            <div className="relative pt-1">
                              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[6.5px] text-slate-400 font-mono pb-4">
                                {["3.0%", "1.5%", "0.0%"].map((tick) => (
                                  <div key={tick} className="flex items-center w-full">
                                    <span className="w-8 text-right pr-1">{tick}</span>
                                    <div className="flex-1 border-t border-dashed border-slate-100/90"></div>
                                  </div>
                                ))}
                              </div>

                              {hoveredVoltHarmPoint !== null && (
                                <div
                                  className="absolute top-0 bottom-4 w-px bg-emerald-400 border-dashed pointer-events-none z-10"
                                  style={{ left: `calc(32px + ${hoveredVoltHarmPoint * (100 / 23)}% - ${hoveredVoltHarmPoint * 1.5}px)` }}
                                >
                                  {(() => {
                                    const point = powerQualityData[hoveredVoltHarmPoint];
                                    if (!point) return null;
                                    return (
                                      <div className="bg-slate-950/95 text-white p-1.5 rounded-lg shadow-lg text-[7.5px] absolute -top-8 -left-12 z-20 whitespace-nowrap animate-fade-in">
                                        时间:{point.time} / <span className="text-[#10b981] font-mono font-bold">{point.voltageHarmonic}%</span>
                                      </div>
                                    );
                                  })()}
                                </div>
                              )}

                              <div className="h-20 pl-8 pb-4 pt-1 flex items-end">
                                <svg
                                  className="w-full h-full overflow-visible"
                                  viewBox="0 0 100 100"
                                  preserveAspectRatio="none"
                                  onMouseMove={(e) => {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const x = e.clientX - rect.left;
                                    const idx = Math.min(23, Math.max(0, Math.floor((x / rect.width) * 24)));
                                    setHoveredVoltHarmPoint(idx);
                                  }}
                                  onMouseLeave={() => setHoveredVoltHarmPoint(null)}
                                >
                                  <path
                                    d={powerQualityData.map((d, idx) => {
                                      const x = (idx / 23) * 100;
                                      const y = 100 - (d.voltageHarmonic / 3.0) * 100;
                                      return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
                                    }).join(" ")}
                                    fill="none"
                                    stroke="#10b981"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                  />
                                </svg>
                              </div>
                              <div className="flex justify-between text-[6px] text-slate-400 font-mono pl-8 tracking-tighter mt-1 select-none">
                                <span>00:00</span>
                                <span>08:00</span>
                                <span>16:00</span>
                                <span>23:59</span>
                              </div>
                            </div>
                          </div>

                          {/* D. 电流谐波趋势图 */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 text-left space-y-3">
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-1.5">
                                <span className="w-1.5 h-3 bg-sky-500 rounded-full inline-block"></span>
                                <h4 className="text-[10.5px] font-black text-slate-900">D. 电流谐波趋势图 (THDi %)</h4>
                              </div>
                              <span className="text-[7.5px] text-slate-450 font-mono">考核标准: &lt; 10.0%</span>
                            </div>

                            <div className="relative pt-1">
                              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[6.5px] text-slate-400 font-mono pb-4">
                                {["5.0%", "2.5%", "0.0%"].map((tick) => (
                                  <div key={tick} className="flex items-center w-full">
                                    <span className="w-8 text-right pr-1">{tick}</span>
                                    <div className="flex-1 border-t border-dashed border-slate-100/90"></div>
                                  </div>
                                ))}
                              </div>

                              {hoveredCurrHarmPoint !== null && (
                                <div
                                  className="absolute top-0 bottom-4 w-px bg-sky-450 border-dashed pointer-events-none z-10"
                                  style={{ left: `calc(32px + ${hoveredCurrHarmPoint * (100 / 23)}% - ${hoveredCurrHarmPoint * 1.5}px)` }}
                                >
                                  {(() => {
                                    const point = powerQualityData[hoveredCurrHarmPoint];
                                    if (!point) return null;
                                    return (
                                      <div className="bg-slate-950/95 text-white p-1.5 rounded-lg shadow-lg text-[7.5px] absolute -top-8 -left-12 z-20 whitespace-nowrap animate-fade-in">
                                        时间:{point.time} / <span className="text-sky-550 font-mono font-bold">{point.currentHarmonic}%</span>
                                      </div>
                                    );
                                  })()}
                                </div>
                              )}

                              <div className="h-20 pl-8 pb-4 pt-1 flex items-end">
                                <svg
                                  className="w-full h-full overflow-visible"
                                  viewBox="0 0 100 100"
                                  preserveAspectRatio="none"
                                  onMouseMove={(e) => {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const x = e.clientX - rect.left;
                                    const idx = Math.min(23, Math.max(0, Math.floor((x / rect.width) * 24)));
                                    setHoveredCurrHarmPoint(idx);
                                  }}
                                  onMouseLeave={() => setHoveredCurrHarmPoint(null)}
                                >
                                  <path
                                    d={powerQualityData.map((d, idx) => {
                                      const x = (idx / 23) * 100;
                                      const y = 100 - (d.currentHarmonic / 5.0) * 100;
                                      return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
                                    }).join(" ")}
                                    fill="none"
                                    stroke="#3b82f6"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                  />
                                </svg>
                              </div>
                              <div className="flex justify-between text-[6px] text-slate-400 font-mono pl-8 tracking-tighter mt-1 select-none">
                                <span>00:00</span>
                                <span>08:00</span>
                                <span>16:00</span>
                                <span>23:59</span>
                              </div>
                            </div>
                          </div>

                          {/* 3. 数据明细列表 / 表格 */}
                          <div className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100/90 text-left space-y-3">
                            <div className="flex justify-between items-center pb-1">
                              <h4 className="text-[11px] font-black text-slate-900 leading-tight">
                                电能质量历史明细数据列表
                              </h4>
                              <span className="bg-[#00aebc]/5 text-[#00aebc] text-[8px] font-mono font-black px-2 py-0.5 rounded-full border border-[#00aebc]/10">
                                自研网关采集
                              </span>
                            </div>

                            {/* Table Container */}
                            <div className="border border-slate-100 rounded-xl overflow-hidden max-h-72 overflow-y-auto">
                              <table className="w-full text-center text-[8.5px] border-collapse font-mono">
                                <thead className="sticky top-0 bg-slate-50 shadow-3xs text-slate-500 font-bold z-10 border-b border-slate-100">
                                  <tr>
                                    <th className="py-2 pl-2 text-left font-sans font-bold">时间</th>
                                    <th className="py-2">频率(Hz)</th>
                                    <th className="py-2">电压谐波</th>
                                    <th className="py-2">电流谐波</th>
                                    <th className="py-2">因数(PF)</th>
                                    <th className="py-2 pr-2 text-center">状态</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 font-semibold text-slate-700">
                                  {powerQualityData.map((row) => {
                                    const isExcellent = row.status === "极佳";
                                    return (
                                      <tr key={row.time} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="py-2 pl-2 text-left text-slate-400 font-medium font-sans">{row.time}</td>
                                        <td className="py-2 font-bold text-slate-800">{row.frequency}</td>
                                        <td className="py-2 text-emerald-600 font-medium">{row.voltageHarmonic}%</td>
                                        <td className="py-2 text-[#3b82f6] font-medium">{row.currentHarmonic}%</td>
                                        <td className="py-2 text-amber-500 font-bold">{row.powerFactor}</td>
                                        <td className="py-2 pr-2 text-center">
                                          <span className={`px-1.5 rounded text-[7px] font-sans font-bold py-0.5 ${
                                            isExcellent ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-slate-50 text-slate-500"
                                          }`}>
                                            {row.status}
                                          </span>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                            <p className="text-[7.5px] text-center text-slate-450 font-semibold pt-1 leading-normal">
                              * 多功能电力仪表采频率(0.01Hz)及谐波(最高31次奇次畸变率)符合GB/T 14549规定
                            </p>
                          </div>
                        </>
                      )}

                      {/* Tab Content 5: 安防事件记录 */}
                      {curvesActiveTab === "security" && (
                        selectedSecurityEvent ? (
                          /* --- 安防事件记录详情页 / 弹层模式 --- */
                          <div className="space-y-3.5 animate-fade-in text-left">
                            <div className="bg-white rounded-2xl overflow-hidden shadow-3xs border border-slate-100">
                              {/* 标题栏 */}
                              <div className="flex items-center justify-between px-3 py-2.5 bg-slate-50 border-b border-slate-100/90">
                                <button
                                  onClick={() => setSelectedSecurityEvent(null)}
                                  className="flex items-center gap-0.5 text-[9px] font-black text-[#00aebc]"
                                >
                                  <span>❮ 返回列表</span>
                                </button>
                                <span className="text-[9.5px] font-black text-slate-800">事件高保真诊断详情档案</span>
                                <div className="w-10"></div>
                              </div>

                              <div className="divide-y divide-slate-100 text-[9px]">
                                {/* 状态 */}
                                <div className="flex justify-between items-center p-3">
                                  <span className="text-slate-400 font-bold">消警状态</span>
                                  <span className={`px-2 py-0.5 rounded text-[8px] font-black ${
                                    selectedSecurityEvent.status === "handled"
                                      ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                      : "bg-rose-50 text-rose-600 border border-rose-100 animate-pulse"
                                  }`}>
                                    {selectedSecurityEvent.statusLabel}
                                  </span>
                                </div>

                                {/* 电站 */}
                                <div className="flex justify-between items-start p-3 gap-6">
                                  <span className="text-slate-400 font-bold shrink-0">电站名称</span>
                                  <span className="text-slate-800 font-semibold text-right">{selectedSecurityEvent.stationName}</span>
                                </div>

                                {/* 设备名称 */}
                                <div className="flex justify-between items-start p-3 gap-6">
                                  <span className="text-slate-400 font-bold shrink-0">设备名称</span>
                                  <span className="text-slate-700 font-semibold text-right font-mono">{selectedSecurityEvent.deviceName}</span>
                                </div>

                                {/* 设备类型 */}
                                <div className="flex justify-between items-center p-3">
                                  <span className="text-slate-400 font-bold">设备类型</span>
                                  <span className="text-slate-700 font-medium">{selectedSecurityEvent.deviceType}</span>
                                </div>

                                {/* 事件类型 */}
                                <div className="flex justify-between items-center p-3">
                                  <span className="text-slate-400 font-bold">事件类型</span>
                                  <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${
                                    selectedSecurityEvent.category === "smoke" ? "bg-rose-50 text-rose-600" :
                                    selectedSecurityEvent.category === "camera" ? "bg-amber-50 text-amber-600" :
                                    selectedSecurityEvent.category === "islanding" ? "bg-purple-50 text-purple-600" : "bg-sky-50 text-sky-600"
                                  }`}>
                                    {selectedSecurityEvent.categoryLabel}
                                  </span>
                                </div>

                                {/* 事件触发详细内容 */}
                                <div className="p-3 space-y-1 bg-slate-50/50">
                                  <span className="text-slate-400 font-bold block">触发详细内容</span>
                                  <p className="text-slate-700 bg-white p-2.5 rounded-xl border border-slate-100 leading-normal font-semibold text-[8.5px]">
                                    {selectedSecurityEvent.content}
                                  </p>
                                </div>

                                {/* 发生时间 */}
                                <div className="flex justify-between items-center p-3">
                                  <span className="text-slate-400 font-bold">发生时间</span>
                                  <span className="text-slate-800 font-mono font-medium">{selectedSecurityEvent.time}</span>
                                </div>

                                {/* 恢复正常时间 */}
                                <div className="flex justify-between items-center p-3">
                                  <span className="text-slate-400 font-bold">回复正常时间</span>
                                  <span className={`font-mono font-medium ${
                                    selectedSecurityEvent.recoveryTime === "未恢复" ? "text-rose-500 font-extrabold" : "text-slate-600"
                                  }`}>{selectedSecurityEvent.recoveryTime}</span>
                                </div>

                                {/* 事件处理人 */}
                                <div className="flex justify-between items-center p-3">
                                  <span className="text-slate-400 font-bold">责任处理人</span>
                                  <span className="text-slate-800 font-black">{selectedSecurityEvent.handler}</span>
                                </div>

                                {/* 处理说明 */}
                                <div className="p-3 space-y-1">
                                  <span className="text-slate-400 font-bold block">过程说明 & 诊断复核结论</span>
                                  <p className="text-slate-700 bg-[#e2f6f5]/20 text-slate-800 p-2.5 rounded-xl border border-teal-100/60 leading-normal font-semibold text-[8.5px]">
                                    {selectedSecurityEvent.handlerNotes}
                                  </p>
                                </div>

                                {/* 处理图片/抓拍图 */}
                                <div className="p-3 space-y-2">
                                  <span className="text-slate-400 font-bold block">视频影像抓理抓拍图 (模拟)</span>
                                  {selectedSecurityEvent.image ? (
                                    <div className="relative rounded-xl overflow-hidden border border-slate-100 shadow-3xs max-h-44 flex items-center justify-center bg-slate-50">
                                      <img
                                        src={selectedSecurityEvent.image}
                                        alt="wechat security capture mockup"
                                        referrerPolicy="no-referrer"
                                        className="w-full object-cover h-36"
                                      />
                                      <div className="absolute bottom-2 left-2 right-2 bg-slate-900/70 text-white/95 text-[7px] px-2 py-1 rounded backdrop-blur-xs flex justify-between font-mono">
                                        <span>配电室现场感知相机 #01</span>
                                        <span className="text-[#00aebc]">抓拍合规</span>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="text-slate-350 font-mono py-4 text-center">-- 无现场附件 --</div>
                                  )}
                                </div>

                              </div>
                            </div>

                            {/* Simulation resolve button */}
                            {selectedSecurityEvent.status === "unhandled" && (
                              <button
                                onClick={() => {
                                  selectedSecurityEvent.status = "handled";
                                  selectedSecurityEvent.statusLabel = "已处理";
                                  selectedSecurityEvent.recoveryTime = "2026-05-29 04:48:51";
                                  selectedSecurityEvent.handler = "管理员(chengfei) 远程清除";
                                  selectedSecurityEvent.handlerNotes = "已通过主网关握手控制指令复位，经视频比对与全景摄像复核，目前全站报警标记已解除，自测运行均正常。";
                                  setSelectedSecurityEvent({ ...selectedSecurityEvent });
                                }}
                                className="w-full bg-[#00aebc] hover:bg-[#009ca8] text-white py-2.5 rounded-xl text-[9px] font-black tracking-wider transition-all shadow-3xs active:scale-98 flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <span>🛠️ 立即对该异常执行远程复位/人工消警</span>
                              </button>
                            )}
                          </div>
                        ) : (
                          /* --- 安防事件记录列表页 --- */
                          <div className="space-y-3.5 text-left">
                            {/* 列表头部状态统计概述 */}
                            <div className="bg-white p-3 rounded-2xl border border-slate-100/90 shadow-3xs flex justify-between items-center text-xs">
                              <span className="font-bold text-slate-500">检测到安房保护系统记录</span>
                              <span className="font-mono font-black text-[#00aebc] bg-[#e2f6f5] px-2.2 py-0.5 rounded-full text-[8.5px]">
                                共 {securityEventsList.length} 条记录
                              </span>
                            </div>

                            {/* 列表主体 */}
                            {securityEventsList.length === 0 ? (
                              <div className="bg-white rounded-2xl py-11 px-4 text-center border border-slate-100 shadow-3xs">
                                <span className="text-slate-300 text-3xl">📭</span>
                                <p className="text-[9.5px] text-slate-400 font-bold mt-2">暂无符合当前筛选条件的安防事件记录</p>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                {securityEventsList.map((item) => {
                                  const isHandled = item.status === "handled";
                                  return (
                                    <div
                                      key={item.id}
                                      onClick={() => setSelectedSecurityEvent(item)}
                                      className="bg-white rounded-2xl p-4 shadow-3xs border border-slate-100 hover:border-teal-200/50 hover:shadow-2xs active:bg-slate-50 transition-all text-left space-y-3 cursor-pointer"
                                    >
                                      {/* Card Header: Category & Handling Status Badge */}
                                      <div className="flex justify-between items-start gap-2">
                                        <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                          <span className={`w-2 h-2 rounded-full shrink-0 ${
                                            item.category === "smoke" ? "bg-rose-500" :
                                            item.category === "camera" ? "bg-amber-500" :
                                            item.category === "islanding" ? "bg-purple-500" : "bg-sky-500"
                                          }`} />
                                          <span className="text-[9px] bg-slate-50 text-slate-700 font-black px-1.5 py-0.5 rounded shrink-0 border border-slate-100">
                                            {item.categoryLabel}
                                          </span>
                                          <span className="text-[8px] text-slate-400 font-mono truncate">
                                            ID: {item.id}
                                          </span>
                                        </div>

                                        <span className={`text-[8px] font-black px-2 py-0.5 rounded-full border ${
                                          isHandled
                                            ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                            : "bg-rose-50 text-rose-500 border-rose-100 animate-pulse"
                                        }`}>
                                          {item.statusLabel}
                                        </span>
                                      </div>

                                      {/* Card Body: Info Fields */}
                                      <div className="space-y-1.5 text-[9px] text-[#555555]">
                                        <div className="flex items-start">
                                          <span className="w-16 text-slate-400 font-bold shrink-0">电站名称：</span>
                                          <span className="text-slate-800 font-semibold truncate flex-1">{item.stationName}</span>
                                        </div>
                                        <div className="flex items-start">
                                          <span className="w-16 text-slate-400 font-bold shrink-0">设备类型：</span>
                                          <span className="text-slate-700 font-medium">{item.deviceType}</span>
                                        </div>
                                        <div className="flex items-start">
                                          <span className="w-16 text-slate-400 font-bold shrink-0">设备名称：</span>
                                          <span className="text-slate-700 font-medium font-mono">{item.deviceName}</span>
                                        </div>
                                        <div className="flex items-start">
                                          <span className="w-16 text-slate-400 font-bold shrink-0">事件诊断：</span>
                                          <p className="text-slate-700 font-semibold bg-slate-50 p-2 rounded-lg border border-slate-100/90 mt-0.5 leading-relaxed flex-1 text-[8.5px]">
                                            {item.content}
                                          </p>
                                        </div>
                                      </div>

                                      {/* Time and click enter footer */}
                                      <div className="flex justify-between items-center pt-2.5 border-t border-slate-50 text-[8px] font-mono select-none">
                                        <div className="flex items-center gap-1 text-slate-400 font-sans">
                                          <span>发生时间：</span>
                                          <span className="font-mono font-medium">{item.time}</span>
                                        </div>
                                        <span className="text-[#00aebc] font-black flex items-center gap-0.5 font-sans">
                                          查看详情 ➔
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )
                      )}

                    </div>

                  </div>
                )}

              </div>
            )}

            {/* IF UNDER STATION LIST ROUTE (Tab 2) */}
            {activeTab === "station" && (
              <div className="flex-1 flex flex-col bg-[#f5f6f8] overflow-hidden">
                <div className="bg-white p-3 border-b border-slate-100 flex items-center justify-between shrink-0">
                  <span className="text-xs font-black text-slate-800">全部电站台账</span>
                  <span className="text-[9.5px] bg-[#00aebc]/10 text-[#00aebc] font-black px-1.5 py-0.2 rounded">5座可用电站</span>
                </div>
                
                <div className="flex-grow overflow-y-auto p-3.5 space-y-2.5 text-xs">
                  {stations.map((st) => (
                    <div
                      key={st.id}
                      onClick={() => {
                        setSelectedStation(st);
                        setActiveTab("home");
                        setSubPage("dashboard");
                        alert(`已成功切换当前主操作电站为：\n${st.name}`);
                      }}
                      className={`p-3 bg-white rounded-xl border transition-all cursor-pointer text-left ${
                        selectedStation.id === st.id ? "border-[#00aebc] ring-1 ring-[#00aebc]/50 bg-[#00aebc]/5" : "border-slate-150 hover:bg-slate-50/50"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <h4 className="text-[11px] font-black text-slate-800 leading-tight">{st.name}</h4>
                        <span className={`text-[7.5px] font-black px-1 rounded ${
                          selectedStation.id === st.id ? "bg-[#00aebc] text-white" : "bg-slate-100 text-slate-500"
                        }`}>
                          {selectedStation.id === st.id ? "操作中" : "可切换"}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 mt-2.5 text-[9px] text-slate-500 font-bold">
                        <div>
                          <span>装机量：</span>
                          <span className="text-slate-800 font-semibold">{st.capacity}</span>
                        </div>
                        <div>
                          <span>投运日期：</span>
                          <span className="text-slate-850 font-semibold">{st.installDate}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* IF UNDER USER CENTER ROOT (Tab 3) */}
            {activeTab === "mine" && (
              <div className="flex-1 flex flex-col bg-[#f5f6f8] overflow-hidden text-xs">
                {/* User Info banner */}
                <div className="bg-gradient-to-r from-[#00aebc] to-teal-500 p-5 text-white text-left relative overflow-hidden shrink-0">
                  <div className="flex items-center gap-3 relative z-10">
                    <div className="w-11 h-11 rounded-full border border-white/30 bg-white/20 flex items-center justify-center font-black text-white text-sm">
                      光曜
                    </div>
                    <div>
                      <h4 className="text-xs font-black">光曜科技高级客服代表</h4>
                      <p className="text-[8.5px] text-white/80 block pt-0.5 font-bold font-mono">ccl_oper_04938</p>
                    </div>
                  </div>
                  {/* Decorative bubble circle background */}
                  <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-white/10"></div>
                </div>

                <div className="flex-grow overflow-y-auto p-3.5 space-y-3.5">
                  <div className="bg-white rounded-xl p-3.5 border border-slate-100 shadow-3xs space-y-2.5">
                    <span className="text-[10px] text-slate-400 font-bold block">支持客服热线</span>
                    <p className="font-bold text-slate-700 text-[10.5px]">
                      宁波市配售电指挥中心统一支持热线：<b className="text-cyan-700">0574-88339499</b>
                    </p>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-100 shadow-3xs divide-y divide-slate-100 font-bold text-slate-700">
                    <div className="p-3 flex justify-between items-center bg-slate-50/20">
                      <span>软件当前版本</span>
                      <span className="text-[9.5px] font-mono text-slate-400 font-extrabold">v2.4.9-Stable</span>
                    </div>
                    <div className="p-3 flex justify-between items-center">
                      <span>数字证书签署状态</span>
                      <span className="text-[9.5px] text-emerald-600 font-bold">已绑定加密合规性证书</span>
                    </div>
                    <div className="p-3 flex justify-between items-center text-rose-600">
                      <span>退出此次账户仿真</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* 3. DOCK FOOTER TABS REGION (首页, 电站, 我的) */}
          <nav className="absolute bottom-0 inset-x-0 h-13 bg-white border-t border-slate-150 flex justify-around items-center z-50 select-none">
            {/* Tab 1: 首页 */}
            <button
              onClick={() => {
                setActiveTab("home");
                setSubPage("dashboard");
              }}
              style={{ minHeight: "44px", minWidth: "60px" }}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                activeTab === "home" ? "text-[#00aebc] font-black" : "text-slate-400 font-semibold"
              }`}
            >
              <Home className="w-4.5 h-4.5" />
              <span className="text-[8.5px]">首页</span>
            </button>

            {/* Tab 2: 电站 */}
            <button
              onClick={() => setActiveTab("station")}
              style={{ minHeight: "44px", minWidth: "60px" }}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                activeTab === "station" ? "text-[#00aebc] font-black" : "text-slate-400 font-semibold"
              }`}
            >
              <Power className="w-4.5 h-4.5" />
              <span className="text-[8.5px]">电站</span>
            </button>

            {/* Tab 3: 我的 */}
            <button
              onClick={() => setActiveTab("mine")}
              style={{ minHeight: "44px", minWidth: "60px" }}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                activeTab === "mine" ? "text-[#00aebc] font-black" : "text-slate-400 font-semibold"
              }`}
            >
              <User className="w-4.5 h-4.5" />
              <span className="text-[8.5px]">我的</span>
            </button>
          </nav>

        </div>

      </div>

    </div>
  );
}
