// functions/src/courses.ts

import admin from "firebase-admin";
import { FieldValue } from "firebase-admin/firestore"; 
import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { z } from "zod";

// Khởi tạo Firebase Admin SDK nếu chưa có
if (!admin.apps.length) {
  admin.initializeApp();
}
const db = admin.firestore();

// Định nghĩa schema để validate dữ liệu đầu vào
const CreateCourseSchema = z.object({
  name: z.string().min(3, "Tên môn học phải có ít nhất 3 ký tự."),
  description: z.string().optional(),
});

const CreateExamSchema = z.object({
  courseId: z.string().min(1, "ID môn học không được để trống"),
  title: z.string().min(3, "Tiêu đề đề thi phải có ít nhất 3 ký tự"),
  description: z.string().optional(),
  type: z.enum(["test", "practice"], "Loại đề thi phải là 'test' hoặc 'practice'"),
  duration: z.number().min(1, "Thời gian phải lớn hơn 0"),
  topic: z.string().min(3, "Chủ đề phải có ít nhất 3 ký tự"),
  numQuestions: z.number().min(1, "Số câu hỏi phải lớn hơn 0").max(100, "Số câu hỏi không được quá 100"),
});

// Function: createCourse
export const createCourse = onCall(
  { 
    region: "asia-southeast1",
    cors: true
  },
  async (request) => {
    try {
      // 1. Xác thực người dùng
      if (!request.auth) {
        throw new HttpsError("unauthenticated", "Bạn phải đăng nhập để thực hiện hành động này.");
      }
      const uid = request.auth.uid;
      logger.info(`User ${uid} is creating course`);

      // 2. Kiểm tra role - chỉ giáo viên mới được tạo môn học
      const userDoc = await db.collection("users").doc(uid).get();
      if (!userDoc.exists) {
        throw new HttpsError("permission-denied", "Không tìm thấy thông tin người dùng.");
      }
      
      const userData = userDoc.data();
      if (userData?.role !== "teacher") {
        throw new HttpsError("permission-denied", "Chỉ giáo viên mới được tạo môn học.");
      }

      // 3. Validate dữ liệu gửi lên
      const parsed = CreateCourseSchema.safeParse(request.data);
      if (!parsed.success) {
        logger.error("Validation error:", parsed.error);
        throw new HttpsError("invalid-argument", "Dữ liệu không hợp lệ.", parsed.error.flatten());
      }
      
      const { name, description } = parsed.data;
      logger.info(`Creating course: ${name} for teacher: ${uid}`);

      // 4. Tạo ID môn học (dễ đọc)
      const courseId = `${name.replace(/\s+/g, '-').substring(0, 10).toUpperCase()}-${Date.now().toString().slice(-5)}`;

      // 5. Chuẩn bị dữ liệu để lưu
      const newCourse = {
        id: courseId,
        name,
        description: description || "",
        teacherId: uid,
        teacherName: userData.displayName || "Giáo viên",
        createdAt: FieldValue.serverTimestamp(),
        studentCount: 0,
        examCount: 0,
        isActive: true,
      };

      // 6. Lưu vào Firestore
      await db.collection("courses").doc(courseId).set(newCourse);
      logger.info(`Course created successfully with ID: ${courseId}`);
      
      return {
        success: true,
        course: newCourse
      };
      
    } catch (error) {
      logger.error("Error in createCourse function:", error);
      
      if (error instanceof HttpsError) {
        throw error;
      }
      
      // Log chi tiết lỗi 
      if (error instanceof Error) {
        logger.error("Error details:", {
          message: error.message,
          stack: error.stack,
          name: error.name
        });
      }
      
      throw new HttpsError("internal", "Không thể tạo môn học, vui lòng thử lại.");
    }
  }
);

// Function: createExam
export const createExam = onCall(
  { 
    region: "asia-southeast1",
    cors: true
  },
  async (request) => {
    try {
      // 1. Xác thực người dùng
      if (!request.auth) {
        throw new HttpsError("unauthenticated", "Bạn phải đăng nhập để thực hiện hành động này.");
      }
      const uid = request.auth.uid;
      logger.info(`User ${uid} is creating exam`);

      // 2. Kiểm tra role - chỉ giáo viên mới được tạo đề thi
      const userDoc = await db.collection("users").doc(uid).get();
      if (!userDoc.exists) {
        throw new HttpsError("permission-denied", "Không tìm thấy thông tin người dùng.");
      }
      
      const userData = userDoc.data();
      if (userData?.role !== "teacher") {
        throw new HttpsError("permission-denied", "Chỉ giáo viên mới được tạo đề thi.");
      }

      // 3. Validate dữ liệu gửi lên
      const parsed = CreateExamSchema.safeParse(request.data);
      if (!parsed.success) {
        logger.error("Validation error:", parsed.error);
        throw new HttpsError("invalid-argument", "Dữ liệu không hợp lệ.", parsed.error.flatten());
      }
      
      const { courseId, title, description, type, duration, topic, numQuestions } = parsed.data;
      logger.info(`Creating exam: ${title} for course: ${courseId}`);

      // 4. Kiểm tra môn học có tồn tại và thuộc về giáo viên này không
      const courseDoc = await db.collection("courses").doc(courseId).get();
      if (!courseDoc.exists) {
        throw new HttpsError("not-found", "Môn học không tồn tại.");
      }
      
      const courseData = courseDoc.data();
      if (courseData?.teacherId !== uid) {
        throw new HttpsError("permission-denied", "Bạn chỉ được tạo đề thi cho môn học của mình.");
      }

      // 5. Tạo ID đề thi
      const examId = `${title.replace(/\s+/g, '-').substring(0, 10).toUpperCase()}-${Date.now().toString().slice(-5)}`;

      // 6. Chuẩn bị dữ liệu đề thi
      const newExam = {
        id: examId,
        courseId,
        title,
        description: description || "",
        type, // "test" hoặc "practice"
        duration, // thời gian làm bài (phút)
        topic,
        numQuestions,
        teacherId: uid,
        teacherName: userData.displayName || "Giáo viên",
        createdAt: FieldValue.serverTimestamp(),
        isPublished: false, // mặc định chưa đăng
        questions: [], // sẽ được AI tạo sau
        studentCount: 0, // số sinh viên đã làm
        isActive: true,
      };

      // 7. Lưu đề thi vào Firestore
      await db.collection("courses").doc(courseId).collection("exams").doc(examId).set(newExam);
      
      // 8. Cập nhật số lượng đề thi trong môn học
      await db.collection("courses").doc(courseId).update({
        examCount: FieldValue.increment(1)
      });

      logger.info(`Exam created successfully with ID: ${examId}`);
      
      return {
        success: true,
        exam: newExam
      };
      
    } catch (error) {
      logger.error("Error in createExam function:", error);
      
      if (error instanceof HttpsError) {
        throw error;
      }
      
      // Log chi tiết lỗi 
      if (error instanceof Error) {
        logger.error("Error details:", {
          message: error.message,
          stack: error.stack,
          name: error.name
        });
      }
      
      throw new HttpsError("internal", "Không thể tạo đề thi, vui lòng thử lại.");
    }
  }
);
/*
// Function: publishExam
export const publishExam = onCall({ region: "asia-southeast1", cors: true }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    const uid = request.auth.uid;

    // Validate input data 
    const { courseId, examDetails, questions } = request.data;
    if (!courseId || !examDetails || !questions) {
        throw new HttpsError("invalid-argument", "Dữ liệu không hợp lệ.");
    }
    
    // Kiểm tra quyền 
    const courseDoc = await db.collection("courses").doc(courseId).get();
    if (!courseDoc.exists || courseDoc.data()?.teacherId !== uid) {
        throw new HttpsError("permission-denied", "Bạn không có quyền với môn học này.");
    }

    try {
        const examId = `${examDetails.title.replace(/\s+/g, '-').substring(0, 10).toUpperCase()}-${Date.now().toString().slice(-5)}`;
        const newExamData = {
            id: examId,
            courseId,
            ...examDetails,
            teacherId: uid,
            createdAt: FieldValue.serverTimestamp(),
            isPublished: true, // Đăng 
            questions, // Lưu mảng câu hỏi
            isActive: true,
        };

        // Lưu vào subcollection exams
        await db.collection("courses").doc(courseId).collection("exams").doc(examId).set(newExamData);
        // Cập nhật số lượng đề thi
        await db.collection("courses").doc(courseId).update({ examCount: FieldValue.increment(1) });

        logger.info(`Exam ${examId} published successfully for course ${courseId}`);
        return { success: true, examId };
    } catch (error) {
        logger.error("Error publishing exam:", error);
        throw new HttpsError("internal", "Không thể đăng bài thi.");
    }
});
*/

// Function: getCoursesByTeacher
export const getCoursesByTeacher = onCall(
  { 
    region: "asia-southeast1",
    cors: true
  },
  async (request) => {
    try {
      // 1. Xác thực người dùng
      if (!request.auth) {
        throw new HttpsError("unauthenticated", "Bạn phải đăng nhập để thực hiện hành động này.");
      }
      const uid = request.auth.uid;
      logger.info(`Fetching courses for teacher: ${uid}`);

      // 2. Kiểm tra role
      const userDoc = await db.collection("users").doc(uid).get();
      if (!userDoc.exists) {
        throw new HttpsError("permission-denied", "Không tìm thấy thông tin người dùng.");
      }
      
      const userData = userDoc.data();
      if (userData?.role !== "teacher") {
        throw new HttpsError("permission-denied", "Chỉ giáo viên mới được xem danh sách môn học.");
      }

      // 3. Truy vấn Firestore
      const coursesSnapshot = await db.collection("courses")
        .where("teacherId", "==", uid)
        .where("isActive", "==", true)
        .orderBy("createdAt", "desc")
        .get();
        
      const courses = coursesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      logger.info(`Found ${courses.length} courses for teacher ${uid}`);
      return courses;

    } catch (error) {
      logger.error("Error in getCoursesByTeacher function:", error);
      
      if (error instanceof HttpsError) {
        throw error;
      }
      
      // Log chi tiết lỗi để debug
      if (error instanceof Error) {
        logger.error("Error details:", {
          message: error.message,
          stack: error.stack,
          name: error.name
        });
      }
      
      throw new HttpsError("internal", "Không thể tải danh sách môn học.");
    }
  }
);

// Function: getExamsByCourse
export const getExamsByCourse = onCall(
  { 
    region: "asia-southeast1",
    cors: true
  },
  async (request) => {
    try {
      // 1. Xác thực người dùng
      if (!request.auth) {
        throw new HttpsError("unauthenticated", "Bạn phải đăng nhập để thực hiện hành động này.");
      }
      const uid = request.auth.uid;
      
      // 2. Lấy courseId từ request
      const { courseId } = request.data;
      if (!courseId) {
        throw new HttpsError("invalid-argument", "ID môn học không được để trống.");
      }
      
      logger.info(`Fetching exams for course: ${courseId}`);

      // 3. Kiểm tra quyền truy cập môn học
      const courseDoc = await db.collection("courses").doc(courseId).get();
      if (!courseDoc.exists) {
        throw new HttpsError("not-found", "Môn học không tồn tại.");
      }
      
      const courseData = courseDoc.data();
      const userDoc = await db.collection("users").doc(uid).get();
      const userData = userDoc.data();
      
      // Chỉ giáo viên sở hữu môn học hoặc sinh viên đã tham gia mới được xem đề thi
      if (userData?.role === "teacher" && courseData?.teacherId !== uid) {
        throw new HttpsError("permission-denied", "Bạn không có quyền xem đề thi của môn học này.");
      }

      // 4. Truy vấn đề thi
      let examsQuery = db.collection("courses").doc(courseId).collection("exams")
        .where("isActive", "==", true)
        .orderBy("createdAt", "desc");
      
      // Nếu là sinh viên, chỉ xem đề đã đăng
      if (userData?.role === "student") {
        examsQuery = examsQuery.where("isPublished", "==", true);
      }
      
      const examsSnapshot = await examsQuery.get();
      
      const exams = examsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      logger.info(`Found ${exams.length} exams for course ${courseId}`);
      return exams;

    } catch (error) {
      logger.error("Error in getExamsByCourse function:", error);
      
      if (error instanceof HttpsError) {
        throw error;
      }
      
      throw new HttpsError("internal", "Không thể tải danh sách đề thi.");
    }
  }
);

// Function cho giáo viên/sinh viên lấy chi tiết một bài thi
export const getExamDetails = onCall({ region: "asia-southeast1" }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    
    const { courseId, examId } = request.data;
    if (!courseId || !examId) throw new HttpsError("invalid-argument", "Thiếu ID môn học hoặc ID đề thi.");
    
    try {
        const examDoc = await db.collection('courses').doc(courseId).collection('exams').doc(examId).get();
        if (!examDoc.exists) {
            throw new HttpsError("not-found", "Không tìm thấy đề thi.");
        }
        return examDoc.data();
    } catch (error) {
        logger.error(`Error fetching details for exam ${examId}:`, error);
        throw new HttpsError("internal", "Không thể tải chi tiết đề thi.");
    }
});
//function xóa môn học
export const deleteCourse = onCall({ region: "asia-southeast1" }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    const uid = request.auth.uid;
    const { courseId } = request.data;
    if (!courseId) throw new HttpsError("invalid-argument", "Thiếu ID môn học.");
    // Kiểm tra quyền sở hữu
    const courseDoc = await db.collection('courses').doc(courseId).get();
    if (!courseDoc.exists || courseDoc.data()?.teacherId !== uid) {
        throw new HttpsError("permission-denied", "Bạn không có quyền xóa môn học này.");
    } 
    try {
        // Xóa môn học (đánh dấu isActive = false)
        await db.collection('courses').doc(courseId).update({ isActive: false });
        logger.info(`Course ${courseId} marked as inactive by teacher ${uid}`);
        return { success: true, message: "Môn học đã được xóa." };
    } catch (error) {
        logger.error("Error deleting course:", error);
        throw new HttpsError("internal", "Xóa môn học thất bại.");
    }   
});

// Function cho giáo viên xóa đề thi (soft delete)
export const deleteExam = onCall({ region: "asia-southeast1" }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    const uid = request.auth.uid;
    const { courseId, examId } = request.data;

    if (!courseId || !examId) {
        throw new HttpsError("invalid-argument", "Thiếu ID môn học hoặc ID đề thi.");
    }

    const courseRef = db.collection('courses').doc(courseId);
    const examRef = courseRef.collection('exams').doc(examId);

    // Kiểm tra quyền sở hữu môn học
    const courseDoc = await courseRef.get();
    if (!courseDoc.exists || courseDoc.data()?.teacherId !== uid) {
        throw new HttpsError("permission-denied", "Bạn không có quyền xóa đề thi của môn học này.");
    }

    try {
        // Chạy transaction để đảm bảo tính toàn vẹn
        await db.runTransaction(async (transaction) => {
            // Đánh dấu đề thi là đã xóa (soft delete)
            transaction.update(examRef, { isActive: false });
            // Giảm số lượng đề thi trong môn học đi 1
            transaction.update(courseRef, { examCount: FieldValue.increment(-1) });
        });

        logger.info(`Exam ${examId} in course ${courseId} was marked as inactive by ${uid}`);
        return { success: true, message: "Xóa đề thi thành công." };
    } catch (error) {
        logger.error(`Error deleting exam ${examId}:`, error);
        throw new HttpsError("internal", "Xóa đề thi thất bại.");
    }
});

// Function cho giáo viên lưu bài thi (tạo mới hoặc cập nhật)
export const saveExam = onCall({ region: "asia-southeast1", cors: true }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    const uid = request.auth.uid;

    // Validate input data
    const { courseId, examData } = request.data;
    if (!courseId || !examData || !examData.questions) {
        throw new HttpsError("invalid-argument", "Dữ liệu không hợp lệ.");
    }
    
    // Kiểm tra quyền sở hữu môn học
    const courseDoc = await db.collection("courses").doc(courseId).get();
    if (!courseDoc.exists || courseDoc.data()?.teacherId !== uid) {
        throw new HttpsError("permission-denied", "Bạn không có quyền với môn học này.");
    }

    try {
        const examId = examData.id || `${examData.title.replace(/\s+/g, '-').substring(0, 10).toUpperCase()}-${Date.now().toString().slice(-5)}`;
        
        const examPayload = {
            ...examData,
            id: examId,
            courseId,
            teacherId: uid,
            updatedAt: FieldValue.serverTimestamp(),
            isActive: true,
        };

        // Nếu là đề mới, thêm createdAt
        if (!examData.id) {
            examPayload.createdAt = FieldValue.serverTimestamp();
        }

        // Dùng `set` với `merge:true` để vừa tạo mới vừa cập nhật đều được
        await db.collection("courses").doc(courseId).collection("exams").doc(examId).set(examPayload, { merge: true });

        // Cập nhật số lượng đề thi nếu là đề mới
        if (!examData.id) {
            await db.collection("courses").doc(courseId).update({ examCount: FieldValue.increment(1) });
        }

        logger.info(`Exam ${examId} saved successfully for course ${courseId}`);
        return { success: true, examId };
    } catch (error) {
        logger.error("Error saving exam:", error);
        throw new HttpsError("internal", "Không thể lưu bài thi.");
    }
}); 