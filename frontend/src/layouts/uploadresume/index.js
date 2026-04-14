import React, { useState, useEffect } from "react";
import axios from "axios";
import axiosInstance from "../../axiosInstance";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  IconButton,
  Grid,
  Alert,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { AddCircle, RemoveCircle } from "@mui/icons-material";

const ResumeBuilder = () => {
  // -------------------------
  // State
  // -------------------------
  const [personalInfo, setPersonalInfo] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [certificates, setCertificates] = useState([{ name: "", link: "" }]);
  const [hasPG, setHasPG] = useState(false);

  const [education, setEducation] = useState({
    tenth: { school: "", percentage: "", year: "" },
    twelfth: { school: "", percentage: "", year: "" },
    graduation: {
      college: "",
      degree: "",
      percentage: "",
      year: "",
      pursuing: false,
    },
    postGraduation: {
      college: "",
      degree: "",
      percentage: "",
      year: "",
      pursuing: false,
    },
  });

  const [skills, setSkills] = useState([""]);
  const [projects, setProjects] = useState([{ title: "", technology: "", description: "" }]);
  const [careerObjective, setCareerObjective] = useState("");
  const [message, setMessage] = useState("");

  // -------------------------
  // Prefill user data from localStorage
  // -------------------------
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      setPersonalInfo({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone_no || "",
      });
    }
  }, []);

  // -------------------------
  // Handlers
  // -------------------------
  const handlePersonalChange = (field, value) => {
    setPersonalInfo({ ...personalInfo, [field]: value });
  };

  const handleCertificateChange = (index, field, value) => {
    const newCerts = [...certificates];
    newCerts[index][field] = value;
    setCertificates(newCerts);
  };
  const addCertificate = () => setCertificates([...certificates, { name: "", link: "" }]);
  const removeCertificate = (index) => setCertificates(certificates.filter((_, i) => i !== index));

  const handleEducationChange = (level, field, value) => {
    setEducation({
      ...education,
      [level]: { ...education[level], [field]: value },
    });
  };

  const handleSkillChange = (index, value) => {
    const newSkills = [...skills];
    newSkills[index] = value;
    setSkills(newSkills);
  };
  const addSkill = () => setSkills([...skills, ""]);
  const removeSkill = (index) => setSkills(skills.filter((_, i) => i !== index));

  const handleProjectChange = (index, field, value) => {
    const newProjects = [...projects];
    newProjects[index][field] = value;
    setProjects(newProjects);
  };
  const addProject = () => setProjects([...projects, { title: "", technology: "", description: "" }]);
  const removeProject = (index) => setProjects(projects.filter((_, i) => i !== index));

  // -------------------------
  // Submit API Call
  // -------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      full_name: personalInfo.name,
      email: personalInfo.email,
      phone_number: personalInfo.phone,
      certificates: certificates.filter((c) => c.name || c.link),
      education: [
        {
          level: "10th",
          school_or_college: education.tenth.school,
          percentage_or_cgpa: education.tenth.percentage,
          year: education.tenth.year,
        },
        {
          level: "12th",
          school_or_college: education.twelfth.school,
          percentage_or_cgpa: education.twelfth.percentage,
          year: education.twelfth.year,
        },
        {
          level: "Graduation",
          school_or_college: education.graduation.college,
          degree: education.graduation.degree,
          percentage_or_cgpa: education.graduation.percentage,
          year: education.graduation.year,
          pursuing: education.graduation.pursuing,
        },
        ...(hasPG
          ? [
              {
                level: "Post Graduation",
                school_or_college: education.postGraduation.college,
                degree: education.postGraduation.degree,
                percentage_or_cgpa: education.postGraduation.percentage,
                year: education.postGraduation.year,
                pursuing: education.postGraduation.pursuing,
              },
            ]
          : []),
      ],
      skills: skills.filter((s) => s).map((s) => ({ name: s })),
      projects: projects.filter((p) => p.title || p.technology || p.description),
      career_objective: careerObjective,
    };

    try {
      console.log("Submitting Resume Data:", payload);
      const response = await axiosInstance.post("resumes-create/", payload);
      console.log("Resume submitted:", response.data);
      setMessage("Resume submitted successfully!");
    } catch (err) {
      console.error("Error submitting resume:", err.response?.data || err.message);
      setMessage("Failed to submit resume: " + (err.response?.data.detail || ""));
    }
  };


  // -------------------------
  // JSX
  // -------------------------
  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f5f7fa",
        p: 3,
      }}
    >
      <Card
        sx={{
          maxWidth: 900,
          width: "100%",
          p: 3,
          boxShadow: 6,
          borderRadius: 3,
          background: "#fff",
        }}
      >
        <CardContent>
          <Typography variant="h5" gutterBottom align="center">
            Build Your Resume
          </Typography>
          {message && (
            <Alert severity="info" sx={{ my: 2 }}>
              {message}
            </Alert>
          )}

          <form onSubmit={handleSubmit} style={{ marginTop: "20px" }}>
            {/* 🔹 Personal Info */}
            <Typography variant="h6" sx={{ mt: 2 }}>
              Personal Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Full Name"
                  value={personalInfo.name}
                  onChange={(e) => handlePersonalChange("name", e.target.value)}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Email"
                  value={personalInfo.email}
                  onChange={(e) => handlePersonalChange("email", e.target.value)}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Phone Number"
                  value={personalInfo.phone}
                  onChange={(e) => handlePersonalChange("phone", e.target.value)}
                  fullWidth
                  required
                />
              </Grid>
            </Grid>

            {/* 🔹 Certificates */}
            <Typography variant="h6" sx={{ mt: 3 }}>
              Certificates
            </Typography>
            {certificates.map((cert, index) => (
              <Grid container spacing={2} alignItems="center" key={index}>
                <Grid item xs={5}>
                  <TextField
                    label="Course Name"
                    value={cert.name}
                    onChange={(e) => handleCertificateChange(index, "name", e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={5}>
                  <TextField
                    label="Certificate Link"
                    value={cert.link}
                    onChange={(e) => handleCertificateChange(index, "link", e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={2}>
                  <IconButton onClick={() => removeCertificate(index)}>
                    <RemoveCircle color="error" />
                  </IconButton>
                </Grid>
              </Grid>
            ))}
            <Button startIcon={<AddCircle />} onClick={addCertificate} sx={{ mt: 1 }}>
              Add Certificate
            </Button>

            {/* 🔹 Education */}
            <Typography variant="h6" sx={{ mt: 3 }}>
              Education
            </Typography>
            {["tenth", "twelfth", "graduation"].map((level, i) => (
              <Box key={i} sx={{ my: 2 }}>
                <Typography variant="subtitle1" sx={{ mb: 1 }}>
                  {level === "tenth" ? "10th" : level === "twelfth" ? "12th" : "Graduation"}
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      label="School/College"
                      value={education[level].school || education[level].college}
                      onChange={(e) =>
                        handleEducationChange(
                          level,
                          level === "graduation" ? "college" : "school",
                          e.target.value
                        )
                      }
                      fullWidth
                    />
                  </Grid>
                  {level !== "tenth" && (
                    <Grid item xs={6}>
                      <TextField
                        label="Degree"
                        value={education[level].degree || ""}
                        onChange={(e) => handleEducationChange(level, "degree", e.target.value)}
                        fullWidth
                      />
                    </Grid>
                  )}
                  <Grid item xs={4}>
                    <TextField
                      label="Percentage/CGPA"
                      value={education[level].percentage}
                      onChange={(e) => handleEducationChange(level, "percentage", e.target.value)}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      label="Passing Year"
                      value={education[level].year}
                      onChange={(e) => handleEducationChange(level, "year", e.target.value)}
                      fullWidth
                    />
                  </Grid>
                  {level === "graduation" && (
                    <Grid item xs={4}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={education[level].pursuing}
                            onChange={(e) =>
                              handleEducationChange(level, "pursuing", e.target.checked)
                            }
                          />
                        }
                        label="Pursuing"
                      />
                    </Grid>
                  )}
                </Grid>
              </Box>
            ))}

            {/* 🔹 PG Option */}
            <FormControlLabel
              control={<Checkbox checked={hasPG} onChange={() => setHasPG(!hasPG)} />}
              label="Add Post Graduation"
            />
            {hasPG && (
              <Box sx={{ my: 2 }}>
                <Typography variant="subtitle1" sx={{ mb: 1 }}>
                  Post Graduation
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      label="College"
                      value={education.postGraduation.college}
                      onChange={(e) => handleEducationChange("postGraduation", "college", e.target.value)}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      label="Degree"
                      value={education.postGraduation.degree}
                      onChange={(e) => handleEducationChange("postGraduation", "degree", e.target.value)}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      label="Percentage/CGPA"
                      value={education.postGraduation.percentage}
                      onChange={(e) => handleEducationChange("postGraduation", "percentage", e.target.value)}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      label="Passing Year"
                      value={education.postGraduation.year}
                      onChange={(e) => handleEducationChange("postGraduation", "year", e.target.value)}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={education.postGraduation.pursuing}
                          onChange={(e) =>
                            handleEducationChange("postGraduation", "pursuing", e.target.checked)
                          }
                        />
                      }
                      label="Pursuing"
                    />
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* 🔹 Skills */}
            <Typography variant="h6" sx={{ mt: 3 }}>
              Skills
            </Typography>
            {skills.map((skill, index) => (
              <Grid container spacing={2} alignItems="center" key={index}>
                <Grid item xs={10}>
                  <TextField
                    label="Skill"
                    value={skill}
                    onChange={(e) => handleSkillChange(index, e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={2}>
                  <IconButton onClick={() => removeSkill(index)}>
                    <RemoveCircle color="error" />
                  </IconButton>
                </Grid>
              </Grid>
            ))}
            <Button startIcon={<AddCircle />} onClick={addSkill} sx={{ mt: 1 }}>
              Add Skill
            </Button>

            {/* 🔹 Projects */}
            <Typography variant="h6" sx={{ mt: 3 }}>
              Projects
            </Typography>
            {projects.map((project, index) => (
              <Box key={index} sx={{ my: 2 }}>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      label="Project Title"
                      value={project.title}
                      onChange={(e) => handleProjectChange(index, "title", e.target.value)}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      label="Technology"
                      value={project.technology}
                      onChange={(e) => handleProjectChange(index, "technology", e.target.value)}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      label="Description"
                      value={project.description}
                      onChange={(e) => handleProjectChange(index, "description", e.target.value)}
                      multiline
                      rows={3}
                      fullWidth
                    />
                  </Grid>
                </Grid>
                <IconButton onClick={() => removeProject(index)}>
                  <RemoveCircle color="error" />
                </IconButton>
              </Box>
            ))}
            <Button startIcon={<AddCircle />} onClick={addProject} sx={{ mt: 1 }}>
              Add Project
            </Button>

            {/* 🔹 Career Objective */}
            <Typography variant="h6" sx={{ mt: 3 }}>
              Career Objective
            </Typography>
            <TextField
              label="Career Objective"
              value={careerObjective}
              onChange={(e) => setCareerObjective(e.target.value)}
              multiline
              rows={3}
              fullWidth
            />

            {/* 🔹 Submit Button */}
            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              sx={{ mt: 4 }}
            >
              Save Resume
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ResumeBuilder;