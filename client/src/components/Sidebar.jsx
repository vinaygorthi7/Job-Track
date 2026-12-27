import {
  Briefcase,
  LayoutDashboard,
  Send,
  ClipboardCheck,
  MessageSquare,
  Award,
  XCircle,
  Plus,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { key: 'All', label: 'All Applications', icon: LayoutDashboard },
  { key: 'Applied', label: 'Applied', icon: Send },
  { key: 'Assessment', label: 'Assessment', icon: ClipboardCheck },
  { key: 'Interview', label: 'Interview', icon: MessageSquare },
  { key: 'Offered', label: 'Offered', icon: Award },
  { key: 'Rejected', label: 'Rejected', icon: XCircle },
];

function Sidebar({
  activeStatus,
  onSelectStatus,
  stats,
  onAddClick,
  isOpen,
  onClose,
}) {
  const handleSelect = (key) => {
    onSelectStatus(key);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo">
            <Briefcase size={20} strokeWidth={2.2} />
          </div>
          <div>
            <div className="brand-name">JobTrack</div>
            <div className="brand-tagline">Application Tracker</div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <button
          type="button"
          className="btn btn-primary sidebar-add-btn"
          onClick={() => {
            onClose();
            onAddClick();
          }}
        >
          <Plus size={18} />
          <span>New Application</span>
        </button>

        <nav className="sidebar-nav" aria-label="Application views">
          <div className="sidebar-section-label">Pipeline</div>
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const count = key === 'All' ? stats.total : stats[key] ?? 0;
            const isActive = activeStatus === key;

            return (
              <button
                key={key}
                type="button"
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleSelect(key)}
              >
                <span className="nav-item-left">
                  <Icon size={17} />
                  <span>{label}</span>
                </span>
                <span className="nav-count">{count}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-title">Stay Organized</div>
          <p className="sidebar-footer-text">
            Track every application stage from initial submission to final offer.
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
