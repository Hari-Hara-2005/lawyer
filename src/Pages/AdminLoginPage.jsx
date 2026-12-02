import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import LockResetIcon from "@mui/icons-material/LockReset";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { ACCENT, ACCENT_HOVER } from "../Theme";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";
import {
  formatAuthError,
  loginAdmin,
  resetAdminPassword,
} from "../utils/adminAuth";

function PasswordAdornment({ visible, onToggle }) {
  return (
    <InputAdornment position="end">
      <IconButton
        onClick={onToggle}
        edge="end"
        aria-label={visible ? "Hide password" : "Show password"}
        size="small"
      >
        {visible ? (
          <VisibilityOffIcon fontSize="small" />
        ) : (
          <VisibilityIcon fontSize="small" />
        )}
      </IconButton>
    </InputAdornment>
  );
}

export default function AdminLoginPage({ onLoginSuccess, initialError = "" }) {
  const [mode, setMode] = useState("login"); // "login" | "reset"
  const [resetMethod, setResetMethod] = useState("recoveryKey"); // "recoveryKey" | "currentPassword"

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [recoveryKey, setRecoveryKey] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(initialError);
  const [successMsg, setSuccessMsg] = useState("");

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    if (nextMode === "reset") {
      setSuccessMsg("");
    }
    setPassword("");
    setRecoveryKey("");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter both your email address and password.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await loginAdmin(trimmedEmail, password);
      if (data?.token && data?.user) {
        onLoginSuccess(data.token, data.user);
      } else {
        setError("Unexpected authentication response. Please try again.");
      }
    } catch (err) {
      setError(
        formatAuthError(
          err,
          "Unable to sign in. Please verify your credentials and try again.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your admin email address.");
      return;
    }

    if (resetMethod === "recoveryKey" && !recoveryKey.trim()) {
      setError("Please enter your admin recovery key.");
      return;
    }

    if (resetMethod === "currentPassword" && !currentPassword) {
      setError("Please enter your current password.");
      return;
    }

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await resetAdminPassword({
        email: trimmedEmail,
        ...(resetMethod === "recoveryKey"
          ? { recoveryKey: recoveryKey.trim() }
          : { currentPassword }),
        newPassword,
      });

      setSuccessMsg(
        data?.message ||
          "Password reset successfully. You can now sign in with your new password.",
      );
      setMode("login");
      setPassword("");
      setRecoveryKey("");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        formatAuthError(
          err,
          "Unable to reset password. Please check your verification details.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isReset = mode === "reset";

  return (
    <Box
      sx={{
        bgcolor: "#faf9f7",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <Box sx={{ bgcolor: "#1c1c1c", color: "#fff" }}>
        <Navbar />
        <Container
          maxWidth={false}
          sx={{ maxWidth: 1280, px: { xs: 2.5, sm: 4 }, py: { xs: 5, md: 6 } }}
        >
          <Typography
            sx={{ color: ACCENT, fontSize: 14, fontWeight: 600, mb: 0.5 }}
          >
            Restricted Access
          </Typography>
          <Typography
            component="h1"
            sx={{ fontWeight: 800, fontSize: { xs: 26, md: 32 } }}
          >
            {isReset ? "Reset Admin Password" : "Admin Authentication"}
          </Typography>
        </Container>
      </Box>

      {/* Centered Card */}
      <Container
        maxWidth={false}
        sx={{
          maxWidth: 1280,
          px: { xs: 2.5, sm: 4 },
          py: { xs: 6, md: 9 },
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 460,
            p: { xs: 3.5, sm: 5 },
            borderRadius: 0,
            border: "1px solid #e4ded7",
            borderTop: `3px solid ${ACCENT}`,
            boxShadow: "0 12px 35px rgba(0, 0, 0, 0.06)",
            bgcolor: "#fff",
          }}
        >
          <Stack
            spacing={2.75}
            component="form"
            onSubmit={isReset ? handleResetSubmit : handleLoginSubmit}
            noValidate
          >
            <Stack spacing={1.5} alignItems="center" textAlign="center">
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  bgcolor: "#f8f3f0",
                  color: ACCENT,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {isReset ? (
                  <LockResetIcon sx={{ fontSize: 28 }} />
                ) : (
                  <LockOutlinedIcon sx={{ fontSize: 28 }} />
                )}
              </Box>

              <Typography
                component="h2"
                sx={{ fontWeight: 800, fontSize: 22, color: "#1c1c1c" }}
              >
                {isReset ? "Reset Admin Password" : "Property Register Admin"}
              </Typography>

              <Typography sx={{ fontSize: 14, color: "#666", lineHeight: 1.6 }}>
                {isReset
                  ? "Verify with your admin recovery key or current password to set a new password."
                  : "Please sign in with your authorized administrator credentials to manage acquisition and rental property approvals."}
              </Typography>
            </Stack>

            {error && (
              <Alert severity="error" sx={{ borderRadius: 0 }}>
                {error}
              </Alert>
            )}

            {successMsg && (
              <Alert severity="success" sx={{ borderRadius: 0 }}>
                {successMsg}
              </Alert>
            )}

            <TextField
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              required
              autoComplete="email"
              autoFocus
              disabled={submitting}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: 0 } }}
            />

            {isReset ? (
              <>
                <Box>
                  <Typography
                    sx={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#666",
                      mb: 0.75,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    Verify Identity Using
                  </Typography>
                  <ToggleButtonGroup
                    value={resetMethod}
                    exclusive
                    fullWidth
                    size="small"
                    onChange={(_, val) => {
                      if (val) {
                        setResetMethod(val);
                        setError("");
                      }
                    }}
                    sx={{
                      "& .MuiToggleButton-root": {
                        borderRadius: 0,
                        textTransform: "none",
                        fontWeight: 600,
                      },
                      "& .Mui-selected": {
                        bgcolor: "rgba(185, 89, 47, 0.12) !important",
                        color: `${ACCENT} !important`,
                        borderColor: `${ACCENT} !important`,
                      },
                    }}
                  >
                    <ToggleButton value="recoveryKey">Recovery Key</ToggleButton>
                    <ToggleButton value="currentPassword">
                      Current Password
                    </ToggleButton>
                  </ToggleButtonGroup>
                </Box>

                {resetMethod === "recoveryKey" ? (
                  <TextField
                    label="Admin Recovery Key"
                    type={showPassword ? "text" : "password"}
                    value={recoveryKey}
                    onChange={(e) => setRecoveryKey(e.target.value)}
                    fullWidth
                    required
                    disabled={submitting}
                    placeholder="Enter server ADMIN_RESET_KEY"
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 0 } }}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <PasswordAdornment
                            visible={showPassword}
                            onToggle={() => setShowPassword((p) => !p)}
                          />
                        ),
                      },
                    }}
                  />
                ) : (
                  <TextField
                    label="Current Password"
                    type={showPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    fullWidth
                    required
                    autoComplete="current-password"
                    disabled={submitting}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 0 } }}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <PasswordAdornment
                            visible={showPassword}
                            onToggle={() => setShowPassword((p) => !p)}
                          />
                        ),
                      },
                    }}
                  />
                )}

                <TextField
                  label="New Password (min 8 characters)"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  fullWidth
                  required
                  autoComplete="new-password"
                  disabled={submitting}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 0 } }}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <PasswordAdornment
                          visible={showNewPassword}
                          onToggle={() => setShowNewPassword((p) => !p)}
                        />
                      ),
                    },
                  }}
                />

                <TextField
                  label="Confirm New Password"
                  type={showNewPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  fullWidth
                  required
                  autoComplete="new-password"
                  disabled={submitting}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 0 } }}
                />
              </>
            ) : (
              <TextField
                label="Password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                fullWidth
                required
                autoComplete="current-password"
                disabled={submitting}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 0 } }}
                slotProps={{
                  input: {
                    endAdornment: (
                      <PasswordAdornment
                        visible={showPassword}
                        onToggle={() => setShowPassword((p) => !p)}
                      />
                    ),
                  },
                }}
              />
            )}

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disableElevation
              disabled={submitting}
              sx={{
                bgcolor: ACCENT,
                borderRadius: 0,
                py: 1.5,
                textTransform: "none",
                fontWeight: 700,
                fontSize: 15.5,
                "&:hover": { bgcolor: ACCENT_HOVER },
              }}
            >
              {submitting ? (
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <CircularProgress size={18} sx={{ color: "#fff" }} />
                  <span>
                    {isReset ? "Updating Password…" : "Verifying Credentials…"}
                  </span>
                </Stack>
              ) : isReset ? (
                "Reset Password"
              ) : (
                "Sign In to Admin Panel"
              )}
            </Button>

            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              flexWrap="wrap"
              gap={1}
              sx={{ pt: 0.5 }}
            >
              <Button
                component={Link}
                to="/properties"
                startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
                sx={{
                  textTransform: "none",
                  color: "#666",
                  fontWeight: 500,
                  fontSize: 13.5,
                  px: 0,
                  "&:hover": { color: ACCENT, bgcolor: "transparent" },
                }}
              >
                Public Properties
              </Button>

              <Button
                type="button"
                onClick={() => switchMode(isReset ? "login" : "reset")}
                disabled={submitting}
                sx={{
                  textTransform: "none",
                  color: ACCENT,
                  fontWeight: 600,
                  fontSize: 13.5,
                  px: 0,
                  "&:hover": {
                    color: ACCENT_HOVER,
                    bgcolor: "transparent",
                    textDecoration: "underline",
                  },
                }}
              >
                {isReset ? "Back to Sign In" : "Forgot / Reset Password?"}
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Container>

      <Footer />
    </Box>
  );
}
