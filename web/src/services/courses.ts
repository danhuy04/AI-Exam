import { addDoc, collection, doc, getDoc, getDocs, onSnapshot, query, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { Course } from "../../types";

export function genJoinCode(len = 6) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export async function createCourse(title: string, teacherUid: string) {
  const ref = doc(collection(db, "courses"));
  const data: Course = {
    title,
    joinCode: genJoinCode(),
    teacherId: teacherUid,
    createdAt: serverTimestamp() as any,
  };
  await setDoc(ref, data);
  await setDoc(doc(ref, "members", teacherUid), { role: "teacher", joinedAt: serverTimestamp() });
  return ref.id;
}

export function listenMyCourses(teacherUid: string, cb: (rows: (Course & { id: string })[]) => void) {
  const q = query(collection(db, "courses"));
  return onSnapshot(q, (snap) => {
    const rows = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Course) }))
      .filter((c) => c.teacherId === teacherUid);
    cb(rows);
  });
}

export async function getCourse(courseId: string) {
  const d = await getDoc(doc(db, "courses", courseId));
  return d.exists() ? ({ id: d.id, ...(d.data() as Course) }) : null;
}
