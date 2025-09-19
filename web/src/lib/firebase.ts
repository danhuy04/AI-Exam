// E:\DUAN\AI-exam\web\src\lib\firebase.ts 

import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

// Đọc biến môi trường từ Vite
const apiKey = import.meta.env.VITE_FB_API_KEY;
const authDomain = import.meta.env.VITE_FB_AUTH_DOMAIN;
const projectId = import.meta.env.VITE_FB_PROJECT_ID;
const storageBucket = import.meta.env.VITE_FB_STORAGE_BUCKET;
const messagingSenderId = import.meta.env.VITE_FB_MESSAGING_SENDER_ID;
const appId = import.meta.env.VITE_FB_APP_ID;

// Cảnh báo rõ ràng nếu thiếu cấu hình...
if (!apiKey || !authDomain || !projectId || !appId) {
	console.error(
		"⚠️ Firebase env chưa được cấu hình!",
		"\n\nĐể khắc phục:",
		"\n1. Tạo file .env.local trong thư mục web",
		"\n2. Thêm các biến sau:",
		"\n   VITE_FB_API_KEY=your-api-key",
		"\n   VITE_FB_AUTH_DOMAIN=your-project.firebaseapp.com", 
		"\n   VITE_FB_PROJECT_ID=your-project-id",
		"\n   VITE_FB_STORAGE_BUCKET=your-project.appspot.com",
		"\n   VITE_FB_MESSAGING_SENDER_ID=123456789",
		"\n   VITE_FB_APP_ID=1:123456789:web:abcdef",
		"\n\n3. Lấy cấu hình từ Firebase Console > Project Settings > General > Your apps"
	);
	
	// Thay vì throw error, tạo cấu hình mặc định để app không crash
	console.warn("Sử dụng cấu hình Firebase mặc định để tránh crash app...");
}

// Sử dụng cấu hình mặc định nếu không có env
const firebaseConfig = {
	apiKey: apiKey || "demo-api-key",
	authDomain: authDomain || "demo-project.firebaseapp.com",
	projectId: projectId || "demo-project-id",
	storageBucket: storageBucket || "demo-project.appspot.com",
	messagingSenderId: messagingSenderId || "123456789",
	appId: appId || "1:123456789:web:demo",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// Khởi tạo Firebase Functions với region
export const functions = getFunctions(app, "asia-southeast1"); 

// Kết nối với Emulator khi ở môi trường development
if (import.meta.env.DEV) {
	console.log("🚀 Đang ở môi trường dev. Kết nối với Firebase Emulators...");
	
	try {
		// Kết nối với Functions emulator
		connectFunctionsEmulator(functions, "127.0.0.1", 5001);
		console.log("✅ Đã kết nối với Functions Emulator (port 5001)");
		
		// Kết nối với Auth emulator 
		connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
		console.log("✅ Đã kết nối với Auth Emulator (port 9099)");
		
		// Kết nối với Firestore emulator
		connectFirestoreEmulator(db, "127.0.0.1", 8080);
		console.log("✅ Đã kết nối với Firestore Emulator (port 8080)");
		
	} catch (error) {
		console.warn("⚠️ Không thể kết nối với một số emulators. Có thể emulators chưa chạy.");
		console.log("💡 Chạy lệnh: firebase emulators:start");
		console.log("💡 Hoặc chạy script: .\\start-emulators.bat");
	}
}

// Log debug an toàn (chỉ in 8 ký tự đầu)
if (apiKey) {
	console.log('✅ Firebase API key prefix:', apiKey.slice(0, 8));
} else {
	console.log('⚠️ Sử dụng cấu hình Firebase mặc định');
}