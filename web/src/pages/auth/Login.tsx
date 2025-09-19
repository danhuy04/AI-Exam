// src/pages/auth/Login.tsx

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { User } from "firebase/auth";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import AuthTabs from "../../components/auth/AuthTabs";
import { useAuth } from "../../providers/AuthProvider";

type UserProfile = {
  role: "admin" | "teacher" | "student";
};

export default function Login() {
  const nav = useNavigate();
  const { fbUser: currentUser, loading: authLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

   // Điều hướng dựa trên vai trò người dùng sau khi đăng nhập
  const handleRoleBasedNavigation = async (user: User) => {
    try {
      const snap = await getDoc(doc(db, "users", user.uid));
      const profile = snap.exists() ? (snap.data() as UserProfile) : null;
      const role = profile?.role || "student"; // Mặc định là student nếu không có role
      // Ghi log vai trò người dùng
      console.log(`User ${user.email} logged in with role: ${role}`);

      switch (role) {
        case "admin":
          nav("/admin", { replace: true });
          break;
        case "teacher":
          nav("/teacher", { replace: true });
          break;
        default:
          nav("/student", { replace: true });
          break;
      }
    } catch (error) {
      
      console.error("Failed to fetch user role, defaulting to student.", error);
      nav("/student", { replace: true });
    }
  };
    // Khi trạng thái xác thực thay đổi, nếu đã đăng nhập thì điều hướng đến trang phù hợp
  useEffect(() => {
    if (!authLoading && currentUser) {
      handleRoleBasedNavigation(currentUser);
    }
  }, [authLoading, currentUser]); 
 
  const mapFirebaseError = (code?: string): string => {

    switch (code) {
      case "auth/invalid-email": return "Email không hợp lệ";
      case "auth/user-disabled": return "Tài khoản đã bị vô hiệu hoá";
      case "auth/user-not-found":
      case "auth/wrong-password":
      case "auth/invalid-credential": return "Email hoặc mật khẩu không đúng";
      case "auth/network-request-failed": return "Lỗi mạng. Vui lòng kiểm tra kết nối";
      case "auth/too-many-requests": return "Bạn thử quá nhiều lần. Vui lòng thử lại sau";
      case "auth/operation-not-allowed": return "Phương thức đăng nhập chưa được bật";
      case "auth/invalid-api-key":
      case "auth/configuration-not-found": return "Cấu hình Firebase không hợp lệ. Kiểm tra biến môi trường";
      default: return "Đăng nhập thất bại";
    }
  };
 // Xử lý khi người dùng nhấn nút đăng nhập
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, pw); // Đăng nhập với Firebase Auth
    
    } catch (e: any) {
      const friendly = mapFirebaseError(e?.code);
      setErr(friendly + (import.meta.env.DEV && e?.code ? ` (${e.code})` : ""));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen auth-gradient flex items-center justify-center px-4">
      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-6">
        <div className="hidden md:flex flex-col justify-center rounded-2xl bg-white/70 backdrop-blur p-8 border border-green-100 shadow-sm">
          <div className="text-3xl font-bold text-green-800">Chào mừng trở lại 👋</div>
          <p className="mt-3 text-green-700">Đăng nhập để tiếp tục khóa học và quản lý bài kiểm tra.</p>
          <div className="mt-8 h-40 rounded-xl bg-gradient-to-br from-green-200 via-emerald-200 to-teal-200" />
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-lg border border-green-100">
          <h1 className="text-2xl md:text-3xl font-extrabold text-center text-green-900">Đăng nhập</h1>
          <AuthTabs />

          {err && <div className="mt-4 text-sm bg-red-50 text-red-700 border border-red-100 rounded-lg p-3">{err}</div>}

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-sm text-gray-600">Email</label>
              <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)}
                     className="mt-1 w-full rounded-xl border-gray-200 focus:border-green-400 focus:ring-green-400"
                     placeholder="you@example.com" required />
            </div>

            <div>
              <label className="text-sm text-gray-600">Mật khẩu</label>
              <div className="relative mt-1">
                <input type={show ? "text" : "password"} value={pw} onChange={(e)=>setPw(e.target.value)}
                       className="mt-1 w-full rounded-xl border-gray-200 pr-12 focus:border-green-400 focus:ring-green-400"
                       placeholder="••••••••" required />
                <button type="button" onClick={()=>setShow(v=>!v)}
                        className="absolute inset-y-0 right-3 text-gray-400 hover:text-green-600" aria-label="toggle password">
                  {show ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button disabled={loading}
                    className="w-full mt-2 rounded-xl bg-green-600 text-white py-3 font-medium hover:bg-green-700 disabled:opacity-60">
              {loading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Chưa có tài khoản?{" "}
            <Link to="/register" className="text-green-700 font-semibold hover:underline">Đăng ký ngay</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
