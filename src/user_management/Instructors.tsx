import {
  Box,
  Typography,
  TextField,
  Button,
  MenuItem,
  Paper,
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

import { validateInstructorForm } from "./InstructorsValidation";
import { addInstructor } from "../api";

// Shared styling for every field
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

export default function Instructors() {

  // Help dialog state
  const [open, setOpen] = React.useState(false);

  // Form submission states
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");

  // Instructor rank state
  const [instructorRank, setInstructorRank] =
    React.useState("Instructor");

  // Open help dialog
  const handleClickOpen = () => {
    setOpen(true);
  };

  // Close help dialog
  const handleClose = () => {
    setOpen(false);
  };

  // Validate and submit instructor information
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

    // Run instructor validation
    const validation = validateInstructorForm(event);

    // Display validation errors
    if (!validation.valid) {
      setError(validation.errors.join("\n"));
      return;
    }

    const instructor = validation.instructor;

    setLoading(true);

    try {

      // Call the existing API function from api.ts
      const result = await addInstructor(
        instructor.firstName,
        instructor.lastName,
        instructor.rank,
        instructor.email,
        instructor.department || undefined
      );

      // Check whether the database request succeeded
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
          "Unable to add instructor to the database."
        );
      }

      // Display confirmation after the API responds
      setSuccess(
        "Instructor added successfully!\n\n" +
        `First Name: ${instructor.firstName}\n` +
        `Last Name: ${instructor.lastName}\n` +
        `Department: ${instructor.department || "Not specified"}\n` +
        `Rank: ${instructor.rank}\n` +
        `Email: ${instructor.email}`
      );

      // Clear the form after successful submission
      form.reset();

      // Reset instructor rank
      setInstructorRank("Instructor");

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
        flexGrow: 1,
        p: 4,
        backgroundColor: "background.default"
      }}
    >

      <Paper
        elevation={3}
        sx={{
          p: 4,
          maxWidth: 600,
          mx: "auto",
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
            Add Instructor
          </Typography>

          {/* Help Button */}

          <IconButton
            onClick={handleClickOpen}
            aria-label="Add Instructor Help"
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
            Add Instructor Help
          </DialogTitle>

          <DialogContent>

            <Typography
              id="alert-dialog-description"
              variant="body2"
              sx={{ color: "text.primary" }}
            >
              On this page, you can add new instructors
              before creating courses. Instructor information
              will be stored in the SQLite database.
              The following explains what is acceptable
              for each field.
            </Typography>

            <List>

              <ListItem>
                <ListItemText
                  primary="Instructor First Name"
                  secondary="Required. Enter the instructor's first name in its entirety. For example, 'David' or 'Fatima.' Spaces, hyphens, and apostrophes are permitted."
                />
              </ListItem>

              <ListItem>
                <ListItemText
                  primary="Instructor Last Name"
                  secondary="Required. Enter the instructor's last name in its entirety. For example, 'Williams,' 'O'Connell', 'al-Sayid,' or 'de las Casas.' Spaces, hyphens, and apostrophes are permitted."
                />
              </ListItem>

              <ListItem>
                <ListItemText
                  primary="Instructor Department"
                  secondary="Optional. Enter the instructor's department. For example, 'English' or 'Mathematics and Computer Science.' Please spell out department names in their entirety with no abbreviations."
                />
              </ListItem>

              <ListItem>
                <ListItemText
                  primary="Instructor Rank"
                  secondary="Required. Select the instructor's rank from the dropdown."
                />
              </ListItem>

              <ListItem>
                <ListItemText
                  primary="Instructor Email"
                  secondary="Required. Enter the instructor's email. Only @marietta.edu emails are permitted in the formats ab123@marietta.edu or abc123@marietta.edu."
                />
              </ListItem>

              <ListItem>
                <ListItemText
                  primary="Submitting Instructor Information"
                  secondary="Click Submit to validate and store the instructor's information in the database. A confirmation message will appear when the request succeeds."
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

        {/* Instructor Registration Form */}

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

          {/* First Name */}

          <TextField
            id="instructorFirstName"
            name="instructorFirstName"
            label="Instructor First Name"
            variant="outlined"
            fullWidth
            required
            disabled={loading}
            sx={fieldStyles}
          />

          {/* Last Name */}

          <TextField
            id="instructorLastName"
            name="instructorLastName"
            label="Instructor Last Name"
            variant="outlined"
            fullWidth
            required
            disabled={loading}
            sx={fieldStyles}
          />

          {/* Department */}

          <TextField
            id="instructorDepartment"
            name="instructorDepartment"
            label="Instructor Department"
            variant="outlined"
            fullWidth
            disabled={loading}
            sx={fieldStyles}
          />

          {/* Rank */}

          <TextField
            id="instructorRank"
            name="instructorRank"
            label="Instructor Rank"
            select
            value={instructorRank}
            onChange={(event) =>
              setInstructorRank(event.target.value)
            }
            fullWidth
            required
            disabled={loading}
            sx={fieldStyles}
          >

            <MenuItem value="Instructor">
              Instructor
            </MenuItem>

            <MenuItem value="Assistant Professor">
              Assistant Professor
            </MenuItem>

            <MenuItem value="Associate Professor">
              Associate Professor
            </MenuItem>

            <MenuItem value="Professor">
              Professor
            </MenuItem>

          </TextField>

          {/* Email */}

          <TextField
            id="instructorEmail"
            name="instructorEmail"
            label="Instructor Email Address"
            type="email"
            variant="outlined"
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

  );
}