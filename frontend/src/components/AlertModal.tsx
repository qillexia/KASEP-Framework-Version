interface AlertModalProps {
  open: boolean;
  title: string;
  message: string;
  type?: "alert" | "confirm";
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onClose: () => void;
}

export default function AlertModal({
  open,
  title,
  message,
  type = "alert",
  confirmText,
  cancelText = "Batal",
  onConfirm,
  onClose,
}: AlertModalProps) {
  if (!open) return null;

  return (
    <div
      className="animate-modal-in fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4">
          {type === "confirm" ? (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-slate-900">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{message}</p>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2.5">
          {type === "confirm" && (
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition-all hover:bg-slate-50 active:scale-[0.98]"
            >
              {cancelText}
            </button>
          )}
          <button
            onClick={() => {
              if (type === "confirm") { onConfirm?.(); return; }
              onClose();
            }}
            className={`rounded-lg px-4 py-2 text-xs font-bold text-white transition-all active:scale-[0.98] ${
              type === "confirm"
                ? "bg-rose-500 hover:bg-rose-600"
                : "bg-emerald-500 hover:bg-emerald-600"
            }`}
          >
            {type === "confirm" ? confirmText || "Ya, Hapus" : "OK"}
          </button>
        </div>
      </div>
    </div>
  );
}
