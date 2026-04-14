import React, { useEffect, useState } from "react";
import axios from "axios";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import IconButton from "@mui/material/IconButton";
import CheckIcon from "@mui/icons-material/Check";
import ClearIcon from "@mui/icons-material/Clear";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import DataTable from "examples/Tables/DataTable";

const ApproveUser = () => {
  const [users, setUsers] = useState([]);

  // Fetch users
  const fetchPendingUsers = async () => {
    try {
      const token = localStorage.getItem("access_token"); // ✅ match Login.js
      const response = await axios.get("http://localhost:8000/api/all-users/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  // Approve or Reject user
  const handleAction = async (id, actionType) => {
    try {
      const token = localStorage.getItem("access_token");
      await axios.post(
        "http://localhost:8000/api/user-action/",
        { id, action: actionType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchPendingUsers(); // refresh after action
    } catch (error) {
      console.error(`${actionType} failed:`, error);
    }
  };

  // Columns
  const columns = [
    { Header: "Name", accessor: "name", align: "left" },
    { Header: "Email", accessor: "email", align: "left" },
    { Header: "Action", accessor: "action", align: "center" },
  ];

  // Rows
  const rows = users.map((user) => ({
    name: user.username,
    email: user.email,
    action: (
      <>
        <IconButton
          color="success"
          onClick={() => handleAction(user.id, "approve")}
        >
          <CheckIcon />
        </IconButton>
        <IconButton
          color="error"
          onClick={() => handleAction(user.id, "reject")}
        >
          <ClearIcon />
        </IconButton>
      </>
    ),
  }));

  useEffect(() => {
    fetchPendingUsers();
  }, []);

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
              >
                <MDTypography variant="h6" color="white">
                  Approve Users
                </MDTypography>
              </MDBox>
              <MDBox pt={3}>
                <DataTable
                  table={{ columns, rows }}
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
      <Footer />
    </DashboardLayout>
  );
};

export default ApproveUser;
