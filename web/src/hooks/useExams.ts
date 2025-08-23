import { useEffect, useState } from "react";
import type { Exam, Role } from "../../types";
import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { db } from "../lib/firebase";

export default function useExams(courseId?: string, role: Role = "teacher") {
  const [rows, setRows] = useState<(Exam & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!courseId) return;
    let q;
    if (role === 'student') {
      q = query(collection(db, "courses", courseId, "exams"), where("status", "==", "published"), orderBy("createdAt", "desc"));
    } else {
      q = query(collection(db, "courses", courseId, "exams"), orderBy("createdAt", "desc"));
    }
    const off = onSnapshot(q, (snap) => {
      setRows(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Exam) })));
      setLoading(false);
    });
    return () => off();
  }, [courseId, role]);
  return { rows, loading };
}
