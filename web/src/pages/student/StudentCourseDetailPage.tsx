// trang chi tiết khóa học dành cho sinh viên

import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../lib/firebase';
import { Loader2, FileText, Clock, HelpCircle, CheckCircle } from 'lucide-react';

const StudentCourseDetailPage = () => {
    const { courseId } = useParams();
    const [course, setCourse] = useState<any>(null);
    const [exams, setExams] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            if (!courseId) return;
            const getDetailsFunc = httpsCallable(functions, 'getStudentCourseDetails');
            const result = await getDetailsFunc({ courseId });
            setCourse((result.data as any).course);
            setExams((result.data as any).exams);
            setLoading(false);
        };
        fetchDetails();
    }, [courseId]);

    if (loading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin h-8 w-8" /></div>;

    return (
        <div className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h1 className="text-3xl font-bold">{course.name}</h1>
                <p className="mt-2 text-gray-600">Giảng viên: {course.teacherName}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold mb-6"><FileText /> Các bài kiểm tra có sẵn</h2>
                <div className="space-y-4">
                    {exams.map(exam => (
                        <div key={exam.id} className="border p-4 rounded-lg flex justify-between items-center">
                            <div>
                                <h4 className="font-bold text-lg">{exam.title}</h4>
                                <span className="flex items-center gap-1.5 text-sm text-gray-600 mt-2"><HelpCircle className="w-4 h-4" /> {exam.numQuestions} câu hỏi</span>
                                <span className="flex items-center gap-1.5 text-sm text-gray-600 mt-1"><Clock className="w-4 h-4" /> {exam.duration} phút</span>
                            </div>
                            
                            <Link to={`/student/courses/${courseId}/exam/${exam.id}`} className="bg-blue-600 text-white font-semibold px-5 py-2.5 rounded-lg">
                                Bắt đầu làm bài
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
export default StudentCourseDetailPage;