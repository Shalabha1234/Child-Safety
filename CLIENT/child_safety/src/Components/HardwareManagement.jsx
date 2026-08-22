import React, { useEffect, useState } from "react";
import {
  getAdminHardware,
  addHardware,
  deleteHardware,
} from "../allApis/api";
import {
  PlusCircle,
  Trash2,
  User,
  Smartphone,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";
import ConfirmDialog from "./ConfirmDialog";

const HardwareManagement = () => {
  const [hardware, setHardware] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);

  const [newHardware, setNewHardware] = useState({
    hardware_id: "",
    device_name: "",
  });

  // Delete confirmation dialog
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedHardwareId, setSelectedHardwareId] = useState(null);

  useEffect(() => {
    loadHardware();
  }, []);

  const loadHardware = async () => {
    setLoading(true);

    try {
      const res = await getAdminHardware();
      setHardware(res.data);
    } catch (err) {
      console.error("Failed to load hardware:", err);
      toast.error("Failed to load hardware");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();

    try {
      await addHardware(newHardware);

      toast.success("Hardware registered successfully");

      setShowAddModal(false);

      setNewHardware({
        hardware_id: "",
        device_name: "",
      });

      loadHardware();
    } catch (err) {
      console.error("Error adding device:", err);
      toast.error("Error adding device");
    }
  };

  // Open custom confirmation dialog
  const handleDeleteClick = (id) => {
    setSelectedHardwareId(id);
    setShowDeleteDialog(true);
  };

  // Actually delete the device
  const handleConfirmDelete = async () => {
    if (!selectedHardwareId) return;

    try {
      await deleteHardware(selectedHardwareId);

      toast.success("Device deleted");

      setShowDeleteDialog(false);
      setSelectedHardwareId(null);

      loadHardware();
    } catch (err) {
      console.error("Delete failed:", err);
      toast.error("Delete failed");
    }
  };

  // Close confirmation dialog
  const handleCancelDelete = () => {
    setShowDeleteDialog(false);
    setSelectedHardwareId(null);
  };

  return (
    <div className="p-4 md:p-10 max-w-7xl mx-auto">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Hardware Inventory
          </h3>

          <p className="text-slate-500 text-sm md:text-base">
            Manage and track all security devices.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 font-bold active:scale-95"
        >
          <PlusCircle size={20} />
          Add Hardware
        </button>
      </div>

      {/* HARDWARE TABLE */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>

          <p className="text-slate-400 font-medium animate-pulse">
            Fetching inventory...
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[700px]">

              <thead className="bg-slate-50/50 border-b border-slate-200 text-slate-400 uppercase text-[10px] font-black tracking-widest">
                <tr>
                  <th className="px-8 py-5">
                    Device Info
                  </th>

                  <th className="px-8 py-5">
                    Assigned To
                  </th>

                  <th className="px-8 py-5">
                    Status
                  </th>

                  <th className="px-8 py-5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {hardware.length > 0 ? (
                  hardware.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/50 transition-colors group"
                    >

                      {/* DEVICE INFO */}
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">

                          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                            <Smartphone size={18} />
                          </div>

                          <div>
                            <div className="font-bold text-slate-900">
                              {item.device_name || "Unknown Device"}
                            </div>

                            <div className="text-xs font-mono text-slate-400">
                              {item.hardware_id}
                            </div>
                          </div>

                        </div>
                      </td>

                      {/* ASSIGNED USER */}
                      <td className="px-8 py-6">

                        {item.is_assigned ? (
                          <div className="flex items-center gap-2">

                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                              <User size={14} />
                            </div>

                            <div>
                              <div className="text-sm font-bold text-slate-800">
                                {item.user_name || "Unknown Name"}
                              </div>

                              <div className="text-[10px] text-slate-400 font-medium uppercase">
                                ID: {item.user}
                              </div>
                            </div>

                          </div>
                        ) : (
                          <span className="text-slate-300 italic text-xs flex items-center gap-1">
                            <X size={12} />
                            Not Assigned
                          </span>
                        )}

                      </td>

                      {/* STATUS */}
                      <td className="px-8 py-6">

                        <span
                          className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest border ${
                            item.is_assigned
                              ? "bg-amber-50 text-amber-600 border-amber-100"
                              : "bg-emerald-50 text-emerald-600 border-emerald-100"
                          }`}
                        >
                          {item.is_assigned
                            ? "ASSIGNED"
                            : "AVAILABLE"}
                        </span>

                      </td>

                      {/* DELETE */}
                      <td className="px-8 py-6 text-right">

                        <button
                          onClick={() => handleDeleteClick(item.id)}
                          className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                          title="Delete Device"
                        >
                          <Trash2 size={20} />
                        </button>

                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="4"
                      className="text-center py-20 text-slate-400 font-medium"
                    >
                      No hardware found in inventory.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD HARDWARE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">

          <div className="bg-white rounded-[2.5rem] p-8 md:p-10 w-full max-w-md shadow-2xl border border-white/20 animate-in zoom-in duration-200">

            <div className="flex justify-between items-center mb-8">

              <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                Register Device
              </h3>

              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X />
              </button>

            </div>

            <form
              onSubmit={handleAdd}
              className="space-y-5"
            >

              {/* HARDWARE ID */}
              <div>

                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">
                  Hardware serial ID
                </label>

                <input
                  required
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all font-bold text-slate-700"
                  placeholder="e.g. HW-8820"
                  value={newHardware.hardware_id}
                  onChange={(e) =>
                    setNewHardware({
                      ...newHardware,
                      hardware_id: e.target.value,
                    })
                  }
                />

              </div>

              {/* DEVICE NAME */}
              <div>

                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">
                  Device Nickname
                </label>

                <input
                  required
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all font-bold text-slate-700"
                  placeholder="e.g. Kid-Tracker V1"
                  value={newHardware.device_name}
                  onChange={(e) =>
                    setNewHardware({
                      ...newHardware,
                      device_name: e.target.value,
                    })
                  }
                />

              </div>

              {/* BUTTONS */}
              <div className="flex flex-col sm:flex-row gap-3 pt-6">

                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="order-2 sm:order-1 flex-1 py-4 text-slate-400 font-bold hover:text-slate-600 transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="order-1 sm:order-2 flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
                >
                  Save Device
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* CUSTOM DELETE CONFIRMATION */}
      <ConfirmDialog
        open={showDeleteDialog}
        title="Delete Device"
        message="Are you sure you want to delete this device? This action cannot be undone."
        confirmText="Delete Device"
        cancelText="Cancel"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />

    </div>
  );
};

export default HardwareManagement;