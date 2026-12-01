export interface Student {
    firstName: string;
    lastName: string;
    classYear: string;
    email: string;
    major?: string;
}

export interface Instructor {
    firstName: string;
    lastName: string;
    rank: string;
    email: string;
    department?: string;
}

export interface Course {
    semester: string;
    year: number;
    coursePrefix: string;
    courseNumber: number;
    courseSection: number;
    daysOffered: string;
    timeOffered: string;
    creditHours: number;
    instructorID: number;
    enrollmentCap: number;
    courseName?: string;
    room?: string;
}

function makeStudent(
    firstName: string,
    lastName: string,
    classYear: string,
    email: string,
    major?: string
): Student {
    return {
        firstName,
        lastName,
        classYear,
        email,
        major: major?.trim() || undefined
    };
}

function makeInstructor(
    firstName: string,
    lastName: string,
    rank: string,
    email: string,
    department?: string
): Instructor {
    return {
        firstName,
        lastName,
        rank,
        email,
        department: department?.trim() || undefined
    };
}

function makeCourse(
    semester: string,
    year: number,
    coursePrefix: string,
    courseNumber: number,
    courseSection: number,
    daysOffered: string,
    timeOffered: string,
    creditHours: number,
    instructorID: number,
    enrollmentCap: number,
    courseName?: string,
    room?: string
): Course {
    return {
        semester,
        year,
        coursePrefix,
        courseNumber,
        courseSection,
        daysOffered,
        timeOffered,
        creditHours,
        instructorID,
        enrollmentCap,
        courseName: courseName?.trim() || undefined,
        room: room?.trim() || undefined
    };
}

// ==================== API HELPERS ====================

async function postRequest(route: string, data: unknown) {
    try {
        const send = await fetch(`/apis/${route}`, {
            method: "POST",
            body: JSON.stringify(data),
            headers: {
                "Content-Type": "application/json"
            }
        });

        if (send.status === 200) {
            console.log("Success");
            return await send.json();
        }

        console.error("API request failed:", send.status);
        return null;

    } catch (error) {
        console.log(error);
        return false;
    }
}

async function getRequest(
    route: string,
    values: Record<string, string | number>
) {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(values)) {
        params.append(key, String(value));
    }

    try {
        const send = await fetch(`/apis/${route}?${params}`);

        if (send.status === 200) {
            console.log("Success");
            return await send.json();
        }

        console.error("API request failed:", send.status);
        return null;

    } catch (error) {
        console.log(error);
        return false;
    }
}

// ==================== ADD STUDENT ====================

export async function addStudent(
    firstName: string,
    lastName: string,
    classRank: string,
    email: string,
    major?: string
) {
    const student = {
        firstName: firstName,
        lastName: lastName,
        classYear: classRank,
        email: email,
        major: major?.trim() || undefined
    };

    if (student.major !== undefined) {
        return postRequest(
            "insertStudentwMajor",
            student
        );
    }

    return postRequest(
        "insertStudentwoMajor",
        student
    );
}

// ==================== REMOVE STUDENT ====================

export async function removeStudent(
    studentId?: number,
    student?: Student,
    firstName?: string,
    lastName?: string,
    classRank?: string,
    email?: string,
    major?: string
) {
    if (
        student == null &&
        firstName != null &&
        lastName != null &&
        classRank != null &&
        email != null
    ) {
        student = makeStudent(
            firstName,
            lastName,
            classRank,
            email,
            major
        );
    }

    if (studentId != null) {
        return postRequest(
            "deleteFromStudentbyStudentID",
            {
                studentID: studentId
            }
        );
    }

    if (student != null) {
        return postRequest(
            "deleteFromStudentByDetails",
            student
        );
    }

    console.log("No data provided");
    return null;
}

// ==================== SELECT STUDENT ====================

export async function selectStudent(
    firstName?: string,
    lastName?: string,
    major?: string,
    classRank?: string,
    email?: string,
    studentId?: number
) {
    if (studentId != null) {
        return getRequest(
            "selectFromStudentByID",
            {
                studentID: studentId
            }
        );
    }

    if (
        firstName != null &&
        lastName != null &&
        email != null &&
        classRank != null &&
        major != null
    ) {
        return getRequest(
            "selectFromStudentByDetailswMajor",
            {
                firstName,
                lastName,
                email,
                classYear: classRank,
                major
            }
        );
    }

    if (
        firstName != null &&
        lastName != null &&
        email != null &&
        classRank != null
    ) {
        return getRequest(
            "selectFromStudentByDetails",
            {
                firstName,
                lastName,
                email,
                classYear: classRank
            }
        );
    }

    if (firstName != null && lastName != null) {
        return getRequest(
            "selectStudentByName",
            {
                firstName,
                lastName
            }
        );
    }

    if (firstName != null) {
        return getRequest(
            "selectFromStudentByFirstName",
            {
                firstName
            }
        );
    }

    if (lastName != null) {
        return getRequest(
            "selectFromStudentByLastName",
            {
                lastName
            }
        );
    }

    if (classRank != null) {
        return getRequest(
            "selectFromStudentByClassYear",
            {
                classYear: classRank
            }
        );
    }

    if (email != null) {
        return getRequest(
            "selectFromStudentByEmail",
            {
                email
            }
        );
    }

    if (major != null) {
        return getRequest(
            "selectFromStudentByMajor",
            {
                major
            }
        );
    }

    return null;
}

// ==================== ADD INSTRUCTOR ====================

export async function addInstructor(
    firstName: string,
    lastName: string,
    rank: string,
    email: string,
    department?: string
) {
    const instructor = {
        firstName: firstName,
        lastName: lastName,
        rank: rank,
        email: email,
        department: department?.trim() || undefined
    };

    if (instructor.department !== undefined) {
        return postRequest(
            "insertIntoInstructorwDepartment",
            instructor
        );
    }

    return postRequest(
        "insertIntoInstructorwoDepartment",
        instructor
    );
}

// ==================== DELETE INSTRUCTOR ====================

export async function deleteInstructor(
    instructor?: Instructor,
    firstName?: string,
    lastName?: string,
    rank?: string,
    email?: string,
    department?: string,
    instructorID?: number
) {
    if (
        instructor == null &&
        firstName != null &&
        lastName != null &&
        rank != null &&
        email != null
    ) {
        instructor = makeInstructor(
            firstName,
            lastName,
            rank,
            email,
            department
        );
    }

    if (instructorID != null) {
        return postRequest(
            "deleteFromInstructorByInstructorID",
            {
                instructorID: instructorID
            }
        );
    }

    if (instructor != null) {
        return postRequest(
            "deleteFromInstructorByDetails",
            instructor
        );
    }

    console.log("No data provided");
    return null;
}

// ==================== SELECT INSTRUCTOR ====================

export async function selectInstructor(
    firstName?: string,
    lastName?: string,
    rank?: string,
    email?: string,
    department?: string,
    instructorID?: number
) {
    if (instructorID != null) {
        return getRequest(
            "selectFromInstructorByID",
            {
                instructorID
            }
        );
    }

    if (
        firstName != null &&
        lastName != null &&
        email != null &&
        rank != null &&
        department != null
    ) {
        return getRequest(
            "selectFromInstructorByDetailswDepartment",
            {
                firstName,
                lastName,
                email,
                rank,
                department
            }
        );
    }

    if (
        firstName != null &&
        lastName != null &&
        email != null &&
        rank != null
    ) {
        return getRequest(
            "selectFromInstructorByDetailswoDepartment",
            {
                firstName,
                lastName,
                email,
                rank
            }
        );
    }

    if (firstName != null && lastName != null) {
        return getRequest(
            "selectInstructorByName",
            {
                firstName,
                lastName
            }
        );
    }

    if (firstName != null) {
        return getRequest(
            "selectFromInstructorByFirstName",
            {
                firstName
            }
        );
    }

    if (lastName != null) {
        return getRequest(
            "selectFromInstructorByLastName",
            {
                lastName
            }
        );
    }

    if (rank != null) {
        return getRequest(
            "selectFromInstructorByInstructorRank",
            {
                rank
            }
        );
    }

    if (email != null) {
        return getRequest(
            "selectInstructorByEmail",
            {
                email
            }
        );
    }

    if (department != null) {
        return getRequest(
            "selectInstructorByDepartment",
            {
                department
            }
        );
    }

    return null;
}

// ==================== ADD COURSE ====================

export async function addCourse(
    semester: string,
    year: number,
    coursePrefix: string,
    courseNumber: number,
    courseSection: number,
    daysOffered: string,
    timeOffered: string,
    creditHours: number,
    enrollmentCap: number,
    instructor?: Instructor,
    firstName?: string,
    lastName?: string,
    rank?: string,
    email?: string,
    department?: string,
    courseName?: string,
    room?: string
) {
    const instructorResult = await selectInstructorID(
        instructor,
        firstName,
        lastName,
        department,
        rank,
        email
    );

    if (
        instructorResult == null ||
        instructorResult === false
    ) {
        throw new Error("Failure to find instructor");
    }

    const instructorID = instructorResult.InstructorID;

    if (instructorID == null) {
        throw new Error("Invalid instructor ID");
    }

    if (
        instructor == null &&
        (
            firstName == null ||
            lastName == null ||
            rank == null ||
            email == null
        )
    ) {
        throw new Error("Course unassigned");
    }

    const course = makeCourse(
        semester,
        year,
        coursePrefix,
        courseNumber,
        courseSection,
        daysOffered,
        timeOffered,
        creditHours,
        instructorID,
        enrollmentCap,
        courseName,
        room
    );

    const insertion = {
        semester: semester,
        year: year,
        coursePrefix: coursePrefix,
        courseNumber: courseNumber,
        courseSection: courseSection,
        daysOffered: daysOffered,
        timeOffered: timeOffered,
        creditHours: creditHours,
        instructorID: instructorID,
        enrollmentCap: enrollmentCap,
        courseName: courseName?.trim() || undefined,
        courseRoom: room?.trim() || undefined
    };

    console.log(course);

    if (
        insertion.courseRoom !== undefined &&
        insertion.courseName !== undefined
    ) {
        return postRequest(
            "insertIntoCoursewRoom&Name",
            insertion
        );
    }

    if (insertion.courseRoom !== undefined) {
        return postRequest(
            "insertIntoCoursewRoom",
            insertion
        );
    }

    if (insertion.courseName !== undefined) {
        return postRequest(
            "insertIntoCoursewName",
            insertion
        );
    }

    return postRequest(
        "insertIntoCoursewoRoom&Name",
        insertion
    );
}

// ==================== REMOVE COURSE ====================

export async function removeCourse(courseID: number) {
    // The current backend declares this as a GET route
    // but reads the course ID from the request body.
    // It must be corrected on the backend before use.

    throw new Error(
        `Course deletion is unavailable until the backend route is corrected. Course ID: ${courseID}`
    );
}

// ==================== SELECT COURSE ====================

export async function selectCourse(
    courseID?: number,
    semester?: string,
    year?: number,
    coursePrefix?: string,
    courseNumber?: number,
    courseSection?: number,
    daysOffered?: string,
    timeOffered?: string,
    instructor?: Instructor,
    firstName?: string,
    lastName?: string,
    rank?: string,
    email?: string,
    department?: string,
    instructorID?: number,
    courseName?: string
) {
    if (
        instructor == null &&
        firstName != null &&
        lastName != null &&
        rank != null &&
        email != null
    ) {
        instructor = makeInstructor(
            firstName,
            lastName,
            rank,
            email,
            department
        );
    }

    if (courseID != null) {
        return getRequest(
            "selectCourseByID",
            {
                courseID
            }
        );
    }

    if (semester != null && year != null) {
        return getRequest(
            "selectCourseByYear",
            {
                semester,
                year
            }
        );
    }

    if (coursePrefix != null) {
        return getRequest(
            "selectCourseByPrefix",
            {
                coursePrefix
            }
        );
    }

    if (
        courseNumber != null &&
        courseSection != null
    ) {
        return getRequest(
            "selectCourseByNumber",
            {
                courseNumber,
                courseSection
            }
        );
    }

    if (
        daysOffered != null &&
        timeOffered != null
    ) {
        return getRequest(
            "selectCourseByTime",
            {
                daysOffered,
                timeOffered
            }
        );
    }

    if (instructorID == null && instructor != null) {
        const result = await selectInstructorID(instructor);

        if (
            result == null ||
            result === false ||
            result.InstructorID == null
        ) {
            throw new Error("Unable to find instructor ID");
        }

        instructorID = result.InstructorID;
    }

    if (instructorID != null) {
        return getRequest(
            "selectCourseByInstructor",
            {
                instructorID
            }
        );
    }

    if (courseName != null) {
        return getRequest(
            "selectCourseByName",
            {
                courseName
            }
        );
    }

    throw new Error("Insufficient Detail provided");
}

// ==================== ENROLL STUDENT ====================

export async function enrollStudent(
    studentID: number,
    courseID: number
) {
    const enrollment = {
        studentID,
        courseID
    };

    const currentEnrollment = await selectEnrollment(
        studentID,
        courseID
    );

    if (
        currentEnrollment === false ||
        currentEnrollment === null ||
        !Array.isArray(currentEnrollment)
    ) {
        throw new Error(
            "Unable to verify current enrollment"
        );
    }

    if (currentEnrollment.length > 0) {
        throw new Error(
            "Student is already enrolled in this course"
        );
    }

    const enrollments = await getRequest(
        "getEnrollments",
        {
            courseID
        }
    );

    const cap = await getRequest(
        "getCourseEnrollmentCap",
        {
            courseID
        }
    );

    if (!enrollments || !cap) {
        throw new Error(
            "Unable to retrieve course enrollment information"
        );
    }

    const enrollmentCount = Number(enrollments.Enrollments);
    const enrollmentCap = Number(cap.EnrollmentCap);

    if (
        !Number.isFinite(enrollmentCount) ||
        !Number.isFinite(enrollmentCap)
    ) {
        throw new Error(
            "Invalid enrollment information"
        );
    }

    if (enrollmentCount + 1 <= enrollmentCap) {
        return postRequest(
            "enrollStudent",
            enrollment
        );
    }

    throw new Error(
        "Cannot enroll student; maximum number already enrolled"
    );
}

// ==================== DROP COURSE ====================

export async function dropCourse(
    studentID: number,
    courseID: number
) {
    const priorEnrollment = await selectEnrollment(
        studentID,
        courseID
    );

    if (
        priorEnrollment === false ||
        priorEnrollment === null ||
        !Array.isArray(priorEnrollment)
    ) {
        throw new Error(
            "Unable to verify student enrollment"
        );
    }

    if (priorEnrollment.length > 0) {
        return postRequest(
            "dropCourse",
            {
                studentID,
                courseID
            }
        );
    }

    throw new Error(
        "Student is not enrolled in this course"
    );
}

// ==================== SELECT ENROLLMENT ====================

export async function selectEnrollment(
    studentID: number,
    courseID: number
) {
    return getRequest(
        "checkEnrollment",
        {
            studentID,
            courseID
        }
    );
}

// ==================== SELECT STUDENT ID ====================

export async function selectStudentID(
    student?: Student,
    firstName?: string,
    lastName?: string,
    major?: string,
    classRank?: string,
    email?: string
) {
    if (
        firstName !== undefined &&
        lastName !== undefined &&
        email !== undefined &&
        classRank !== undefined
    ) {
        if (major !== undefined && major.trim() !== "") {
            return getRequest(
                "selectStudentIDByDetailswMajor",
                {
                    firstName,
                    lastName,
                    email,
                    classYear: classRank,
                    major
                }
            );
        }

        return getRequest(
            "selectStudentIDByDetails",
            {
                firstName,
                lastName,
                email,
                classYear: classRank
            }
        );
    }

    if (student !== undefined) {
        if (
            student.major !== undefined &&
            student.major.trim() !== ""
        ) {
            return getRequest(
                "selectStudentIDByDetailswMajor",
                {
                    firstName: student.firstName,
                    lastName: student.lastName,
                    email: student.email,
                    classYear: student.classYear,
                    major: student.major
                }
            );
        }

        return getRequest(
            "selectStudentIDByDetails",
            {
                firstName: student.firstName,
                lastName: student.lastName,
                email: student.email,
                classYear: student.classYear
            }
        );
    }

    console.log("Insufficient input");
    return null;
}

// ==================== SELECT INSTRUCTOR ID ====================

export async function selectInstructorID(
    instructor?: Instructor,
    firstName?: string,
    lastName?: string,
    department?: string,
    rank?: string,
    email?: string
) {
    if (
        firstName !== undefined &&
        lastName !== undefined &&
        email !== undefined &&
        rank !== undefined
    ) {
        if (
            department !== undefined &&
            department.trim() !== ""
        ) {
            return getRequest(
                "selectInstructorIDByDetailswDepartment",
                {
                    firstName,
                    lastName,
                    email,
                    rank,
                    department
                }
            );
        }

        return getRequest(
            "selectInstructorIDByDetailswoDepartment",
            {
                firstName,
                lastName,
                email,
                rank
            }
        );
    }

    if (instructor !== undefined) {
        if (
            instructor.department !== undefined &&
            instructor.department.trim() !== ""
        ) {
            return getRequest(
                "selectInstructorIDByDetailswDepartment",
                {
                    firstName: instructor.firstName,
                    lastName: instructor.lastName,
                    email: instructor.email,
                    rank: instructor.rank,
                    department: instructor.department
                }
            );
        }

        return getRequest(
            "selectInstructorIDByDetailswoDepartment",
            {
                firstName: instructor.firstName,
                lastName: instructor.lastName,
                email: instructor.email,
                rank: instructor.rank
            }
        );
    }

    console.log("Insufficient input");
    return null;
}

// ==================== SELECT COURSE ID ====================

export async function selectCourseID(
    course: Course,
    instructor?: Instructor,
    instructorID?: number
) {
    if (
        course !== undefined &&
        (
            instructor !== undefined ||
            instructorID !== undefined
        )
    ) {
        let resolvedInstructorID = instructorID;

        if (resolvedInstructorID === undefined) {
            const result = await selectInstructorID(
                instructor
            );

            if (!result) {
                throw new Error(
                    "Unable to find instructor ID"
                );
            }

            resolvedInstructorID = result.InstructorID;
        }

        if (resolvedInstructorID === undefined) {
            throw new Error("Invalid instructor ID");
        }

        return getRequest(
            "selectCourseIDByDetails",
            {
                semester: course.semester,
                year: course.year,
                coursePrefix: course.coursePrefix,
                courseNumber: course.courseNumber,
                courseSection: course.courseSection,
                daysOffered: course.daysOffered,
                timeOffered: course.timeOffered,
                creditHours: course.creditHours,
                instructorID: resolvedInstructorID,
                enrollmentCap: course.enrollmentCap
            }
        );
    }

    console.log("Insufficient input");
    return null;
}