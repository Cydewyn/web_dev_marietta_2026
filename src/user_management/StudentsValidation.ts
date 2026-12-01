import type { FormEvent } from "react";

export function validateStudentForm(
  event: FormEvent<HTMLFormElement>
) {
  // Prevent the form from refreshing
  event.preventDefault();

  console.log("Validation function is running!");

  const form = event.currentTarget;

  const firstName = (
    form.querySelector("#studentFirstName") as HTMLInputElement
  ).value.trim();

  const lastName = (
    form.querySelector("#studentLastName") as HTMLInputElement
  ).value.trim();

  const studentMajor = (
    form.querySelector("#studentMajor") as HTMLInputElement
  ).value.trim();

  const studentEmail = (
    form.querySelector("#studentEmail") as HTMLInputElement
  ).value.trim();

  const studentYear = String(
    new FormData(form).get("studentYear") ?? ""
  );

  // Validation patterns
  const namePattern = /^[A-Za-z '-]+$/;

  const emailPattern =
    /^[A-Za-z]{2,3}[0-9]{3}@marietta\.edu$/;

  const errors: string[] = [];

  // Validate first name
  if (firstName === "") {
    errors.push("Student's First Name is required.");
  } else if (!namePattern.test(firstName)) {
    errors.push(
      "Student's First Name may only contain letters, spaces, hyphens, and apostrophes."
    );
  }

  // Validate last name
  if (lastName === "") {
    errors.push("Student's Last Name is required.");
  } else if (!namePattern.test(lastName)) {
    errors.push(
      "Student's Last Name may only contain letters, spaces, hyphens, and apostrophes."
    );
  }

  // Validate class year
  if (
    !["Freshman", "Sophomore", "Junior", "Senior"]
      .includes(studentYear)
  ) {
    errors.push("Please select a valid class year.");
  }

  // Validate major (optional)
  if (
    studentMajor !== "" &&
    !namePattern.test(studentMajor)
  ) {
    errors.push(
      "Student's Major may only contain letters, spaces, hyphens, and apostrophes."
    );
  }

  // Validate email
  if (studentEmail === "") {
    errors.push("Student's Email Address is required.");
  } else if (!emailPattern.test(studentEmail)) {
    errors.push(
      "Email must follow the format ab123@marietta.edu or abc123@marietta.edu."
    );
  }

  // Return validation errors
  if (errors.length > 0) {
    return {
      valid: false as const,
      errors: errors
    };
  }

  // Return validated student information
  return {
    valid: true as const,
    student: {
      firstName: firstName,
      lastName: lastName,
      classRank: studentYear,
      email: studentEmail,
      major: studentMajor || undefined
    }
  };
}