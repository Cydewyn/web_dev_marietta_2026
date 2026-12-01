import fs from "fs";
import express from "express";
import type { Response } from "express";
import { createServer } from "vite";
import { initDB, db } from "../backend/databaseInitialization.ts";

// ==================== INITIALIZATION ====================

initDB();

const app = express();

const vite = await createServer({
    server: {
        middlewareMode: true
    },
    appType: "custom"
});

app.use(express.json());

// ==================== DATABASE HELPERS ====================

function queryRows(
    res: Response,
    sql: string,
    params: unknown[] = []
) {
    db.all(sql, params, (err, rows) => {
        if (err) {
            console.error(err.message);

            return res.status(500).json({
                error: err.message
            });
        }

        return res.json(rows);
    });
}

function queryOne(
    res: Response,
    sql: string,
    params: unknown[] = []
) {
    db.all(sql, params, (err, rows) => {
        if (err) {
            console.error(err.message);

            return res.status(500).json({
                error: err.message
            });
        }

        return res.json(rows[0] ?? null);
    });
}

function executeQuery(
    res: Response,
    sql: string,
    params: unknown[] = []
) {
    db.run(sql, params, function (err) {
        if (err) {
            console.error(err.message);

            return res.status(500).json({
                success: false,
                error: err.message
            });
        }

        return res.json({
            success: true,
            lastID: this.lastID,
            changes: this.changes
        });
    });
}

// ==================== DATABASE FIELD ALIASES ====================

const studentFields = `
    s.*,
    s.StudentFirstName AS FirstName,
    s.StudentLastName AS LastName,
    s.StudentEmail AS Email,
    s.StudentMajor AS Major
`;

const instructorFields = `
    i.*,
    i.InstructorFirstName AS FirstName,
    i.InstructorLastName AS LastName,
    i.InstructorEmail AS Email,
    i.InstructorRank AS Rank,
    i.InstructorDepartment AS Department
`;

const courseFields = `
    c.*,
    i.InstructorFirstName AS InstructorFirstName,
    i.InstructorLastName AS InstructorLastName
`;

const courseJoin = `
    FROM Course c
    LEFT JOIN Instructor i
        ON c.InstructorID = i.InstructorID
`;

// ==================== STUDENT API ====================

// Insert student with major
app.post("/apis/insertStudentwMajor", (req, res) => {
    executeQuery(
        res,
        `INSERT INTO Student (
            StudentFirstName,
            StudentLastName,
            ClassYear,
            StudentEmail,
            StudentMajor
        ) VALUES (?, ?, ?, ?, ?)`,
        [
            req.body.firstName,
            req.body.lastName,
            req.body.classYear,
            req.body.email,
            req.body.major
        ]
    );
});

// Insert student without major
app.post("/apis/insertStudentwoMajor", (req, res) => {
    executeQuery(
        res,
        `INSERT INTO Student (
            StudentFirstName,
            StudentLastName,
            ClassYear,
            StudentEmail
        ) VALUES (?, ?, ?, ?)`,
        [
            req.body.firstName,
            req.body.lastName,
            req.body.classYear,
            req.body.email
        ]
    );
});

// Retrieve all students
app.get("/apis/getAllStudents", (req, res) => {
    queryRows(
        res,
        `SELECT ${studentFields}
         FROM Student s
         ORDER BY
            s.StudentLastName,
            s.StudentFirstName`
    );
});

// Select student ID with major
app.get("/apis/selectStudentIDByDetailswMajor", (req, res) => {
    queryOne(
        res,
        `SELECT StudentID
         FROM Student
         WHERE StudentFirstName = ?
         AND StudentLastName = ?
         AND ClassYear = ?
         AND StudentEmail = ?
         AND StudentMajor = ?`,
        [
            req.query.firstName,
            req.query.lastName,
            req.query.classYear,
            req.query.email,
            req.query.major
        ]
    );
});

// Select student ID without major
app.get("/apis/selectStudentIDByDetails", (req, res) => {
    queryOne(
        res,
        `SELECT StudentID
         FROM Student
         WHERE StudentFirstName = ?
         AND StudentLastName = ?
         AND ClassYear = ?
         AND StudentEmail = ?`,
        [
            req.query.firstName,
            req.query.lastName,
            req.query.classYear,
            req.query.email
        ]
    );
});

// Delete student using details
app.post("/apis/deleteFromStudentByDetails", (req, res) => {
    executeQuery(
        res,
        `DELETE FROM Student
         WHERE StudentFirstName = ?
         AND StudentLastName = ?
         AND ClassYear = ?
         AND StudentEmail = ?
         AND StudentMajor IS ?`,
        [
            req.body.firstName,
            req.body.lastName,
            req.body.classYear,
            req.body.email,
            req.body.major ?? null
        ]
    );
});

// Delete student using ID
app.post("/apis/deleteFromStudentbyStudentID", (req, res) => {
    executeQuery(
        res,
        `DELETE FROM Student
         WHERE StudentID = ?`,
        [
            req.body.studentID
        ]
    );
});

// Select student using details with major
app.get("/apis/selectFromStudentByDetailswMajor", (req, res) => {
    queryRows(
        res,
        `SELECT ${studentFields}
         FROM Student s
         WHERE s.StudentFirstName = ?
         AND s.StudentLastName = ?
         AND s.ClassYear = ?
         AND s.StudentEmail = ?
         AND s.StudentMajor = ?`,
        [
            req.query.firstName,
            req.query.lastName,
            req.query.classYear,
            req.query.email,
            req.query.major
        ]
    );
});

// Select student using details without major
app.get("/apis/selectFromStudentByDetails", (req, res) => {
    queryRows(
        res,
        `SELECT ${studentFields}
         FROM Student s
         WHERE s.StudentFirstName = ?
         AND s.StudentLastName = ?
         AND s.ClassYear = ?
         AND s.StudentEmail = ?`,
        [
            req.query.firstName,
            req.query.lastName,
            req.query.classYear,
            req.query.email
        ]
    );
});

// Select student by first name
app.get("/apis/selectFromStudentByFirstName", (req, res) => {
    queryRows(
        res,
        `SELECT ${studentFields}
         FROM Student s
         WHERE s.StudentFirstName = ?`,
        [
            req.query.firstName
        ]
    );
});

// Select student by last name
app.get("/apis/selectFromStudentByLastName", (req, res) => {
    queryRows(
        res,
        `SELECT ${studentFields}
         FROM Student s
         WHERE s.StudentLastName = ?`,
        [
            req.query.lastName
        ]
    );
});

// Select student by first and last name
app.get("/apis/selectStudentByName", (req, res) => {
    queryRows(
        res,
        `SELECT ${studentFields}
         FROM Student s
         WHERE s.StudentFirstName = ?
         AND s.StudentLastName = ?`,
        [
            req.query.firstName,
            req.query.lastName
        ]
    );
});

// Select student by class year
app.get("/apis/selectFromStudentByClassYear", (req, res) => {
    queryRows(
        res,
        `SELECT ${studentFields}
         FROM Student s
         WHERE s.ClassYear = ?`,
        [
            req.query.classYear
        ]
    );
});

// Select student by email
app.get("/apis/selectFromStudentByEmail", (req, res) => {
    queryRows(
        res,
        `SELECT ${studentFields}
         FROM Student s
         WHERE s.StudentEmail = ?`,
        [
            req.query.email
        ]
    );
});

// Select student by major
app.get("/apis/selectFromStudentByMajor", (req, res) => {
    queryRows(
        res,
        `SELECT ${studentFields}
         FROM Student s
         WHERE s.StudentMajor = ?`,
        [
            req.query.major
        ]
    );
});

// Select student by ID
app.get("/apis/selectFromStudentByID", (req, res) => {
    queryRows(
        res,
        `SELECT ${studentFields}
         FROM Student s
         WHERE s.StudentID = ?`,
        [
            req.query.studentID
        ]
    );
});

// ==================== INSTRUCTOR API ====================

// Insert instructor with department
app.post("/apis/insertIntoInstructorwDepartment", (req, res) => {
    executeQuery(
        res,
        `INSERT INTO Instructor (
            InstructorFirstName,
            InstructorLastName,
            InstructorRank,
            InstructorEmail,
            InstructorDepartment
        ) VALUES (?, ?, ?, ?, ?)`,
        [
            req.body.firstName,
            req.body.lastName,
            req.body.rank,
            req.body.email,
            req.body.department
        ]
    );
});

// Insert instructor without department
app.post("/apis/insertIntoInstructorwoDepartment", (req, res) => {
    executeQuery(
        res,
        `INSERT INTO Instructor (
            InstructorFirstName,
            InstructorLastName,
            InstructorRank,
            InstructorEmail
        ) VALUES (?, ?, ?, ?)`,
        [
            req.body.firstName,
            req.body.lastName,
            req.body.rank,
            req.body.email
        ]
    );
});

// Retrieve all instructors
app.get("/apis/getAllInstructors", (req, res) => {
    queryRows(
        res,
        `SELECT ${instructorFields}
         FROM Instructor i
         ORDER BY
            i.InstructorLastName,
            i.InstructorFirstName`
    );
});

// Delete instructor using details
app.post("/apis/deleteFromInstructorByDetails", (req, res) => {
    executeQuery(
        res,
        `DELETE FROM Instructor
         WHERE InstructorFirstName = ?
         AND InstructorLastName = ?
         AND InstructorRank = ?
         AND InstructorEmail = ?
         AND InstructorDepartment IS ?`,
        [
            req.body.firstName,
            req.body.lastName,
            req.body.rank,
            req.body.email,
            req.body.department ?? null
        ]
    );
});

// Delete instructor using ID
app.post("/apis/deleteFromInstructorByInstructorID", (req, res) => {
    executeQuery(
        res,
        `DELETE FROM Instructor
         WHERE InstructorID = ?`,
        [
            req.body.instructorID
        ]
    );
});

// Select instructor using details with department
app.get("/apis/selectFromInstructorByDetailswDepartment", (req, res) => {
    queryRows(
        res,
        `SELECT ${instructorFields}
         FROM Instructor i
         WHERE i.InstructorFirstName = ?
         AND i.InstructorLastName = ?
         AND i.InstructorRank = ?
         AND i.InstructorEmail = ?
         AND i.InstructorDepartment = ?`,
        [
            req.query.firstName,
            req.query.lastName,
            req.query.rank,
            req.query.email,
            req.query.department
        ]
    );
});

// Select instructor using details without department
app.get("/apis/selectFromInstructorByDetailswoDepartment", (req, res) => {
    queryRows(
        res,
        `SELECT ${instructorFields}
         FROM Instructor i
         WHERE i.InstructorFirstName = ?
         AND i.InstructorLastName = ?
         AND i.InstructorRank = ?
         AND i.InstructorEmail = ?`,
        [
            req.query.firstName,
            req.query.lastName,
            req.query.rank,
            req.query.email
        ]
    );
});

// Select instructor ID with department
app.get("/apis/selectInstructorIDByDetailswDepartment", (req, res) => {
    queryOne(
        res,
        `SELECT InstructorID
         FROM Instructor
         WHERE InstructorFirstName = ?
         AND InstructorLastName = ?
         AND InstructorRank = ?
         AND InstructorEmail = ?
         AND InstructorDepartment = ?`,
        [
            req.query.firstName,
            req.query.lastName,
            req.query.rank,
            req.query.email,
            req.query.department
        ]
    );
});

// Select instructor ID without department
app.get("/apis/selectInstructorIDByDetailswoDepartment", (req, res) => {
    queryOne(
        res,
        `SELECT InstructorID
         FROM Instructor
         WHERE InstructorFirstName = ?
         AND InstructorLastName = ?
         AND InstructorRank = ?
         AND InstructorEmail = ?`,
        [
            req.query.firstName,
            req.query.lastName,
            req.query.rank,
            req.query.email
        ]
    );
});

// Select instructor by first name
app.get("/apis/selectFromInstructorByFirstName", (req, res) => {
    queryRows(
        res,
        `SELECT ${instructorFields}
         FROM Instructor i
         WHERE i.InstructorFirstName = ?`,
        [
            req.query.firstName
        ]
    );
});

// Select instructor by last name
app.get("/apis/selectFromInstructorByLastName", (req, res) => {
    queryRows(
        res,
        `SELECT ${instructorFields}
         FROM Instructor i
         WHERE i.InstructorLastName = ?`,
        [
            req.query.lastName
        ]
    );
});

// Select instructor by first and last name
app.get("/apis/selectInstructorByName", (req, res) => {
    queryRows(
        res,
        `SELECT ${instructorFields}
         FROM Instructor i
         WHERE i.InstructorFirstName = ?
         AND i.InstructorLastName = ?`,
        [
            req.query.firstName,
            req.query.lastName
        ]
    );
});

// Select instructor by rank
app.get("/apis/selectFromInstructorByInstructorRank", (req, res) => {
    queryRows(
        res,
        `SELECT ${instructorFields}
         FROM Instructor i
         WHERE i.InstructorRank = ?`,
        [
            req.query.rank
        ]
    );
});

// Select instructor by email
app.get("/apis/selectInstructorByEmail", (req, res) => {
    queryRows(
        res,
        `SELECT ${instructorFields}
         FROM Instructor i
         WHERE i.InstructorEmail = ?`,
        [
            req.query.email
        ]
    );
});

// Select instructor by department
app.get("/apis/selectInstructorByDepartment", (req, res) => {
    queryRows(
        res,
        `SELECT ${instructorFields}
         FROM Instructor i
         WHERE i.InstructorDepartment = ?`,
        [
            req.query.department
        ]
    );
});

// Select instructor by ID
app.get("/apis/selectFromInstructorByID", (req, res) => {
    queryRows(
        res,
        `SELECT ${instructorFields}
         FROM Instructor i
         WHERE i.InstructorID = ?`,
        [
            req.query.instructorID
        ]
    );
});

// ==================== COURSE API ====================

// Insert course with room and name
app.post("/apis/insertIntoCoursewRoom&Name", (req, res) => {
    executeQuery(
        res,
        `INSERT INTO Course (
            Semester,
            Year,
            CoursePrefix,
            CourseNumber,
            CourseSection,
            DaysOffered,
            TimeOffered,
            CreditHours,
            InstructorID,
            EnrollmentCap,
            CourseName,
            Room
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            req.body.semester,
            req.body.year,
            req.body.coursePrefix,
            req.body.courseNumber,
            req.body.courseSection,
            req.body.daysOffered,
            req.body.timeOffered,
            req.body.creditHours,
            req.body.instructorID,
            req.body.enrollmentCap,
            req.body.courseName,
            req.body.courseRoom
        ]
    );
});

// Insert course with name
app.post("/apis/insertIntoCoursewName", (req, res) => {
    executeQuery(
        res,
        `INSERT INTO Course (
            Semester,
            Year,
            CoursePrefix,
            CourseNumber,
            CourseSection,
            DaysOffered,
            TimeOffered,
            CreditHours,
            InstructorID,
            EnrollmentCap,
            CourseName
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            req.body.semester,
            req.body.year,
            req.body.coursePrefix,
            req.body.courseNumber,
            req.body.courseSection,
            req.body.daysOffered,
            req.body.timeOffered,
            req.body.creditHours,
            req.body.instructorID,
            req.body.enrollmentCap,
            req.body.courseName
        ]
    );
});

// Insert course with room
app.post("/apis/insertIntoCoursewRoom", (req, res) => {
    executeQuery(
        res,
        `INSERT INTO Course (
            Semester,
            Year,
            CoursePrefix,
            CourseNumber,
            CourseSection,
            DaysOffered,
            TimeOffered,
            CreditHours,
            InstructorID,
            EnrollmentCap,
            Room
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            req.body.semester,
            req.body.year,
            req.body.coursePrefix,
            req.body.courseNumber,
            req.body.courseSection,
            req.body.daysOffered,
            req.body.timeOffered,
            req.body.creditHours,
            req.body.instructorID,
            req.body.enrollmentCap,
            req.body.courseRoom
        ]
    );
});

// Insert course without room and name
app.post("/apis/insertIntoCoursewoRoom&Name", (req, res) => {
    executeQuery(
        res,
        `INSERT INTO Course (
            Semester,
            Year,
            CoursePrefix,
            CourseNumber,
            CourseSection,
            DaysOffered,
            TimeOffered,
            CreditHours,
            InstructorID,
            EnrollmentCap
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            req.body.semester,
            req.body.year,
            req.body.coursePrefix,
            req.body.courseNumber,
            req.body.courseSection,
            req.body.daysOffered,
            req.body.timeOffered,
            req.body.creditHours,
            req.body.instructorID,
            req.body.enrollmentCap
        ]
    );
});

// Retrieve all courses
app.get("/apis/getAllCourses", (req, res) => {
    queryRows(
        res,
        `SELECT ${courseFields}
         ${courseJoin}
         ORDER BY
            c.Year,
            c.Semester,
            c.CoursePrefix,
            c.CourseNumber,
            c.CourseSection`
    );
});

// Select course ID using details
app.get("/apis/selectCourseIDByDetails", (req, res) => {
    queryRows(
        res,
        `SELECT CourseID
         FROM Course
         WHERE Semester = ?
         AND Year = ?
         AND CoursePrefix = ?
         AND CourseNumber = ?
         AND CourseSection = ?
         AND DaysOffered = ?
         AND TimeOffered = ?
         AND CreditHours = ?
         AND InstructorID = ?
         AND EnrollmentCap = ?`,
        [
            req.query.semester,
            req.query.year,
            req.query.coursePrefix,
            req.query.courseNumber,
            req.query.courseSection,
            req.query.daysOffered,
            req.query.timeOffered,
            req.query.creditHours,
            req.query.instructorID,
            req.query.enrollmentCap
        ]
    );
});

// Delete course by ID
app.post("/apis/deleteCourseByID", (req, res) => {
    executeQuery(
        res,
        `DELETE FROM Course
         WHERE CourseID = ?`,
        [
            req.body.courseID
        ]
    );
});

// Select course by ID
app.get("/apis/selectCourseByID", (req, res) => {
    queryRows(
        res,
        `SELECT ${courseFields}
         ${courseJoin}
         WHERE c.CourseID = ?`,
        [
            req.query.courseID
        ]
    );
});

// Select course by semester and year
app.get("/apis/selectCourseByYear", (req, res) => {
    queryRows(
        res,
        `SELECT ${courseFields}
         ${courseJoin}
         WHERE c.Semester = ?
         AND c.Year = ?`,
        [
            req.query.semester,
            req.query.year
        ]
    );
});

// Select course by prefix
app.get("/apis/selectCourseByPrefix", (req, res) => {
    queryRows(
        res,
        `SELECT ${courseFields}
         ${courseJoin}
         WHERE c.CoursePrefix = ?`,
        [
            req.query.coursePrefix
        ]
    );
});

// Select course by number and section
app.get("/apis/selectCourseByNumber", (req, res) => {
    queryRows(
        res,
        `SELECT ${courseFields}
         ${courseJoin}
         WHERE c.CourseNumber = ?
         AND c.CourseSection = ?`,
        [
            req.query.courseNumber,
            req.query.courseSection
        ]
    );
});

// Select course by time
app.get("/apis/selectCourseByTime", (req, res) => {
    queryRows(
        res,
        `SELECT ${courseFields}
         ${courseJoin}
         WHERE c.DaysOffered = ?
         AND c.TimeOffered = ?`,
        [
            req.query.daysOffered,
            req.query.timeOffered
        ]
    );
});

// Select course by instructor
app.get("/apis/selectCourseByInstructor", (req, res) => {
    queryRows(
        res,
        `SELECT ${courseFields}
         ${courseJoin}
         WHERE c.InstructorID = ?`,
        [
            req.query.instructorID
        ]
    );
});

// Select course by name
app.get("/apis/selectCourseByName", (req, res) => {
    queryRows(
        res,
        `SELECT ${courseFields}
         ${courseJoin}
         WHERE c.CourseName = ?`,
        [
            req.query.courseName
        ]
    );
});

// Retrieve course enrollment capacity
app.get("/apis/getCourseEnrollmentCap", (req, res) => {
    queryOne(
        res,
        `SELECT EnrollmentCap
         FROM Course
         WHERE CourseID = ?`,
        [
            req.query.courseID
        ]
    );
});

// ==================== ENROLLMENT API ====================

// Register student for course
app.post("/apis/enrollStudent", (req, res) => {
    const studentID = Number(req.body.studentID);
    const courseID = Number(req.body.courseID);

    if (
        !Number.isSafeInteger(studentID) ||
        !Number.isSafeInteger(courseID) ||
        studentID <= 0 ||
        courseID <= 0
    ) {
        return res.status(400).json({
            success: false,
            error: "Invalid student or course ID."
        });
    }

    // Insert only when the student and course exist,
    // the student is not already enrolled,
    // and the course has available space.

    db.run(
        `INSERT INTO Enrollment (
            CourseID,
            StudentID
        )
        SELECT ?, ?
        WHERE EXISTS (
            SELECT 1
            FROM Student
            WHERE StudentID = ?
        )
        AND EXISTS (
            SELECT 1
            FROM Course
            WHERE CourseID = ?
        )
        AND NOT EXISTS (
            SELECT 1
            FROM Enrollment
            WHERE CourseID = ?
            AND StudentID = ?
        )
        AND (
            SELECT COUNT(*)
            FROM Enrollment
            WHERE CourseID = ?
        ) < (
            SELECT EnrollmentCap
            FROM Course
            WHERE CourseID = ?
        )`,
        [
            courseID,
            studentID,
            studentID,
            courseID,
            courseID,
            studentID,
            courseID,
            courseID
        ],
        function (err) {
            if (err) {
                console.error(err.message);

                return res.status(500).json({
                    success: false,
                    error: err.message
                });
            }

            if (this.changes === 0) {
                return res.status(409).json({
                    success: false,
                    error:
                        "Unable to register student. The student or course may not exist, the student may already be enrolled, or the course may be full."
                });
            }

            return res.json({
                success: true,
                message: "Student registered successfully.",
                studentID,
                courseID
            });
        }
    );
});

// Retrieve number of students enrolled
app.get("/apis/getEnrollments", (req, res) => {
    queryOne(
        res,
        `SELECT COUNT(*) AS Enrollments
         FROM Enrollment
         WHERE CourseID = ?`,
        [
            req.query.courseID
        ]
    );
});

// Check whether student is already enrolled
app.get("/apis/checkEnrollment", (req, res) => {
    queryRows(
        res,
        `SELECT *
         FROM Enrollment
         WHERE CourseID = ?
         AND StudentID = ?`,
        [
            req.query.courseID,
            req.query.studentID
        ]
    );
});

// Drop student from course
app.post("/apis/dropCourse", (req, res) => {
    const studentID = Number(req.body.studentID);
    const courseID = Number(req.body.courseID);

    if (
        !Number.isSafeInteger(studentID) ||
        !Number.isSafeInteger(courseID) ||
        studentID <= 0 ||
        courseID <= 0
    ) {
        return res.status(400).json({
            success: false,
            error: "Invalid student or course ID."
        });
    }

    db.run(
        `DELETE FROM Enrollment
         WHERE CourseID = ?
         AND StudentID = ?`,
        [
            courseID,
            studentID
        ],
        function (err) {
            if (err) {
                console.error(err.message);

                return res.status(500).json({
                    success: false,
                    error: err.message
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    success: false,
                    error: "Student is not enrolled in this course."
                });
            }

            return res.json({
                success: true,
                message: "Course dropped successfully.",
                studentID,
                courseID
            });
        }
    );
});

// ==================== VIEW COURSES API ====================

// Retrieve courses registered by a student
app.get("/apis/getStudentCourses", (req, res) => {
    queryRows(
        res,
        `SELECT ${courseFields}
         ${courseJoin}
         INNER JOIN Enrollment e
            ON e.CourseID = c.CourseID
         WHERE e.StudentID = ?
         ORDER BY
            c.Year,
            c.Semester,
            c.CoursePrefix,
            c.CourseNumber,
            c.CourseSection`,
        [
            req.query.studentID
        ]
    );
});

// Retrieve courses taught by an instructor
app.get("/apis/getInstructorCourses", (req, res) => {
    queryRows(
        res,
        `SELECT ${courseFields}
         ${courseJoin}
         WHERE c.InstructorID = ?
         ORDER BY
            c.Year,
            c.Semester,
            c.CoursePrefix,
            c.CourseNumber,
            c.CourseSection`,
        [
            req.query.instructorID
        ]
    );
});

// ==================== VIEW STUDENTS API ====================

// Retrieve students registered for a specific course
app.get("/apis/getCourseStudents", (req, res) => {
    queryRows(
        res,
        `SELECT ${studentFields}
         FROM Student s
         INNER JOIN Enrollment e
            ON s.StudentID = e.StudentID
         WHERE e.CourseID = ?
         ORDER BY
            s.StudentLastName,
            s.StudentFirstName`,
        [
            req.query.courseID
        ]
    );
});

// Retrieve students registered during a specific semester
app.get("/apis/getSemesterStudents", (req, res) => {
    queryRows(
        res,
        `SELECT
            ${studentFields},
            c.CourseID,
            c.CoursePrefix,
            c.CourseNumber,
            c.CourseSection,
            c.CourseName,
            c.Semester,
            c.Year
         FROM Student s
         INNER JOIN Enrollment e
            ON s.StudentID = e.StudentID
         INNER JOIN Course c
            ON e.CourseID = c.CourseID
         WHERE c.Semester = ?
         AND c.Year = ?
         ORDER BY
            s.StudentLastName,
            s.StudentFirstName,
            c.CoursePrefix,
            c.CourseNumber,
            c.CourseSection`,
        [
            req.query.semester,
            req.query.year
        ]
    );
});

// Retrieve available semesters
app.get("/apis/getAllSemesters", (req, res) => {
    queryRows(
        res,
        `SELECT DISTINCT
            Semester,
            Year
         FROM Course
         ORDER BY
            Year,
            CASE Semester
                WHEN 'Spring' THEN 1
                WHEN 'Summer' THEN 2
                WHEN 'Fall' THEN 3
                ELSE 4
            END`
    );
});

// ==================== API ERROR HANDLING ====================

// Prevent missing API routes from returning HTML
app.use("/apis", (req, res) => {
    return res.status(404).json({
        success: false,
        error: "API endpoint not found.",
        path: req.originalUrl
    });
});

// ==================== VITE MIDDLEWARE ====================

app.use(vite.middlewares);

// ==================== FRONTEND BUILD ====================

app.get(/.*/, async (req, res) => {
    const url = req.originalUrl;

    try {
        const template = await vite.transformIndexHtml(
            url,
            fs.readFileSync("./index.html", "utf-8")
        );

        const html = template.replace(
            "<!--outlet-->",
            ""
        );

        res.status(200)
            .set({
                "Content-Type": "text/html"
            })
            .end(html);

    } catch (error) {
        console.error(error);

        res.status(500).end(
            error instanceof Error
                ? error.message
                : "An unexpected server error occurred."
        );
    }
});

// ==================== START SERVER ====================

app.listen(4173, () => {
    console.log("Server successfully started.");
    console.log("http://localhost:4173");
});