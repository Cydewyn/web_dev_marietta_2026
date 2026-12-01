import * as React from "react";

import {
  Box,
  Typography,
  Paper,
  TextField,
  MenuItem,
  Button,
  Alert,
  CircularProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import QuestionMarkIcon from "@mui/icons-material/QuestionMark";

// Student database record
interface StudentRecord {
  StudentID: number;
  FirstName: string;
  LastName: string;
  Email: string;
}

// Instructor database record
interface InstructorRecord {
  InstructorID: number;
  FirstName: string;
  LastName: string;
  Email: string;
}

// Course database record
interface CourseRecord {
  CourseID: number;
  CoursePrefix: string;
  CourseNumber: number;
  CourseSection: number;
  CourseName?: string;
  Semester: string;
  Year: number;
  DaysOffered: string;
  TimeOffered: string;
  Room?: string;
  CreditHours: number;
  EnrollmentCap: number;
  InstructorID?: number;
  InstructorFirstName?: string;
  InstructorLastName?: string;
}

// API routes
// These must match the Express backend.
const STUDENTS_API = "/apis/getAllStudents";
const INSTRUCTORS_API = "/apis/getAllInstructors";
const STUDENT_COURSES_API = "/apis/getStudentCourses";
const INSTRUCTOR_COURSES_API = "/apis/getInstructorCourses";

// Shared dropdown styling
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

// Retrieve database records
async function fetchRecords<T>(
  url: string,
  property: string
): Promise<T[]> {

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Unable to retrieve ${property} from the database.`
    );
  }

  const data = await response.json();

  const records = Array.isArray(data)
    ? data
    : data?.[property];

  if (!Array.isArray(records)) {
    throw new Error(
      `The API returned an invalid ${property} response.`
    );
  }

  return records;
}

function ViewCourses() {

  // Help dialog state
  const [open, setOpen] = React.useState(false);

  // Viewing mode
  const [viewMode, setViewMode] =
    React.useState("student");

  // Database records
  const [students, setStudents] =
    React.useState<StudentRecord[]>([]);

  const [instructors, setInstructors] =
    React.useState<InstructorRecord[]>([]);

  const [courses, setCourses] =
    React.useState<CourseRecord[]>([]);

  // Selected student or instructor
  const [selectedID, setSelectedID] =
    React.useState("");

  // Loading and error states
  const [loadingPeople, setLoadingPeople] =
    React.useState(true);

  const [loadingCourses, setLoadingCourses] =
    React.useState(false);

  const [error, setError] = React.useState("");

  const [searched, setSearched] =
    React.useState(false);

  // Retrieve students and instructors
  async function loadPeople() {

    setLoadingPeople(true);
    setError("");
    setSelectedID("");
    setCourses([]);
    setSearched(false);

    try {

      const [studentList, instructorList] =
        await Promise.all([
          fetchRecords<StudentRecord>(
            STUDENTS_API,
            "students"
          ),

          fetchRecords<InstructorRecord>(
            INSTRUCTORS_API,
            "instructors"
          ),
        ]);

      // Sort students alphabetically
      studentList.sort(
        (a, b) =>
          a.LastName.localeCompare(b.LastName) ||
          a.FirstName.localeCompare(b.FirstName)
      );

      // Sort instructors alphabetically
      instructorList.sort(
        (a, b) =>
          a.LastName.localeCompare(b.LastName) ||
          a.FirstName.localeCompare(b.FirstName)
      );

      setStudents(studentList);
      setInstructors(instructorList);

    } catch (err) {

      setStudents([]);
      setInstructors([]);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the database."
      );

    } finally {

      setLoadingPeople(false);

    }
  }

  // Load database records when the page opens
  React.useEffect(() => {
    void loadPeople();
  }, []);

  // Handle viewing mode change
  function handleViewModeChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {

    setViewMode(event.target.value);
    setSelectedID("");
    setCourses([]);
    setError("");
    setSearched(false);

  }

  // Handle student or instructor selection
  function handlePersonChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {

    setSelectedID(event.target.value);
    setCourses([]);
    setError("");
    setSearched(false);

  }

  // Retrieve courses for selected person
  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (loadingPeople || loadingCourses) {
      return;
    }

    setError("");
    setCourses([]);
    setSearched(false);

    // Validate selection
    if (
      selectedID === "" ||
      !Number.isSafeInteger(Number(selectedID)) ||
      Number(selectedID) < 1
    ) {

      setError(
        viewMode === "student"
          ? "Please select a valid student."
          : "Please select a valid instructor."
      );

      return;
    }

    // Verify the selected person exists
    const personExists =
      viewMode === "student"
        ? students.some(
            (student) =>
              String(student.StudentID) === selectedID
          )
        : instructors.some(
            (instructor) =>
              String(instructor.InstructorID) === selectedID
          );

    if (!personExists) {
      setError("The selected person could not be found.");
      return;
    }

    setLoadingCourses(true);

    try {

      // Determine which API route to use
      const url =
        viewMode === "student"
          ? `${STUDENT_COURSES_API}?studentID=${encodeURIComponent(
              selectedID
            )}`
          : `${INSTRUCTOR_COURSES_API}?instructorID=${encodeURIComponent(
              selectedID
            )}`;

      // Retrieve courses
      const courseList =
        await fetchRecords<CourseRecord>(
          url,
          "courses"
        );

      // Sort courses
      courseList.sort(
        (a, b) =>
          a.Year - b.Year ||
          a.CoursePrefix.localeCompare(b.CoursePrefix) ||
          a.CourseNumber - b.CourseNumber ||
          a.CourseSection - b.CourseSection
      );

      setCourses(courseList);
      setSearched(true);

    } catch (err) {

      setCourses([]);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve courses."
      );

    } finally {

      setLoadingCourses(false);

    }
  }

  // Retrieve instructor name for student course table
  function getInstructorName(
    course: CourseRecord
  ): string {

    if (
      course.InstructorFirstName &&
      course.InstructorLastName
    ) {
      return (
        course.InstructorFirstName +
        " " +
        course.InstructorLastName
      );
    }

    const instructor = instructors.find(
      (record) =>
        Number(record.InstructorID) ===
        Number(course.InstructorID)
    );

    if (instructor) {
      return (
        instructor.FirstName +
        " " +
        instructor.LastName
      );
    }

    return "Not specified";
  }

  // Retrieve selected person's name
  const selectedPerson =
    viewMode === "student"
      ? students.find(
          (student) =>
            String(student.StudentID) === selectedID
        )
      : instructors.find(
          (instructor) =>
            String(instructor.InstructorID) === selectedID
        );

  const peopleCount =
    viewMode === "student"
      ? students.length
      : instructors.length;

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
            maxWidth: 1200,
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
            >
              View Courses
            </Typography>

            <IconButton
              onClick={() => setOpen(true)}
              aria-label="View Courses Help"
              sx={{
                minWidth: 32,
                minHeight: 32,
                ml: 2,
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
            onClose={() => setOpen(false)}
          >

            <DialogTitle>
              View Courses Help
            </DialogTitle>

            <DialogContent>

              <Typography component="p">
                This page allows users to view courses
                associated with existing students or
                instructors in the SQLite database.
              </Typography>

              <Typography component="p">
                Student Mode: Select a student to view
                all courses they are registered for.
              </Typography>

              <Typography component="p">
                Instructor Mode: Select an instructor
                to view all courses they teach.
              </Typography>

              <Typography component="p">
                Click View Courses to retrieve and
                display the selected person's courses.
              </Typography>

              <Typography>
                If no courses are found, a message
                will appear instead of an empty table.
              </Typography>

            </DialogContent>

            <DialogActions>

              <Button onClick={() => setOpen(false)}>
                Close
              </Button>

            </DialogActions>

          </Dialog>

          {/* Error Message */}

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 2 }}
            >
              {error}
            </Alert>
          )}

          {/* Loading Database Records */}

          {loadingPeople && (

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                mb: 2,
              }}
            >

              <CircularProgress size={24} />

              <Typography>
                Loading database records...
              </Typography>

            </Box>

          )}

          {/* Course Search Form */}

          <Box
            component="form"
            onSubmit={handleSubmit}
            noValidate
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              maxWidth: 600,
              mb: 4,
            }}
          >

            {/* Viewing Mode */}

            <TextField
              label="View Courses By"
              id="viewMode"
              select
              value={viewMode}
              onChange={handleViewModeChange}
              fullWidth
              disabled={
                loadingPeople || loadingCourses
              }
              sx={fieldStyle}
            >

              <MenuItem value="student">
                Student
              </MenuItem>

              <MenuItem value="instructor">
                Instructor
              </MenuItem>

            </TextField>

            {/* Student Dropdown */}

            {viewMode === "student" && (

              <TextField
                label="Select Student"
                id="studentID"
                select
                value={selectedID}
                onChange={handlePersonChange}
                fullWidth
                required
                disabled={
                  loadingPeople ||
                  loadingCourses ||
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

            )}

            {/* Instructor Dropdown */}

            {viewMode === "instructor" && (

              <TextField
                label="Select Instructor"
                id="instructorID"
                select
                value={selectedID}
                onChange={handlePersonChange}
                fullWidth
                required
                disabled={
                  loadingPeople ||
                  loadingCourses ||
                  instructors.length === 0
                }
                sx={fieldStyle}
              >

                <MenuItem value="">
                  Select an Instructor
                </MenuItem>

                {instructors.map((instructor) => (

                  <MenuItem
                    key={instructor.InstructorID}
                    value={String(
                      instructor.InstructorID
                    )}
                  >
                    {instructor.FirstName}
                    {" "}
                    {instructor.LastName}
                    {" — "}
                    {instructor.Email}
                  </MenuItem>

                ))}

              </TextField>

            )}

            {/* Empty Person List */}

            {!loadingPeople &&
              !error &&
              peopleCount === 0 && (

                <Alert severity="info">
                  No {viewMode === "student"
                    ? "students"
                    : "instructors"} were found
                  in the database.
                </Alert>

            )}

            {/* Submit Button */}

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={
                loadingPeople ||
                loadingCourses ||
                peopleCount === 0
              }
              sx={{
                fontWeight: "bold",
              }}
            >

              {loadingCourses
                ? "Loading Courses..."
                : "View Courses"}

            </Button>

            {/* Refresh Database Records */}

            <Button
              variant="outlined"
              onClick={loadPeople}
              disabled={
                loadingPeople || loadingCourses
              }
            >
              Refresh Students and Instructors
            </Button>

          </Box>

          {/* Course Loading Indicator */}

          {loadingCourses && (

            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 2,
                mb: 2,
              }}
            >

              <CircularProgress size={24} />

              <Typography>
                Retrieving courses...
              </Typography>

            </Box>

          )}

          {/* Results Heading */}

          {searched && selectedPerson && (

            <Box sx={{ mb: 2 }}>

              <Typography variant="h5">

                Courses for{" "}
                {selectedPerson.FirstName}
                {" "}
                {selectedPerson.LastName}

              </Typography>

              <Typography color="text.secondary">
                Total Courses: {courses.length}
              </Typography>

            </Box>

          )}

          {/* Empty Course Results */}

          {searched && courses.length === 0 && (

            <Alert severity="info">

              {viewMode === "student"
                ? "This student is not registered for any courses."
                : "This instructor is not assigned to any courses."}

            </Alert>

          )}

          {/* Course Results Table */}

          {searched && courses.length > 0 && (

            <TableContainer
              component={Paper}
              variant="outlined"
              sx={{
                overflowX: "auto",
              }}
            >

              <Table size="small">

                <TableHead>

                  <TableRow
                    sx={{
                      bgcolor: "action.hover",
                    }}
                  >

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Prefix
                    </TableCell>

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Number
                    </TableCell>

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Section
                    </TableCell>

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Course Name
                    </TableCell>

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Semester
                    </TableCell>

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Year
                    </TableCell>

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Days
                    </TableCell>

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Time
                    </TableCell>

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Room
                    </TableCell>

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Credit Hours
                    </TableCell>

                    {/* Instructor column only in student mode */}

                    {viewMode === "student" && (

                      <TableCell sx={{ fontWeight: "bold" }}>
                        Instructor
                      </TableCell>

                    )}

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Enrollment Cap
                    </TableCell>

                  </TableRow>

                </TableHead>

                <TableBody>

                  {courses.map((course) => (

                    <TableRow
                      key={course.CourseID}
                      hover
                    >

                      <TableCell>
                        {course.CoursePrefix}
                      </TableCell>

                      <TableCell>
                        {course.CourseNumber}
                      </TableCell>

                      <TableCell>
                        {String(
                          course.CourseSection
                        ).padStart(2, "0")}
                      </TableCell>

                      <TableCell>
                        {course.CourseName || "N/A"}
                      </TableCell>

                      <TableCell>
                        {course.Semester}
                      </TableCell>

                      <TableCell>
                        {course.Year}
                      </TableCell>

                      <TableCell>
                        {course.DaysOffered}
                      </TableCell>

                      <TableCell>
                        {course.TimeOffered}
                      </TableCell>

                      <TableCell>
                        {course.Room || "N/A"}
                      </TableCell>

                      <TableCell>
                        {course.CreditHours}
                      </TableCell>

                      {viewMode === "student" && (

                        <TableCell>
                          {getInstructorName(course)}
                        </TableCell>

                      )}

                      <TableCell>
                        {course.EnrollmentCap}
                      </TableCell>

                    </TableRow>

                  ))}

                </TableBody>

              </Table>

            </TableContainer>

          )}

        </Paper>

      </Box>

    </Box>

  );
}

export default ViewCourses;