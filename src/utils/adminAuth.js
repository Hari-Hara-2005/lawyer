import { createContext, useContext } from "react";
import axios from "axios";

export const ADMIN_TOKEN_KEY = "genattorneys_admin_token";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://lawyer-backend-xi.vercel.app/api";

export const AdminAuthContext = createContext({
  adminUser: null,
  logout: () => {},
});

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}

export function getAdminToken() {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setAdminToken(token) {
  try {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAdminToken() {
  try {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function formatAuthError(err, fallback) {
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (err?.code === "ECONNABORTED") {
    return "Request timed out while contacting the server. Please try again.";
  }
  if (!err?.response) {
    return "Unable to reach the authentication server. Please check your connection or backend status.";
  }
  return fallback;
}

export async function loginAdmin(email, password) {
  const { data } = await axios.post(
    `${API_BASE_URL}/auth/login`,
    { email, password },
    {
      headers: { "Content-Type": "application/json" },
      timeout: 45000,
    },
  );
  return data;
}

export async function verifyAdminSession(token) {
  const { data } = await axios.get(`${API_BASE_URL}/auth/me`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    timeout: 45000,
  });
  return data;
}

export async function changeAdminPassword(token, currentPassword, newPassword) {
  const { data } = await axios.post(
    `${API_BASE_URL}/auth/change-password`,
    { currentPassword, newPassword },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      timeout: 45000,
    },
  );
  return data;
}

export async function resetAdminPassword({
  email,
  recoveryKey,
  currentPassword,
  newPassword,
}) {
  const { data } = await axios.post(
    `${API_BASE_URL}/auth/reset-password`,
    {
      email,
      ...(recoveryKey ? { recoveryKey } : { currentPassword }),
      newPassword,
    },
    {
      headers: { "Content-Type": "application/json" },
      timeout: 45000,
    },
  );
  return data;
}
