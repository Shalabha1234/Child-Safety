import React, { useState, useEffect } from "react";
import {
  LogOut,
  ShieldCheck,
  Edit3,
  Key,
  Save,
  X,
  Loader2,
  Mail,
  MapPin,
  Calendar,
  Smartphone,
  User,
  Trash2,
  Cpu,
  Menu,
  Activity,
  Map,
  Bell,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast, Toaster } from "react-hot-toast";

import {
  getUserProfile,
  updateCustomerDetails,
  deleteUserAccount,
  getMyHardware,
  getParentAlerts,
} from "../allApis/api";

import SafeZoneManagement from "./SafeZoneManagement";
import ParentAlerts from "./ParentAlerts";
import BackendMapTracker from "./BackendMapTracker";

function UserDashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("profile");
  const [profile, setProfile] = useState(null);
  const [hardwareList, setHardwareList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [editData, setEditData] = useState({
    first_name: "",
    phone: "",
    address: "",
    dob: "",
  });

  const [showLiveTracker, setShowLiveTracker] = useState(false);
  const [hasNewAlert, setHasNewAlert] = useState(false);

  useEffect(() => {
    fetchDashboardData();

    const alertInterval = setInterval(checkNewAlerts, 10000);

    return () => clearInterval(alertInterval);
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);

    try {
      const [profileRes, hardwareRes] = await Promise.all([
        getUserProfile(),
        getMyHardware(),
      ]);

      setProfile(profileRes.data);
      setEditData(profileRes.data);
      setHardwareList(hardwareRes.data);

      checkNewAlerts();
    } catch (err) {
      console.error("Dashboard error:", err);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const checkNewAlerts = async () => {
    try {
      const res = await getParentAlerts();

      const unread = res.data.some((alert) => !alert.is_read);

      setHasNewAlert(unread);
    } catch (err) {
      console.error("Alert check failed:", err);
    }
  };

  const handleLogout = () => {
    sessionStorage.clear();
    navigate("/");
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      await updateCustomerDetails(editData);

      setIsEditing(false);

      toast.success("Profile updated successfully!");

      fetchDashboardData();
    } catch (err) {
      console.error("Update error:", err);

      toast.error("Update failed. Please try again.");
    }
  };

  const handleDelete = () => {
    toast(
      (t) => (
        <div className="flex flex-col gap-4 min-w-[280px]">
          <div>
            <p className="font-black text-red-600 text-sm">
              Delete Account?
            </p>

            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              This action cannot be undone. Your account and related data will
              be permanently deleted.
            </p>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-4 py-2 rounded-lg text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>

            <button
              onClick={async () => {
                toast.dismiss(t.id);

                const loadingToast = toast.loading("Deleting account...");

                try {
                  await deleteUserAccount();

                  toast.dismiss(loadingToast);
                  toast.success("Account deleted successfully");

                  sessionStorage.clear();

                  navigate("/");
                } catch (err) {
                  console.error("Delete account error:", err);

                  toast.dismiss(loadingToast);
                  toast.error("Failed to delete account.");
                }
              }}
              className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      ),
      {
        duration: Infinity,
        position: "top-center",
      }
    );
  };

  const handleAlertTabClick = () => {
    setActiveTab("alert");
    setHasNewAlert(false);
    setIsSidebarOpen(false);
  };

  if (loading) {
    return (
      <>
        <Toaster position="top-right" />

        <div className="h-screen flex items-center justify-center bg-slate-50">
          <Loader2
            className="animate-spin text-blue-600"
            size={40}
          />
        </div>
      </>
    );
  }

  return (
    <div className="h-screen w-full bg-[#F8FAFC] flex overflow-hidden font-sans relative">

      {/* TOAST NOTIFICATIONS */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
        }}
      />

      {/* MOBILE SIDEBAR OVERLAY */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50 w-64
          bg-white border-r border-slate-200
          flex flex-col shrink-0
          transition-transform duration-300 ease-in-out
          ${
            isSidebarOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }
        `}
      >
        {/* LOGO */}
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl">
              <ShieldCheck
                className="text-white"
                size={22}
              />
            </div>

            <span className="font-bold text-slate-800 text-lg">
              SafeGuard
            </span>
          </div>

          <button
            className="lg:hidden text-slate-400 hover:text-slate-600"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 px-4 space-y-2">

          <SidebarItem
            icon={<User size={18} />}
            label="Profile"
            active={activeTab === "profile"}
            onClick={() => {
              setActiveTab("profile");
              setIsSidebarOpen(false);
            }}
          />

          <SidebarItem
            icon={<Map size={18} />}
            label="Safe Zone"
            active={activeTab === "safezone"}
            onClick={() => {
              setActiveTab("safezone");
              setIsSidebarOpen(false);
            }}
          />

          {/* ALERT TAB */}
          <div className="relative">
            <SidebarItem
              icon={<Bell size={18} />}
              label="Alert"
              active={activeTab === "alert"}
              onClick={handleAlertTabClick}
            />

            {hasNewAlert && (
              <span className="absolute right-4 top-1/2 -translate-y-1/2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>

                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            )}
          </div>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">

        {/* HEADER */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 lg:px-8 shrink-0">

          <div className="flex items-center gap-4">

            <button
              className="lg:hidden p-2 text-slate-600 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>

            <h1 className="font-bold text-slate-700 hidden sm:block capitalize">
              {activeTab === "profile"
                ? "User Dashboard"
                : activeTab.replace(/([A-Z])/g, " $1")}
            </h1>
          </div>

          <button
            onClick={handleLogout}
            className="text-slate-400 hover:text-red-500 font-bold flex items-center gap-2 text-sm transition-colors px-3 py-2 rounded-lg"
          >
            <LogOut size={16} />

            <span className="hidden xs:inline">
              Logout
            </span>
          </button>
        </header>

        {/* SCROLLABLE CONTENT */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto bg-slate-50/50">

          <div className="w-full max-w-4xl mx-auto">

            {/* PROFILE TAB */}
            {activeTab === "profile" && (
              <div className="bg-white rounded-[1.5rem] lg:rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden animate-in fade-in duration-500">

                {/* COVER */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-20 lg:h-24 w-full" />

                <div className="p-5 lg:p-8 -mt-2">

                  {/* PROFILE HEADER */}
                  <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8">

                    <div className="space-y-4">

                      <h2 className="text-3xl lg:text-4xl font-black text-slate-800 tracking-tight capitalize">
                        {profile?.first_name}
                      </h2>

                      <div className="flex flex-wrap gap-2">

                        <Badge
                          icon={<Mail size={14} />}
                          text={profile?.email}
                          color="bg-blue-50 text-blue-600 border-blue-100"
                        />

                        <Badge
                          icon={<Smartphone size={14} />}
                          text={profile?.phone || "No Phone"}
                          color="bg-emerald-50 text-emerald-600 border-emerald-100"
                        />

                        <Badge
                          icon={<Calendar size={14} />}
                          text={profile?.dob || "No DOB"}
                          color="bg-orange-50 text-orange-600 border-orange-100"
                        />

                        <Badge
                          icon={<MapPin size={14} />}
                          text={profile?.address || "No Address"}
                          color="bg-purple-50 text-purple-600 border-purple-100"
                        />

                      </div>
                    </div>

                    {!isEditing ? (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-md w-full md:w-auto justify-center active:scale-95"
                      >
                        <Edit3 size={16} />

                        Edit Profile
                      </button>
                    ) : (
                      <button
                        onClick={() => setIsEditing(false)}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors self-end md:self-start"
                      >
                        <X size={28} />
                      </button>
                    )}
                  </div>

                  {/* EDIT PROFILE */}
                  {isEditing ? (
                    <form
                      onSubmit={handleUpdate}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 mt-8 animate-in fade-in slide-in-from-top-4 duration-300"
                    >

                      <Input
                        label="First Name"
                        value={editData.first_name}
                        onChange={(v) =>
                          setEditData({
                            ...editData,
                            first_name: v,
                          })
                        }
                      />

                      <Input
                        label="Phone Number"
                        value={editData.phone}
                        onChange={(v) =>
                          setEditData({
                            ...editData,
                            phone: v,
                          })
                        }
                      />

                      <Input
                        label="Date of Birth"
                        type="date"
                        value={editData.dob}
                        onChange={(v) =>
                          setEditData({
                            ...editData,
                            dob: v,
                          })
                        }
                      />

                      <Input
                        label="Residential Address"
                        value={editData.address}
                        onChange={(v) =>
                          setEditData({
                            ...editData,
                            address: v,
                          })
                        }
                      />

                      <button
                        type="submit"
                        className="sm:col-span-2 mt-4 bg-blue-600 text-white font-bold py-4 rounded-xl flex justify-center items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-[0.98]"
                      >
                        <Save size={18} />

                        Update Details
                      </button>
                    </form>
                  ) : (

                    /* PROFILE VIEW */
                    <div className="mt-8 space-y-8">

                      {/* HARDWARE */}
                      {hardwareList && hardwareList.length > 0 ? (

                        <div className="pt-8 border-t border-slate-100">

                          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-5 flex items-center gap-2">
                            <Cpu
                              size={14}
                              className="text-blue-500"
                            />

                            Linked Security Hardware
                          </h3>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                            {hardwareList.map((hw) => (

                              <div
                                key={hw.id}
                                className="p-4 rounded-2xl border border-slate-100 bg-white hover:border-blue-200 hover:shadow-md transition-all flex items-center justify-between group"
                              >

                                <div className="flex items-center gap-4">

                                  <div className="p-3 bg-blue-50 rounded-xl text-blue-600 group-hover:scale-110 transition-transform">
                                    <Smartphone size={20} />
                                  </div>

                                  <div>

                                    <p className="text-sm font-bold text-slate-800">
                                      {hw.device_name}
                                    </p>

                                    <p className="text-[10px] font-mono text-slate-400 uppercase tracking-tight">
                                      {hw.hardware_id}
                                    </p>

                                  </div>
                                </div>

                                <button
                                  onClick={() =>
                                    setShowLiveTracker(true)
                                  }
                                  className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full text-[10px] font-black hover:bg-emerald-600 hover:text-white transition-all active:scale-95 shadow-sm"
                                >
                                  <Activity
                                    size={10}
                                    className="animate-pulse"
                                  />

                                  LIVE
                                </button>

                              </div>
                            ))}
                          </div>
                        </div>

                      ) : (

                        <div className="pt-8 border-t border-slate-100">
                          <p className="text-center text-slate-400 text-sm italic">
                            No hardware devices currently assigned.
                          </p>
                        </div>
                      )}

                      {/* SECURITY SECTION */}
                      <div className="pt-8 border-t border-slate-100 space-y-4">

                        {/* CHANGE PASSWORD */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors">

                          <div className="flex items-center gap-3">

                            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                              <Key size={20} />
                            </div>

                            <div>
                              <p className="text-sm font-bold text-slate-700">
                                Security & Credentials
                              </p>

                              <p className="text-xs text-slate-400">
                                Update your account password
                              </p>
                            </div>

                          </div>

                          <button
                            onClick={() =>
                              navigate("/change-password")
                            }
                            className="w-full sm:w-auto px-6 py-2.5 text-blue-600 bg-white border border-blue-100 rounded-xl text-xs font-bold hover:bg-blue-600 hover:text-white transition-all"
                          >
                            Change Password
                          </button>

                        </div>

                        {/* DELETE ACCOUNT */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl hover:bg-red-50 transition-colors">

                          <div className="flex items-center gap-3">

                            <div className="p-2 bg-red-50 rounded-lg text-red-500">
                              <Trash2 size={20} />
                            </div>

                            <div>
                              <p className="text-sm font-bold text-red-600">
                                Danger Zone
                              </p>

                              <p className="text-xs text-slate-400">
                                Permanently delete your account
                              </p>
                            </div>

                          </div>

                          <button
                            onClick={handleDelete}
                            className="w-full sm:w-auto px-6 py-2.5 text-red-500 bg-white border border-red-100 rounded-xl text-xs font-bold hover:bg-red-600 hover:text-white transition-all"
                          >
                            Delete Account
                          </button>

                        </div>

                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SAFE ZONE */}
            {activeTab === "safezone" && (
              <SafeZoneManagement />
            )}

            {/* ALERTS */}
            {activeTab === "alert" && (
              <ParentAlerts />
            )}

          </div>
        </main>
      </div>

      {/* LIVE TRACKER */}
      {showLiveTracker && (
        <BackendMapTracker
          onClose={() => setShowLiveTracker(false)}
        />
      )}

    </div>
  );
}

/* SIDEBAR ITEM */
const SidebarItem = ({
  icon,
  label,
  active,
  onClick,
}) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${
      active
        ? "bg-blue-50 text-blue-600"
        : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
    }`}
  >
    {icon}

    {label}
  </button>
);

/* BADGE */
const Badge = ({
  icon,
  text,
  color,
}) => (
  <span
    className={`flex items-center gap-2 text-[11px] lg:text-[12px] font-bold px-4 py-2 rounded-full border ${color} transition-transform hover:scale-105 cursor-default`}
  >
    {icon}

    {text}
  </span>
);

/* INPUT */
const Input = ({
  label,
  value,
  onChange,
  type = "text",
}) => (
  <div className="space-y-2">

    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">
      {label}
    </label>

    <input
      type={type}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3.5 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all shadow-sm"
    />

  </div>
);

export default UserDashboard;