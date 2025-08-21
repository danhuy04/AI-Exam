import { useEffect, useState } from "react";
import type { Course } from "../../types";
import { listenMyCourses } from "../services/courses";

export default function useCourses(teacherUid?: string | null) {
  const [rows, setRows] = useState<(Course & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!teacherUid) return;
    const off = listenMyCourses(teacherUid, (r) => { setRows(r); setLoading(false); });
    return () => off && off();
  }, [teacherUid]);
  return { rows, loading };
}
