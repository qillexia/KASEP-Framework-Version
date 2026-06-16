import { useState, useRef, useCallback, type ReactNode } from "react";
import { AlertContext } from "./AlertContext";
import AlertModal from "../components/AlertModal";

interface AlertState {
  open: boolean;
  title: string;
  message: string;
  type: "alert" | "confirm";
  confirmText?: string;
}

export function AlertProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AlertState>({
    open: false, title: "", message: "", type: "alert",
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const resolveRef = useRef<((value: any) => void) | null>(null);

  const close = useCallback(() => {
    setState((s) => ({ ...s, open: false }));
    resolveRef.current = null;
  }, []);

  const showAlert = useCallback((title: string, message: string): Promise<void> => {
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setState({ open: true, title, message, type: "alert" });
    });
  }, []);

  const showConfirm = useCallback(
    (title: string, message: string, confirmText?: string): Promise<boolean> => {
      return new Promise((resolve) => {
        resolveRef.current = resolve;
        setState({ open: true, title, message, type: "confirm", confirmText });
      });
    },
    [],
  );

  const handleConfirm = () => {
    resolveRef.current?.(true);
    close();
  };

  const handleClose = () => {
    resolveRef.current?.(false);
    close();
  };

  return (
    <AlertContext.Provider value={{ showAlert, showConfirm }}>
      {children}
      <AlertModal
        open={state.open}
        title={state.title}
        message={state.message}
        type={state.type}
        confirmText={state.confirmText}
        onConfirm={handleConfirm}
        onClose={handleClose}
      />
    </AlertContext.Provider>
  );
}
