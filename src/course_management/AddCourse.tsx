import * as React from "react";

import {
  Typography,
  Box,
  TextField,
  Button,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Alert
} from "@mui/material";

import QuestionMarkIcon from "@mui/icons-material/QuestionMark";

import type { SelectChangeEvent } from "@mui/material/Select";

import dayjs from "dayjs";
import type { Dayjs } from "dayjs";

import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

import {
  validateCourseForm,
  getClassTimes
} from "./AddCourseValidation";

// Import existing API functions
import { addCourse, selectInstructor } from "../api";

// Shared dark-mode styling
const fieldStyles = {
  "& .MuiInputLabel-root": {
    color: "#bbb"
  },

  "& .MuiOutlinedInput-root": {
    color: "white",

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
    color: "white"
  }
};

function AddCourse() {

  // Date picker limits
  const rollingMinDate = dayjs().startOf("year");
  const rollingMaxDate = dayjs().add(6, "year").endOf("year");

  // Help dialog state
  const [open, setOpen] = React.useState(false);

  // Form submission states
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");

  // Dropdown states
  const [semester, setSemester] = React.useState("");
  const [daysOffered, setDaysOffered] = React.useState("");
  const [classTime, setClassTime] = React.useState("");

  // Course year state
  const [courseYear, setCourseYear] =
    React.useState<Dayjs | null>(
      dayjs().add(1, "year")
    );

  // Open help dialog
  const handleClickOpen = () => {
    setOpen(true);
  };

  // Close help dialog
  const handleClose = () => {
    setOpen(false);
  };

  // Semester dropdown
  const handleSemesterChange = (
    event: SelectChangeEvent
  ) => {
    setSemester(event.target.value);
  };

  // Days Offered dropdown
  const handleDaysChange = (
    event: SelectChangeEvent
  ) => {
    setDaysOffered(event.target.value);
    setClassTime("");
  };

  // Class Time dropdown
  const handleTimeChange = (
    event: SelectChangeEvent
  ) => {
    setClassTime(event.target.value);
  };

  // Validate and submit course information
  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    // Prevent multiple submissions
    if (loading) {
      return;
    }

    // Clear previous messages
    setError("");
    setSuccess("");

    const form = event.currentTarget;

    // Run course validation
    const validation = validateCourseForm(event);

    if (!validation.valid) {
      setError(validation.errors.join("\n"));
      return;
    }

    const course = validation.course;

    setLoading(true);

    try {

      // Find instructor using the existing API function
      const instructorResult = await selectInstructor(
        course.instructorFirstName,
        course.instructorLastName
      );

      // Check for API errors
      if (
        instructorResult === false ||
        instructorResult === null ||
        instructorResult === undefined ||
        instructorResult?.success === false ||
        instructorResult?.error
      ) {
        throw new Error(
          "Unable to retrieve instructor information from the database."
        );
      }

      // Handle either an array or a single instructor record
      const instructors = Array.isArray(instructorResult)
        ? instructorResult
        : [instructorResult];

      // Check whether the instructor exists
      if (instructors.length === 0) {
        throw new Error(
          "Instructor not found. Please add the instructor before creating the course."
        );
      }

      // Prevent selecting the wrong instructor
      if (instructors.length > 1) {
        throw new Error(
          "Multiple instructors have this name. Unable to determine which instructor should teach this course."
        );
      }

      const instructorRecord = instructors[0];

      // Retrieve instructor first name
      const firstName =
        instructorRecord.InstructorFirstName ??
        instructorRecord.FirstName ??
        instructorRecord.firstName;

      // Retrieve instructor last name
      const lastName =
        instructorRecord.InstructorLastName ??
        instructorRecord.LastName ??
        instructorRecord.lastName;

      // Retrieve instructor rank
      const rank =
        instructorRecord.InstructorRank ??
        instructorRecord.Rank ??
        instructorRecord.rank;

      // Retrieve instructor email
      const email =
        instructorRecord.InstructorEmail ??
        instructorRecord.Email ??
        instructorRecord.email;

      // Retrieve instructor department
      const department =
        instructorRecord.InstructorDepartment ??
        instructorRecord.Department ??
        instructorRecord.department ??
        undefined;

      // Check that the instructor record is complete
      if (!firstName || !lastName || !rank || !email) {
        throw new Error(
          "The database returned incomplete instructor information."
        );
      }

      // Build the instructor object from the database fields.
      const instructor = {
        firstName,
        lastName,
        rank,
        email,
        department: department || undefined
      };

      // Submit course using the existing API function
      const result = await addCourse(
        course.semester,
        Number(course.year),
        course.coursePrefix,
        Number(course.courseNumber),
        Number(course.courseSection),
        course.daysOffered,
        course.timeOffered,
        Number(course.creditHours),
        Number(course.enrollmentCap),
        instructor,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        course.courseName || undefined,
        course.room || undefined
      );

      // Check whether the database operation succeeded
      if (
        result === null ||
        result === false ||
        result === undefined ||
        result?.success === false ||
        result?.error
      ) {

        const responseMessage =
          typeof result?.message === "string" && result.message
            ? result.message
            : typeof result?.error === "string" && result.error
              ? result.error
              : "Unable to add course to the database.";

        throw new Error(responseMessage);
      }

      // Display confirmation after successful submission
      setSuccess(
        "Course added successfully!\n\n" +
        `Semester: ${course.semester}\n` +
        `Year: ${course.year}\n` +
        `Course: ${course.coursePrefix} ${course.courseNumber}\n` +
        `Section: ${String(course.courseSection).padStart(2, "0")}\n` +
        `Course Name: ${course.courseName || "Not specified"}\n` +
        `Room: ${course.room || "Not specified"}\n` +
        `Days Offered: ${course.daysOffered}\n` +
        `Class Time: ${course.timeOffered}\n` +
        `Credit Hours: ${course.creditHours}\n` +
        `Instructor: ${firstName} ${lastName}\n` +
        `Enrollment Cap: ${course.enrollmentCap}`
      );

      // Reset form fields
      form.reset();

      // Reset dropdowns and date picker
      setSemester("");
      setDaysOffered("");
      setClassTime("");
      setCourseYear(dayjs().add(1, "year"));

    } catch (err) {

      // Display database or connection errors
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected database error occurred."
      );

    } finally {

      // Re-enable the submit button
      setLoading(false);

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
            maxWidth: 650,
            margin: "0 auto",
            bgcolor: "background.paper",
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
              Add Course
            </Typography>

            {/* Help Button */}

            <IconButton
              onClick={handleClickOpen}
              aria-label="Add Course Help"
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
              Add Course Help
            </DialogTitle>

            <DialogContent>

              <Typography
                id="alert-dialog-description"
                variant="body2"
                sx={{ color: "text.primary" }}
              >
                On this page, you can create new courses
                that students can register for. Courses
                will be stored in the SQLite database.
                The following are acceptable values for
                the form fields.
              </Typography>

              <List>

                <ListItem>
                  <ListItemText
                    primary="Semester"
                    secondary="Required. Select Spring, Summer, or Fall. Winter semester is not an option."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Course Year"
                    secondary="Required. Select the year in which the course will be offered from the date picker."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Course Prefix"
                    secondary="Required. Enter 3 or 4 capital letters, such as ART, MATH, or CSCI."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Course Number"
                    secondary="Required. Enter a three-digit course number between 100 and 499."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Course Section"
                    secondary="Required. Enter 00 if there is only one section. Otherwise, enter two digits between 01 and 99."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Course Name"
                    secondary="Optional. Enter the course's name. Letters, numbers, spaces, apostrophes, and hyphens are permitted."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Room"
                    secondary="Optional. Enter a building name followed by a room number, such as THOM 203 or BART 289."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Days Offered"
                    secondary="Required. Select the days during which the course is offered. This determines the available class times."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Class Time"
                    secondary="Required. Select an available time slot for the course."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Credit Hours"
                    secondary="Required. Enter a number between 0 and 4."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Instructor First Name"
                    secondary="Required. Enter the instructor's first name exactly as it appears in the database."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Instructor Last Name"
                    secondary="Required. Enter the instructor's last name exactly as it appears in the database."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Enrollment Cap"
                    secondary="Required. Enter a two-digit enrollment cap between 01 and 99."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Instructor Requirement"
                    secondary="The instructor must already exist in the database. Use the Add Instructor page before creating a course."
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

          {/* Validation and Database Errors */}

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

          {/* Database Confirmation */}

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

          {/* Add Course Form */}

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

            {/* Semester */}

            <FormControl
              fullWidth
              required
              disabled={loading}
              sx={fieldStyles}
            >

              <InputLabel id="semesterLabel">
                Semester
              </InputLabel>

              <Select
                labelId="semesterLabel"
                id="semester"
                name="semester"
                value={semester}
                label="Semester"
                onChange={handleSemesterChange}
              >

                <MenuItem value="Spring">
                  Spring
                </MenuItem>

                <MenuItem value="Summer">
                  Summer
                </MenuItem>

                <MenuItem value="Fall">
                  Fall
                </MenuItem>

              </Select>

            </FormControl>

            {/* Course Year */}

            <LocalizationProvider
              dateAdapter={AdapterDayjs}
            >

              <DatePicker
                label="Course Year"
                views={["year"]}
                value={courseYear}
                onChange={(newValue) =>
                  setCourseYear(newValue)
                }
                minDate={rollingMinDate}
                maxDate={rollingMaxDate}
                disabled={loading}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    required: true,
                    helperText: "Select Course Year",
                    sx: fieldStyles
                  }
                }}
              />

            </LocalizationProvider>

            {/* Hidden year value for validation */}

            <input
              type="hidden"
              id="courseYear"
              name="courseYear"
              value={
                courseYear && courseYear.isValid()
                  ? courseYear.year()
                  : ""
              }
            />

            {/* Course Prefix */}

            <TextField
              label="Course Prefix"
              id="coursePrefix"
              name="coursePrefix"
              variant="outlined"
              fullWidth
              required
              disabled={loading}
              sx={fieldStyles}
            />

            {/* Course Number */}

            <TextField
              label="Course Number"
              id="courseNumber"
              name="courseNumber"
              variant="outlined"
              type="text"
              fullWidth
              required
              disabled={loading}
              sx={fieldStyles}
            />

            {/* Course Section */}

            <TextField
              label="Course Section"
              id="courseSection"
              name="courseSection"
              variant="outlined"
              type="text"
              fullWidth
              required
              disabled={loading}
              sx={fieldStyles}
            />

            {/* Course Name */}

            <TextField
              label="Course Name"
              id="courseName"
              name="courseName"
              variant="outlined"
              fullWidth
              disabled={loading}
              sx={fieldStyles}
            />

            {/* Room */}

            <TextField
              label="Room"
              id="room"
              name="room"
              variant="outlined"
              fullWidth
              disabled={loading}
              sx={fieldStyles}
            />

            {/* Days Offered */}

            <FormControl
              fullWidth
              required
              disabled={loading}
              sx={fieldStyles}
            >

              <InputLabel id="daysOfferedLabel">
                Days Offered
              </InputLabel>

              <Select
                labelId="daysOfferedLabel"
                id="daysOffered"
                name="daysOffered"
                value={daysOffered}
                label="Days Offered"
                onChange={handleDaysChange}
              >

                <MenuItem value="MWF">
                  Monday / Wednesday / Friday
                </MenuItem>

                <MenuItem value="MW">
                  Monday / Wednesday
                </MenuItem>

                <MenuItem value="TR">
                  Tuesday / Thursday
                </MenuItem>

                <MenuItem value="Monday">
                  Monday
                </MenuItem>

                <MenuItem value="Tuesday">
                  Tuesday
                </MenuItem>

                <MenuItem value="Wednesday">
                  Wednesday
                </MenuItem>

                <MenuItem value="Thursday">
                  Thursday
                </MenuItem>

              </Select>

            </FormControl>

            {/* Class Time */}

            <FormControl
              fullWidth
              required
              disabled={loading || daysOffered === ""}
              sx={fieldStyles}
            >

              <InputLabel id="classTimeLabel">
                Class Time
              </InputLabel>

              <Select
                labelId="classTimeLabel"
                id="classTime"
                name="classTime"
                value={classTime}
                label="Class Time"
                onChange={handleTimeChange}
              >

                {getClassTimes(daysOffered).map((time) => (

                  <MenuItem
                    key={time}
                    value={time}
                  >
                    {time}
                  </MenuItem>

                ))}

              </Select>

            </FormControl>

            {/* Credit Hours */}

            <TextField
              label="Credit Hours"
              id="creditHours"
              name="creditHours"
              variant="outlined"
              type="text"
              fullWidth
              required
              disabled={loading}
              sx={fieldStyles}
            />

            {/* Instructor First Name */}

            <TextField
              label="Instructor First Name"
              id="instructorFirstName"
              name="instructorFirstName"
              variant="outlined"
              fullWidth
              required
              disabled={loading}
              sx={fieldStyles}
            />

            {/* Instructor Last Name */}

            <TextField
              label="Instructor Last Name"
              id="instructorLastName"
              name="instructorLastName"
              variant="outlined"
              fullWidth
              required
              disabled={loading}
              sx={fieldStyles}
            />

            {/* Enrollment Cap */}

            <TextField
              label="Enrollment Cap"
              id="enrollmentCap"
              name="enrollmentCap"
              variant="outlined"
              type="text"
              fullWidth
              required
              disabled={loading}
              sx={fieldStyles}
            />

            {/* Submit Button */}

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                backgroundColor: "primary.main",
                color: "primary.contrastText",
                fontWeight: "bold",
                marginTop: 2,

                "&:hover": {
                  backgroundColor: "primary.dark"
                }
              }}
            >
              {loading ? "Submitting..." : "Submit"}
            </Button>

          </Box>

        </Paper>

      </Box>

    </Box>

  );
}

export default AddCourse;