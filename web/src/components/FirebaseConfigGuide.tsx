import React from 'react';
import { Settings, Copy, Check } from 'lucide-react';

const FirebaseConfigGuide = () => {
  const [copied, setCopied] = React.useState(false);

  const configTemplate = `# Firebase Configuration

VITE_FB_API_KEY=your-api-key-here
VITE_FB_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FB_PROJECT_ID=your-project-id
VITE_FB_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FB_MESSAGING_SENDER_ID=123456789
VITE_FB_APP_ID=1:123456789:web:abcdef123456`;

  const handleCopy = () => {
    navigator.clipboard.writeText(configTemplate);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="flex items-center gap-3 mb-6">
        <Settings className="h-8 w-8 text-orange-500" />
        <h1 className="text-2xl font-bold text-gray-800">Cấu hình Firebase</h1>
      </div>
      
      <div className="space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-blue-800 mb-2">Hướng dẫn cấu hình:</h2>
          <ol className="list-decimal list-inside space-y-2 text-blue-700">
            <li>Tạo file <code className="bg-blue-100 px-2 py-1 rounded">.env.local</code> trong thư mục <code className="bg-blue-100 px-2 py-1 rounded">web/</code></li>
            <li>Copy nội dung bên dưới vào file đó</li>
            <li>Thay thế các giá trị bằng cấu hình Firebase thực tế của bạn</li>
            <li>Lấy cấu hình từ Firebase Console → Project Settings → General → Your apps</li>
            <li>Khởi động lại ứng dụng</li>
          </ol>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-semibold text-gray-700">Nội dung file .env.local:</label>
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-green-600" />
                  Đã copy!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy
                </>
              )}
            </button>
          </div>
          <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
            {configTemplate}
          </pre>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold text-yellow-800 mb-2">Lưu ý quan trọng:</h3>
          <ul className="list-disc list-inside space-y-1 text-yellow-700">
            <li>File <code className="bg-yellow-100 px-1 py-0.5 rounded">.env.local</code> không được commit lên git</li>
            <li>Đảm bảo Firebase Functions emulator đang chạy: <code className="bg-yellow-100 px-1 py-0.5 rounded">cd functions && npm run serve</code></li>
            <li>Nếu sử dụng Firebase thật, hãy deploy functions: <code className="bg-yellow-100 px-1 py-0.5 rounded">firebase deploy --only functions</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FirebaseConfigGuide;
