// src/lib/auth.ts
import { onAuthStateChanged, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';

// Function để xóa dữ liệu đăng nhập từ localStorage và sessionStorage
export const clearAuthData = () => {
  // Xóa dữ liệu Firebase Auth
  localStorage.removeItem('firebase:authUser:');
  sessionStorage.removeItem('firebase:authUser:');
  
  // Xóa tất cả các key liên quan đến Firebase Auth
  const keys = Object.keys(localStorage);
  keys.forEach(key => {
    if (key.includes('firebase:authUser:') || 
        key.includes('firebase:persistence:') ||
        key.includes('firebase:') ||
        key.includes('auth')) {
      localStorage.removeItem(key);
    }
  });
   
  // Xóa tất cả các key liên quan đến Firebase Auth trong sessionStorage
  const sessionKeys = Object.keys(sessionStorage);
  sessionKeys.forEach(key => {
    if (key.includes('firebase:authUser:') || 
        key.includes('firebase:persistence:') ||
        key.includes('firebase:') ||
        key.includes('auth')) {
      sessionStorage.removeItem(key);
    }
  });

  // Xóa cookies liên quan đến authentication
  document.cookie.split(";").forEach(function(c) { 
    document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
  });

  // Xóa dữ liệu IndexedDB nếu có
  if ('indexedDB' in window) {
    indexedDB.databases().then(databases => {
      databases.forEach(db => {
        if (db.name && (db.name.includes('firebase') || db.name.includes('auth'))) {
          indexedDB.deleteDatabase(db.name);
        }
      });
    }).catch(() => {
      // Không làm gì nếu lỗi xảy ra
    });
  }
};

// Function đăng xuất 
export const logout = async () => {
  try {
    await signOut(auth);
    clearAuthData();
    return true;
  } catch (error) {
    console.error('Lỗi đăng xuất:', error);
    return false;
  }
};

// Lấy thông tin người dùng hiện tại
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setLoading(false); }), []);
  return { user, loading };
}

// Lấy vai trò người dùng hiện tại
export function useRole(uid?: string) {
  const [role, setRole] = useState<'student'|'teacher'|'admin'|null>(null);
  useEffect(() => {
    if (!uid) { setRole(null); return; }
    return onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        setRole((snap.data()?.role as any) ?? 'student');
      },
      (error) => {
        console.error('useRole Firestore error:', error);
        setRole('student');
      }
    );
  }, [uid]);
  return role;
}
