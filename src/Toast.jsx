import { useState, useEffect } from "react";

let toastInstance = null;

export const showToast = (text, type = "info", duration = 3000) => {
  if (toastInstance) {
    toastInstance.add(text, type, duration);
  }
};

export function Toast() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    toastInstance = {
      add: (text, type, duration) => {
        const id = Date.now() + Math.random();

        setToasts((prev) => [...prev, { id, text, type }]);

        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, duration);
      },
    };

    return () => {
      toastInstance = null;
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span className="toast-icon">
            {t.type === "success" ? "✓" : t.type === "error" ? "✕" : "⚡"}
          </span>
          {t.text}
        </div>
      ))}
    </div>
  );
}