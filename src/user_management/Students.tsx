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

import * as React from "react";
import QuestionMarkIcon from "@mui/icons-material/QuestionMark";

import { validateStudentForm } from "./StudentsValidation";
import { addStudent } from "../api";

function EnrollStudent() {

  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");
  const [studentYear, setStudentYear] =
    React.useState("Freshman");

  // Open help dialog
  const handleClickOpen = () => {
    setOpen(true);
  };

  // Close help dialog
  const handleClose = () => {
    setOpen(false);
  };

  // Shared styling for form fields
  const fieldStyle = {
    borderRadius: 1,

    "& .MuiInputLabel-root": {
      color: "text.secondary"
    },

    "& .MuiInputLabel-root.Mui-focused": {
      color: "primary.main"
    },

    "& .MuiOutlinedInput-input": {
      color: "text.primary"
    },

    "& .MuiOutlinedInput-root": {
      color: "text.primary"
    },

    "& .MuiOutlinedInput-notchedOutline": {
      borderColor: "primary.main"
    },

    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: "primary.main"
    },

    "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "primary.main"
    },

    "& .MuiSelect-icon": {
      color: "text.secondary"
    }
  };

  // Validate and submit student information
  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (loading) {
      return;
    }

    setError("");
    setSuccess("");

    const form = event.currentTarget;

    // Run student validation
    const validation = validateStudentForm(event);

    if (!validation.valid) {
      setError(validation.errors.join("\n"));
      return;
    }

    const student = validation.student;

    setLoading(true);

    try {

      // Call the existing API function
      const result = await addStudent(
        student.firstName,
        student.lastName,
        student.classRank,
        student.email,
        student.major || undefined
      );

      // Check the database response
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
          "Unable to enroll student in the database."
        );
      }

      // Display successful enrollment confirmation
      setSuccess(
        "Student enrolled successfully!\n\n" +
        `First Name: ${student.firstName}\n` +
        `Last Name: ${student.lastName}\n` +
        `Class Year: ${student.classRank}\n` +
        `Major: ${student.major || "Undeclared"}\n` +
        `Email: ${student.email}`
      );

      // Clear the form
      form.reset();
      setStudentYear("Freshman");

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "An unexpected database error occurred."
      );

    } finally {

      setLoading(false);

    }
  }

  return (

    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        flexDirection: "column"
      }}
    >

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          padding: 4,
          backgroundColor: "background.default"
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
              Register Student
            </Typography>

            {/* Help Button */}

            <IconButton
              onClick={handleClickOpen}
              aria-label="Enroll Student Help"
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
              Enroll Student Help
            </DialogTitle>

            <DialogContent>

              <Typography
                id="alert-dialog-description"
                variant="body2"
                sx={{ color: "text.primary" }}
              >
                On this page, you can enroll new students
                into the Course Registration System.
                Student information will be stored in
                the SQLite database.
              </Typography>

              <List>

                <ListItem>
                  <ListItemText
                    primary="Student First Name"
                    secondary="Required. Enter the student's first name in its entirety. Spaces, hyphens, and apostrophes are permitted."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Student Last Name"
                    secondary="Required. Enter the student's last name in its entirety. Spaces, hyphens, and apostrophes are permitted."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Student Class Year"
                    secondary="Required. Select the student's current class year. Freshman: fewer than 30 credit hours. Sophomore: 30-59 credit hours. Junior: 60-89 credit hours. Senior: 90 or more credit hours."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Student Major"
                    secondary="Optional. Enter the student's major or leave the field blank if the student is undeclared. Spaces, apostrophes, and hyphens are allowed."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Student Email"
                    secondary="Required. Only @marietta.edu emails are permitted in the formats ab123@marietta.edu or abc123@marietta.edu."
                  />
                </ListItem>

                <ListItem>
                  <ListItemText
                    primary="Submitting Student Information"
                    secondary="Click Submit to validate and store the student's information in the database. A confirmation message will appear when the request succeeds."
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

          {/* Student Enrollment Form */}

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

            {/* Student First Name */}

            <TextField
              label="Student's First Name"
              id="studentFirstName"
              name="studentFirstName"
              variant="outlined"
              fullWidth
              required
              disabled={loading}
              sx={fieldStyle}
            />

            {/* Student Last Name */}

            <TextField
              label="Student's Last Name"
              id="studentLastName"
              name="studentLastName"
              variant="outlined"
              fullWidth
              required
              disabled={loading}
              sx={fieldStyle}
            />

            {/* Student Class Year */}

            <FormControl
              fullWidth
              required
              disabled={loading}
              sx={fieldStyle}
            >

              <InputLabel id="student-year-label">
                Student's Class Year
              </InputLabel>

              <Select
                labelId="student-year-label"
                id="studentYear"
                name="studentYear"
                label="Student's Class Year"
                value={studentYear}
                onChange={(event) =>
                  setStudentYear(event.target.value)
                }
              >

                <MenuItem value="Freshman">
                  Freshman
                </MenuItem>

                <MenuItem value="Sophomore">
                  Sophomore
                </MenuItem>

                <MenuItem value="Junior">
                  Junior
                </MenuItem>

                <MenuItem value="Senior">
                  Senior
                </MenuItem>

              </Select>

            </FormControl>

            {/* Student Major */}

            <TextField
              label="Student's Major"
              id="studentMajor"
              name="studentMajor"
              variant="outlined"
              fullWidth
              disabled={loading}
              sx={fieldStyle}
            />

            {/* Student Email */}

            <TextField
              label="Student's Email Address"
              id="studentEmail"
              name="studentEmail"
              type="email"
              variant="outlined"
              fullWidth
              required
              disabled={loading}
              sx={fieldStyle}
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

export default EnrollStudent;