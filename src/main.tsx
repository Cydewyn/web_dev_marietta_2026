import React, { StrictMode, useState } from "react";
import "./index.css";

import {
  BrowserRouter,
  Routes,
  Route,
  Link as RouterLink,
  useLocation,
} from "react-router-dom";

import {
  AppBar,
  Toolbar,
  Button,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Box,
  Container,
  CssBaseline,
  ThemeProvider,
  createTheme,
  Paper,
} from "@mui/material";

import MenuIcon from "@mui/icons-material/Menu";
import HelpIcon from "@mui/icons-material/Help";

// Home Page
import Home from "./Home";

// Existing Management Pages
import { ManageCourses } from "./main_pages/ManageCourses";
import { ManageInstructors } from "./main_pages/ViewInstructors";
import { ManageStudents } from "./main_pages/ViewStudents";

// Student Management Pages
import EnrollStudent from "./user_management/Students";
import AddInstructor from "./user_management/Instructors";
import ViewStudents from "./user_management/ViewStudents";

// Course Management Pages
import AddCourse from "./course_management/AddCourse";
import RegisterCourse from "./course_management/RegisterCourse";
import DropCourse from "./course_management/DropCourse";
import ViewCourses from "./course_management/ViewCourses";

// Manual Page
import Manual from "./manual/Manual";

// Dark Mode Theme
const DarkMode = createTheme({
  palette: {
    mode: "dark",

    primary: {
      main: "#90caf9",
    },

    secondary: {
      main: "#273642",
    },

    background: {
      default: "#121212",
      paper: "#1e1e1e",
    },

    text: {
      primary: "#ffffff",
      secondary: "#b0b0b0",
    },
  },
});

// Navigation Links
const navigationLinks = [
  {
    label: "Home",
    path: "/",
  },
  {
    label: "Enroll Student",
    path: "/enroll_student",
  },
  {
    label: "Add Instructor",
    path: "/add_instructor",
  },
  {
    label: "Add Course",
    path: "/add_course",
  },
  {
    label: "Register Course",
    path: "/register_course",
  },
  {
    label: "Drop Course",
    path: "/drop_course",
  },
  {
    label: "View Courses",
    path: "/view_courses",
  },
  {
    label: "View Students",
    path: "/view_students",
  },
  {
    label: "Manual",
    path: "/manual",
  },
];

// Main Application
export function Main() {

  const [menuAnchor, setMenuAnchor] =
    useState<null | HTMLElement>(null);

  const location = useLocation();

  // Open mobile navigation
  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>
  ) => {
    setMenuAnchor(event.currentTarget);
  };

  // Close mobile navigation
  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  return (

    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.default",
        color: "text.primary",
      }}
    >

      {/* Navigation Bar */}

      <AppBar
        position="fixed"
        sx={{
          bgcolor: "secondary.main",
          color: "text.primary",
        }}
      >

        <Toolbar>

          {/* Desktop Navigation */}

          <Box
            sx={{
              display: {
                xs: "none",
                lg: "flex",
              },
              gap: 0.5,
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
            }}
          >

            {navigationLinks.map((link) => (

              <Button
                key={link.path}
                component={RouterLink}
                to={link.path}
                color="primary"
                sx={{
                  fontSize: "0.8rem",

                  fontWeight:
                    location.pathname === link.path
                      ? "bold"
                      : "normal",

                  borderBottom:
                    location.pathname === link.path
                      ? "2px solid"
                      : "2px solid transparent",

                  borderRadius: 0,
                  whiteSpace: "nowrap",
                }}
              >

                {link.label}

              </Button>

            ))}

          </Box>

          {/* Mobile Navigation */}

          <Box
            sx={{
              display: {
                xs: "flex",
                lg: "none",
              },
              alignItems: "center",
              width: "100%",
            }}
          >

            <IconButton
              color="inherit"
              aria-label="Open navigation menu"
              onClick={handleMenuOpen}
            >

              <MenuIcon />

            </IconButton>

            <Typography
              variant="h6"
              sx={{
                ml: 2,
                fontSize: {
                  xs: "0.9rem",
                  sm: "1.1rem",
                },
              }}
            >
              Course Registration System
            </Typography>

            <Menu
              anchorEl={menuAnchor}
              open={Boolean(menuAnchor)}
              onClose={handleMenuClose}
            >

              {navigationLinks.map((link) => (

                <MenuItem
                  key={link.path}
                  component={RouterLink}
                  to={link.path}
                  selected={
                    location.pathname === link.path
                  }
                  onClick={handleMenuClose}
                >

                  {link.label}

                </MenuItem>

              ))}

            </Menu>

          </Box>

        </Toolbar>

      </AppBar>

      {/* Prevent fixed navigation from covering content */}

      <Toolbar />

      {/* Website Header */}

      <Header />

      {/* Main Page Content */}

      <Container
        component="main"
        maxWidth="xl"
        sx={{
          flexGrow: 1,
          py: 4,
          color: "text.primary",
          bgcolor: "background.default",
        }}
      >

        <Routes>

          {/* Home */}

          <Route
            path="/"
            element={<Home />}
          />

          {/* Enroll Student */}

          <Route
            path="/enroll_student"
            element={<EnrollStudent />}
          />

          {/* Add Instructor */}

          <Route
            path="/add_instructor"
            element={<AddInstructor />}
          />

          {/* Add Course */}

          <Route
            path="/add_course"
            element={<AddCourse />}
          />

          {/* Register Course */}

          <Route
            path="/register_course"
            element={<RegisterCourse />}
          />

          {/* Drop Course */}

          <Route
            path="/drop_course"
            element={<DropCourse />}
          />

          {/* View Courses */}

          <Route
            path="/view_courses"
            element={<ViewCourses />}
          />

          {/* View Students */}

          <Route
            path="/view_students"
            element={<ViewStudents />}
          />

          {/* Existing Student Management Page */}

          <Route
            path="/student_management"
            element={<ManageStudents />}
          />

          {/* Existing Instructor Management Page */}

          <Route
            path="/instructor_management"
            element={<ManageInstructors />}
          />

          {/* Existing Course Management Page */}

          <Route
            path="/course_management"
            element={<ManageCourses />}
          />

          {/* Manual */}

          <Route
            path="/manual"
            element={<Manual />}
          />

          {/* Page Not Found */}

          <Route
            path="*"
            element={

              <Paper
                sx={{
                  p: 4,
                  textAlign: "center",
                }}
              >

                <Typography
                  variant="h5"
                  gutterBottom
                >
                  Page Not Found
                </Typography>

                <Typography sx={{ mb: 2 }}>
                  The requested page could not be found.
                </Typography>

                <Button
                  component={RouterLink}
                  to="/"
                  variant="contained"
                >
                  Return Home
                </Button>

              </Paper>

            }
          />

        </Routes>

      </Container>

      {/* Footer */}

      <Box
        component="footer"
        sx={{
          bgcolor: "background.default",
          color: "text.primary",
          textAlign: "center",
          p: 2,
        }}
      >

        <Typography variant="body2">
          Course Registration System
        </Typography>

        <Typography variant="caption">
          Collin Gladen | Ian Hufford | Claire Line
        </Typography>

      </Box>

      {/* Help Button */}

      <Button
        component={RouterLink}
        to="/manual"
        variant="contained"
        startIcon={<HelpIcon />}
        sx={{
          position: "fixed",
          bottom: 20,
          right: 20,
          zIndex: 1200,
          boxShadow: 3,
        }}
      >
        Help
      </Button>

    </Box>

  );
}

// Application Theme and Router
export function App() {

  return (

    <StrictMode>

      <ThemeProvider theme={DarkMode}>

        <CssBaseline />

        <BrowserRouter>

          <Main />

        </BrowserRouter>

      </ThemeProvider>

    </StrictMode>

  );
}

// Website Header
function Header() {

  return (

    <Box
      sx={{
        textAlign: "center",
        pt: 3,
        pb: 1,
        px: 2,
      }}
    >

      <Typography
        variant="h1"
        sx={{
          fontSize: {
            xs: 24,
            sm: 36,
            md: 50,
          },
          color: "text.primary",
          fontWeight: "bold",
        }}
      >
        Course and Student Management System
      </Typography>

    </Box>

  );
}