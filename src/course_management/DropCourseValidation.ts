import type { FormEvent } from "react";

// Drop Course Form Validation
export function validateDropForm(
  event: FormEvent<HTMLFormElement>
) {
  event.preventDefault();

  // Get the submitted form
  const form = event.currentTarget;
  const formData = new FormData(form);

  // Retrieve selected student and course IDs
  const studentID = String(
    formData.get("studentID") ?? ""
  ).trim();

  const courseID = String(
    formData.get("courseID") ?? ""
  ).trim();

  // Store validation errors
  const errors: string[] = [];

  // Validate selected student
  if (studentID === "") {
    errors.push("Please select a student.");
  } else if (
    !/^\d+$/.test(studentID) ||
    !Number.isSafeInteger(Number(studentID)) ||
    Number(studentID) < 1
  ) {
    errors.push("Please select a valid student.");
  }

  // Validate selected course
  if (courseID === "") {
    errors.push("Please select a course to drop.");
  } else if (
    !/^\d+$/.test(courseID) ||
    !Number.isSafeInteger(Number(courseID)) ||
    Number(courseID) < 1
  ) {
    errors.push("Please select a valid course.");
  }

  // Return validation errors
  if (errors.length > 0) {
    return {
      valid: false as const,
      errors: errors,
    };
  }

  // Return validated information
  return {
    valid: true as const,
    registration: {
      studentID: Number(studentID),
      courseID: Number(courseID),
    },
  };
}