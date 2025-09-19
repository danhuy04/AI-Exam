// web/src/pages/teacher/Exams/ExamEditorPage.tsx 

import { useState, useEffect } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../../lib/firebase';
import { Save, UploadCloud, Trash2, PlusCircle, AlertCircle, Loader2 } from 'lucide-react';

// Cấu trúc câu hỏi
type Question = {
  text: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
};

// Cấu trúc một bài thi
type Exam = {
    id: string;
    title: string;
    description?: string;
    type: 'practice' | 'test';
    duration: number;
    topic: string;
    numQuestions: number;
    isPublished: boolean;
    questions: Question[];
};

const ExamEditorPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { courseId, examId } = useParams();
  
  const [exam, setExam] = useState<Partial<Exam> | null>(location.state?.examDetails ? { ...location.state.examDetails, questions: location.state.initialQuestions } : null);
  const [loading, setLoading] = useState(!location.state); // Chỉ loading nếu cần tải dữ liệu
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Chạy khi người dùng bấm nút "Chỉnh sửa"
    const fetchExistingExam = async () => {
      if (examId && !location.state) {
        setLoading(true);
        try {
          const getExamDetailsFunc = httpsCallable(functions, 'getExamDetails');
          const result = await getExamDetailsFunc({ courseId, examId });
          setExam(result.data as Exam);
        } catch (error) {
          console.error("Failed to fetch exam details:", error);
          alert("Không thể tải dữ liệu đề thi này.");
        } finally {
          setLoading(false);
        }
      }
    };
    fetchExistingExam();
  }, [examId, courseId, location.state]);

  const updateField = (field: keyof Exam, value: any) => {
    setExam(prev => prev ? { ...prev, [field]: value } : null);
  };

  const updateQuestionField = (qIndex: number, field: keyof Question, value: any) => {
    setExam(prev => {
        if (!prev || !prev.questions) return prev;
        const newQuestions = [...prev.questions];
        (newQuestions[qIndex] as any)[field] = value;
        return { ...prev, questions: newQuestions };
    });
  };
  
  const updateOption = (qIndex: number, oIndex: number, value: string) => {
     setExam(prev => {
        if (!prev || !prev.questions) return prev;
        const newQuestions = [...prev.questions];
        newQuestions[qIndex].options[oIndex] = value;
        return { ...prev, questions: newQuestions };
    });
  }

  const handleDeleteQuestion = (qIndex: number) => {
    if (!window.confirm("Bạn có chắc muốn xóa câu hỏi này?")) return;
    setExam(prev => ({ ...prev, questions: prev?.questions?.filter((_, i) => i !== qIndex) }));
  };
  
  const handleAddQuestion = () => {
     const newQuestion: Question = {
        text: 'Câu hỏi mới...',
        options: ['Lựa chọn A', 'Lựa chọn B', 'Lựa chọn C', 'Lựa chọn D'],
        correctIndex: 0,
    };
    setExam(prev => ({ ...prev, questions: [...(prev?.questions || []), newQuestion] }));
  }

  const handleSave = async (publish = false) => {
    setIsSaving(true);
    try {
        const examPayload = { ...exam, isPublished: publish };
        const saveExamFunc = httpsCallable(functions, 'saveExam');
        await saveExamFunc({ courseId, examData: examPayload });

        alert(`Đã ${publish ? 'đăng' : 'lưu'} bài thi thành công!`);
        navigate(`/teacher/courses/${courseId}`);
    } catch(error: any) {
        alert("Lỗi khi lưu bài thi: " + error.message);
    } finally {
        setIsSaving(false);
    }
  };
  
  if (loading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin h-8 w-8" /></div>;
  if (!exam) return <div>Không tìm thấy dữ liệu đề thi.</div>;

  return (
    <div className="max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h1 className="text-3xl font-bold">{examId ? 'Chỉnh sửa' : 'Tạo mới'} Đề thi</h1>
        <div className="mt-4">
            <label className="block text-sm font-semibold">Tiêu đề</label>
            <input 
                type="text" 
                value={exam.title || ''}
                onChange={(e) => updateField('title', e.target.value)}
                className="w-full mt-1 p-2 border rounded-md"
            />
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-6">
        {(exam.questions || []).map((q, qIndex) => (
            <div key={qIndex} className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-semibold">Câu {qIndex + 1}</h3>
                <button onClick={() => handleDeleteQuestion(qIndex)} title="Xóa câu hỏi"><Trash2 className="w-5 h-5 text-red-500" /></button>
              </div>
              <textarea
                value={q.text}
                onChange={(e) => updateQuestionField(qIndex, 'text', e.target.value)}
                className="w-full p-2 border rounded-md mb-4" rows={3}
              />
              <div className="space-y-2">
                {q.options.map((opt, oIndex) => (
                  <div key={oIndex} className="flex items-center gap-3">
                    <input
                      type="radio"
                      name={`correct-${qIndex}`}
                      checked={q.correctIndex === oIndex}
                      onChange={() => updateQuestionField(qIndex, 'correctIndex', oIndex)}
                    />
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                      className="flex-1 p-2 border rounded-md"
                    />
                  </div>
                ))}
              </div>
            </div>
        ))}
      </div>
      
      {/* Actions */}
      <div className="mt-8 flex justify-between items-center">
        <button onClick={handleAddQuestion} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg">
            <PlusCircle className="w-5 h-5" /> Thêm câu hỏi
        </button>
        <div className="flex gap-4">
            <button onClick={() => handleSave(false)} disabled={isSaving} className="flex items-center gap-2 bg-gray-500 text-white px-6 py-2 rounded-lg">
                <Save className="w-5 h-5" /> Lưu nháp
            </button>
            <button onClick={() => handleSave(true)} disabled={isSaving} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg">
                {isSaving ? <Loader2 className="animate-spin" /> : <UploadCloud className="w-5 h-5" />}
                {exam.isPublished ? "Cập nhật" : "Đăng bài thi"}
            </button>
        </div>
      </div>
    </div>
  );
};

export default ExamEditorPage;