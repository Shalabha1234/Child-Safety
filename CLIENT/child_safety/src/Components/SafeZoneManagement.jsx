import React, { useState, useEffect } from "react";
import {
  MapPin,
  Plus,
  Trash2,
  Edit2,
  Save,
  X,
  Navigation,
  Layers,
  ChevronRight,
  Loader2,
  Info,
} from "lucide-react";

import { toast } from "react-hot-toast";

import {
  getSafeZones,
  setSafeZone,
  editSafeZone,
  deleteSafeZone,
} from "../allApis/api";

import ConfirmDialog from "./ConfirmDialog";

const SafeZoneManagement = () => {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Delete confirmation dialog
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedZoneId, setSelectedZoneId] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    latitude: "",
    longitude: "",
    radius: "",
  });

  useEffect(() => {
    fetchZones();
  }, []);

  const fetchZones = async () => {
    try {
      const res = await getSafeZones();
      setZones(res.data);
    } catch (err) {
      console.error("Error fetching zones:", err);
      toast.error("Failed to load safe zones");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await editSafeZone(editingId, formData);
        toast.success("Safe zone updated successfully");
      } else {
        await setSafeZone(formData);
        toast.success("Safe zone created successfully");
      }

      resetForm();
      fetchZones();
    } catch (err) {
      console.error("Safe zone action failed:", err);
      toast.error("Action failed. Please try again.");
    }
  };

  const handleEdit = (zone) => {
    setEditingId(zone.id);

    setFormData({
      name: zone.name,
      latitude: zone.latitude,
      longitude: zone.longitude,
      radius: zone.radius,
    });

    setIsAdding(true);
  };

  // Open delete confirmation
  const handleDeleteClick = (id) => {
    setSelectedZoneId(id);
    setShowDeleteDialog(true);
  };

  // Actually delete the safe zone
  const handleConfirmDelete = async () => {
    if (!selectedZoneId) return;

    try {
      await deleteSafeZone(selectedZoneId);

      toast.success("Safe zone deleted");

      setShowDeleteDialog(false);
      setSelectedZoneId(null);

      fetchZones();
    } catch (err) {
      console.error("Delete failed:", err);
      toast.error("Delete failed");
    }
  };

  // Cancel delete
  const handleCancelDelete = () => {
    setShowDeleteDialog(false);
    setSelectedZoneId(null);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      latitude: "",
      longitude: "",
      radius: "",
    });

    setIsAdding(false);
    setEditingId(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2
          className="animate-spin text-blue-600"
          size={32}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">

        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">
            Safe Zones
          </h2>

          <p className="text-slate-500 text-sm">
            Define authorized perimeters for your devices.
          </p>
        </div>

        {!isAdding && zones.length < 3 && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95"
          >
            <Plus size={18} />
            Add New Zone
          </button>
        )}

      </div>

      {/* ADD / EDIT FORM */}
      {isAdding && (
        <div className="bg-white rounded-2xl border-2 border-blue-100 shadow-sm overflow-hidden transition-all">

          {/* FORM HEADER */}
          <div className="bg-blue-50 px-6 py-3 border-b border-blue-100 flex justify-between items-center">

            <span className="text-blue-700 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <Navigation size={16} />

              {editingId
                ? "Edit Perimeter"
                : "New Perimeter"}
            </span>

            <button
              onClick={resetForm}
              className="text-blue-400 hover:text-blue-600"
            >
              <X size={20} />
            </button>

          </div>

          {/* FORM */}
          <form
            onSubmit={handleSubmit}
            className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >

            {/* ZONE NAME */}
            <div className="md:col-span-2">

              <Label>
                Zone Name
              </Label>

              <Input
                placeholder="e.g. Home, School, Park"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
                required
              />

            </div>

            {/* LATITUDE */}
            <div>

              <Label>
                Latitude
              </Label>

              <Input
                type="number"
                step="any"
                placeholder="0.0000"
                value={formData.latitude}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    latitude: e.target.value,
                  })
                }
                required
              />

            </div>

            {/* LONGITUDE */}
            <div>

              <Label>
                Longitude
              </Label>

              <Input
                type="number"
                step="any"
                placeholder="0.0000"
                value={formData.longitude}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    longitude: e.target.value,
                  })
                }
                required
              />

            </div>

            {/* RADIUS */}
            <div>

              <Label>
                Radius (meters)
              </Label>

              <Input
                type="number"
                step="any"
                placeholder="Radius"
                value={formData.radius}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    radius: e.target.value,
                  })
                }
                required
              />

            </div>

            {/* SUBMIT */}
            <div className="md:col-span-2 pt-2">

              <button
                type="submit"
                className="w-full bg-slate-900 text-white font-bold py-3.5 rounded-xl flex justify-center items-center gap-2 hover:bg-slate-800 transition-all active:scale-[0.98]"
              >
                <Save size={18} />

                {editingId
                  ? "Update Safe Zone"
                  : "Create Safe Zone"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* ZONES LIST */}
      <div className="grid grid-cols-1 gap-4">

        {zones.length > 0 ? (

          zones.map((zone) => (

            <div
              key={zone.id}
              className="group bg-white p-5 rounded-2xl border border-slate-100 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >

              {/* ZONE INFORMATION */}
              <div className="flex items-center gap-4">

                <div className="p-4 bg-slate-50 rounded-2xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <Layers size={24} />
                </div>

                <div>

                  <h4 className="font-black text-slate-800 text-lg flex items-center gap-2">

                    {zone.name}

                    <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded text-[10px] font-black uppercase">
                      Active
                    </span>

                  </h4>

                  <div className="flex items-center gap-3 mt-1 text-slate-400 text-xs font-medium">

                    <span className="flex items-center gap-1">
                      <MapPin size={12} />

                      {Number(zone.latitude).toFixed(4)},{" "}
                      {Number(zone.longitude).toFixed(4)}
                    </span>

                    <span className="flex items-center gap-1">
                      <Navigation size={12} />

                      {zone.radius}m Radius
                    </span>

                  </div>

                </div>
              </div>

              {/* ACTIONS */}
              <div className="flex items-center gap-2 border-t sm:border-t-0 pt-3 sm:pt-0">

                {/* EDIT */}
                <button
                  onClick={() => handleEdit(zone)}
                  className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                  title="Edit Safe Zone"
                >
                  <Edit2 size={18} />
                </button>

                {/* DELETE */}
                <button
                  onClick={() =>
                    handleDeleteClick(zone.id)
                  }
                  className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  title="Delete Safe Zone"
                >
                  <Trash2 size={18} />
                </button>

                <div className="ml-2 h-8 w-px bg-slate-100 hidden sm:block" />

                <ChevronRight
                  className="text-slate-300 hidden sm:block"
                  size={20}
                />

              </div>

            </div>

          ))

        ) : (

          !isAdding && (
            <div className="text-center py-16 bg-white rounded-[2rem] border border-dashed border-slate-200">

              <div className="inline-flex p-4 bg-slate-50 rounded-full text-slate-300 mb-4">
                <MapPin size={32} />
              </div>

              <p className="text-slate-500 font-bold">
                No safe zones established yet.
              </p>

              <p className="text-slate-400 text-sm mt-1">
                Add up to 3 zones to protect your devices.
              </p>

            </div>
          )

        )}

      </div>

      {/* INFO BOX */}
      <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 flex items-start gap-3">

        <Info
          className="text-blue-500 shrink-0 mt-0.5"
          size={18}
        />

        <p className="text-[12px] text-blue-700 leading-relaxed">
          <b>Pro Tip:</b> Safe zones trigger instant alerts
          to your phone whenever a device crosses the
          defined boundary. We recommend a radius of at
          least 100m to account for GPS drift.
        </p>

      </div>

      {/* DELETE CONFIRMATION */}
      <ConfirmDialog
        open={showDeleteDialog}
        title="Delete Safe Zone"
        message="Are you sure you want to remove this safe zone? This action cannot be undone."
        confirmText="Delete Zone"
        cancelText="Cancel"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />

    </div>
  );
};

/* -------------------------------- */
/* INTERNAL HELPER COMPONENTS       */
/* -------------------------------- */

const Label = ({ children }) => (
  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">
    {children}
  </label>
);

const Input = (props) => (
  <input
    {...props}
    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all"
  />
);

export default SafeZoneManagement;