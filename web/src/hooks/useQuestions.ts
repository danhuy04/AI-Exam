import { useEffect, useState } from "react";
import type { Question } from "../../types";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../lib/firebase";

export default function useQuestions(courseId?: string, examId?: string) {
  const [rows, setRows] = useState<(Question & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!courseId || !examId) return;
    const q = query(collection(db, "courses", courseId, "exams", examId, "questions"), orderBy("__name__"));
    const off = onSnapshot(q, (snap) => {
      setRows(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Question) })));
      setLoading(false);
    });
    return () => off();
  }, [courseId, examId]);
  return { rows, loading };
}
