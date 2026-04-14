// routes.js
import Dashboard from "layouts/dashboard";
import Tables from "layouts/tables";
import Billing from "layouts/billing";
import RTL from "layouts/rtl";
import Notifications from "layouts/notifications";
import Profile from "layouts/profile";
import SignUp from "layouts/authentication/sign-up";
import ApproveUser from "layouts/aproveuser";
import ADDJOB from "layouts/addjob";
import ResumeBuilder from "layouts/uploadresume";
import Resume from "layouts/resume";
import Icon from "@mui/material/Icon";
import Resumeinfo from "layouts/resumeinfo";
import ResumeDetails from "layouts/resumedetails";
import Matches from "layouts/matches/matches";
import ViewJob from "layouts/viewjob";

// -------------------- Student Routes --------------------
const studentRoutes = [
  {
    type: "title",
    title: "Student Panel",
    key: "student-panel-title",
  },
  {
    type: "collapse",
    name: "Dashboard",
    key: "student-dashboard",
    icon: <Icon fontSize="small">dashboard</Icon>,
    route: "/dashboard",
    component: <Dashboard />,
  },
  {
    type: "collapse",
    name: "Create Resume",
    key: "create-resume",
    icon: <Icon fontSize="small">upload_file</Icon>,
    route: "/upload-resume",
    component: <ResumeBuilder />,
  },
  {
    type: "collapse",
    name: "Resume Info",
    key: "resume-info-student",
    icon: <Icon fontSize="small">description</Icon>,
    route: "/resume-info",
    component: <ResumeDetails />,
  },
{
  type: "collapse",
  name: "Matches",
  key: "student-matches",
  icon: <Icon fontSize="small">search</Icon>,
  route: "/matches/:jobId",  // ✅ add :jobId here
  component: <Matches />,
},
  {
    type: "collapse",
    name: "View Job",
    key: "view-job",
    icon: <Icon fontSize="small">work_outline</Icon>,
    route: "/view-job",
    component: <ViewJob />,
  },
  {
    type: "collapse",
    name: "Insights",
    key: "resume-insights",
    icon: <Icon fontSize="small">insights</Icon>,
    route: "/resume-insights",
    component: <SignUp />,
  },
  {
    type: "collapse",
    name: "Profile",
    key: "student-profile",
    icon: <Icon fontSize="small">person</Icon>,
    route: "/profile",
    component: <Profile />,
  },
];

// -------------------- Admin Routes --------------------
const adminRoutes = [
  {
    type: "title",
    title: "Admin Panel",
    key: "admin-panel-title",
  },
  {
    type: "collapse",
    name: "Approve Users",
    key: "approve-users",
    icon: <Icon fontSize="small">verified_user</Icon>,
    route: "/approve-users",
    component: <ApproveUser />,
  },
  {
    type: "collapse",
    name: "Add Job",
    key: "add-job",
    icon: <Icon fontSize="small">work</Icon>,
    route: "/add-job",
    component: <ADDJOB />,
  },
  {
    type: "collapse",
    name: "Resumes",
    key: "resumes-list",
    icon: <Icon fontSize="small">folder</Icon>,
    route: "/resumes",
    component: <Resume />,
  },
  {
    type: "collapse",
    name: "Resume Info",
    key: "resume-info-admin",
    icon: <Icon fontSize="small">assignment</Icon>,
    route: "/resume-info-admin",
    component: <Resumeinfo />,
  },
  {
    type: "collapse",
    name: "Students",
    key: "student-list",
    icon: <Icon fontSize="small">group</Icon>,
    route: "/students",
    component: <SignUp />,
  },
  {
    type: "collapse",
    name: "Analytics",
    key: "admin-analytics",
    icon: <Icon fontSize="small">bar_chart</Icon>,
    route: "/analytics",
    component: <Notifications />,
  },
];

// -------------------- Auto-select based on login --------------------
const userType = localStorage.getItem("user_type"); // stored at login
let routes = [];

if (userType === "Student") {
  routes = studentRoutes;
} else if (userType === "Admin") {
  routes = adminRoutes;
}

// Default empty routes if not logged in
export default routes;
