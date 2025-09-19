// web/src/pages/teacher/Exams/CreateExamPage.tsx

import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../../lib/firebase';
import { Wand2, BrainCircuit, FileText, Bot, CheckCircle } from 'lucide-react';

// Các bước AI đang thực hiện (để tạo hiệu ứng)
const generatingSteps = [
  { text: 'Đang gửi yêu cầu đến Gemini AI...', icon: <Bot className="h-6 w-6" /> },
  { text: 'AI đang phân tích chủ đề...', icon: <BrainCircuit className="h-6 w-6" /> },
  { text: 'Soạn thảo câu hỏi và đáp án...', icon: <FileText className="h-6 w-6" /> },
  { text: 'Hoàn tất! Chuẩn bị xem lại...', icon: <CheckCircle className="h-6 w-6 text-green-500" /> },
];

const CreateExamPage = () => {
  const navigate = useNavigate();
  const { courseId } = useParams();
  
  // Thêm state cho tiêu đề
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [numQuestions, setNumQuestions] = useState(10);
  const [duration, setDuration] = useState(15);
  const [examType, setExamType] = useState<'practice' | 'test'>('practice');
  
  const [status, setStatus] = useState<'idle' | 'generating' | 'error'>('idle');
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState('');

  const handleGenerateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('generating');
    setCurrentStep(0);
    setError('');

    // Giả lập các bước hiển thị để tạo hiệu ứng
    const stepInterval = setInterval(() => {
        setCurrentStep(prev => (prev < generatingSteps.length - 2 ? prev + 1 : prev));
    }, 1500);

    try {
        const generateExamFunc = httpsCallable(functions, 'generateExam');
        const result = await generateExamFunc({ topic, numQuestions, type: examType });
        
        clearInterval(stepInterval);
        setCurrentStep(generatingSteps.length - 1); // Chuyển sang bước cuối cùng "Hoàn tất"

        const examDetails = { title, topic, numQuestions, duration, type: examType };
        
        // Chờ 1.5 giây sau khi báo "Hoàn tất" rồi mới chuyển trang
        setTimeout(() => {
            navigate(`/teacher/courses/${courseId}/exams/editor`, { 
                state: { 
                    initialQuestions: (result.data as any).questions,
                    examDetails,
                } 
            });
        }, 1500);

    } catch (err: any) {
        clearInterval(stepInterval);
        console.error("Lỗi khi gọi generateExam:", err);
        setError('Đã có lỗi từ AI: ' + err.message);
        setStatus('error');
    }
  };

  if (status === 'generating') {
    return (
      <div className="flex flex-col items-center justify-center text-center p-12 bg-white rounded-lg shadow-xl max-w-2xl mx-auto">
        <div className="relative w-24 h-24">
          <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping"></div>
          <div className="relative w-full h-full bg-blue-600 rounded-full flex items-center justify-center text-white">
            {generatingSteps[currentStep].icon}
          </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mt-8">Đang khởi tạo...</h2>
        <p className="text-gray-600 mt-2 text-lg transition-opacity duration-500">
          {generatingSteps[currentStep].text}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-lg">
      <div className="text-center mb-8">
        <Wand2 className="mx-auto h-12 w-12 text-blue-600" />
        <h1 className="text-3xl font-bold text-gray-800 mt-4">Tạo đề thi bằng AI</h1>
        <p className="text-gray-500 mt-2">Mô tả yêu cầu của bạn, Gemini AI sẽ tạo ra một bộ đề hoàn chỉnh.</p>
      </div>
      
      {status === 'error' && (
        <div className="my-4 text-sm bg-red-50 text-red-700 border border-red-100 rounded-lg p-3">{error}</div>
      )}
      
      <form onSubmit={handleGenerateExam}>
        <div className="space-y-6">
          {/* Thêm trường Tiêu đề */}
          <div>
            <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">Tiêu đề đề thi</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Kiểm tra giữa kỳ, Đề ôn tập chương 1..."
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label htmlFor="topic" className="block text-sm font-semibold text-gray-700 mb-2">Chủ đề hoặc nội dung chính (cho AI)</label>
            <textarea
              id="topic"
              rows={4}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Ví dụ: Lịch sử Việt Nam giai đoạn 1945-1975, các khái niệm cơ bản trong React..."
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             {/* ... Số lượng câu hỏi ... */}
             <div>
              <label htmlFor="numQuestions" className="block text-sm font-semibold text-gray-700 mb-2">Số lượng câu hỏi</label>
              <input
                type="number"
                id="numQuestions"
                value={numQuestions}
                onChange={(e) => setNumQuestions(Number(e.target.value))}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                min="1" max="50"
              />
            </div>
            {/* Thời gian làm bài */}
            <div>
              <label htmlFor="duration" className="block text-sm font-semibold text-gray-700 mb-2">Thời gian làm bài (phút)</label>
              <input
                type="number"
                id="duration"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                min="1"
              />
            </div>
          </div>
          
          {/* Loại đề thi */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Loại đề thi</label>
            <div className="flex gap-4">
              <label className="flex items-center p-3 border rounded-lg flex-1 cursor-pointer hover:bg-gray-50">
                <input type="radio" name="examType" value="practice" checked={examType === 'practice'} onChange={e => setExamType(e.target.value as 'practice' | 'test')} className="h-4 w-4 text-blue-600 focus:ring-blue-500"/>
                <span className="ml-3 text-gray-700">Đề ôn tập</span>
              </label>
              <label className="flex items-center p-3 border rounded-lg flex-1 cursor-pointer hover:bg-gray-50">
                <input type="radio" name="examType" value="test" checked={examType === 'test'} onChange={e => setExamType(e.target.value as 'practice' | 'test')} className="h-4 w-4 text-blue-600 focus:ring-blue-500"/>
                <span className="ml-3 text-gray-700">Bài kiểm tra</span>
              </label>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <button type="submit" className="w-full flex items-center justify-center gap-3 bg-blue-600 text-white font-bold py-4 px-6 rounded-lg hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1">
            <Wand2 />
            Tạo đề ngay
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateExamPage;