import axios from "axios";

const BASE_URL = "https://child-safety-us4x.onrender.com";

const api = axios.create({
  baseURL: BASE_URL,
});

// Login API
export const loginUser = (data) => api.post("/login/", data);

// Register Child API
export const registerChild = (data) => api.post("/child/", data, {
  headers: { "Content-Type": "application/json" },
});

// Request OTP
export const requestOTP = (emailData) => 
    api.post("/forgot-password/request-otp/", emailData);

// Confirm and Reset Password
export const resetPassword = (resetData) => 
    api.post("/forgot-password/confirm/", resetData);

export const getUserProfile = async () => {
  const token = sessionStorage.getItem("token");
  return axios.get(`${BASE_URL}/child-prof/`, {
    headers: {
      Authorization: `Token ${token}`,
    },
  });
};

export const updateCustomerDetails = (data) => {
  const token = sessionStorage.getItem("token");

  return axios.put(`${BASE_URL}/child-prof/`, data, {
    headers: {
      Authorization: `Token ${token}`,
      "Content-Type": "application/json",
    },
  });
};

// Add these to your src/allApis/api.js
export const requestChangePasswordOTP = (data) => {
  const token = sessionStorage.getItem("token");
  return axios.post(`${BASE_URL}/change-password/request-otp/`, data, {
    headers: { Authorization: `Token ${token}` },
  });
};

export const confirmChangePassword = (data) => {
  const token = sessionStorage.getItem("token");
  return axios.post(`${BASE_URL}/change-password/confirm/`, data, {
    headers: { Authorization: `Token ${token}` },
  });
};


export const deleteUserAccount = () => {
  const token = sessionStorage.getItem("token");
  return axios.delete(`${BASE_URL}/child-prof/`, {
    headers: {
      Authorization: `Token ${token}`,
    },
  });
};

export const getChilds = async () => {
  const token = sessionStorage.getItem("token");
  return axios.get(`${BASE_URL}/admin-childs/`, {
    headers: {
      Authorization: `Token ${token}`,
    },
  });
};

// --- Admin Hardware APIs ---

// View All Hardware
export const getAdminHardware = () => {
  const token = sessionStorage.getItem("token");
  return api.get("/admin-hardware/", {
    headers: { Authorization: `Token ${token}` },
  });
};

// Add New Hardware
export const addHardware = (data) => {
  const token = sessionStorage.getItem("token");
  return api.post("/admin-hardware/", data, {
    headers: { Authorization: `Token ${token}` },
  });
};

// Delete Hardware
export const deleteHardware = (id) => {
  const token = sessionStorage.getItem("token");
  return api.delete(`/admin-hardware-delete/${id}/`, {
    headers: { Authorization: `Token ${token}` },
  });
};

// Search Student by Email or Phone
export const searchStudent = (searchData) => {
  const token = sessionStorage.getItem("token");
  return api.post("/admin-search-student/", searchData, {
    headers: { Authorization: `Token ${token}` },
  });
};

// Get Hardware that is not yet assigned
export const getAvailableHardware = () => {
  const token = sessionStorage.getItem("token");
  return api.get("/admin-available-hardware/", {
    headers: { Authorization: `Token ${token}` },
  });
};

// Assign Hardware to a User
export const assignHardware = (data) => {
  const token = sessionStorage.getItem("token");
  return api.post("/admin-assign-hardware/", data, {
    headers: { Authorization: `Token ${token}` },
  });
};

// Unassign Hardware from a User
export const unassignHardware = (data) => {
  const token = sessionStorage.getItem("token");
  return api.post("/admin-unassign-hardware/", data, {
    headers: { Authorization: `Token ${token}` },
  });
};

export const getMyHardware = async () => {
  const token = sessionStorage.getItem("token");
  return axios.get(`${BASE_URL}/my-hardware/`, {
    headers: {
      Authorization: `Token ${token}`,
    },
  });
};

// Ensure these match your actual backend URL structure
export const getSafeZones = () => {
  const token = sessionStorage.getItem("token");
  return axios.get(`${BASE_URL}/safe-zone/`, {
    headers: { Authorization: `Token ${token}` },
  });
};

export const setSafeZone = (data) => {
  const token = sessionStorage.getItem("token");
  return axios.post(`${BASE_URL}/safe-zone/`, data, {
    headers: { Authorization: `Token ${token}` },
  });
};

export const editSafeZone = (id, data) => {
  const token = sessionStorage.getItem("token");
  // Note: ensure your urls.py supports /safe-zone/<id>/
  return axios.put(`${BASE_URL}/safezones/${id}/`, data, {
    headers: { Authorization: `Token ${token}` },
  });
};

export const deleteSafeZone = (id) => {
  const token = sessionStorage.getItem("token");
  return axios.delete(`${BASE_URL}/safezones/${id}/`, {
    headers: { Authorization: `Token ${token}` },
  });
};

export const getLiveLocation = () => {
  const token = sessionStorage.getItem("token");
  return axios.get(`${BASE_URL}/live-location/`, {
    headers: { Authorization: `Token ${token}` },
  });
};

export const getParentAlerts = async () => {
  const token = sessionStorage.getItem("token");
  return axios.get(`${BASE_URL}/alerts/`, {
    headers: {
      Authorization: `Token ${token}`,
    },
  });
};

export const MarkAlertsRead = (id) => {
  const token = sessionStorage.getItem("token");
  return axios.patch(`${BASE_URL}/alerts-read/${id}/`, {}, {
    headers: { Authorization: `Token ${token}` },
  });
};

// Fetch safezones for a specific child (Admin Only)
export const getAdminChildSafeZones = (id) => {
  const token = sessionStorage.getItem("token");
  return axios.get(`${BASE_URL}/admin-child-safezones/${id}/`, {
    headers: { Authorization: `Token ${token}` },
  });
};

// Fetch alert history for a specific hardware ID (Admin Only)
export const getAdminChildAlerts = (id) => {
  const token = sessionStorage.getItem("token");
  return axios.get(`${BASE_URL}/admin-alerts/${id}/`, {
    headers: { Authorization: `Token ${token}` },
  });
};

export const getAdminChildLiveLocation = (id) => {
  const token = sessionStorage.getItem("token");

  return axios.get(`${BASE_URL}/admin-live-location/${id}/`, {
    headers: {
      Authorization: `Token ${token}`,
    },
  });
};



export const getSystemThreshold = () => {
    const token = sessionStorage.getItem("token");
    return axios.get(`${BASE_URL}/threshold/`, {
        headers: { Authorization: `Token ${token}` }
    });
};

export const updateSystemThreshold = (data) => {
    const token = sessionStorage.getItem("token");
    return axios.put(`${BASE_URL}/threshold-update/`, data, { // Axios sends JSON by default
        headers: { 
            Authorization: `Token ${token}`,
            "Content-Type": "application/json" // Explicitly tell Django it's JSON
        }
    });
};

export const clearAllParentAlerts = () => {
  const token = sessionStorage.getItem("token");
  return axios.delete(`${BASE_URL}/alerts-clear-all/`, {
    headers: {
      Authorization: `Token ${token}`,
    },
  });
};


export default api;