import { AlertTriangle, Loader2 } from 'lucide-react';

function ConfirmDialog({ job, onCancel, onConfirm, deleting }) {
  if (!job) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onCancel();
      }}
    >
      <div className="modal-card modal-card-sm">
        <div className="confirm-body">
          <div className="confirm-icon-wrap" aria-hidden="true">
            <AlertTriangle size={22} />
          </div>
          <h2 id="confirm-dialog-title" className="modal-title">
            Delete application?
          </h2>
          <p className="confirm-text">
            Are you sure you want to delete your application for{' '}
            <strong>{job.role}</strong> at <strong>{job.company}</strong>? This
            action cannot be undone.
          </p>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting && <Loader2 size={16} className="spin-icon" />}
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
