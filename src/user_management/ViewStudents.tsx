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
  ClassYear?: string;
  ClassRank?: string;
  Major?: string;
  Email: string;
  CourseID?: number;
  CoursePrefix?: string;
  CourseNumber?: number;
  CourseSection?: number;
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
}

// Semester record
interface SemesterRecord {
  Semester: string;
  Year: number;
}

// API routes
// These must match the Express backend.
const COURSES_API = "/apis/getAllCourses";
const COURSE_STUDENTS_API = "/apis/getCourseStudents";
const SEMESTER_STUDENTS_API = "/apis/getSemesterStudents";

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

function ViewStudents() {

  // Help dialog state
  const [open, setOpen] = React.useState(false);

  // Viewing mode
  const [viewMode, setViewMode] =
    React.useState("course");

  // Database records
  const [courses, setCourses] =
    React.useState<CourseRecord[]>([]);

  const [students, setStudents] =
    React.useState<StudentRecord[]>([]);

  const [semesters, setSemesters] =
    React.useState<SemesterRecord[]>([]);

  // Selected course and semester
  const [courseID, setCourseID] =
    React.useState("");

  const [selectedSemester, setSelectedSemester] =
    React.useState("");

  // Loading states
  const [loadingData, setLoadingData] =
    React.useState(true);

  const [loadingStudents, setLoadingStudents] =
    React.useState(false);

  // Message states
  const [error, setError] = React.useState("");

  const [searched, setSearched] =
    React.useState(false);

  // Retrieve courses and available semesters
  async function loadCourses() {

    setLoadingData(true);
    setError("");
    setStudents([]);
    setCourseID("");
    setSelectedSemester("");
    setSearched(false);

    try {

      const courseList =
        await fetchRecords<CourseRecord>(
          COURSES_API,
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

      // Generate available semesters from database courses
      const semesterList: SemesterRecord[] = [];

      courseList.forEach((course) => {

        const semesterExists = semesterList.some(
          (record) =>
            record.Semester === course.Semester &&
            Number(record.Year) === Number(course.Year)
        );

        if (!semesterExists) {

          semesterList.push({
            Semester: course.Semester,
            Year: Number(course.Year),
          });

        }
      });

      // Sort semesters chronologically
      const semesterOrder: Record<string, number> = {
        Spring: 1,
        Summer: 2,
        Fall: 3,
      };

      semesterList.sort(
        (a, b) =>
          a.Year - b.Year ||
          (semesterOrder[a.Semester] ?? 99) -
          (semesterOrder[b.Semester] ?? 99)
      );

      setSemesters(semesterList);

    } catch (err) {

      setCourses([]);
      setSemesters([]);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the database."
      );

    } finally {

      setLoadingData(false);

    }
  }

  // Load courses when the page opens
  React.useEffect(() => {
    void loadCourses();
  }, []);

  // Handle viewing mode change
  function handleViewModeChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {

    setViewMode(event.target.value);
    setCourseID("");
    setSelectedSemester("");
    setStudents([]);
    setError("");
    setSearched(false);

  }

  // Handle course selection
  function handleCourseChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {

    setCourseID(event.target.value);
    setStudents([]);
    setError("");
    setSearched(false);

  }

  // Handle semester selection
  function handleSemesterChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {

    setSelectedSemester(event.target.value);
    setStudents([]);
    setError("");
    setSearched(false);

  }

  // Find selected course
  const selectedCourse = courses.find(
    (course) =>
      String(course.CourseID) === courseID
  );

  // Find selected semester
  const semesterRecord = semesters.find(
    (semester) =>
      `${semester.Semester}-${semester.Year}` ===
      selectedSemester
  );

  // Retrieve registered students
  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (loadingData || loadingStudents) {
      return;
    }

    setError("");
    setStudents([]);
    setSearched(false);

    let url = "";

    // Course viewing mode
    if (viewMode === "course") {

      if (
        courseID === "" ||
        !Number.isSafeInteger(Number(courseID)) ||
        Number(courseID) < 1 ||
        !selectedCourse
      ) {

        setError("Please select a valid course.");
        return;

      }

      url =
        `${COURSE_STUDENTS_API}?courseID=` +
        encodeURIComponent(courseID);

    }

    // Semester viewing mode
    else {

      if (!semesterRecord) {

        setError("Please select a valid semester.");
        return;

      }

      url =
        `${SEMESTER_STUDENTS_API}?semester=` +
        encodeURIComponent(semesterRecord.Semester) +
        `&year=${semesterRecord.Year}`;

    }

    setLoadingStudents(true);

    try {

      // Retrieve students from the database
      const studentList =
        await fetchRecords<StudentRecord>(
          url,
          "students"
        );

      // Sort students alphabetically
      studentList.sort(
        (a, b) =>
          a.LastName.localeCompare(b.LastName) ||
          a.FirstName.localeCompare(b.FirstName) ||
          (a.CoursePrefix ?? "").localeCompare(
            b.CoursePrefix ?? ""
          ) ||
          (a.CourseNumber ?? 0) -
          (b.CourseNumber ?? 0)
      );

      setStudents(studentList);
      setSearched(true);

    } catch (err) {

      setStudents([]);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve registered students."
      );

    } finally {

      setLoadingStudents(false);

    }
  }

  // Count unique students
  const totalStudents = new Set(
    students.map((student) => student.StudentID)
  ).size;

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
              View Students
            </Typography>

            {/* Help Button */}

            <IconButton
              onClick={() => setOpen(true)}
              aria-label="View Students Help"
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
              View Students Help
            </DialogTitle>

            <DialogContent>

              <Typography component="p">
                This page allows users to view students
                registered for courses stored in the
                SQLite database.
              </Typography>

              <Typography component="p">
                Course Mode: Select a course to view
                all students registered for that course.
              </Typography>

              <Typography component="p">
                Semester Mode: Select a semester and
                year to view students registered for
                courses during that academic term.
              </Typography>

              <Typography component="p">
                Semester results also include the course
                prefix, number, and section associated
                with each registration.
              </Typography>

              <Typography component="p">
                A student registered for multiple courses
                may appear multiple times in semester mode.
              </Typography>

              <Typography>
                If no students are registered, a message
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

          {loadingData && (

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

          {/* Student Search Form */}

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
              label="View Students By"
              id="viewMode"
              select
              value={viewMode}
              onChange={handleViewModeChange}
              fullWidth
              disabled={
                loadingData || loadingStudents
              }
              sx={fieldStyle}
            >

              <MenuItem value="course">
                Course
              </MenuItem>

              <MenuItem value="semester">
                Semester
              </MenuItem>

            </TextField>

            {/* Course Dropdown */}

            {viewMode === "course" && (

              <TextField
                label="Select Course"
                id="courseID"
                select
                value={courseID}
                onChange={handleCourseChange}
                fullWidth
                required
                disabled={
                  loadingData ||
                  loadingStudents ||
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
                    {String(
                      course.CourseSection
                    ).padStart(2, "0")}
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

            )}

            {/* Semester Dropdown */}

            {viewMode === "semester" && (

              <TextField
                label="Select Semester"
                id="semester"
                select
                value={selectedSemester}
                onChange={handleSemesterChange}
                fullWidth
                required
                disabled={
                  loadingData ||
                  loadingStudents ||
                  semesters.length === 0
                }
                sx={fieldStyle}
              >

                <MenuItem value="">
                  Select a Semester
                </MenuItem>

                {semesters.map((semester) => (

                  <MenuItem
                    key={
                      `${semester.Semester}-${semester.Year}`
                    }
                    value={
                      `${semester.Semester}-${semester.Year}`
                    }
                  >

                    {semester.Semester}
                    {" "}
                    {semester.Year}

                  </MenuItem>

                ))}

              </TextField>

            )}

            {/* Empty Course List */}

            {!loadingData &&
              !error &&
              courses.length === 0 && (

                <Alert severity="info">
                  No courses were found in the database.
                  Please add a course before viewing
                  registered students.
                </Alert>

            )}

            {/* Submit Button */}

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={
                loadingData ||
                loadingStudents ||
                courses.length === 0
              }
              sx={{
                fontWeight: "bold",
              }}
            >

              {loadingStudents
                ? "Loading Students..."
                : "View Students"}

            </Button>

            {/* Refresh Database Records */}

            <Button
              variant="outlined"
              onClick={loadCourses}
              disabled={
                loadingData || loadingStudents
              }
            >
              Refresh Courses and Semesters
            </Button>

          </Box>

          {/* Student Loading Indicator */}

          {loadingStudents && (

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
                Retrieving registered students...
              </Typography>

            </Box>

          )}

          {/* Results Heading */}

          {searched && (

            <Box sx={{ mb: 2 }}>

              <Typography variant="h5">

                {viewMode === "course" && selectedCourse
                  ? `Students Registered for ${
                      selectedCourse.CoursePrefix
                    } ${
                      selectedCourse.CourseNumber
                    }-${String(
                      selectedCourse.CourseSection
                    ).padStart(2, "0")}`
                  : `Students Registered for ${
                      semesterRecord?.Semester
                    } ${semesterRecord?.Year}`}

              </Typography>

              {viewMode === "course" && selectedCourse && (

                <Typography color="text.secondary">
                  {selectedCourse.CourseName || "Unnamed Course"}
                  {" — "}
                  {selectedCourse.Semester}
                  {" "}
                  {selectedCourse.Year}
                </Typography>

              )}

              <Typography color="text.secondary">
                Total Students: {totalStudents}
              </Typography>

              {viewMode === "semester" && (

                <Typography color="text.secondary">
                  Total Registrations: {students.length}
                </Typography>

              )}

            </Box>

          )}

          {/* Empty Student Results */}

          {searched && students.length === 0 && (

            <Alert severity="info">

              {viewMode === "course"
                ? "No students are registered for this course."
                : "No students are registered for this semester."}

            </Alert>

          )}

          {/* Student Results Table */}

          {searched && students.length > 0 && (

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
                      First Name
                    </TableCell>

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Last Name
                    </TableCell>

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Class Year
                    </TableCell>

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Major
                    </TableCell>

                    <TableCell sx={{ fontWeight: "bold" }}>
                      Email
                    </TableCell>

                    {/* Course columns only in semester mode */}

                    {viewMode === "semester" && (

                      <>

                        <TableCell sx={{ fontWeight: "bold" }}>
                          Course Prefix
                        </TableCell>

                        <TableCell sx={{ fontWeight: "bold" }}>
                          Course Number
                        </TableCell>

                        <TableCell sx={{ fontWeight: "bold" }}>
                          Course Section
                        </TableCell>

                      </>

                    )}

                  </TableRow>

                </TableHead>

                <TableBody>

                  {students.map((student, index) => (

                    <TableRow
                      key={
                        `${student.StudentID}-${student.CourseID ?? index}`
                      }
                      hover
                    >

                      <TableCell>
                        {student.FirstName}
                      </TableCell>

                      <TableCell>
                        {student.LastName}
                      </TableCell>

                      <TableCell>
                        {student.ClassYear ||
                          student.ClassRank ||
                          "N/A"}
                      </TableCell>

                      <TableCell>
                        {student.Major || "Undeclared"}
                      </TableCell>

                      <TableCell>
                        {student.Email}
                      </TableCell>

                      {/* Semester-specific course information */}

                      {viewMode === "semester" && (

                        <>

                          <TableCell>
                            {student.CoursePrefix || "N/A"}
                          </TableCell>

                          <TableCell>
                            {student.CourseNumber ?? "N/A"}
                          </TableCell>

                          <TableCell>

                            {student.CourseSection !== undefined &&
                             student.CourseSection !== null
                              ? String(
                                  student.CourseSection
                                ).padStart(2, "0")
                              : "N/A"}

                          </TableCell>

                        </>

                      )}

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

export default ViewStudents;