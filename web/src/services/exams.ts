import { addDoc, collection, deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { Exam, ExamType } from "../../types";

export async function createExamDraft(courseId: string, title: string, type: ExamType, duration: number, uid: string) {
  const ref = await addDoc(collection(db, "courses", courseId, "exams"), {
    title, type, duration,
    status: "draft",
    createdBy: uid,
    createdAt: serverTimestamp(),
  } as Exam);
  return ref.id;
}

export async function publishExam(courseId: string, examId: string) {
  await updateDoc(doc(db, "courses", courseId, "exams", examId), { status: "published" });
}

export async function updateExam(courseId: string, examId: string, patch: Partial<Exam>) {
  await updateDoc(doc(db, "courses", courseId, "exams", examId), patch);
}

export async function deleteExam(courseId: string, examId: string) {
  await deleteDoc(doc(db, "courses", courseId, "exams", examId));
}
