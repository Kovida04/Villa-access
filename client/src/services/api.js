import axios from "axios";

const API = axios.create({ baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api" });

API.interceptors.request.use((req) => {
  const userId = localStorage.getItem("userId");
  const role = localStorage.getItem("role");
  if (userId) {
    req.headers.userid = userId;
  }
  if (role) {
    req.headers.role = role;
  }
  return req;
});

export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);
export const getVendorCategories = () => API.get("/auth/categories");
export const getVilla = (userId) => API.get("/villa", { headers: { userid: userId } });
export const requestAccess = (data, userId) => API.post("/access/request", data, { headers: { userid: userId } });
export const getPendingRequests = (userId) => API.get("/access/requests", { headers: { userid: userId } });
export const getPastRequests = () => API.get("/access/past");
export const reviewRequest = (data, userId) => API.put("/access/review", data, { headers: { userid: userId } });

export const getRawVilla = (type) => API.get(`/villa/raw/${type}`);
export const updateVilla = (type, data) => API.put(`/villa/${type}`, { data });

export const getAnnouncements = () => API.get("/announcements");
export const createAnnouncement = (data) => API.post("/announcements", data);
export const deleteAnnouncement = (id) => API.delete(`/announcements/${id}`);

export const getGraphData = () => API.get("/access/graph");

export const getVendorsList = () => API.get("/vendors/list");
export const requestVendorContact = (vendorId) => API.post("/vendors/request", { vendorId });
export const getAdminVendorRequests = () => API.get("/vendors/requests");
export const getPastVendorRequests = () => API.get("/vendors/past-requests");
export const reviewVendorRequest = (data) => API.put("/vendors/review", data);
export const getMyVendorContacts = () => API.get("/vendors/my-contacts");
export const updateVendorOutcome = (data) => API.put("/vendors/outcome", data);

export const getRoles = () => API.get("/auth/roles");
export const addRole = (data) => API.post("/auth/roles", data);
export const adminCreateUser = (data) => API.post("/auth/admin/create-user", data);

export const forgotPassword = (email) => API.post("/auth/forgot-password", { email });
export const getAdminUsers = () => API.get("/auth/admin/users");
export const updateAdminUser = (id, data) => API.put(`/auth/admin/users/${id}`, data);
export const deleteAdminUser = (id) => API.delete(`/auth/admin/users/${id}`);
export const getActivityStats = () => API.get("/auth/admin/activity-stats");
export const adminResetPassword = (id, password) => API.put(`/auth/admin/users/${id}/reset-password`, { password });

