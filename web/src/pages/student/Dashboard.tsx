import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../../lib/firebase";

type Course = { id: string; title: string; joinCode: string; teacherId: string };

export default function StudentDashboard() {
  const uid = auth.currentUser?.uid!;

  // join
  const [code, setCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinMsg, setJoinMsg] = useState<string | null>(null);

  // courses I joined
  const [courses, setCourses] = useState<Course[]>([]);
  // published exams of each course
  const [examsByCourse, setExamsByCourse] = useState<Record<string, any[]>>({});

  // load courses by querying collectionGroup('members') where userId==uid
  useEffect(() => {
    if (!uid) return;
    const qMembers = query(collectionGroup(db, "members"), where("userId", "==", uid));

    return onSnapshot(qMembers, async (snap) => {
      // Lấy thông tin course cho mỗi member doc
      const list: Course[] = await Promise.all(
        snap.docs.map(async (d) => {
          const courseRef = d.ref.parent.parent!; // .../courses/{courseId}
          const courseSnap = await getDoc(courseRef);
          return { id: courseRef.id, ...(courseSnap.data() as any) } as Course;
        })
      );
      setCourses(list);

      // Prefetch exams published cho từng course
      const acc: Record<string, any[]> = {};
      await Promise.all(
        list.map(async (c) => {
          const qs = await getDocs(
            query(collection(db, "courses", c.id, "exams"), where("status", "==", "published"))
          );
          acc[c.id] = qs.docs.map((e) => ({ id: e.id, ...e.data() }));
        })
      );
      setExamsByCourse(acc);
    });
  }, [uid]);

  const joinCourse = async () => {
    if (!code.trim() || !uid) return;
    setJoining(true);
    setJoinMsg(null);
    try {
      const f = await getDocs(
        query(collection(db, "courses"), where("joinCode", "==", code.trim().toUpperCase()))
      );
      if (f.empty) throw new Error("Không tìm thấy môn với joinCode này.");

      const course = f.docs[0];
      await setDoc(doc(db, "courses", course.id, "members", uid), {
        userId: uid, // để query collectionGroup
        role: "student",
        joinedAt: serverTimestamp(),
      });

      setJoinMsg("Tham gia thành công!");
      setCode("");
    } catch (e: any) {
      setJoinMsg(e?.message || "Tham gia thất bại.");
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Join box */}
      <div className="max-w-2xl bg-white rounded-2xl shadow p-5 border border-green-100">
        <div className="text-lg font-semibold text-green-900">Tham gia môn học</div>
        <div className="mt-3 flex gap-3">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 rounded-xl border-gray-200 focus:border-green-400 focus:ring-green-400"
            placeholder="Nhập mã joinCode (VD: AB12CD)"
          />
          <button
            onClick={joinCourse}
            disabled={joining || !code}
            className="px-4 rounded-xl bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
          >
            {joining ? "Đang tham gia..." : "Tham gia"}
          </button>
        </div>
        {joinMsg && <div className="mt-2 text-sm text-gray-600">{joinMsg}</div>}
      </div>

      {/* My courses */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-green-900">Môn học của tôi</h1>
        <Link to="/student/results" className="text-green-700 hover:underline">
          Xem kết quả
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {courses.map((c) => (
          <div key={c.id} className="rounded-2xl border p-4 bg-white">
            <div className="font-semibold">{c.title}</div>
            <div className="text-sm text-gray-500 mt-1">
              Mã tham gia: <b>{c.joinCode}</b>
            </div>

            <div className="mt-3 text-sm font-medium text-green-900">Đề đã công bố</div>
            <div className="mt-2 space-y-2">
              {(examsByCourse[c.id] ?? []).map((ex: any) => (
                <div key={ex.id} className="flex items-center justify-between rounded-lg border p-2">
                  <div>
                    <div className="font-medium">{ex.title}</div>
                    <div className="text-xs text-gray-500">
                      Loại: {ex.type} • {ex.duration} phút
                    </div>
                  </div>
                  <Link
                    to={`/student/course/${c.id}/exam/${ex.id}`}
                    className="px-3 py-1 rounded-lg bg-green-600 text-white hover:bg-green-700"
                  >
                    Làm bài
                  </Link>
                </div>
              ))}
              {(examsByCourse[c.id]?.length ?? 0) === 0 && (
                <div className="text-xs text-gray-500">Chưa có đề được publish.</div>
              )}
            </div>
          </div>
        ))}
        {courses.length === 0 && (
          <div className="text-sm text-gray-500">
            Bạn chưa tham gia môn nào. Nhập mã joinCode để tham gia.
          </div>
        )}
      </div>
    </div>
  );
}
