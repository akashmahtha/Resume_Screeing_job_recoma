// src/pages/ResumeDetails.js
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { Box, Typography, CircularProgress, Divider, Button } from "@mui/material";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function ResumeDetails() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const resumeRef = useRef();

  const token = localStorage.getItem("access");

  const axiosInstance = axios.create({
    baseURL: "http://127.0.0.1:8000/api/",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get("resumes/");
        setResumes(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch resumes");
      } finally {
        setLoading(false);
      }
    };
    fetchResumes();
  }, []);

  const generatePDF = () => {
    if (!resumeRef.current) return;
    html2canvas(resumeRef.current, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save("resume.pdf");
    });
  };

  if (loading) return <CircularProgress sx={{ display: "block", mx: "auto", mt: 6 }} />;
  if (error) return <Typography color="error" align="center">{error}</Typography>;

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <Box sx={{ p: 3, maxWidth: 900, mx: "auto" }}>
        {resumes.length === 0 && <Typography>No resumes found.</Typography>}

        {resumes.map((resume) => (
          <Box
            key={resume.id}
            ref={resumeRef}
            sx={{
              p: 5,
              fontFamily: "'Times New Roman', serif",
              bgcolor: "#fff",
              borderRadius: 2,
              boxShadow: 3,
              mb: 4,
              lineHeight: 1.6,
            }}
          >
            {/* ✅ 1. Personal Details (kept here, no header above) */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                1. PERSONAL DETAILS
              </Typography>
              <Typography variant="body2"><b>Name:</b> {resume.full_name}</Typography>
              <Typography variant="body2"><b>Email:</b> {resume.email}</Typography>
              <Typography variant="body2"><b>Phone:</b> {resume.phone_number}</Typography>
              {resume.linkedin && (
                <Typography variant="body2">
                  <b>LinkedIn:</b>{" "}
                  <a href={resume.linkedin} target="_blank" rel="noreferrer">{resume.linkedin}</a>
                </Typography>
              )}
            </Box>
            <Divider sx={{ mb: 2, borderColor: "#000", borderBottomWidth: 10 }} />

            {/* 2. Career Objective */}
            {resume.career_objective && (
              <>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    2. CAREER OBJECTIVE
                  </Typography>
                  <Typography variant="body2">{resume.career_objective}</Typography>
                </Box>
                <Divider sx={{ mb: 2, borderColor: "#000", borderBottomWidth: 10 }} />
              </>
            )}

            {/* 3. Education (✅ removed pursuing field) */}
            {resume.education?.length > 0 && (
              <>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    3. EDUCATION
                  </Typography>
                  {resume.education.map((e, i) => (
                    <Typography key={i} variant="body2" sx={{ mb: 1 }}>
                      <b>{e.level}</b> – {e.school_or_college}, {e.degree || ""}
                      {e.passing_year ? ` (${e.passing_year})` : ""} | {e.percentage_or_cgpa}
                    </Typography>
                  ))}
                </Box>
                <Divider sx={{ mb: 2, borderColor: "#000", borderBottomWidth: 10 }} />
              </>
            )}

            {/* 4. Projects */}
            {resume.projects?.length > 0 && (
              <>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    4. PROJECTS
                  </Typography>
                  {resume.projects.map((p, i) => (
                    <Box key={i} sx={{ mb: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {p.title} – {p.technology}
                      </Typography>
                      <Typography variant="body2">{p.description}</Typography>
                    </Box>
                  ))}
                </Box>
                <Divider sx={{ mb: 2, borderColor: "#000", borderBottomWidth: 10 }} />
              </>
            )}

            {/* 5. Technical Skills */}
            {resume.skills?.length > 0 && (
              <>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    5. TECHNICAL SKILLS
                  </Typography>
                  <Typography variant="body2">
                    {resume.skills.map((s) => s.name).join(", ")}
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2, borderColor: "#000", borderBottomWidth: 10 }} />
              </>
            )}

            {/* 6. Certificates */}
            {resume.certificates?.length > 0 && (
              <>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    6. CERTIFICATES
                  </Typography>
                  {resume.certificates.map((c, i) => (
                    <Typography key={i} variant="body2">
                      {c.name}{" "}
                      {c.link && (
                        <> - <a href={c.link} target="_blank" rel="noreferrer">{c.link}</a></>
                      )}
                    </Typography>
                  ))}
                </Box>
                <Divider sx={{ mb: 2, borderColor: "#000", borderBottomWidth: 10 }} />
              </>
            )}

            {/* 7. Experience */}
            {resume.experience?.length > 0 && (
              <>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    7. EXPERIENCE
                  </Typography>
                  {resume.experience.map((exp, i) => (
                    <Typography key={i} variant="body2" sx={{ mb: 1 }}>
                      <b>{exp.role}</b> at {exp.company} ({exp.start_year} - {exp.end_year || "Present"})
                    </Typography>
                  ))}
                </Box>
              </>
            )}

            {/* ✅ Download Button only here */}
            <Box sx={{ textAlign: "center", mt: 3 }}>
              <Button variant="contained" color="primary" onClick={generatePDF}>
                Download PDF
              </Button>
            </Box>
          </Box>
        ))}
      </Box>
      <Footer />
    </DashboardLayout>
  );
}
