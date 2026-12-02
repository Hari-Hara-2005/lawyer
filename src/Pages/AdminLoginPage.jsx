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
  Typography,
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { ACCENT, ACCENT_HOVER } from "../Theme";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";
import { loginAdmin } from "../utils/adminAuth";

export default function AdminLoginPage({ onLoginSuccess, initialError = "" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(initialError);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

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
      const serverMessage = err?.response?.data?.message;
      setError(
        serverMessage ||
          "Unable to sign in. Please verify your credentials and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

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
            Admin Authentication
          </Typography>
        </Container>
      </Box>

      {/* Centered Login Card */}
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
          <Stack spacing={3} component="form" onSubmit={handleSubmit} noValidate>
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
                <LockOutlinedIcon sx={{ fontSize: 28 }} />
              </Box>

              <Typography
                component="h2"
                sx={{ fontWeight: 800, fontSize: 22, color: "#1c1c1c" }}
              >
                Property Register Admin
              </Typography>

              <Typography sx={{ fontSize: 14, color: "#666", lineHeight: 1.6 }}>
                Please sign in with your authorized administrator credentials to
                manage acquisition and rental property approvals.
              </Typography>
            </Stack>

            {error && (
              <Alert severity="error" sx={{ borderRadius: 0 }}>
                {error}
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
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        size="small"
                      >
                        {showPassword ? (
                          <VisibilityOffIcon fontSize="small" />
                        ) : (
                          <VisibilityIcon fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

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
                  <span>Verifying Credentials…</span>
                </Stack>
              ) : (
                "Sign In to Admin Panel"
              )}
            </Button>

            <Box sx={{ pt: 1, textAlign: "center" }}>
              <Button
                component={Link}
                to="/properties"
                startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
                sx={{
                  textTransform: "none",
                  color: "#666",
                  fontWeight: 500,
                  fontSize: 13.5,
                  "&:hover": { color: ACCENT, bgcolor: "transparent" },
                }}
              >
                Return to Public Properties View
              </Button>
            </Box>
          </Stack>
        </Paper>
      </Container>

      <Footer />
    </Box>
  );
}
