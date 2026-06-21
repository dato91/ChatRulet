import { useState, useEffect } from "react";

let modalInstance = null;

export const showConfirm = (text) => {
  return new Promise((resolve) => {
    if (modalInstance) {
      modalInstance.show(text, resolve);
    } else {
      resolve(window.confirm(text)); // fallback
    }
  });
};

export function ConfirmModal() {
  const [modal, setModal] = useState(null);

  useEffect(() => {
    modalInstance = {
      show: (text, resolve) => {
        setModal({ text, resolve });
      },
    };
    return () => {
      modalInstance = null;
    };
  }, []);

  if (!modal) return null;

  const handleConfirm = () => {
    modal.resolve(true);
    setModal(null);
  };

  const handleCancel = () => {
    modal.resolve(false);
    setModal(null);
  };

  return (
    <div className="modal-overlay" onClick={handleCancel}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <p className="modal-text">{modal.text}</p>
        <div className="modal-buttons">
          <button onClick={handleConfirm} className="modal-confirm-btn">
            [CONFIRM]
          </button>
          <button onClick={handleCancel} className="modal-cancel-btn">
            [CANCEL]
          </button>
        </div>
      </div>
    </div>
  );
}
