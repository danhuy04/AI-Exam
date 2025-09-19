// trang thông tin cá nhân của sinh viên

// web/src/pages/student/StudentProfilePage.tsx

import { useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../lib/firebase';
import { useAuth } from '../../providers/AuthProvider';
import { Loader2 } from 'lucide-react';

const StudentProfilePage = () => {
    const { user, loading: authLoading } = useAuth();
    const [isRequesting, setIsRequesting] = useState(false);

    const handleRequestTeacherRole = async () => {
        if (!window.confirm("Bạn có chắc muốn gửi yêu cầu trở thành giáo viên?")) return;
        
        setIsRequesting(true);
        try {
            const requestFunc = httpsCallable(functions, 'requestTeacherRole');
            const result = await requestFunc();
            alert((result.data as any).message || 'Đã gửi yêu cầu thành công!');
            // Optional: Cập nhật state để disable nút sau khi gửi
        } catch (err: any) {
            console.error("Lỗi khi gửi yêu cầu:", err);
            alert('Lỗi: ' + err.message);
        } finally {
            setIsRequesting(false);
        }
    };

    if (authLoading) {
        return <div className="flex justify-center p-10"><Loader2 className="animate-spin h-8 w-8" /></div>;
    }

    return (
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 border-b pb-4 mb-6">Thông tin sinh viên</h1>
            <div className="space-y-4 text-gray-700">
                <div className="flex justify-between py-2 border-b">
                    <span className="font-semibold">Họ tên:</span>
                    <span>{user?.displayName || '(chưa cập nhật)'}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                    <span className="font-semibold">Email:</span>
                    <span>{user?.email}</span>
                </div>
                 <div className="flex justify-between py-2 border-b">
                    <span className="font-semibold">Vai trò:</span>
                    <span className="font-mono bg-green-100 text-green-800 px-2 py-0.5 rounded-md text-sm capitalize">{user?.role}</span>
                </div>
            </div>

            {/* Chỉ hiển thị nút khi người dùng là sinh viên */}
            {user?.role === 'student' && (
                <div className="mt-8 pt-6 border-t text-center">
                    <button
                        onClick={handleRequestTeacherRole}
                        disabled={isRequesting}
                        className="bg-blue-600 text-white font-bold py-3 px-8 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors flex items-center justify-center w-full"
                    >
                        {isRequesting ? (
                            <Loader2 className="animate-spin" />
                        ) : (
                            'Xin trở thành giáo viên'
                        )}
                    </button>
                    <p className="text-sm text-gray-500 mt-2">
                        Sau khi được duyệt, bạn sẽ có quyền truy cập vào các tính năng của giáo viên ở lần đăng nhập tiếp theo.
                    </p>
                </div>
            )}
        </div>
    );
};

export default StudentProfilePage;