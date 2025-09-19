// functions/src/admin.ts

import * as admin from "firebase-admin";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { z } from "zod";

if (admin.apps.length === 0) {
  admin.initializeApp();
}
const db = admin.firestore();
const auth = admin.auth();

// Hàm helper để kiểm tra xem người gọi có phải là admin không
const ensureIsAdmin = async (uid: string) => {
  const userDoc = await db.collection("users").doc(uid).get();
  if (!userDoc.exists || userDoc.data()?.role !== 'admin') {
    throw new HttpsError("permission-denied", "Chỉ admin mới có quyền thực hiện hành động này.");
  }
};

// Function: Lấy tất cả người dùng
export const getAllUsers = onCall({ region: "asia-southeast1" }, async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
  await ensureIsAdmin(request.auth.uid);

  try {
    const listUsersResult = await auth.listUsers(1000); // Lấy tối đa 1000 users
    const usersFromAuth = listUsersResult.users;

    // Lấy thông tin role từ Firestore
    const userDocs = await db.collection('users').get();
    const rolesMap = new Map(userDocs.docs.map(doc => [doc.id, doc.data().role]));
    
    // Kết hợp thông tin từ Auth và Firestore
    const users = usersFromAuth.map(user => ({
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      disabled: user.disabled,
      creationTime: user.metadata.creationTime,
      role: rolesMap.get(user.uid) || 'student', // Mặc định là student nếu không có role
    }));

    return users;
  } catch (error) {
    logger.error("Error fetching all users:", error);
    throw new HttpsError("internal", "Không thể tải danh sách người dùng.");
  }
});

// Cập nhật vai trò người dùng
const UpdateUserRoleSchema = z.object({
  uid: z.string(),
  newRole: z.enum(['student', 'teacher', 'admin']),
});

export const updateUserRole = onCall({ region: "asia-southeast1" }, async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
  await ensureIsAdmin(request.auth.uid);

  const parsed = UpdateUserRoleSchema.safeParse(request.data);
  if (!parsed.success) {
    throw new HttpsError("invalid-argument", "Dữ liệu không hợp lệ.");
  }
  
  const { uid, newRole } = parsed.data;

  try {
    // Cập nhật role trong Firestore
    await db.collection('users').doc(uid).set({ role: newRole }, { merge: true });
    logger.info(`User ${uid} role updated to ${newRole} by admin ${request.auth.uid}`);
    return { success: true, message: "Cập nhật vai trò thành công." };
  } catch (error) {
    logger.error(`Error updating role for user ${uid}:`, error);
    throw new HttpsError("internal", "Cập nhật vai trò thất bại.");
  }
});

// Function: Xóa người dùng
const DeleteUserSchema = z.object({ uid: z.string() });

export const deleteUser = onCall({ region: "asia-southeast1" }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Bạn phải đăng nhập.");
    await ensureIsAdmin(request.auth.uid);

    const parsed = DeleteUserSchema.safeParse(request.data);
    if (!parsed.success) {
        throw new HttpsError("invalid-argument", "Dữ liệu không hợp lệ.");
    }

    const { uid } = parsed.data;
    
    try {
        // Xóa khỏi Authentication
        await auth.deleteUser(uid);
        // Xóa khỏi Firestore
        await db.collection('users').doc(uid).delete();
        
        logger.info(`User ${uid} deleted by admin ${request.auth.uid}`);
        return { success: true, message: "Xóa người dùng thành công." };
    } catch (error) {
        logger.error(`Error deleting user ${uid}:`, error);
        throw new HttpsError("internal", "Xóa người dùng thất bại.");
    }
});