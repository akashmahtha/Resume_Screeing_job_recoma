import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  TextField,
  Typography,
  Switch,
  FormControlLabel,
  Button,
  CircularProgress,
  MenuItem,
} from "@mui/material";
import axios from "axios";

const Login = () => {
  const [rememberMe, setRememberMe] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState(""); // Student / Admin
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/login/", {
        email,
        password,
        user_type: userType,
      });

      const resData = response.data;
      setLoading(false);

      localStorage.setItem("access", response.data.access);
      localStorage.setItem("refresh", response.data.refresh);

      // Store tokens + user

      localStorage.setItem("user", JSON.stringify(resData.user));
      localStorage.setItem("user_type", resData.user.user_type);

      // Redirect depending on role
      if (resData.user.user_type === "Admin") {
        navigate("/approve-users"); // Admin dashboard
      } else {
        navigate("/dashboard"); // Student dashboard
      }
    } catch (err) {
      setLoading(false);
      console.error("Login error:", err.response?.data || err.message);
      if (err.response) {
        setErrorMsg(err.response.data.detail || "Invalid credentials");
      } else {
        setErrorMsg("Network error, please try again.");
      }
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "#f0f2f5",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 2,
      }}
    >
      <Card sx={{ p: 4, maxWidth: 400, width: "100%", boxShadow: 3 }}>
        <Typography variant="h4" align="center" gutterBottom>
          Sign In
        </Typography>

        {errorMsg && (
          <Typography color="error" align="center" sx={{ mt: 1, mb: 2 }}>
            {errorMsg}
          </Typography>
        )}

        <form onSubmit={handleLogin}>
          <TextField
            label="Email"
            fullWidth
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <TextField
            label="Password"
            type="password"
            fullWidth
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {/* User Type Dropdown */}
          <TextField
            select
            label="User Type"
            fullWidth
            margin="normal"
            value={userType}
            onChange={(e) => setUserType(e.target.value)}
            required
          >
            <MenuItem value="Student">Student</MenuItem>
            <MenuItem value="Admin">Admin</MenuItem>
          </TextField>

          <FormControlLabel
            control={
              <Switch
                checked={rememberMe}
                onChange={() => setRememberMe(!rememberMe)}
              />
            }
            label="Remember Me"
            sx={{ mt: 1 }}
          />

          <Button
            variant="contained"
            color="primary"
            fullWidth
            type="submit"
            sx={{ mt: 2 }}
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : "Sign In"}
          </Button>
        </form>

        <Box mt={3} textAlign="center">
          <Typography variant="body2">
            Don’t have an account?{" "}
            <Link to="/authentication/sign-up" style={{ color: "#1976d2" }}>
              Sign Up
            </Link>
          </Typography>
        </Box>
      </Card>
    </Box>
  );
};

export default Login;
