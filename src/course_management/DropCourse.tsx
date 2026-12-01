import * as React from "react";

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
  CircularProgress,
} from "@mui/material";

import QuestionMarkIcon from "@mui/icons-material/QuestionMark";

import { validateDropForm } from "./DropCourseValidation";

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

// Database API routes
// Update these if the backend uses different route names.
const STUDENTS_API = "/apis/getAllStudents";
const STUDENT_COURSES_API = "/apis/getStudentCourses";
const DROP_COURSE_API = "/apis/dropCourse";

async function dropCourse(studentID: number, courseID: number) {
  const response = await fetch(DROP_COURSE_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ studentID, courseID }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || "Unable to drop the selected course."
    );
  }

  return data;
}

// Shared field styling
const fieldStyle = {
  backgroundColor: "background.paper",
  borderRadius: 1,

  "& .MuiInputLabel-root": {
    color: "text.secondary",
  },

  "& .MuiOutlinedInput-root": {
    color: "text.primary",

    "& fieldset": {
      borderColor: "#777",
    },

    "&:hover fieldset": {
      borderColor: "white",
    },

    "&.Mui-focused fieldset": {
      borderColor: "primary.main",
    },
  },

  "& .MuiSvgIcon-root": {
    color: "text.primary",
  },
};

function DropCourse() {

  // Help dialog state
  const [open, setOpen] = React.useState(false);

  // Database records
  const [students, setStudents] =
    React.useState<StudentRecord[]>([]);

  const [courses, setCourses] =
    React.useState<CourseRecord[]>([]);

  // Selected student and course IDs
  const [studentID, setStudentID] = React.useState("");
  const [courseID, setCourseID] = React.useState("");

  // Loading states
  const [loadingStudents, setLoadingStudents] =
    React.useState(true);

  const [loadingCourses, setLoadingCourses] =
    React.useState(false);

  const [submitting, setSubmitting] =
    React.useState(false);

  // Message states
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

  // Retrieve all students from the database
  async function loadStudents() {

    setLoadingStudents(true);
    setError("");
    setSuccess("");

    setStudentID("");
    setCourseID("");
    setCourses([]);

    try {

      const response = await fetch(STUDENTS_API);

      if (!response.ok) {
        throw new Error(
          "Unable to retrieve students from the database."
        );
      }

      const data = await response.json();

      // Support arrays or named response properties
      const studentList = Array.isArray(data)
        ? data
        : data.students;

      if (!Array.isArray(studentList)) {
        throw new Error(
          "The student API returned an invalid response."
        );
      }

      // Sort students alphabetically
      const sortedStudents = [...studentList].sort(
        (a: StudentRecord, b: StudentRecord) =>
          a.LastName.localeCompare(b.LastName) ||
          a.FirstName.localeCompare(b.FirstName)
      );

      setStudents(sortedStudents);

    } catch (err) {

      setStudents([]);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the database."
      );

    } finally {

      setLoadingStudents(false);

    }
  }

  // Retrieve courses registered to a specific student
  async function loadStudentCourses(
    selectedStudentID: string
  ) {

    setLoadingCourses(true);
    setCourses([]);
    setCourseID("");

    try {

      const response = await fetch(
        `${STUDENT_COURSES_API}?studentID=${encodeURIComponent(
          selectedStudentID
        )}`
      );

      if (!response.ok) {
        throw new Error(
          "Unable to retrieve the student's registered courses."
        );
      }

      const data = await response.json();

      // Support arrays or named response properties
      const courseList = Array.isArray(data)
        ? data
        : data.courses;

      if (!Array.isArray(courseList)) {
        throw new Error(
          "The registered courses API returned an invalid response."
        );
      }

      // Sort courses by prefix, number, and section
      const sortedCourses = [...courseList].sort(
        (a: CourseRecord, b: CourseRecord) =>
          a.CoursePrefix.localeCompare(b.CoursePrefix) ||
          a.CourseNumber - b.CourseNumber ||
          a.CourseSection - b.CourseSection
      );

      setCourses(sortedCourses);

      return true;

    } catch (err) {

      setCourses([]);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve registered courses."
      );

      return false;

    } finally {

      setLoadingCourses(false);

    }
  }

  // Load students when the page opens
  React.useEffect(() => {
    void loadStudents();
  }, []);

  // Handle student selection
  async function handleStudentChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {

    const selectedID = event.target.value;

    setStudentID(selectedID);
    setCourseID("");
    setCourses([]);
    setError("");
    setSuccess("");

    // Retrieve courses for the selected student
    if (selectedID !== "") {
      await loadStudentCourses(selectedID);
    }
  }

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

  // Validate and submit drop request
  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (
      submitting ||
      loadingStudents ||
      loadingCourses
    ) {
      return;
    }

    setError("");
    setSuccess("");

    // Validate selected student and course
    const validation = validateDropForm(event);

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

    // Verify course belongs to the student
    if (!selectedCourse) {
      setError(
        "The student is not registered for the selected course."
      );
      return;
    }

    setSubmitting(true);

    try {

      // Remove registration from the database
      const result = await dropCourse(
        registration.studentID,
        registration.courseID
      );

      // Check database response
      if (
        result === null ||
        result === false ||
        result === undefined ||
        result?.success === false ||
        result?.error
      ) {
        throw new Error(
          result?.message ||
          result?.error ||
          "Unable to drop the selected course."
        );
      }

      // Display confirmation
      setSuccess(
        "Course drop request completed successfully!\n\n" +
        `Student: ${selectedStudent.FirstName} ${selectedStudent.LastName}\n` +
        `Email: ${selectedStudent.Email}\n` +
        `Course: ${selectedCourse.CoursePrefix} ${selectedCourse.CourseNumber}\n` +
        `Section: ${String(selectedCourse.CourseSection).padStart(2, "0")}\n` +
        `Course Name: ${selectedCourse.CourseName || "Not specified"}\n` +
        `Semester: ${selectedCourse.Semester}\n` +
        `Year: ${selectedCourse.Year}\n\n` +
        `Database Response: ${JSON.stringify(result)}`
      );

      // Reset course selection
      setCourseID("");

      // Refresh the student's registered courses
      const refreshed = await loadStudentCourses(
        String(registration.studentID)
      );

      if (!refreshed) {
        setError(
          "The drop request succeeded, but the updated course list could not be retrieved. Please refresh the list."
        );
      }

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "An unexpected database error occurred."
      );

    } finally {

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
        color: "text.primary",
      }}
    >

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          padding: 4,
        }}
      >

        <Paper
          elevation={3}
          sx={{
            padding: 4,
            maxWidth: 600,
            margin: "0 auto",
            bgcolor: "background.paper",
            color: "text.primary",
          }}
        >

          {/* Page Title */}

          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              mb: 2,
            }}
          >

            <Typography
              variant="h4"
              component="h1"
              sx={{ color: "text.primary" }}
            >
              Drop Course
            </Typography>

            {/* Help Button */}

            <IconButton
              onClick={handleClickOpen}
              aria-label="Drop Course Help"
              sx={{
                width: "2.5vw",
                height: "2.5vw",
                minWidth: 32,
                minHeight: 32,
                ml: "1vw",
                border: "solid 1px",
                borderColor: "primary.main",
              }}
            >
              <QuestionMarkIcon />
            </IconButton>

          </Box>

          {/* Help Dialog */}

          <Dialog
            open={open}
            onClose={handleClose}
            aria-labelledby="drop-dialog-title"
            aria-describedby="drop-dialog-description"
          >

            <DialogTitle
              id="drop-dialog-title"
              sx={{ color: "text.primary" }}
            >
              Drop Course Help
            </DialogTitle>

            <DialogContent>

              <Typography
                id="drop-dialog-description"
                variant="body2"
                sx={{ color: "text.primary" }}
              >
                On this page, you can remove a student
                from a course that they are currently
                registered for.
              </Typography>

              <List>

                <ListItem>
                  <ListItemText
                    primary="Select Student"
                    secondary="Required. Select an existing student from the database using their name and email address."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Select Course"
                    secondary="Required. Select a course that the student is currently registered for. Only registered courses will appear."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Course Information"
                    secondary="The selected course's information will appear below the dropdown."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Dropping a Course"
                    secondary="Click Submit to remove the student's registration from the database."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Confirmation"
                    secondary="A confirmation message will appear after a successful drop. The student's registered course list will automatically refresh."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="No Registered Courses"
                    secondary="If the selected student is not registered for any courses, there will be no courses available to drop."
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
                whiteSpace: "pre-line",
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
                overflowWrap: "anywhere",
              }}
            >
              {success}
            </Alert>
          )}

          {/* Loading Students */}

          {loadingStudents && (

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                mb: 3,
              }}
            >

              <CircularProgress size={24} />

              <Typography>
                Loading students...
              </Typography>

            </Box>

          )}

          {/* Empty Student List */}

          {!loadingStudents &&
            !error &&
            students.length === 0 && (

              <Alert severity="warning" sx={{ mb: 2 }}>
                No students were found in the database.
              </Alert>

          )}

          {/* Drop Course Form */}

          <Box
            component="form"
            onSubmit={handleSubmit}
            noValidate
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >

            {/* Student Dropdown */}

            <TextField
              label="Select Student"
              id="studentID"
              name="studentID"
              select
              value={studentID}
              onChange={handleStudentChange}
              fullWidth
              required
              disabled={
                loadingStudents ||
                loadingCourses ||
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

                  {student.FirstName}
                  {" "}
                  {student.LastName}
                  {" — "}
                  {student.Email}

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
                  bgcolor: "background.paper",
                }}
              >

                <Typography variant="h6" gutterBottom>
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

            {/* Loading Registered Courses */}

            {loadingCourses && (

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                }}
              >

                <CircularProgress size={24} />

                <Typography>
                  Loading registered courses...
                </Typography>

              </Box>

            )}

            {/* No Registered Courses */}

            {studentID !== "" &&
              !loadingCourses &&
              !error &&
              courses.length === 0 && (

                <Alert severity="info">
                  This student is not currently
                  registered for any courses.
                </Alert>

            )}

            {/* Registered Course Dropdown */}

            <TextField
              label="Select Course to Drop"
              id="courseID"
              name="courseID"
              select
              value={courseID}
              onChange={(event) =>
                setCourseID(event.target.value)
              }
              fullWidth
              required
              disabled={
                studentID === "" ||
                loadingCourses ||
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

            {/* Selected Course Information */}

            {selectedCourse && (

              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderColor: "#777",
                  bgcolor: "background.paper",
                }}
              >

                <Typography variant="h6" gutterBottom>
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

              </Paper>

            )}

            {/* Submit Button */}

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={
                loadingStudents ||
                loadingCourses ||
                submitting ||
                students.length === 0 ||
                courses.length === 0
              }
              sx={{
                fontWeight: "bold",
                marginTop: 2,
              }}
            >

              {submitting
                ? "Dropping Course..."
                : "Submit"}

            </Button>

            {/* Refresh Registered Courses */}

            <Button
              variant="outlined"
              disabled={
                studentID === "" ||
                loadingCourses ||
                submitting
              }
              onClick={() => {
                setError("");
                void loadStudentCourses(studentID);
              }}
            >
              Refresh Registered Courses
            </Button>

            {/* Refresh Student List */}

            <Button
              variant="outlined"
              onClick={loadStudents}
              disabled={
                loadingStudents ||
                loadingCourses ||
                submitting
              }
            >
              Refresh Students
            </Button>

          </Box>

        </Paper>

      </Box>

    </Box>

  );
}

export default DropCourse;