// trang hiển thị chi tiết kết quả bài thi cho sinh viên

import { useLocation, Link, useParams } from 'react-router-dom';

const ExamResultDetailPage = () => {
    const location = useLocation();
    const { courseId } = useParams(); // Lấy courseId để quay về đúng trang
    const { results, examTitle } = location.state || {}; // Nhận dữ liệu từ trang trước

    if (!results) return <div>Không có dữ liệu kết quả.</div>;
    const { score, totalQuestions, results: detailedResults } = results;

    return (
        <div className="max-w-4xl mx-auto">
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
                <h1 className="text-3xl font-bold">{examTitle}</h1>
                <p className="text-lg mt-4">Điểm số của bạn: <span className="font-bold">{score} / {totalQuestions}</span></p>
            </div>
            <div className="mt-8 bg-white p-8 rounded-2xl shadow-lg">
                <h2 className="text-2xl font-bold mb-6">Xem lại chi tiết</h2>
                {detailedResults.map((res: any, index: number) => (
                    <div key={index} className="border-b pb-4 mb-4">
                        <p className="font-semibold">Câu {index + 1}: {res.text}</p>
                        {/* Hiển thị các đáp án */}
                    </div>
                ))}
            </div>
            <div className="mt-8 text-center">
                <Link to={`/student/courses/${courseId}`} className="bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg">
                    Quay về trang môn học
                </Link>
            </div>
        </div>
    );
};
export default ExamResultDetailPage;