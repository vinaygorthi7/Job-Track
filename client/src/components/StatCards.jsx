import {
  Briefcase,
  Send,
  ClipboardCheck,
  MessageSquare,
  Award,
  XCircle,
} from 'lucide-react';

const CARD_CONFIG = [
  { key: 'All', label: 'Total Applications', field: 'total', icon: Briefcase, tone: 'neutral' },
  { key: 'Applied', label: 'Applied', field: 'Applied', icon: Send, tone: 'applied' },
  { key: 'Assessment', label: 'Assessment', field: 'Assessment', icon: ClipboardCheck, tone: 'assessment' },
  { key: 'Interview', label: 'Interview', field: 'Interview', icon: MessageSquare, tone: 'interview' },
  { key: 'Offered', label: 'Offered', field: 'Offered', icon: Award, tone: 'offered' },
  { key: 'Rejected', label: 'Rejected', field: 'Rejected', icon: XCircle, tone: 'rejected' },
];

function StatCards({ stats, activeStatus, onSelectStatus }) {
  return (
    <section className="stats-grid" aria-label="Application statistics">
      {CARD_CONFIG.map(({ key, label, field, icon: Icon, tone }) => {
        const value = stats[field] ?? 0;
        const isActive = activeStatus === key;

        return (
          <button
            key={key}
            type="button"
            className={`stat-card stat-${tone} ${isActive ? 'stat-card-active' : ''}`}
            onClick={() => onSelectStatus(key)}
          >
            <div className="stat-card-header">
              <span className="stat-label">{label}</span>
              <span className="stat-icon-wrap" aria-hidden="true">
                <Icon size={16} />
              </span>
            </div>
            <div className="stat-value">{value}</div>
          </button>
        );
      })}
    </section>
  );
}

export default StatCards;
