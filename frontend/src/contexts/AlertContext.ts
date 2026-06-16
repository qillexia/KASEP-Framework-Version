import { createContext } from "react";

interface AlertContextType {
  showAlert: (title: string, message: string) => Promise<void>;
  showConfirm: (title: string, message: string, confirmText?: string) => Promise<boolean>;
}

export const AlertContext = createContext<AlertContextType | null>(null);
