// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Button from "@mui/material/Button";
import {
  Modal,
  Box,
  TextField,
  MenuItem,
  Alert,
  IconButton,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Layout components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import DataTable from "examples/Tables/DataTable";

import React, { useState, useEffect } from "react";
import axios from "axios";

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 450,
  bgcolor: "background.paper",
  borderRadius: 2,
  boxShadow: 24,
  p: 4,
};

function ADDJOB() {
  const [jobs, setJobs] = useState([]);
  const [open, setOpen] = useState(false);
  const [newJob, setNewJob] = useState({
    id: null,
    title: "",
    company_name: "",
    job_type: "",
    location: "",
    required_skills: [],
    apply_link: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const jobTypeOptions = ["fulltime", "internship", "remote", "contract"];

  // Axios instance with JWT token
  const axiosInstance = axios.create({
    baseURL: "http://localhost:8000/api/",
    headers: {
      "Content-Type": "application/json",
    },
  });

  axiosInstance.interceptors.request.use((config) => {
    const token = localStorage.getItem("access");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  // Fetch jobs
  const fetchJobs = async () => {
    try {
      const res = await axiosInstance.get("jobs/");
      setJobs(res.data);
    } catch (err) {
      console.error(err);
      setError("⚠️ Failed to fetch jobs");
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewJob({ ...newJob, [name]: value });
  };

  // Submit job (create or update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const { id, title, company_name, job_type, required_skills, location, apply_link } = newJob;

    if (!title || !company_name || !job_type || required_skills.length === 0 || !location || !apply_link) {
      setError("⚠️ Please fill all fields");
      return;
    }

    try {
      if (id) {
        // Update job
        await axiosInstance.put(`jobs/${id}/`, newJob);
        setMessage("✅ Job updated successfully!");
      } else {
        // Create job
        await axiosInstance.post("jobs/", newJob);
        setMessage("✅ Job added successfully!");
      }

      setOpen(false);
      setNewJob({
        id: null,
        title: "",
        company_name: "",
        job_type: "",
        location: "",
        required_skills: [],
        apply_link: "",
      });
      fetchJobs();
    } catch (err) {
      console.error(err);
      setError("⚠️ Failed to save job");
    }
  };

  // Edit job
  const handleEdit = (job) => {
    setNewJob(job);
    setOpen(true);
  };

  // Delete job
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;
    try {
      await axiosInstance.delete(`jobs/${id}/`);
      setMessage("🗑️ Job deleted successfully!");
      fetchJobs();
    } catch (err) {
      console.error(err);
      setError("⚠️ Failed to delete job");
    }
  };

  // Table columns with actions
  const jobColumns = [
    { Header: "Job Title", accessor: "title" },
    { Header: "Company", accessor: "company_name" },
    { Header: "Job Type", accessor: "job_type" },
    { Header: "Location", accessor: "location" },
    {
      Header: "Skills Required",
      accessor: "required_skills",
      Cell: ({ row }) => row.original.required_skills.join(", "),
    },
    { Header: "Apply Link", accessor: "apply_link" },
    {
      Header: "Actions",
      accessor: "actions",
      Cell: ({ row }) => (
        <>
          <IconButton color="primary" onClick={() => handleEdit(row.original)}>
            <EditIcon />
          </IconButton>
          <IconButton color="error" onClick={() => handleDelete(row.original.id)}>
            <DeleteIcon />
          </IconButton>
          <Button
            variant="outlined"
            size="small"
            onClick={() => (window.location.href = `/matches/${row.original.id}`)}
            sx={{ ml: 1 }}
          >
            View Matches
          </Button>
        </>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={6}>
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
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <MDTypography variant="h6" color="white">
                  Jobs Table
                </MDTypography>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={() => {
                    setNewJob({
                      id: null,
                      title: "",
                      company_name: "",
                      job_type: "",
                      location: "",
                      required_skills: [],
                      apply_link: "",
                    });
                    setOpen(true);
                  }}
                >
                  ➕ Add Job
                </Button>
              </MDBox>
              <MDBox pt={3}>
                {message && <Alert severity="success">{message}</Alert>}
                {error && <Alert severity="error">{error}</Alert>}
                <DataTable
                  table={{ columns: jobColumns, rows: jobs }}
                  isSorted={false}
                  entriesPerPage={false}
                  showTotalEntries={false}
                  noEndBorder
                />
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>

      {/* Add/Edit Job Modal */}
      <Modal open={open} onClose={() => setOpen(false)}>
        <Box sx={modalStyle}>
          <MDTypography variant="h6" mb={2}>
            {newJob.id ? "Edit Job" : "Add New Job"}
          </MDTypography>
          <form onSubmit={handleSubmit}>
            <TextField
              label="Job Title"
              name="title"
              value={newJob.title}
              onChange={handleInputChange}
              fullWidth
              required
              sx={{ mb: 2 }}
            />
            <TextField
              label="Company Name"
              name="company_name"
              value={newJob.company_name}
              onChange={handleInputChange}
              fullWidth
              required
              sx={{ mb: 2 }}
            />
            <TextField
              select
              label="Job Type"
              name="job_type"
              value={newJob.job_type}
              onChange={handleInputChange}
              fullWidth
              required
              sx={{ mb: 2 }}
            >
              {jobTypeOptions.map((type) => (
                <MenuItem key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Location"
              name="location"
              value={newJob.location}
              onChange={handleInputChange}
              fullWidth
              required
              sx={{ mb: 2 }}
            />
            <TextField
              label="Required Skills (comma separated)"
              name="required_skills"
              value={newJob.required_skills.join(", ")}
              onChange={(e) =>
                setNewJob({
                  ...newJob,
                  required_skills: e.target.value.split(",").map((s) => s.trim()),
                })
              }
              fullWidth
              required
              sx={{ mb: 2 }}
            />
            <TextField
              label="Apply Link (Official Website URL)"
              name="apply_link"
              value={newJob.apply_link}
              onChange={handleInputChange}
              fullWidth
              required
              sx={{ mb: 2 }}
            />
            <Button type="submit" variant="contained" color="success" fullWidth>
              {newJob.id ? "Update Job" : "Save Job"}
            </Button>
          </form>
        </Box>
      </Modal>
      <Footer />
    </DashboardLayout>
  );
}

export default ADDJOB;
