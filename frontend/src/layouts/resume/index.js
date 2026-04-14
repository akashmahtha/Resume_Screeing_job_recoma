// src/layouts/resume/index.js

import React, { useEffect, useState } from "react";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import { CircularProgress, Link } from "@mui/material";

// MD Components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Layout
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

import axios from "axios";

function Resume() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ✅ JWT Token if backend is protected
  const token = localStorage.getItem("access");

  const axiosInstance = axios.create({
    baseURL: "http://localhost:8000/api/",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  // ✅ Fetch resumes
  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await axiosInstance.get("Resume-List/");
        setResumes(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch resumes.");
      } finally {
        setLoading(false);
      }
    };
    fetchResumes();
  }, []);

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <MDBox
                mx={2}
                mt={-3}
                py={3}
                px={2}
                variant="gradient"
                bgColor="info"
                borderRadius="lg"
                coloredShadow="info"
              >
                <MDTypography variant="h6" color="white">
                  Uploaded Resumes
                </MDTypography>
              </MDBox>

              <MDBox p={3}>
                {loading ? (
                  <CircularProgress />
                ) : error ? (
                  <MDTypography color="error">{error}</MDTypography>
                ) : resumes.length === 0 ? (
                  <MDTypography>No resumes found.</MDTypography>
                ) : (
                  resumes.map((resume) => (
                    <MDBox
                      key={resume.id}
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      borderBottom="1px solid #eee"
                      py={2}
                    >
                      {/* Name */}
                      <MDTypography variant="body1" fontWeight="medium">
                        {resume.full_name || "Unnamed Student"}
                      </MDTypography>

                      {/* Email */}
                      <MDTypography variant="body2" color="text">
                        {resume.email || "No email"}
                      </MDTypography>

                      {/* Resume Link */}
                      <Link
                        href={resume.file}
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="hover"
                      >
                        View Resume
                      </Link>
                    </MDBox>
                  ))
                )}
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Resume;
