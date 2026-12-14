import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`pointer-events-auto flex items-start gap-3 px-4 py-3 border shadow-lg text-sm bg-white ${
            toast.type === 'error'
              ? 'border-[#8C2D19] text-[#5C1A0E]'
              : toast.type === 'success'
                ? 'border-[#3A2618] text-[#141210]'
                : 'border-[#D8CEC0] text-[#3A2618]'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-[#8C2D19] shrink-0 mt-0.5" />
          ) : toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#B68D40] shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-[#3A2618] shrink-0 mt-0.5" />
          )}
          <p className="flex-1 leading-snug">{toast.text}</p>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-[#8A7E70] hover:text-[#141210] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
