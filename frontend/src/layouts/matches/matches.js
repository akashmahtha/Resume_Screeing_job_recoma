import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  LinearProgress,
  Alert,
  Button,
  Divider,
  CircularProgress,
} from "@mui/material";

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState("desc"); // "desc" = highest score first

  useEffect(() => {
    const fetchMatches = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("access");
        if (!token) {
          setError("Please login first!");
          setLoading(false);
          return;
        }

        const response = await axios.get(
          "http://127.0.0.1:8000/api/jobs/matches/all/",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        // Ensure required_skills is always an array
        const dataWithSkills = response.data.map((match) => ({
          ...match,
          required_skills: Array.isArray(match.required_skills)
            ? match.required_skills
            : [],
        }));

        setMatches(dataWithSkills);
      } catch (err) {
        console.error("Error fetching matches:", err.response?.data);
        setError(err.response?.data?.detail || "Failed to load matches");
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, []);

  // Sort matches by score
  const sortedMatches = [...matches].sort((a, b) =>
    sortBy === "desc"
      ? b.match_score - a.match_score
      : a.match_score - b.match_score
  );

  return (
    <Box
      sx={{
        p: 4,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <Typography variant="h3" gutterBottom sx={{ fontWeight: "bold" }}>
        🔎 Job Matches
      </Typography>
      <Typography variant="subtitle1" sx={{ mb: 3, color: "text.secondary" }}>
        Based on your resume and skills
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3, width: "100%", maxWidth: 800 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 3 }}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => setSortBy(sortBy === "desc" ? "asc" : "desc")}
        >
          Sort by {sortBy === "desc" ? "Lowest Score" : "Highest Score"}
        </Button>
      </Box>

      {loading ? (
        <CircularProgress sx={{ mt: 3 }} />
      ) : matches.length === 0 ? (
        <Typography textAlign="center" color="text.secondary">
          No matches found.
        </Typography>
      ) : (
        <Box sx={{ width: "100%", maxWidth: 800 }}>
          {sortedMatches.map((match) => (
            <Card
              key={match.id} // Use unique job ID
              sx={{
                mb: 3,
                borderRadius: 4,
                boxShadow: 4,
                transition: "0.3s",
                "&:hover": { boxShadow: 8, transform: "scale(1.01)" },
              }}
            >
              <CardContent>
                <Typography variant="h5" sx={{ fontWeight: "bold" }}>
                  {match.job_title || match.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Company: {match.company_name}
                </Typography>

                <Divider sx={{ my: 2 }} />

                <Typography variant="body1" sx={{ mb: 1 }}>
                  Required Skills:
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 1,
                    mb: 2,
                  }}
                >
                  {match.required_skills.length === 0 ? (
                    <Typography>No skills listed</Typography>
                  ) : (
                    match.required_skills.map((skill) => (
                      <Chip
                        key={skill}
                        label={skill}
                        color="primary"
                        variant="outlined"
                        sx={{ fontSize: 12 }}
                      />
                    ))
                  )}
                </Box>

                <Typography variant="body1" sx={{ mb: 1 }}>
                  Match Score: <b>{match.match_score}%</b>
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={match.match_score}
                  sx={{
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: "#eee",
                    "& .MuiLinearProgress-bar": {
                      borderRadius: 6,
                      backgroundColor:
                        match.match_score > 70
                          ? "green"
                          : match.match_score > 40
                          ? "orange"
                          : "red",
                    },
                  }}
                />
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default Matches;
