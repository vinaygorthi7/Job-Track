import {
  Pencil,
  Trash2,
  ExternalLink,
  MapPin,
  Calendar,
  Briefcase,
  Loader2,
  Plus,
} from 'lucide-react';
import StatusBadge from './StatusBadge';

const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

function JobTable({
  jobs,
  loading,
  hasActiveFilters,
  onEdit,
  onDelete,
  onAddClick,
  onResetFilters,
}) {
  if (loading) {
    return (
      <div className="table-state">
        <Loader2 size={28} className="spin-icon" />
        <p className="state-title">Loading applications...</p>
        <p className="state-subtitle">Fetching your job pipeline from the server.</p>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="table-state">
        <div className="empty-icon-wrap">
          <Briefcase size={24} />
        </div>
        <p className="state-title">
          {hasActiveFilters ? 'No matching applications' : 'No applications yet'}
        </p>
        <p className="state-subtitle">
          {hasActiveFilters
            ? 'Try adjusting your search query or status filter.'
            : 'Add your first job application to start tracking your progress.'}
        </p>
        {hasActiveFilters ? (
          <button type="button" className="btn btn-secondary" onClick={onResetFilters}>
            Clear Filters
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onAddClick}>
            <Plus size={16} />
            <span>Add First Application</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="table-scroll">
      <table className="job-table">
        <thead>
          <tr>
            <th>Company &amp; Role</th>
            <th>Status</th>
            <th>Location</th>
            <th>Applied Date</th>
            <th>Salary</th>
            <th className="actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job._id}>
              <td>
                <div className="company-cell">
                  <div className="company-row">
                    <span className="company-name">{job.company}</span>
                    {job.jobUrl && (
                      <a
                        href={job.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="external-link"
                        title="Open job posting"
                        aria-label={`Open job posting for ${job.company}`}
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                  <div className="role-name">{job.role}</div>
                  {job.notes && (
                    <div className="job-note-preview" title={job.notes}>
                      {job.notes}
                    </div>
                  )}
                </div>
              </td>
              <td>
                <StatusBadge status={job.status} />
              </td>
              <td>
                {job.location ? (
                  <span className="meta-cell">
                    <MapPin size={13} aria-hidden="true" />
                    <span>{job.location}</span>
                  </span>
                ) : (
                  <span className="text-muted">—</span>
                )}
              </td>
              <td>
                <span className="meta-cell">
                  <Calendar size={13} aria-hidden="true" />
                  <span>{formatDate(job.appliedDate)}</span>
                </span>
              </td>
              <td>
                {job.salary ? (
                  <span className="salary-text">{job.salary}</span>
                ) : (
                  <span className="text-muted">—</span>
                )}
              </td>
              <td className="actions-col">
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-btn icon-btn-edit"
                    onClick={() => onEdit(job)}
                    title="Edit application"
                    aria-label={`Edit ${job.company} ${job.role}`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-delete"
                    onClick={() => onDelete(job)}
                    title="Delete application"
                    aria-label={`Delete ${job.company} ${job.role}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default JobTable;
