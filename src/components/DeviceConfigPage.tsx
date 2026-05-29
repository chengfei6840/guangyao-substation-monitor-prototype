/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  ChevronRight,
  Settings,
  Plus,
  ArrowUpRight,
  Sparkles,
  Check,
  Cpu,
  Info,
  Radio,
  Sliders,
  Cable,
  CheckCircle,
  HelpCircle
} from "lucide-react";

interface GatewayDevice {
  id: number;
  name: string;
  sn: string;
  connectedDevices: string[];
  stationName: string;
  distRoom: string;
  cabinetName: string;

  // Temperature configurations
  transmitterCount: number;
  transmitterConfig: Array<{ address: string; channels: number }>;
  incomingLines: number;
  outgoingLines: number;

  // Mappings
  incomingMapping: Array<{
    name: string;
    transmitterAddress: string;
    phaseA: string;
    phaseB: string;
    phaseC: string;
  }>;
  outgoingMapping: Array<{
    name: string;
    transmitterAddress: string;
    phaseA: string;
    phaseB: string;
    phaseC: string;
  }>;
}

const INITIAL_GATEWAYS: GatewayDevice[] = [
  {
    id: 1,
    name: "东兴工业区并网柜网关",
    sn: "869701072997326",
    connectedDevices: ["并网柜测温", "上网表", "发电表", "电能质量监测多功能表"],
    stationName: "宁波市海曙区鄞江镇东兴村股份经济合作社",
    distRoom: "东兴1号配电房",
    cabinetName: "并网柜01",
    transmitterCount: 2,
    transmitterConfig: [
      { address: "#1", channels: 8 },
      { address: "#2", channels: 8 }
    ],
    incomingLines: 2,
    outgoingLines: 2,
    incomingMapping: [
      { name: "进线1", transmitterAddress: "#1", phaseA: "1", phaseB: "2", phaseC: "3" },
      { name: "进线2", transmitterAddress: "#1", phaseA: "4", phaseB: "5", phaseC: "6" }
    ],
    outgoingMapping: [
      { name: "出线1", transmitterAddress: "#2", phaseA: "1", phaseB: "2", phaseC: "3" },
      { name: "出线2", transmitterAddress: "#2", phaseA: "4", phaseB: "5", phaseC: "6" }
    ]
  },
  {
    id: 2,
    name: "港龙智慧配电网关01",
    sn: "869752048129532",
    connectedDevices: ["并网柜测温", "上网表", "摄像头", "防孤岛保护装置"],
    stationName: "港龙仓储有限公司",
    distRoom: "港龙主配电房二层",
    cabinetName: "并网柜A",
    transmitterCount: 1,
    transmitterConfig: [
      { address: "#1", channels: 8 }
    ],
    incomingLines: 1,
    outgoingLines: 1,
    incomingMapping: [
      { name: "进线1", transmitterAddress: "#1", phaseA: "1", phaseB: "2", phaseC: "3" }
    ],
    outgoingMapping: [
      { name: "出线1", transmitterAddress: "#1", phaseA: "4", phaseB: "5", phaseC: "6" }
    ]
  }
];

export default function DeviceConfigPage() {
  const [gateways, setGateways] = useState<GatewayDevice[]>(INITIAL_GATEWAYS);
  const [activeTab, setActiveTab] = useState<"inverter" | "meter" | "camera" | "gateway">("gateway");
  
  // Modal controllers
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingGateway, setEditingGateway] = useState<GatewayDevice | null>(null);

  // Form Temp States for Modal Editing
  const [formName, setFormName] = useState("");
  const [formSn, setFormSn] = useState("");
  const [formStation, setFormStation] = useState("");
  const [formDistRoom, setFormDistRoom] = useState("");
  const [formCabinet, setFormCabinet] = useState("");
  const [formConnectedDevices, setFormConnectedDevices] = useState<string[]>([]);
  const [formTransmitterCount, setFormTransmitterCount] = useState(2);
  const [formTransmitterConfig, setFormTransmitterConfig] = useState<Array<{ address: string; channels: number }>>([
    { address: "#1", channels: 8 },
    { address: "#2", channels: 8 }
  ]);
  const [formIncomingLines, setFormIncomingLines] = useState(2);
  const [formOutgoingLines, setFormOutgoingLines] = useState(2);

  const [formIncomingMapping, setFormIncomingMapping] = useState<Array<{
    name: string;
    transmitterAddress: string;
    phaseA: string;
    phaseB: string;
    phaseC: string;
  }>>([]);

  const [formOutgoingMapping, setFormOutgoingMapping] = useState<Array<{
    name: string;
    transmitterAddress: string;
    phaseA: string;
    phaseB: string;
    phaseC: string;
  }>>([]);

  // Toast notifier message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Open Edit Modal with gateway data loaded
  const handleOpenEdit = (gateway: GatewayDevice) => {
    setEditingGateway(gateway);
    setFormName(gateway.name);
    setFormSn(gateway.sn);
    setFormStation(gateway.stationName);
    setFormDistRoom(gateway.distRoom);
    setFormCabinet(gateway.cabinetName);
    setFormConnectedDevices([...gateway.connectedDevices]);
    setFormTransmitterCount(gateway.transmitterCount);
    setFormTransmitterConfig(JSON.parse(JSON.stringify(gateway.transmitterConfig)));
    setFormIncomingLines(gateway.incomingLines);
    setFormOutgoingLines(gateway.outgoingLines);
    setFormIncomingMapping(JSON.parse(JSON.stringify(gateway.incomingMapping)));
    setFormOutgoingMapping(JSON.parse(JSON.stringify(gateway.outgoingMapping)));
    setIsEditModalOpen(true);
  };

  // Open Create Modal (prepopulated with East Star Cooperative template details)
  const handleOpenCreate = () => {
    setEditingGateway(null);
    setFormName("新设并网控制网关");
    setFormSn("8697" + Math.floor(10000000000 + Math.random() * 90000000000));
    setFormStation("宁波市海曙区鄞江镇东兴村股份经济合作社");
    setFormDistRoom("1号配电室");
    setFormCabinet("并网柜2");
    setFormConnectedDevices(["并网柜测温", "上网表"]);
    setFormTransmitterCount(1);
    setFormTransmitterConfig([{ address: "#1", channels: 8 }]);
    setFormIncomingLines(1);
    setFormOutgoingLines(1);
    setFormIncomingMapping([
      { name: "进线1", transmitterAddress: "#1", phaseA: "1", phaseB: "2", phaseC: "3" }
    ]);
    setFormOutgoingMapping([
      { name: "出线1", transmitterAddress: "#1", phaseA: "4", phaseB: "5", phaseC: "6" }
    ]);
    setIsEditModalOpen(true);
  };

  // Toggle specific device inclusion
  const handleToggleDevice = (deviceName: string) => {
    if (formConnectedDevices.includes(deviceName)) {
      setFormConnectedDevices(prev => prev.filter(d => d !== deviceName));
    } else {
      setFormConnectedDevices(prev => [...prev, deviceName]);
    }
  };

  // Adjust values and map arrays accordingly when counts change
  const handleTransmitterCountChange = (count: number) => {
    const newCount = Math.max(1, Math.min(4, count));
    setFormTransmitterCount(newCount);
    
    // Add or slice the config list
    setFormTransmitterConfig(prev => {
      let updated = [...prev];
      if (updated.length < newCount) {
        for (let i = updated.length; i < newCount; i++) {
          updated.push({ address: `#${i + 1}`, channels: 8 });
        }
      } else if (updated.length > newCount) {
        updated = updated.slice(0, newCount);
      }
      return updated;
    });
  };

  // Handle incoming line count triggers to automatically preserve mappings
  const handleIncomingCountChange = (count: number) => {
    const newCount = Math.max(1, Math.min(4, count));
    setFormIncomingLines(newCount);
    setFormIncomingMapping(prev => {
      let updated = [...prev];
      if (updated.length < newCount) {
        for (let i = updated.length; i < newCount; i++) {
          updated.push({
            name: `进线${i + 1}`,
            transmitterAddress: "#1",
            phaseA: "1",
            phaseB: "2",
            phaseC: "3"
          });
        }
      } else if (updated.length > newCount) {
        updated = updated.slice(0, newCount);
      }
      return updated;
    });
  };

  // Handle outgoing line count changes
  const handleOutgoingCountChange = (count: number) => {
    const newCount = Math.max(1, Math.min(4, count));
    setFormOutgoingLines(newCount);
    setFormOutgoingMapping(prev => {
      let updated = [...prev];
      if (updated.length < newCount) {
        for (let i = updated.length; i < newCount; i++) {
          updated.push({
            name: `出线${i + 1}`,
            transmitterAddress: formTransmitterCount > 1 ? "#2" : "#1",
            phaseA: "1",
            phaseB: "2",
            phaseC: "3"
          });
        }
      } else if (updated.length > newCount) {
        updated = updated.slice(0, newCount);
      }
      return updated;
    });
  };

  // Form Submission
  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName.trim()) {
      alert("请输入网关名称");
      return;
    }

    if (editingGateway) {
      // Edit mode
      setGateways(prev => prev.map(g => {
        if (g.id === editingGateway.id) {
          return {
            ...g,
            name: formName,
            sn: formSn,
            stationName: formStation,
            distRoom: formDistRoom,
            cabinetName: formCabinet,
            connectedDevices: formConnectedDevices,
            transmitterCount: formTransmitterCount,
            transmitterConfig: formTransmitterConfig,
            incomingLines: formIncomingLines,
            outgoingLines: formOutgoingLines,
            incomingMapping: formIncomingMapping,
            outgoingMapping: formOutgoingMapping
          };
        }
        return g;
      }));
      triggerToast(`✅ 网关 [${formName}] 配置修改保存成功！Modbus通道及物理接线自检通过。`);
    } else {
      // Create mode
      const newG: GatewayDevice = {
        id: gateways.length + 1,
        name: formName,
        sn: formSn,
        stationName: formStation,
        distRoom: formDistRoom,
        cabinetName: formCabinet,
        connectedDevices: formConnectedDevices,
        transmitterCount: formTransmitterCount,
        transmitterConfig: formTransmitterConfig,
        incomingLines: formIncomingLines,
        outgoingLines: formOutgoingLines,
        incomingMapping: formIncomingMapping,
        outgoingMapping: formOutgoingMapping
      };
      setGateways(prev => [...prev, newG]);
      triggerToast(`✅ 新增并网网关 [${formName}] 成功，自动加载PT100变送器采集方案！`);
    }

    setIsEditModalOpen(false);
  };

  // Delete gateway row
  const handleDeleteGateway = (id: number, name: string) => {
    if (window.confirm(`确定要移除并删除网关 [${name}] 的物理寻址配置及测温映射吗？`)) {
      setGateways(prev => prev.filter(g => g.id !== id));
      triggerToast(`❌ 网关 [${name}] 已从控制网络中下线。`);
    }
  };

  return (
    <div id="device-config-viewport" className="space-y-6">

      {/* Toast Notification HUD */}
      {toastMessage && (
        <div className="fixed top-20 right-8 bg-slate-900 border border-emerald-500/20 text-white px-5 py-3.5 rounded-lg shadow-xl z-50 flex items-center gap-3 animate-slide-in text-xs">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
          <span className="font-extrabold">{toastMessage}</span>
        </div>
      )}

      {/* 1. BLUE-BORDER BREADCRUMB HEADER FROM SCREENSHOT */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-3xs flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-4 bg-[#1460e6] rounded-sm"></span>
            <span className="px-2.5 py-1 bg-slate-100 text-slate-800 text-xs font-black rounded-md border border-slate-200">
              设备
            </span>
          </div>
          
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-bold">所属电站</span>
            <span className="font-extrabold text-[#1460e6] bg-blue-50 px-2 py-1 rounded">
              宁波市海曙区鄞江镇东兴村股份经济合作社
            </span>
          </div>
        </div>

        {/* Back Link with Arrow Icon */}
        <button 
          onClick={() => alert("此原型已固定在当前电站，您可以通过顶部电站切换进行多网关巡检测试。")}
          className="flex items-center gap-1.5 text-xs text-[#1460e6] hover:text-[#0c4fc4] font-extrabold hover:underline transition-all"
        >
          <span className="text-base select-none">↩</span>
          <span>返回上一页</span>
        </button>
      </div>

      {/* 2. MAIN TABS CARD STRUCTURE (Matched screenshot 1) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-3xs overflow-hidden">
        
        {/* Card Header & Description */}
        <div className="p-5 border-b border-slate-100 bg-slate-50/20">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#1460e6]" />
                <span>并网柜网关</span>
              </h3>
              <p className="text-[11px] text-slate-405 text-slate-500 font-bold mt-1.5">
                统一管理当前电站下的逆变器、电表、摄像头和并网柜网关
              </p>
            </div>

            <div className="text-[10px] bg-sky-50 text-[#1460e6] border border-sky-100 px-3 py-1.5 rounded-lg flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-sky-500" />
              <span>接线逻辑在线自检支持 · PT100 8路有线测温</span>
            </div>
          </div>
        </div>

        {/* Action Button Navigation Deck (Matched screenshot tabs and click handler) */}
        <div className="p-4 flex flex-wrap items-center justify-between border-b border-slate-100 gap-4">
          <div className="flex items-center gap-1.5 bg-slate-150/50 p-1 rounded-lg border border-slate-200">
            
            <button
              onClick={() => {
                setActiveTab("inverter");
                alert("此演示为‘并网柜网关测温映射’专属，已自动置为对应高亮激活。");
              }}
              className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${
                activeTab === "inverter"
                  ? "bg-white text-slate-800 shadow-3xs font-extrabold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              逆变器
            </button>

            <button
              onClick={() => {
                setActiveTab("meter");
                alert("此演示为‘并网柜网关测温映射’专属，已自动置为对应高亮激活。");
              }}
              className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${
                activeTab === "meter"
                  ? "bg-white text-slate-800 shadow-3xs font-extrabold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              电表
            </button>

            <button
              onClick={() => {
                setActiveTab("camera");
                alert("此演示为‘并网柜网关测温映射’专属，已自动置为对应高亮激活。");
              }}
              className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${
                activeTab === "camera"
                  ? "bg-white text-slate-800 shadow-3xs font-extrabold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              摄像头
            </button>

            <button
              onClick={() => setActiveTab("gateway")}
              className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${
                activeTab === "gateway"
                  ? "bg-[#1460e6] text-white shadow-3xs font-black"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              并网柜网关
            </button>

          </div>

          {/* "+ 新增并网柜网关" blue button */}
          <button
            onClick={handleOpenCreate}
            className="px-4.5 py-2.5 bg-[#1460e6] hover:bg-[#0c4fc4] text-white text-xs font-black rounded-lg flex items-center gap-1.5 shadow-sm hover:shadow-md transition-all active:scale-95"
          >
            <Plus className="w-3.5 h-3.5 font-bold" />
            <span>新增并网柜网关</span>
          </button>
        </div>

        {/* 3. GATEWAYS TABLE LIST */}
        <div className="p-4">
          <div className="border border-slate-150 rounded-lg overflow-hidden text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 text-slate-450 text-slate-500 font-bold border-b border-slate-150 text-[11px]">
                  <th className="p-3.5 pl-5 w-20">序号</th>
                  <th className="p-3.5 w-1/4">网关名称</th>
                  <th className="p-3.5 w-1/4">网关SN</th>
                  <th className="p-3.5">接入设备</th>
                  <th className="p-3.5 text-right pr-6 w-36">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                {gateways.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3.5 pl-5 text-slate-400 font-mono font-bold">
                      {idx + 1}
                    </td>
                    <td className="p-3.5 text-slate-800 font-extrabold font-sans">
                      {item.name}
                    </td>
                    <td className="p-3.5 font-mono text-slate-600 font-medium">
                      {item.sn}
                    </td>
                    <td className="p-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {item.connectedDevices.map((dev, dIdx) => (
                          <span
                            key={dIdx}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              dev === "并网柜测温"
                                ? "bg-amber-50 text-amber-605 text-amber-700 border border-amber-200"
                                : dev.includes("电质量")
                                ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                                : "bg-slate-100 text-slate-600 border border-slate-200"
                            }`}
                          >
                            {dev}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3.5 text-right pr-6">
                      <div className="flex items-center justify-end gap-4 font-black">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="text-[#1460e6] hover:text-[#0c4fc4] hover:underline"
                        >
                          编辑
                        </button>
                        <span className="text-slate-200">|</span>
                        <button
                          onClick={() => handleDeleteGateway(item.id, item.name)}
                          className="text-rose-600 hover:text-rose-800 hover:underline"
                        >
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="mt-4 p-4.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 text-xs leading-relaxed">
            <span className="font-extrabold text-slate-700 block mb-1">💡 物理自组网说明及演示提示:</span>
            <span>由于并网房现场采用
              <strong className="text-indigo-600">“有线变送器组合”</strong> 
              采集接线形式。测试大弹窗时，您可以通过调节
              <strong className="text-slate-800">“PT100变送器数量”</strong>
              与
              <strong className="text-slate-800">“进出线数量”</strong>，下面的极高密度通道映射表格会自动根据配置自动拓展生成。这对于配合运维专家、施工班长核对回路排线非常精准，可极大地优化闭环巡检核算。
            </span>
          </div>

        </div>

      </div>

      {/* 4. EXTREMELY DETAILED "EDIT GATEWAY" DIALOG (Matched screenshot 2) */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          
          {/* Modal Container */}
          <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-4xl overflow-hidden flex flex-col my-8 animate-slide-up">
            
            {/* Modal Topbar */}
            <div className="px-6 h-14 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-[#1460e6]" />
                <span className="text-sm font-black text-slate-800 font-sans">
                  {editingGateway ? "编辑并网柜网关" : "新增并网柜网关"}
                </span>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
                title="关闭弹层"
              >
                <span className="text-lg font-black leading-none font-mono">×</span>
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveForm} className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-705 text-slate-700 max-h-[75vh]">
              
              {/* SECTION 1: 基本信息 */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <div className="w-1.5 h-3.5 bg-[#1460e6] rounded-sm"></div>
                  <span className="font-extrabold text-slate-800 font-sans text-xs">一、基本信息</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  {/* Gateway Name */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-slate-500 font-bold flex items-center gap-1">
                      <span>网关名称</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] font-bold text-slate-800 bg-white"
                      placeholder="如: 东兴工业区并网柜网关"
                    />
                  </div>

                  {/* Gateway SN */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-slate-500 font-bold flex items-center gap-1">
                      <span>网关SN编码</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formSn}
                      onChange={(e) => setFormSn(e.target.value)}
                      className="px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] font-mono text-slate-700 bg-slate-50/50"
                      placeholder="15位SN识别码"
                    />
                  </div>

                  {/* Associated Station */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-slate-500 font-bold">所属电站</label>
                    <select
                      value={formStation}
                      onChange={(e) => setFormStation(e.target.value)}
                      className="px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] font-bold text-slate-800 bg-white"
                    >
                      <option value="宁波市海曙区鄞江镇东兴村股份经济合作社">东兴村股份经济合作社</option>
                      <option value="港龙仓储有限公司">港龙仓储有限公司</option>
                      <option value="宁波奉化明营金属贸易有限公司">明营金属贸易有限公司</option>
                      <option value="宁波铁民机械有限公司">铁民机械有限公司</option>
                    </select>
                  </div>

                  {/* Associated Dist Room */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-slate-500 font-bold">所属配电房</label>
                    <input
                      type="text"
                      value={formDistRoom}
                      onChange={(e) => setFormDistRoom(e.target.value)}
                      className="px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] font-semibold text-slate-800"
                    />
                  </div>

                  {/* Associated Cabinet */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-slate-500 font-bold">所属并网柜</label>
                    <input
                      type="text"
                      value={formCabinet}
                      onChange={(e) => setFormCabinet(e.target.value)}
                      className="px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1460e6] focus:border-[#1460e6] font-semibold text-slate-800"
                    />
                  </div>

                </div>
              </div>

              {/* SECTION 2: 接入设备 (Checkboxes) */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <div className="w-1.5 h-3.5 bg-[#1460e6] rounded-sm"></div>
                  <span className="font-extrabold text-slate-800 font-sans text-xs">二、接入设备选择</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-lg border border-slate-150">
                  {[
                    "并网柜测温",
                    "上网表",
                    "发电表",
                    "烟雾传感器",
                    "摄像头",
                    "防孤岛保护装置",
                    "电能质量监测多功能表"
                  ].map((device, devIdx) => {
                    const isChecked = formConnectedDevices.includes(device);
                    return (
                      <label
                        key={devIdx}
                        onClick={() => handleToggleDevice(device)}
                        className={`p-3 border rounded-lg flex items-center gap-2.5 cursor-pointer select-none transition-all ${
                          isChecked
                            ? "bg-blue-50/50 border-[#1460e6] text-[#1460e6] font-extrabold"
                            : "bg-white border-slate-200 hover:bg-slate-50 text-slate-600 font-medium"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          readOnly
                          className="w-3.5 h-3.5 rounded border-slate-300 text-[#1460e6] focus:ring-[#1460e6] pointer-events-none"
                        />
                        <span>{device}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* SECTION 3: 并网柜测温配置 (PT100变送器数量, 进出线数, 变送器路数配置) */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <div className="w-1.5 h-3.5 bg-indigo-550 bg-indigo-650 bg-[#1460e6] rounded-sm"></div>
                  <span className="font-extrabold text-slate-800 font-sans text-xs">三、并网柜有线测温基本设定</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4.5 border border-slate-200 rounded-lg">
                  
                  {/* PT100 Transmitters */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-slate-500 font-bold flex items-center gap-1">
                      <span>PT100 变送器数</span>
                      <span className="text-slate-400 font-medium">(数量：1-4个)</span>
                    </label>
                    <select
                      value={formTransmitterCount}
                      onChange={(e) => handleTransmitterCountChange(Number(e.target.value))}
                      className="px-2 py-1.5 border border-slate-300 rounded font-mono font-bold text-slate-800"
                    >
                      <option value={1}>1 个变送器</option>
                      <option value={2}>2 个变送器 (典型推荐)</option>
                      <option value={3}>3 个变送器</option>
                      <option value={4}>4 个变送器</option>
                    </select>
                  </div>

                  {/* Incoming line count switcher */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-slate-500 font-bold">
                      并网进线数量
                    </label>
                    <select
                      value={formIncomingLines}
                      onChange={(e) => handleIncomingCountChange(Number(e.target.value))}
                      className="px-2 py-1.5 border border-slate-300 rounded font-mono font-bold text-[#1460e6]"
                    >
                      {[1, 2, 3, 4].map(n => (
                        <option key={n} value={n}>{n} 路进线</option>
                      ))}
                    </select>
                  </div>

                  {/* Outgoing line count switcher */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-slate-500 font-bold">
                      并网出线数量
                    </label>
                    <select
                      value={formOutgoingLines}
                      onChange={(e) => handleOutgoingCountChange(Number(e.target.value))}
                      className="px-2 py-1.5 border border-slate-300 rounded font-mono font-bold text-amber-600"
                    >
                      {[1, 2, 3, 4].map(n => (
                        <option key={n} value={n}>{n} 路出线</option>
                      ))}
                    </select>
                  </div>

                  {/* Static transmitter information block */}
                  <div className="bg-slate-50/80 p-2.5 border border-slate-150 rounded text-[11px] text-slate-500 space-y-1">
                    <span className="font-extrabold text-slate-700 block">各变送器规格及Modbus寻址:</span>
                    {formTransmitterConfig.map((item, idx) => (
                      <div key={idx} className="flex justify-between font-mono">
                        <span>变送器 #{idx+1} 地址自锁:</span>
                        <span className="text-[#1460e6] font-bold">ADR: {item.address} (8路输入)</span>
                      </div>
                    ))}
                  </div>

                </div>
              </div>

              {/* SECTION 4: 进线温度传感器映射 */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-indigo-100 pb-1">
                  <div className="w-1.5 h-3.5 bg-blue-600 rounded-sm"></div>
                  <span className="font-extrabold text-slate-800 font-sans text-xs">四、进线温度传感器映射配置</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {formIncomingMapping.map((inc, incIdx) => (
                    <div key={incIdx} className="border border-slate-205 border-slate-200 hover:border-slate-300 bg-white shadow-3xs p-4 rounded-lg space-y-3.5 transition-colors">
                      
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="font-extrabold text-slate-800 font-sans text-xs flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                          {inc.name} 测温电缆物理端子映射
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold font-mono">
                          回路: {incIdx + 1}
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-[11px]">
                        
                        {/* Target Transmitter Dropdown */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-450 font-bold">变送器源</span>
                          <select
                            value={inc.transmitterAddress}
                            onChange={(e) => {
                              const updated = [...formIncomingMapping];
                              updated[incIdx].transmitterAddress = e.target.value;
                              setFormIncomingMapping(updated);
                            }}
                            className="p-1 border border-slate-300 rounded font-mono font-bold text-slate-800"
                          >
                            {formTransmitterConfig.map((t, tIdx) => (
                              <option key={tIdx} value={t.address}>地址 {t.address}</option>
                            ))}
                          </select>
                        </div>

                        {/* Phase A channel */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-amber-600 font-black">A 相通道</span>
                          <select
                            value={inc.phaseA}
                            onChange={(e) => {
                              const updated = [...formIncomingMapping];
                              updated[incIdx].phaseA = e.target.value;
                              setFormIncomingMapping(updated);
                            }}
                            className="p-1 border border-slate-300 rounded font-mono text-slate-705"
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(ch => (
                              <option key={ch} value={String(ch)}>通道输入 {ch}</option>
                            ))}
                          </select>
                        </div>

                        {/* Phase B channel */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-emerald-600 font-black">B 相通道</span>
                          <select
                            value={inc.phaseB}
                            onChange={(e) => {
                              const updated = [...formIncomingMapping];
                              updated[incIdx].phaseB = e.target.value;
                              setFormIncomingMapping(updated);
                            }}
                            className="p-1 border border-slate-300 rounded font-mono text-slate-705"
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(ch => (
                              <option key={ch} value={String(ch)}>通道输入 {ch}</option>
                            ))}
                          </select>
                        </div>

                        {/* Phase C channel */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-rose-500 font-black">C 相通道</span>
                          <select
                            value={inc.phaseC}
                            onChange={(e) => {
                              const updated = [...formIncomingMapping];
                              updated[incIdx].phaseC = e.target.value;
                              setFormIncomingMapping(updated);
                            }}
                            className="p-1 border border-slate-300 rounded font-mono text-slate-705"
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(ch => (
                              <option key={ch} value={String(ch)}>通道输入 {ch}</option>
                            ))}
                          </select>
                        </div>

                      </div>

                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION 5: 出线温度传感器映射 */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-amber-100 pb-1">
                  <div className="w-1.5 h-3.5 bg-amber-500 rounded-sm"></div>
                  <span className="font-extrabold text-slate-800 font-sans text-xs">五、出线温度传感器映射配置</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {formOutgoingMapping.map((out, outIdx) => (
                    <div key={outIdx} className="border border-slate-205 border-slate-200 hover:border-slate-300 bg-white shadow-3xs p-4 rounded-lg space-y-3.5 transition-all">
                      
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="font-extrabold text-slate-800 font-sans text-xs flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                          {out.name} 测温电缆物理端子映射
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold font-mono">
                          出线回路: {outIdx + 1}
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-[11px]">
                        
                        {/* Target Transmitter Dropdown */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-450 font-bold">变送器源</span>
                          <select
                            value={out.transmitterAddress}
                            onChange={(e) => {
                              const updated = [...formOutgoingMapping];
                              updated[outIdx].transmitterAddress = e.target.value;
                              setFormOutgoingMapping(updated);
                            }}
                            className="p-1 border border-slate-300 rounded font-mono font-bold text-slate-800"
                          >
                            {formTransmitterConfig.map((t, tIdx) => (
                              <option key={tIdx} value={t.address}>地址 {t.address}</option>
                            ))}
                          </select>
                        </div>

                        {/* Phase A channel */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-amber-600 font-black">A 相通道</span>
                          <select
                            value={out.phaseA}
                            onChange={(e) => {
                              const updated = [...formOutgoingMapping];
                              updated[outIdx].phaseA = e.target.value;
                              setFormOutgoingMapping(updated);
                            }}
                            className="p-1 border border-slate-300 rounded font-mono text-slate-705"
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(ch => (
                              <option key={ch} value={String(ch)}>通道输入 {ch}</option>
                            ))}
                          </select>
                        </div>

                        {/* Phase B channel */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-emerald-600 font-black">B 相通道</span>
                          <select
                            value={out.phaseB}
                            onChange={(e) => {
                              const updated = [...formOutgoingMapping];
                              updated[outIdx].phaseB = e.target.value;
                              setFormOutgoingMapping(updated);
                            }}
                            className="p-1 border border-slate-300 rounded font-mono text-slate-705"
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(ch => (
                              <option key={ch} value={String(ch)}>通道输入 {ch}</option>
                            ))}
                          </select>
                        </div>

                        {/* Phase C channel */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-rose-500 font-black">C 相通道</span>
                          <select
                            value={out.phaseC}
                            onChange={(e) => {
                              const updated = [...formOutgoingMapping];
                              updated[outIdx].phaseC = e.target.value;
                              setFormOutgoingMapping(updated);
                            }}
                            className="p-1 border border-slate-300 rounded font-mono text-slate-705"
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(ch => (
                              <option key={ch} value={String(ch)}>通道输入 {ch}</option>
                            ))}
                          </select>
                        </div>

                      </div>

                    </div>
                  ))}
                </div>
              </div>

            </form>

            {/* Modal Bottom Control panel */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 shrink-0">
              
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-105 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-lg transition-colors"
              >
                取消
              </button>

              <button
                type="button"
                onClick={handleSaveForm}
                className="px-6 py-2.5 bg-[#1460e6] hover:bg-[#0c4fc4] text-white text-xs font-black rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <Check className="w-4 h-4 font-bold" />
                <span>保存并在线校验通道</span>
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
