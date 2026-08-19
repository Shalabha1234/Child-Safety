import React, { useState, useEffect } from "react";
import { getSystemThreshold, updateSystemThreshold } from "../allApis/api";
import { Thermometer, Save, RefreshCw, AlertTriangle } from "lucide-react";
import { toast } from "react-hot-toast";

const ThresholdManagement = () => {
  const [data, setData] = useState({ min_temperature: 35.0, max_temperature: 38.0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchThreshold();
  }, []);

  const fetchThreshold = async () => {
    try {
      const res = await getSystemThreshold();
      setData(res.data);
    } catch (err) {
      toast.error("Failed to load thresholds");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSystemThreshold(data);
      toast.success("Safety thresholds updated");
    } catch (err) {
      toast.error("Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-10 text-center text-slate-400">Loading configurations...</div>;

  return (
    <div className="max-w-2xl">
      <div className="mb-10">
        <h3 className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">System Thresholds</h3>
        <p className="text-slate-500 mt-2">Set the global temperature safety boundaries for all tracking devices.</p>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-8 lg:p-12">
        <div className="flex items-center gap-4 mb-8 bg-amber-50 p-4 rounded-2xl border border-amber-100">
          <AlertTriangle className="text-amber-600" size={24} />
          <p className="text-sm text-amber-800 font-medium">
            Changes here affect real-time alert triggering for all connected hardware.
          </p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Min Temp (°C)</label>
              <div className="relative">
                <Thermometer className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="number"
                  step="0.1"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-500 outline-none font-bold transition-all"
                  value={data.min_temperature}
                  onChange={(e) => setData({ ...data, min_temperature: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Max Temp (°C)</label>
              <div className="relative">
                <Thermometer className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="number"
                  step="0.1"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-500 outline-none font-bold transition-all"
                  value={data.max_temperature}
                  onChange={(e) => setData({ ...data, max_temperature: e.target.value })}
                />
              </div>
            </div>
          </div>

          <button
            disabled={saving}
            className="w-full mt-4 bg-slate-900 text-white py-5 rounded-2xl font-black text-lg hover:bg-blue-600 transition-all flex items-center justify-center gap-3 shadow-xl hover:shadow-blue-200 disabled:opacity-50"
          >
            {saving ? <RefreshCw className="animate-spin" size={20} /> : <Save size={20} />}
            {saving ? "Updating..." : "Save Configuration"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ThresholdManagement;