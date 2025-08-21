import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Đọc biến môi trường từ Vite
const apiKey = import.meta.env.VITE_FB_API_KEY;
const authDomain = import.meta.env.VITE_FB_AUTH_DOMAIN;
const projectId = import.meta.env.VITE_FB_PROJECT_ID;
const storageBucket = import.meta.env.VITE_FB_STORAGE_BUCKET;
const messagingSenderId = import.meta.env.VITE_FB_MESSAGING_SENDER_ID;
const appId = import.meta.env.VITE_FB_APP_ID;

// Cảnh báo rõ ràng nếu thiếu cấu hình để tránh dùng khóa giả gây lỗi auth/api-key-not-valid
if (!apiKey || !authDomain || !projectId || !appId) {
	// Hiển thị hướng dẫn chi tiết trên console cho dev
	console.error(
		"Firebase env chưa được cấu hình. Tạo file .env.local trong thư mục web với các biến: " +
		"VITE_FB_API_KEY, VITE_FB_AUTH_DOMAIN, VITE_FB_PROJECT_ID, VITE_FB_STORAGE_BUCKET, VITE_FB_MESSAGING_SENDER_ID, VITE_FB_APP_ID."
	);
	throw new Error("Thiếu cấu hình Firebase. Vui lòng khai báo biến môi trường VITE_FB_*.");
}

const app = initializeApp({
	apiKey,
	authDomain,
	projectId,
	storageBucket,
	messagingSenderId,
	appId,
});

export const auth = getAuth(app);
export const db = getFirestore(app);

// Log debug an toàn (chỉ in 8 ký tự đầu)
console.log('Firebase API key prefix:', apiKey.slice(0, 8));
