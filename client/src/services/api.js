import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: { "Content-Type": "application/json" },
  withCredentials: true
});

export function getErrorMessage(error) {
  if (error.code === "ERR_NETWORK" || (!error.response && error.request)) {
    return "Can’t reach CraveCart right now. Check your connection and try again.";
  }
  return error.response?.data?.message || error.message || "Something went wrong. Please try again.";
}

export default api;
