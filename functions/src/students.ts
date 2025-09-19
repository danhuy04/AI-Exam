// functions/src/students.ts
import * as admin from "firebase-admin";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";

if (admin.apps.length === 0) admin.initializeApp();
const db = admin.firestore();

// Function để lấy danh sách các môn học sinh viên đã tham gia
export const getEnrolledCourses = onCall({ region: "asia-southeast1" }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");

    const uid = request.auth.uid;
    logger.info(`Fetching enrolled courses for student: ${uid}`);

    try {
        // sau khi duyệt, giáo viên sẽ thêm sinh viên vào subcollection 'enrollments' của môn học.
        // sẽ truy vấn tất cả các môn học có sinh viên này trong subcollection 'enrollments'.
        const enrollmentsSnapshot = await db.collectionGroup('enrollments').where('studentId', '==', uid).get();
        
        if (enrollmentsSnapshot.empty) {
            return []; // Trả về mảng rỗng nếu chưa tham gia môn nào
        }

        // Từ các enrollment, lấy thông tin chi tiết của từng môn học
        const coursePromises = enrollmentsSnapshot.docs.map(enrollment => {
            const courseId = enrollment.ref.parent.parent?.id; // Lấy ID của document cha (môn học)
            return db.collection('courses').doc(courseId!).get();
        });
        
        const courseDocs = await Promise.all(coursePromises);
        const courses = courseDocs.map(doc => doc.data());

        logger.info(`Found ${courses.length} enrolled courses for student ${uid}`);
        return courses;

    } catch (error) {
        logger.error("Error fetching enrolled courses:", error);
        throw new HttpsError("internal", "Không thể tải danh sách môn học đã tham gia.");
    }
});

// Function để lấy chi tiết môn học và các đề thi ĐÃ ĐĂNG
export const getStudentCourseDetails = onCall({ region: "asia-southeast1" }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    const { courseId } = request.data;
    if (!courseId) throw new HttpsError("invalid-argument", "Thiếu ID môn học.");

    // TODO: Kiểm tra xem sinh viên có thực sự được ghi danh không
    
    try {
        const courseDoc = await db.collection('courses').doc(courseId).get();
        if (!courseDoc.exists) throw new HttpsError("not-found", "Không tìm thấy môn học.");

        const examsSnapshot = await db.collection('courses').doc(courseId).collection('exams')
            .where('isPublished', '==', true) // Chỉ lấy các đề đã đăng
            .get();
            
        const exams = examsSnapshot.docs.map(doc => doc.data());
        return { course: courseDoc.data(), exams };
    } catch (error) {
        logger.error("Error fetching student course details:", error);
        throw new HttpsError("internal", "Không thể tải dữ liệu môn học.");
    }
});

// Function để lấy một đề thi (không kèm đáp án)
export const getExamForStudent = onCall({ region: "asia-southeast1" }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    const { courseId, examId } = request.data;
    if (!courseId || !examId) throw new HttpsError("invalid-argument", "Thiếu ID.");

    // TODO: Kiểm tra ghi danh
    
    try {
        const examDoc = await db.collection('courses').doc(courseId).collection('exams').doc(examId).get();
        if (!examDoc.exists) throw new HttpsError("not-found", "Không tìm thấy đề thi.");

        const examData = examDoc.data();
        // Xóa đáp án trước khi gửi về client để chống gian lận
        const questionsForStudent = examData?.questions.map((q: any) => {
            const { correctIndex, ...question } = q;
            return question;
        });

        return { ...examData, questions: questionsForStudent };
    } catch (error) {
        logger.error("Error fetching exam for student:", error);
        throw new HttpsError("internal", "Không thể tải đề thi.");
    }
});

// Function để nộp bài và chấm điểm
const SubmitExamSchema = z.object({
    courseId: z.string(),
    examId: z.string(),
    answers: z.record(z.string(), z.number()), // Ví dụ: { "q1": 0, "q2": 3 }
});
export const submitExam = onCall({ region: "asia-southeast1" }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    const uid = request.auth.uid;
    
    const parsed = SubmitExamSchema.safeParse(request.data);
    if (!parsed.success) throw new HttpsError("invalid-argument", "Dữ liệu bài nộp không hợp lệ.");
    const { courseId, examId, answers } = parsed.data;

    try {
        const examRef = db.collection('courses').doc(courseId).collection('exams').doc(examId);
        const examDoc = await examRef.get();
        if (!examDoc.exists) throw new HttpsError("not-found", "Không tìm thấy đề thi.");

        const examData = examDoc.data();
        const correctQuestions = examData?.questions || [];
        
        let score = 0;
        const results = correctQuestions.map((q: any, index: number) => {
            const studentAnswerIndex = answers[index];
            const isCorrect = studentAnswerIndex === q.correctIndex;
            if (isCorrect) score++;
            return {
                text: q.text,
                options: q.options,
                studentAnswer: studentAnswerIndex,
                correctAnswer: q.correctIndex,
                isCorrect: isCorrect,
            };
        });

        const totalQuestions = correctQuestions.length;
        const finalScore = (score / totalQuestions) * 100;
        
        // Lưu lại kết quả
        await db.collection('users').doc(uid).collection('examAttempts').add({
            courseId, examId, examTitle: examData?.title,
            answers, score, totalQuestions, finalScore,
            submittedAt: FieldValue.serverTimestamp()
        });

        return { score, totalQuestions, finalScore, results };
    } catch (error) {
        logger.error("Error submitting exam:", error);
        throw new HttpsError("internal", "Nộp bài thất bại.");
    }
});

// Function để sinh viên gửi yêu cầu trở thành giáo viên
export const requestTeacherRole = onCall({ region: "asia-southeast1" }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    
    // Đánh dấu người dùng này muốn trở thành giáo viên
    await db.collection('users').doc(request.auth.uid).update({ 
        wantTeacher: true,
        requestedTeacherRoleAt: FieldValue.serverTimestamp(),
    });

    return { success: true, message: "Yêu cầu của bạn đã được gửi đến quản trị viên để xét duyệt." };
});

// Function cho giáo viên lấy danh sách bài nộp của một đề thi
export const getExamSubmissions = onCall({ region: "asia-southeast1" }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    const uid = request.auth.uid;
    const { courseId, examId } = request.data;
    if (!courseId || !examId) throw new HttpsError("invalid-argument", "Thiếu ID môn học hoặc ID đề thi.");
    
    // Kiểm tra quyền sở hữu môn học
    const courseDoc = await db.collection('courses').doc(courseId).get();
    if (!courseDoc.exists || courseDoc.data()?.teacherId !== uid) {
        throw new HttpsError("permission-denied", "Bạn không có quyền xem bài nộp của môn học này.");
    }

    try {
        // Dùng collectionGroup để truy vấn tất cả các 'examAttempts' có examId tương ứng
        const attemptsSnapshot = await db.collectionGroup('examAttempts')
            .where('examId', '==', examId)
            .orderBy('submittedAt', 'desc')
            .get();
        
        const submissions = await Promise.all(attemptsSnapshot.docs.map(async (doc) => {
            const data = doc.data();
            const studentId = doc.ref.parent.parent!.id; // Lấy UID của sinh viên
            
            // Lấy thông tin của sinh viên
            const userDoc = await db.collection('users').doc(studentId).get();
            const userData = userDoc.data();
            
            return {
                id: doc.id,
                studentId: studentId,
                studentName: userData?.displayName || 'Không có tên',
                studentEmail: userData?.email,
                score: data.score,
                totalQuestions: data.totalQuestions,
                finalScore: data.finalScore,
                submittedAt: data.submittedAt,
            };
        }));

        return submissions;
    } catch (error) {
        logger.error(`Error fetching submissions for exam ${examId}:`, error);
        throw new HttpsError("internal", "Không thể tải danh sách bài nộp.");
    }
});