import React, { useState, useEffect } from 'react';
import { UserCheck } from 'lucide-react';

export const RecentPopup: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [hasShown, setHasShown] = useState(false);

  useEffect(() => {
    // Chỉ hiện thị 1 lần duy nhất sau 6 giây để tạo cảm giác thực tế
    // Vì chỉ còn 1 suất, nếu hiện liên tục sẽ rất vô lý.
    const startTimer = setTimeout(() => {
        if (!hasShown) {
            setVisible(true);
            setHasShown(true);
            
            // Tắt sau 4 giây
            setTimeout(() => setVisible(false), 4000);
        }
    }, 6000);

    return () => {
        clearTimeout(startTimer);
    };
  }, [hasShown]);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-4 md:right-auto md:w-auto z-50 animate-[slideInUp_0.4s_ease-out] md:animate-[slideIn_0.5s_ease-out]">
      <div className="bg-white/95 backdrop-blur-sm shadow-xl shadow-indigo-900/10 rounded-xl p-3 border border-indigo-50 flex items-center gap-3 max-w-sm mx-auto md:mx-0">
        <div className="bg-gradient-to-br from-green-400 to-green-600 p-2 rounded-full shadow-sm shrink-0">
            <UserCheck className="w-4 h-4 text-white" />
        </div>
        <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Thông báo mới</p>
            <p className="text-sm font-bold text-slate-800 leading-tight">1 bạn vừa đăng ký thành công</p>
        </div>
      </div>
    </div>
  );
};