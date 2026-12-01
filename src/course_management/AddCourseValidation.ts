import type { FormEvent } from "react";

// Available class times based on days offered
export function getClassTimes(daysOffered: string): string[] {
  switch (daysOffered) {
    case "MWF":
      return [
        "8:00 AM - 8:50 AM",
        "9:00 AM - 9:50 AM",
        "10:00 AM - 10:50 AM",
        "11:00 AM - 11:50 AM",
        "12:00 PM - 12:50 PM",
        "1:00 PM - 1:50 PM",
        "2:00 PM - 2:50 PM",
        "3:00 PM - 3:50 PM",
      ];

    case "MW":
      return [
        "9:00 AM - 10:50 AM",
        "1:00 PM - 2:15 PM",
        "1:00 PM - 2:50 PM",
        "2:00 PM - 3:15 PM",
      ];

    case "TR":
      return [
        "8:00 AM - 9:15 AM",
        "9:30 AM - 10:45 AM",
        "11:00 AM - 12:15 PM",
        "1:00 PM - 2:15 PM",
        "2:30 PM - 3:45 PM",
      ];

    case "Monday":
    case "Tuesday":
    case "Wednesday":
    case "Thursday":
      return [
        "1:00 PM - 4:00 PM",
        "2:00 PM - 5:00 PM",
        "7:00 PM - 9:30 PM",
      ];

    default:
      return [];
  }
}

export function validateCourseForm(
  event: FormEvent<HTMLFormElement>
) {
  event.preventDefault();

  const form = event.currentTarget;
  const formData = new FormData(form);

  // Retrieve form values
  const getValue = (name: string): string => {
    return String(formData.get(name) ?? "").trim();
  };

  const semester = getValue("semester");
  const courseYear = getValue("courseYear");
  const coursePrefix = getValue("coursePrefix");
  const courseNumber = getValue("courseNumber");
  const courseSection = getValue("courseSection");
  const courseName = getValue("courseName");
  const room = getValue("room");
  const daysOffered = getValue("daysOffered");
  const classTime = getValue("classTime");
  const creditHours = getValue("creditHours");
  const instructorFirstName = getValue("instructorFirstName");
  const instructorLastName = getValue("instructorLastName");
  const enrollmentCap = getValue("enrollmentCap");

  // Regular expression patterns
  const yearPattern = /^\d{4}$/;
  const prefixPattern = /^[A-Z]{3,4}$/;
  const numberPattern = /^\d{3}$/;
  const sectionPattern = /^\d{2}$/;
  const roomPattern = /^[A-Za-z' ]+\s+\d{2,3}[A-Za-z]?$/;
  const namePattern = /^[A-Za-z '-]+$/;
  const courseNamePattern = /^[A-Za-z0-9 '-]+$/;
  const creditPattern = /^\d+(\.\d+)?$/;
  const enrollmentPattern = /^\d{2}$/;

  const errors: string[] = [];

  const currentYear = new Date().getFullYear();

  // Semester
  if (!["Spring", "Summer", "Fall"].includes(semester)) {
    errors.push("Please select a valid semester.");
  }

  // Course Year
  if (courseYear === "") {
    errors.push("Course Year is required.");
  } else if (!yearPattern.test(courseYear)) {
    errors.push("Course Year must contain exactly 4 digits.");
  } else if (
    Number(courseYear) < currentYear ||
    Number(courseYear) > currentYear + 6
  ) {
    errors.push(
      `Course Year must be between ${currentYear} and ${currentYear + 6}.`
    );
  }

  // Course Prefix
  if (coursePrefix === "") {
    errors.push("Course Prefix is required.");
  } else if (!prefixPattern.test(coursePrefix)) {
    errors.push(
      "Course Prefix must contain 3 or 4 capital letters."
    );
  }

  // Course Number
  if (courseNumber === "") {
    errors.push("Course Number is required.");
  } else if (!numberPattern.test(courseNumber)) {
    errors.push(
      "Course Number must contain exactly 3 digits."
    );
  } else if (
    Number(courseNumber) < 100 ||
    Number(courseNumber) > 499
  ) {
    errors.push(
      "Course Number must be between 100 and 499."
    );
  }

  // Course Section
  if (courseSection === "") {
    errors.push("Course Section is required.");
  } else if (!sectionPattern.test(courseSection)) {
    errors.push(
      "Course Section must contain exactly 2 digits."
    );
  }

  // Course Name (optional)
  if (
    courseName !== "" &&
    !courseNamePattern.test(courseName)
  ) {
    errors.push(
      "Course Name may only contain letters, numbers, spaces, hyphens, and apostrophes."
    );
  }

  // Room (optional)
  if (room !== "" && !roomPattern.test(room)) {
    errors.push(
      "Room must contain a building name followed by a 2 or 3 digit room number and an optional letter."
    );
  }

  // Days Offered
  if (
    ![
      "MWF",
      "MW",
      "TR",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
    ].includes(daysOffered)
  ) {
    errors.push("Please select valid days offered.");
  }

  // Class Time
  if (classTime === "") {
    errors.push("Class Time is required.");
  } else if (!getClassTimes(daysOffered).includes(classTime)) {
    errors.push(
      "Please select a valid class time for the selected days."
    );
  }

  // Credit Hours
  if (creditHours === "") {
    errors.push("Credit Hours is required.");
  } else if (
    !creditPattern.test(creditHours) ||
    Number(creditHours) < 0 ||
    Number(creditHours) > 4
  ) {
    errors.push(
      "Credit Hours must be a number between 0 and 4."
    );
  }

  // Instructor First Name
  if (instructorFirstName === "") {
    errors.push("Instructor First Name is required.");
  } else if (!namePattern.test(instructorFirstName)) {
    errors.push(
      "Instructor First Name can only contain letters, spaces, hyphens, and apostrophes."
    );
  }

  // Instructor Last Name
  if (instructorLastName === "") {
    errors.push("Instructor Last Name is required.");
  } else if (!namePattern.test(instructorLastName)) {
    errors.push(
      "Instructor Last Name can only contain letters, spaces, hyphens, and apostrophes."
    );
  }

  // Enrollment Cap
  if (enrollmentCap === "") {
    errors.push("Enrollment Cap is required.");
  } else if (!enrollmentPattern.test(enrollmentCap)) {
    errors.push(
      "Enrollment Cap must contain exactly 2 digits."
    );
  } else if (
    Number(enrollmentCap) < 1 ||
    Number(enrollmentCap) > 99
  ) {
    errors.push(
      "Enrollment Cap must be between 1 and 99."
    );
  }

  // Return validation errors
  if (errors.length > 0) {
    return {
      valid: false as const,
      errors: errors,
    };
  }

  // Return validated course information
  return {
    valid: true as const,
    course: {
      semester: semester,
      year: Number(courseYear),
      coursePrefix: coursePrefix,
      courseNumber: Number(courseNumber),
      courseSection: Number(courseSection),
      courseName: courseName || undefined,
      room: room || undefined,
      daysOffered: daysOffered,
      timeOffered: classTime,
      creditHours: Number(creditHours),
      instructorFirstName: instructorFirstName,
      instructorLastName: instructorLastName,
      enrollmentCap: Number(enrollmentCap),
    },
  };
}