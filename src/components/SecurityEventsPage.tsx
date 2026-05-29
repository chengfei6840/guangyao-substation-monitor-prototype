/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import {
  ShieldAlert,
  Shield,
  Video,
  Flame,
  Zap,
  Network,
  Wifi,
  WifiOff,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  RotateCcw,
  Download,
  Image as ImageIcon,
  Clock,
  User,
  ExternalLink,
  ChevronRight,
  Info,
  Calendar,
  Eye,
  Settings,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  Sparkles,
  CameraOff
} from "lucide-react";

// Definitions
interface SecurityEvent {
  id: number;
  stationName: string;
  deviceType: "烟雾传感器" | "明护摄像头" | "防孤岛保护装置" | "通信数据网关" | "微机保护测控表";
  deviceName: string;
  eventType: "烟雾告警" | "摄像头离线" | "摄像头恢复" | "防孤岛动作" | "网关离线" | "网关恢复" | "设备通讯异常" | "设备恢复";
  eventLevel: "普通提示" | "重要预警" | "特急告警";
  eventContent: string;
  status: "未处理" | "已处理" | "自动恢复";
  eventTime: string;
  recoveryTime?: string;
  // Details for Modal
  handler?: string;
  handleTime?: string;
  handleRemarks?: string;
  actionDetail?: string; // Specific description of antiislanding or smoke
  snapshotMockType?: "cctv_offline" | "cctv_feed" | "smoke" | "islanding" | "comm"; // For beautiful high fidelity canvas mocks successfully replacing picsum
}

const STATION_OPTIONS = [
  "宁波市海曙区鄞江镇东兴村股份经济合作社",
  "港龙仓储有限公司",
  "奉化明营分布式光伏二电站",
  "奉化明营分布式光伏三电站",
  "低压母线联络段电能站"
];

const INITIAL_EVENTS: SecurityEvent[] = [
  {
    id: 1,
    stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
    deviceType: "烟雾传感器",
    deviceName: "配电房开关室 #1 感烟探测器",
    eventType: "烟雾告警",
    eventLevel: "特急告警",
    eventContent: "感烟探头（节点 102）监测到异常烟雾浓度越上限 (1.65%/m)，疑似电气局部闪弧或线材过热积灰产生微烟。",
    status: "未处理",
    eventTime: "2026-05-28 11:34:12",
    actionDetail: "配电房 #1 烟雾探测器触发连续 3 次光敏偏折比率告警。现场联动干粉灭火喷头暂未达到临界动作，已开启强排烟。柜体温控系统报出异常微升温（42.5℃）。",
    snapshotMockType: "smoke"
  },
  {
    id: 2,
    stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
    deviceType: "明护摄像头",
    deviceName: "配电柜侧前向高清监控球机",
    eventType: "摄像头离线",
    eventLevel: "重要预警",
    eventContent: "球机通道 [CH04] 主视频流丢失，RTSP/RTMP 取流连接超时，判定物理设备离线或供电电源瞬时断开。",
    status: "未处理",
    eventTime: "2026-05-28 10:12:05",
    actionDetail: "前向高清摄像头侦测到 Ping 包连续丢失 60 秒，无视频缓存帧注入，上行二层交换机对应端口电口功率恢复正常但链路无响应，疑似网线接头松动或监控主机死锁。",
    snapshotMockType: "cctv_offline"
  },
  {
    id: 3,
    stationName: "港龙仓储有限公司",
    deviceType: "防孤岛保护装置",
    deviceName: "10kV 并网侧分布式防孤岛微机保护仪",
    eventType: "防孤岛动作",
    eventLevel: "特急告警",
    eventContent: "逆变侧判定上级 10kV 电网瞬态失电压，触发防孤岛被动频率/电压偏移联锁。保护器微秒级主合闸动作跳开。",
    status: "已处理",
    eventTime: "2026-05-28 09:15:30",
    recoveryTime: "2026-05-28 09:28:44",
    handler: "张工",
    handleTime: "2026-05-28 09:35:10",
    handleRemarks: "通过远程后台调度确认是外网市电瞬间波动掉载（10kV线路重合闸试验动作）。外网重合复电且网宽频率稳定后，防孤岛装置判断无自主孤岛安全隐患，同意分布式光伏重连。张工经由操作票指导现场核实，手动消音对调电网同期重合到位。",
    actionDetail: "保护动作分析：在 T0 时刻，逆变器二次出口电压降至 60% Un 且维持超过 12 个工频周波；系统自研有源频移判定为非电网独立运行，防孤岛保护逻辑激活，20ms 内极速送出跳闸信号至并网柜 201 负荷隔离开关分励线圈。",
    snapshotMockType: "islanding"
  },
  {
    id: 4,
    stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
    deviceType: "通信数据网关",
    deviceName: "配电网 DLT645 智能通讯数据网关",
    eventType: "网关离线",
    eventLevel: "重要预警",
    eventContent: "配电网监控网关4G/5G双模链路中断，与云服务主服务器维持的 Heartbeat 包丢失，判定本地网关异常离线。",
    status: "自动恢复",
    eventTime: "2026-05-28 08:20:00",
    recoveryTime: "2026-05-28 08:22:15",
    actionDetail: "LTE 通讯模块判定接收信号电平 (RSRP) 瞬间由 -85dBm 骤降至 -118dBm，判定遭受局部电磁阻拦或基站切换阻碍。网关自动启动双卡备用信道路由重新注册，于 2分15秒 后完全拨通恢复。",
    snapshotMockType: "comm"
  },
  {
    id: 5,
    stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
    deviceType: "明护摄像头",
    deviceName: "配电房出入口逆变柜监控枪机",
    eventType: "摄像头恢复",
    eventLevel: "普通提示",
    eventContent: "配电房正门摄像头（CH01）通讯自动修复，视频流解码正常还原，视频编码率保持为 H.265/25FPS 稳定输出。",
    status: "自动恢复",
    eventTime: "2026-05-28 07:45:11",
    recoveryTime: "2026-05-28 07:45:11",
    actionDetail: "前台画面检测到网络带宽从 100Kbps 突升至 4096Kbps。交换机重启后网络重分配，视频分析流无丢包。画面内配电房门口地面干燥，无积水、外部无可见入侵或人员遮挡。",
    snapshotMockType: "cctv_feed"
  },
  {
    id: 6,
    stationName: "奉化明营分布式光伏二电站",
    deviceType: "通信数据网关",
    deviceName: "高压室通信协议转换隔离器",
    eventType: "网关恢复",
    eventLevel: "普通提示",
    eventContent: "隔离关口网关系统重新加载完成，下属 4 块多功能电能表、2 个测温网桥的 DLT645 通信全部自动重连恢复。",
    status: "自动恢复",
    eventTime: "2026-05-27 16:30:12",
    recoveryTime: "2026-05-27 16:32:00",
    actionDetail: "协议转换网关由于看门狗复位在 110 秒内执行了系统级热重载。自检表明数据缓冲区堆叠帧已经出站，主站系统报文恢复心跳正常应答。",
    snapshotMockType: "comm"
  },
  {
    id: 7,
    stationName: "奉化明营分布式光伏三电站",
    deviceType: "微机保护测控表",
    deviceName: "并网开关柜212多回路遥测表",
    eventType: "设备通讯异常",
    eventLevel: "重要预警",
    eventContent: "RS-485 总线通讯中断，MODBUS 报文连续 10 次未响应 (CRC错误比例 100%)，无法召测最新电压电流状态。",
    status: "已处理",
    eventTime: "2026-05-27 14:10:00",
    recoveryTime: "2026-05-27 14:40:00",
    handler: "李工",
    handleTime: "2026-05-27 14:55:00",
    handleRemarks: "李工到现场排查，发现是并网柜 212 测控回路 485 总线终端匹配电阻被旁侧接触器频繁合闸震动脱落。重新端接电阻并对双绞线外屏蔽接地进行固定后，信号质量恢复，再无高频通讯丢帧。",
    actionDetail: "数据帧校验失锁：主控单元对多功能测控表发送 0x03 召测指令时应答乱码，判定为 RS485 差分电压阻抗失谐，由于噪声电压使信号无法满足逻辑阈值判定。",
    snapshotMockType: "comm"
  },
  {
    id: 8,
    stationName: "港龙仓储有限公司",
    deviceType: "烟雾传感器",
    deviceName: "变压器高压侧干式变二级光电探烟仪",
    eventType: "烟雾告警",
    eventLevel: "特急告警",
    eventContent: "探烟仪（节点 203）突发急促报警信号，自感知室灰尘系数正常，触发二次级消防联动预警。",
    status: "已处理",
    eventTime: "2026-05-26 15:10:22",
    recoveryTime: "2026-05-26 15:47:00",
    handler: "王工",
    handleTime: "2026-05-26 16:05:00",
    handleRemarks: "现场联合港龙厂区保安开展快速实体彻查。原因系厂区外围建筑粉尘开钻，重度沙土微粉从排风栅栏倒灌进入高压干变侧，导致光电传感器偏振灵敏触发。现场已加装防微细颗粒过滤网罩，重启动作仪器清零，排烟自鸣解除。",
    actionDetail: "故障剖析: 烟雾自组网在 T = 20s 期间持续上报红外漫反射振幅。后经王工和保安长用精密便携空气颗粒计校测，配电房PM10均值瞬间高达 600 ug/m3。无可见明火和电缆焦糊味，判定非火灾性报警，操作成功闭环归档。",
    snapshotMockType: "smoke"
  },
  {
    id: 9,
    stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
    deviceType: "防孤岛保护装置",
    deviceName: "配电变压器出线防孤岛脱扣机构",
    eventType: "防孤岛动作",
    eventLevel: "特急告警",
    eventContent: "上游架空配电线出现相间短路故障，导致主网微网失压。光伏侧装置感知孤岛态瞬间动作并跳开出口高压合闸。",
    status: "已处理",
    eventTime: "2026-05-26 10:00:15",
    recoveryTime: "2026-05-26 10:25:00",
    handler: "李工",
    handleTime: "2026-05-26 10:45:00",
    handleRemarks: "电网故障被海曙区配属班组排除并重连送电。现场防孤岛装置自动监测到位后，完成自锁释放。由于东兴村光伏自发自用比重高，特意到并网二次回路确认脱扣器弹簧储能完好。在集控中心下发并网恢复许可后，逆变器群成功重连，操作确认完毕。",
    actionDetail: "快速判定：通过 D-Q 矢量分解检测与电压频率偏移扰动（OFP/UFP），逆变器检测断路后自适应判明网端阻抗异常大于10欧姆。由于检测到了过高的非周期残余频率，为保障高压外围运维检修安全，跳闸响应时间实测 18.5 毫秒（大幅优于行业 2.0 秒要求）。",
    snapshotMockType: "islanding"
  },
  {
    id: 10,
    stationName: "港龙仓储有限公司",
    deviceType: "微机保护测控表",
    deviceName: "主变二次测控电能数据网络仪",
    eventType: "设备恢复",
    eventLevel: "普通提示",
    eventContent: "数据表 RS-485 断流状态解除，恢复正常的实时一分钟轮询深度召测。参数包解析合规率 100%。",
    status: "自动恢复",
    eventTime: "2026-05-25 11:24:19",
    recoveryTime: "2026-05-25 11:24:19",
    actionDetail: "由于强电磁干扰消散（外围 100kW 大容量特级感应炉熔炼工作周期完结），抗雷击防浪涌隔离芯片通讯通道自律闭锁自动恢复正常阻抗，召测报文成功对接。",
    snapshotMockType: "comm"
  }
];

export default function SecurityEventsPage() {
  // Filters State
  const [stationQuery, setStationQuery] = useState("");
  const [eventTypeQuery, setEventTypeQuery] = useState("全部");
  const [statusQuery, setStatusQuery] = useState("全部");
  const [startDateStr, setStartDateStr] = useState("2026-05-25");
  const [endDateStr, setEndDateStr] = useState("2026-05-28");

  // Filter commit triggers
  const [appliedFilters, setAppliedFilters] = useState({
    stationName: "",
    eventType: "全部",
    status: "全部",
    startDate: "2026-05-25",
    endDate: "2026-05-28"
  });

  const [events, setEvents] = useState<SecurityEvent[]>(INITIAL_EVENTS);
  const [isQuerying, setIsQuerying] = useState(false);

  // Pagination
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Modal State
  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Search logic
  const handleQuery = () => {
    setIsQuerying(true);
    setTimeout(() => {
      setAppliedFilters({
        stationName: stationQuery,
        eventType: eventTypeQuery,
        status: statusQuery,
        startDate: startDateStr,
        endDate: endDateStr
      });
      setCurrentPage(1);
      setIsQuerying(false);
    }, 350);
  };

  // Reset logic
  const handleReset = () => {
    setStationQuery("");
    setEventTypeQuery("全部");
    setStatusQuery("全部");
    setStartDateStr("2026-05-25");
    setEndDateStr("2026-05-28");
    setAppliedFilters({
      stationName: "",
      eventType: "全部",
      status: "全部",
      startDate: "2026-05-25",
      endDate: "2026-05-28"
    });
    setCurrentPage(1);
  };

  // Export spreadsheet notification
  const handleExport = () => {
    const filename = `配电安防保护历史事件报表_${appliedFilters.startDate}_至_${appliedFilters.endDate}.xlsx`;
    alert(`📥 成功生成配电房安防事件记录高维深度汇总 Excel 报告！\n\n【文件名称】: ${filename}\n【导出行数】: ${filteredEvents.length} 行\n【分析报告模型】: 自动附带烟雾告警趋势、防孤岛跳级脱扣判定状态以及现场相机信号捕获状态。\n\n报表已顺利生成，系统正在下发传输缓存。`);
  };

  // Actually filter mock list
  const filteredEvents = useMemo(() => {
    return events.filter((item) => {
      const fStation = appliedFilters.stationName;
      const fType = appliedFilters.eventType;
      const fStatus = appliedFilters.status;
      const fStart = appliedFilters.startDate;
      const fEnd = appliedFilters.endDate;

      if (fStation && item.stationName !== fStation) return false;
      if (fType !== "全部" && item.eventType !== fType) return false;
      if (fStatus !== "全部" && item.status !== fStatus) return false;

      // Extract day
      const eventDay = item.eventTime.substring(0, 10);
      if (fStart && eventDay < fStart) return false;
      if (fEnd && eventDay > fEnd) return false;

      return true;
    });
  }, [events, appliedFilters]);

  // Statistics calculation depending on the overall simulated real dataset
  const stats = useMemo(() => {
    // Rely on total INITIAL_EVENTS to have authentic global dashboard numbers
    const todayStr = "2026-05-28";
    const todayEvents = INITIAL_EVENTS.filter((e) => e.eventTime.startsWith(todayStr)).length;
    const unhandled = INITIAL_EVENTS.filter((e) => e.status === "未处理").length;
    const smokeCount = INITIAL_EVENTS.filter((e) => e.deviceType === "烟雾传感器").length;
    const cctvAnomalies = INITIAL_EVENTS.filter((e) => e.eventType === "摄像头离线" || e.deviceType === "明护摄像头" && e.status === "未处理").length;
    const islandingCount = INITIAL_EVENTS.filter((e) => e.eventType === "防孤岛动作").length;
    const gatewayOffline = INITIAL_EVENTS.filter((e) => e.eventType === "网关离线").length;

    return {
      todayEvents,
      unhandled,
      smokeCount,
      cctvAnomalies,
      islandingCount,
      gatewayOffline
    };
  }, []);

  // Pagination math
  const totalRecords = filteredEvents.length;
  const totalPages = Math.ceil(totalRecords / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const pageItems = filteredEvents.slice(startIndex, startIndex + pageSize);

  // Trigger Detail modal opening
  const handleOpenDetail = (eventItem: SecurityEvent) => {
    setSelectedEvent(eventItem);
    setIsDetailOpen(true);
  };

  // Rendering fully simulated dynamic digital screenshots inside canvas placeholders for amazing high fidelity aesthetics
  const renderDigitalSnapshot = (type: SecurityEvent["snapshotMockType"], level: string, time: string, name: string) => {
    const isDark = true;
    let title = "配电房监控通道 01";
    let colorHex = "text-emerald-400";
    let bgPulse = "bg-emerald-500/10";
    
    if (type === "cctv_offline") {
      title = "CCTV HD #4 配电柜前向快球";
      colorHex = "text-rose-400";
    } else if (type === "cctv_feed") {
      title = "CCTV HD #1 配电正门球机";
    } else if (type === "smoke") {
      title = "消防温感烟感联动视频 #3";
      colorHex = "text-amber-400";
    } else if (type === "islanding") {
      title = "并网柜跳闸防孤岛微机监控";
      colorHex = "text-indigo-400";
    } else if (type === "comm") {
      title = "关口协议解析器网络状态";
      colorHex = "text-sky-400";
    }

    return (
      <div className="w-full h-44 bg-slate-950 rounded-lg border border-slate-800 relative overflow-hidden flex flex-col justify-between p-3 font-mono">
        {/* Background stylized grid matrix */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#00ff00_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        {/* Top telemetry state bar */}
        <div className="flex justify-between items-center text-[9px] text-slate-400 relative z-10">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-650 bg-red-500 animate-pulse"></span>
            <span className="font-bold tracking-wider">{title}</span>
          </div>
          <span>REC 1080P H265</span>
        </div>

        {/* Center scope visual box */}
        <div className="absolute inset-x-0 top-12 bottom-12 flex flex-col items-center justify-center relative z-10">
          <div className="w-8 h-8 rounded border border-white/10 flex items-center justify-center mb-1">
            {type === "cctv_offline" ? (
              <CameraOff className="w-4 h-4 text-rose-500 animate-pulse" />
            ) : type === "smoke" ? (
              <Flame className="w-4 h-4 text-amber-500 animate-bounce" />
            ) : type === "islanding" ? (
              <Zap className="w-4 h-4 text-indigo-500 animate-pulse" />
            ) : (
              <Video className="w-4 h-4 text-emerald-400" />
            )}
          </div>
          
          {type === "cctv_offline" ? (
            <div className="text-[10px] text-rose-500 font-extrabold flex items-center gap-1">
              <span>● DIAL TIMEOUT - SIGNAL LOST</span>
            </div>
          ) : (
            <div className={`text-[9px] ${colorHex} font-black tracking-widest`}>
              LIVE FEED OK
            </div>
          )}
        </div>

        {/* Bottom telemetry overlay metadata */}
        <div className="flex justify-between items-end text-[9px] text-slate-400 relative z-10 pt-1.5 border-t border-white/5">
          <div className="flex flex-col">
            <span className="text-[8px] text-slate-500">设备节点</span>
            <span className="text-white font-bold max-w-[150px] truncate">{name}</span>
          </div>
          <div className="flex flex-col text-right">
            <span className="text-[8px] text-slate-500">系统时间戳</span>
            <span className="text-white font-mono font-bold text-[10px]">{time}</span>
          </div>
        </div>

        {/* Diagonal high precision corners */}
        <div className="absolute top-1 left-1 w-2 h-2 border-t border-l border-slate-700"></div>
        <div className="absolute top-1 right-1 w-2 h-2 border-t border-r border-slate-700"></div>
        <div className="absolute bottom-1 left-1 w-2 h-2 border-b border-l border-slate-700"></div>
        <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-slate-700"></div>
      </div>
    );
  };

  return (
    <div id="security-events-root" className="space-y-5">
      
      {/* EXCLUSIVITY & BUSINESS DISCIPLINE INFO CORNER */}
      <div className="bg-amber-50/50 border border-amber-200/80 p-3.5 rounded-lg flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 leading-normal space-y-1">
          <p className="font-extrabold flex items-center gap-2 text-slate-900">
            <span>配电房安全防护及保护事件管理规则</span>
            <span className="bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded text-[9px] font-mono font-black">Security Compliance</span>
          </p>
          <p className="font-medium opacity-90">
            页面专用于展示配电室内部传感器上报的烟雾、摄像头丢失取流、微网并网网关在线心跳以及防孤岛装置硬断跳脱扣等重要物理安防警报。
          </p>
          <div className="flex flex-wrap gap-x-4 text-[10px] text-slate-500 font-bold font-mono pt-1">
            <span>• 业务隔离: 本安防系统独立管理，不混淆逆变器本体过压过流故障。</span>
            <span>• 自动检测: 具备一键查询、智能卡片事件分析、最近安防事件时间轴及极度详细的可视化抓图卡，用于严密的安全稽查。</span>
          </div>
        </div>
      </div>

      {/* 2. STATS CARDS AREA */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        
        {/* Stat 1: Today count */}
        <div className="bg-white rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between shadow-3xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-400 font-black">今日安防事件数</span>
            <span className="bg-blue-50 text-blue-600 text-[8px] font-bold px-1 rounded">24小时</span>
          </div>
          <div className="mt-2.5">
            <span className="text-lg font-mono font-black text-slate-800">{stats.todayEvents}</span>
            <span className="text-[10px] font-sans text-slate-400 font-extrabold ml-1">起</span>
          </div>
          <p className="text-[8px] text-slate-400 font-mono mt-2 pt-1 border-t border-slate-100">
            主要来源: 烟雾/摄像头
          </p>
        </div>

        {/* Stat 2: Unhandled */}
        <div className="bg-white rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between shadow-3xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-400 font-black">未处理事件数</span>
            <span className="bg-rose-50 text-rose-600 text-[8px] font-bold px-1 rounded animate-pulse">即时跟进</span>
          </div>
          <div className="mt-2.5">
            <span className="text-lg font-mono font-black text-rose-600">{stats.unhandled}</span>
            <span className="text-[10px] font-sans text-slate-400 font-extrabold ml-1">条</span>
          </div>
          <p className="text-[8px] text-slate-400 font-mono mt-2 pt-1 border-t border-slate-100">
            其中急诊派单处理中: 1 起
          </p>
        </div>

        {/* Stat 3: Smoke Alarms */}
        <div className="bg-white rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between shadow-3xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-400 font-black">烟雾传感器告警</span>
            <span className="bg-amber-50 text-amber-600 text-[8px] font-bold px-1 rounded">高灵敏度</span>
          </div>
          <div className="mt-2.5 flex items-baseline">
            <span className="text-lg font-mono font-black text-amber-600">{stats.smokeCount}</span>
            <span className="text-[10px] font-sans text-slate-400 font-extrabold ml-1">次累测</span>
          </div>
          <p className="text-[8px] text-slate-400 font-mono mt-2 pt-1 border-t border-slate-100">
            无源干粉网格检测正常
          </p>
        </div>

        {/* Stat 4: Camera anomalies */}
        <div className="bg-white rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between shadow-3xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-400 font-black">摄像头通道异常</span>
            <span className="bg-purple-50 text-purple-600 text-[8px] font-bold px-1 rounded">信号监控</span>
          </div>
          <div className="mt-2.5">
            <span className="text-lg font-mono font-black text-purple-600">{stats.cctvAnomalies}</span>
            <span className="text-[10px] font-sans text-slate-400 font-extrabold ml-1 font-mono">CH</span>
          </div>
          <p className="text-[8px] text-slate-400 font-mono mt-2 pt-1 border-t border-slate-100">
            已备存网络重启心跳日志
          </p>
        </div>

        {/* Stat 5: Anti-Islanding */}
        <div className="bg-white rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between shadow-3xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-400 font-black">防孤岛保护动次</span>
            <span className="bg-indigo-50 text-indigo-700 text-[8px] font-bold px-1 rounded">脱扣重合</span>
          </div>
          <div className="mt-2.5">
            <span className="text-lg font-mono font-black text-slate-800">{stats.islandingCount}</span>
            <span className="text-[10px] font-sans text-slate-400 font-extrabold ml-1">次保护</span>
          </div>
          <p className="text-[8px] text-slate-400 font-mono mt-2 pt-1 border-t border-slate-100">
            安全重合率 100% 同期判定
          </p>
        </div>

        {/* Stat 6: Gateway offline count */}
        <div className="bg-white rounded-lg border border-slate-200 p-3.5 flex flex-col justify-between shadow-3xs relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-400 font-black">网关中断离线数</span>
            <span className="bg-emerald-50 text-emerald-700 text-[8px] font-bold px-1 rounded">信号中断</span>
          </div>
          <div className="mt-2.5">
            <span className="text-lg font-mono font-black text-slate-800">{stats.gatewayOffline}</span>
            <span className="text-[10px] font-sans text-slate-400 font-extrabold ml-1">次</span>
          </div>
          <p className="text-[8px] text-slate-400 font-mono mt-2 pt-1 border-t border-slate-100">
            平均网关重连耗时 &lt; 3分钟
          </p>
        </div>

      </div>

      {/* 3. FILTER SEARCH PANEL */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-3xs">
        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700">
          
          {/* Station Selector */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-500 shrink-0">电站名称:</span>
            <select
              value={stationQuery}
              onChange={(e) => setStationQuery(e.target.value)}
              className="px-3 py-1.5 h-8 w-56 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] font-semibold text-slate-800"
            >
              <option value="">电站选择 (全部)</option>
              {STATION_OPTIONS.map((st, idx) => (
                <option key={idx} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* Event Type selector */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-500 shrink-0">事件类型:</span>
            <select
              value={eventTypeQuery}
              onChange={(e) => setEventTypeQuery(e.target.value)}
              className="px-3 py-1.5 h-8 w-36 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] font-semibold text-slate-800"
            >
              <option value="全部">全部事件类型</option>
              <option value="烟雾告警">烟雾告警</option>
              <option value="摄像头离线">摄像头离线</option>
              <option value="摄像头恢复">摄像头恢复</option>
              <option value="防孤岛动作">防孤岛动作</option>
              <option value="网关离线">网关离线</option>
              <option value="网关恢复">网关恢复</option>
              <option value="设备通讯异常">设备通讯异常</option>
              <option value="设备恢复">设备恢复</option>
            </select>
          </div>

          {/* Status selector */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-500 shrink-0">状态:</span>
            <select
              value={statusQuery}
              onChange={(e) => setStatusQuery(e.target.value)}
              className="px-3 py-1.5 h-8 w-32 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] font-semibold text-slate-800"
            >
              <option value="全部">全部状态</option>
              <option value="未处理">未处理</option>
              <option value="已处理">已处理</option>
              <option value="自动恢复">自动恢复</option>
            </select>
          </div>

          {/* Time range datepickers */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-500 shrink-0">事件时间:</span>
            <div className="flex items-center bg-white border border-slate-300 rounded px-2.5 py-1 h-8 text-slate-700">
              <Calendar className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
              <input
                type="date"
                value={startDateStr}
                onChange={(e) => setStartDateStr(e.target.value)}
                className="bg-transparent focus:outline-none w-28 text-[11px] font-mono leading-none border-none py-0 px-0 focus:ring-0"
              />
              <span className="text-slate-400 px-2 font-black">至</span>
              <input
                type="date"
                value={endDateStr}
                onChange={(e) => setEndDateStr(e.target.value)}
                className="bg-transparent focus:outline-none w-28 text-[11px] font-mono leading-none border-none py-0 px-0 focus:ring-0"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={handleQuery}
              disabled={isQuerying}
              className="px-4.5 h-8 bg-[#1460e6] hover:bg-[#0c4fc4] text-white font-black rounded flex items-center gap-1.5 transition-all shadow-sm"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{isQuerying ? "查询中" : "查询"}</span>
            </button>

            <button
              onClick={handleReset}
              className="px-4 h-8 bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 font-bold rounded flex items-center gap-1.5 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重置</span>
            </button>

            <button
              onClick={handleExport}
              className="px-3.5 h-8 bg-[#10b981] hover:bg-[#059669] text-white font-black rounded flex items-center gap-1.5 hover:shadow-xs transition-colors"
              title="导出安防合规报表"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出</span>
            </button>
          </div>

        </div>
      </div>

      {/* 4. EVENT DETAILS MAIN GRID TABLE LIST */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-3xs overflow-hidden">
        
        {/* Table Title area */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-3.5 bg-[#1460e6] rounded-sm"></div>
            <span className="text-xs font-black text-slate-800 flex items-center gap-1">
              <span>配电房安防事件、网络波动与保护脱扣日志流水</span>
              <span className="text-[9px] bg-[#1460e6]/10 text-[#1460e6] px-1 rounded-sm uppercase tracking-wider font-bold">Standard Log</span>
            </span>
          </div>
          <span className="text-[11px] text-slate-400 font-bold font-mono bg-white border border-slate-150 px-2 py-0.5 rounded">
            过滤条数: {totalRecords} / 总存底: {INITIAL_EVENTS.length}
          </span>
        </div>

        {/* Real responsive list table */}
        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 font-black border-b border-slate-150 text-[10px] uppercase">
                <th className="p-3 pl-4 w-12 text-center">序号</th>
                <th className="p-3 w-48">电站名称</th>
                <th className="p-3 w-40">设备类型 &amp; 名称</th>
                <th className="p-3 w-28 text-center">事件类型</th>
                <th className="p-3 w-24 text-center">级别</th>
                <th className="p-3">事件具体描述</th>
                <th className="p-3 w-24 text-center">当前状态</th>
                <th className="p-3 w-32 text-center">发生时间</th>
                <th className="p-3 w-32 text-center">恢复时间</th>
                <th className="p-3 text-right pr-5 w-24">联动追溯</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-12 text-center text-slate-400 font-bold bg-slate-50/20">
                    <ShieldAlert className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                    没有在当前时间过滤区间或设备选型内检索到合规的安防/保护跳合指令事件日志
                  </td>
                </tr>
              ) : (
                pageItems.map((item, idx) => {
                  
                  // Status badge matching user custom color instructions:
                  // "已处理显示绿色标签，未处理显示红色标签，自动恢复显示灰蓝色标签"
                  let statusTag = null;
                  if (item.status === "已处理") {
                    statusTag = (
                      <span className="inline-flex items-center justify-center px-2 py-0.5 text-[9px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded font-black">
                        已处理
                      </span>
                    );
                  } else if (item.status === "未处理") {
                    statusTag = (
                      <span className="inline-flex items-center justify-center px-2 py-0.5 text-[9px] text-rose-700 bg-rose-50 border border-rose-220 border-rose-200 rounded font-black animate-pulse">
                        未处理
                      </span>
                    );
                  } else {
                    // "自动恢复" - grey-blue label
                    statusTag = (
                      <span className="inline-flex items-center justify-center px-2 py-0.5 text-[9px] text-slate-700 bg-slate-100 border border-slate-300 rounded font-black">
                        自动恢复
                      </span>
                    );
                  }

                  // Level styling
                  let levelTag = (
                    <span className="px-1.5 py-0.5 text-[8px] font-bold rounded bg-slate-100 text-slate-500">
                      普通提示
                    </span>
                  );
                  if (item.eventLevel === "特急告警") {
                    levelTag = (
                      <span className="px-1.5 py-0.5 text-[8px] font-black rounded bg-red-650 bg-red-100 text-red-700 border border-red-200">
                        特急告警
                      </span>
                    );
                  } else if (item.eventLevel === "重要预警") {
                    levelTag = (
                      <span className="px-1.5 py-0.5 text-[8px] font-black rounded bg-amber-100 text-amber-700 border border-amber-200">
                        重要预警
                      </span>
                    );
                  }

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="p-3 pl-4 text-center text-slate-400 font-mono font-bold">
                        {startIndex + idx + 1}
                      </td>
                      <td className="p-3 font-semibold text-slate-800 leading-normal">
                        {item.stationName}
                      </td>
                      <td className="p-3">
                        <div className="text-slate-800 font-bold block truncate max-w-[150px]" title={item.deviceName}>
                          {item.deviceName}
                        </div>
                        <span className="text-[9px] text-slate-400 block font-semibold">
                          ({item.deviceType})
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-black rounded">
                          {item.eventType}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        {levelTag}
                      </td>
                      <td className="p-3 text-slate-600 font-semibold leading-relaxed max-w-xs md:max-w-md truncate" title={item.eventContent}>
                        {item.eventContent}
                      </td>
                      <td className="p-3 text-center">
                        {statusTag}
                      </td>
                      <td className="p-3 text-center text-slate-500 font-mono text-[10px]">
                        {item.eventTime}
                      </td>
                      <td className="p-3 text-center text-slate-500 font-mono text-[10px]">
                        {item.recoveryTime || <span className="text-slate-300">—</span>}
                      </td>
                      <td className="p-3 text-right pr-5">
                        <button
                          onClick={() => handleOpenDetail(item)}
                          className="px-2.5 py-1 bg-white border border-slate-300 hover:border-[#1460e6] text-[#1460e6] hover:bg-blue-50/30 text-[10px] font-black rounded transition-all flex items-center gap-1 justify-end ml-auto"
                        >
                          <Eye className="w-3 h-3" />
                          <span>查看详情</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Customized Bottom Pagination exactly reflecting standard professional look */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between text-xs text-slate-500 select-none">
          
          <div className="flex items-center gap-2">
            <span>共 {totalRecords} 个筛选条目</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2 py-1 bg-white border border-slate-200 rounded text-[11px] focus:outline-none"
            >
              <option value={5}>5条/页</option>
              <option value={10}>10条/页</option>
              <option value={20}>20条/页</option>
            </select>
          </div>

          <div className="flex items-center gap-1 font-mono">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(1)}
              className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white"
            >
              <ChevronsLeft className="w-3 h-3" />
            </button>
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white animate-fade-in"
            >
              <span className="text-[10px] font-bold">上页</span>
            </button>

            {Array.from({ length: totalPages }).map((_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`w-7 h-7 rounded text-xs font-bold font-mono transition-colors ${
                    currentPage === p
                      ? "bg-[#1460e6] text-white"
                      : "bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
            >
              <span className="text-[10px] font-bold">下页</span>
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(totalPages)}
              className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronsRight className="w-3 h-3" />
            </button>
          </div>

        </div>

      </div>

      {/* 5. ADDED ENHANCED SECTION: 最近安防事件时间轴 (REAL CHRONOLOGICAL TRACKER) */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-3xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-150 mb-4">
          <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-600" />
            <span>最近安防事件时间轴 (按分钟序列动态还原现场)</span>
          </h4>
          <span className="text-[10px] font-mono text-slate-400 font-extrabold flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500 animate-spin" />
            <span>实时自律重排中</span>
          </span>
        </div>

        {/* Flowing horizontal/vertical hybrid timeline representation */}
        <div className="relative pl-6 border-l-2 border-slate-100 py-2 space-y-5">
          {INITIAL_EVENTS.slice(0, 4).map((item, index) => {
            let markerBg = "bg-blue-500";
            if (item.eventType.includes("烟雾")) markerBg = "bg-red-500";
            else if (item.eventType.includes("防孤岛")) markerBg = "bg-amber-500";
            else if (item.eventType.includes("通信") || item.eventType.includes("网关")) markerBg = "bg-slate-600";
            
            return (
              <div key={item.id} className="relative group">
                
                {/* Visual Circle Anchor Node */}
                <div className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-white ${markerBg} shadow-sm group-hover:scale-125 transition-transform flex items-center justify-center`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-2 text-xs font-semibold leading-relaxed">
                  
                  {/* Event Time header */}
                  <div className="md:col-span-2">
                    <span className="text-[11px] font-mono font-black text-slate-700 block">
                      {item.eventTime.substring(11)}
                    </span>
                    <span className="text-[9px] font-mono text-slate-400 block font-bold">
                      {item.eventTime.substring(0, 10)}
                    </span>
                  </div>

                  {/* Message body details */}
                  <div className="md:col-span-7 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-slate-800">
                        {item.deviceName}
                      </span>
                      <span className="text-[9px] bg-slate-100 text-slate-500 font-mono font-bold px-1 rounded">
                        {item.stationName.substring(0, 12)}...
                      </span>
                    </div>
                    <p className="text-slate-600 font-medium text-[11px]">
                      {item.eventContent}
                    </p>
                  </div>

                  {/* Level status & quick button */}
                  <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-3 pt-1 md:pt-0">
                    <div className="text-right">
                      <span className="px-1.5 py-0.5 bg-slate-100 text-[9px] text-slate-600 font-bold rounded">
                        {item.eventType}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400 block pt-0.5 font-bold">
                        等级: <span className="font-bold underline text-slate-500">{item.eventLevel}</span>
                      </span>
                    </div>
                    
                    <button
                      onClick={() => handleOpenDetail(item)}
                      className="p-1 hover:bg-slate-100 rounded text-[#1460e6] transition-colors"
                      title="快速弹出跟踪"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                </div>

              </div>
            );
          })}
        </div>

      </div>

      {/* 6. HIGH FIDELITY POPUP MODAL FOR SECURITY EVENT DETAIL */}
      {isDetailOpen && selectedEvent && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4 animate-fade-in">
          
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col">
            
            {/* Modal Header */}
            <div className="px-5 h-13 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-amber-400" />
                <div>
                  <span className="text-xs font-black block text-slate-100">
                    配电智能安防保护追溯控制台
                  </span>
                  <span className="text-[9px] text-slate-400 block font-mono">
                    EVENT ID: #{selectedEvent.id} • DDL SYSTEM RECORD
                  </span>
                </div>
              </div>
              
              <button
                onClick={() => setIsDetailOpen(false)}
                className="p-1 px-2.5 bg-white/10 hover:bg-white/20 rounded font-black text-xs text-white/95 transition-all cursor-pointer"
                title="关闭"
              >
                关闭 ESC
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 text-xs text-slate-700 max-h-[75vh] overflow-y-auto">
              
              {/* Event detail top banner level indicator */}
              <div className="grid grid-cols-3 gap-3 p-3 bg-slate-55 bg-slate-50 rounded-lg border border-slate-200/60 font-semibold">
                <div>
                  <span className="text-slate-450 text-slate-400 block font-bold text-[9px] uppercase">当前事件状态</span>
                  <div className="pt-0.5">
                    {selectedEvent.status === "未处理" ? (
                      <span className="text-rose-600 font-black animate-pulse">● 未处理 (需紧急闭环)</span>
                    ) : selectedEvent.status === "已处理" ? (
                      <span className="text-emerald-700 font-extrabold">● 本地重连/已处理闭环</span>
                    ) : (
                      <span className="text-slate-500 font-bold">● 自律协议自动恢复</span>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold text-[9px] uppercase">警情严重性等级</span>
                  <span className="font-black text-rose-700 pt-0.5 block">{selectedEvent.eventLevel}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold text-[9px] uppercase">抄读时间戳</span>
                  <span className="font-mono font-extrabold text-slate-800 pt-0.5 block">{selectedEvent.eventTime}</span>
                </div>
              </div>

              {/* Grid block info */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                
                <div className="flex flex-col gap-1">
                  <span className="text-slate-400 font-bold">关联配电电站:</span>
                  <span className="font-extrabold text-slate-800 leading-normal">
                    {selectedEvent.stationName}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-slate-400 font-bold">监测设备类型 &amp; 标定名称:</span>
                  <span className="font-extrabold text-slate-800">
                    {selectedEvent.deviceName} <span className="text-[10px] text-slate-500 font-normal">({selectedEvent.deviceType})</span>
                  </span>
                </div>

                <div className="col-span-2 flex flex-col gap-1">
                  <span className="text-slate-400 font-bold">事件警情提要内容:</span>
                  <p className="p-3 bg-red-50/20 text-slate-800 font-medium leading-relaxed border border-red-100 rounded-md">
                    {selectedEvent.eventContent}
                  </p>
                </div>

              </div>

              {/* DYNAMIC SNAPSHOT / CAM PREVIEW PREVIEW CARD */}
              <div className="space-y-2">
                <span className="text-slate-400 font-bold flex items-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5 text-slate-600" />
                  <span>多功能安防现场监测抓帧 / 物理信号捕获模拟:</span>
                </span>
                
                {renderDigitalSnapshot(
                  selectedEvent.snapshotMockType || "cctv_feed",
                  selectedEvent.eventLevel,
                  selectedEvent.eventTime,
                  selectedEvent.deviceName
                )}
                
                <p className="text-[8px] text-slate-400 font-mono text-right italic font-semibold">
                  网关物理防区: [PR-02] • 光伏微电网监控联动记录系统自动抓拍帧
                </p>
              </div>

              {/* ACTION DESCRIPTION DETAIL WITH BREADTH */}
              {selectedEvent.actionDetail && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <span className="text-slate-400 font-bold block">装置深层逻辑 / 保护微秒级动作波形还原:</span>
                  <div className="p-3 bg-slate-50 text-slate-700 leading-relaxed rounded-lg border border-slate-150 font-medium">
                    {selectedEvent.actionDetail}
                  </div>
                </div>
              )}

              {/* EVENT CLOSED-LOOP DETAILS (烟雾/防孤岛处理记录) */}
              <div className="space-y-4 pt-3 border-t border-slate-150">
                
                <div className="flex items-center gap-2">
                  <div className="w-1 px-1 py-0.2 bg-[#10b981] rounded-sm"></div>
                  <span className="font-extrabold text-slate-800 text-xs">
                    安全技术合规闭环归档报告
                  </span>
                </div>

                {selectedEvent.status === "已处理" ? (
                  <div className="space-y-3 bg-emerald-50/20 p-3.5 rounded-lg border border-emerald-100">
                    <div className="grid grid-cols-2 gap-4 text-[11px]">
                      <div>
                        <span className="text-slate-400 font-bold block">技术现场处理人:</span>
                        <div className="flex items-center gap-1 text-emerald-800 font-extrabold pt-0.5">
                          <User className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{selectedEvent.handler}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">处理闭环时间戳:</span>
                        <div className="flex items-center gap-1 text-slate-750 font-mono font-bold pt-0.5">
                          <Clock className="w-3.5 h-3.5 text-slate-450" />
                          <span>{selectedEvent.handleTime}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold block pb-1">操作及技术分析复核备注:</span>
                      <p className="text-slate-755 leading-relaxed font-semibold text-[11px] text-slate-700 p-2 bg-white rounded border border-emerald-100">
                        {selectedEvent.handleRemarks}
                      </p>
                    </div>
                  </div>
                ) : selectedEvent.status === "自动恢复" ? (
                  <div className="p-3.5 bg-slate-50 border border-slate-200 text-slate-600 leading-relaxed rounded-lg font-medium">
                    <p className="font-extrabold text-slate-800 pb-1">
                      💡 自动解除和归档记录说明:
                    </p>
                    因该事件属于通信网络抖动或传感器电磁波纹扰动，网络看门狗及重组网协议已于短周期内自动校验成功，丢帧计数归零，系统对事件进行了自愈闭环。本次事件状态直接变更为"自动恢复"。
                  </div>
                ) : (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-lg space-y-1.5 animate-pulse">
                    <p className="font-extrabold flex items-center gap-1">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      <span>未闭环警告! 技术班组需立即处理</span>
                    </p>
                    <p className="text-[10px] opacity-85 font-semibold">
                      请立刻联络该区域值班运维工程师（李工 / 王工）前往配电房实地考察，确认是否有物理入侵或气态泄漏，并于中控控制台补充现场操作证明以进行安全归档。
                    </p>
                  </div>
                )}

              </div>

            </div>

            {/* Modal Footer Controls */}
            <div className="px-5 py-3 h-12 bg-slate-50 border-t border-slate-200 flex justify-end gap-2 items-center">
              <button
                onClick={() => setIsDetailOpen(false)}
                className="px-5 py-1.5 bg-[#1460e6] hover:bg-[#0c4fc4] text-white text-xs font-black rounded-md transition-colors cursor-pointer text-center"
              >
                确认并返回列表
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
