// functions/src/index.ts
export { generateExam } from "./generateExam";
export { createCourse, getCoursesByTeacher, createExam, getExamsByCourse, 
        saveExam, getExamDetails, deleteCourse, deleteExam } from "./courses";
export { getAllUsers, updateUserRole, deleteUser } from "./admin";
export { requestToJoinCourse, getEnrollmentRequests, manageEnrollmentRequest, getEnrolledStudents } from "./enrollments";
export { getStudentCourseDetails, getExamForStudent, submitExam, getEnrolledCourses, requestTeacherRole, getExamSubmissions } from "./students";