// API service layer using the browser's built-in Fetch API.
// Reads the backend URL from a Vite environment variable (never hardcoded secrets).
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export const TOKEN_STORAGE_KEY = "medicare_token";

let unauthorizedHandler = null;

/**
 * Registers a callback run whenever a protected API call receives HTTP 401.
 * Used by AuthContext to clear expired/invalid tokens and redirect to /login.
 */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function storeToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors (for example, restricted browser modes)
  }
}

/**
 * Sends a JSON HTTP request to the MediCare backend API.
 * Attaches the Bearer JWT token when available and normalizes error messages.
 */
async function apiRequest(path, { method = "GET", body, auth = true } = {}) {
  const headers = {
    Accept: "application/json",
  };

  const token = auth ? getStoredToken() : "";
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const options = {
    method,
    headers,
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch {
    throw new Error(
      "Unable to reach the MediCare backend. Please check that the server is running."
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const detailsText =
      data && Array.isArray(data.details) && data.details.length > 0
        ? `: ${data.details.join(". ")}`
        : "";
    const message =
      (data && data.error ? data.error : `Request failed (${response.status})`) +
      detailsText;

    const error = new Error(message);
    error.status = response.status;

    if (response.status === 401 && auth && typeof unauthorizedHandler === "function") {
      unauthorizedHandler(
        data && data.error ? data.error : "Your session has expired. Please sign in again."
      );
    }

    throw error;
  }

  return data;
}

// Health check
export function checkApiHealth() {
  return apiRequest("/api/health", { auth: false });
}

// Authentication
export function registerUser(payload) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: payload,
    auth: false,
  });
}

export function loginUser(payload) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: payload,
    auth: false,
  });
}

export function fetchCurrentUser() {
  return apiRequest("/api/auth/me");
}

// Dashboard
export function fetchDashboard() {
  return apiRequest("/api/dashboard");
}

// Medicine reminders
export function fetchReminders(status = "") {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return apiRequest(`/api/reminders${query}`);
}

export function createReminder(payload) {
  return apiRequest("/api/reminders", {
    method: "POST",
    body: payload,
  });
}

export function updateReminder(id, payload) {
  return apiRequest(`/api/reminders/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: payload,
  });
}

export function updateReminderStatus(id, status) {
  return apiRequest(`/api/reminders/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { status },
  });
}

export function deleteReminder(id) {
  return apiRequest(`/api/reminders/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

// Reminder logs / history
export function fetchReminderLogs({ status = "", reminderId = "", limit = 100 } = {}) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (reminderId) params.set("reminderId", reminderId);
  if (limit) params.set("limit", String(limit));
  const query = params.toString() ? `?${params.toString()}` : "";
  return apiRequest(`/api/reminder-logs${query}`);
}

export function createReminderLog(payload) {
  return apiRequest("/api/reminder-logs", {
    method: "POST",
    body: payload,
  });
}

export function updateReminderLog(id, payload) {
  return apiRequest(`/api/reminder-logs/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteReminderLog(id) {
  return apiRequest(`/api/reminder-logs/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

// Appointments
export function fetchAppointments(status = "") {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return apiRequest(`/api/appointments${query}`);
}

export function createAppointment(payload) {
  return apiRequest("/api/appointments", {
    method: "POST",
    body: payload,
  });
}

export function updateAppointment(id, payload) {
  return apiRequest(`/api/appointments/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteAppointment(id) {
  return apiRequest(`/api/appointments/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
