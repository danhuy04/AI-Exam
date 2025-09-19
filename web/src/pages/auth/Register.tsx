import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth, db } from "../../lib/firebase";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import AuthTabs from "../../components/auth/AuthTabs";

export default function Register() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [name, setName] = useState("");
  const [asTeacher, setAsTeacher] = useState(false);
  const [show, setShow] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const mapFirebaseError = (code?: string): string => {
    switch (code) {
      case "auth/invalid-email":
        return "Email không hợp lệ";
      case "auth/email-already-in-use":
        return "Email đã được sử dụng bởi tài khoản khác";
      case "auth/weak-password":
        return "Mật khẩu quá yếu (cần ít nhất 6 ký tự)";
      case "auth/operation-not-allowed":
        return "Phương thức đăng ký chưa được bật";
      case "auth/network-request-failed":
        return "Lỗi mạng. Vui lòng kiểm tra kết nối";
      case "auth/invalid-api-key":
      case "auth/configuration-not-found":
        return "Cấu hình Firebase không hợp lệ";
      default:
        return "Đăng ký thất bại. Vui lòng thử lại";
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    
    try {
      const emailNorm = email.trim().toLowerCase();
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNorm);
      if (!isEmail) {
        throw new Error('Email không hợp lệ');
      }

      if (pw.length < 6) {
        throw new Error('Mật khẩu phải có ít nhất 6 ký tự');
      }

      console.log('Đang tạo tài khoản với email:', emailNorm);

      // Tạo tài khoản trong Firebase Auth
      const cred = await createUserWithEmailAndPassword(auth, emailNorm, pw);
      console.log('Đã tạo tài khoản Auth thành công:', cred.user.uid);

      // Cập nhật profile nếu có tên
      if (name) {
        await updateProfile(cred.user, { displayName: name });
        console.log('Đã cập nhật profile');
      }

      // Tạo hồ sơ user trong Firestore
      const userData = {
        email: emailNorm,
        displayName: name || null,
        role: "student", // Tất cả đều bắt đầu là student
        wantTeacher: asTeacher, // Đánh dấu muốn làm giáo viên
        createdAt: serverTimestamp(),
        approved: true, // Tất cả đều được duyệt để có thể đăng nhập
      };

      await setDoc(doc(db, "users", cred.user.uid), userData);
      console.log('Đã lưu thông tin user vào Firestore');

      // Hiển thị thông báo thành công
      if (asTeacher) {
        alert(`Đăng ký thành công! Tài khoản giáo viên của bạn đang chờ duyệt. Chào mừng ${name || emailNorm}!`);
        nav("/student"); // Giáo viên chờ duyệt sẽ vào trang student trước
      } else {
        alert(`Đăng ký thành công! Chào mừng ${name || emailNorm}!`);
        nav("/student");
      }

    } catch (e: any) {
      console.error("Lỗi đăng ký:", e);
      
      let errorMessage = "Đăng ký thất bại";
      
      if (e.code) {
        errorMessage = mapFirebaseError(e.code);
      } else if (e.message) {
        errorMessage = e.message;
      }
      
      setErr(errorMessage + (import.meta.env.DEV && e?.code ? ` (${e.code})` : ""));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen auth-gradient flex items-center justify-center px-4">
      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-6">
        {/* Illustration */}
        <div className="hidden md:flex flex-col justify-center rounded-2xl bg-white/70 backdrop-blur p-8 border border-green-100 shadow-sm">
          <div className="text-3xl font-bold text-green-800">Tạo tài khoản ✨</div>
          <p className="mt-3 text-green-700">
            Một tài khoản cho tất cả: theo dõi tiến độ học, tham gia bài kiểm tra, và nhiều hơn nữa.
          </p>
          <div className="mt-8">
            <div className="h-40 rounded-xl bg-gradient-to-br from-emerald-200 via-green-200 to-teal-200" />
          </div>
        </div>

        {/* Form */}
        <div className="rounded-2xl bg-white p-8 shadow-lg border border-green-100">
          <h1 className="text-2xl md:text-3xl font-extrabold text-center text-green-900">
            Đăng ký tài khoản
          </h1>
          <AuthTabs />

          {err && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{err}</p>
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Họ và tên (tuỳ chọn)
              </label>
              <input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Nguyễn Văn A"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {show ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
              <p className="mt-1 text-xs text-gray-500">Mật khẩu phải có ít nhất 6 ký tự</p>
            </div>

            <div className="flex items-center">
              <input
                id="asTeacher"
                type="checkbox"
                checked={asTeacher}
                onChange={(e) => setAsTeacher(e.target.checked)}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <label htmlFor="asTeacher" className="ml-2 block text-sm text-gray-700">
                Tôi muốn đăng ký làm giáo viên
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Đang đăng ký..." : "Đăng ký"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/login" className="text-green-600 hover:text-green-700 text-sm">
              Đã có tài khoản? Đăng nhập ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
