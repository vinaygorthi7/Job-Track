import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Menu,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import StatCards from './components/StatCards';
import JobToolbar from './components/JobToolbar';
import JobTable from './components/JobTable';
import JobModal from './components/JobModal';
import ConfirmDialog from './components/ConfirmDialog';
import {
  fetchJobs,
  createJob,
  updateJob,
  deleteJob,
  getApiErrorMessage,
} from './api/jobApi';
import './App.css';

const EMPTY_STATS = {
  total: 0,
  Applied: 0,
  Assessment: 0,
  Interview: 0,
  Offered: 0,
  Rejected: 0,
};

function App() {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const [jobToDelete, setJobToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const latestRequestRef = useRef(0);

  const loadJobs = useCallback(async ({ search, status, signal } = {}) => {
    const requestId = ++latestRequestRef.current;
    setLoading(true);
    setFetchError('');
    try {
      const response = await fetchJobs({ search, status }, signal);
      if (signal?.aborted || requestId !== latestRequestRef.current) {
        return;
      }
      setJobs(response.data || []);
      setStats(response.stats || EMPTY_STATS);
    } catch (error) {
      if (
        error.name === 'CanceledError' ||
        error.code === 'ERR_CANCELED' ||
        requestId !== latestRequestRef.current
      ) {
        return;
      }
      setFetchError(getApiErrorMessage(error));
    } finally {
      if (!signal?.aborted && requestId === latestRequestRef.current) {
        setLoading(false);
      }
    }
  }, []);

  // Debounce search slightly so typing doesn't fire a request on every single keystroke.
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      loadJobs({
        search: searchQuery,
        status: statusFilter,
        signal: controller.signal,
      });
    }, searchQuery ? 250 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, statusFilter, loadJobs]);

  const handleOpenAddModal = () => {
    setEditingJob(null);
    setModalError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (job) => {
    setEditingJob(job);
    setModalError('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (submitting) return;
    setIsModalOpen(false);
    setEditingJob(null);
    setModalError('');
  };

  const handleModalSubmit = async (formData) => {
    setSubmitting(true);
    setModalError('');
    try {
      if (editingJob) {
        await updateJob(editingJob._id, formData);
        showToast('success', `Updated application at ${formData.company}.`);
      } else {
        await createJob(formData);
        showToast('success', `Added application at ${formData.company}.`);
      }
      setIsModalOpen(false);
      setEditingJob(null);
      await loadJobs({ search: searchQuery, status: statusFilter });
    } catch (error) {
      setModalError(getApiErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!jobToDelete) return;
    setDeleting(true);
    try {
      await deleteJob(jobToDelete._id);
      showToast('success', `Deleted application at ${jobToDelete.company}.`);
      setJobToDelete(null);
      await loadJobs({ search: searchQuery, status: statusFilter });
    } catch (error) {
      showToast('error', getApiErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
  };

  const hasActiveFilters = searchQuery.trim() !== '' || statusFilter !== 'All';

  return (
    <div className="app-shell">
      <Sidebar
        activeStatus={statusFilter}
        onSelectStatus={setStatusFilter}
        stats={stats}
        onAddClick={handleOpenAddModal}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-wrapper">
        <header className="top-header">
          <div className="header-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="page-title">
                {statusFilter === 'All'
                  ? 'Dashboard'
                  : `${statusFilter} Applications`}
              </h1>
              <p className="page-subtitle">
                Monitor your job search pipeline and stay on top of every stage.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => loadJobs({ search: searchQuery, status: statusFilter })}
            disabled={loading}
            title="Refresh applications"
          >
            <RefreshCw size={15} className={loading ? 'spin-icon' : ''} />
            <span>Refresh</span>
          </button>
        </header>

        <main className="content-area">
          {toast && (
            <div
              className={`toast toast-${toast.type}`}
              role="status"
              aria-live="polite"
            >
              {toast.type === 'success' ? (
                <CheckCircle2 size={18} />
              ) : (
                <AlertCircle size={18} />
              )}
              <span>{toast.message}</span>
              <button
                type="button"
                className="toast-close"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
              >
                <X size={15} />
              </button>
            </div>
          )}

          <StatCards
            stats={stats}
            activeStatus={statusFilter}
            onSelectStatus={setStatusFilter}
          />

          <section className="panel">
            <JobToolbar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              onAddClick={handleOpenAddModal}
              resultCount={jobs.length}
            />

            {fetchError && (
              <div className="error-banner" role="alert">
                <div className="error-banner-left">
                  <AlertCircle size={18} />
                  <span>{fetchError}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    loadJobs({ search: searchQuery, status: statusFilter })
                  }
                >
                  Retry
                </button>
              </div>
            )}

            <JobTable
              jobs={jobs}
              loading={loading}
              hasActiveFilters={hasActiveFilters}
              onEdit={handleOpenEditModal}
              onDelete={(job) => setJobToDelete(job)}
              onAddClick={handleOpenAddModal}
              onResetFilters={handleResetFilters}
            />
          </section>
        </main>
      </div>

      {isModalOpen && (
        <JobModal
          key={editingJob?._id || 'new'}
          isOpen={isModalOpen}
          initialJob={editingJob}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
          submitting={submitting}
          serverError={modalError}
        />
      )}

      <ConfirmDialog
        job={jobToDelete}
        onCancel={() => {
          if (!deleting) setJobToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
      />
    </div>
  );
}

export default App;
