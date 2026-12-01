import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { FaCheckCircle, FaExclamationCircle, FaTimes } from "react-icons/fa";

const ToastContext = createContext(null);

const ToastItem = ({ toast, onDismiss }) => {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), 4500);
    return () => window.clearTimeout(timer);
  }, [onDismiss, toast.id]);

  const Icon = toast.tone === "error" ? FaExclamationCircle : FaCheckCircle;
  return (
    <div
      className={`toast-card ${toast.tone}`}
      role={toast.tone === "error" ? "alert" : "status"}
    >
      <Icon aria-hidden="true" />
      <span>{toast.message}</span>
      <button type="button" aria-label="Dismiss notification" onClick={() => onDismiss(toast.id)}>
        <FaTimes aria-hidden="true" />
      </button>
    </div>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const pushToast = useCallback((message, tone = "success") => {
    nextId.current += 1;
    setToasts((current) => [...current, { id: nextId.current, message, tone }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={pushToast}>
      {children}
      <div className="toast-region" aria-live="polite" aria-relevant="additions">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const pushToast = useContext(ToastContext);
  if (!pushToast) {
    throw new Error("useToast must be used within a ToastProvider.");
  }
  return pushToast;
};
