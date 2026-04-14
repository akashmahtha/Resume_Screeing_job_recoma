// src/layouts/resumeinfo/index.js
import React, { useEffect, useState } from "react";
import {
  Grid,
  Card,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import axios from "axios";

function ResumeInfo() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access");

  const axiosInstance = axios.create({
    baseURL: "http://localhost:8000/api/",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  // ✅ Fetch resumes (parsed details only)
  const fetchResumes = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("Resume-List/");
      setResumes(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch resumes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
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
                  Parsed Resume Details (Admin View)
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
                    <Card
                      key={resume.id}
                      style={{ marginBottom: "24px", padding: "16px" }}
                    >
                      <MDTypography variant="h6" gutterBottom>
                        {resume.full_name || "Unnamed Student"}
                      </MDTypography>
                      <MDTypography variant="body2" color="text" gutterBottom>
                        {resume.email || "No email"}
                      </MDTypography>

                      <TableContainer>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell><strong>Field</strong></TableCell>
                              <TableCell><strong>Value</strong></TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            <TableRow>
                              <TableCell>Skills</TableCell>
                              <TableCell>{resume.skills || "Not parsed"}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Education</TableCell>
                              <TableCell>{resume.education || "Not parsed"}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Experience</TableCell>
                              <TableCell>{resume.experience || "Not parsed"}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Desired Role</TableCell>
                              <TableCell>{resume.desired_role || "N/A"}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Preferred Location</TableCell>
                              <TableCell>{resume.preferred_location || "N/A"}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Job Type</TableCell>
                              <TableCell>{resume.job_type || "N/A"}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Expected Salary</TableCell>
                              <TableCell>{resume.expected_salary || "N/A"}</TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Card>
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

export default ResumeInfo;
