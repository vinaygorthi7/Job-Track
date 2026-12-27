import { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { JOB_STATUSES } from '../api/jobApi';

const getTodayDateInput = () => new Date().toISOString().split('T')[0];

const toDateInput = (value) => {
  if (!value) return getTodayDateInput();
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return getTodayDateInput();
  return parsed.toISOString().split('T')[0];
};

const buildInitialForm = (job) => ({
  company: job?.company || '',
  role: job?.role || '',
  status: job?.status || 'Applied',
  location: job?.location || '',
  appliedDate: job ? toDateInput(job.appliedDate) : getTodayDateInput(),
  salary: job?.salary || '',
  jobUrl: job?.jobUrl || '',
  notes: job?.notes || '',
});

function JobModal({ isOpen, initialJob, onClose, onSubmit, submitting, serverError }) {
  const [formData, setFormData] = useState(() => buildInitialForm(initialJob));
  const [validationErrors, setValidationErrors] = useState({});

  const isEditing = Boolean(initialJob);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, submitting]);

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.company.trim()) {
      errors.company = 'Company name is required';
    }
    if (!formData.role.trim()) {
      errors.role = 'Job role is required';
    }
    if (formData.jobUrl.trim()) {
      try {
        const parsed = new URL(formData.jobUrl.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          errors.jobUrl = 'URL must start with http:// or https://';
        }
      } catch {
        errors.jobUrl = 'Enter a valid URL starting with http:// or https://';
      }
    }
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    await onSubmit({
      company: formData.company.trim(),
      role: formData.role.trim(),
      status: formData.status,
      location: formData.location.trim(),
      appliedDate: formData.appliedDate || getTodayDateInput(),
      salary: formData.salary.trim(),
      jobUrl: formData.jobUrl.trim(),
      notes: formData.notes.trim(),
    });
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="job-modal-title" className="modal-title">
              {isEditing ? 'Edit Application' : 'Add Job Application'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update the details or progress stage for this application.'
                : 'Log a new opportunity to track it in your pipeline.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          {serverError && (
            <div className="alert alert-error" role="alert">
              {serverError}
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="company" className="form-label">
                Company <span className="required">*</span>
              </label>
              <input
                id="company"
                name="company"
                type="text"
                className={`form-control ${validationErrors.company ? 'input-error' : ''}`}
                placeholder="e.g., Google"
                value={formData.company}
                onChange={handleChange}
                maxLength={100}
                autoFocus
              />
              {validationErrors.company && (
                <span className="field-error">{validationErrors.company}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="role" className="form-label">
                Role <span className="required">*</span>
              </label>
              <input
                id="role"
                name="role"
                type="text"
                className={`form-control ${validationErrors.role ? 'input-error' : ''}`}
                placeholder="e.g., Junior MERN Developer"
                value={formData.role}
                onChange={handleChange}
                maxLength={120}
              />
              {validationErrors.role && (
                <span className="field-error">{validationErrors.role}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="status" className="form-label">
                Status
              </label>
              <select
                id="status"
                name="status"
                className="form-control"
                value={formData.status}
                onChange={handleChange}
              >
                {JOB_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="appliedDate" className="form-label">
                Applied Date
              </label>
              <input
                id="appliedDate"
                name="appliedDate"
                type="date"
                className="form-control"
                value={formData.appliedDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="location" className="form-label">
                Location
              </label>
              <input
                id="location"
                name="location"
                type="text"
                className="form-control"
                placeholder="e.g., Remote / Bengaluru"
                value={formData.location}
                onChange={handleChange}
                maxLength={100}
              />
            </div>

            <div className="form-group">
              <label htmlFor="salary" className="form-label">
                Salary / CTC
              </label>
              <input
                id="salary"
                name="salary"
                type="text"
                className="form-control"
                placeholder="e.g., $85,000 or 8 LPA"
                value={formData.salary}
                onChange={handleChange}
                maxLength={60}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="jobUrl" className="form-label">
              Job Posting URL
            </label>
            <input
              id="jobUrl"
              name="jobUrl"
              type="url"
              className={`form-control ${validationErrors.jobUrl ? 'input-error' : ''}`}
              placeholder="https://careers.example.com/job/123"
              value={formData.jobUrl}
              onChange={handleChange}
            />
            {validationErrors.jobUrl && (
              <span className="field-error">{validationErrors.jobUrl}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="notes" className="form-label">
              Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              className="form-control form-textarea"
              placeholder="Referral contact, assessment deadline, interview topics..."
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              maxLength={1000}
            />
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting && <Loader2 size={16} className="spin-icon" />}
              <span>{isEditing ? 'Save Changes' : 'Add Application'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default JobModal;
