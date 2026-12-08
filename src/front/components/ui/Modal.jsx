// Modal.jsx — a popup window, built with React state (no Bootstrap JS).
//
//   <Modal show={open} title="Record refund" onClose={() => setOpen(false)} footer={...}>
//     ...content...
//   </Modal>
//
// "modal-fullscreen-sm-down": on a phone the popup takes the whole screen,
// so the inputs are big enough to tap.
import { useEffect } from "react";

export default function Modal({ show, title, onClose, children, footer, size }) {
  useEffect(() => {
    if (!show) return undefined;
    const onKey = (event) => event.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [show, onClose]);

  if (!show) return null;

  return (
    <>
      <div
        className="modal d-block"
        role="dialog"
        aria-modal="true"
        onMouseDown={(event) => event.target === event.currentTarget && onClose?.()}
      >
        <div className={`modal-dialog modal-dialog-centered modal-dialog-scrollable modal-fullscreen-sm-down ${size ? `modal-${size}` : ""}`}>
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{title}</h5>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </div>
            <div className="modal-body">{children}</div>
            {footer && <div className="modal-footer">{footer}</div>}
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  );
}
