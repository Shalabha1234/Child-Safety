import React, { useState, useEffect } from "react";
import { ArrowLeft, Shield, Bell, Clock, MapPin, Loader2, Activity, Thermometer, Radar,AlertCircle } from "lucide-react";
import { getAdminChildSafeZones, getAdminChildAlerts } from "../allApis/api";
import BackendMapTracker from "./BackendMapTracker"; // Assuming this is the file path

const AdminChildDetails = ({ child, onBack }) => {
  const [safeZones, setSafeZones] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTracker, setShowTracker] = useState(false);

  // Get the first hardware ID associated with this child
  const hardwareId = child.hardwares && child.hardwares.length > 0 ? child.hardwares[0].hardware_id : null;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [zonesRes, alertsRes] = await Promise.all([
          getAdminChildSafeZones(child.id),
          getAdminChildAlerts(child.id)
        ]);
        setSafeZones(zonesRes.data);
        setAlerts(alertsRes.data);
      } catch (err) {
        console.error("Error loading details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [child.id, hardwareId]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 gap-4">
      <Loader2 className="animate-spin text-blue-600" size={40} />
      <p className="text-slate-500 font-bold italic">Gathering intelligence...</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Live Tracker Modal/Overlay */}
      {showTracker && (
        <BackendMapTracker 
          childId={child.id} 
          onClose={() => setShowTracker(false)} 
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="p-3 bg-slate-100 hover:bg-slate-200 rounded-2xl transition-all">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-black text-slate-900">{child.first_name}'s Profile</h2>
            <p className="text-slate-500 text-sm font-medium">{child.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:block text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hardware Link</p>
            <p className="text-blue-600 font-mono font-bold">{hardwareId || "Unlinked"}</p>
          </div>

          {/* New Live Location Button */}
          <button 
            onClick={() => setShowTracker(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-2xl font-bold text-sm transition-all active:scale-95 shadow-lg shadow-blue-200"
          >
            <Radar size={18} className="animate-pulse" />
            Live Track
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Safe Zones Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 px-2">
            <Shield className="text-blue-600" size={18} />
            <h3 className="font-bold text-slate-800 uppercase text-xs tracking-wider">Assigned Safe Zones</h3>
          </div>
          {safeZones.length > 0 ? safeZones.map(zone => (
            <div key={zone.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-200 transition-all">
              <div className="flex justify-between items-start mb-2">
                <span className="font-bold text-slate-900">{zone.name}</span>
                <span className="bg-blue-50 text-blue-600 text-[10px] font-black px-2 py-1 rounded-md">{zone.radius}m</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
                <MapPin size={12} /> {zone.latitude.toFixed(4)}, {zone.longitude.toFixed(4)}
              </div>
            </div>
          )) : (
            <div className="bg-slate-50 border border-dashed border-slate-200 p-8 rounded-2xl text-center text-slate-400 text-xs italic">
              No zones configured for this user.
            </div>
          )}
        </div>

        {/* Alert History Column */}
        <div className="lg:col-span-2 space-y-4">
  <div className="flex items-center gap-2 px-2">
    <Bell className="text-red-500" size={18} />
    <h3 className="font-bold text-slate-800 uppercase text-xs tracking-wider">Activity History</h3>
  </div>
  <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
    {alerts.length > 0 ? (
      <div className="divide-y divide-slate-100">
        {alerts.map(alert => {
          const isSOS = alert.event_type === "SOS";
          const isExit = alert.event_type === "EXIT";

          return (
            <div key={alert.id} className="p-5 hover:bg-slate-50/80 transition-all">
              <div className="flex justify-between items-center mb-3">
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                  (isSOS || isExit) ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"
                }`}>
                  {/* Shows snapshot name for SOS, else movement labels */}
                  {isSOS ? alert.zone_name : (isExit ? "Left Zone" : "Entered Zone")}
                </span>
                <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                  <Clock size={12} /> {new Date(alert.created_at).toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {/* HIDE LOCATION SECTION IF SOS */}
                {!isSOS ? (
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-50 rounded-lg"><MapPin size={14} className="text-slate-400"/></div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase">Snapshot</p>
                      <p className="text-xs font-bold text-slate-700">{alert.zone_name || "N/A"}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-50 rounded-lg"><AlertCircle size={14} className="text-red-400"/></div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase">Status</p>
                      <p className="text-xs font-bold text-red-600">Critical Alert</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-50 rounded-lg"><Thermometer size={14} className="text-slate-400"/></div>
                  <div>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Temp</p>
                    <p className="text-xs font-bold text-slate-700">{alert.temperature}°C</p>
                  </div>
                </div>

                <div className="flex items-center justify-end text-[10px] text-slate-400 font-mono italic">
                  {alert.latitude?.toFixed(3)}, {alert.longitude?.toFixed(3)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    ) : (
      <div className="p-20 text-center text-slate-400 text-sm">
        <Activity size={32} className="mx-auto mb-3 opacity-20" />
        No security alerts found for this device.
      </div>
    )}
  </div>
</div>
      </div>
    </div>
  );
};

export default AdminChildDetails;