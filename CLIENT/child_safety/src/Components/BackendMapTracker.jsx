import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Radio, Navigation, Clock, Target, Thermometer, Shield, X } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getLiveLocation, getAdminChildLiveLocation } from "../allApis/api"; // ✅ Both APIs imported

// Marker Fix
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function MapAutoCenter({ coords, isAutoCenter }) {
  const map = useMap();
  useEffect(() => {
    if (coords.lat && coords.lng && isAutoCenter) {
      map.setView([coords.lat, coords.lng], map.getZoom(), { animate: true });
    }
  }, [coords, isAutoCenter, map]);
  return null;
}

const BackendMapTracker = ({ childId = null, onClose }) => {
  const [data, setData] = useState({ lat: 0, lng: 0, temp: 0, status: "", zone: "", time: "" });
  const [isAutoCenter, setIsAutoCenter] = useState(true);
  const [error, setError] = useState(null);

  const fetchLocation = async () => {
    try {
      let res;
      
      // ✅ LOGIC: If childId exists, use Admin API. Otherwise, use Parent API.
      if (childId) {
        res = await getAdminChildLiveLocation(childId);
      } else {
        res = await getLiveLocation();
      }

      setData({
        lat: parseFloat(res.data.latitude),
        lng: parseFloat(res.data.longitude),
        temp: res.data.temperature,
        status: res.data.status,
        zone: res.data.current_zone,
        time: new Date(res.data.last_updated).toLocaleTimeString()
      });
      setError(null);
    } catch (err) {
      setError("Waiting for hardware signal...");
      console.error("Tracking Error:", err);
    }
  };

  useEffect(() => {
    fetchLocation(); 
    const interval = setInterval(fetchLocation, 5000); 
    return () => clearInterval(interval);
  }, [childId]); // Re-fetch if childId changes

  return (
    <div className="fixed inset-0 z-[2000] bg-white flex flex-col animate-in fade-in duration-300">
      <header className="p-4 border-b border-slate-100 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <Navigation className="rotate-[-90deg] text-slate-600" size={20} />
          </button>
          <div>
            <h2 className="font-black text-slate-800 text-sm uppercase tracking-tight">
              {childId ? "Admin: Live Tracking" : "Live Tracking"}
            </h2>
            <div className="flex items-center gap-2">
               <span className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold uppercase">
                 <Radio size={10} className="animate-pulse" /> Signal Active
               </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsAutoCenter(!isAutoCenter)}
            className={`p-2.5 rounded-xl transition-all ${isAutoCenter ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}
          >
            <Target size={20} />
          </button>

          <button 
            onClick={onClose}
            className="p-2.5 bg-slate-100 text-slate-600 rounded-xl hover:bg-red-50 hover:text-red-500 transition-all active:scale-90"
          >
            <X size={20} />
          </button>
        </div>
      </header>

      <div className="flex-1 relative">
        {error && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1001] bg-amber-50 border border-amber-200 px-4 py-2 rounded-full text-xs font-bold text-amber-700 shadow-xl">
            {error}
          </div>
        )}
        
        <MapContainer center={[data.lat || 0, data.lng || 0]} zoom={15} className="h-full w-full">
          <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
          {data.lat !== 0 && (
            <Marker position={[data.lat, data.lng]} icon={DefaultIcon}>
              <Popup>Current Position</Popup>
            </Marker>
          )}
          <MapAutoCenter coords={data} isAutoCenter={isAutoCenter} />
        </MapContainer>

        <div className="absolute bottom-6 left-6 right-6 lg:left-auto lg:w-80 z-[1000] space-y-3">
          <div className={`px-4 py-3 rounded-2xl shadow-2xl border flex items-center justify-between backdrop-blur-lg ${data.status === 'Inside' ? 'bg-emerald-500/90 border-emerald-400 text-white' : 'bg-rose-500/90 border-rose-400 text-white'}`}>
             <div className="flex items-center gap-2">
               <Shield size={18} />
               <span className="text-xs font-black uppercase tracking-widest">{data.status}</span>
             </div>
             <span className="text-[10px] font-bold opacity-80">{data.zone || "Unknown Area"}</span>
          </div>

          <div className="bg-white/95 backdrop-blur-md p-5 rounded-[2rem] shadow-2xl border border-slate-200">
             <div className="grid grid-cols-2 gap-4">
               <div>
                 <p className="text-[10px] font-black text-slate-400 uppercase mb-1 flex items-center gap-1">
                   <Clock size={10}/> Last Sync
                 </p>
                 <p className="text-sm font-mono font-bold text-slate-800">{data.time || "--:--:--"}</p>
               </div>
               <div>
                 <p className="text-[10px] font-black text-slate-400 uppercase mb-1 flex items-center gap-1">
                   <Thermometer size={10}/> Ambient
                 </p>
                 <p className="text-sm font-mono font-bold text-slate-800">{data.temp}°C</p>
               </div>
             </div>
             <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-[10px] font-mono text-slate-400">
                <span>LAT: {data.lat.toFixed(4)}</span>
                <span>LNG: {data.lng.toFixed(4)}</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackendMapTracker;