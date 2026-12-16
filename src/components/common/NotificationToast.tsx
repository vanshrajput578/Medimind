import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export const NotificationToast: React.FC = () => {
  const { notification } = useApp();

  if (!notification) return null;

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />,
    alert: <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />,
    info: <Info className="w-4 h-4 text-teal-500 shrink-0" />,
  };

  const bgStyles = {
    success: 'border-emerald-200 dark:border-emerald-800 bg-white/95 dark:bg-slate-900/95',
    alert: 'border-red-200 dark:border-red-800 bg-white/95 dark:bg-slate-900/95',
    info: 'border-teal-200 dark:border-teal-800 bg-white/95 dark:bg-slate-900/95',
  };

  const type = notification.type || 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-16 left-4 right-4 z-50 max-w-md mx-auto pointer-events-none animate-in fade-in slide-in-from-top-2 duration-200"
    >
      <div
        className={`p-3.5 rounded-2xl shadow-xl border backdrop-blur-md flex items-center gap-3 text-xs font-medium text-slate-800 dark:text-slate-100 ${bgStyles[type]}`}
      >
        {icons[type]}
        <div className="flex-1 truncate">{notification.message}</div>
      </div>
    </div>
  );
};
