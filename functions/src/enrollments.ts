// functions/src/enrollments.ts 
import * as admin from "firebase-admin";
import { FieldValue, FieldPath } from "firebase-admin/firestore";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { z } from "zod";

if (admin.apps.length === 0) admin.initializeApp();
const db = admin.firestore();

// Function cho sinh viên gửi yêu cầu tham gia
export const requestToJoinCourse = onCall({ region: "asia-southeast1" }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    
    const uid = request.auth.uid;
    const { courseId } = request.data;
    if (!courseId) throw new HttpsError("invalid-argument", "Thiếu ID môn học.");

    const courseRef = db.collection('courses').doc(courseId);
    const requestRef = courseRef.collection('enrollmentRequests').doc(uid);
    const userDoc = await db.collection('users').doc(uid).get();

    try {
        await requestRef.set({
            studentId: uid,
            studentEmail: userDoc.data()?.email || 'N/A',
            status: 'pending',
            requestedAt: FieldValue.serverTimestamp(), 
        });
        logger.info(`Student ${uid} requested to join course ${courseId}`);
        return { success: true, message: "Đã gửi yêu cầu thành công. Vui lòng chờ giáo viên duyệt." };
    } catch (error) {
        logger.error("Error requesting to join course:", error);
        throw new HttpsError("internal", "Gửi yêu cầu thất bại.");
    }
});


// Function cho giáo viên lấy danh sách yêu cầu
export const getEnrollmentRequests = onCall({ region: "asia-southeast1" }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    const uid = request.auth.uid;
    const { courseId } = request.data;
    if (!courseId) throw new HttpsError("invalid-argument", "Thiếu ID môn học.");
    
    // Kiểm tra quyền sở hữu
    const courseDoc = await db.collection('courses').doc(courseId).get();
    if (!courseDoc.exists || courseDoc.data()?.teacherId !== uid) {
        throw new HttpsError("permission-denied", "Bạn không có quyền xem các yêu cầu của môn học này.");
    }

    try {
        const requestsSnapshot = await db.collection('courses').doc(courseId).collection('enrollmentRequests').where('status', '==', 'pending').get();
        const requests = requestsSnapshot.docs.map(doc => doc.data());
        return requests;
    } catch (error) {
        logger.error("Error fetching enrollment requests:", error);
        throw new HttpsError("internal", "Không thể tải danh sách yêu cầu.");
    }
});

// Function cho giáo viên xử lý yêu cầu (duyệt hoặc từ chối)
const ManageRequestSchema = z.object({
    courseId: z.string(),
    studentId: z.string(),
    action: z.enum(['approve', 'reject']),
});

export const manageEnrollmentRequest = onCall({ region: "asia-southeast1" }, async (request) => { 
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    const uid = request.auth.uid;
    
    const parsed = ManageRequestSchema.safeParse(request.data);
    if (!parsed.success) throw new HttpsError("invalid-argument", "Dữ liệu không hợp lệ.");
    const { courseId, studentId, action } = parsed.data; 
    
    const courseRef = db.collection('courses').doc(courseId);
    const requestRef = courseRef.collection('enrollmentRequests').doc(studentId);

    // Kiểm tra quyền sở hữu
    const courseDoc = await courseRef.get();
    if (!courseDoc.exists || courseDoc.data()?.teacherId !== uid) {
        throw new HttpsError("permission-denied", "Bạn không có quyền duyệt yêu cầu của môn học này.");
    }

    try {
        if (action === 'approve') {
            const enrollmentRef = courseRef.collection('enrollments').doc(studentId);
            const userDoc = await db.collection('users').doc(studentId).get();
            // Chạy transaction để đảm bảo tính toàn vẹn dữ liệu
            await db.runTransaction(async (transaction) => {
                transaction.set(enrollmentRef, {
                    studentId: studentId,
                    studentEmail: userDoc.data()?.email || 'N/A',
                    enrolledAt: FieldValue.serverTimestamp(),
                });
                transaction.update(courseRef, {  studentCount: FieldValue.increment(1) });
                transaction.delete(requestRef);
            });
            logger.info(`Student ${studentId} approved for course ${courseId}`);
        } else { 
            await requestRef.delete();
            logger.info(`Student ${studentId} rejected for course ${courseId}`);
        }
        return { success: true, message: `Đã ${action === 'approve' ? 'chấp nhận' : 'từ chối'} yêu cầu.` };
    } catch (error) {
        logger.error("Error managing enrollment request:", error);
        throw new HttpsError("internal", "Xử lý yêu cầu thất bại.");
    }
});

// Function cho giáo viên lấy danh sách sinh viên đã được duyệt
export const getEnrolledStudents = onCall({ region: "asia-southeast1" }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    const uid = request.auth.uid; // UID của giáo viên
    const { courseId } = request.data;
    if (!courseId) throw new HttpsError("invalid-argument", "Thiếu ID môn học.");
    
    // Kiểm tra quyền sở hữu
    const courseDoc = await db.collection('courses').doc(courseId).get();
    if (!courseDoc.exists || courseDoc.data()?.teacherId !== uid) {
        throw new HttpsError("permission-denied", "Bạn không có quyền xem danh sách này.");
    }

    try {
        const enrollmentsSnapshot = await db.collection('courses').doc(courseId).collection('enrollments').get();
        if (enrollmentsSnapshot.empty) return [];

        const studentIds = enrollmentsSnapshot.docs.map(doc => doc.id);
        
        // Lấy thông tin của tất cả sinh viên trong một lượt query
        const studentDocs = await db.collection('users').where(FieldPath.documentId(), 'in', studentIds).get();
        const students = studentDocs.docs.map(doc => ({
            uid: doc.id,
            email: doc.data().email || 'N/A',
            displayName: doc.data().displayName || 'Học viên',
        }));

        return students;
    } catch (error) {
        logger.error("Error fetching enrolled students:", error);
        throw new HttpsError("internal", "Không thể tải danh sách sinh viên.");
    }
});