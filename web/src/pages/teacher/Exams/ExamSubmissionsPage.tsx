// trang này dành cho giáo viên xem danh sách sinh viên đã nộp bài thi

import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../../lib/firebase';
import { Loader2, ArrowLeft } from 'lucide-react';

type Submission = {
    id: string;
    studentName: string;
    studentEmail: string;
    score: number;
    totalQuestions: number;
    finalScore: number;
    submittedAt: { seconds: number };
};

const ExamSubmissionsPage = () => {
    const { courseId, examId } = useParams();
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchSubmissions = async () => {
            if (!courseId || !examId) return;
            try {
                setLoading(true);
                const getSubmissionsFunc = httpsCallable(functions, 'getExamSubmissions');
                const result = await getSubmissionsFunc({ courseId, examId });
                setSubmissions(result.data as Submission[]);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchSubmissions();
    }, [courseId, examId]);
    
    const averageScore = submissions.length > 0
        ? submissions.reduce((acc, sub) => acc + sub.finalScore, 0) / submissions.length
        : 0;

    if (loading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin h-8 w-8" /></div>;
    if (error) return <div className="text-red-600 p-4">Lỗi: {error}</div>;

    return (
        <div className="space-y-6">
            <Link to={`/teacher/courses/${courseId}`} className="flex items-center gap-2 text-blue-600 hover:underline">
                <ArrowLeft className="w-4 h-4" />
                Quay lại chi tiết môn học
            </Link>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <h1 className="text-2xl font-bold">Kết quả bài làm</h1>
                <p className="text-gray-500">Đề thi ID: {examId}</p>

                <div className="grid grid-cols-2 gap-4 mt-4 text-center">
                    <div className="bg-gray-100 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">Số lượt nộp</p>
                        <p className="text-2xl font-bold">{submissions.length}</p>
                    </div>
                    <div className="bg-gray-100 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">Điểm trung bình</p>
                        <p className="text-2xl font-bold">{averageScore.toFixed(2)}%</p>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-bold mb-4">Danh sách sinh viên đã nộp</h2>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên sinh viên</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Điểm</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thời gian nộp</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {submissions.map(sub => (
                                <tr key={sub.id}>
                                    <td className="px-4 py-4 whitespace-nowrap">{sub.studentName}</td>
                                    <td className="px-4 py-4 whitespace-nowrap">{sub.studentEmail}</td>
                                    <td className="px-4 py-4 whitespace-nowrap font-medium">{sub.score}/{sub.totalQuestions} ({sub.finalScore.toFixed(2)}%)</td>
                                    <td className="px-4 py-4 whitespace-nowrap">{new Date(sub.submittedAt.seconds * 1000).toLocaleString('vi-VN')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {submissions.length === 0 && <p className="text-center text-gray-500 py-6">Chưa có sinh viên nào nộp bài.</p>}
            </div>
        </div>
    );
};

export default ExamSubmissionsPage;