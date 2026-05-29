/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Search,
  RotateCcw,
  X,
  CheckCircle,
  AlertOctagon,
  Calendar,
  Eye,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileImage
} from "lucide-react";

interface AlarmDataEntry {
  id: number;
  stationName: string;
  monitorPoint: string;
  alarmContent: string;
  alarmValue: string;
  status: "已处理" | "未处理";
  alarmTime: string;
  // Handling Details
  handleTime?: string;
  handler?: string;
  handleSolution?: string;
  hasPhoto?: boolean;
}

const STATION_OPTIONS = [
  "宁波市海曙区鄞江镇东兴村股份经济合作社",
  "港龙仓储有限公司",
  "宁波奉化明营金属贸易有限公司",
  "宁波铁民机械有限公司",
  "宁波市恒辉盛业过滤科技有限公司",
  "慈溪市龙宇电子配件有限公司"
];

const MONITOR_POINTS = [
  "电流不平衡率",
  "电压不平衡率",
  "并网柜温度",
  "有线PT100温度",
  "无源无线温度",
  "功率因数",
  "发电表通讯异常",
  "上网表通讯异常",
  "红外抄表失败",
  "电能质量异常",
  "防孤岛保护动作",
  "烟雾告警",
  "摄像头离线",
  "网关离线"
];

export default function AlarmDataPage() {
  // Prepopulated mock data exactly following the user's second screenshot flow
  const [alarmRecords, setAlarmRecords] = useState<AlarmDataEntry[]>([
    {
      id: 1,
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      monitorPoint: "电流不平衡率",
      alarmContent: "测试",
      alarmValue: "130.43",
      status: "已处理",
      alarmTime: "2026-05-28 04:47:21",
      handleTime: "2026-05-28 05:10:15",
      handler: "李工",
      handleSolution: "系统上报自动解除。检测电网阻抗恢复至国标容许区间，单相重合闸无跳变，智能阻抗保护装置解除自锁。",
      hasPhoto: true
    },
    {
      id: 2,
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      monitorPoint: "电流不平衡率",
      alarmContent: "测试",
      alarmValue: "166.43",
      status: "已处理",
      alarmTime: "2026-05-28 03:32:20",
      handleTime: "2026-05-28 04:00:00",
      handler: "张工",
      handleSolution: "现场巡检：确认电站三相负荷不平衡。调整了单相逆变器输出功率配比，手动消除平衡。电流不平衡率已降至5%以下。",
      hasPhoto: false
    },
    {
      id: 3,
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      monitorPoint: "电流不平衡率",
      alarmContent: "测试",
      alarmValue: "130.36",
      status: "已处理",
      alarmTime: "2026-05-28 03:02:20",
      handleTime: "2026-05-28 03:25:12",
      handler: "系统管理员",
      handleSolution: "系统自动解算复位。由于瞬间负载冲击导致的不平衡极速消除，无需现场特殊处置。",
      hasPhoto: false
    },
    {
      id: 4,
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      monitorPoint: "电流不平衡率",
      alarmContent: "测试",
      alarmValue: "104.23",
      status: "已处理",
      alarmTime: "2026-05-28 01:47:20",
      handleTime: "2026-05-28 02:05:00",
      handler: "王工",
      handleSolution: "系统上报解除 - 操作台指令注入消音，系统巡检发现负荷自律调整成功。",
      hasPhoto: false
    },
    {
      id: 5,
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      monitorPoint: "电流不平衡率",
      alarmContent: "测试",
      alarmValue: "118.40",
      status: "已处理",
      alarmTime: "2026-05-27 03:47:20",
      handleTime: "2026-05-27 04:02:21",
      handler: "--",
      handleSolution: "系统上报解除",
      hasPhoto: false
    },
    {
      id: 6,
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      monitorPoint: "电流不平衡率",
      alarmContent: "测试",
      alarmValue: "121.24",
      status: "已处理",
      alarmTime: "2026-05-27 03:02:20",
      handleTime: "2026-05-27 03:30:15",
      handler: "李工",
      handleSolution: "手动电容阻抗补偿。配电室电容器自动投切策略纠偏重置，调谐完毕后设备运行参数在阈值内。",
      hasPhoto: true
    },
    {
      id: 7,
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      monitorPoint: "电流不平衡率",
      alarmContent: "测试",
      alarmValue: "87.02",
      status: "已处理",
      alarmTime: "2026-05-27 01:47:21",
      handleTime: "2026-05-27 02:00:10",
      handler: "系统自检",
      handleSolution: "电压过阻抗波动报警触发，重试回扫后告警自行退场消失。",
      hasPhoto: false
    },
    {
      id: 8,
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      monitorPoint: "电流不平衡率",
      alarmContent: "测试",
      alarmValue: "81.70",
      status: "已处理",
      alarmTime: "2026-05-27 00:47:20",
      handleTime: "2026-05-27 01:10:00",
      handler: "张工",
      handleSolution: "遥测高频脉冲干扰导致的误触发。重新加固二次回路测控线缆屏蔽端子，消除了电瞬态共模干扰信号。",
      hasPhoto: false
    },
    {
      id: 9,
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      monitorPoint: "电流不平衡率",
      alarmContent: "测试",
      alarmValue: "102.21",
      status: "已处理",
      alarmTime: "2026-05-26 05:02:20",
      handleTime: "2026-05-26 05:40:00",
      handler: "李工",
      handleSolution: "变压器三相对称接线局部重联调整。出线母排接触点二次紧固，红外测温表明无局放温升现象。",
      hasPhoto: false
    },
    {
      id: 10,
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      monitorPoint: "电流不平衡率",
      alarmContent: "测试",
      alarmValue: "116.63",
      status: "已处理",
      alarmTime: "2026-05-26 04:02:21",
      handleTime: "2026-05-26 04:15:30",
      handler: "智能巡检大脑",
      handleSolution: "自适应分流抑制策略触发。自动合闸调整完成，暂列观察性已处理项。",
      hasPhoto: false
    },
    // Adding unhandled / active real alarms for superb interactivity and demonstration
    {
      id: 11,
      stationName: "港龙仓储有限公司",
      monitorPoint: "并网柜温度",
      alarmContent: "特高温度异常 (超出安全设定阈值 80.0°C)",
      alarmValue: "84.50",
      status: "未处理",
      alarmTime: "2026-05-28T11:05:00",
      handleTime: undefined,
      handler: undefined,
      handleSolution: undefined,
      hasPhoto: false
    },
    {
      id: 12,
      stationName: "宁波奉化明营金属贸易有限公司",
      monitorPoint: "网关离线",
      alarmContent: "通讯中断，设备离线超过预设5分钟",
      alarmValue: "0",
      status: "未处理",
      alarmTime: "2026-05-28T10:45:12",
      handleTime: undefined,
      handler: undefined,
      handleSolution: undefined,
      hasPhoto: false
    }
  ]);

  // Sidebar or UI filters State
  const [stationQuery, setStationQuery] = useState("");
  const [statusQuery, setStatusQuery] = useState<"全部" | "已处理" | "未处理">("全部");
  const [startDateStr, setStartDateStr] = useState("2026-05-25");
  const [endDateStr, setEndDateStr] = useState("2026-05-28");

  // Actually applied filters to separate typing/clicking from rendering delay
  const [appliedFilters, setAppliedFilters] = useState({
    stationName: "",
    status: "全部",
    startDate: "2026-05-25",
    endDate: "2026-05-28"
  });

  // Modal Detail State
  const [selectedEntry, setSelectedEntry] = useState<AlarmDataEntry | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Pagination Simulator
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Search logic
  const handleQuerySearch = () => {
    setAppliedFilters({
      stationName: stationQuery,
      status: statusQuery,
      startDate: startDateStr,
      endDate: endDateStr
    });
    setCurrentPage(1);
  };

  // Reset filters
  const handleResetFilters = () => {
    setStationQuery("");
    setStatusQuery("全部");
    setStartDateStr("2026-05-25");
    setEndDateStr("2026-05-28");
    setAppliedFilters({
      stationName: "",
      status: "全部",
      startDate: "2026-05-25",
      endDate: "2026-05-28"
    });
    setCurrentPage(1);
  };

  // Match and Filter logical blocks
  const filteredRecords = alarmRecords.filter(item => {
    const sName = appliedFilters.stationName;
    const statVal = appliedFilters.status;
    const sDate = appliedFilters.startDate;
    const eDate = appliedFilters.endDate;

    // Station check
    if (sName && item.stationName !== sName) {
      return false;
    }
    // Status check
    if (statVal !== "全部" && item.status !== statVal) {
      return false;
    }
    // Date boundaries check
    if (sDate) {
      const recDay = item.alarmTime.substring(0, 10);
      if (recDay < sDate) return false;
    }
    if (eDate) {
      const recDay = item.alarmTime.substring(0, 10);
      if (recDay > eDate) return false;
    }

    return true;
  });

  // Page index calculation
  const totalRecords = filteredRecords.length;
  const totalPages = Math.ceil(totalRecords / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const pageItems = filteredRecords.slice(startIndex, startIndex + pageSize);

  // View detail popup
  const handleOpenDetail = (entry: AlarmDataEntry) => {
    setSelectedEntry(entry);
    setIsDetailOpen(true);
  };

  return (
    <div id="alarm-data-container" className="space-y-6">

      {/* 1. FILTERS AREA SECTION */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-3xs">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          
          {/* Station Selector */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-600 shrink-0">电站名称:</span>
            <select
              value={stationQuery}
              onChange={(e) => setStationQuery(e.target.value)}
              className="px-3 py-1.5 h-8 w-60 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] font-medium text-slate-800"
            >
              <option value="">电站选择</option>
              {STATION_OPTIONS.map((st, idx) => (
                <option key={idx} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* Status Selection Buttons */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-600 shrink-0">状态:</span>
            <select
              value={statusQuery}
              onChange={(e) => setStatusQuery(e.target.value as any)}
              className="px-3 py-1.5 h-8 w-36 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] font-medium text-slate-800"
            >
              <option value="全部">请选择状态</option>
              <option value="已处理">已处理</option>
              <option value="未处理">未处理</option>
            </select>
          </div>

          {/* Alarm Duration Dates Selector inputs */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-600 shrink-0">告警时间:</span>
            <div className="flex items-center bg-white border border-slate-300 rounded shadow-3xs px-2 py-1 h-8 text-slate-700">
              <Calendar className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
              <input
                type="date"
                value={startDateStr}
                onChange={(e) => setStartDateStr(e.target.value)}
                className="bg-transparent focus:outline-none w-28 text-[11px] font-mono leading-none border-none py-0 px-0"
              />
              <span className="text-slate-400 px-2 font-black">至</span>
              <input
                type="date"
                value={endDateStr}
                onChange={(e) => setEndDateStr(e.target.value)}
                className="bg-transparent focus:outline-none w-28 text-[11px] font-mono leading-none border-none py-0 px-0"
              />
            </div>
          </div>

          {/* Submit Action Block Buttons */}
          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={handleQuerySearch}
              className="px-4.5 h-8 bg-[#1460e6] hover:bg-[#0c4fc4] text-white font-black rounded flex items-center gap-1 transition-all shadow-sm"
            >
              <Search className="w-3.5 h-3.5" />
              <span>查询</span>
            </button>

            <button
              onClick={handleResetFilters}
              className="px-4 h-8 bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 font-bold rounded flex items-center gap-1 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重置</span>
            </button>
          </div>

        </div>
      </div>

      {/* 2. TABLE AND RECORDS DATA COMPONENT */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden p-4 space-y-4">
        
        {/* Table Title area */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-3.5 bg-[#1460e6] rounded-sm"></div>
            <span className="text-xs font-black text-slate-800">
              报警警情流水汇总
            </span>
          </div>
          <span className="text-[11px] text-slate-400 font-bold font-mono">
            检索结果: {totalRecords} 个告警条目
          </span>
        </div>

        {/* Customized responsive grid list table */}
        <div className="border border-slate-150 rounded overflow-hidden text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-slate-400 font-bold border-b border-slate-150 text-[11px]">
                <th className="p-3 pl-4 w-16">序号</th>
                <th className="p-3 w-1/3">电站名称</th>
                <th className="p-3">监测点</th>
                <th className="p-3">告警内容</th>
                <th className="p-3">告警值</th>
                <th className="p-3 w-28 text-center">状态</th>
                <th className="p-3 w-40">告警时间</th>
                <th className="p-3 text-right pr-6 w-20">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-slate-400 font-semibold bg-slate-50/30">
                    <AlertOctagon className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    没有找到符合选定条件的监测告警数据
                  </td>
                </tr>
              ) : (
                pageItems.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3 pl-4 text-slate-400 font-mono font-bold">
                      {startIndex + idx + 1}
                    </td>
                    <td className="p-3 font-semibold text-slate-800 leading-normal">
                      {item.stationName}
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-650 text-slate-600 font-bold rounded text-[10px]">
                        {item.monitorPoint}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600 font-semibold">{item.alarmContent}</td>
                    <td className="p-3 font-mono font-bold text-slate-800">
                      {item.alarmValue}
                    </td>
                    <td className="p-3 text-center">
                      {item.status === "已处理" ? (
                        <span className="px-2 py-0.5 text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 rounded font-bold">
                          已处理
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 text-xs text-rose-600 bg-rose-50 border border-rose-250 border-rose-200 rounded font-bold animate-pulse">
                          未处理
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-slate-500 font-mono text-[11px]">
                      {item.alarmTime.replace("T", " ")}
                    </td>
                    <td className="p-3 text-right pr-6">
                      <button
                        onClick={() => handleOpenDetail(item)}
                        className="text-[#1460e6] hover:text-[#0c4fc4] font-black hover:underline"
                      >
                        查看
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Customized Bottom pagination exactly matching the high-fidelity screenshot */}
        <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 pt-2 bg-white pb-1 select-none">
          
          <div className="flex items-center gap-2">
            <span>共 {totalRecords} 条记录</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2 py-1 bg-white border border-slate-200 rounded text-[11px] focus:outline-none"
            >
              <option value={10}>10条/页</option>
              <option value={20}>20条/页</option>
              <option value={50}>50条/页</option>
            </select>
          </div>

          <div className="flex items-center gap-1 font-mono">
            {/* Prev buttons */}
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
              className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>

            {/* Simulated page numbers */}
            {Array.from({ length: totalPages }).map((_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`px-2.5 py-1.5 rounded text-xs font-bold font-mono transition-colors ${
                    currentPage === p
                      ? "bg-[#1460e6] text-white"
                      : "bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  {p}
                </button>
              );
            })}

            {/* Next buttons */}
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(totalPages)}
              className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white"
            >
              <ChevronsRight className="w-3 h-3" />
            </button>
          </div>

        </div>

      </div>

      {/* 3. HIGH FIDELITY POPUP MODAL FOR ALARM DETAIL */}
      {isDetailOpen && selectedEntry && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 transition-opacity animate-fade-in">
          
          <div className="bg-white rounded-xl shadow-2xl border border-slate-250 w-full max-w-2xl overflow-hidden flex flex-col">
            
            {/* Modal Heading Section */}
            <div className="px-5 h-12 bg-white border-b border-slate-150 flex items-center justify-between">
              <span className="text-sm font-black text-slate-800">告警详情</span>
              <button
                onClick={() => setIsDetailOpen(false)}
                className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
                title="关闭弹层"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Contents Form styled perfectly */}
            <div className="p-6 space-y-6 text-xs text-slate-700 max-h-[80vh] overflow-y-auto">
              
              {/* Category Section: 告警信息 */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-3.5 bg-[#1460e6] rounded-sm"></div>
                  <span className="font-extrabold text-sm text-slate-800">告警信息</span>
                </div>

                <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                  {/* Grid fields */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-slate-400 font-bold">电站名称</span>
                    <span className="font-black text-slate-800 leading-relaxed">
                      {selectedEntry.stationName}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-slate-400 font-bold">监测点</span>
                    <span className="font-black text-slate-800">
                      {selectedEntry.monitorPoint}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-slate-400 font-bold">告警值</span>
                    <span className="font-mono font-extrabold text-slate-800 text-sm">
                      {selectedEntry.alarmValue}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5 items-start">
                    <span className="text-slate-400 font-bold">状态</span>
                    {selectedEntry.status === "已处理" ? (
                      <span className="px-2 py-0.5 text-[11px] text-emerald-600 bg-emerald-50 border border-emerald-200 rounded font-extrabold">
                        已处理
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-[11px] text-rose-600 bg-rose-50 border border-rose-200 rounded font-extrabold">
                        未处理
                      </span>
                    )}
                  </div>

                  <div className="col-span-2 flex flex-col gap-1.5">
                    <span className="text-slate-400 font-bold">告警时间</span>
                    <span className="font-mono font-bold text-slate-750">
                      {selectedEntry.alarmTime.replace("T", " ")}
                    </span>
                  </div>

                  <div className="col-span-2 flex flex-col gap-1.5">
                    <span className="text-slate-400 font-bold">告警内容</span>
                    <span className="p-3 bg-slate-50/60 rounded-md border border-slate-100 text-slate-800 font-semibold leading-relaxed">
                      {selectedEntry.alarmContent}
                    </span>
                  </div>
                </div>
              </div>

              {/* Category Section: 处理信息 */}
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-3.5 bg-emerald-500 rounded-sm"></div>
                  <span className="font-extrabold text-sm text-slate-800">处理信息</span>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-slate-400 font-bold">处理时间</span>
                      <span className="font-mono font-bold text-slate-800">
                        {selectedEntry.handleTime || "--"}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="text-slate-400 font-bold">处理人</span>
                      <span className="font-bold text-slate-800">
                        {selectedEntry.handler || "--"}
                      </span>
                    </div>
                  </div>

                  {/* Handling Solution (Container matched screenshot style) */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-slate-400 font-bold">处理方案</span>
                    <div className="p-3.5 bg-slate-50 text-slate-750 border border-slate-100 rounded-lg leading-relaxed font-medium">
                      {selectedEntry.handleSolution || "暂无处理方案"}
                    </div>
                  </div>

                  {/* Handling Photo (Container matched screenshot style) */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-slate-400 font-bold">处理照片</span>
                    {selectedEntry.status === "已处理" ? (
                      <div className="border border-slate-200 border-dashed rounded-lg bg-slate-50/50 p-4 flex flex-col items-center justify-center text-center">
                        <FileImage className="w-8 h-8 text-slate-350 mb-2" />
                        <div className="text-[11px] text-slate-450 text-slate-500 font-semibold">
                          {selectedEntry.hasPhoto ? "📷 现场闭环照片已存盘 (20260528_remedy.jpg)" : "暂无处理照片"}
                        </div>
                      </div>
                    ) : (
                      <div className="border border-amber-200 border-dashed rounded-lg bg-amber-50/30 p-4 text-center">
                        <span className="text-amber-700 text-[11px] font-bold">
                          ⚠️ 仍属于未处理状态，请于处理方案归档前补充上传二次带电操作证明
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Bottom control panel */}
            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-150 flex justify-end">
              <button
                onClick={() => setIsDetailOpen(false)}
                className="px-6 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded transition-colors"
              >
                关闭
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
