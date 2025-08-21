import { useEffect, useState } from "react";
import type { Exam } from "../../types";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../lib/firebase";

export default function useExams(courseId?: string) {
  const [rows, setRows] = useState<(Exam & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!courseId) return;
    const q = query(collection(db, "courses", courseId, "exams"), orderBy("createdAt", "desc"));
    const off = onSnapshot(q, (snap) => {
      setRows(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Exam) })));
      setLoading(false);
    });
    return () => off();
  }, [courseId]);
  return { rows, loading };
}
