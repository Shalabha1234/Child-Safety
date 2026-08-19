import React, { useState, useEffect } from "react";
import { 
  getChilds, 
  getAvailableHardware, 
  assignHardware, 
  unassignHardware 
} from "../allApis/api";
import HardwareManagement from "./HardwareManagement"; 
import AdminChildDetails from "./AdminChildDetails"; // NEW COMPONENT
import ThresholdManagement from "./ThreasholdManagement";
import { 
  ShieldCheck, Users, Cpu, LogOut, Link, 
  Link2Off, Plus, Mail, Phone, MapPin, 
  ChevronRight, Menu, X, CheckCircle,Thermometer 
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("Childs");
  const [childs, setChilds] = useState([]);
  const [availableHardware, setAvailableHardware] = useState([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedHardware, setSelectedHardware] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // NEW STATE: For tracking which child details to show
  const [viewingChild, setViewingChild] = useState(null);

  useEffect(() => {
    fetchChildData();
  }, [activeTab]);

  const fetchChildData = async () => {
    if (activeTab === "Childs") {
      setLoading(true);
      try {
        const res = await getChilds();
        setChilds(res.data);
      } catch (err) {
        toast.error("Failed to load children");
      } finally {
        setLoading(false);
      }
    }
  };

  const openAssignModal = async (e, user) => {
    e.stopPropagation(); // Prevents navigating to details when clicking button
    setSelectedUser(user);
    try {
      const res = await getAvailableHardware();
      setAvailableHardware(res.data);
      setShowAssignModal(true);
    } catch (err) {
      toast.error("Could not fetch available hardware");
    }
  };

  const handleAssign = async () => {
    if (!selectedHardware) return toast.error("Select a device");
    try {
      await assignHardware({ user_id: selectedUser.id, hardware_id: selectedHardware });
      toast.success(`Linked to ${selectedUser.first_name}`);
      setShowAssignModal(false);
      setSelectedHardware("");
      fetchChildData();
    } catch (err) {
      toast.error("Assignment failed");
    }
  };

  const handleUnassign = async (e, hId) => {
    e.stopPropagation(); // Prevents navigating to details
    try {
      await unassignHardware({ hardware_id: hId });
      toast.success("Device disconnected");
      fetchChildData();
    } catch (err) {
      toast.error("Unassign failed");
    }
  };

  const handleLogout = () => {
    sessionStorage.clear();
    window.location.href = "/";
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] font-sans text-slate-900 overflow-hidden">
      <Toaster position="top-right" />
      
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)}/>
      )}

      {/* SIDEBAR */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 flex flex-col transform transition-transform duration-300 lg:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-lg shadow-blue-100">
              <ShieldCheck size={24} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">SafeGuard</h1>
          </div>
          <button className="lg:hidden text-slate-400" onClick={() => setIsSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 px-6 space-y-2 mt-4">
          <SidebarBtn 
            active={activeTab === "Childs"} 
            icon={<Users size={20}/>} 
            label="Childs" 
            onClick={() => {setActiveTab("Childs"); setViewingChild(null); setIsSidebarOpen(false);}} 
          />
          <SidebarBtn 
            active={activeTab === "Hardware"} 
            icon={<Cpu size={20}/>} 
            label="Hardware" 
            onClick={() => {setActiveTab("Hardware"); setViewingChild(null); setIsSidebarOpen(false);}} 
          />
          <SidebarBtn 
            active={activeTab === "Threshold"} 
            icon={<Thermometer size={20}/>} 
            label="Thresholds" 
            onClick={() => {setActiveTab("Threshold"); setViewingChild(null); setIsSidebarOpen(false);}} 
          />
        </nav>

        <div className="p-6 border-t border-slate-100">
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 w-full text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all font-semibold italic">
            <LogOut size={20} /> Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 lg:px-10 py-5 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <button className="lg:hidden p-2 bg-slate-100 rounded-lg" onClick={() => setIsSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500 font-medium">
              Admin <ChevronRight size={14} /> 
              <span className="text-slate-900 font-bold">{activeTab}</span>
              {viewingChild && (
                <> <ChevronRight size={14} /> <span className="text-blue-600 font-bold">{viewingChild.first_name}</span></>
              )}
            </div>
          </div>
          <div className="w-10 h-10 bg-blue-50 rounded-full border border-blue-100 flex items-center justify-center font-bold text-blue-600 shadow-sm">AD</div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 lg:p-10">
          <div className="max-w-7xl mx-auto">
            
            {activeTab === "Childs" ? (
              viewingChild ? (
                // VIEW: CHILD DETAILS
                <AdminChildDetails child={viewingChild} onBack={() => setViewingChild(null)} />
              ) : (
                // VIEW: TABLE LIST
                <>
                  <div className="mb-10">
                      <h3 className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">System Users</h3>
                      <p className="text-slate-500 mt-2">Manage security links for registered children.</p>
                  </div>

                  <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-x-auto">
                    <table className="w-full text-left min-w-[800px]">
                      <thead className="bg-slate-50/50 border-b border-slate-200 text-slate-400 uppercase text-[10px] font-black tracking-widest">
                        <tr>
                          <th className="px-8 py-6">Child Identity</th>
                          <th className="px-8 py-6 hidden md:table-cell">Contact Details</th>
                          <th className="px-8 py-6">Hardware Status</th>
                          <th className="px-8 py-6 text-center">Management</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {loading ? (
                          <tr><td colSpan="4" className="text-center py-20 text-slate-400">Syncing data...</td></tr>
                        ) : childs.map(child => (
                          <tr 
                            key={child.id} 
                            onClick={() => setViewingChild(child)} 
                            className="hover:bg-slate-50/50 transition-colors cursor-pointer group"
                          >
                            <td className="px-8 py-6">
                              <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center font-bold text-xl group-hover:bg-blue-600 transition-colors">
                                      {child.first_name?.charAt(0)}
                                  </div>
                                  <div>
                                      <div className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{child.first_name}</div>
                                      <div className="text-xs text-slate-400 lowercase">{child.email}</div>
                                  </div>
                              </div>
                            </td>
                            <td className="px-8 py-6 hidden md:table-cell">
                              <div className="text-sm font-semibold text-slate-600">{child.phone || "---"}</div>
                              <div className="text-[10px] text-slate-400 truncate max-w-[150px]">{child.address || "No address"}</div>
                            </td>
                            <td className="px-8 py-6">
                              {child.hardwares && child.hardwares.length > 0 ? (
                                child.hardwares.map(hw => (
                                  <div key={hw.id} className="flex items-center justify-between bg-blue-50 border border-blue-100 px-3 py-2 rounded-xl mb-1">
                                      <span className="text-[11px] font-black text-blue-700">{hw.hardware_id}</span>
                                      <button onClick={(e) => handleUnassign(e, hw.hardware_id)} className="p-1 text-red-400 hover:text-red-600 transition-colors" title="Disconnect">
                                          <Link2Off size={14} />
                                      </button>
                                  </div>
                                ))
                              ) : (
                                <span className="text-slate-300 italic text-xs flex items-center gap-1">
                                  <Link size={12} /> Disconnected
                                </span>
                              )}
                            </td>
                            <td className="px-8 py-6 text-center">
                              {child.hardwares && child.hardwares.length > 0 ? (
                                  <div className="inline-flex items-center gap-1.5 text-emerald-600 font-black text-[10px] tracking-tighter bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-100">
                                      <CheckCircle size={12} /> PROTECTED
                                  </div>
                              ) : (
                                  <button 
                                    onClick={(e) => openAssignModal(e, child)}
                                    className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-100 active:scale-95 flex items-center gap-2 mx-auto"
                                  >
                                    <Plus size={14} /> Assign Device
                                  </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )
            ) : activeTab === "Hardware" ? (
              <HardwareManagement />
            ) : (
              <ThresholdManagement />
            )}
          </div>
        </div>
      </main>

      {/* MODAL: ASSIGN DEVICE (Remains the same) */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-sm shadow-2xl border border-white animate-in zoom-in duration-200">
            <h3 className="text-2xl font-black text-slate-900 mb-2">Link Hardware</h3>
            <p className="text-slate-500 text-sm mb-6">Assigning to <span className="text-blue-600 font-bold">{selectedUser?.first_name}</span></p>
            
            <div className="space-y-4">
                <select 
                    className="w-full px-4 py-4 rounded-2xl border-2 border-slate-100 focus:border-blue-500 outline-none bg-slate-50 font-bold text-sm"
                    value={selectedHardware}
                    onChange={(e) => setSelectedHardware(e.target.value)}
                >
                    <option value="">Select a tracking ID...</option>
                    {availableHardware.map(hw => (
                        <option key={hw.id} value={hw.hardware_id}>{hw.device_name} ({hw.hardware_id})</option>
                    ))}
                </select>

                <div className="flex gap-2 pt-4">
                    <button onClick={() => setShowAssignModal(false)} className="flex-1 py-4 text-slate-400 font-bold text-sm">Cancel</button>
                    <button 
                        disabled={!selectedHardware}
                        onClick={handleAssign} 
                        className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-blue-100 disabled:opacity-30"
                    >
                        Confirm Link
                    </button>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper Component for Sidebar Buttons
const SidebarBtn = ({ active, icon, label, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-bold transition-all duration-200 ${
      active 
      ? "bg-blue-600 text-white shadow-xl shadow-blue-200" 
      : "text-slate-500 hover:bg-slate-50"
    }`}
  >
    {icon} {label}
  </button>
);

export default AdminDashboard;