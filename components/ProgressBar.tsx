import React from 'react';

interface ProgressBarProps {
  current: number;
  total: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ current, total }) => {
  const percentage = Math.min((current / total) * 100, 100);
  const remaining = total - current;

  return (
    <div className="w-full mb-8">
      <div className="flex justify-between items-end mb-2 text-sm">
        <span className="font-medium text-slate-600">Đã đăng ký: <span className="text-indigo-700 font-bold text-base">{current}</span></span>
        <span className="font-medium text-slate-600">Còn lại: <span className="text-red-500 font-bold text-base">{remaining}</span> suất</span>
      </div>
      
      <div className="w-full bg-slate-100 rounded-full h-3.5 p-0.5 shadow-inner border border-slate-200">
        <div 
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 relative transition-all duration-1000 ease-out"
          style={{ width: `${percentage}%` }}
        >
            <div className="absolute inset-0 bg-white/30 animate-[shimmer_2s_infinite]" style={{ backgroundSize: '200% 100%' }}></div>
        </div>
      </div>
      
      {remaining <= 2 && (
        <p className="text-xs text-red-500 font-medium mt-2 flex items-center justify-center gap-1 animate-pulse">
           🔥 Chỉ còn {remaining} suất cuối cùng!
        </p>
      )}
    </div>
  );
};