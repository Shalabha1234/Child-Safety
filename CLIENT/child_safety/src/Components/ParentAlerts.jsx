import React, { useState, useEffect } from "react";
import { Bell, Clock, MapPin, Thermometer, ChevronRight, ArrowLeft, Loader2, CheckCheck, AlertCircle, Trash2 } from "lucide-react";
// Added clearAllParentAlerts to imports
import { getParentAlerts, MarkAlertsRead, clearAllParentAlerts } from "../allApis/api"; 

const ParentAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const res = await getParentAlerts();
      setAlerts(res.data);
    } catch (err) {
      console.error("Alert fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await MarkAlertsRead(id);
      fetchAlerts(); 
    } catch (err) {
      console.error("Error marking alert as read", err);
    }
  };

  // NEW: Handler to clear all alerts
  const handleClearAll = async () => {
    if (window.confirm("Are you sure you want to delete all alert history?")) {
      try {
        await clearAllParentAlerts();
        setAlerts([]); // Clear local state immediately
        setShowHistory(false); // Return to main view
      } catch (err) {
        console.error("Error clearing alerts", err);
      }
    }
  };

  const displayedAlerts = showHistory ? alerts : alerts.slice(0, 4);

  if (loading) return (
    <div className="flex justify-center p-12">
      <Loader2 className="animate-spin text-blue-600" size={32} />
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
            <Bell size={20} />
          </div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight">
            {showHistory ? "Alert History" : "Recent Activity"}
          </h2>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Show Clear All button only in History view if alerts exist */}
          {showHistory && alerts.length > 0 && (
            <button 
              onClick={handleClearAll}
              className="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors"
            >
              <Trash2 size={14} /> Clear All
            </button>
          )}

          {!showHistory && alerts.length > 4 && (
            <button 
              onClick={() => setShowHistory(true)}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 group"
            >
              View History <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          )}
          
          {showHistory && (
            <button 
              onClick={() => setShowHistory(false)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1"
            >
              <ArrowLeft size={14} /> Back
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-4">
        {displayedAlerts.length > 0 ? (
          displayedAlerts.map((alert) => {
            const isSOS = alert.event_type === "SOS";
            const isExit = alert.event_type === "EXIT";

            return (
              <div 
                key={alert.id} 
                className={`p-5 rounded-2xl border transition-all hover:shadow-md bg-white ${
                  (isSOS || isExit) ? "border-red-100" : "border-emerald-100"
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-2 items-center">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      (isSOS || isExit) 
                        ? "bg-red-50 text-red-600" 
                        : "bg-emerald-50 text-emerald-600"
                    }`}>
                      {isSOS ? alert.zone_name : (isExit ? "Movement: Left Zone" : "Movement: Entered Zone")}
                    </span>
                    
                    {!alert.is_read && (
                      <button 
                        onClick={() => handleMarkAsRead(alert.id)}
                        className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-500 transition-colors text-[9px] font-bold uppercase tracking-tighter"
                      >
                        <CheckCheck size={12} /> Mark Read
                      </button>
                    )}
                  </div>

                  <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                    <Clock size={12} /> {new Date(alert.created_at).toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {!isSOS ? (
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-50 rounded-lg text-slate-500"><MapPin size={16}/></div>
                      <div>
                        <p className="text-[9px] uppercase font-bold text-slate-400">Location</p>
                        <p className="text-sm font-bold text-slate-700">{alert.zone_name}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-50 rounded-lg text-red-500"><AlertCircle size={16}/></div>
                      <div>
                        <p className="text-[9px] uppercase font-bold text-slate-400">Alert Detail</p>
                        <p className="text-sm font-bold text-red-700">{alert.zone_name}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-50 rounded-lg text-slate-500"><Thermometer size={16}/></div>
                    <div>
                      <p className="text-[9px] uppercase font-bold text-slate-400">Environment</p>
                      <p className="text-sm font-bold text-slate-700">{alert.temperature}°C</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono mt-auto ml-auto">
                     {alert.latitude?.toFixed(4)}, {alert.longitude?.toFixed(4)}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200">
            <p className="text-slate-400 text-sm">No activity recorded yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParentAlerts;