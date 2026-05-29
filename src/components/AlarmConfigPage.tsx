/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Search,
  RotateCcw,
  Plus,
  Edit2,
  Trash2,
  X,
  Maximize2,
  Check,
  AlertTriangle,
  Info,
  Sliders,
  BellRing
} from "lucide-react";

interface AlarmRule {
  id: number;
  stationName: string;
  monitorPoint: string;
  alarmContent: string;
  conditionType: string; // e.g. "大于等于", "小于等于", "等于", "不等于"
  thresholdValue: number;
  combinationType: string; // "单条件" | "且条件" | "或条件"
  smsNotify: boolean;
  platformNotify: boolean;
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
  "并网柜温度",
  "有线PT100温度",
  "无源无线温度",
  "电流不平衡率",
  "电压不平衡率",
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

export default function AlarmConfigPage() {
  // Original Initial Rule list matching the user screenshot perfectly!
  const [rules, setRules] = useState<AlarmRule[]>([
    {
      id: 1,
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      monitorPoint: "电压不平衡率",
      alarmContent: "测试",
      conditionType: "大于等于",
      thresholdValue: 10.0,
      combinationType: "单条件",
      smsNotify: false,
      platformNotify: false
    },
    {
      id: 2,
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      monitorPoint: "电流不平衡率",
      alarmContent: "测试",
      conditionType: "大于等于",
      thresholdValue: 80.0,
      combinationType: "单条件",
      smsNotify: false,
      platformNotify: false
    },
    {
      id: 3,
      stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
      monitorPoint: "并网柜温度",
      alarmContent: "测试",
      conditionType: "大于等于",
      thresholdValue: 80.0,
      combinationType: "单条件",
      smsNotify: false,
      platformNotify: false
    }
  ]);

  // Search Fiters state
  const [searchStation, setSearchStation] = useState<string>("");
  const [searchMonitorPoint, setSearchMonitorPoint] = useState<string>("");

  // Applied Filters state
  const [filterStation, setFilterStation] = useState<string>("");
  const [filterMonitorPoint, setFilterMonitorPoint] = useState<string>("");

  // Modal control states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [isMaximized, setIsMaximized] = useState(false);

  // Form Fields state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formStationName, setFormStationName] = useState("");
  const [formMonitorPoint, setFormMonitorPoint] = useState("");
  const [formAlarmContent, setFormAlarmContent] = useState("");
  const [formConditionType, setFormConditionType] = useState("大于等于");
  const [formThresholdValue, setFormThresholdValue] = useState("80.0");
  const [formCombinationType, setFormCombinationType] = useState("单条件");
  const [formSmsNotify, setFormSmsNotify] = useState(false);
  const [formPlatformNotify, setFormPlatformNotify] = useState(false);

  // Success / Notice banner feedback
  const [notification, setNotification] = useState<string | null>(null);

  // Reset filter tool
  const handleResetFilters = () => {
    setSearchStation("");
    setSearchMonitorPoint("");
    setFilterStation("");
    setFilterMonitorPoint("");
  };

  // Click Search
  const handleApplySearch = () => {
    setFilterStation(searchStation);
    setFilterMonitorPoint(searchMonitorPoint);
  };

  // Open modal for NEW ADD
  const handleOpenAddModal = () => {
    setModalMode("add");
    setEditingId(null);
    setFormStationName("宁波市海曙区鄞江镇东兴村股份经济合作社");
    setFormMonitorPoint("电流不平衡率");
    setFormAlarmContent("测试");
    setFormConditionType("大于等于");
    setFormThresholdValue("80.0");
    setFormCombinationType("单条件");
    setFormSmsNotify(false);
    setFormPlatformNotify(false);
    setIsModalOpen(true);
  };

  // Open modal for EDIT
  const handleOpenEditModal = (rule: AlarmRule) => {
    setModalMode("edit");
    setEditingId(rule.id);
    setFormStationName(rule.stationName);
    setFormMonitorPoint(rule.monitorPoint);
    setFormAlarmContent(rule.alarmContent);
    setFormConditionType(rule.conditionType);
    setFormThresholdValue(rule.thresholdValue.toString());
    setFormCombinationType(rule.combinationType);
    setFormSmsNotify(rule.smsNotify);
    setFormPlatformNotify(rule.platformNotify);
    setIsModalOpen(true);
  };

  // Handle Save (Add or Edit)
  const handleSaveRule = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formStationName.trim()) {
      alert("请填写或选择电站名称");
      return;
    }
    if (!formMonitorPoint) {
      alert("请选择监测点");
      return;
    }
    if (!formAlarmContent.trim()) {
      alert("请填写告警内容");
      return;
    }

    const numericValue = parseFloat(formThresholdValue) || 0;

    if (modalMode === "add") {
      const newId = rules.length > 0 ? Math.max(...rules.map(r => r.id)) + 1 : 1;
      const newRule: AlarmRule = {
        id: newId,
        stationName: formStationName,
        monitorPoint: formMonitorPoint,
        alarmContent: formAlarmContent,
        conditionType: formConditionType,
        thresholdValue: numericValue,
        combinationType: formCombinationType,
        smsNotify: formSmsNotify,
        platformNotify: formPlatformNotify
      };
      setRules([...rules, newRule]);
      showNotification(`告警规则配置「${formMonitorPoint}」添加成功`);
    } else {
      setRules(
        rules.map(r =>
          r.id === editingId
            ? {
                ...r,
                stationName: formStationName,
                monitorPoint: formMonitorPoint,
                alarmContent: formAlarmContent,
                conditionType: formConditionType,
                thresholdValue: numericValue,
                combinationType: formCombinationType,
                smsNotify: formSmsNotify,
                platformNotify: formPlatformNotify
              }
            : r
        )
      );
      showNotification(`告警规则 ID #${editingId} 更新保存成功`);
    }

    setIsModalOpen(false);
  };

  // Handle Delete
  const handleDeleteRule = (id: number) => {
    if (confirm(`确认要删除序号 ${id} 的告警配置规则吗？`)) {
      setRules(rules.filter(r => r.id !== id));
      showNotification(`规则 ID ${id} 已成功注销删除`);
    }
  };

  // Helper notification trigger
  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Filtered Rules
  const displayedRules = rules.filter(r => {
    const stationMatch = filterStation ? r.stationName === filterStation : true;
    const pointMatch = filterMonitorPoint ? r.monitorPoint === filterMonitorPoint : true;
    return stationMatch && pointMatch;
  });

  return (
    <div id="alarm-config-container" className="space-y-6">

      {/* Header Feedback notification Toast */}
      {notification && (
        <div className="fixed top-24 right-6 bg-slate-800 text-white rounded-lg p-4 shadow-xl flex items-center gap-3 z-50 border border-slate-700 animate-fade-in">
          <div className="w-8 h-8 rounded-full bg-sky-500/10 flex items-center justify-center text-sky-400">
            <Check className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-black">系统平台提示</p>
            <p className="text-[11px] text-slate-350">{notification}</p>
          </div>
        </div>
      )}

      {/* 1. TOP FILTER BAR */}
      <div className="bg-white rounded-lg border border-slate-200/95 p-4 shadow-3xs">
        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-700">
          
          <div className="flex items-center gap-2">
            <span className="font-bold shrink-0 text-slate-600">电站名称:</span>
            <select
              value={searchStation}
              onChange={(e) => setSearchStation(e.target.value)}
              className="px-3 py-1.5 h-8 w-64 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] font-medium text-slate-800"
            >
              <option value="">电站选择</option>
              {STATION_OPTIONS.map((st, idx) => (
                <option key={idx} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-bold shrink-0 text-slate-600">监测点:</span>
            <select
              value={searchMonitorPoint}
              onChange={(e) => setSearchMonitorPoint(e.target.value)}
              className="px-3 py-1.5 h-8 w-56 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] font-medium text-slate-800"
            >
              <option value="">请选择监测点</option>
              {MONITOR_POINTS.map((pt, idx) => (
                <option key={idx} value={pt}>{pt}</option>
              ))}
            </select>
          </div>

          {/* Action buttons matching design layout */}
          <div className="flex items-center gap-2.5 ml-auto">
            <button
              onClick={handleApplySearch}
              className="px-4 h-8 bg-[#1460e6] hover:bg-[#0c4fc4] text-white font-bold rounded flex items-center gap-1 transition-all shadow-sm"
            >
              <Search className="w-3.5 h-3.5" />
              <span>查询</span>
            </button>
            
            <button
              onClick={handleResetFilters}
              className="px-4 h-8 bg-white border border-slate-300 hover:bg-slate-50 text-slate-650 text-slate-600 font-bold rounded flex items-center gap-1 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重置</span>
            </button>
          </div>

        </div>
      </div>

      {/* 2. DATABLE CONTAINER */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden p-4 space-y-4">
        
        {/* Upper trigger bar */}
        <div className="flex justify-between items-center">
          <button
            onClick={handleOpenAddModal}
            className="px-4 h-8 bg-[#1460e6] hover:bg-[#0c4fc4] text-white text-xs font-black rounded flex items-center gap-1 transition-all shadow-3xs"
          >
            <Plus className="w-4 h-4" />
            <span>新增</span>
          </button>

          <span className="text-[11px] text-slate-400 font-semibold font-mono">
            共计 {displayedRules.length} 条已部署规则限制
          </span>
        </div>

        {/* Real datagrid layout */}
        <div className="border border-slate-150 rounded overflow-hidden text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-slate-400 font-bold border-b border-slate-150 text-[11px]">
                <th className="p-3 pl-4 w-16">序号</th>
                <th className="p-3 w-1/3">电站名称</th>
                <th className="p-3">监测点</th>
                <th className="p-3">告警内容</th>
                <th className="p-3">触发条件</th>
                <th className="p-3">告警方式</th>
                <th className="p-3 text-right pr-6 w-24">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {displayedRules.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-semibold bg-slate-50/30">
                    <AlertTriangle className="w-6 h-6 text-slate-300 mx-auto mb-2" />
                    没有找到符合当前筛选条件的告警规则配置
                  </td>
                </tr>
              ) : (
                displayedRules.map((r, i) => (
                  <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3 pl-4 text-slate-400 font-mono font-bold">{i + 1}</td>
                    <td className="p-3 font-semibold text-slate-800 leading-relaxed">{r.stationName}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 bg-indigo-50 text-indigo-650 text-indigo-600 font-bold rounded text-[10px]">
                        {r.monitorPoint}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600 font-semibold">{r.alarmContent}</td>
                    <td className="p-3 font-mono font-bold text-amber-750 text-amber-800">
                      {r.monitorPoint} {r.conditionType === "大于等于" ? ">=" : r.conditionType === "小于等于" ? "<=" : r.conditionType === "等于" ? "=" : "!="} {r.thresholdValue}
                    </td>
                    <td className="p-3">
                      {r.smsNotify || r.platformNotify ? (
                        <div className="flex gap-1">
                          {r.smsNotify && <span className="bg-sky-50 text-sky-650 text-sky-600 text-[9px] px-1.5 py-0.2 rounded font-extrabold border border-sky-100">短信</span>}
                          {r.platformNotify && <span className="bg-indigo-50 text-indigo-650 text-indigo-600 text-[9px] px-1.5 py-0.2 rounded font-extrabold border border-indigo-100">平台</span>}
                        </div>
                      ) : (
                        <span className="text-slate-400">--</span>
                      )}
                    </td>
                    <td className="p-3 text-right pr-6 whitespace-nowrap">
                      <div className="flex justify-end gap-3 text-[11px] font-bold">
                        <button
                          onClick={() => handleOpenEditModal(r)}
                          className="text-[#1460e6] hover:text-[#0c4fc4] hover:underline"
                        >
                          编辑
                        </button>
                        <button
                          onClick={() => handleDeleteRule(r.id)}
                          className="text-rose-500 hover:text-rose-700 hover:underline"
                        >
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Hint banner explaining capabilities */}
        <div className="text-[10px] bg-slate-50 text-slate-450 text-slate-500 p-3.5 rounded border border-slate-100 leading-normal flex items-start gap-2">
          <Info className="w-4 h-4 text-[#1460e6] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-extrabold block text-slate-700">ℹ️ 配电技术说明: </span>
            <span>
              当检测器采集的实时遥信或遥测突变到达设定的等级规则条件（如 PT100 温度突升或三相不平衡阻抗异常）时，多回路中控将启动防孤岛闭锁保护，并依照此处的「告警配置」启动短信直发或平台轮巡提示联动。
            </span>
          </div>
        </div>

      </div>

      {/* 3. CENTERED EDIT/ADD HIGH FIDELITY DIALOG MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 transition-opacity animate-fade-in">
          
          <div
            className={`bg-white rounded-xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden transition-all duration-300 ${
              isMaximized ? "w-full h-full max-w-none max-h-none" : "w-full max-w-2xl max-h-[90vh]"
            }`}
          >
            {/* Modal Header */}
            <div className="px-5 h-12 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-slate-700">
              <span className="text-xs font-black">
                {modalMode === "add" ? "新增告警配置群" : "编辑告警规则配置"}
              </span>
              
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsMaximized(!isMaximized)}
                  className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 transition-colors"
                  title="最大化"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 transition-colors"
                  title="关闭"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Modal Form body */}
            <form onSubmit={handleSaveRule} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs font-medium text-slate-700">
              
              {/* Field 1: Electrometer Station Name */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                <label className="md:col-span-2 font-bold text-slate-500">
                  <span className="text-rose-500 mr-1 font-black">*</span>电站名称
                </label>
                <div className="md:col-span-10">
                  <select
                    value={formStationName}
                    onChange={(e) => setFormStationName(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] text-slate-800"
                    required
                  >
                    {STATION_OPTIONS.map((st, i) => (
                      <option key={i} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Field 2: Monitoring Target Option selector */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                <label className="md:col-span-2 font-bold text-slate-500">
                  <span className="text-rose-500 mr-1 font-black">*</span>监测点
                </label>
                <div className="md:col-span-10">
                  <select
                    value={formMonitorPoint}
                    onChange={(e) => setFormMonitorPoint(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] text-slate-800"
                    required
                  >
                    {MONITOR_POINTS.map((pt, i) => (
                      <option key={i} value={pt}>{pt}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Field 3: Alarm Content Detail text area */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
                <label className="md:col-span-2 pt-1 font-bold text-slate-500">
                  <span className="text-rose-500 mr-1 font-black">*</span>告警内容
                </label>
                <div className="md:col-span-10">
                  <textarea
                    value={formAlarmContent}
                    onChange={(e) => setFormAlarmContent(e.target.value)}
                    rows={3}
                    placeholder="请输入测试或生产告警描述文本内容..."
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] text-slate-800 font-sans"
                    required
                  />
                </div>
              </div>

              {/* Field 4: Conditions configuration blocks */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start pt-1">
                <label className="md:col-span-2 pt-1.5 font-bold text-slate-500">
                  触发条件
                </label>
                
                <div className="md:col-span-10 bg-slate-50 p-4 border border-slate-200 rounded-lg space-y-3.5">
                  
                  {/* Condition 1: Compare selector & input val */}
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-400 shrink-0">条件1</span>
                    <select
                      value={formConditionType}
                      onChange={(e) => setFormConditionType(e.target.value)}
                      className="px-3 py-1.5 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] text-slate-800 w-40"
                    >
                      <option value="大于等于">大于等于</option>
                      <option value="小于等于">小于等于</option>
                      <option value="等于">等于</option>
                      <option value="不等于">不等于</option>
                    </select>

                    <input
                      type="number"
                      step="any"
                      value={formThresholdValue}
                      onChange={(e) => setFormThresholdValue(e.target.value)}
                      className="px-3 py-1.5 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] text-slate-850 text-slate-700 w-36 font-mono font-bold"
                    />
                  </div>

                  {/* Combination: Single or composite logic selector */}
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-400 shrink-0">条件组合</span>
                    <select
                      value={formCombinationType}
                      onChange={(e) => setFormCombinationType(e.target.value)}
                      className="px-3 py-1.5 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] text-slate-850 text-slate-800 w-40"
                    >
                      <option value="单条件">单条件</option>
                      <option value="且条件">且条件</option>
                      <option value="或条件">或条件</option>
                    </select>
                  </div>

                </div>
              </div>

              {/* Field 5: Alarm Methods check boxes */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center pt-1">
                <label className="md:col-span-2 font-bold text-slate-500">
                  告警方式
                </label>
                <div className="md:col-span-10 flex items-center gap-6">
                  
                  <label className="flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formSmsNotify}
                      onChange={(e) => setFormSmsNotify(e.target.checked)}
                      className="w-4 h-4 rounded text-[#1460e6] border-slate-350 focus:ring-[#1460e6]"
                    />
                    <span className="font-bold text-slate-600">短信通知</span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formPlatformNotify}
                      onChange={(e) => setFormPlatformNotify(e.target.checked)}
                      className="w-4 h-4 rounded text-[#1460e6] border-slate-350 focus:ring-[#1460e6]"
                    />
                    <span className="font-bold text-slate-600">平台通知</span>
                  </label>

                </div>
              </div>

              {/* Buttons logic */}
              <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 font-bold rounded"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 bg-[#1460e6] hover:bg-[#0c4fc4] text-white font-black rounded shadow-xs"
                >
                  确定
                </button>
              </div>

            </form>
          </div>
          
        </div>
      )}

    </div>
  );
}
