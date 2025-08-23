// src/lib/auth.ts
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setLoading(false); }), []);
  return { user, loading };
}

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
        // Fallback để tránh treo ở màn "Loading role…"
        setRole('student');
      }
    );
  }, [uid]);
  return role;
}
