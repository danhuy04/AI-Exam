// trang làm bài thi

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../lib/firebase';
import { Loader2, AlertCircle } from 'lucide-react';

// Định nghĩa kiểu dữ liệu cho một câu hỏi (không chứa đáp án)
type Question = {
  text: string;
  options: [string, string, string, string];
};

// Định nghĩa kiểu dữ liệu cho một bài thi
type Exam = {
  id: string;
  title: string;
  duration: number; // phút
  questions: Question[];
};

const ExamTakePage = () => {
    const { courseId, examId } = useParams();
    const navigate = useNavigate();

    const [exam, setExam] = useState<Exam | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Tải dữ liệu đề thi khi trang được mở
    useEffect(() => {
        const fetchExam = async () => {
            if (!courseId || !examId) return;
            setLoading(true);
            try {
                const getExamFunc = httpsCallable(functions, 'getExamForStudent');
                const result = await getExamFunc({ courseId, examId });
                const examData = result.data as Exam;
                setExam(examData);
                setTimeLeft(examData.duration * 60); // Chuyển đổi phút sang giây
            } catch (err: any) {
                console.error("Lỗi khi tải đề thi:", err);
                setError(err.message);
            } finally {
                setLoading(false); 
            }
        };
        fetchExam();
    }, [courseId, examId]); 
    
    // Xử lý đồng hồ đếm ngược
    useEffect(() => {
        if (timeLeft <= 0 && exam) {
            handleSubmit(true); // Tự động nộp bài khi hết giờ
            return;
        }
        if (!exam) return;
        
        const timerId = setInterval(() => {
            setTimeLeft(prevTime => prevTime - 1);
        }, 1000);

        return () => clearInterval(timerId);
    }, [timeLeft, exam]);
 
    // Xử lý khi học sinh chọn đáp án 
    const handleAnswerChange = (questionIndex: number, optionIndex: number) => {
        setAnswers(prev => ({ ...prev, [questionIndex]: optionIndex }));
    };

    // Xử lý nộp bài thi
    const handleSubmit = async (isAutoSubmit = false) => {
        if (!isAutoSubmit) {
            if (!window.confirm("Bạn có chắc muốn nộp bài?")) return;
        }
        
        // Ngăn chặn việc nộp bài nhiều lần
        setIsSubmitting(true);
        try {
            const submitFunc = httpsCallable(functions, 'submitExam'); //
            // Chuyển đổi answers sang định dạng backend cần
            const answersPayload: Record<string, number> = {}; 
            for (const key in answers) {  //key là dạng string
                answersPayload[key] = answers[key]; // chuyển đổi key từ string sang number
            }

            const result = await submitFunc({ courseId, examId, answers: answersPayload });
            
            // Chuyển đến trang kết quả và mang theo dữ liệu
            navigate(`/student/results/${examId}`, { 
                state: { 
                    results: result.data, 
                    examTitle: exam?.title,
                    courseId: courseId,
                } 
            });
        } catch (err: any) {
            alert("Lỗi khi nộp bài: " + err.message);
            setIsSubmitting(false);
        }
    };

    // Định dạng thời gian hiển thị 
    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };
    
    if (loading) {
        return <div className="flex justify-center items-center p-10"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (error || !exam) {
        return (
            <div className="text-center py-12">
                <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-gray-700 mb-2">Không thể tải bài thi</h2>
                <p className="text-gray-500 mb-4">{error || "Bài thi này không tồn tại hoặc đã có lỗi xảy ra."}</p>
            </div>
        );
    }
    
    const currentQuestion = exam.questions[currentQuestionIndex];

    return (
        <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 bg-white p-6 rounded-lg shadow-md">
                <h1 className="text-2xl font-bold mb-2">{exam.title}</h1>
                <hr className="mb-6"/>

                {currentQuestion && (
                    <div>
                        <h3 className="text-lg font-semibold mb-4">
                            Câu {currentQuestionIndex + 1}: {currentQuestion.text}
                        </h3>
                        <div className="space-y-3">
                            {currentQuestion.options.map((option, index) => (
                                <label key={index} className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${answers[currentQuestionIndex] === index ? 'bg-blue-100 border-blue-500' : 'hover:bg-gray-50'}`}>
                                    <input
                                        type="radio"
                                        name={`q-${currentQuestionIndex}`}
                                        value={index}
                                        checked={answers[currentQuestionIndex] === index}
                                        onChange={() => handleAnswerChange(currentQuestionIndex, index)}
                                        className="h-5 w-5 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="ml-4">{option}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                )}

                <div className="flex justify-between mt-8">
                    <button 
                        onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                        disabled={currentQuestionIndex === 0}
                        className="px-6 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50">
                        Câu trước
                    </button>
                    <button 
                        onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                        disabled={currentQuestionIndex === exam.questions.length - 1}
                        className="px-6 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50">
                        Câu tiếp theo
                    </button>
                </div>
            </div>

            <div className="w-full lg:w-72">
                <div className="bg-white p-4 rounded-lg shadow-md sticky top-6">
                    <div className="text-center border-b pb-4">
                        <div className="text-lg font-bold">Thời gian còn lại</div>
                        <div className={`text-4xl font-bold mt-2 ${timeLeft < 60 ? 'text-red-500' : 'text-gray-800'}`}>
                            {formatTime(timeLeft)}
                        </div>
                    </div>
                    <div className="mt-4">
                        <h4 className="font-bold mb-2">Danh sách câu hỏi</h4>
                        <div className="grid grid-cols-5 gap-2">
                            {exam.questions.map((_, index) => (
                                <button
                                    key={index}
                                    onClick={() => setCurrentQuestionIndex(index)}
                                    className={`h-10 w-10 rounded-md flex items-center justify-center font-semibold border
                                        ${index === currentQuestionIndex ? 'bg-blue-600 text-white border-blue-600' : ''}
                                        ${answers[index] !== undefined ? 'bg-green-200 border-green-300' : 'bg-white'}
                                    `}
                                >
                                    {index + 1}
                                </button>
                            ))}
                        </div>
                    </div>
                    <button 
                        onClick={() => handleSubmit(false)}
                        disabled={isSubmitting}
                        className="w-full mt-6 bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 disabled:opacity-60"
                    >
                        {isSubmitting ? <Loader2 className="animate-spin h-5 w-5 mx-auto" /> : 'Nộp bài'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ExamTakePage;