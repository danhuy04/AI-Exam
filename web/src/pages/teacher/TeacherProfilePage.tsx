// trang thông tin cá nhân của giáo viên

import { useAuth } from '../../providers/AuthProvider'; 
import { Loader2 } from 'lucide-react';

const TeacherProfilePage = () => {
    // Lấy thông tin user và trạng thái loading từ AuthProvider
    const { user, loading } = useAuth();

    const handleUpdateProfile = () => {
        alert('Tính năng cập nhật thông tin sẽ được phát triển sau!');
    };

    if (loading) {
        return <div className="flex justify-center p-10"><Loader2 className="animate-spin h-8 w-8" /></div>;
    }

    if (!user) {
        return <div className="text-center p-10">Không tìm thấy thông tin người dùng.</div>;
    }

    return (
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 border-b pb-4 mb-6">Hồ sơ giáo viên</h1>
            <div className="space-y-4 text-gray-700">
                <div className="flex justify-between py-2 border-b">
                    <span className="font-semibold">Họ tên:</span>
                    {/* Sử dụng displayName, nếu không có thì dùng email */}
                    <span>{user.displayName || '(chưa cập nhật)'}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                    <span className="font-semibold">Email:</span>
                    <span>{user.email}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                    <span className="font-semibold">Vai trò:</span>
                    <span className="font-mono bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md text-sm capitalize">{user.role}</span>
                </div>
                
                <div className="flex justify-between py-2 border-b">
                    <span className="font-semibold">Khoa:</span>
                    <span>{(user as any).department || '(chưa cập nhật)'}</span>
                </div>
                <div className="flex justify-between py-2">
                    <span className="font-semibold">Ngày tham gia:</span>
                    <span>{(user as any).joinDate || '(chưa cập nhật)'}</span>
                </div>
            </div>
            <div className="mt-8 pt-6 border-t">
                <button 
                    onClick={handleUpdateProfile}
                    className="w-full bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    Cập nhật thông tin
                </button>
            </div>
        </div>
    );
};

export default TeacherProfilePage;