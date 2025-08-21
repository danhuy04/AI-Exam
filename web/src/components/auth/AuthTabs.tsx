// src/components/auth/AuthTabs.tsx
import { Link, useLocation } from "react-router-dom";
export default function AuthTabs() {
  const { pathname } = useLocation();
  const isLogin = pathname === "/login";
  return (
    <div className="mb-6 grid grid-cols-2 rounded-xl overflow-hidden border border-green-100">
      <Link to="/login"
        className={`py-2 text-center ${isLogin ? "bg-green-600 text-white" : "bg-white text-green-700 hover:bg-green-50"}`}>
        Đăng nhập
      </Link>
      <Link to="/register"
        className={`py-2 text-center ${!isLogin ? "bg-green-600 text-white" : "bg-white text-green-700 hover:bg-green-50"}`}>
        Đăng ký
      </Link>
    </div>
  );
}
