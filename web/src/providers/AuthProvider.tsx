// web/src/providers/AuthProvider.tsx (PHIÊN BẢN NÂNG CẤP)

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

// thông tin user
export type AppUser = {
  uid: string;
  email: string | null;
  role: 'student' | 'teacher' | 'admin';
  displayName?: string; // Tên hiển thị
  photoURL?: string;  // Link ảnh đại diện
};

type AuthContextType = {
  user: AppUser | null; // Thông tin user từ Firestore
  fbUser: User | null; // Thông tin user từ Firebase Auth
  loading: boolean; // Trạng thái đang tải
}; 

const AuthContext = createContext<AuthContextType>({
  user: null,
  fbUser: null,
  loading: true,
});
// Provider để bao quanh ứng dụng, cung cấp thông tin xác thực
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null); 
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setFbUser(firebaseUser);
      if (firebaseUser) {
        // Nếu người dùng đăng nhập, lấy toàn bộ document của họ từ Firestore
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          // Kết hợp thông tin từ Auth và Firestore để tạo AppUser hoàn chỉnh
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            role: userData.role || 'student',
            displayName: userData.displayName,
            photoURL: userData.photoURL,
          });
        } else {
          // Trường hợp user mới đăng ký và chưa có document trong Firestore
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            role: 'student',
          });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, fbUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);