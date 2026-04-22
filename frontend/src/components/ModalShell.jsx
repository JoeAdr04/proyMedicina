import './ModalShell.css';

function ModalShell({ open, titleId, title, eyebrow, copy, onClose, children }) {
  if (!open) {
    return null;
  }

  return (
    <div className="availability-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="availability-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="availability-modal-head">
          <div>
            <span className="eyebrow">{eyebrow}</span>
            <h2 id={titleId}>{title}</h2>
          </div>

          <button type="button" className="availability-modal-close" onClick={onClose}>
            Cerrar
          </button>
        </div>

        {copy && <p className="availability-modal-copy">{copy}</p>}

        {children}
      </div>
    </div>
  );
}

export default ModalShell;