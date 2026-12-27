import { Search, X, Filter, Plus } from 'lucide-react';
import { JOB_STATUSES } from '../api/jobApi';

function JobToolbar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  onAddClick,
  resultCount,
}) {
  const hasActiveFilters = searchQuery.trim() !== '' || statusFilter !== 'All';

  const handleClear = () => {
    onSearchChange('');
    onStatusChange('All');
  };

  return (
    <div className="toolbar">
      <div className="toolbar-controls">
        <div className="search-field">
          <Search size={17} className="search-icon" aria-hidden="true" />
          <input
            type="text"
            className="search-input"
            placeholder="Search by company or role..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search applications by company or role"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="filter-field">
          <Filter size={16} className="filter-icon" aria-hidden="true" />
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            aria-label="Filter applications by status"
          >
            <option value="All">All Statuses</option>
            {JOB_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleClear}
          >
            Reset
          </button>
        )}
      </div>

      <div className="toolbar-right">
        <span className="result-count">
          {resultCount} {resultCount === 1 ? 'application' : 'applications'}
        </span>
        <button type="button" className="btn btn-primary toolbar-add-btn" onClick={onAddClick}>
          <Plus size={17} />
          <span>Add Application</span>
        </button>
      </div>
    </div>
  );
}

export default JobToolbar;
