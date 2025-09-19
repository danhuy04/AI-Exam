// web/src/pages/student/ExamResultsPage.tsx 

import { useEffect, useState } from 'react';
import { collection, query, where, orderBy, getDocs, documentId } from 'firebase/firestore'; // Thêm documentId và where
import { db } from '../../lib/firebase';
import { Loader2, History } from 'lucide-react';
import { useAuth } from '../../providers/AuthProvider';

// Mở rộng Type để chứa thông tin môn học
type Attempt = {
  id: string;
  courseId: string;
  examId: string;
  examTitle: string;
  finalScore: number;
  submittedAt: {
    seconds: number;
  };
  // Các trường được thêm vào sau khi xử lý
  courseName?: string;
  teacherName?: string;
};

const ExamResultsPage = () => {
    const { user, loading: authLoading } = useAuth();
    const [attempts, setAttempts] = useState<Attempt[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAttemptsAndCourses = async () => {
            if (!user) return;
            setLoading(true);
            try {
                // Lấy danh sách các lần nộp bài
                const attemptsQuery = query(
                    collection(db, `users/${user.uid}/examAttempts`),
                    orderBy("submittedAt", "desc")
                );
                const attemptsSnap = await getDocs(attemptsQuery);
                const attemptsData = attemptsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Attempt));

                if (attemptsData.length === 0) {
                    setAttempts([]);
                    return;
                }

                // Từ danh sách trên, tập hợp các courseId duy nhất
                const courseIds = [...new Set(attemptsData.map(att => att.courseId))];

                // Lấy thông tin chi tiết của các môn học đó
                const coursesQuery = query(
                    collection(db, 'courses'),
                    where(documentId(), 'in', courseIds)
                );
                // lấy thông tin các khóa học 
                const coursesSnap = await getDocs(coursesQuery);
                const coursesMap = new Map(coursesSnap.docs.map(doc => [doc.id, doc.data()]));

                // Kết hợp thông tin môn học vào mỗi lần nộp bài 
                const enrichedAttempts = attemptsData.map(attempt => {
                    const courseInfo = coursesMap.get(attempt.courseId);
                    return {
                        ...attempt,
                        courseName: courseInfo?.name || 'Môn học không xác định',
                        teacherName: courseInfo?.teacherName || 'N/A',
                    };
                });

                setAttempts(enrichedAttempts);
            } catch (error) {
                console.error("Lỗi khi tải lịch sử làm bài:", error);
            } finally {
                setLoading(false);
            }
        };

        if (!authLoading) {
            fetchAttemptsAndCourses();
        }
    }, [user, authLoading]);

    if (loading || authLoading) {
        return <div className="flex justify-center p-10"><Loader2 className="animate-spin h-8 w-8" /></div>;
    }

    return (
        <div className="p-6 space-y-4 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800">Lịch sử làm bài</h1>

            <div className="space-y-3 bg-white p-6 rounded-lg shadow-md">
                {attempts.length > 0 ? (
                    attempts.map((attempt) => (
                        <div key={attempt.id} className="border p-4 rounded-lg flex items-center justify-between hover:bg-gray-50 transition-colors">
                            <div>
                                <p className="font-bold text-lg text-blue-700">{attempt.examTitle}</p>
                                {/* HIỂN THỊ THÔNG TIN MỚI */}
                                <div className="text-sm text-gray-500 mt-1">
                                    <span>{attempt.courseName}</span>
                                    <span className="mx-2">&middot;</span>
                                    <span>GV: {attempt.teacherName}</span>
                                </div>
                                <p className="text-xs text-gray-400 mt-2">
                                    Nộp lúc: {new Date(attempt.submittedAt.seconds * 1000).toLocaleString('vi-VN')}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-bold text-green-600">{attempt.finalScore.toFixed(2)}%</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-10">
                        <History className="h-16 w-16 text-gray-400 mx-auto" />
                        <p className="mt-4 text-gray-600">Bạn chưa hoàn thành bài kiểm tra nào.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ExamResultsPage;