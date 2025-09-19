// web/src/pages/admin/UserManagementPage.tsx
import { useEffect, useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../lib/firebase';
import { Loader2, Trash2 } from 'lucide-react';

type User = {
    uid: string;
    email: string;
    role: 'admin' | 'teacher' | 'student';
    creationTime: string;
    disabled: boolean;
};

const UserManagementPage = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const getAllUsersFunc = httpsCallable(functions, 'getAllUsers');
            const result = await getAllUsersFunc();
            setUsers(result.data as User[]);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleRoleChange = async (uid: string, newRole: User['role']) => {
        if (!window.confirm(`Bạn có chắc muốn đổi vai trò của người dùng này thành "${newRole}"?`)) return;
        
        try {
            const updateUserRoleFunc = httpsCallable(functions, 'updateUserRole');
            await updateUserRoleFunc({ uid, newRole });
            alert('Cập nhật vai trò thành công!');
            fetchUsers(); // Tải lại danh sách
        } catch (err: any) {
            alert('Lỗi: ' + err.message);
        }
    };

    const handleDelete = async (uid: string, email: string) => {
        if (!window.confirm(`XÁC NHẬN XÓA!\nBạn có chắc muốn xóa vĩnh viễn người dùng "${email}"? Hành động này không thể hoàn tác.`)) return;

        try {
            const deleteUserFunc = httpsCallable(functions, 'deleteUser');
            await deleteUserFunc({ uid });
            alert('Xóa người dùng thành công!');
            fetchUsers(); // Tải lại danh sách
        } catch (err: any) {
            alert('Lỗi: ' + err.message);
        }
    };

    if (loading) return <div className="flex justify-center items-center"><Loader2 className="animate-spin h-8 w-8" /></div>;
    if (error) return <div className="text-red-600 bg-red-100 p-4 rounded-md">Lỗi: {error}</div>;

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-4">Quản lý người dùng</h1>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vai trò</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày tạo</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {users
                            .filter(user => user.role !== 'admin') // Ẩn tài khoản admin
                            .map((user) => (
                            <tr key={user.uid}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <select 
                                        value={user.role} 
                                        onChange={(e) => handleRoleChange(user.uid, e.target.value as User['role'])}
                                        className="rounded-md border-gray-300"
                                    >
                                        <option value="student">student</option>
                                        <option value="teacher">teacher</option>
                                    </select>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {new Date(user.creationTime).toLocaleDateString('vi-VN')}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <button onClick={() => handleDelete(user.uid, user.email || '')} className="text-red-600 hover:text-red-900">
                                        <Trash2 className="h-5 w-5" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserManagementPage;