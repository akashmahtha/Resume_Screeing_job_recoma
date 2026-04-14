import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Box,
  TextField,
  MenuItem,
  Divider,
} from "@mui/material";

import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

const ViewJob = () => {
  const [jobs, setJobs] = useState([]);
  const [matches, setMatches] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  // Fetch jobs and matches
  useEffect(() => {
    const fetchJobsAndMatches = async () => {
      try {
        const token = localStorage.getItem("access");
        if (!token) {
          setError("Please login to view jobs");
          return;
        }

        const jobRes = await axios.get("http://127.0.0.1:8000/api/user/jobs/", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const matchRes = await axios.get(
          "http://127.0.0.1:8000/api/jobs/matches/all/",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setJobs(jobRes.data);
        setMatches(matchRes.data);
      } catch (err) {
        console.error("Error fetching jobs/matches:", err.response?.data || err.message);
        setError("Failed to load jobs");
      }
    };

    fetchJobsAndMatches();
  }, []);

  // Match score helper
  const getMatchScore = (jobTitle, companyName) => {
    const match = matches.find(
      (m) =>
        m.job_title.toLowerCase() === jobTitle.toLowerCase() &&
        m.company_name.toLowerCase() === companyName.toLowerCase()
    );
    return match ? match.match_score : null;
  };

  // Filter + search
  const filteredJobs = jobs.filter(
    (job) =>
      (filter === "all" || job.job_type.toLowerCase() === filter) &&
      (job.title.toLowerCase().includes(search.toLowerCase()) ||
        job.company_name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <DashboardLayout>
      <DashboardNavbar />

      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box textAlign="center" mb={4}>
          <Typography variant="h3" fontWeight="bold">
            Explore Jobs
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Find the best opportunities matching your skills
          </Typography>
        </Box>

        {/* Search + Filter */}
        <Box
          display="flex"
          gap={2}
          justifyContent="center"
          alignItems="center"
          mb={4}
          flexWrap="wrap"
        >
          <TextField
            variant="outlined"
            size="small"
            placeholder="🔍 Search job title or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ minWidth: 300, backgroundColor: "white", borderRadius: 2 }}
          />
          <TextField
            select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            size="small"
            sx={{ minWidth: 150, backgroundColor: "white", borderRadius: 2 }}
          >
            <MenuItem value="all">All Types</MenuItem>
            <MenuItem value="fulltime">Fulltime</MenuItem>
            <MenuItem value="internship">Internship</MenuItem>
            <MenuItem value="remote">Remote</MenuItem>
            <MenuItem value="contract">Contract</MenuItem>
          </TextField>
        </Box>

        {/* Error */}
        {error && (
          <Typography color="error" textAlign="center" mb={2}>
            {error}
          </Typography>
        )}

        {/* Job Grid */}
        <Grid container spacing={3}>
          {filteredJobs.length > 0 ? (
            filteredJobs.map((job) => {
              const score = getMatchScore(job.title, job.company_name);

              return (
                <Grid item xs={12} sm={6} md={4} key={job.id}>
                  <Card
                    sx={{
                      borderRadius: 3,
                      boxShadow: 4,
                      "&:hover": { boxShadow: 8, transform: "scale(1.02)" },
                      transition: "0.3s",
                    }}
                  >
                    <CardContent>
                      {/* Job Header */}
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Typography variant="h6" fontWeight="bold">
                          {job.title}
                        </Typography>
                        <Chip
                          label={job.job_type}
                          color={
                            job.job_type.toLowerCase() === "fulltime"
                              ? "primary"
                              : job.job_type.toLowerCase() === "internship"
                              ? "warning"
                              : job.job_type.toLowerCase() === "remote"
                              ? "success"
                              : "error"
                          }
                          size="small"
                        />
                      </Box>

                      {/* Company & Location */}
                      <Typography variant="body1" fontWeight="medium" color="text.primary">
                        {job.company_name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" mb={1}>
                        📍 {job.location}
                      </Typography>

                      {/* Skills */}
                      <Divider sx={{ my: 1 }} />
                      <Typography variant="body2" mb={1}>
                        <strong>Skills:</strong>{" "}
                        {job.required_skills && job.required_skills.length > 0
                          ? job.required_skills.join(", ")
                          : "N/A"}
                      </Typography>

                      {/* Match Score */}
                      {score !== null && (
                        <Typography
                          variant="body2"
                          sx={{
                            mb: 2,
                            color:
                              score > 70 ? "green" : score > 40 ? "orange" : "red",
                            fontWeight: "bold",
                          }}
                        >
                          ✅ Match Score: {score}%
                        </Typography>
                      )}

                      {/* Apply Button */}
                      {job.apply_link ? (
                        <Button
                          variant="contained"
                          color="primary"
                          fullWidth
                          href={job.apply_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ borderRadius: 2, mt: 1 }}
                        >
                          Apply Now
                        </Button>
                      ) : (
                        <Button
                          variant="outlined"
                          fullWidth
                          disabled
                          sx={{ borderRadius: 2, mt: 1 }}
                        >
                          No Link Available
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              );
            })
          ) : (
            <Typography textAlign="center" width="100%" mt={4}>
              ❌ No jobs found
            </Typography>
          )}
        </Grid>
      </Box>

      <Footer />
    </DashboardLayout>
  );
};

export default ViewJob;
