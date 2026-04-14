// src/pages/JobsListWithMatches.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Dialog,
  DialogContent,
  DialogTitle,
  Chip,
  CircularProgress,
  Alert,
} from "@mui/material";
import Matches from "layouts/matches/matches"; // ensure path is correct

const API_BASE = "http://127.0.0.1:8000/api";

export default function JobsListWithMatches() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [open, setOpen] = useState(false);

  const fetchJobs = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("access");
      if (!token) {
        setError("Please login first.");
        setLoading(false);
        return;
      }
      const res = await axios.get(`${API_BASE}/jobs/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setJobs(Array.isArray(res.data) ? res.data : res.data.results || []);
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.detail || err.message || "Failed to load jobs";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleOpenMatches = (jobId) => {
    setSelectedJobId(jobId);
    setOpen(true);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Jobs
      </Typography>

      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}

      <Grid container spacing={2}>
        {jobs.map((job) => (
          <Grid item xs={12} md={6} key={job.id || job.pk || job.title}>
            <Card>
              <CardContent>
                <Typography variant="h6">{job.title || job.job_title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {job.company_name || job.company || "Unknown company"}
                </Typography>

                <Box sx={{ mt: 1, mb: 1 }}>
                  {(job.required_skills || job.skills_required || []).slice(0, 6).map((s, idx) => (
                    <Chip key={idx} label={s} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                  ))}
                </Box>

                <Button variant="contained" size="small" onClick={() => handleOpenMatches(job.id)}>
                  View Matches
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Matches</DialogTitle>
        <DialogContent dividers>
          {/* Pass jobId via prop — Matches will fetch /jobs/:id/matches */}
          <Matches jobId={selectedJobId} />
        </DialogContent>
      </Dialog>
    </Box>
  );
}
