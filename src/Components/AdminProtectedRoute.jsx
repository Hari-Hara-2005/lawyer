import { useEffect, useState } from "react";
import { Box, CircularProgress, Typography } from "@mui/material";
import { ACCENT } from "../Theme";
import AdminLoginPage from "../Pages/AdminLoginPage";
import {
  AdminAuthContext,
  clearAdminToken,
  getAdminToken,
  setAdminToken,
  verifyAdminSession,
} from "../utils/adminAuth";

export default function AdminProtectedRoute({ children }) {
  const [checking, setChecking] = useState(() => Boolean(getAdminToken()));
  const [adminUser, setAdminUser] = useState(null);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const data = await verifyAdminSession(token);
        if (!cancelled) {
          if (data?.user) {
            setAdminUser(data.user);
            setAuthError("");
          } else {
            clearAdminToken();
            setAdminUser(null);
          }
        }
      } catch {
        if (!cancelled) {
          clearAdminToken();
          setAdminUser(null);
          setAuthError("Your session has expired. Please sign in again.");
        }
      } finally {
        if (!cancelled) {
          setChecking(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLoginSuccess = (token, user) => {
    setAdminToken(token);
    setAdminUser(user);
    setAuthError("");
  };

  const handleLogout = (reason = "") => {
    clearAdminToken();
    setAdminUser(null);
    setAuthError(typeof reason === "string" ? reason : "");
  };

  if (checking) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#1c1c1c",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
        }}
      >
        <CircularProgress sx={{ color: ACCENT }} />
        <Typography sx={{ color: "rgba(255,255,255,0.75)", fontSize: 14 }}>
          Verifying admin permission…
        </Typography>
      </Box>
    );
  }

  if (!adminUser) {
    return (
      <AdminLoginPage
        onLoginSuccess={handleLoginSuccess}
        initialError={authError}
      />
    );
  }

  return (
    <AdminAuthContext.Provider value={{ adminUser, logout: handleLogout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}
