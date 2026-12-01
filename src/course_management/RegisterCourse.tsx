import {
  Typography,
  Box,
  TextField,
  Button,
  Paper,
  MenuItem,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Alert,
  CircularProgress
} from "@mui/material";

import * as React from "react";
import QuestionMarkIcon from "@mui/icons-material/QuestionMark";

import { validateRegisterCourseForm } from "./RegisterCourseValidation";

// Import existing API function directly from api.ts
import { enrollStudent } from "../api.ts";

// Student database record
interface StudentRecord {
  StudentID: number;
  FirstName: string;
  LastName: string;
  Email: string;
}

// Course database record
interface CourseRecord {
  CourseID: number;
  Semester: string;
  Year: number;
  CoursePrefix: string;
  CourseNumber: number;
  CourseSection: number;
  CourseName?: string;
  Room?: string;
  DaysOffered: string;
  TimeOffered: string;
  CreditHours: number;
  EnrollmentCap: number;
}

// Database retrieval routes
const STUDENTS_API = "/apis/getAllStudents";
const COURSES_API = "/apis/getAllCourses";

// Shared dark-mode styling
const fieldStyle = {
  backgroundColor: "background.paper",
  borderRadius: 1,

  "& .MuiInputLabel-root": {
    color: "text.secondary"
  },

  "& .MuiOutlinedInput-root": {
    color: "text.primary",

    "& fieldset": {
      borderColor: "#777"
    },

    "&:hover fieldset": {
      borderColor: "white"
    },

    "&.Mui-focused fieldset": {
      borderColor: "primary.main"
    }
  },

  "& .MuiSvgIcon-root": {
    color: "text.primary"
  }
};

function RegisterCourse() {

  // Help dialog state
  const [open, setOpen] = React.useState(false);

  // Database records
  const [students, setStudents] =
    React.useState<StudentRecord[]>([]);

  const [courses, setCourses] =
    React.useState<CourseRecord[]>([]);

  // Selected database IDs
  const [studentID, setStudentID] = React.useState("");
  const [courseID, setCourseID] = React.useState("");

  // Loading and message states
  const [loadingData, setLoadingData] =
    React.useState(true);

  const [submitting, setSubmitting] =
    React.useState(false);

  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");

  // Open help dialog
  const handleClickOpen = () => {
    setOpen(true);
  };

  // Close help dialog
  const handleClose = () => {
    setOpen(false);
  };

  // Retrieve students and courses from SQLite
  async function loadDatabaseRecords() {

    setLoadingData(true);
    setError("");
    setSuccess("");

    try {

      const [studentResponse, courseResponse] =
        await Promise.all([
          fetch(STUDENTS_API),
          fetch(COURSES_API)
        ]);

      // Check student response
      if (!studentResponse.ok) {
        throw new Error(
          `Unable to retrieve students. HTTP ${studentResponse.status}.`
        );
      }

      // Check course response
      if (!courseResponse.ok) {
        throw new Error(
          `Unable to retrieve courses. HTTP ${courseResponse.status}.`
        );
      }

      // Verify student response is JSON
      if (
        !studentResponse.headers
          .get("content-type")
          ?.includes("application/json")
      ) {
        throw new Error(
          "The student API did not return JSON."
        );
      }

      // Verify course response is JSON
      if (
        !courseResponse.headers
          .get("content-type")
          ?.includes("application/json")
      ) {
        throw new Error(
          "The course API did not return JSON."
        );
      }

      // Convert responses into JSON
      const studentData = await studentResponse.json();
      const courseData = await courseResponse.json();

      // Support arrays or named response properties
      const studentList = Array.isArray(studentData)
        ? studentData
        : studentData?.students;

      const courseList = Array.isArray(courseData)
        ? courseData
        : courseData?.courses;

      // Validate student response
      if (!Array.isArray(studentList)) {
        throw new Error(
          "The student API returned an invalid response."
        );
      }

      // Validate course response
      if (!Array.isArray(courseList)) {
        throw new Error(
          "The course API returned an invalid response."
        );
      }

      // Normalize student database fields
      const normalizedStudents: StudentRecord[] =
        studentList.map((student) => ({
          StudentID: Number(student.StudentID),

          FirstName:
            student.StudentFirstName ??
            student.FirstName ??
            student.firstName ??
            "",

          LastName:
            student.StudentLastName ??
            student.LastName ??
            student.lastName ??
            "",

          Email:
            student.StudentEmail ??
            student.Email ??
            student.email ??
            ""
        }));

      // Sort students alphabetically
      normalizedStudents.sort(
        (a, b) =>
          a.LastName.localeCompare(b.LastName) ||
          a.FirstName.localeCompare(b.FirstName)
      );

      // Normalize course database fields
      const normalizedCourses: CourseRecord[] =
        courseList.map((course) => ({
          CourseID: Number(course.CourseID),
          Semester: course.Semester,
          Year: Number(course.Year),
          CoursePrefix: course.CoursePrefix,
          CourseNumber: Number(course.CourseNumber),
          CourseSection: Number(course.CourseSection),
          CourseName: course.CourseName,
          Room: course.Room,
          DaysOffered: course.DaysOffered,
          TimeOffered: course.TimeOffered,
          CreditHours: Number(course.CreditHours),
          EnrollmentCap: Number(course.EnrollmentCap)
        }));

      // Remove courses from previous years
      const currentYear = new Date().getFullYear();

      const availableCourses = normalizedCourses.filter(
        (course) => course.Year >= currentYear
      );

      // Sort courses by prefix, number, and section
      availableCourses.sort(
        (a, b) =>
          a.CoursePrefix.localeCompare(b.CoursePrefix) ||
          a.CourseNumber - b.CourseNumber ||
          a.CourseSection - b.CourseSection
      );

      // Store database records
      setStudents(normalizedStudents);
      setCourses(availableCourses);

      // Reset selected values
      setStudentID("");
      setCourseID("");

    } catch (err) {

      setStudents([]);
      setCourses([]);
      setStudentID("");
      setCourseID("");

      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the database."
      );

    } finally {

      setLoadingData(false);

    }
  }

  // Load database records when the page opens
  React.useEffect(() => {
    void loadDatabaseRecords();
  }, []);

  // Find selected student
  const selectedStudent = students.find(
    (student) =>
      String(student.StudentID) === studentID
  );

  // Find selected course
  const selectedCourse = courses.find(
    (course) =>
      String(course.CourseID) === courseID
  );

  // Validate and submit course registration
  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    // Prevent multiple submissions
    if (submitting || loadingData) {
      return;
    }

    // Clear previous messages
    setError("");
    setSuccess("");

    // Validate selected student and course
    const validation =
      validateRegisterCourseForm(event);

    if (!validation.valid) {
      setError(validation.errors.join("\n"));
      return;
    }

    const registration = validation.registration;

    // Verify student exists
    if (!selectedStudent) {
      setError(
        "The selected student could not be found."
      );
      return;
    }

    // Verify course exists
    if (!selectedCourse) {
      setError(
        "The selected course could not be found."
      );
      return;
    }

    setSubmitting(true);

    try {

      // Call the existing enrollStudent function
      // from api.ts.
      //
      // This function already checks:
      // 1. Existing enrollment
      // 2. Duplicate registration
      // 3. Enrollment capacity
      // 4. Database insertion

      const result = await enrollStudent(
        registration.studentID,
        registration.courseID
      );

      // Verify the database response
      if (
        result === null ||
        result === false ||
        result === undefined ||
        result?.success === false ||
        result?.error
      ) {

        throw new Error(
          result?.error ||
          result?.message ||
          "Unable to register the student for this course."
        );

      }

      // Display successful registration
      setSuccess(
        "Student registered successfully!\n\n" +
        `Student: ${selectedStudent.FirstName} ${selectedStudent.LastName}\n` +
        `Email: ${selectedStudent.Email}\n` +
        `Course: ${selectedCourse.CoursePrefix} ${selectedCourse.CourseNumber}\n` +
        `Section: ${String(selectedCourse.CourseSection).padStart(2, "0")}\n` +
        `Course Name: ${selectedCourse.CourseName || "Not specified"}\n` +
        `Semester: ${selectedCourse.Semester}\n` +
        `Year: ${selectedCourse.Year}\n` +
        `Credit Hours: ${selectedCourse.CreditHours}`
      );

      // Reset selected student and course
      setStudentID("");
      setCourseID("");

    } catch (err) {

      // Display API and database errors
      console.error("Registration error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "An unexpected registration error occurred."
      );

    } finally {

      // Re-enable submit button
      setSubmitting(false);

    }
  }

  return (

    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        flexDirection: "column",
        bgcolor: "background.default",
        color: "text.primary"
      }}
    >

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          padding: 4
        }}
      >

        <Paper
          elevation={3}
          sx={{
            padding: 4,
            maxWidth: 600,
            margin: "0 auto",
            backgroundColor: "background.paper",
            color: "text.primary"
          }}
        >

          {/* Page Title */}

          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              mb: 2
            }}
          >

            <Typography
              variant="h4"
              component="h1"
              sx={{ color: "text.primary" }}
            >
              Register Course
            </Typography>

            {/* Help Button */}

            <IconButton
              onClick={handleClickOpen}
              aria-label="Register Course Help"
              sx={{
                width: "2.5vw",
                height: "2.5vw",
                minWidth: 32,
                minHeight: 32,
                ml: "1vw",
                border: "solid 1px",
                borderColor: "primary.main"
              }}
            >
              <QuestionMarkIcon />
            </IconButton>

          </Box>

          {/* Help Dialog */}

          <Dialog
            open={open}
            onClose={handleClose}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
          >

            <DialogTitle
              id="alert-dialog-title"
              sx={{ color: "text.primary" }}
            >
              Register Course Help
            </DialogTitle>

            <DialogContent>

              <Typography
                id="alert-dialog-description"
                variant="body2"
                sx={{ color: "text.primary" }}
              >
                On this page, you can register existing
                students for courses stored in the SQLite
                database.
              </Typography>

              <List>

                <ListItem>
                  <ListItemText
                    primary="Select Student"
                    secondary="Required. Select an existing student from the dropdown. Students are identified by their name and email address."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Select Course"
                    secondary="Required. Select an existing course from the dropdown. Courses are identified by their prefix, number, section, semester, and year."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Course Information"
                    secondary="After selecting a course, its information will appear below the dropdown."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Duplicate Registrations"
                    secondary="Students cannot register for the same course more than once."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Enrollment Capacity"
                    secondary="Students cannot register for a course that has reached its maximum enrollment capacity."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Submitting Registration"
                    secondary="Click Submit to register the selected student. A confirmation or error message will appear after the database responds."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Refresh Database Records"
                    secondary="Click Refresh Students and Courses to retrieve the latest information from the database."
                  />
                </ListItem>

              </List>

            </DialogContent>

            <DialogActions>

              <Button onClick={handleClose}>
                Close
              </Button>

            </DialogActions>

          </Dialog>

          {/* Error Message */}

          {error && (

            <Alert
              severity="error"
              sx={{
                mb: 2,
                whiteSpace: "pre-line"
              }}
            >
              {error}
            </Alert>

          )}

          {/* Success Message */}

          {success && (

            <Alert
              severity="success"
              sx={{
                mb: 2,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere"
              }}
            >
              {success}
            </Alert>

          )}

          {/* Database Loading Indicator */}

          {loadingData && (

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                mb: 3
              }}
            >

              <CircularProgress size={24} />

              <Typography>
                Loading database records...
              </Typography>

            </Box>

          )}

          {/* Empty Student List */}

          {!loadingData && !error &&
            students.length === 0 && (

            <Alert severity="warning" sx={{ mb: 2 }}>
              No students were found. Please add a student
              before registering for a course.
            </Alert>

          )}

          {/* Empty Course List */}

          {!loadingData && !error &&
            courses.length === 0 && (

            <Alert severity="warning" sx={{ mb: 2 }}>
              No available courses were found. Please add
              a course before registering a student.
            </Alert>

          )}

          {/* Register Course Form */}

          <Box
            component="form"
            onSubmit={handleSubmit}
            noValidate
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2
            }}
          >

            {/* Student Dropdown */}

            <TextField
              label="Select Student"
              id="studentID"
              name="studentID"
              select
              value={studentID}
              onChange={(event) => {
                setStudentID(event.target.value);
                setError("");
                setSuccess("");
              }}
              fullWidth
              required
              disabled={
                loadingData ||
                submitting ||
                students.length === 0
              }
              sx={fieldStyle}
            >

              <MenuItem value="">
                Select a Student
              </MenuItem>

              {students.map((student) => (

                <MenuItem
                  key={student.StudentID}
                  value={String(student.StudentID)}
                >
                  {student.FirstName} {student.LastName}
                  {" — "}
                  {student.Email}
                </MenuItem>

              ))}

            </TextField>

            {/* Course Dropdown */}

            <TextField
              label="Select Course"
              id="courseID"
              name="courseID"
              select
              value={courseID}
              onChange={(event) => {
                setCourseID(event.target.value);
                setError("");
                setSuccess("");
              }}
              fullWidth
              required
              disabled={
                loadingData ||
                submitting ||
                courses.length === 0
              }
              sx={fieldStyle}
            >

              <MenuItem value="">
                Select a Course
              </MenuItem>

              {courses.map((course) => (

                <MenuItem
                  key={course.CourseID}
                  value={String(course.CourseID)}
                >

                  {course.CoursePrefix}
                  {" "}
                  {course.CourseNumber}
                  {"-"}
                  {String(course.CourseSection).padStart(2, "0")}
                  {" — "}
                  {course.CourseName || "Unnamed Course"}
                  {" ("}
                  {course.Semester}
                  {" "}
                  {course.Year}
                  {")"}

                </MenuItem>

              ))}

            </TextField>

            {/* Selected Student Information */}

            {selectedStudent && (

              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderColor: "#777",
                  bgcolor: "background.paper"
                }}
              >

                <Typography
                  variant="h6"
                  gutterBottom
                >
                  Student Information
                </Typography>

                <Typography>
                  Name: {selectedStudent.FirstName}
                  {" "}
                  {selectedStudent.LastName}
                </Typography>

                <Typography>
                  Email: {selectedStudent.Email}
                </Typography>

              </Paper>

            )}

            {/* Selected Course Information */}

            {selectedCourse && (

              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderColor: "#777",
                  bgcolor: "background.paper"
                }}
              >

                <Typography
                  variant="h6"
                  gutterBottom
                >
                  Course Information
                </Typography>

                <Typography>
                  Course: {selectedCourse.CoursePrefix}
                  {" "}
                  {selectedCourse.CourseNumber}
                  {"-"}
                  {String(selectedCourse.CourseSection).padStart(2, "0")}
                </Typography>

                <Typography>
                  Course Name: {
                    selectedCourse.CourseName ||
                    "Not specified"
                  }
                </Typography>

                <Typography>
                  Semester: {selectedCourse.Semester}
                </Typography>

                <Typography>
                  Year: {selectedCourse.Year}
                </Typography>

                <Typography>
                  Room: {
                    selectedCourse.Room ||
                    "Not specified"
                  }
                </Typography>

                <Typography>
                  Days Offered: {selectedCourse.DaysOffered}
                </Typography>

                <Typography>
                  Class Time: {selectedCourse.TimeOffered}
                </Typography>

                <Typography>
                  Credit Hours: {selectedCourse.CreditHours}
                </Typography>

                <Typography>
                  Enrollment Cap: {selectedCourse.EnrollmentCap}
                </Typography>

              </Paper>

            )}

            {/* Submit Button */}

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={
                loadingData ||
                submitting ||
                students.length === 0 ||
                courses.length === 0
              }
              sx={{
                backgroundColor: "primary.main",
                color: "primary.contrastText",
                fontWeight: "bold",
                mt: 2,

                "&:hover": {
                  backgroundColor: "primary.dark"
                }
              }}
            >

              {submitting
                ? "Registering..."
                : "Submit"}

            </Button>

            {/* Refresh Database Records */}

            <Button
              variant="outlined"
              onClick={loadDatabaseRecords}
              disabled={loadingData || submitting}
            >
              Refresh Students and Courses
            </Button>

          </Box>

        </Paper>

      </Box>

    </Box>

  );
}

export default RegisterCourse;