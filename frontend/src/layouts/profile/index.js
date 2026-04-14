import React, { useEffect, useState } from "react";
import jwtDecode from "jwt-decode";

import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import Alert from "@mui/material/Alert";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import ProfileInfoCard from "examples/Cards/InfoCards/ProfileInfoCard";
import Header from "layouts/profile/components/Header";

function Overview() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const token = localStorage.getItem("access");
      if (!token) {
        setError("Please login first!");
        return;
      }

      const decoded = jwtDecode(token);

      setProfile({
        full_name: decoded.full_name || decoded.username || "Unknown User",
        email: decoded.email || "No email",
        location: decoded.location || "Not provided",
        bio: decoded.bio || "No bio available",
      });
    } catch (err) {
      setError("Invalid token. Please login again.");
    }
  }, []);

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox mb={2} />
      <Header>
        <MDBox mt={5} mb={3}>
          {error && <Alert severity="error">{error}</Alert>}
          <Grid container spacing={1}>
            <Grid item xs={12} md={6} xl={4}>
              {profile ? (
                <ProfileInfoCard
                  title="Profile Information"
                  description={profile.bio}
                  info={{
                    fullName: profile.full_name,
                    email: profile.email,
                    location: profile.location,
                  }}
                  shadow={false}
                />
              ) : (
                <MDTypography>Loading profile...</MDTypography>
              )}
            </Grid>
          </Grid>
        </MDBox>
      </Header>
      <Footer />
    </DashboardLayout>
  );
}

export default Overview;
