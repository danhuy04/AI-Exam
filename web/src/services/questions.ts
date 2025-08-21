import { collection, deleteDoc, doc, getDocs, writeBatch } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { Question } from "../../types";

export async function bulkSetQuestions(courseId: string, examId: string, questions: Question[]) {
  const batch = writeBatch(db);
  const col = collection(db, "courses", courseId, "exams", examId, "questions");
  // clear old
  const old = await getDocs(col);
  old.forEach((d) => batch.delete(d.ref));
  // add new
  questions.forEach((q) => batch.set(doc(col), q as any));
  await batch.commit();
}
