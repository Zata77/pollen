import { useEffect } from "react";

export default function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;

  const colors = {
    success: "bg-success",
    error: "bg-danger",
    info: "bg-olive",
  };

  return (
    <div className={`fixed top-5 right-5 z-50 ${colors[type]} text-white px-4 py-3 rounded-lg shadow-lg animate-fade-in`}>
      {message}
    </div>
  );
}
